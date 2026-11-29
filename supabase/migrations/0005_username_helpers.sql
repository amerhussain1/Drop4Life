-- Username availability, suggestions, and Google display-name fallback.
-- Availability must be checked with a security-definer function: direct
-- profile SELECT is private (phone numbers), so the client cannot query
-- another user's username.

create or replace function public.is_username_available(
  p_username text,
  p_user_id uuid default null
)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with candidate as (
    select lower(btrim(coalesce(p_username, ''))) as name
  )
  select
    name ~ '^[a-z0-9_]{3,20}$'
    and not exists (
      select 1
      from public.profiles pr
      where lower(pr.username) = candidate.name
        and (p_user_id is null or pr.id <> p_user_id)
    )
  from candidate;
$$;

revoke all on function public.is_username_available(text, uuid) from public;
grant execute on function public.is_username_available(text, uuid) to authenticated;

-- Returns available names derived from the display name the user typed.
create or replace function public.suggest_usernames(
  p_display_name text,
  p_limit integer default 5
)
returns table (username text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_clean text;
  v_base text;
  v_tokens text[];
  v_suffix text;
  v_candidate text;
  v_count integer := 0;
  v_limit integer := least(greatest(coalesce(p_limit, 5), 1), 8);
begin
  v_clean := lower(coalesce(p_display_name, ''));
  v_clean := regexp_replace(v_clean, '[^a-z0-9_]+', '_', 'g');
  v_clean := regexp_replace(v_clean, '_+', '_', 'g');
  v_clean := btrim(v_clean, '_');
  v_clean := left(v_clean, 15);
  if length(v_clean) < 3 then
    v_clean := 'user_' || case when length(v_clean) > 0 then v_clean else 'name' end;
  end if;

  select array_agg(part) into v_tokens
  from unnest(string_to_array(v_clean, '_')) as parts(part)
  where part <> '';

  for v_base in
    select distinct candidate
    from (
      values
        (v_clean),
        (case when cardinality(v_tokens) > 1 then v_tokens[1] || v_tokens[cardinality(v_tokens)] else null end),
        (case when cardinality(v_tokens) > 1 then v_tokens[1] || '_' || v_tokens[cardinality(v_tokens)] else null end),
        (v_tokens[1])
    ) as options(candidate)
    where candidate is not null and candidate ~ '^[a-z0-9_]{3,20}$'
  loop
    if public.is_username_available(v_base, null) then
      username := v_base;
      return next;
      v_count := v_count + 1;
    end if;
    exit when v_count >= v_limit;

    foreach v_suffix in array array['1', '2', '3', '4', '5', '7', '10', '_1', '_2', '_3'] loop
      v_candidate := left(v_base, 20 - length(v_suffix)) || v_suffix;
      if public.is_username_available(v_candidate, null) then
        username := v_candidate;
        return next;
        v_count := v_count + 1;
      end if;
      exit when v_count >= v_limit;
    end loop;
    exit when v_count >= v_limit;
  end loop;
end;
$$;

revoke all on function public.suggest_usernames(text, integer) from public;
grant execute on function public.suggest_usernames(text, integer) to authenticated;

-- Google sends the person's name as full_name/name, not display_name.
-- Keep the original normalization and duplicate-safe username generation.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  base_name text;
  final_name text;
  v_display_name text;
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

  v_display_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'name', ''),
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    'Drop4Life user'
  );

  insert into public.profiles (
    id, username, display_name, phone_number, blood_group, current_mode, is_donor_available, location_mode
  ) values (
    new.id,
    final_name,
    left(v_display_name, 80),
    nullif(new.raw_user_meta_data ->> 'phone_number', ''),
    nullif(new.raw_user_meta_data ->> 'blood_group', ''),
    case when new.raw_user_meta_data ->> 'current_mode' = 'donor' then 'donor' else 'recipient' end,
    false,
    'off'
  );
  return new;
end;
$$;
