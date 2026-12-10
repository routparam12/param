// theme.js — Theme persistence, accessible mobile navigation, FAQ accordion, and shared subpage header

const body = document.body;

const syncThemeControls = () => {
  const isLight = body.classList.contains("light-mode");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute("content", isLight ? "#FAFAFA" : "#0B0C0E");
  }
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(isLight));
    btn.setAttribute(
      "aria-label",
      isLight ? "Switch to dark theme" : "Switch to light theme",
    );
  });
};

const applyTheme = (mode) => {
  const isLight = mode === "light";
  body.classList.toggle("light-mode", isLight);
  try {
    localStorage.setItem("portfolio-theme", isLight ? "light" : "dark");
  } catch {
    // Ignore storage restriction in private browsing
  }
  syncThemeControls();
};

try {
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light") {
    body.classList.add("light-mode");
  }
} catch {
  // Default to dark theme
}
syncThemeControls();

const bindMobileNav = (root = document) => {
  const toggle = root.querySelector("[data-menu-toggle]");
  const drawer = root.querySelector("[data-mobile-nav]");
  if (!toggle || !drawer || toggle.dataset.bound === "true") return;
  toggle.dataset.bound = "true";

  const setOpen = (open) => {
    drawer.classList.toggle("is-open", open);
    drawer.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  };

  toggle.addEventListener("click", () => {
    setOpen(!drawer.classList.contains("is-open"));
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
};

bindMobileNav(document);

// Load shared header partial on subpages (about, case studies, projects)
const navPlaceholder = document.querySelector("#nav-placeholder");
if (navPlaceholder) {
  fetch("partials/nav.html")
    .then((response) => response.text())
    .then((html) => {
      navPlaceholder.innerHTML = html;
      const current = body.dataset.page;
      if (current) {
        navPlaceholder
          .querySelectorAll(`a[data-page="${current}"]`)
          .forEach((link) => link.setAttribute("aria-current", "page"));
      }
      syncThemeControls();
      bindMobileNav(navPlaceholder);
    })
    .catch(() => {
      navPlaceholder.innerHTML =
        '<header class="site-header"><div class="header-inner"><a class="brand-link" href="index.html">Paramjeet Rout</a><nav class="site-nav" aria-label="Primary navigation"><a href="index.html#work">Work</a><a href="index.html#experience">Experience</a><a href="index.html#writing">Writing</a><a href="about.html">About</a><a href="index.html#contact">Contact</a></nav><div class="header-actions"><a class="btn btn-secondary btn-sm" href="Paramjeet_rout(01).pdf" download>Resume</a></div></div></header>';
    });
}

// Delegated theme toggle handler
document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-theme-toggle]");
  if (!trigger) return;
  const nextMode = body.classList.contains("light-mode") ? "dark" : "light";
  applyTheme(nextMode);
});

// Accessible FAQ accordion
const initFaq = () => {
  const accordion = document.querySelector("[data-faq-accordion]");
  if (!accordion) return;
  const items = Array.from(accordion.querySelectorAll(".faq-item"));

  const setItemState = (item, open) => {
    item.dataset.open = String(open);
    const btn = item.querySelector(".faq-trigger");
    const panel = item.querySelector(".faq-panel");
    if (btn) btn.setAttribute("aria-expanded", String(open));
    if (panel) panel.hidden = !open;
  };

  items.forEach((item) => {
    const btn = item.querySelector(".faq-trigger");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const isOpen = item.dataset.open === "true";
      items.forEach((other) => setItemState(other, other === item ? !isOpen : false));
    });
  });
};

initFaq();
