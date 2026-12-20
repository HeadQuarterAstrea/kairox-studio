update public.recruitment_openings
set is_open = false,
    closed_at = coalesce(closed_at, now())
where is_open;

alter table public.recruitment_openings
  drop constraint if exists recruitment_openings_allowed_poles_check;

alter table public.recruitment_openings
  drop constraint if exists recruitment_openings_role_check;

alter table public.recruitment_openings
  add constraint recruitment_openings_allowed_poles_check
  check (
    not is_open
    or role in ('pole_moderation', 'pole_animation', 'pole_creativite')
  );

alter table public.applications
  drop constraint if exists applications_role_check;

alter table public.applications
  add constraint applications_role_check check (role in (
    'builder', 'scripter', 'designer', 'community', 'other',
    'direction', 'superviseur', 'administrateur',
    'moderateur_junior', 'moderateur_titulaire', 'moderateur_senior',
    'animateur_junior', 'animateur', 'gestion_developpement',
    'developpeur', 'loriste',
    'pole_moderation', 'pole_animation', 'pole_creativite'
  ));
