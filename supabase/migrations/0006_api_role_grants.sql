-- This project's default privileges in public do not grant SELECT/INSERT/UPDATE
-- to the Supabase API roles. RLS policies decide which rows are visible, but the
-- authenticated role still needs table privileges to reach them.
grant usage on schema public to authenticated;

grant select on public.cities to authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.user_locations to authenticated;
grant select, insert, update on public.blood_requests to authenticated;
grant select, insert, update on public.donor_contact_requests to authenticated;
grant select, insert, update, delete on public.recipient_donor_exclusions to authenticated;
grant select on public.donation_reviews to authenticated;
grant select, insert on public.user_reports to authenticated;
grant select, update on public.notifications to authenticated;

-- These security-definer RPCs are meant for signed-in users only. Without an
-- explicit revoke from PUBLIC, anon inherits EXECUTE even though each function
-- also rejects unauthenticated callers at runtime.
revoke all on function public.search_nearby_donors(double precision, double precision, double precision, text, uuid, uuid, date) from public, anon;
grant execute on function public.search_nearby_donors(double precision, double precision, double precision, text, uuid, uuid, date) to authenticated;

revoke all on function public.reveal_donor_phone(uuid) from public, anon;
grant execute on function public.reveal_donor_phone(uuid) to authenticated;

revoke all on function public.delete_my_data() from public, anon;
grant execute on function public.delete_my_data() to authenticated;

revoke all on function public.submit_donation_review(uuid, integer, text) from public, anon;
grant execute on function public.submit_donation_review(uuid, integer, text) to authenticated;
