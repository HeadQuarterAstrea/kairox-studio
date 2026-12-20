const config = window.KAIROX_CONFIG ?? {};
const supabaseUrl = (config.supabaseUrl ?? "").replace(/\/+$/, "");
const supabaseAnonKey = config.supabaseAnonKey ?? "";
const loginForm = document.querySelector("#admin-login");
const dashboard = document.querySelector("#admin-dashboard");
const adminStatus = document.querySelector("#admin-status");
const applicationsList = document.querySelector("#applications-list");
const applicationCount = document.querySelector("#application-count");
const sessionStorageKey = "kairox-admin-session";

document.querySelector("#year").textContent = new Date().getFullYear();

function showStatus(message, isError = false) {
  adminStatus.textContent = message;
  adminStatus.classList.toggle("is-error", isError);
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

  if (response.status === 204) return null;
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
    builder: "Builder / mappeur",
    scripter: "Scripteur",
    designer: "Designer / UI",
    community: "Communauté",
    other: "Autre talent",
  };
  role.textContent = `Rôle : ${roleLabels[application.role] ?? "Autre talent"}`;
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

async function restoreSession() {
  setAuthenticated(true);
  try {
    const isAdmin = await adminRequest("rpc/is_kairox_admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (isAdmin !== true) throw new Error("Ce compte n'est pas administrateur.");
    await loadApplications();
  } catch (error) {
    sessionStorage.removeItem(sessionStorageKey);
    setAuthenticated(false);
    showStatus("Session expirée ou compte sans accès admin. Reconnecte-toi avec un compte autorisé.", true);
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

  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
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

    if (!response.ok) throw new Error(`Connexion refusée (HTTP ${response.status}).`);

    const result = await response.json();
    sessionStorage.setItem(sessionStorageKey, JSON.stringify({
      accessToken: result.access_token,
      expiresAt: Date.now() + result.expires_in * 1000,
    }));
    loginForm.reset();
    const isAdmin = await adminRequest("rpc/is_kairox_admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (isAdmin !== true) {
      sessionStorage.removeItem(sessionStorageKey);
      throw new Error("Ce compte n'est pas administrateur.");
    }
    setAuthenticated(true);
    showStatus("");
    await loadApplications();
  } catch (error) {
    showStatus("Connexion impossible. Vérifie tes identifiants et que ton compte est autorisé.", true);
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

if (!supabaseUrl || !supabaseAnonKey) {
  showStatus("Supabase n'est pas encore configuré. Consulte le README pour activer l'espace admin.", true);
} else if (readSession()) {
  restoreSession();
}
