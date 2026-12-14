-- Drop4Life 0007: make donor search actually workable + sync request status.
-- Idempotent: safe to run more than once in the Supabase SQL Editor.
--
-- What this fixes:
--  1. Search no longer hard-fails when no city boundary is configured.
--     A configured boundary is still enforced; otherwise the radius alone
--     restricts results. The pilot city row is seeded (no boundary invented).
--  2. Compatible blood groups are returned (exact group only on request),
--     exact matches first, then nearest. Hospital staff still confirm
--     compatibility before any transfusion.
--  3. Donor visibility depends on availability + shared location, not on
--     which mode the donor last opened. Recipients may search in any mode.
--  4. Privacy: broad area is the city only (never a formatted address) and
--     distance is rounded to the nearest 0.5 km.
--  5. Stale locations (older than 30 days) no longer match.
--  6. donor_contact_requests status syncs blood_requests status, so an
--     accepted request can be marked completed and reviewed. Existing rows
--     are backfilled.
--  7. A recipient cannot set phone_shared on insert; only the donor can
--     consent, when accepting.

create extension if not exists postgis;

-- Pilot city row (boundary intentionally left null until a verified GIS
-- boundary is supplied; search works by radius in the meantime).
insert into public.cities (name, country)
values ('Multan', 'Pakistan')
on conflict (name, country) do nothing;

-- Replace the search RPC (new p_exact_only parameter, nullable city).
drop function if exists public.search_nearby_donors(
  double precision, double precision, double precision, text, uuid, uuid, date
);
drop function if exists public.search_nearby_donors(
  double precision, double precision, double precision, text, uuid, uuid, date, boolean
);

create or replace function public.search_nearby_donors(
  p_latitude double precision,
  p_longitude double precision,
  p_radius_km double precision,
  p_blood_group text,
  p_city_id uuid,
  p_recipient_id uuid,
  p_local_date date,
  p_exact_only boolean default false
)
returns table (
  "userId" uuid,
  "displayName" text,
  "username" text,
  "bloodGroup" text,
  "approximateDistanceKm" double precision,
  "broadArea" text,
  "city" text,
  "isAvailable" boolean,
  "lastLocationAt" timestamptz,
  "locationSource" text,
  "ratingCount" bigint,
  "ratingAverage" numeric
)
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  city_boundary geometry;
  query_geog geography;
  radius_meters double precision;
  compatible_groups text[];
begin
  if auth.uid() is null or auth.uid() <> p_recipient_id then
    raise exception 'Not authorized for this donor search';
  end if;
  if p_blood_group not in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') then
    raise exception 'Invalid blood group';
  end if;
  if p_latitude is null or p_longitude is null
     or p_latitude < -90 or p_latitude > 90
     or p_longitude < -180 or p_longitude > 180 then
    raise exception 'Invalid search location';
  end if;

  compatible_groups := case
    when coalesce(p_exact_only, false) then array[p_blood_group]
    else case p_blood_group
      when 'O-'  then array['O-']
      when 'O+'  then array['O-', 'O+']
      when 'A-'  then array['O-', 'A-']
      when 'A+'  then array['O-', 'O+', 'A-', 'A+']
      when 'B-'  then array['O-', 'B-']
      when 'B+'  then array['O-', 'O+', 'B-', 'B+']
      when 'AB-' then array['O-', 'A-', 'B-', 'AB-']
      when 'AB+' then array['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']
    end
  end;

  -- Boundary is enforced only when one is actually configured.
  if p_city_id is not null then
    select c.boundary into city_boundary
    from public.cities c where c.id = p_city_id;
  end if;

  radius_meters := least(greatest(coalesce(p_radius_km, 5), 1), 50) * 1000.0;
  query_geog := ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)::geography;

  return query
  with candidates as (
    select
      p.id as donor_id,
      p.display_name,
      p.username,
      p.blood_group,
      -- Rounded so exact donor position cannot be triangulated.
      round((ST_Distance(l.geog, query_geog) / 1000.0)::numeric * 2) / 2.0
        as distance_km,
      ST_Distance(l.geog, query_geog) / 1000.0 as raw_distance_km,
      -- City only; never the donor's formatted address label.
      l.city as broad_area,
      l.city,
      p.is_donor_available,
      l.captured_at,
      l.source,
      (select count(*) from public.donation_reviews r where r.donor_id = p.id)
        as rating_count,
      (select round(avg(r.rating)::numeric, 1)
         from public.donation_reviews r where r.donor_id = p.id)
        as rating_average
    from public.profiles p
    join public.user_locations l on l.user_id = p.id
    where p.is_donor_available = true
      and p.id <> p_recipient_id
      and p.blood_group = any (compatible_groups)
      and l.sharing_mode <> 'off'
      and l.geog is not null
      and l.captured_at > now() - interval '30 days'
      and ST_DWithin(l.geog, query_geog, radius_meters)
      and (city_boundary is null
           or ST_Intersects(l.geog::geometry, city_boundary))
  )
  select
    c.donor_id,
    c.display_name,
    c.username,
    c.blood_group,
    c.distance_km::double precision,
    c.broad_area,
    c.city,
    c.is_donor_available,
    c.captured_at,
    c.source,
    c.rating_count,
    c.rating_average
  from candidates c
  where not exists (
    select 1 from public.recipient_donor_exclusions e
    where e.recipient_id = p_recipient_id
      and e.donor_id = c.donor_id
      and e.excluded_on = p_local_date
  )
  and c.raw_distance_km <= radius_meters / 1000.0
  order by (c.blood_group = p_blood_group) desc, c.raw_distance_km
  limit 100;
end;
$$;

revoke all on function public.search_nearby_donors(
  double precision, double precision, double precision, text, uuid, uuid, date, boolean
) from public, anon;
grant execute on function public.search_nearby_donors(
  double precision, double precision, double precision, text, uuid, uuid, date, boolean
) to authenticated;

-- Lightweight city list (avoids shipping boundary geometry to the phone).
create or replace function public.get_supported_cities()
returns table (
  id uuid,
  name text,
  country text,
  has_boundary boolean,
  boundary_source text
)
language sql security definer set search_path = public, pg_temp
as $$
  select c.id, c.name, c.country, c.boundary is not null, c.boundary_source
  from public.cities c
  order by c.name;
$$;

revoke all on function public.get_supported_cities() from public, anon;
grant execute on function public.get_supported_cities() to authenticated;

-- Phone consent belongs to the donor: recipients insert with phone_shared
-- false, and a decline can never share the phone.
drop policy if exists "contacts_insert_recipient" on public.donor_contact_requests;
create policy "contacts_insert_recipient" on public.donor_contact_requests
for insert to authenticated with check (
  auth.uid() = recipient_id
  and phone_shared = false
  and status = 'pending'
  and exists (
    select 1 from public.blood_requests r
    where r.id = request_id and r.recipient_id = auth.uid() and r.status = 'pending'
  )
);

drop policy if exists "contacts_update_donor_response" on public.donor_contact_requests;
create policy "contacts_update_donor_response" on public.donor_contact_requests
for update to authenticated
using (auth.uid() = donor_id and status = 'pending')
with check (
  auth.uid() = donor_id
  and status in ('accepted', 'declined')
  and (status = 'accepted' or phone_shared = false)
);

-- Keep blood_requests.status in step with the contact request, so the
-- recipient can mark an accepted request completed and review the donor.
create or replace function public.sync_blood_request_status()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if new.status is distinct from old.status
     and new.status in ('accepted', 'declined', 'cancelled') then
    update public.blood_requests r
    set status = new.status
    where r.id = new.request_id
      and r.status = 'pending';
  end if;
  return new;
end;
$$;

drop trigger if exists contact_status_sync_blood_request
  on public.donor_contact_requests;
create trigger contact_status_sync_blood_request
after update of status on public.donor_contact_requests
for each row execute function public.sync_blood_request_status();

-- Backfill requests whose contact was answered before this trigger existed.
update public.blood_requests r
set status = c.status
from public.donor_contact_requests c
where c.request_id = r.id
  and r.status = 'pending'
  and c.status in ('accepted', 'declined', 'cancelled');

-- ---------------------------------------------------------------------------
-- Hardening found in the same review (idempotent).

-- A blood request cannot be inserted directly as completed/accepted.
drop policy if exists "requests_insert_recipient" on public.blood_requests;
create policy "requests_insert_recipient" on public.blood_requests
for insert to authenticated
with check (auth.uid() = recipient_id and status = 'pending');

-- Contact insert: pending, no phone consent, not to yourself.
drop policy if exists "contacts_insert_recipient" on public.donor_contact_requests;
create policy "contacts_insert_recipient" on public.donor_contact_requests
for insert to authenticated with check (
  auth.uid() = recipient_id
  and donor_id <> recipient_id
  and phone_shared = false
  and status = 'pending'
  and exists (
    select 1 from public.blood_requests r
    where r.id = request_id and r.recipient_id = auth.uid() and r.status = 'pending'
  )
);

-- Donor may also revoke phone sharing after accepting; recipient may cancel
-- a pending contact. Exact transitions are enforced by the guard trigger.
drop policy if exists "contacts_update_donor_response" on public.donor_contact_requests;
create policy "contacts_update_donor_response" on public.donor_contact_requests
for update to authenticated
using (auth.uid() = donor_id and status in ('pending', 'accepted'))
with check (
  auth.uid() = donor_id
  and status in ('accepted', 'declined')
  and (status = 'accepted' or phone_shared = false)
);

create or replace function public.guard_contact_transition()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if new.request_id <> old.request_id
     or new.recipient_id <> old.recipient_id
     or new.donor_id <> old.donor_id
     or new.created_at <> old.created_at then
    raise exception 'Contact request identity is immutable';
  end if;
  if old.status = 'pending' and auth.uid() = old.donor_id
     and new.status in ('accepted', 'declined') then
    if new.status = 'declined' then new.phone_shared := false; end if;
  elsif old.status = 'pending' and auth.uid() = old.recipient_id
        and new.status = 'cancelled' then
    new.phone_shared := false;
  elsif old.status = 'accepted' and auth.uid() = old.donor_id
        and new.status = 'accepted' and new.phone_shared = false then
    null; -- donor revokes phone sharing
  elsif old.status = 'accepted' and auth.uid() = old.recipient_id
        and new.status = 'completed' then
    null;
  else
    raise exception 'Illegal contact transition % -> %', old.status, new.status;
  end if;
  return new;
end;
$$;
drop trigger if exists contact_transition_guard on public.donor_contact_requests;
create trigger contact_transition_guard
before update on public.donor_contact_requests
for each row execute function public.guard_contact_transition();

-- Blood-request transitions: no reopening, completion only with an accepted
-- contact, identity immutable. The status-sync trigger above runs as
-- security definer; auth.uid() is still the donor/recipient in that context,
-- so allow pending -> accepted/declined/cancelled when a matching contact
-- already has that status.
create or replace function public.guard_blood_request_transition()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if new.recipient_id <> old.recipient_id or new.created_at <> old.created_at then
    raise exception 'Blood request identity is immutable';
  end if;
  if new.status = old.status then
    return new;
  end if;
  if old.status = 'pending' and new.status in ('accepted', 'declined', 'cancelled')
     and exists (
       select 1 from public.donor_contact_requests c
       where c.request_id = old.id and c.status = new.status
     ) then
    return new;
  end if;
  if old.status = 'pending' and new.status = 'cancelled'
     and auth.uid() = old.recipient_id then
    return new;
  end if;
  if old.status = 'accepted' and new.status = 'completed'
     and auth.uid() = old.recipient_id
     and exists (
       select 1 from public.donor_contact_requests c
       where c.request_id = old.id and c.status = 'accepted'
     ) then
    return new;
  end if;
  raise exception 'Illegal blood request transition % -> %', old.status, new.status;
end;
$$;
drop trigger if exists blood_request_transition_guard on public.blood_requests;
create trigger blood_request_transition_guard
before update on public.blood_requests
for each row execute function public.guard_blood_request_transition();

-- One accepted donor per request (skipped with a notice if old duplicates
-- exist, so this migration never fails halfway for that reason).
do $$
begin
  if exists (
    select 1 from public.donor_contact_requests
    where status = 'accepted'
    group by request_id having count(*) > 1
  ) then
    raise notice 'Duplicate accepted contacts exist; one_accepted_contact_per_request index skipped';
  else
    create unique index if not exists one_accepted_contact_per_request
      on public.donor_contact_requests (request_id)
      where status = 'accepted';
  end if;
end $$;

-- Geography can no longer be spoofed by updating geog alone.
drop trigger if exists user_locations_geography_trigger on public.user_locations;
create trigger user_locations_geography_trigger
before insert or update on public.user_locations
for each row execute function public.sync_location_geography();

-- Reviews: aggregates only (donor_id + rating), no comments/IDs exposure.
revoke select on public.donation_reviews from authenticated;
grant select (donor_id, rating) on public.donation_reviews to authenticated;

-- Notifications: policy matches grants; donor is notified of a new request.
drop policy if exists "notifications_all_own" on public.notifications;
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own" on public.notifications
for select to authenticated using (auth.uid() = user_id);
drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
for update to authenticated
using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.notify_new_contact_request()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into public.notifications (user_id, title, body)
  values (
    new.donor_id,
    'New blood request',
    'A recipient has requested your help. Open Requests to accept or decline.'
  );
  return new;
end;
$$;
drop trigger if exists contact_request_notification on public.donor_contact_requests;
create trigger contact_request_notification
after insert on public.donor_contact_requests
for each row execute function public.notify_new_contact_request();

-- Username helper: p_user_id is honoured only for the caller themself.
create or replace function public.is_username_available(
  p_username text,
  p_user_id uuid default null
)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  with candidate as (
    select lower(btrim(coalesce(p_username, ''))) as name
  )
  select
    name ~ '^[a-z0-9_]{3,20}$'
    and not exists (
      select 1 from public.profiles pr, candidate
      where lower(pr.username) = candidate.name
        and not (
          p_user_id is not null
          and auth.uid() is not null
          and p_user_id = auth.uid()
          and pr.id = p_user_id
        )
    )
  from candidate;
$$;
revoke all on function public.is_username_available(text, uuid) from public, anon;
grant execute on function public.is_username_available(text, uuid) to authenticated;

-- Sign-up trigger: invalid blood-group metadata becomes null instead of
-- failing the whole sign-up; username race retries instead of aborting.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  base_name text;
  final_name text;
  v_display_name text;
  v_blood_group text;
  attempts integer := 0;
begin
  base_name := left(regexp_replace(
    lower(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1), 'user')),
    '[^a-z0-9_]', '_', 'g'), 16);
  if length(base_name) < 3 then
    base_name := 'user_' || base_name;
  end if;

  v_display_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'name', ''),
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    'Drop4Life user'
  );
  v_blood_group := nullif(new.raw_user_meta_data ->> 'blood_group', '');
  if v_blood_group not in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') then
    v_blood_group := null;
  end if;

  loop
    attempts := attempts + 1;
    final_name := case
      when attempts = 1 then base_name
      else left(base_name, 12) || '_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 4)
    end;
    begin
      insert into public.profiles (
        id, username, display_name, phone_number, blood_group,
        current_mode, is_donor_available, location_mode
      ) values (
        new.id, final_name, left(v_display_name, 80),
        nullif(new.raw_user_meta_data ->> 'phone_number', ''),
        v_blood_group,
        case when new.raw_user_meta_data ->> 'current_mode' = 'donor'
             then 'donor' else 'recipient' end,
        false, 'off'
      );
      return new;
    exception when unique_violation then
      if attempts >= 5 then raise; end if;
    end;
  end loop;
end;
$$;

-- delete_my_data also removes reviews/exclusions/reports naming the user.
create or replace function public.delete_my_data()
returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  delete from public.user_reports
   where reporter_id = auth.uid()
      or review_id in (
        select id from public.donation_reviews
        where donor_id = auth.uid() or reviewer_id = auth.uid()
      );
  delete from public.donation_reviews
   where reviewer_id = auth.uid() or donor_id = auth.uid();
  delete from public.notifications where user_id = auth.uid();
  delete from public.recipient_donor_exclusions
   where recipient_id = auth.uid() or donor_id = auth.uid();
  delete from public.donor_contact_requests
   where recipient_id = auth.uid() or donor_id = auth.uid();
  delete from public.blood_requests where recipient_id = auth.uid();
  delete from public.user_locations where user_id = auth.uid();
  delete from public.profiles where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_data() from public, anon;
grant execute on function public.delete_my_data() to authenticated;
