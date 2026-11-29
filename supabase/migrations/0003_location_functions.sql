-- Secure donor discovery. Exact coordinates and phone numbers are never returned.
create or replace function public.search_nearby_donors(
  p_latitude double precision,
  p_longitude double precision,
  p_radius_km double precision,
  p_blood_group text,
  p_city_id uuid,
  p_recipient_id uuid,
  p_local_date date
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
begin
  if auth.uid() is null or auth.uid() <> p_recipient_id then
    raise exception 'Not authorized for this donor search';
  end if;
  if p_recipient_id not in (select id from public.profiles where current_mode = 'recipient') then
    raise exception 'Only recipient accounts can search for donors';
  end if;

  select c.boundary into city_boundary from public.cities c where c.id = p_city_id;
  if city_boundary is null then
    raise exception 'City boundary is not configured; city-restricted search is not ready';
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
      ST_Distance(l.geog, query_geog) / 1000.0 as distance_km,
      l.label as broad_area,
      l.city,
      p.is_donor_available,
      l.captured_at,
      l.source,
      (select count(*) from public.donation_reviews r where r.donor_id = p.id) as rating_count,
      (select round(avg(r.rating)::numeric, 1) from public.donation_reviews r where r.donor_id = p.id) as rating_average
    from public.profiles p
    join public.user_locations l on l.user_id = p.id
    where p.current_mode = 'donor'
      and p.is_donor_available = true
      and p.id <> p_recipient_id
      and p.blood_group = p_blood_group
      and l.sharing_mode <> 'off'
      and ST_DWithin(l.geog, query_geog, radius_meters)
      and ST_Intersects(l.geog::geometry, city_boundary)
  )
  select
    c.donor_id,
    c.display_name,
    c.username,
    c.blood_group,
    c.distance_km,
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
  and c.distance_km <= radius_meters / 1000.0
  order by c.distance_km
  limit 100;
end;
$$;

revoke all on function public.search_nearby_donors(double precision, double precision, double precision, text, uuid, uuid, date) from anon;
grant execute on function public.search_nearby_donors(double precision, double precision, double precision, text, uuid, uuid, date) to authenticated;

-- Phone number is revealed only after acceptance with explicit donor consent.
create or replace function public.reveal_donor_phone(p_contact_id uuid)
returns table (phone_number text)
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from public.donor_contact_requests c
    where c.id = p_contact_id
      and c.recipient_id = auth.uid()
      and c.status = 'accepted'
      and c.phone_shared = true
  ) then
    raise exception 'Phone number is not available for this request';
  end if;

  return query
  select p.phone_number
  from public.donor_contact_requests c
  join public.profiles p on p.id = c.donor_id
  where c.id = p_contact_id;
end;
$$;

revoke all on function public.reveal_donor_phone(uuid) from anon;
grant execute on function public.reveal_donor_phone(uuid) to authenticated;

-- Removes app data only. Deleting the Supabase Auth account is a manual owner task.
create or replace function public.delete_my_data()
returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  delete from public.user_reports where reporter_id = auth.uid();
  delete from public.donation_reviews where reviewer_id = auth.uid();
  delete from public.notifications where user_id = auth.uid();
  delete from public.recipient_donor_exclusions where recipient_id = auth.uid();
  delete from public.donor_contact_requests where recipient_id = auth.uid() or donor_id = auth.uid();
  delete from public.blood_requests where recipient_id = auth.uid();
  delete from public.user_locations where user_id = auth.uid();
  delete from public.profiles where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_data() from anon;
grant execute on function public.delete_my_data() to authenticated;
