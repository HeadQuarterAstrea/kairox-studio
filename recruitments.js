const config = window.KAIROX_CONFIG ?? {};
const supabaseUrl = (config.supabaseUrl ?? "").replace(/\/+$/, "");
const supabaseAnonKey = config.supabaseAnonKey ?? "";
const groups = [
  {
    label: "Direction & Administration",
    roles: ["direction", "superviseur", "administrateur"],
  },
  {
    label: "Pôle Modération",
    roles: ["moderateur_junior", "moderateur_titulaire", "moderateur_senior"],
  },
  {
    label: "Pôle Animation",
    roles: ["animateur_junior", "animateur"],
  },
  {
    label: "Gestion Développement",
    roles: ["gestion_developpement"],
  },
  {
    label: "Pôle Créativité",
    roles: ["developpeur", "loriste"],
  },
];
const container = document.querySelector("#recruitment-groups");
const count = document.querySelector("#openings-count");
const status = document.querySelector("#openings-status");

function message(text, isError = false) {
  status.textContent = text;
  status.classList.toggle("is-error", isError);
}

function makeRoleCard(role, opening, available) {
  const card = document.createElement("article");
  card.className = `recruitment-role${opening ? " is-open" : ""}`;

  const heading = document.createElement("h3");
  heading.textContent = role.label;
  card.append(heading);

  if (!available) {
    const unavailable = document.createElement("span");
    unavailable.className = "recruitment-state";
    unavailable.textContent = "Statut indisponible";
    card.append(unavailable);
    return card;
  }

  if (opening) {
    const state = document.createElement("span");
    state.className = "recruitment-state is-open";
    state.textContent = "Ouvert";
    card.append(state);

    if (opening.description) {
      const description = document.createElement("p");
      description.className = "opening-description";
      description.textContent = opening.description;
      card.append(description);
    }

    const action = document.createElement("a");
    action.className = "button button-primary";
    action.href = `candidature.html?id=${encodeURIComponent(opening.id)}`;
    action.textContent = "Postuler";
    card.append(action);
    return card;
  }

  const state = document.createElement("span");
  state.className = "recruitment-state";
  state.textContent = "Fermé";
  card.append(state);
  return card;
}

function renderGroups(openings, available) {
  const openingsByRole = new Map(
    openings.map((opening) => [opening.role, opening]),
  );
  const rolesById = new Map(window.KAIROX_ROLES.map((role) => [role.value, role]));
  const sections = groups.map((group) => {
    const section = document.createElement("section");
    section.className = "recruitment-group";
    const heading = document.createElement("h3");
    heading.textContent = group.label;
    const list = document.createElement("div");
    list.className = "recruitment-role-list";

    group.roles.forEach((roleId) => {
      const role = rolesById.get(roleId);
      if (role) list.append(makeRoleCard(role, openingsByRole.get(roleId), available));
    });

    section.append(heading, list);
    return section;
  });
  container.replaceChildren(...sections);
}

async function loadOpenings() {
  if (!supabaseUrl || !supabaseAnonKey) {
    count.textContent = "Recrutements indisponibles";
    renderGroups([], false);
    message("Le service de recrutement n'est pas configuré.", true);
    return;
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/recruitment_openings?select=id,role,description,opened_at&is_open=eq.true&order=opened_at.desc`,
      { headers: { apikey: supabaseAnonKey } },
    );
    if (!response.ok) throw new Error(`Chargement impossible (HTTP ${response.status}).`);

    const openings = await response.json();
    const validOpenings = openings.filter((opening) =>
      groups.some((group) => group.roles.includes(opening.role)),
    );
    count.textContent = `${validOpenings.length} poste${validOpenings.length === 1 ? "" : "s"} ouvert${validOpenings.length === 1 ? "" : "s"}`;
    renderGroups(validOpenings, true);
    message(
      validOpenings.length
        ? ""
        : "Aucun recrutement n'est ouvert pour le moment. Reviens bientôt !",
    );
  } catch (error) {
    count.textContent = "Chargement impossible";
    renderGroups([], false);
    message("Impossible de charger les recrutements. Réessaie plus tard.", true);
    console.error(error);
  }
}

loadOpenings();
