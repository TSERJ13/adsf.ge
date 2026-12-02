-- Public list of seminar participants: names, studio and group only (no birth year, phone or email).
create or replace function public.adsf_public_participants(p_seminar text)
returns table (group_id text, kind text, studio text, p1 text, p2 text, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select r.group_id, r.kind, r.studio,
         trim(r.p1_first || ' ' || r.p1_last),
         case when r.p2_first is null then null else trim(r.p2_first || ' ' || coalesce(r.p2_last, '')) end,
         r.created_at
  from public.adsf_seminar_registrations r
  where r.seminar = p_seminar and r.status <> 'cancelled'
  order by r.created_at;
$$;
revoke all on function public.adsf_public_participants(text) from public;
grant execute on function public.adsf_public_participants(text) to anon, authenticated;
