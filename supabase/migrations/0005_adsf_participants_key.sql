-- Each seminar's participants list is reachable only with its secret key (shared by the admin).
alter table public.adsf_seminars
  add column participants_key text not null default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);

-- The key must not be readable by the public (seminars are publicly readable).
revoke select on public.adsf_seminars from anon;
grant select (id, created_at, slug, title, start_date, end_date, registration_open, fee_per_person, fee_note, note, studios, groups, breaks)
  on public.adsf_seminars to anon;

drop function if exists public.adsf_public_participants(text);
create or replace function public.adsf_public_participants(p_seminar text, p_key text)
returns table (group_id text, kind text, studio text, p1 text, p2 text, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select r.group_id, r.kind, r.studio,
         trim(r.p1_first || ' ' || r.p1_last),
         case when r.p2_first is null then null else trim(r.p2_first || ' ' || coalesce(r.p2_last, '')) end,
         r.created_at
  from public.adsf_seminar_registrations r
  join public.adsf_seminars s on s.slug = r.seminar
  where r.seminar = p_seminar and s.participants_key = p_key and r.status <> 'cancelled'
  order by r.created_at;
$$;
revoke all on function public.adsf_public_participants(text, text) from public;
grant execute on function public.adsf_public_participants(text, text) to anon, authenticated;

create or replace function public.adsf_participants_key_ok(p_seminar text, p_key text)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.adsf_seminars where slug = p_seminar and participants_key = p_key); $$;
revoke all on function public.adsf_participants_key_ok(text, text) from public;
grant execute on function public.adsf_participants_key_ok(text, text) to anon, authenticated;
