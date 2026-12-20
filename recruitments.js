const config = window.KAIROX_CONFIG ?? {};
const supabaseUrl = (config.supabaseUrl ?? "").replace(/\/+$/, "");
const supabaseAnonKey = config.supabaseAnonKey ?? "";
const list = document.querySelector("#openings-list");
const count = document.querySelector("#openings-count");
const status = document.querySelector("#openings-status");

function message(text, isError = false) {
  status.textContent = text;
  status.classList.toggle("is-error", isError);
}

function makeOpeningCard(opening) {
  const role = window.KAIROX_ROLES.find((item) => item.value === opening.role);
  if (!role) return null;

  const card = document.createElement("article");
  card.className = "opening-card";
  const copy = document.createElement("div");
  const department = document.createElement("p");
  department.className = "role-pole";
  department.textContent = role.department;
  const heading = document.createElement("h3");
  heading.textContent = role.label;
  const description = document.createElement("p");
  description.className = "opening-description";
  description.textContent = opening.description || "L'équipe Kairox Studio recrute pour ce rôle.";
  copy.append(department, heading, description);
  const action = document.createElement("a");
  action.className = "button button-primary";
  action.href = `candidature.html?id=${encodeURIComponent(opening.id)}`;
  action.textContent = "Postuler";
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "→";
  action.append(arrow);
  card.append(copy, action);
  return card;
}

async function loadOpenings() {
  if (!supabaseUrl || !supabaseAnonKey) {
    count.textContent = "Recrutements indisponibles";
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
    count.textContent = `${openings.length} poste${openings.length === 1 ? "" : "s"} ouvert${openings.length === 1 ? "" : "s"}`;
    list.replaceChildren();
    const cards = openings.map(makeOpeningCard).filter(Boolean);
    if (cards.length === 0) {
      message("Aucun recrutement n'est ouvert pour le moment. Reviens bientôt !");
      return;
    }
    list.append(...cards);
    message("");
  } catch (error) {
    count.textContent = "Chargement impossible";
    message("Impossible de charger les recrutements. Réessaie plus tard.", true);
    console.error(error);
  }
}

loadOpenings();
