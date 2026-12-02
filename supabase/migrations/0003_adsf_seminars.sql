-- Seminars are managed from /admin. Groups, studios and breaks live on the row.
create table public.adsf_seminars (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  title jsonb not null,            -- {ka, ru, en}
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  registration_open boolean not null default false,
  fee_per_person int not null default 0 check (fee_per_person between 0 and 100000),
  fee_note jsonb not null default '{}'::jsonb,
  note jsonb not null default '{}'::jsonb,
  studios text[] not null default '{}',
  groups jsonb not null default '[]'::jsonb,  -- [{id, label:{ka,ru,en}, kind, sessions:[{time, coach}]}]
  breaks text[] not null default '{}'         -- ["13:00"]
);
alter table public.adsf_seminars enable row level security;

create policy "anyone can read seminars" on public.adsf_seminars for select to anon, authenticated using (true);
create policy "admins insert seminars" on public.adsf_seminars for insert to authenticated with check ((select public.adsf_is_admin()));
create policy "admins update seminars" on public.adsf_seminars for update to authenticated using ((select public.adsf_is_admin())) with check ((select public.adsf_is_admin()));
create policy "admins delete seminars" on public.adsf_seminars for delete to authenticated using ((select public.adsf_is_admin()));
grant select on public.adsf_seminars to anon;
grant select, insert, update, delete on public.adsf_seminars to authenticated;
-- The first seminar (slug dec-2026) was inserted with data from the old content/seminars.ts.
