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
