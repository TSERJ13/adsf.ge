-- Initial admin. The user must also exist in Supabase Auth with this email.
insert into public.admin_emails (email) values ('s.tsivtsivadze@adsf.ge')
on conflict do nothing;
