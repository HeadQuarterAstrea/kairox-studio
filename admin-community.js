(() => {
  const config = window.KAIROX_CONFIG ?? {};
  const url = (config.supabaseUrl ?? "").replace(/\/+$/, "");
  const key = config.supabaseAnonKey ?? "";
  const sessionKey = "kairox-admin-session";
  const statusForm = document.querySelector("#server-status-form");
  const feedbackList = document.querySelector("#feedback-management-list");
  const supportList = document.querySelector("#support-management-list");
  const roleLabels = Object.fromEntries(window.KAIROX_ROLES.map((role) => [role.value, role.label]));
  const statusLabels = {
    new: "Nouveau",
    reviewing: "En cours",
    resolved: "Résolu",
    rejected: "Refusé",
    closed: "Fermé",
    assigned: "Attribué",
  };
  let loading = false;

  function getAccessToken() {
    try {
      const session = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null");
      if (!session?.accessToken || session.expiresAt <= Date.now()) return null;
      return session.accessToken;
    } catch {
      return null;
    }
  }

  async function request(path, options = {}) {
    const token = getAccessToken();
    if (!token) throw new Error("Session expirée.");
    const response = await fetch(`${url}/rest/v1/${path}`, {
      ...options,
      headers: {
        apikey: key,
        Authorization: `Bearer ${token}`,
        ...(options.headers ?? {}),
      },
    });
    if (!response.ok) throw new Error(`La requête a échoué (HTTP ${response.status}).`);
    if (response.status === 204 || options.headers?.Prefer?.includes("return=minimal")) return null;
    return response.json();
  }

  function addText(parent, tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    parent.append(element);
    return element;
  }

  function makeSelect(label, entries, value) {
    const wrapper = document.createElement("label");
    wrapper.className = "moderation-control";
    addText(wrapper, "span", "", label);
    const select = document.createElement("select");
    entries.forEach(([optionValue, optionLabel]) => {
      const option = document.createElement("option");
      option.value = optionValue;
      option.textContent = optionLabel;
      select.append(option);
    });
    select.value = value;
    wrapper.append(select);
    return select;
  }

  async function updateRow(table, id, updates) {
    const result = await request(
      `${table}?id=eq.${encodeURIComponent(id)}&select=id`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify(updates),
      },
    );
    if (!result?.length) throw new Error("Aucune ligne n'a été mise à jour.");
  }

  async function loadServerStatus() {
    const [current] = await request("server_status?select=status,message&id=eq.true&limit=1");
    if (!current) throw new Error("Statut serveur non initialisé.");
    statusForm.elements.status.value = current.status;
    statusForm.elements.message.value = current.message;
  }

  statusForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = statusForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const formData = new FormData(statusForm);
      await updateRow("server_status", "true", {
        status: formData.get("status"),
        message: formData.get("message").trim(),
        updated_at: new Date().toISOString(),
      });
      document.querySelector("#admin-status").textContent = "Le statut du serveur est publié.";
    } catch (error) {
      document.querySelector("#admin-status").textContent = "Impossible de modifier le statut du serveur.";
      document.querySelector("#admin-status").classList.add("is-error");
      console.error(error);
    } finally {
      button.disabled = false;
    }
  });

  function makeFeedbackCard(item) {
    const card = document.createElement("article");
    card.className = "moderation-card";
    const heading = document.createElement("div");
    heading.className = "moderation-card-heading";
    addText(heading, "h3", "", item.title);
    addText(heading, "time", "", new Date(item.created_at).toLocaleString("fr-FR"));
    card.append(heading);
    addText(card, "p", "role-pole", item.kind === "bug" ? "SIGNALEMENT DE BUG" : `AVIS · ${item.rating}/5`);
    addText(card, "p", "", `Roblox : ${item.roblox_username}${item.contact ? ` · Contact : ${item.contact}` : ""}`);
    addText(card, "p", "moderation-details", item.details);
    const state = makeSelect("Suivi", [
      ["new", "Nouveau"],
      ["reviewing", "En cours"],
      ["resolved", "Résolu"],
      ["closed", "Fermé"],
    ], item.status);
    state.addEventListener("change", async () => {
      state.disabled = true;
      try {
        await updateRow("community_feedback", item.id, { status: state.value });
      } catch (error) {
        state.value = item.status;
        console.error(error);
      } finally {
        state.disabled = false;
      }
    });
    card.append(state.parentElement);
    return card;
  }

  async function loadFeedback() {
    const feedback = await request("community_feedback?select=id,kind,roblox_username,title,details,rating,contact,status,created_at&order=created_at.desc&limit=50");
    feedbackList.replaceChildren();
    if (!feedback.length) {
      addText(feedbackList, "p", "applications-empty", "Aucun avis ou signalement pour le moment.");
      return;
    }
    feedback.forEach((item) => feedbackList.append(makeFeedbackCard(item)));
  }

  async function makeSupportCard(item, managers) {
    const card = document.createElement("article");
    card.className = "moderation-card";
    const heading = document.createElement("div");
    heading.className = "moderation-card-heading";
    addText(heading, "h3", "", item.kind === "unban" ? "Demande de débannissement" : item.subject);
    addText(heading, "time", "", new Date(item.created_at).toLocaleString("fr-FR"));
    card.append(heading);
    addText(card, "p", "role-pole", item.kind === "unban" ? "DÉBANNISSEMENT" : "SUPPORT");
    addText(card, "p", "", `Roblox : ${item.roblox_username} · Contact : ${item.contact}`);
    if (item.kind === "unban") addText(card, "p", "moderation-subject", `Sujet : ${item.subject}`);
    addText(card, "p", "moderation-details", item.details);

    const assignmentOptions = [["", "Non attribuée"], ...managers.map((manager) => [
      manager.user_id,
      `${manager.display_name} — ${roleLabels[manager.role] ?? manager.role}`,
    ])];
    const assignment = makeSelect("Administrateur en charge", assignmentOptions, item.assigned_admin ?? "");
    const state = makeSelect("Statut", [
      ["new", "Nouveau"],
      ["assigned", "Attribué"],
      ["reviewing", "En cours"],
      ["resolved", "Résolu"],
      ["rejected", "Refusé"],
    ], item.status);

    const save = document.createElement("button");
    save.type = "button";
    save.className = "button button-outline";
    save.textContent = "Enregistrer";
    save.addEventListener("click", async () => {
      save.disabled = true;
      try {
        await updateRow("support_tickets", item.id, {
          assigned_admin: assignment.value || null,
          status: state.value,
        });
        item.assigned_admin = assignment.value || null;
        item.status = state.value;
        document.querySelector("#admin-status").textContent = "Demande mise à jour.";
      } catch (error) {
        document.querySelector("#admin-status").textContent = "Impossible d'enregistrer l'attribution.";
        document.querySelector("#admin-status").classList.add("is-error");
        console.error(error);
      } finally {
        save.disabled = false;
      }
    });
    const controls = document.createElement("div");
    controls.className = "moderation-controls";
    controls.append(assignment.parentElement, state.parentElement, save);
    card.append(controls);
    return card;
  }

  async function loadSupport() {
    const [tickets, managers] = await Promise.all([
      request("support_tickets?select=id,kind,roblox_username,contact,subject,details,assigned_admin,status,created_at&order=created_at.desc&limit=50"),
      request("staff_members?select=user_id,role,display_name&role=in.(direction,superviseur,administrateur)&order=display_name.asc"),
    ]);
    supportList.replaceChildren();
    if (!tickets.length) {
      addText(supportList, "p", "applications-empty", "Aucune demande de support pour le moment.");
      return;
    }
    const cards = await Promise.all(tickets.map((ticket) => makeSupportCard(ticket, managers)));
    supportList.append(...cards);
  }

  async function startManagement() {
    if (loading || !getAccessToken()) return;
    loading = true;
    try {
      const isManager = await request("rpc/is_kairox_manager", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (isManager !== true) return;
      const results = await Promise.allSettled([loadServerStatus(), loadFeedback(), loadSupport()]);
      results.forEach((result) => {
        if (result.status === "rejected") console.error(result.reason);
      });
    } finally {
      loading = false;
    }
  }

  window.addEventListener("kairox:manager-ready", startManagement);
  startManagement();
})();
