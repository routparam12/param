// theme.js — Theme persistence, accessible mobile navigation, FAQ accordion, and shared subpage header

const body = document.body;

const syncThemeControls = () => {
  const isLight = body.classList.contains("light-mode");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute("content", isLight ? "#F9F8F6" : "#0B0C0E");
  }
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(isLight));
    btn.setAttribute(
      "aria-label",
      isLight ? "Switch to dark theme" : "Switch to light theme",
    );
  });
  document.querySelectorAll("[data-theme-label]").forEach((el) => {
    el.textContent = isLight ? "Warm Daylight" : "Dark Studio";
  });
};

const syncFontControls = () => {
  const isSerif = body.classList.contains("serif-mode");
  document.querySelectorAll("[data-font-toggle]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(isSerif));
  });
  document.querySelectorAll("[data-font-label]").forEach((el) => {
    el.textContent = isSerif ? "Editorial" : "Humanist";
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

const applyFont = (mode) => {
  const isSerif = mode === "serif";
  body.classList.toggle("serif-mode", isSerif);
  try {
    localStorage.setItem("portfolio-font", isSerif ? "serif" : "sans");
  } catch {
    // Ignore storage restriction in private browsing
  }
  syncFontControls();
};

try {
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light") {
    body.classList.add("light-mode");
  }
  const savedFont = localStorage.getItem("portfolio-font");
  if (savedFont === "serif") {
    body.classList.add("serif-mode");
  }
} catch {
  // Default to dark theme & sans typeface
}
syncThemeControls();
syncFontControls();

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

// Compute site root URL from src/client/theme.js so root and subpath hosting (e.g. /param/) both resolve cleanly
const getSiteBaseUrl = () => {
  const scriptEl =
    document.currentScript ||
    document.querySelector('script[src*="src/client/theme.js"]');
  if (scriptEl && scriptEl.src) {
    try {
      return new URL("../../", scriptEl.src);
    } catch {
      // Fall through to document URL
    }
  }
  return new URL("./", window.location.href);
};

const siteBaseUrl = getSiteBaseUrl();

// Load shared header partial on subpages (about, case studies, projects, hobbies)
const navPlaceholder = document.querySelector("#nav-placeholder");
if (navPlaceholder) {
  const rewriteNavLinks = (container) => {
    container.querySelectorAll("a[href]").forEach((link) => {
      const rawHref = link.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(rawHref)
      ) {
        return;
      }
      link.setAttribute("href", new URL(rawHref, siteBaseUrl).href);
    });
  };

  fetch(new URL("partials/nav.html", siteBaseUrl))
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.text();
    })
    .then((html) => {
      navPlaceholder.innerHTML = html;
      rewriteNavLinks(navPlaceholder);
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
        '<header class="site-header"><div class="header-inner"><a class="brand-link" href="index.html">Paramjeet Rout</a><nav class="site-nav" aria-label="Primary navigation"><a href="index.html#projects">Work</a><a href="index.html#experience">Experience</a><a href="about.html">About</a><a href="index.html#contact">Contact</a></nav><div class="header-actions"><a class="btn btn-secondary btn-sm" href="public/Paramjeet(01).pdf" download="Paramjeet_Rout_Resume.pdf">Resume</a></div></div></header>';
      rewriteNavLinks(navPlaceholder);
    });
}

// Delegated theme & typeface toggle handlers
document.addEventListener("click", (event) => {
  const themeTrigger = event.target.closest("[data-theme-toggle]");
  if (themeTrigger) {
    const nextMode = body.classList.contains("light-mode") ? "dark" : "light";
    applyTheme(nextMode);
    return;
  }

  const fontTrigger = event.target.closest("[data-font-toggle]");
  if (fontTrigger) {
    const nextFont = body.classList.contains("serif-mode") ? "sans" : "serif";
    applyFont(nextFont);
  }
});

// Reveal sections on scroll (with immediate fallback and tall-section safety)
const initReveals = () => {
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  if (!reveals.length) return;

  const revealVisible = () => {
    const thresholdY = window.innerHeight + 120;
    reveals.forEach((el) => {
      if (el.classList.contains("visible")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= thresholdY && rect.bottom >= -120) {
        el.classList.add("visible");
      }
    });
  };

  if (!("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: "120px 0px 120px 0px" },
  );
  reveals.forEach((el) => io.observe(el));

  revealVisible();
  window.addEventListener("scroll", revealVisible, { passive: true });
  window.addEventListener("resize", revealVisible, { passive: true });
  window.addEventListener("hashchange", () => requestAnimationFrame(revealVisible));
};

initReveals();

// Experience card highlight expand/collapse toggles
const initExperienceToggles = () => {
  document.querySelectorAll("[data-exp-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest("[data-exp-card]");
      if (!card) return;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const nextExpanded = !expanded;
      btn.setAttribute("aria-expanded", String(nextExpanded));
      card.querySelectorAll("[data-exp-extra]").forEach((row) => {
        row.hidden = !nextExpanded;
      });
      const label = btn.querySelector("[data-exp-toggle-label]");
      if (label) {
        const total = btn.dataset.total || "";
        label.textContent = nextExpanded
          ? "Show fewer highlights"
          : `Show all ${total} highlights`;
      }
    });
  });
};

initExperienceToggles();

// Accessible FAQ accordion (supports both .sfaq-item and .faq-item structures)
const initFaq = () => {
  const sfaqItems = Array.from(document.querySelectorAll(".sfaq-item"));
  if (sfaqItems.length) {
    sfaqItems.forEach((item) => {
      const btn = item.querySelector(".sfaq-trigger");
      if (!btn) return;
      btn.addEventListener("click", () => {
        const isOpen = item.dataset.open === "true";
        sfaqItems.forEach((other) => {
          const nextOpen = other === item ? !isOpen : false;
          other.dataset.open = String(nextOpen);
          const otherBtn = other.querySelector(".sfaq-trigger");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", String(nextOpen));
        });
      });
    });
  }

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

// Continuous ease-in-out count-up matching the LottieFiles "Increase Counting Number" curve (0.0 -> 3)
const initExpCounter = () => {
  const el = document.querySelector("[data-exp-counter]");
  if (!el) return;

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  const target = 3;
  const durationMs = 2200;
  const startDelayMs = 150;

  // Steep S-curve ease-in-out matching the After Effects Easy Ease curve in the Lottie reference
  const easeInOutQuart = (t) =>
    t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

  el.classList.add("is-counting");
  el.textContent = "0.0";

  let startTime = null;
  let lastRendered = "0.0";

  const tick = (now) => {
    if (startTime === null) startTime = now;
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    const eased = easeInOutQuart(progress);
    const current = eased * target;

    if (progress >= 1) {
      el.classList.remove("is-counting");
      el.textContent = String(target);
      return;
    }

    const display = Math.min(2.9, Math.floor(current * 10) / 10).toFixed(1);
    if (display !== lastRendered) {
      lastRendered = display;
      el.textContent = display;
    }
    window.requestAnimationFrame(tick);
  };

  window.setTimeout(() => {
    window.requestAnimationFrame(tick);
  }, startDelayMs);
};

initExpCounter();

// Typewriter + backspace word cycle matching the LottieFiles "Missing words" effect
const initExpWordTyper = () => {
  const el = document.querySelector("[data-exp-words]");
  if (!el) return;

  const words = (el.dataset.expWords || "")
    .split("|")
    .map((w) => w.trim())
    .filter(Boolean);
  if (!words.length) return;

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) {
    el.textContent = words[0];
    return;
  }

  let wordIdx = 0;
  let charIdx = 0;
  let deleting = false;

  el.textContent = "";

  const step = () => {
    const currentWord = words[wordIdx];

    if (!deleting) {
      charIdx += 1;
      el.textContent = currentWord.slice(0, charIdx);
      if (charIdx >= currentWord.length) {
        deleting = true;
        window.setTimeout(step, 1500);
        return;
      }
      window.setTimeout(step, 70);
      return;
    }

    charIdx -= 1;
    el.textContent = currentWord.slice(0, Math.max(0, charIdx));
    if (charIdx <= 0) {
      deleting = false;
      wordIdx = (wordIdx + 1) % words.length;
      window.setTimeout(step, 280);
      return;
    }
    window.setTimeout(step, 42);
  };

  window.setTimeout(step, 240);
};

initExpWordTyper();

// Share portfolio button (Web Share API with clipboard fallback and tooltip confirmation)
const initSharePortfolio = () => {
  const btn = document.querySelector("[data-share-portfolio]");
  if (!btn) return;
  const statusEl = document.querySelector("[data-share-status]");
  let resetTimer = null;

  const showCopiedState = (message) => {
    btn.dataset.tooltip = message;
    btn.classList.add("is-copied");
    if (statusEl) statusEl.textContent = message;
    if (resetTimer) window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      btn.dataset.tooltip = "Share portfolio";
      btn.classList.remove("is-copied");
      if (statusEl) statusEl.textContent = "";
    }, 2000);
  };

  btn.addEventListener("click", async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: document.title || "Paramjeet Rout — Portfolio",
      text: "Check out Paramjeet Rout's Data Science & GenAI portfolio.",
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        showCopiedState("Shared!");
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showCopiedState("Link copied!");
        return;
      }
    } catch {
      // Fall through to legacy textarea copy
    }

    try {
      const textarea = document.createElement("textarea");
      textarea.value = shareUrl;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      showCopiedState("Link copied!");
    } catch {
      showCopiedState("Copy URL from address bar");
    }
  });
};

initSharePortfolio();
