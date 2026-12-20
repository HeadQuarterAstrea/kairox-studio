const config = window.KAIROX_CONFIG ?? {};
const supabaseUrl = (config.supabaseUrl ?? "").replace(/\/+$/, "");
const supabaseAnonKey = config.supabaseAnonKey ?? "";
const loginForm = document.querySelector("#admin-login");
const dashboard = document.querySelector("#admin-dashboard");
const adminStatus = document.querySelector("#admin-status");
const applicationsList = document.querySelector("#applications-list");
const applicationCount = document.querySelector("#application-count");
const openingForm = document.querySelector("#opening-manager-form");
const openingRole = document.querySelector("#opening-role");
const openingList = document.querySelector("#opening-manager-list");
const openingSubmit = document.querySelector("#opening-submit");
const sessionStorageKey = "kairox-admin-session";
const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

document.querySelector("#year").textContent = new Date().getFullYear();

window.KAIROX_ROLES
  .filter((role) => window.KAIROX_RECRUITMENT_ROLE_VALUES.includes(role.value))
  .forEach((role) => {
    const option = document.createElement("option");
    option.value = role.value;
    option.textContent = `${role.label} — ${role.department}`;
    openingRole.append(option);
  });

function showStatus(message, isError = false) {
  adminStatus.textContent = message;
  adminStatus.classList.toggle("is-error", isError);
}

function getLoginFailureMessage(status) {
  if (status === 400) {
    return "Adresse ou mot de passe incorrect, ou compte absent de Supabase Auth. Crée d'abord le compte dans Supabase > Authentication > Users.";
  }
  if (status === 401) {
    return "Supabase a refusé la clé publique du site. Vérifie l'URL et la clé dans config.js.";
  }
  if (status === 404) {
    return "Le service Auth de ce projet Supabase est introuvable. Vérifie l'URL du projet dans config.js.";
  }
  if (status === 429) {
    return "Trop de tentatives de connexion. Attends quelques minutes avant de réessayer.";
  }
  return `Supabase n'a pas pu traiter la connexion (HTTP ${status}). Vérifie que le projet est actif.`;
}

function getStaffPermissionMessage() {
  return "Le mot de passe est accepté, mais ce compte n'a pas le rôle de gestion dans le projet Supabase utilisé par le site. Vérifie que supabase/add-admin.example.sql a été exécuté dans ce même projet et que l'adresse du script correspond à ton compte Auth.";
}

function readSession() {
  const stored = sessionStorage.getItem(sessionStorageKey);
  if (!stored) return null;

  try {
    const session = JSON.parse(stored);
    if (!session.accessToken || session.expiresAt <= Date.now()) {
      sessionStorage.removeItem(sessionStorageKey);
      return null;
    }
    return session;
  } catch {
    sessionStorage.removeItem(sessionStorageKey);
    return null;
  }
}

function setAuthenticated(isAuthenticated) {
  loginForm.hidden = isAuthenticated;
  dashboard.hidden = !isAuthenticated;
}

async function adminRequest(path, options = {}) {
  const session = readSession();
  if (!session) throw new Error("Session expirée. Reconnecte-toi.");

  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${session.accessToken}`,
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(`La requête a échoué (HTTP ${response.status}).`);
  }

  if (response.status === 204 || options.headers?.Prefer?.includes("return=minimal")) return null;
  return response.json();
}

function createApplicationCard(application) {
  const card = document.createElement("article");
  card.className = "application-card";

  const heading = document.createElement("div");
  heading.className = "application-card-heading";
  const name = document.createElement("h3");
  name.textContent = application.roblox_username;
  const date = document.createElement("time");
  date.dateTime = application.created_at;
  date.textContent = new Date(application.created_at).toLocaleString("fr-FR");
  heading.append(name, date);

  const role = document.createElement("p");
  role.className = "application-role";
  const roleLabels = {
    direction: "Direction",
    superviseur: "Superviseur",
    administrateur: "Administrateur",
    moderateur_junior: "Modérateur Junior",
    moderateur_titulaire: "Modérateur Titulaire",
    moderateur_senior: "Modérateur Sénior",
    animateur_junior: "Animateur Junior",
    animateur: "Animateur",
    gestion_developpement: "Gestion Développement",
    developpeur: "Développeur",
    loriste: "Loriste",
  };
  const roleName = roleLabels[application.role] ?? application.role;
  role.textContent = `Poste : ${roleName}`;
  const contact = document.createElement("p");
  contact.textContent = application.discord_contact
    ? `Discord : ${application.discord_contact}`
    : "Aucun contact Discord renseigné.";
  const motivation = document.createElement("p");
  motivation.className = "application-motivation";
  motivation.textContent = application.motivation;

  const statusLabel = document.createElement("label");
  statusLabel.className = "application-status-label";
  statusLabel.textContent = "Statut";
  const status = document.createElement("select");
  status.setAttribute("aria-label", `Statut pour ${application.roblox_username}`);
  [
    ["new", "À examiner"],
    ["reviewing", "En cours"],
    ["accepted", "Acceptée"],
    ["rejected", "Refusée"],
  ].forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    status.append(option);
  });
  status.value = application.status;
  status.addEventListener("change", async () => {
    status.disabled = true;
    try {
      const updated = await adminRequest(
        `applications?id=eq.${encodeURIComponent(application.id)}&select=id`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
          body: JSON.stringify({ status: status.value }),
        },
      );
      if (!updated?.length) throw new Error("La candidature n'a pas été modifiée.");
      application.status = status.value;
      showStatus("Statut de la candidature mis à jour.");
    } catch (error) {
      status.value = application.status;
      showStatus("Impossible de modifier le statut. Vérifie ta session et la configuration.", true);
      console.error(error);
    } finally {
      status.disabled = false;
    }
  });
  statusLabel.append(status);
  card.append(heading, role, contact, motivation, statusLabel);
  return card;
}

async function loadApplications() {
  applicationsList.replaceChildren();
  applicationCount.textContent = "Chargement…";
  try {
    const applications = await adminRequest(
      "applications?select=id,roblox_username,discord_contact,role,motivation,status,created_at&order=created_at.desc",
    );
    applicationCount.textContent = `${applications.length} candidature${applications.length === 1 ? "" : "s"}`;
    if (applications.length === 0) {
      const empty = document.createElement("p");
      empty.className = "applications-empty";
      empty.textContent = "Aucune candidature pour le moment.";
      applicationsList.append(empty);
      return;
    }
    applications.forEach((application) => applicationsList.append(createApplicationCard(application)));
  } catch (error) {
    applicationCount.textContent = "Chargement impossible";
    showStatus("Impossible de charger les candidatures. Vérifie l'accès admin et la configuration Supabase.", true);
    console.error(error);
  }
}

function getLatestOpenings(openings) {
  const latest = new Map();
  openings.forEach((opening) => {
    if (!latest.has(opening.role)) latest.set(opening.role, opening);
  });
  return latest;
}

function createOpeningCard(opening) {
  const role = window.KAIROX_ROLES.find((item) => item.value === opening.role);
  if (!role) return null;

  const card = document.createElement("article");
  card.className = "opening-manager-card";
  const details = document.createElement("div");
  const department = document.createElement("p");
  department.className = "role-pole";
  department.textContent = role.department;
  const title = document.createElement("h3");
  title.textContent = role.label;
  const description = document.createElement("p");
  description.className = "opening-description";
  description.textContent = opening.description || "Aucune description renseignée.";
  details.append(department, title, description);

  const button = document.createElement("button");
  button.type = "button";
  button.className = opening.is_open ? "button button-outline" : "button button-primary";
  button.textContent = opening.is_open ? "Fermer le poste" : "Ouvrir le poste";
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      if (opening.is_open) {
        const updated = await adminRequest(
          `recruitment_openings?id=eq.${encodeURIComponent(opening.id)}&is_open=eq.true&select=id`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json", Prefer: "return=representation" },
            body: JSON.stringify({ is_open: false, closed_at: new Date().toISOString() }),
          },
        );
        if (!updated?.length) throw new Error("Ce poste n'a pas été fermé.");
      } else {
        const response = await adminRequest("recruitment_openings", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify({
            role: opening.role,
            department: role.department,
            description: opening.description ?? "",
          }),
        });
        if (response !== null) throw new Error("Réponse inattendue du serveur.");
      }
      showStatus(opening.is_open ? "Recrutement fermé." : "Recrutement ouvert.");
      await loadOpenings();
    } catch (error) {
      showStatus("Impossible de modifier ce recrutement. Vérifie les droits ou si ce poste est déjà ouvert.", true);
      console.error(error);
    } finally {
      button.disabled = false;
    }
  });
  card.append(details, button);
  return card;
}

async function loadOpenings() {
  openingList.replaceChildren();
  try {
    const openings = await adminRequest(
      "recruitment_openings?select=id,role,description,is_open,opened_at&order=opened_at.desc",
    );
    const latestOpenings = getLatestOpenings(openings);
    const cards = window.KAIROX_ROLES
      .filter((role) => window.KAIROX_RECRUITMENT_ROLE_VALUES.includes(role.value))
      .map((role) => latestOpenings.get(role.value))
      .filter(Boolean)
      .map(createOpeningCard)
      .filter(Boolean);

    if (cards.length === 0) {
      const empty = document.createElement("p");
      empty.className = "applications-empty";
      empty.textContent = "Aucun recrutement n'a encore été ouvert.";
      openingList.append(empty);
    } else {
      openingList.append(...cards);
    }

    const openRoles = new Set(
      openings.filter((opening) => opening.is_open).map((opening) => opening.role),
    );
    Array.from(openingRole.options).forEach((option) => {
      option.disabled = openRoles.has(option.value);
    });
    openingRole.value = window.KAIROX_ROLES.find((role) => !openRoles.has(role.value))?.value ?? "";
    openingSubmit.disabled = openingRole.value === "";
  } catch (error) {
    const failed = document.createElement("p");
    failed.className = "admin-status is-error";
    failed.textContent = "Impossible de charger les postes. Vérifie la migration Supabase.";
    openingList.append(failed);
    openingSubmit.disabled = true;
    console.error(error);
  }
}

openingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseConfigured || !openingRole.value) return;

  openingSubmit.disabled = true;
  try {
    const selectedRole = window.KAIROX_ROLES.find((role) => role.value === openingRole.value);
    const formData = new FormData(openingForm);
    const response = await adminRequest("recruitment_openings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        role: selectedRole.value,
        department: selectedRole.department,
        description: formData.get("description").trim(),
      }),
    });
    if (response !== null) throw new Error("Réponse inattendue du serveur.");
    openingForm.reset();
    showStatus("Le recrutement est ouvert. Le poste est maintenant visible sur le site.");
    await loadOpenings();
  } catch (error) {
    showStatus("Impossible d'ouvrir ce recrutement. Vérifie tes droits et l'état du poste.", true);
    console.error(error);
  } finally {
    openingSubmit.disabled = false;
  }
});

async function restoreSession() {
  setAuthenticated(true);
  try {
    const isManager = await adminRequest("rpc/is_kairox_manager", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (isManager !== true) throw new Error("Ce compte ne peut pas gérer les recrutements.");
    window.dispatchEvent(new Event("kairox:manager-ready"));
    await Promise.all([loadOpenings(), loadApplications()]);
  } catch (error) {
    sessionStorage.removeItem(sessionStorageKey);
    setAuthenticated(false);
    showStatus(`${getStaffPermissionMessage()} Seuls la Direction, les Superviseurs et les Administrateurs peuvent accéder à cet espace.`, true);
    console.error(error);
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseUrl || !supabaseAnonKey) {
    showStatus("Supabase n'est pas encore configuré. Consulte le README.", true);
    return;
  }

  const submitButton = loginForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  showStatus("Connexion…");
  const formData = new FormData(loginForm);

  let response;
  try {
    response = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        apikey: supabaseAnonKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });
  } catch (error) {
    showStatus("Impossible de joindre Supabase. Vérifie que le projet est actif et que l'URL du projet dans config.js est correcte.", true);
    console.error(error);
    submitButton.disabled = false;
    return;
  }

  if (!response.ok) {
    showStatus(getLoginFailureMessage(response.status), true);
    console.error(`Supabase authentication failed (HTTP ${response.status}).`);
    submitButton.disabled = false;
    return;
  }

  try {
    const result = await response.json();
    sessionStorage.setItem(sessionStorageKey, JSON.stringify({
      accessToken: result.access_token,
      expiresAt: Date.now() + result.expires_in * 1000,
    }));
    loginForm.reset();
    const isManager = await adminRequest("rpc/is_kairox_manager", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (isManager !== true) {
      sessionStorage.removeItem(sessionStorageKey);
      showStatus(getStaffPermissionMessage(), true);
      return;
    }
    setAuthenticated(true);
    showStatus("");
    window.dispatchEvent(new Event("kairox:manager-ready"));
    await Promise.all([loadOpenings(), loadApplications()]);
  } catch (error) {
    sessionStorage.removeItem(sessionStorageKey);
    setAuthenticated(false);
    showStatus(`La connexion Supabase a réussi, mais la vérification des droits Staff a échoué. ${getStaffPermissionMessage()}`, true);
    console.error(error);
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelector("#admin-logout").addEventListener("click", async () => {
  const session = readSession();
  let logoutMessage = "Tu es déconnecté·e.";
  if (session && supabaseUrl && supabaseAnonKey) {
    try {
      const response = await fetch(`${supabaseUrl}/auth/v1/logout`, {
        method: "POST",
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${session.accessToken}`,
        },
      });
      if (!response.ok) throw new Error(`Déconnexion distante impossible (HTTP ${response.status}).`);
    } catch (error) {
      logoutMessage = "Session supprimée de ce navigateur; déconnexion distante à vérifier.";
      console.error(error);
    } finally {
      sessionStorage.removeItem(sessionStorageKey);
    }
  } else {
    sessionStorage.removeItem(sessionStorageKey);
  }
  applicationsList.replaceChildren();
  setAuthenticated(false);
  showStatus(logoutMessage, logoutMessage !== "Tu es déconnecté·e.");
});

if (!supabaseConfigured) {
  showStatus("Supabase n'est pas configuré. Consulte le README pour activer l'espace Staff.", true);
} else if (readSession()) {
  restoreSession();
}
