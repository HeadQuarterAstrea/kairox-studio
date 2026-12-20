create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  roblox_username text not null check (char_length(roblox_username) between 3 and 20),
  discord_contact text check (discord_contact is null or char_length(discord_contact) <= 100),
  role text not null check (role in ('builder', 'scripter', 'designer', 'community', 'other')),
  motivation text not null check (char_length(motivation) between 30 and 1500),
  privacy_consent boolean not null check (privacy_consent),
  status text not null default 'new' check (status in ('new', 'reviewing', 'accepted', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

create or replace function public.is_kairox_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

alter table public.applications enable row level security;
alter table public.admin_users enable row level security;

revoke all on table public.admin_users from anon, authenticated;
revoke all on function public.is_kairox_admin() from public, anon, authenticated;
grant insert on table public.applications to anon, authenticated;
grant select, update on table public.applications to authenticated;
grant execute on function public.is_kairox_admin() to authenticated;

drop policy if exists "Anyone can submit an application" on public.applications;
create policy "Anyone can submit an application"
on public.applications for insert
to anon, authenticated
with check (status = 'new');

drop policy if exists "Kairox admins can read applications" on public.applications;
create policy "Kairox admins can read applications"
on public.applications for select
to authenticated
using ((select public.is_kairox_admin()));

drop policy if exists "Kairox admins can update applications" on public.applications;
create policy "Kairox admins can update applications"
on public.applications for update
to authenticated
using ((select public.is_kairox_admin()))
with check ((select public.is_kairox_admin()));

-- Après avoir créé un utilisateur dans Supabase Auth, remplace l'adresse ci-dessous
-- par son e-mail, puis exécute cette requête dans l'éditeur SQL :
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'admin@example.com';
