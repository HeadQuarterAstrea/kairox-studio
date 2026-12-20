create table if not exists public.staff_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in (
    'direction',
    'superviseur',
    'administrateur',
    'moderateur_junior',
    'moderateur_titulaire',
    'moderateur_senior',
    'animateur_junior',
    'animateur',
    'gestion_developpement',
    'developpeur',
    'loriste'
  )),
  added_at timestamptz not null default now()
);

create table if not exists public.recruitment_openings (
  id uuid primary key default gen_random_uuid(),
  role text not null check (role in (
    'direction',
    'superviseur',
    'administrateur',
    'moderateur_junior',
    'moderateur_titulaire',
    'moderateur_senior',
    'animateur_junior',
    'animateur',
    'gestion_developpement',
    'developpeur',
    'loriste'
  )),
  department text not null,
  description text not null default '' check (char_length(description) <= 500),
  is_open boolean not null default true,
  opened_by uuid not null default auth.uid() references auth.users (id),
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists one_opening_per_role
on public.recruitment_openings (role)
where is_open;

alter table public.applications
  drop constraint if exists applications_role_check;

alter table public.applications
  add constraint applications_role_check check (role in (
    'builder', 'scripter', 'designer', 'community', 'other',
    'direction', 'superviseur', 'administrateur',
    'moderateur_junior', 'moderateur_titulaire', 'moderateur_senior',
    'animateur_junior', 'animateur', 'gestion_developpement',
    'developpeur', 'loriste'
  ));

alter table public.applications
  add column if not exists recruitment_opening_id uuid
  references public.recruitment_openings (id) on delete set null;

create or replace function public.is_kairox_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    exists (
      select 1
      from public.staff_members
      where user_id = (select auth.uid())
        and role in ('direction', 'superviseur', 'administrateur')
    )
    or exists (
      select 1
      from public.admin_users
      where user_id = (select auth.uid())
    );
$$;

alter table public.staff_members enable row level security;
alter table public.recruitment_openings enable row level security;

revoke all on table public.staff_members from anon, authenticated;
revoke all on table public.recruitment_openings from anon, authenticated;
revoke all on function public.is_kairox_manager() from public, anon, authenticated;
grant select on table public.recruitment_openings to anon, authenticated;
grant insert, update, delete on table public.recruitment_openings to authenticated;
grant execute on function public.is_kairox_manager() to anon, authenticated;
grant select, update on table public.applications to authenticated;

drop policy if exists "Anyone can submit an application" on public.applications;
create policy "Anyone can submit an application"
on public.applications for insert
to anon, authenticated
with check (
  status = 'new'
  and privacy_consent
  and recruitment_opening_id is not null
  and exists (
    select 1
    from public.recruitment_openings
    where id = recruitment_opening_id
      and role = applications.role
      and is_open
  )
);

drop policy if exists "Kairox admins can read applications" on public.applications;
drop policy if exists "Kairox managers can read applications" on public.applications;
create policy "Kairox managers can read applications"
on public.applications for select
to authenticated
using ((select public.is_kairox_manager()));

drop policy if exists "Kairox admins can update applications" on public.applications;
drop policy if exists "Kairox managers can update applications" on public.applications;
create policy "Kairox managers can update applications"
on public.applications for update
to authenticated
using ((select public.is_kairox_manager()))
with check ((select public.is_kairox_manager()));

drop policy if exists "Public can view open recruitment" on public.recruitment_openings;
create policy "Public can view open recruitment"
on public.recruitment_openings for select
to anon, authenticated
using (is_open or (select public.is_kairox_manager()));

drop policy if exists "Kairox managers can open recruitment" on public.recruitment_openings;
create policy "Kairox managers can open recruitment"
on public.recruitment_openings for insert
to authenticated
with check (
  (select public.is_kairox_manager())
  and is_open
  and opened_by = (select auth.uid())
);

drop policy if exists "Kairox managers can update recruitment" on public.recruitment_openings;
create policy "Kairox managers can update recruitment"
on public.recruitment_openings for update
to authenticated
using ((select public.is_kairox_manager()))
with check ((select public.is_kairox_manager()));

drop policy if exists "Kairox managers can delete recruitment" on public.recruitment_openings;
create policy "Kairox managers can delete recruitment"
on public.recruitment_openings for delete
to authenticated
using ((select public.is_kairox_manager()));
