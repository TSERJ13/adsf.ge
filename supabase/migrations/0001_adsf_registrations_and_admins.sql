-- ADSF (adsf.ge): competition registrations + admin access.
-- Lives in a Supabase project shared with other apps, so every object is prefixed adsf_.
-- Admins are users whose (lowercase) email is listed in public.adsf_admin_emails.

create table public.adsf_admin_emails (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
alter table public.adsf_admin_emails enable row level security;

create or replace function public.adsf_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.adsf_admin_emails
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.adsf_is_admin() from public;
revoke execute on function public.adsf_is_admin() from anon;
grant execute on function public.adsf_is_admin() to authenticated;

create policy "admins read admin list" on public.adsf_admin_emails
  for select to authenticated using ((select public.adsf_is_admin()));

create table public.adsf_registrations (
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
create index adsf_registrations_competition_idx on public.adsf_registrations (competition_slug, created_at desc);
alter table public.adsf_registrations enable row level security;

-- Anyone may submit; nobody but admins may read, change or delete.
create policy "public can submit registrations" on public.adsf_registrations
  for insert to anon, authenticated with check (status = 'new');
create policy "admins read registrations" on public.adsf_registrations
  for select to authenticated using ((select public.adsf_is_admin()));
create policy "admins update registrations" on public.adsf_registrations
  for update to authenticated using ((select public.adsf_is_admin())) with check ((select public.adsf_is_admin()));
create policy "admins delete registrations" on public.adsf_registrations
  for delete to authenticated using ((select public.adsf_is_admin()));

grant insert on public.adsf_registrations to anon;
grant select, insert, update, delete on public.adsf_registrations to authenticated;
-- Initial admin. The user must also exist in Supabase Auth with this email.
insert into public.adsf_admin_emails (email) values ('admin@adsf.ge')
on conflict do nothing;
