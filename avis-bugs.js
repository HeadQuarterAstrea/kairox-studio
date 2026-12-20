(() => {
  const config = window.KAIROX_CONFIG ?? {};
  const url = (config.supabaseUrl ?? "").replace(/\/+$/, "");
  const key = config.supabaseAnonKey ?? "";
  const form = document.querySelector("#feedback-form");
  const kind = document.querySelector("#feedback-kind");
  const ratingField = document.querySelector("#rating-field");
  const rating = form.elements.rating;
  const status = document.querySelector("#feedback-status");

  function updateForm() {
    const isReview = kind.value === "review";
    ratingField.hidden = !isReview;
    rating.required = isReview;
    rating.disabled = !isReview;
    form.elements.title.placeholder = isReview ? "En quelques mots" : "Où et quand le bug apparaît-il ?";
    document.querySelector("#feedback-title-label").firstChild.textContent = isReview ? "Titre de ton avis " : "Titre du bug ";
    document.querySelector("#feedback-details-label").firstChild.textContent = isReview ? "Ton avis " : "Étapes pour reproduire le bug ";
    form.elements.details.placeholder = isReview
      ? "Dis-nous ce que tu as apprécié ou ce qu'on pourrait améliorer."
      : "Que faisais-tu ? Qu'est-ce qui s'est passé ? Quel résultat attendais-tu ?";
  }

  kind.addEventListener("change", updateForm);
  updateForm();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!url || !key) {
      status.textContent = "Le service est momentanément indisponible.";
      status.classList.add("is-error");
      return;
    }

    const values = new FormData(form);
    const data = Object.fromEntries(values.entries());
    data.rating = data.kind === "review" ? Number(data.rating) : null;
    data.contact = data.contact.trim() || null;
    const button = document.querySelector("#feedback-submit");
    button.disabled = true;
    status.textContent = "Envoi en cours…";
    status.classList.remove("is-error");

    try {
      const response = await fetch(`${url}/rest/v1/community_feedback`, {
        method: "POST",
        headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`Envoi impossible (HTTP ${response.status}).`);
      form.reset();
      updateForm();
      status.textContent = "Merci ! Ton message a bien été envoyé à l'équipe.";
    } catch (error) {
      status.textContent = "Impossible d'envoyer ton message. Réessaie plus tard.";
      status.classList.add("is-error");
      console.error(error);
    } finally {
      button.disabled = false;
    }
  });

  document.querySelector("#year").textContent = new Date().getFullYear();
})();
