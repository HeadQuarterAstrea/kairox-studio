const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");
const config = window.KAIROX_CONFIG ?? {};
const musicUrl = (config.musicUrl ?? "").trim();
const music = document.querySelector("#background-music");
const musicToggle = document.querySelector("#music-toggle");
const musicLabel = document.querySelector("#music-label");
const applicationForm = document.querySelector("#application-form");
const applicationSubmit = document.querySelector("#application-submit");
const applicationStatus = document.querySelector("#application-status");

const supabaseUrl = (config.supabaseUrl ?? "").replace(/\/+$/, "");
const supabaseAnonKey = config.supabaseAnonKey ?? "";
const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (musicUrl) {
  music.src = musicUrl;
  musicToggle.disabled = false;
  musicToggle.setAttribute("aria-label", "Lancer la musique");
  musicLabel.textContent = "Lancer la musique";
}

musicToggle.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicToggle.setAttribute("aria-pressed", "true");
      musicToggle.setAttribute("aria-label", "Couper la musique");
      musicLabel.textContent = "Couper la musique";
    } catch {
      musicToggle.setAttribute("aria-label", "Lecture impossible");
      musicLabel.textContent = "Lecture impossible";
    }
    return;
  }

  music.pause();
  musicToggle.setAttribute("aria-pressed", "false");
  musicToggle.setAttribute("aria-label", "Lancer la musique");
  musicLabel.textContent = "Lancer la musique";
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  siteNav.classList.toggle("is-open", !isExpanded);
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();

if (supabaseConfigured) {
  applicationSubmit.disabled = false;
  applicationStatus.textContent = "";
  applicationStatus.classList.remove("is-error");
}

applicationForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseConfigured) {
    applicationStatus.textContent = "Le formulaire n'est pas encore connecté. Réessaie plus tard.";
    applicationStatus.classList.add("is-error");
    return;
  }

  const formData = new FormData(applicationForm);
  const application = Object.fromEntries(formData.entries());
  application.privacy_consent = applicationForm.elements.privacy_consent.checked;
  applicationStatus.textContent = "Envoi de ta candidature…";
  applicationStatus.classList.remove("is-error");
  applicationSubmit.disabled = true;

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

    if (!response.ok) {
      throw new Error(`L'envoi a échoué (HTTP ${response.status}).`);
    }

    applicationForm.reset();
    applicationStatus.textContent = "Candidature envoyée. Merci de l'intérêt porté à Kairox Studio !";
  } catch (error) {
    applicationStatus.textContent = "Impossible d'envoyer la candidature pour le moment. Réessaie plus tard.";
    applicationStatus.classList.add("is-error");
    console.error(error);
  } finally {
    applicationSubmit.disabled = false;
  }
});
