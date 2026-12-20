const config = window.KAIROX_CONFIG ?? {};
const supabaseUrl = (config.supabaseUrl ?? "").replace(/\/+$/, "");
const supabaseAnonKey = config.supabaseAnonKey ?? "";
const form = document.querySelector("#application-form");
const formStatus = document.querySelector("#application-status");
const openingDescription = document.querySelector("#application-opening");
const submitButton = document.querySelector("#application-submit");

function setStatus(text, isError = false) {
  formStatus.textContent = text;
  formStatus.classList.toggle("is-error", isError);
}

async function loadOpening() {
  const openingId = new URLSearchParams(location.search).get("id");
  if (!openingId || !/^[0-9a-f-]{36}$/i.test(openingId)) {
    openingDescription.textContent = "Ce lien de candidature n'est pas valide.";
    setStatus("Retourne à la liste des recrutements et choisis un poste ouvert.", true);
    return;
  }
  if (!supabaseUrl || !supabaseAnonKey) {
    openingDescription.textContent = "Le service de recrutement n'est pas configuré.";
    setStatus("Impossible de vérifier les postes ouverts pour le moment.", true);
    return;
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/recruitment_openings?select=id,role,description&is_open=eq.true&id=eq.${encodeURIComponent(openingId)}&limit=1`,
      { headers: { apikey: supabaseAnonKey } },
    );
    if (!response.ok) throw new Error(`Vérification impossible (HTTP ${response.status}).`);
    const [opening] = await response.json();
    const role = window.KAIROX_ROLES.find((item) => item.value === opening?.role);
    if (!opening || !role) {
      openingDescription.textContent = "Ce recrutement est fermé ou n'existe plus.";
      setStatus("Consulte la liste pour voir les postes actuellement ouverts.", true);
      return;
    }

    openingDescription.textContent = `${role.label} — ${role.department}${opening.description ? `. ${opening.description}` : ""}`;
    form.elements.recruitment_opening_id.value = opening.id;
    form.elements.role.value = opening.role;
    form.hidden = false;
  } catch (error) {
    openingDescription.textContent = "Impossible de vérifier ce poste.";
    setStatus("Réessaie plus tard ou retourne aux recrutements.", true);
    console.error(error);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseUrl || !supabaseAnonKey || !form.reportValidity()) return;

  const formData = new FormData(form);
  const application = Object.fromEntries(formData.entries());
  application.privacy_consent = form.elements.privacy_consent.checked;
  submitButton.disabled = true;
  setStatus("Envoi de ta candidature…");

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/applications`, {
      method: "POST",
      headers: {
        apikey: supabaseAnonKey,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(application),
    });
    if (!response.ok) throw new Error(`Envoi impossible (HTTP ${response.status}).`);
    form.reset();
    form.hidden = true;
    setStatus("Candidature envoyée. Merci de l'intérêt porté à Kairox Studio !");
  } catch (error) {
    setStatus("Impossible d'envoyer ta candidature. Vérifie que le recrutement est toujours ouvert, puis réessaie.", true);
    console.error(error);
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
loadOpening();
