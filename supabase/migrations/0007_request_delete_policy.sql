-- The recipient who issued a request may delete it, except once a donation has
-- been completed. Completed requests stay so donor ratings remain tied to a real
-- donation and cascade-delete cannot erase review history.
drop policy if exists "requests_delete_recipient" on public.blood_requests;
create policy "requests_delete_recipient" on public.blood_requests
for delete to authenticated
using (auth.uid() = recipient_id and status <> 'completed');

grant delete on public.blood_requests to authenticated;
