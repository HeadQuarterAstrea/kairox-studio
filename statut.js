(() => {
  const config = window.KAIROX_CONFIG ?? {};
  const url = (config.supabaseUrl ?? "").replace(/\/+$/, "");
  const key = config.supabaseAnonKey ?? "";
  const title = document.querySelector("#server-status-title");
  const message = document.querySelector("#server-status-message");
  const updated = document.querySelector("#server-status-updated");
  const indicator = document.querySelector("#status-orb");
  const error = document.querySelector("#server-status-error");
  const labels = {
    online: ["Tout fonctionne", "online"],
    degraded: ["Service perturbé", "degraded"],
    maintenance: ["Maintenance en cours", "maintenance"],
    offline: ["Service indisponible", "offline"],
  };

  async function loadStatus() {
    if (!url || !key) throw new Error("Configuration indisponible.");
    const response = await fetch(`${url}/rest/v1/server_status?select=status,message,updated_at&id=eq.true&limit=1`, {
      headers: { apikey: key },
    });
    if (!response.ok) throw new Error(`Impossible de charger le statut (HTTP ${response.status}).`);
    const [result] = await response.json();
    if (!result) throw new Error("Aucun statut n'a encore été publié.");
    const [label, className] = labels[result.status] ?? ["Statut inconnu", "offline"];
    title.textContent = label;
    message.textContent = result.message || "Aucun détail communiqué.";
    updated.textContent = `Dernière mise à jour : ${new Date(result.updated_at).toLocaleString("fr-FR")}`;
    indicator.className = `status-orb is-${className}`;
  }

  loadStatus().catch((cause) => {
    title.textContent = "Statut indisponible";
    message.textContent = "Réessaie un peu plus tard.";
    error.textContent = "Impossible de joindre le statut du serveur.";
    console.error(cause);
  });
})();
