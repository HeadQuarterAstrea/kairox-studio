update public.recruitment_openings
set is_open = false,
    closed_at = coalesce(closed_at, now())
where is_open
  and role not in (
    'moderateur_junior',
    'moderateur_titulaire',
    'moderateur_senior',
    'animateur_junior',
    'animateur',
    'developpeur',
    'loriste'
  );

alter table public.recruitment_openings
  add constraint recruitment_openings_allowed_poles_check
  check (
    not is_open
    or role in (
      'moderateur_junior',
      'moderateur_titulaire',
      'moderateur_senior',
      'animateur_junior',
      'animateur',
      'developpeur',
      'loriste'
    )
  );
