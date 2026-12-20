const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");
const siteConfig = window.KAIROX_CONFIG ?? {};
const musicUrl = (siteConfig.musicUrl ?? "").trim();
const music = document.querySelector("#background-music");
const musicToggle = document.querySelector("#music-toggle");
const musicLabel = document.querySelector("#music-label");

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    siteNav.classList.toggle("is-open", !isExpanded);
  });

  siteNav.querySelectorAll(".nav-dropdown-toggle").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isExpanded));
    });
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      siteNav.classList.remove("is-open");
      siteNav.querySelectorAll(".nav-dropdown-toggle").forEach((toggle) => {
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  });
}

if (music && musicToggle && musicLabel && musicUrl) {
  music.src = musicUrl;
  musicToggle.disabled = false;
  musicToggle.setAttribute("aria-label", "Lancer la musique");
  musicLabel.textContent = "Lancer la musique";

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
}

document.querySelectorAll("#year").forEach((year) => {
  year.textContent = new Date().getFullYear();
});
