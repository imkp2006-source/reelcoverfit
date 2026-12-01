(function () {
  "use strict";

  /* --------------------------------------------------------------------------
     0. Light / Dark Theme Toggle
     -------------------------------------------------------------------------- */
  var THEME_STORAGE_KEY = "rcf_theme";

  function getStoredTheme() {
    try {
      var saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved === "dark" || saved === "light" ? saved : null;
    } catch (e) {
      return null;
    }
  }

  function getEffectiveTheme() {
    var stored = getStoredTheme();
    if (stored) return stored;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function syncThemeUI(theme) {
    var isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", theme);

    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute("content", isDark ? "#090d16" : "#7c3aed");
    }

    var toggle = document.getElementById("themeToggle");
    if (toggle) {
      var label = isDark ? "Switch to light mode" : "Switch to dark mode";
      toggle.setAttribute("aria-label", label);
      toggle.setAttribute("title", label);
      toggle.setAttribute("aria-pressed", isDark ? "true" : "false");
    }
  }

  function initThemeToggle() {
    syncThemeUI(getEffectiveTheme());

    var toggle = document.getElementById("themeToggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        var next = current === "dark" ? "light" : "dark";
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch (e) {}
        syncThemeUI(next);
      });
    }

    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function (event) {
        if (!getStoredTheme()) {
          syncThemeUI(event.matches ? "dark" : "light");
        }
      };
      if (typeof mq.addEventListener === "function") {
        mq.addEventListener("change", onChange);
      } else if (typeof mq.addListener === "function") {
        mq.addListener(onChange);
      }
    }
  }

  /* --------------------------------------------------------------------------
     1. Scroll Reveal Intersection Observer
     -------------------------------------------------------------------------- */
  function initScrollReveal() {
    var targets = document.querySelectorAll(
      ".resource-card, .size-card, .info-card, .article-card, .feedback-card, .tool-card, .platform-card, .step-card"
    );
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    targets.forEach(function (el) { el.classList.add("reveal-on-scroll"); });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach(function (el) { observer.observe(el); });
  }

  /* --------------------------------------------------------------------------
     2. Responsive Mobile Navigation
     -------------------------------------------------------------------------- */
  function initMobileNav() {
    var navToggle = document.getElementById("navToggle");
    var navLinks = document.getElementById("navLinks");
    if (!navToggle || !navLinks) return;

    function setMenuState(open) {
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navLinks.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
    }

    navToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      var isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
    });

    // Close on navigation link click
    var links = navLinks.querySelectorAll("a");
    links.forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuState(false);
      });
    });

    // Close on Escape key
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setMenuState(false);
        navToggle.focus();
      }
    });

    // Close on outside click
    document.addEventListener("click", function (event) {
      if (navToggle.getAttribute("aria-expanded") === "true") {
        if (!navLinks.contains(event.target) && !navToggle.contains(event.target)) {
          setMenuState(false);
        }
      }
    });
  }

  /* --------------------------------------------------------------------------
     3. Lightweight Analytics Click Tracking
     -------------------------------------------------------------------------- */
  function initClickTracking() {
    if (window.__rcfTrackingBound) return;
    window.__rcfTrackingBound = true;

    document.querySelectorAll("[data-track]").forEach(function (element) {
      element.addEventListener("click", function () {
        var trackName = element.getAttribute("data-track");
        if (!trackName) return;
        if (typeof window.gtag === "function") {
          window.gtag("event", trackName, {
            tool_name: "reelcoverfit",
            page_path: window.location.pathname,
            link_text: (element.textContent || "").trim().slice(0, 80),
            link_url: element.getAttribute("href") || ""
          });
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initThemeToggle();
    initScrollReveal();
    initMobileNav();
    initClickTracking();
  });
})();
