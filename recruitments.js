const config = window.KAIROX_CONFIG ?? {};
const supabaseUrl = (config.supabaseUrl ?? "").replace(/\/+$/, "");
const supabaseAnonKey = config.supabaseAnonKey ?? "";
const container = document.querySelector("#recruitment-groups");
const count = document.querySelector("#openings-count");
const status = document.querySelector("#openings-status");

function message(text, isError = false) {
  status.textContent = text;
  status.classList.toggle("is-error", isError);
}

function makePoleCard(pole, opening, available) {
  const card = document.createElement("article");
  card.className = `recruitment-pole-card${opening ? " is-open" : ""}`;

  const heading = document.createElement("h3");
  heading.textContent = pole.label;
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

function renderPoles(openings, available) {
  const openingsByRole = new Map(
    openings.map((opening) => [opening.role, opening]),
  );
  const cards = window.KAIROX_RECRUITMENT_POLES.map((pole) =>
    makePoleCard(pole, openingsByRole.get(pole.value), available),
  );
  container.replaceChildren(...cards);
}

async function loadOpenings() {
  if (!supabaseUrl || !supabaseAnonKey) {
    count.textContent = "Recrutements indisponibles";
    renderPoles([], false);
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
      window.KAIROX_RECRUITMENT_POLES.some((pole) => pole.value === opening.role),
    );
    count.textContent = `${validOpenings.length} pôle${validOpenings.length === 1 ? "" : "s"} ouvert${validOpenings.length === 1 ? "" : "s"}`;
    renderPoles(validOpenings, true);
    message(
      validOpenings.length
        ? ""
        : "Aucun recrutement n'est ouvert pour le moment. Reviens bientôt !",
    );
  } catch (error) {
    count.textContent = "Chargement impossible";
    renderPoles([], false);
    message("Impossible de charger les recrutements. Réessaie plus tard.", true);
    console.error(error);
  }
}

loadOpenings();
