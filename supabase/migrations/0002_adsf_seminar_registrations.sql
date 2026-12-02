-- Seminar registrations (e.g. 4–6 December 2026 seminars). Same access model as
-- adsf_registrations: anyone can submit, only listed admins can read/manage.
create table public.adsf_seminar_registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  seminar text not null check (char_length(seminar) between 1 and 80),
  studio text not null check (char_length(studio) between 1 and 80),
  group_id text not null check (char_length(group_id) between 1 and 40),
  kind text not null check (kind in ('solo', 'couple', 'teacher')),
  p1_first text not null check (char_length(p1_first) between 1 and 80),
  p1_last text not null check (char_length(p1_last) between 1 and 80),
  p1_birth_year int check (p1_birth_year is null or p1_birth_year between 1930 and 2030),
  p2_first text check (p2_first is null or char_length(p2_first) between 1 and 80),
  p2_last text check (p2_last is null or char_length(p2_last) between 1 and 80),
  p2_birth_year int check (p2_birth_year is null or p2_birth_year between 1930 and 2030),
  email text not null check (char_length(email) between 5 and 200),
  phone text check (phone is null or char_length(phone) between 5 and 40),
  fee int not null check (fee between 0 and 10000),
  status text not null default 'new' check (status in ('new', 'paid', 'cancelled')),
  check (kind <> 'couple' or (p2_first is not null and p2_last is not null and p2_birth_year is not null)),
  check (kind = 'couple' or (p2_first is null and p2_last is null and p2_birth_year is null))
);
create index adsf_seminar_registrations_idx on public.adsf_seminar_registrations (seminar, studio, group_id);
alter table public.adsf_seminar_registrations enable row level security;

create policy "public can submit seminar registrations" on public.adsf_seminar_registrations
  for insert to anon, authenticated with check (status = 'new');
create policy "admins read seminar registrations" on public.adsf_seminar_registrations
  for select to authenticated using ((select public.adsf_is_admin()));
create policy "admins update seminar registrations" on public.adsf_seminar_registrations
  for update to authenticated using ((select public.adsf_is_admin())) with check ((select public.adsf_is_admin()));
create policy "admins delete seminar registrations" on public.adsf_seminar_registrations
  for delete to authenticated using ((select public.adsf_is_admin()));

grant insert on public.adsf_seminar_registrations to anon;
grant select, insert, update, delete on public.adsf_seminar_registrations to authenticated;
