/* eslint-disable no-restricted-globals */
// Minimal progressive enhancement for service category selection.
// No frameworks, no dependencies.

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getScrollBehavior() {
  return prefersReducedMotion() ? "auto" : "smooth";
}

function normalizeCategory(raw) {
  if (raw === "personales" || raw === "empresariales") {
    return raw;
  }
  return null;
}

function setCurrentYear() {
  const yearEl = document.getElementById("year");
  if (!yearEl) {
    return;
  }

  yearEl.textContent = String(new Date().getFullYear());
}

function syncHeaderHeightVar() {
  const headerEl = document.querySelector(".site-header");
  if (!headerEl) {
    return;
  }

  const height = headerEl.offsetHeight;
  document.documentElement.style.setProperty("--header-height", `${height}px`);
}

function initScrollReveal() {
  const targets = Array.from(document.querySelectorAll(".reveal"));
  if (targets.length === 0) {
    return;
  }

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    for (const el of targets) {
      el.classList.add("is-visible");
    }
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { root: null, rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
  );

  for (const el of targets) {
    observer.observe(el);
  }
}

function initServiceTabs() {
  const buttons = Array.from(document.querySelectorAll("[data-service-button]"));
  const panels = Array.from(document.querySelectorAll("[data-service-panel]"));
  const servicesSection = document.getElementById("servicios");

  if (panels.length === 0 || !servicesSection) {
    return;
  }

  const byCategory = new Map();
  for (const panel of panels) {
    const cat = normalizeCategory(panel.getAttribute("data-service-panel"));
    if (cat) {
      byCategory.set(cat, panel);
    }
  }

  function setActive(category, options) {
    const cat = normalizeCategory(category) ?? "personales";
    const scroll = options?.scroll ?? false;
    const updateHash = options?.updateHash ?? true;

    const currentPanel = byCategory.get(cat) ?? byCategory.get("personales");
    if (!currentPanel) {
      return;
    }

    // Always hide/show panels by category.
    for (const panel of panels) {
      const panelCat = normalizeCategory(panel.getAttribute("data-service-panel"));
      const shouldShow = panelCat === cat;
      panel.hidden = !shouldShow;
    }

    // If tab buttons exist, also update their active state.
    for (const btn of buttons) {
      const btnCat = normalizeCategory(btn.getAttribute("data-service-button"));
      const isActive = btnCat === cat;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
      btn.tabIndex = isActive ? 0 : -1;
    }

    if (scroll) {
      currentPanel.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
    }

    // Keep the URL stable so sharing preserves the selected category.
    if (updateHash) {
      history.replaceState(null, "", `#${cat}`);
    }
  }

  for (const btn of buttons) {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-service-button");
      setActive(cat, { scroll: false });
    });
  }

  const heroButtons = Array.from(document.querySelectorAll("[data-hero-service]"));
  for (const btn of heroButtons) {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-hero-service");
      setActive(cat, { scroll: true });
    });
  }

  const initialHash = normalizeCategory(location.hash.replace("#", ""));
  if (initialHash) {
    setActive(initialHash, { scroll: false, updateHash: false });
  } else {
    setActive("personales", { scroll: false, updateHash: false });
  }

  window.addEventListener("hashchange", () => {
    const cat = normalizeCategory(location.hash.replace("#", ""));
    if (cat) {
      setActive(cat, { scroll: false, updateHash: false });
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setCurrentYear();
  syncHeaderHeightVar();
  initScrollReveal();
  initServiceTabs();
});

window.addEventListener("resize", () => {
  syncHeaderHeightVar();
});


