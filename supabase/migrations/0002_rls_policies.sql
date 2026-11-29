-- Row Level Security on every user-data table. Service-role is never exposed to the client.
alter table public.profiles enable row level security;
alter table public.cities enable row level security;
alter table public.user_locations enable row level security;
alter table public.blood_requests enable row level security;
alter table public.donor_contact_requests enable row level security;
alter table public.recipient_donor_exclusions enable row level security;
alter table public.donation_reviews enable row level security;
alter table public.user_reports enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select to authenticated using (auth.uid() = id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert to authenticated with check (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Public discovery uses a security-definer RPC that whitelists safe columns only.
-- Direct profile SELECT deliberately stays private (includes phone_number).

drop policy if exists "cities_select" on public.cities;
create policy "cities_select" on public.cities
for select to authenticated using (true);

drop policy if exists "locations_all_own" on public.user_locations;
create policy "locations_all_own" on public.user_locations
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "requests_select_participants" on public.blood_requests;
create policy "requests_select_participants" on public.blood_requests
for select to authenticated using (
  auth.uid() = recipient_id
  or exists (
    select 1 from public.donor_contact_requests c
    where c.request_id = blood_requests.id and c.donor_id = auth.uid()
  )
);
drop policy if exists "requests_insert_recipient" on public.blood_requests;
create policy "requests_insert_recipient" on public.blood_requests
for insert to authenticated with check (auth.uid() = recipient_id);
drop policy if exists "requests_update_recipient" on public.blood_requests;
create policy "requests_update_recipient" on public.blood_requests
for update to authenticated using (auth.uid() = recipient_id) with check (auth.uid() = recipient_id);

drop policy if exists "contacts_select_participants" on public.donor_contact_requests;
create policy "contacts_select_participants" on public.donor_contact_requests
for select to authenticated using (auth.uid() = recipient_id or auth.uid() = donor_id);
drop policy if exists "contacts_insert_recipient" on public.donor_contact_requests;
create policy "contacts_insert_recipient" on public.donor_contact_requests
for insert to authenticated with check (
  auth.uid() = recipient_id
  and exists (
    select 1 from public.blood_requests r
    where r.id = request_id and r.recipient_id = auth.uid() and r.status = 'pending'
  )
);
drop policy if exists "contacts_update_donor_response" on public.donor_contact_requests;
create policy "contacts_update_donor_response" on public.donor_contact_requests
for update to authenticated
using (auth.uid() = donor_id and status = 'pending')
with check (auth.uid() = donor_id and status in ('accepted', 'declined'));
drop policy if exists "contacts_update_recipient_cancel" on public.donor_contact_requests;
create policy "contacts_update_recipient_cancel" on public.donor_contact_requests
for update to authenticated
using (auth.uid() = recipient_id and status = 'pending')
with check (auth.uid() = recipient_id and status = 'cancelled');

drop policy if exists "exclusions_all_recipient" on public.recipient_donor_exclusions;
create policy "exclusions_all_recipient" on public.recipient_donor_exclusions
for all to authenticated
using (auth.uid() = recipient_id) with check (auth.uid() = recipient_id);

-- Ratings are readable as a summary; writes only happen through the reviewed RPC.
drop policy if exists "reviews_select" on public.donation_reviews;
create policy "reviews_select" on public.donation_reviews
for select to authenticated using (true);

drop policy if exists "reports_insert_own" on public.user_reports;
create policy "reports_insert_own" on public.user_reports
for insert to authenticated with check (auth.uid() = reporter_id);
drop policy if exists "reports_select_own" on public.user_reports;
create policy "reports_select_own" on public.user_reports
for select to authenticated using (auth.uid() = reporter_id);

drop policy if exists "notifications_all_own" on public.notifications;
create policy "notifications_all_own" on public.notifications
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
