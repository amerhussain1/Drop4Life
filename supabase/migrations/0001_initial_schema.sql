-- Drop4Life initial schema. No seed data: no boundary geometry is invented.
create extension if not exists postgis;

create table if not exists public.cities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text not null,
  boundary geometry(MultiPolygon, 4326),
  boundary_source text,
  created_at timestamptz not null default now(),
  constraint cities_name_country_key unique (name, country),
  constraint cities_boundary_source_check check (
    boundary is null or (boundary_source is not null and length(boundary_source) > 0)
  )
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  display_name text not null,
  phone_number text,
  blood_group text check (blood_group in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  current_mode text not null default 'recipient' check (current_mode in ('donor', 'recipient')),
  is_donor_available boolean not null default false,
  location_mode text not null default 'off'
    check (location_mode in ('foreground_only', 'background_enabled', 'manual', 'off')),
  onboarding_completed boolean not null default false,
  preferred_city_id uuid references public.cities(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,20}$')
);

create unique index if not exists profiles_username_lower_key on public.profiles (lower(username));

create table if not exists public.user_locations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  accuracy double precision,
  geog geography(Point, 4326),
  captured_at timestamptz not null default now(),
  source text not null check (source in ('gps', 'manual')),
  sharing_mode text not null check (
    sharing_mode in ('foreground_only', 'background_enabled', 'manual', 'off')
  ),
  label text,
  city text,
  country text,
  updated_at timestamptz not null default now()
);

create index if not exists user_locations_geog_idx on public.user_locations using gist (geog);

create or replace function public.sync_location_geography()
returns trigger language plpgsql as $$
begin
  new.geog := ST_SetSRID(ST_MakePoint(new.longitude, new.latitude), 4326)::geography;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists user_locations_geography_trigger on public.user_locations;
create trigger user_locations_geography_trigger
before insert or update of latitude, longitude on public.user_locations
for each row execute function public.sync_location_geography();

create table if not exists public.blood_requests (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  blood_group text not null check (blood_group in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  urgency text not null default 'routine' check (urgency in ('routine', 'urgent', 'emergency')),
  destination_area text not null,
  note text,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined', 'cancelled', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.donor_contact_requests (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.blood_requests(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  donor_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined', 'cancelled', 'completed')),
  phone_shared boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint donor_contact_request_pair_key unique (request_id, donor_id)
);

create table if not exists public.recipient_donor_exclusions (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  donor_id uuid not null references auth.users(id) on delete cascade,
  excluded_on date not null,
  reason text not null check (
    reason in ('unavailable', 'out_of_city', 'declined', 'no_response', 'other')
  ),
  created_at timestamptz not null default now(),
  constraint recipient_donor_exclusion_unique unique (recipient_id, donor_id, excluded_on)
);

create table if not exists public.donation_reviews (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.blood_requests(id) on delete cascade,
  donor_id uuid not null references auth.users(id) on delete cascade,
  reviewer_id uuid not null references auth.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  constraint donation_review_once unique (request_id, reviewer_id)
);

create table if not exists public.user_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  review_id uuid references public.donation_reviews(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists profiles_search_idx on public.profiles (current_mode, is_donor_available, blood_group);
create index if not exists blood_requests_recipient_idx on public.blood_requests (recipient_id, status);
create index if not exists donor_contact_requests_donor_idx on public.donor_contact_requests (donor_id, status);
create index if not exists exclusions_recipient_date_idx on public.recipient_donor_exclusions (recipient_id, excluded_on);
create index if not exists reviews_donor_idx on public.donation_reviews (donor_id);
create index if not exists notifications_user_idx on public.notifications (user_id, read);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at before update on public.profiles
for each row execute function public.touch_updated_at();

drop trigger if exists blood_requests_touch_updated_at on public.blood_requests;
create trigger blood_requests_touch_updated_at before update on public.blood_requests
for each row execute function public.touch_updated_at();

drop trigger if exists contact_requests_touch_updated_at on public.donor_contact_requests;
create trigger contact_requests_touch_updated_at before update on public.donor_contact_requests
for each row execute function public.touch_updated_at();

-- Profile is created by Supabase Auth. Metadata is untrusted input and is normalized.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  base_name text;
  final_name text;
begin
  base_name := left(regexp_replace(
    lower(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1), 'user')),
    '[^a-z0-9_]', '_', 'g'), 16);
  if length(base_name) < 3 then
    base_name := 'user_' || base_name;
  end if;
  final_name := base_name;
  while exists (select 1 from public.profiles where lower(username) = final_name) loop
    final_name := left(base_name, 12) || '_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 4);
  end loop;

  insert into public.profiles (
    id, username, display_name, phone_number, blood_group, current_mode, is_donor_available, location_mode
  ) values (
    new.id,
    final_name,
    left(coalesce(new.raw_user_meta_data ->> 'display_name', 'Drop4Life user'), 80),
    nullif(new.raw_user_meta_data ->> 'phone_number', ''),
    nullif(new.raw_user_meta_data ->> 'blood_group', ''),
    case when new.raw_user_meta_data ->> 'current_mode' = 'donor' then 'donor' else 'recipient' end,
    false,
    'off'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();
