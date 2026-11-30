"use strict";

/* ========================================
   01. THEME CONTROLLER
======================================== */

function initializeTheme() {
  const toggle = document.querySelector(".theme-toggle");

  if (!toggle) return;

  const icon = toggle.querySelector(".theme-icon");

  function applyTheme(theme) {
    const isLight = theme === "light";

    document.documentElement.dataset.theme = theme;

    const label = isLight ? "Switch to dark theme" : "Switch to light theme";

    if (icon) {
      icon.textContent = isLight ? "☾" : "☀";
    }

    toggle.setAttribute("aria-label", label);
    toggle.title = label;

    const themeColor = document.querySelector('meta[name="theme-color"]');

    if (themeColor) {
      themeColor.content = isLight ? "#f5f6fa" : "#0b0d10";
    }
  }

  const currentTheme =
    document.documentElement.dataset.theme === "light" ? "light" : "dark";

  applyTheme(currentTheme);
  toggle.hidden = false;

  toggle.addEventListener("click", () => {
    const nextTheme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";

    applyTheme(nextTheme);

    try {
      localStorage.setItem("portfolio-theme", nextTheme);
    } catch {
      // The theme still works without persistent storage.
    }
  });

  window.addEventListener("storage", (event) => {
    if (
      event.key === "portfolio-theme" &&
      ["light", "dark"].includes(event.newValue)
    ) {
      applyTheme(event.newValue);
    }
  });
}

/* ========================================
   02. RESPONSIVE NAVIGATION
======================================== */

function initializeNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("site-menu");

  if (!toggle || !menu) return;

  const compactLayout = window.matchMedia("(max-width: 639px)");

  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  function setMenuOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    menu.hidden = compactLayout.matches && !open;
  }

  function updateLayout() {
    if (compactLayout.matches) {
      toggle.hidden = false;

      if (menu.contains(document.activeElement)) {
        toggle.focus();
      }
    } else {
      menu.hidden = false;

      if (document.activeElement === toggle) {
        menu.querySelector("a")?.focus();
      }

      toggle.hidden = true;
    }

    setMenuOpen(false);
  }

  toggle.addEventListener("click", () => {
    setMenuOpen(!isOpen());
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      setMenuOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!compactLayout.matches || !isOpen()) return;

    if (!menu.contains(event.target) && !toggle.contains(event.target)) {
      if (menu.contains(document.activeElement)) {
        toggle.focus();
      }

      setMenuOpen(false);
    }
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (compactLayout.matches) {
        setMenuOpen(false);
        toggle.focus();
      }
    });
  });

  compactLayout.addEventListener("change", updateLayout);

  updateLayout();
}

/* ========================================
   03. SCROLL REVEALS
======================================== */

function initializeScrollAnimations() {
  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );

  if (motionPreference.matches || !("IntersectionObserver" in window)) {
    return;
  }

  const elements = document.querySelectorAll(`
    .section-heading,
    .project-card,
    .case-study,
    .expertise-card,
    .tech-group,
    .principle,
    .contact-option,
    .contact-cta
  `);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        if (!motionPreference.matches) {
          entry.target.classList.add("scroll-reveal");
        }

        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.1,
    },
  );

  elements.forEach((element) => {
    const bounds = element.getBoundingClientRect();

    // Leave currently visible content untouched.
    if (bounds.top >= window.innerHeight) {
      observer.observe(element);
    }
  });

  motionPreference.addEventListener("change", (event) => {
    if (event.matches) {
      observer.disconnect();

      elements.forEach((element) => {
        element.classList.remove("scroll-reveal");
      });
    }
  });
}

/* ========================================
   04. PROJECT FILTERING
======================================== */

function initializeProjectFilters() {
  const toolbar = document.querySelector(".filter-toolbar");
  const buttons = document.querySelectorAll(".filter-button");
  const projects = document.querySelectorAll(".case-study[data-category]");

  const count = document.querySelector(".filter-count");

  if (!toolbar || !projects.length) return;

  function applyFilter(category) {
    let visibleCount = 0;

    projects.forEach((project) => {
      const categories = project.dataset.category.split(/\s+/);

      const visible = category === "all" || categories.includes(category);

      project.hidden = !visible;

      if (visible) {
        visibleCount++;
      }
    });

    buttons.forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.filter === category),
      );
    });

    if (count) {
      count.textContent = `${visibleCount} ${
        visibleCount === 1 ? "project" : "projects"
      }`;
    }
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      applyFilter(button.dataset.filter);
    });
  });

  function revealLinkedProject() {
    const id = window.location.hash.slice(1);

    if (!id) return;

    const target = document.getElementById(id);

    if (target && target.classList.contains("case-study") && target.hidden) {
      applyFilter("all");
      target.scrollIntoView({ block: "start" });
    }
  }

  toolbar.hidden = false;

  applyFilter("all");

  window.addEventListener("hashchange", revealLinkedProject);
}

/* ========================================
   05. COPY EMAIL
======================================== */

function initializeCopyEmail() {
  const button = document.querySelector(".copy-button");
  const emailLink = document.querySelector(".contact-email");
  const status = document.querySelector(".copy-status");

  if (!button || !emailLink || !status) return;

  if (!navigator.clipboard?.writeText) return;

  const email = emailLink.textContent.trim();

  let resetTimer;

  button.hidden = false;

  button.addEventListener("click", async () => {
    clearTimeout(resetTimer);

    try {
      await navigator.clipboard.writeText(email);

      button.textContent = "Copied ✓";
      button.classList.add("is-copied");
      status.textContent = "Email address copied.";

      resetTimer = setTimeout(() => {
        button.textContent = "Copy email";
        button.classList.remove("is-copied");
        status.textContent = "";
      }, 2500);
    } catch {
      button.textContent = "Copy email";
      button.classList.remove("is-copied");

      status.textContent =
        "Unable to copy. Please select the email address manually.";
    }
  });
}

/* ========================================
   06. SCREENSHOT GALLERY
======================================== */

function initializeGallery() {
  const dialog = document.getElementById("gallery-dialog");

  if (!dialog || typeof dialog.showModal !== "function") {
    return;
  }

  const image = dialog.querySelector(".gallery-image");

  const caption = document.getElementById("gallery-caption");

  const closeButton = dialog.querySelector(".gallery-close");

  const links = document.querySelectorAll(".screenshot-link");

  if (!image || !caption || !closeButton) return;

  let previousFocus = null;

  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      // Preserve normal browser shortcuts.
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return;
      }

      const preview = link.querySelector("img");

      if (!preview) return;

      image.src = link.href;
      image.alt = preview.alt;
      caption.textContent = preview.alt || "Project screenshot";

      previousFocus = link;

      try {
        dialog.showModal();
      } catch {
        image.removeAttribute("src");
        return;
      }

      event.preventDefault();

      document.body.classList.add("gallery-open");

      closeButton.focus();
    });
  });

  closeButton.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  dialog.addEventListener("close", () => {
    document.body.classList.remove("gallery-open");

    image.removeAttribute("src");
    image.alt = "";

    if (previousFocus?.isConnected) {
      previousFocus.focus();
    }

    previousFocus = null;
  });
}

/* ========================================
   07. INITIALIZATION
======================================== */

initializeTheme();
initializeNavigation();
initializeScrollAnimations();
initializeProjectFilters();
initializeCopyEmail();
initializeGallery();
