-- ADSF: competition registrations + admin access.
-- Admins are users whose (lowercase) email is listed in public.admin_emails.

create table public.admin_emails (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
alter table public.admin_emails enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_emails
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_admin() from public;
revoke execute on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;

create policy "admins read admin list" on public.admin_emails
  for select to authenticated using ((select public.is_admin()));

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  competition_slug text not null check (char_length(competition_slug) between 1 and 120),
  partner1_name text not null check (char_length(partner1_name) between 2 and 120),
  partner1_birth date not null,
  partner2_name text check (partner2_name is null or char_length(partner2_name) between 2 and 120),
  partner2_birth date,
  club text not null check (char_length(club) between 1 and 160),
  coach text not null check (char_length(coach) between 1 and 160),
  age_category text not null check (char_length(age_category) between 1 and 80),
  discipline text not null check (char_length(discipline) between 1 and 80),
  phone text not null check (char_length(phone) between 5 and 40),
  email text not null check (char_length(email) between 5 and 200),
  note text check (note is null or char_length(note) <= 1000),
  status text not null default 'new' check (status in ('new', 'confirmed', 'rejected'))
);
create index registrations_competition_idx on public.registrations (competition_slug, created_at desc);
alter table public.registrations enable row level security;

-- Anyone may submit; nobody but admins may read, change or delete.
create policy "public can submit registrations" on public.registrations
  for insert to anon, authenticated with check (status = 'new');
create policy "admins read registrations" on public.registrations
  for select to authenticated using ((select public.is_admin()));
create policy "admins update registrations" on public.registrations
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete registrations" on public.registrations
  for delete to authenticated using ((select public.is_admin()));

grant insert on public.registrations to anon;
grant select, insert, update, delete on public.registrations to authenticated;
