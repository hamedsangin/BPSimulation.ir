/**
 * Client-side progressive enhancement for ARCLIMA (BPSimulation.ir)
 * Zero dependencies: handles theme toggle, mobile navigation, work filtering,
 * spam-protected email reveal, interactive project brief composer, and smooth reveals.
 */

(function () {
  "use strict";

  const configEl = document.getElementById("site-config");
  const config = configEl ? JSON.parse(configEl.textContent) : {};

  function decodeCodes(codes) {
    if (!Array.isArray(codes)) return "";
    return codes.map((c) => String.fromCharCode(c)).join("");
  }

  /* 1. Sticky Header Scroll Elevation */
  const header = document.querySelector(".site-header");
  if (header) {
    const syncHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  /* 2. Light / Dark Theme Toggle */
  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("arclima-theme", next);
      } catch (e) {}
    });
  }

  /* 3. Mobile Navigation Drawer */
  const menuBtn = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (menuBtn && drawer) {
    const closeMenu = () => {
      menuBtn.setAttribute("aria-expanded", "false");
      drawer.hidden = true;
    };

    menuBtn.addEventListener("click", () => {
      const open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!open));
      drawer.hidden = open;
    });

    drawer.querySelectorAll("a[href^='#']").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  /* 4. Preserve current anchor hash when switching language */
  document.querySelectorAll(".lang-link:not(.is-active)").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.location.hash) {
        const base = link.getAttribute("href").split("#")[0];
        link.setAttribute("href", base + window.location.hash);
      }
    });
  });

  /* 5. Work & Research Category Filter */
  const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
  const workCards = document.querySelectorAll(".work-card[data-category]");
  if (filterButtons.length && workCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute("data-filter");
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        workCards.forEach((card) => {
          const cat = card.getAttribute("data-category");
          const show = selected === "all" || cat === selected;
          card.classList.toggle("is-hidden", !show);
          if (show) {
            card.classList.add("is-visible");
          }
        });
      });
    });
  }

  /* 6. Spam-Protected Email Reveal + One-Click Copy */
  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }

  document.querySelectorAll(".reveal-email-btn[data-person]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const person = btn.getAttribute("data-person");
      const email = decodeCodes(config[person]);
      if (!email) return;

      const row = btn.parentElement;
      if (!row) return;

      const link = document.createElement("a");
      link.className = "revealed-email-link";
      link.href = `mailto:${email}`;
      link.textContent = email;

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "copy-inline-btn";
      copyBtn.textContent = config.copyLabel || "Copy";
      copyBtn.addEventListener("click", async () => {
        try {
          await copyText(email);
          copyBtn.textContent = config.copiedLabel || "Copied!";
          setTimeout(() => {
            copyBtn.textContent = config.copyLabel || "Copy";
          }, 2200);
        } catch (e) {}
      });

      row.innerHTML = "";
      row.appendChild(link);
      row.appendChild(copyBtn);
    });
  });

  /* 7. Interactive Project Brief Composer */
  const briefForm = document.getElementById("project-brief-form");
  const copyBriefBtn = document.getElementById("brief-copy-btn");
  const feedbackEl = document.getElementById("brief-feedback");

  function buildBriefPayload() {
    const name = (document.getElementById("brief-name")?.value || "").trim();
    const topic = document.getElementById("brief-topic")?.value || "";
    const recipient = document.getElementById("brief-recipient")?.value || "both";
    const message = (document.getElementById("brief-message")?.value || "").trim();

    const hamedEmail = decodeCodes(config.hamed);
    const kianaEmail = decodeCodes(config.kiana);
    let to = hamedEmail;
    let cc = "";
    if (recipient === "kiana") {
      to = kianaEmail;
    } else if (recipient === "both") {
      to = hamedEmail;
      cc = kianaEmail;
    }

    const subject = `[BPSimulation.ir] ${topic}${name ? " — " + name : ""}`;
    const bodyLines = [
      `Name / Studio: ${name || "(Not provided)"}`,
      `Inquiry Type: ${topic}`,
      "",
      "Project Scope & Timeline:",
      message || "(Please add project details here)"
    ];
    return { to, cc, subject, body: bodyLines.join("\n") };
  }

  if (briefForm) {
    briefForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const payload = buildBriefPayload();
      const params = new URLSearchParams();
      if (payload.cc) params.set("cc", payload.cc);
      params.set("subject", payload.subject);
      params.set("body", payload.body);
      window.location.href = `mailto:${payload.to}?${params.toString()}`;
    });
  }

  if (copyBriefBtn) {
    copyBriefBtn.addEventListener("click", async () => {
      const payload = buildBriefPayload();
      const recipients = payload.cc ? `${payload.to}, ${payload.cc}` : payload.to;
      const fullText = `To: ${recipients}\nSubject: ${payload.subject}\n\n${payload.body}`;
      try {
        await copyText(fullText);
        if (feedbackEl) {
          feedbackEl.textContent = config.briefCopiedMsg || "Copied to clipboard.";
          setTimeout(() => {
            feedbackEl.textContent = "";
          }, 3200);
        }
      } catch (e) {}
    });
  }

  /* 8. Subtle IntersectionObserver Scroll Reveals */
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    const revealEls = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );

    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add("is-visible");
      } else {
        observer.observe(el);
      }
    });
  }
})();
