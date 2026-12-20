alter table public.staff_members
  add column if not exists display_name text not null default 'Membre Staff';

create table if not exists public.server_status (
  id boolean primary key default true check (id),
  status text not null default 'online'
    check (status in ('online', 'degraded', 'maintenance', 'offline')),
  message text not null default '' check (char_length(message) <= 500),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.server_status (id, status, message)
values (true, 'online', 'Tous les services fonctionnent normalement.')
on conflict (id) do nothing;

create table if not exists public.community_feedback (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('review', 'bug')),
  roblox_username text not null check (char_length(roblox_username) between 3 and 20),
  title text not null check (char_length(title) between 3 and 100),
  details text not null check (char_length(details) between 20 and 2000),
  rating smallint check (rating is null or rating between 1 and 5),
  contact text check (contact is null or char_length(contact) <= 100),
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'resolved', 'closed')),
  created_at timestamptz not null default now(),
  check ((kind = 'review' and rating is not null) or (kind = 'bug' and rating is null))
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('unban', 'support')),
  roblox_username text not null check (char_length(roblox_username) between 3 and 20),
  contact text not null check (char_length(contact) between 2 and 100),
  subject text not null check (char_length(subject) between 3 and 120),
  details text not null check (char_length(details) between 30 and 2000),
  assigned_admin uuid references public.staff_members (user_id) on delete set null,
  status text not null default 'new'
    check (status in ('new', 'assigned', 'reviewing', 'resolved', 'rejected')),
  created_at timestamptz not null default now(),
  check (kind <> 'unban' or char_length(details) >= 50)
);

alter table public.server_status enable row level security;
alter table public.community_feedback enable row level security;
alter table public.support_tickets enable row level security;

revoke all on table public.server_status from anon, authenticated;
revoke all on table public.community_feedback from anon, authenticated;
revoke all on table public.support_tickets from anon, authenticated;

grant select on table public.server_status to anon, authenticated;
grant update on table public.server_status to authenticated;
grant insert on table public.server_status to authenticated;
grant insert on table public.community_feedback to anon, authenticated;
grant select, update on table public.community_feedback to authenticated;
grant insert on table public.support_tickets to anon, authenticated;
grant select, update on table public.support_tickets to authenticated;
grant select on table public.staff_members to authenticated;

drop policy if exists "Public can read server status" on public.server_status;
create policy "Public can read server status"
on public.server_status for select
to anon, authenticated
using (true);

drop policy if exists "Managers can update server status" on public.server_status;
create policy "Managers can update server status"
on public.server_status for update
to authenticated
using ((select public.is_kairox_manager()))
with check ((select public.is_kairox_manager()));

drop policy if exists "Managers can initialize server status" on public.server_status;
create policy "Managers can initialize server status"
on public.server_status for insert
to authenticated
with check ((select public.is_kairox_manager()));

drop policy if exists "Anyone can send feedback" on public.community_feedback;
create policy "Anyone can send feedback"
on public.community_feedback for insert
to anon, authenticated
with check (status = 'new');

drop policy if exists "Managers can read feedback" on public.community_feedback;
create policy "Managers can read feedback"
on public.community_feedback for select
to authenticated
using ((select public.is_kairox_manager()));

drop policy if exists "Managers can update feedback" on public.community_feedback;
create policy "Managers can update feedback"
on public.community_feedback for update
to authenticated
using ((select public.is_kairox_manager()))
with check ((select public.is_kairox_manager()));

drop policy if exists "Anyone can create support tickets" on public.support_tickets;
create policy "Anyone can create support tickets"
on public.support_tickets for insert
to anon, authenticated
with check (status = 'new' and assigned_admin is null);

drop policy if exists "Managers can read support tickets" on public.support_tickets;
create policy "Managers can read support tickets"
on public.support_tickets for select
to authenticated
using ((select public.is_kairox_manager()));

drop policy if exists "Managers can update support tickets" on public.support_tickets;
create policy "Managers can update support tickets"
on public.support_tickets for update
to authenticated
using ((select public.is_kairox_manager()))
with check (
  (select public.is_kairox_manager())
  and (
    assigned_admin is null
    or exists (
      select 1
      from public.staff_members
      where user_id = assigned_admin
        and role in ('direction', 'superviseur', 'administrateur')
    )
  )
);

drop policy if exists "Managers can view eligible support admins" on public.staff_members;
create policy "Managers can view eligible support admins"
on public.staff_members for select
to authenticated
using (
  (select public.is_kairox_manager())
  and role in ('direction', 'superviseur', 'administrateur')
);
