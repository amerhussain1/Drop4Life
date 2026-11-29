-- Feedback is allowed only against a valid completed request, once per reviewer.
create or replace function public.submit_donation_review(
  p_request_id uuid,
  p_rating integer,
  p_comment text default null
)
returns table (review_id uuid)
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_donor_id uuid;
  v_review_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Rating must be between 1 and 5';
  end if;
  if not exists (
    select 1 from public.blood_requests r
    where r.id = p_request_id
      and r.recipient_id = auth.uid()
      and r.status = 'completed'
  ) then
    raise exception 'Only the recipient of a completed request can review';
  end if;
  if exists (
    select 1 from public.donation_reviews rv
    where rv.request_id = p_request_id and rv.reviewer_id = auth.uid()
  ) then
    raise exception 'A review for this request already exists';
  end if;

  select c.donor_id into v_donor_id
  from public.donor_contact_requests c
  where c.request_id = p_request_id and c.status = 'accepted'
  limit 1;
  if v_donor_id is null then
    raise exception 'No accepted donor exists for this request';
  end if;

  insert into public.donation_reviews (request_id, donor_id, reviewer_id, rating, comment)
  values (p_request_id, v_donor_id, auth.uid(), p_rating, nullif(trim(coalesce(p_comment, '')), ''))
  returning id into v_review_id;

  return query select v_review_id;
end;
$$;

revoke all on function public.submit_donation_review(uuid, integer, text) from anon;
grant execute on function public.submit_donation_review(uuid, integer, text) to authenticated;

-- A decline is not a rating. These notifications only report request status.
create or replace function public.notify_contact_status_change()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if new.status is distinct from old.status then
    insert into public.notifications (user_id, title, body)
    values
      (new.donor_id, 'Request ' || new.status, 'A blood contact request you are part of is now ' || new.status || '.'),
      (new.recipient_id, 'Request ' || new.status, 'Your donor contact request is now ' || new.status || '.');
  end if;
  return new;
end;
$$;

drop trigger if exists contact_status_notification on public.donor_contact_requests;
create trigger contact_status_notification after update on public.donor_contact_requests
for each row execute function public.notify_contact_status_change();

-- Defence in depth: the recipient of a contact request must own the blood request.
create or replace function public.validate_contact_request_owner()
returns trigger language plpgsql as $$
begin
  if not exists (
    select 1 from public.blood_requests r
    where r.id = new.request_id and r.recipient_id = new.recipient_id
  ) then
    raise exception 'Request recipient does not own the blood request';
  end if;
  return new;
end;
$$;

drop trigger if exists contact_request_owner_check on public.donor_contact_requests;
create trigger contact_request_owner_check before insert on public.donor_contact_requests
for each row execute function public.validate_contact_request_owner();
