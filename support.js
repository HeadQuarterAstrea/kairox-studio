(() => {
  const config = window.KAIROX_CONFIG ?? {};
  const url = (config.supabaseUrl ?? "").replace(/\/+$/, "");
  const key = config.supabaseAnonKey ?? "";
  const form = document.querySelector("#support-form");
  const kind = document.querySelector("#support-kind");
  const details = form.elements.details;
  const status = document.querySelector("#support-status");
  const button = document.querySelector("#support-submit");
  const detailsLabel = document.querySelector("#support-details-label");

  kind.addEventListener("change", () => {
    const isUnban = kind.value === "unban";
    details.minLength = isUnban ? 50 : 30;
    details.placeholder = isUnban
      ? "Explique le contexte du bannissement, les circonstances et pourquoi tu demandes un réexamen."
      : "Décris le problème et ce dont tu as besoin.";
    detailsLabel.firstChild.textContent = isUnban ? "Explique ta demande de débannissement " : "Explique-nous ta demande ";
  });
  kind.dispatchEvent(new Event("change"));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!url || !key) {
      status.textContent = "Le service de support est momentanément indisponible.";
      status.classList.add("is-error");
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    data.contact = data.contact.trim();
    button.disabled = true;
    status.textContent = "Envoi de ta demande…";
    status.classList.remove("is-error");

    try {
      const response = await fetch(`${url}/rest/v1/support_tickets`, {
        method: "POST",
        headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`Envoi impossible (HTTP ${response.status}).`);
      form.reset();
      kind.dispatchEvent(new Event("change"));
      status.textContent = "Ta demande est envoyée. Un membre du Staff la transmettra à un administrateur.";
    } catch (error) {
      status.textContent = "Impossible d'envoyer ta demande. Vérifie les informations puis réessaie.";
      status.classList.add("is-error");
      console.error(error);
    } finally {
      button.disabled = false;
    }
  });

  document.querySelector("#year").textContent = new Date().getFullYear();
})();
