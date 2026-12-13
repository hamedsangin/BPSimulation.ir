#!/usr/bin/env node
/**
 * Static multilingual site generator for ARCLIMA — BPSimulation.ir
 * Reads content/site-data.json and emits SEO-optimized static HTML for
 * English (/), Persian (/fa/), and Italian (/it/), plus 404, sitemap, robots, and GitHub Pages files.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_PATH = path.join(ROOT, "content", "site-data.json");

const data = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
const { meta, languages } = data;
const BUILD_DATE = new Date().toISOString().slice(0, 10);

function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function langLink(fromCode, targetCode) {
  if (fromCode === targetCode) return "./";
  if (fromCode === "en") {
    return `${targetCode}/`;
  }
  return targetCode === "en" ? "../" : `../${targetCode}/`;
}

function buildBrandMarkSvg() {
  return `<svg class="brand-mark" width="32" height="32" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <rect width="64" height="64" rx="12" fill="currentColor" class="mark-bg"/>
    <rect x="7" y="7" width="50" height="50" rx="7" stroke="#EAE4D9" stroke-opacity="0.3" stroke-width="1.5"/>
    <path d="M16 36C16 27.1634 23.1634 20 32 20C40.8366 20 48 27.1634 48 36H16Z" class="mark-sun"/>
    <rect x="14" y="38.5" width="36" height="3" rx="1.5" fill="#F6F3EE"/>
    <rect x="19" y="44.5" width="26" height="2.5" rx="1.25" fill="#EAE4D9" fill-opacity="0.78"/>
    <rect x="25" y="50" width="14" height="2.5" rx="1.25" fill="#EAE4D9" fill-opacity="0.5"/>
  </svg>`;
}

function arrowIcon() {
  return `<svg class="icon-arrow" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function buildJsonLd(lang) {
  const sameAsStudio = [
    meta.contact.githubUrl,
    meta.contact.food4rhinoToolsUrl,
    meta.contact.food4rhinoPcmUrl,
    meta.contact.instagramUrl,
    meta.contact.telegramUrl
  ];
  if (meta.contact.youtubeUrl) sameAsStudio.push(meta.contact.youtubeUrl);
  if (meta.contact.artPageUrl) sameAsStudio.push(meta.contact.artPageUrl);

  const brandName = lang.code === "fa"
    ? `${meta.brandPersian} (${meta.brandLatin} — ${meta.domainLabel})`
    : `${meta.brandLatin} — ${meta.domainLabel}`;

  const graph = [
    {
      "@type": "WebSite",
      "@id": `${meta.baseUrl}/#website`,
      "url": `${meta.baseUrl}/`,
      "name": brandName,
      "inLanguage": lang.code,
      "description": lang.seo.description
    },
    {
      "@type": "ProfessionalService",
      "@id": `${meta.baseUrl}/#studio`,
      "name": brandName,
      "alternateName": [meta.brandLatin, meta.brandPersian, meta.domainLabel, "BPSimulation"],
      "url": lang.canonical,
      "logo": `${meta.baseUrl}/assets/apple-touch-icon.png`,
      "image": meta.ogImage,
      "description": lang.seo.description,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Bolzano",
        "addressRegion": "Trentino-Alto Adige",
        "addressCountry": "IT"
      },
      "areaServed": ["Italy", "Iran", "European Union", "Worldwide"],
      "knowsLanguage": ["en", "fa", "it"],
      "founder": [
        { "@id": `${meta.baseUrl}/#hamed-sangin` },
        { "@id": `${meta.baseUrl}/#kiana-haghighatnejad` }
      ],
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": lang.services.title,
        "itemListElement": lang.services.items.map((srv) => ({
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": srv.title,
            "description": srv.summary
          }
        }))
      },
      "sameAs": sameAsStudio
    },
    {
      "@type": "Person",
      "@id": `${meta.baseUrl}/#hamed-sangin`,
      "name": "Hamed Sangin",
      "alternateName": "حامد سنگین",
      "jobTitle": "Co-Founder, Building Performance Simulation & Urban Climate Researcher",
      "url": meta.contact.hamedCvUrl,
      "worksFor": { "@id": `${meta.baseUrl}/#studio` },
      "alumniOf": [
        { "@type": "CollegeOrUniversity", "name": "Politecnico di Torino" },
        { "@type": "CollegeOrUniversity", "name": "University of Pisa" },
        { "@type": "CollegeOrUniversity", "name": "Tehran University of Art" }
      ],
      "sameAs": [
        "https://hamedsangin.cv/",
        "https://scholar.google.com/citations?user=AbOPpfAAAAAJ&hl=en",
        "https://orcid.org/0000-0002-1446-2500",
        "https://www.researchgate.net/profile/Hamed-Sangin",
        "https://www.linkedin.com/in/hamedsangin",
        "https://github.com/hamedsangin"
      ]
    },
    {
      "@type": "Person",
      "@id": `${meta.baseUrl}/#kiana-haghighatnejad`,
      "name": "Kiana Haghighatnejad Chobari",
      "alternateName": "کیانا حقیقت‌نژاد چوبری",
      "jobTitle": "Co-Founder, Architectural & BIM Designer, Building Energy & LCA Specialist",
      "worksFor": { "@id": `${meta.baseUrl}/#studio` },
      "alumniOf": [
        { "@type": "CollegeOrUniversity", "name": "Politecnico di Torino" },
        { "@type": "CollegeOrUniversity", "name": "Tehran University of Art" },
        { "@type": "CollegeOrUniversity", "name": "University of Guilan" }
      ],
      "sameAs": [
        "https://www.linkedin.com/in/kiana-haghighat-nejad-/",
        "https://scholar.google.com/citations?user=KO6U308AAAAJ&hl=en",
        "https://orcid.org/0000-0002-3742-3539"
      ]
    },
    {
      "@type": "SoftwareApplication",
      "name": "BPSimulation Weather File Tools",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "Windows, macOS (Rhino / Grasshopper)",
      "url": meta.contact.food4rhinoToolsUrl,
      "author": { "@id": `${meta.baseUrl}/#hamed-sangin` },
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "EUR" }
    },
    {
      "@type": "SoftwareApplication",
      "name": "ChameleonPCM",
      "applicationCategory": "DesignApplication",
      "operatingSystem": "Windows, macOS (Rhino / Grasshopper)",
      "url": meta.contact.food4rhinoPcmUrl,
      "author": { "@id": `${meta.baseUrl}/#hamed-sangin` },
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "EUR" }
    },
    {
      "@type": "Dataset",
      "name": "ITMY — EnergyPlus Weather (EPW) Files for 74 Iranian Cities",
      "description": "Open-access EnergyPlus Weather (EPW) climatic files for 74 cities across Iran sourced from BHRC data for energy modeling and building performance simulation.",
      "url": "https://github.com/hamedsangin/ITMY",
      "creator": { "@id": `${meta.baseUrl}/#hamed-sangin` },
      "isAccessibleForFree": true
    },
    {
      "@type": "FAQPage",
      "@id": `${lang.canonical}#faq`,
      "mainEntity": lang.faq.items.map((item) => ({
        "@type": "Question",
        "name": item.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.a
        }
      }))
    }
  ];

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2);
}

function resolveChannelCard(card) {
  if (card.slot === "youtube" && meta.contact.youtubeUrl) {
    return { ...card, kind: "live", url: meta.contact.youtubeUrl, cta: "YouTube" };
  }
  if (card.slot === "art" && meta.contact.artPageUrl) {
    return { ...card, kind: "live", url: meta.contact.artPageUrl, cta: card.title };
  }
  return card;
}

function renderPage(lang) {
  const prefix = lang.code === "en" ? "" : "../";
  const brandTitle = lang.code === "fa" ? meta.brandPersian : meta.brandLatin;
  const altLocales = Object.values(languages)
    .filter((l) => l.code !== lang.code)
    .map((l) => `<meta property="og:locale:alternate" content="${l.ogLocale}">`)
    .join("\n  ");

  const fontHref = lang.code === "fa"
    ? "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Vazirmatn:wght@300;400;500;600;700;800&display=swap"
    : "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Vazirmatn:wght@400;500;600&display=swap";

  const langOrder = ["en", "fa", "it"];
  const langSwitcherHtml = langOrder
    .map((code) => {
      const target = languages[code];
      const active = code === lang.code;
      const href = langLink(lang.code, code);
      return `<a class="lang-link${active ? " is-active" : ""}" href="${href}" hreflang="${code}" lang="${code}"${active ? ' aria-current="page"' : ""}>${esc(target.label)}</a>`;
    })
    .join("");

  const metricsHtml = lang.hero.metrics
    .map(
      (m) => `<div class="metric-cell">
            <span class="metric-value">${esc(m.value)}</span>
            <span class="metric-label">${esc(m.label)}</span>
          </div>`
    )
    .join("\n          ");

  const servicesHtml = lang.services.items
    .map(
      (s) => `<article class="service-card reveal">
            <div class="service-head">
              <span class="mono-index">${esc(s.num)}</span>
              <h3>${esc(s.title)}</h3>
            </div>
            <p class="service-summary">${esc(s.summary)}</p>
            <ul class="service-list">
              ${s.deliverables.map((d) => `<li>${esc(d)}</li>`).join("\n              ")}
            </ul>
            <div class="tool-row" aria-label="Software and methods">
              ${s.tools.map((t) => `<span class="tool-chip">${esc(t)}</span>`).join("")}
            </div>
          </article>`
    )
    .join("\n          ");

  const visualsHtml = lang.services.visuals
    .map(
      (v) => `<figure class="study-figure reveal">
            <div class="study-media">
              <picture>
                <source srcset="${prefix}assets/images/${v.src}.webp" type="image/webp">
                <img src="${prefix}assets/images/${v.src}.jpg" alt="${esc(v.caption)}" width="1000" height="750" loading="lazy" decoding="async">
              </picture>
            </div>
            <figcaption>
              <span class="study-tag">${esc(v.tag)}</span>
              <p>${esc(v.caption)}</p>
            </figcaption>
          </figure>`
    )
    .join("\n          ");

  const approachHtml = lang.approach.steps
    .map(
      (step) => `<article class="step-card reveal">
            <span class="step-num">${esc(step.num)}</span>
            <h3>${esc(step.title)}</h3>
            <p>${esc(step.text)}</p>
          </article>`
    )
    .join("\n          ");

  const filterButtonsHtml = lang.work.filters
    .map(
      (f, idx) =>
        `<button type="button" class="filter-btn${idx === 0 ? " is-active" : ""}" id="filter-${f.id}" data-filter="${f.id}" aria-pressed="${idx === 0 ? "true" : "false"}">${esc(f.label)}</button>`
    )
    .join("\n          ");

  const workItemsHtml = lang.work.items
    .map(
      (item) => `<article class="work-card reveal" data-category="${esc(item.category)}">
            <div class="work-meta">
              <span class="work-badge">${esc(item.badge)}</span>
              <span class="work-year">${esc(item.year)}</span>
            </div>
            <h3>${esc(item.title)}</h3>
            <p>${esc(item.description)}</p>
            <a class="text-link" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
              <span>${esc(item.linkLabel)}</span>
              ${arrowIcon()}
            </a>
          </article>`
    )
    .join("\n          ");

  const foundersHtml = lang.founders.people
    .map(
      (p) => `<article class="founder-card reveal" id="founder-${esc(p.id)}">
            <div class="founder-top">
              <div class="founder-monogram" aria-hidden="true">${esc(p.initials)}</div>
              <div class="founder-identity">
                <h3>${esc(p.name)}</h3>
                <p class="founder-role">${esc(p.role)}</p>
                <span class="founder-loc">${esc(p.location)}</span>
              </div>
            </div>
            <p class="founder-bio">${esc(p.bio)}</p>
            <ul class="founder-highlights">
              ${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("\n              ")}
            </ul>
            <div class="founder-links">
              ${p.links
                .map(
                  (lnk) =>
                    `<a class="profile-link" href="${esc(lnk.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(lnk.label)}</span>${arrowIcon()}</a>`
                )
                .join("\n              ")}
            </div>
          </article>`
    )
    .join("\n          ");

  const channelsHtml = lang.channels.cards
    .map((rawCard) => {
      const c = resolveChannelCard(rawCard);
      if (c.kind === "live" && c.url) {
        return `<a class="channel-card is-live reveal" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">
            <span class="channel-tag">${esc(c.tag)}</span>
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.description)}</p>
            <span class="channel-cta"><span>${esc(c.cta)}</span>${arrowIcon()}</span>
          </a>`;
      }
      return `<div class="channel-card is-soon reveal" aria-label="${esc(c.title)}">
            <span class="channel-tag">${esc(c.tag)}</span>
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.description)}</p>
            <span class="channel-status">${esc(c.cta)}</span>
          </div>`;
    })
    .join("\n          ");

  const faqHtml = lang.faq.items
    .map(
      (item, i) => `<details class="faq-item reveal"${i === 0 ? " open" : ""}>
            <summary id="faq-q-${i + 1}">
              <span>${esc(item.q)}</span>
              <span class="faq-plus" aria-hidden="true"></span>
            </summary>
            <div class="faq-answer">
              <p>${esc(item.a)}</p>
            </div>
          </details>`
    )
    .join("\n          ");

  const topicOptionsHtml = lang.contact.form.topics
    .map((t) => `<option value="${esc(t)}">${esc(t)}</option>`)
    .join("\n                ");

  const recipientOptionsHtml = lang.contact.form.recipients
    .map((r) => `<option value="${esc(r.id)}">${esc(r.label)}</option>`)
    .join("\n                ");

  const clientConfig = JSON.stringify({
    lang: lang.code,
    hamed: meta.contact.hamedEmailCodes,
    kiana: meta.contact.kianaEmailCodes,
    copyLabel: lang.contact.copyBtn,
    copiedLabel: lang.contact.copied,
    briefCopiedMsg: lang.contact.form.copiedMsg
  });

  return `<!DOCTYPE html>
<html lang="${lang.code}" dir="${lang.dir}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(lang.seo.title)}</title>
  <meta name="description" content="${esc(lang.seo.description)}">
  <meta name="keywords" content="${esc(lang.seo.keywords)}">
  <meta name="author" content="Hamed Sangin, Kiana Haghighatnejad Chobari">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">

  <link rel="canonical" href="${lang.canonical}">
  <link rel="alternate" hreflang="en" href="${meta.baseUrl}/">
  <link rel="alternate" hreflang="fa" href="${meta.baseUrl}/fa/">
  <link rel="alternate" hreflang="it" href="${meta.baseUrl}/it/">
  <link rel="alternate" hreflang="x-default" href="${meta.baseUrl}/">

  <!-- Open Graph & Social Previews -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(meta.brandLatin)} — ${esc(meta.domainLabel)}">
  <meta property="og:locale" content="${lang.ogLocale}">
  ${altLocales}
  <meta property="og:url" content="${lang.canonical}">
  <meta property="og:title" content="${esc(lang.seo.title)}">
  <meta property="og:description" content="${esc(lang.seo.description)}">
  <meta property="og:image" content="${meta.ogImage}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(lang.hero.imageAlt)}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:creator" content="@HamedSangin">
  <meta name="twitter:title" content="${esc(lang.seo.title)}">
  <meta name="twitter:description" content="${esc(lang.seo.description)}">
  <meta name="twitter:image" content="${meta.ogImage}">

  <meta name="theme-color" content="#F6F3EE" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#14191F" media="(prefers-color-scheme: dark)">

  <link rel="icon" type="image/svg+xml" href="${prefix}favicon.svg">
  <link rel="apple-touch-icon" sizes="180x180" href="${prefix}assets/apple-touch-icon.png">
  <link rel="manifest" href="${prefix}site.webmanifest">

  <!-- Curated Architectural Typography -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${fontHref}" rel="stylesheet">

  <!-- Prevent theme flash on first paint -->
  <script>
    (function () {
      try {
        var saved = localStorage.getItem("arclima-theme");
        var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.setAttribute("data-theme", saved || (dark ? "dark" : "light"));
      } catch (e) {}
    })();
  </script>

  <link rel="stylesheet" href="${prefix}styles.css">

  <script type="application/ld+json">
${buildJsonLd(lang)}
  </script>
</head>
<body>
  <a class="skip-link" href="#main-content">${esc(lang.nav.skip)}</a>

  <header class="site-header" id="top">
    <div class="container header-inner">
      <a class="brand" href="#top" aria-label="${esc(brandTitle)} — ${esc(meta.domainLabel)}">
        ${buildBrandMarkSvg()}
        <span class="brand-text">
          <span class="brand-name">${esc(brandTitle)}</span>
          <span class="brand-domain">${esc(meta.domainLabel)}</span>
        </span>
      </a>

      <nav class="site-nav" id="primary-nav" aria-label="Primary navigation">
        <a href="#services">${esc(lang.nav.services)}</a>
        <a href="#work">${esc(lang.nav.work)}</a>
        <a href="#founders">${esc(lang.nav.founders)}</a>
        <a href="#channels">${esc(lang.nav.channels)}</a>
        <a href="#faq">${esc(lang.nav.faq)}</a>
        <a class="nav-cta" href="#contact">${esc(lang.nav.contact)}</a>
      </nav>

      <div class="header-controls">
        <div class="lang-switch" role="navigation" aria-label="Language switcher">
          ${langSwitcherHtml}
        </div>
        <button type="button" class="icon-btn" id="theme-toggle" aria-label="${esc(lang.nav.themeToggle)}" title="${esc(lang.nav.themeToggle)}">
          <svg class="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5V5M12 19v2.5M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2.5 12H5M19 12h2.5M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>
          <svg class="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>
        </button>
        <button type="button" class="icon-btn menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="mobile-drawer" aria-label="${esc(lang.nav.menuOpen)}">
          <svg class="icon-menu" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          <svg class="icon-close" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
    </div>

    <div class="mobile-drawer" id="mobile-drawer" hidden>
      <div class="container mobile-drawer-inner">
        <a href="#services">${esc(lang.nav.services)}</a>
        <a href="#work">${esc(lang.nav.work)}</a>
        <a href="#founders">${esc(lang.nav.founders)}</a>
        <a href="#channels">${esc(lang.nav.channels)}</a>
        <a href="#faq">${esc(lang.nav.faq)}</a>
        <a class="drawer-cta" href="#contact">${esc(lang.nav.contact)}</a>
        <div class="drawer-langs" aria-label="Language switcher mobile">
          ${langSwitcherHtml}
        </div>
      </div>
    </div>
  </header>

  <main id="main-content">
    <!-- Hero Section -->
    <section class="hero section" aria-labelledby="hero-heading">
      <div class="container">
        <div class="hero-copy">
          <p class="eyebrow">${esc(lang.hero.eyebrow)}</p>
          <h1 id="hero-heading">${esc(lang.hero.title)}</h1>
          <p class="hero-lead">${esc(lang.hero.subtitle)}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" id="hero-cta-primary" href="#contact">${esc(lang.hero.ctaPrimary)}</a>
            <a class="btn btn-secondary" id="hero-cta-secondary" href="#services">${esc(lang.hero.ctaSecondary)}</a>
          </div>
        </div>

        <figure class="hero-visual">
          <div class="hero-frame">
            <picture>
              <source srcset="${prefix}assets/images/hero-pavilion.webp" type="image/webp">
              <img src="${prefix}assets/images/hero-pavilion.jpg" alt="${esc(lang.hero.imageAlt)}" width="1344" height="756" fetchpriority="high" decoding="async">
            </picture>
          </div>
          <figcaption class="hero-caption">
            <span>${esc(lang.hero.imageCaption)}</span>
            <span class="coords">${esc(meta.coordinates)}</span>
          </figcaption>
        </figure>

        <div class="metrics-strip" aria-label="Studio credentials">
          ${metricsHtml}
        </div>
      </div>
    </section>

    <!-- Services Section -->
    <section class="section" id="services" aria-labelledby="services-heading">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">${esc(lang.services.eyebrow)}</p>
          <h2 id="services-heading">${esc(lang.services.title)}</h2>
          <p class="section-lead">${esc(lang.services.lead)}</p>
        </div>

        <div class="services-grid">
          ${servicesHtml}
        </div>

        <div class="studies-grid" aria-label="Architectural focus studies">
          ${visualsHtml}
        </div>
      </div>
    </section>

    <!-- Methodology Section -->
    <section class="section section-tinted" id="approach" aria-labelledby="approach-heading">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">${esc(lang.approach.eyebrow)}</p>
          <h2 id="approach-heading">${esc(lang.approach.title)}</h2>
        </div>

        <div class="steps-grid">
          ${approachHtml}
        </div>
      </div>
    </section>

    <!-- Open Tools, Research & Books -->
    <section class="section" id="work" aria-labelledby="work-heading">
      <div class="container">
        <div class="section-head section-head-split">
          <div>
            <p class="eyebrow">${esc(lang.work.eyebrow)}</p>
            <h2 id="work-heading">${esc(lang.work.title)}</h2>
            <p class="section-lead">${esc(lang.work.lead)}</p>
          </div>
          <div class="filter-bar" role="group" aria-label="Filter projects and research">
            ${filterButtonsHtml}
          </div>
        </div>

        <div class="work-grid" id="work-grid">
          ${workItemsHtml}
        </div>
      </div>
    </section>

    <!-- Founders Section (Exclusively Hamed Sangin & Kiana Haghighatnejad Chobari) -->
    <section class="section section-tinted" id="founders" aria-labelledby="founders-heading">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">${esc(lang.founders.eyebrow)}</p>
          <h2 id="founders-heading">${esc(lang.founders.title)}</h2>
          <p class="section-lead">${esc(lang.founders.lead)}</p>
        </div>

        <div class="founders-grid">
          ${foundersHtml}
        </div>
      </div>
    </section>

    <!-- Ecosystem & Channels -->
    <section class="section" id="channels" aria-labelledby="channels-heading">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">${esc(lang.channels.eyebrow)}</p>
          <h2 id="channels-heading">${esc(lang.channels.title)}</h2>
          <p class="section-lead">${esc(lang.channels.lead)}</p>
        </div>

        <div class="channels-grid">
          ${channelsHtml}
        </div>
      </div>
    </section>

    <!-- FAQ Section -->
    <section class="section section-tinted" id="faq" aria-labelledby="faq-heading">
      <div class="container faq-layout">
        <div class="section-head">
          <p class="eyebrow">${esc(lang.faq.eyebrow)}</p>
          <h2 id="faq-heading">${esc(lang.faq.title)}</h2>
        </div>

        <div class="faq-list">
          ${faqHtml}
        </div>
      </div>
    </section>

    <!-- Contact Section -->
    <section class="section" id="contact" aria-labelledby="contact-heading">
      <div class="container contact-layout">
        <div class="contact-info">
          <p class="eyebrow">${esc(lang.contact.eyebrow)}</p>
          <h2 id="contact-heading">${esc(lang.contact.title)}</h2>
          <p class="section-lead">${esc(lang.contact.lead)}</p>

          <div class="contact-blocks">
            <div class="contact-block">
              <span class="contact-kicker">${esc(lang.contact.locationLabel)}</span>
              <p>${esc(lang.contact.locationValue)}</p>
            </div>

            <div class="contact-block">
              <span class="contact-kicker">${esc(lang.contact.directLabel)}</span>
              <div class="direct-actions">
                <div class="email-reveal-row">
                  <button type="button" class="reveal-email-btn" id="reveal-hamed-email" data-person="hamed">${esc(lang.contact.revealHamed)}</button>
                </div>
                <div class="email-reveal-row">
                  <button type="button" class="reveal-email-btn" id="reveal-kiana-email" data-person="kiana">${esc(lang.contact.revealKiana)}</button>
                </div>
                <a class="telegram-link" id="contact-telegram" href="${esc(meta.contact.telegramUrl)}" target="_blank" rel="noopener noreferrer">
                  <span>${esc(lang.contact.telegramCta)}</span>
                  ${arrowIcon()}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div class="brief-panel">
          <h3>${esc(lang.contact.form.heading)}</h3>
          <p class="brief-note">${esc(lang.contact.form.note)}</p>

          <form class="brief-form" id="project-brief-form" novalidate>
            <div class="field">
              <label for="brief-name">${esc(lang.contact.form.nameLabel)}</label>
              <input id="brief-name" name="name" type="text" autocomplete="name" placeholder="${esc(lang.contact.form.namePlaceholder)}" required>
            </div>

            <div class="field-row">
              <div class="field">
                <label for="brief-topic">${esc(lang.contact.form.topicLabel)}</label>
                <select id="brief-topic" name="topic">
                  ${topicOptionsHtml}
                </select>
              </div>

              <div class="field">
                <label for="brief-recipient">${esc(lang.contact.form.recipientLabel)}</label>
                <select id="brief-recipient" name="recipient">
                  ${recipientOptionsHtml}
                </select>
              </div>
            </div>

            <div class="field">
              <label for="brief-message">${esc(lang.contact.form.messageLabel)}</label>
              <textarea id="brief-message" name="message" rows="4" placeholder="${esc(lang.contact.form.messagePlaceholder)}" required></textarea>
            </div>

            <div class="brief-actions">
              <button type="submit" class="btn btn-primary" id="brief-submit-email">${esc(lang.contact.form.submitEmail)}</button>
              <button type="button" class="btn btn-secondary" id="brief-copy-btn">${esc(lang.contact.form.copyBrief)}</button>
            </div>
            <p class="brief-feedback" id="brief-feedback" role="status" aria-live="polite"></p>
          </form>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <div class="brand">
          ${buildBrandMarkSvg()}
          <span class="brand-text">
            <span class="brand-name">${esc(brandTitle)}</span>
            <span class="brand-domain">${esc(meta.domainLabel)}</span>
          </span>
        </div>
        <p class="footer-tagline">${esc(lang.footer.tagline)}</p>
      </div>

      <div class="footer-right">
        <div class="footer-nav">
          <a href="#services">${esc(lang.nav.services)}</a>
          <a href="#work">${esc(lang.nav.work)}</a>
          <a href="#founders">${esc(lang.nav.founders)}</a>
          <a href="#channels">${esc(lang.nav.channels)}</a>
          <a href="#contact">${esc(lang.nav.contact)}</a>
        </div>
        <div class="footer-bottom">
          <span>&copy; ${esc(meta.year)} ${esc(lang.footer.rights)}</span>
          <div class="footer-langs">${langSwitcherHtml}</div>
          <a class="back-top" href="#top">${esc(lang.footer.backToTop)} ↑</a>
        </div>
      </div>
    </div>
  </footer>

  <script id="site-config" type="application/json">${clientConfig}</script>
  <script src="${prefix}app.js" defer></script>
</body>
</html>
`;
}

function render404() {
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>404 — ${esc(meta.brandLatin)} (${esc(meta.domainLabel)})</title>
  <meta name="robots" content="noindex, follow">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Vazirmatn:wght@400;500;600&display=swap" rel="stylesheet">
  <script>
    (function () {
      try {
        var saved = localStorage.getItem("arclima-theme");
        var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.setAttribute("data-theme", saved || (dark ? "dark" : "light"));
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <main class="not-found">
    <div class="container not-found-inner">
      <p class="eyebrow">404 · PAGE NOT FOUND</p>
      <h1>This page has moved or no longer exists.</h1>
      <p class="not-found-fa" lang="fa" dir="rtl">صفحه مورد نظر یافت نشد یا به آدرس جدید منتقل شده است.</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="/">English Home</a>
        <a class="btn btn-secondary" href="/fa/" lang="fa">صفحه اصلی فارسی</a>
        <a class="btn btn-secondary" href="/it/">Italiano</a>
      </div>
    </div>
  </main>
</body>
</html>
`;
}

function renderSitemap() {
  const urls = [
    { loc: `${meta.baseUrl}/`, priority: "1.0" },
    { loc: `${meta.baseUrl}/fa/`, priority: "1.0" },
    { loc: `${meta.baseUrl}/it/`, priority: "0.9" }
  ];

  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${BUILD_DATE}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${u.priority}</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${meta.baseUrl}/" />
    <xhtml:link rel="alternate" hreflang="fa" href="${meta.baseUrl}/fa/" />
    <xhtml:link rel="alternate" hreflang="it" href="${meta.baseUrl}/it/" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${meta.baseUrl}/" />
  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries}
</urlset>
`;
}

function renderRobots() {
  return `User-agent: *
Allow: /

Sitemap: ${meta.baseUrl}/sitemap.xml
`;
}

// Write language pages
fs.writeFileSync(path.join(ROOT, "index.html"), renderPage(languages.en), "utf8");

fs.mkdirSync(path.join(ROOT, "fa"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "fa", "index.html"), renderPage(languages.fa), "utf8");

fs.mkdirSync(path.join(ROOT, "it"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "it", "index.html"), renderPage(languages.it), "utf8");

// Supporting SEO & GitHub Pages deployment files
fs.writeFileSync(path.join(ROOT, "404.html"), render404(), "utf8");
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), renderSitemap(), "utf8");
fs.writeFileSync(path.join(ROOT, "robots.txt"), renderRobots(), "utf8");
fs.writeFileSync(path.join(ROOT, "CNAME"), `${meta.domain}\n`, "utf8");
fs.writeFileSync(path.join(ROOT, ".nojekyll"), "", "utf8");

console.log("Built ARCLIMA / BPSimulation.ir static pages: /, /fa/, /it/, 404.html, sitemap.xml, robots.txt, CNAME, .nojekyll");
