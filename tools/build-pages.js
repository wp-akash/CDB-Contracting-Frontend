/*
 * Writes every HTML page of the site, plus sitemap.xml, from tools/content.js.
 *
 *   node tools/build-pages.js
 *
 * The header, footer, closing banner and share tags live here once, so a change
 * reaches every page. Do not edit the generated .html files by hand: the next
 * build replaces them.
 */
const fs = require("fs");
const path = require("path");
const { services, projects, faq, why, team, steps, insights, privacy } = require("./content.js");

const ROOT = path.join(__dirname, "..");
const SITE = "https://www.cdbcontracting.ae";
const TEL = "tel:+971589969219";
const PHONE = "+971 58 996 9219";
const WA = "https://wa.me/971589969219";
const EMAIL = "info@cdbcontracting.ae";
const ADDRESS = "Office 1701, Clover Bay Tower, Marasi Drive St, Business Bay, Dubai, UAE";
const UPDATED = "2026-12-28"; // lastmod in sitemap.xml: change it when the content changes

const part = (name) => fs.readFileSync(path.join(__dirname, name), "utf8").trim();
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const service = (slug) => services.find((s) => s.slug === slug);
const contactFor = (slug) => (slug ? `/contact?service=${slug}` : "/contact");

/* Real pixel sizes, so images keep their space while loading */
function size(file) {
  const b = fs.readFileSync(path.join(ROOT, "images", file));
  if (file.endsWith(".png")) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (file.endsWith(".svg")) return b.toString().match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
  if (file.endsWith(".webp")) {
    const kind = b.toString("latin1", 12, 16);
    if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  for (let i = 2; i < b.length; ) {
    const marker = b[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error("No size found for " + file);
}
function img(file, alt, attrs = 'loading="lazy"') {
  const [w, h] = size(file);
  return `<img src="/images/${file}" alt="${esc(alt)}" width="${w}" height="${h}" ${attrs} />`;
}

/* ---------- Company data for Google ---------- */
const company = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  "@id": SITE + "/#company",
  name: "CDB Contracting LLC",
  legalName: "Chennai Dhaka Building Contracting LLC",
  url: SITE + "/",
  logo: SITE + "/images/CDB_Logo.jpg",
  image: SITE + "/images/share-preview.jpg",
  description: "Building construction, civil works, fit-out and turnkey projects in Dubai.",
  telephone: "+971589969219",
  email: EMAIL,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Office 1701, Clover Bay Tower, Marasi Drive St, Business Bay",
    addressLocality: "Dubai",
    addressRegion: "Dubai",
    addressCountry: "AE",
  },
  areaServed: { "@type": "City", name: "Dubai" },
  sameAs: [...part("social.html").matchAll(/href="(https:[^"]+)"/g)].map((m) => m[1]),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Construction services",
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.name, url: `${SITE}/services/${s.slug}` },
    })),
  },
};
const jsonLd = (data) =>
  `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")}\n    </script>`;

/* ---------- Shared parts ---------- */
const menu = [
  ["/", "Home"],
  ["/about", "About"],
  ["/services", "Services"],
  ["/projects", "Projects"],
  ["/insights", "Insights"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
];
const menuLinks = (route) =>
  menu
    .map(([href, label]) => {
      const current =
        href === route ? ' aria-current="page"' : href !== "/" && route.startsWith(href + "/") ? ' aria-current="true"' : "";
      return `<a href="${href}"${current}>${label}</a>`;
    })
    .join("\n          ");

// Services and Projects open a list under them: on hover or with the small arrow, and in the phone menu with the arrow.
const subMenus = {
  "/services": () => services.map((s) => [`/services/${s.slug}`, s.name]),
  "/projects": () => sectors.map((x) => [`/projects#${slugify(x)}`, x]),
};
const navLinks = (route, place) =>
  menuLinks(route)
    .split("\n")
    .map((line) => {
      const link = line.trim();
      const href = link.match(/href="([^"]+)"/)[1];
      if (!subMenus[href]) return link;
      const label = menu.find(([h]) => h === href)[1];
      const id = `${place}-${label.toLowerCase()}`;
      return `<div class="nav-group">
            ${link}
            <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="${id}" aria-label="${label} menu"><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
            <div id="${id}" class="nav-sub">
              ${subMenus[href]()
                .map(([to, name]) => `<a href="${to}"${to === route ? ' aria-current="page"' : ""}>${name}</a>`)
                .join("\n              ")}
            </div>
          </div>`;
    })
    .join("\n          ");

const header = (route) => `
    <a class="skip" href="#main">Skip to content</a>

    <header class="site-header${route === "/" ? "" : " is-solid is-scrolled"}">
      <div class="wrap header-inner">
        <a class="brand" href="/" aria-label="CDB Contracting LLC home"
          ><img src="/images/cdbblack.png" alt="CDB Contracting LLC" width="104" height="55"
        /></a>
        <nav id="navlinks" class="nav-menu" aria-label="Main navigation">
          ${navLinks(route, "menu")}
        </nav>
        <div class="header-actions">
          <a class="button" href="/contact">Get a Quote</a>
          <button id="menu" class="menu-btn" type="button" aria-controls="offcanvas" aria-expanded="false" aria-label="Open menu">
            <span aria-hidden="true"></span>
          </button>
        </div>
      </div>
    </header>

    <!-- Mobile off-canvas menu -->
    <div class="offcanvas-overlay" data-offcanvas-close hidden></div>
    <aside id="offcanvas" class="offcanvas" aria-label="Mobile menu" aria-hidden="true">
      <div class="offcanvas-head">
        <a class="offcanvas-brand" href="/" aria-label="CDB Contracting LLC home"
          ><img src="/images/cdbblack.png" alt="CDB Contracting LLC" width="104" height="55"
        /></a>
        <button class="offcanvas-close" type="button" data-offcanvas-close aria-label="Close menu">
          <span aria-hidden="true"></span>
        </button>
      </div>
      <nav class="offcanvas-nav" aria-label="Mobile navigation">
          ${navLinks(route, "phone")}
      </nav>
      <div class="offcanvas-foot">
        <a href="${TEL}"><i class="fa-solid fa-phone" aria-hidden="true"></i>${PHONE}</a>
        <a href="mailto:${EMAIL}"><i class="fa-solid fa-envelope" aria-hidden="true"></i>${EMAIL}</a>
        <a class="button" href="/contact">Get a Quote</a>
      </div>
    </aside>

    ${part("whatsapp.html")}
`;

const sampleLabel = (p) => (p.sample === false ? "" : `<span class="sample-label">Sample project</span>`);
// Project cards are tall, so they need a photo; where a project has a drawing, its cover photo is used
const cardPhoto = (p) => (p.image.endsWith(".svg") ? p.cover : [p.image, p.alt]);

// The two buttons used wherever a page asks the reader to get in touch.
const ctaPair = (href, look = "line", label = "Talk to Our Team") => `<div class="cta-pair">
              <a class="button" href="${href}">${label}</a>
              <a class="button ${look}" href="${WA}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i>WhatsApp us</a>
            </div>`;

const banner = (slug) => `
      <section class="contact-banner" aria-labelledby="banner-title">
        <div class="wrap banner-inner">
          <div>
            <h2 id="banner-title" data-reveal>Have a plot, a drawing or just an idea?</h2>
            <p data-reveal>Tell us where it is and what you want to build. We will take it from there.</p>
          </div>
          <div class="actions">
            <a class="button" href="${contactFor(slug)}">Talk to Our Team</a>
            <a class="button secondary" href="${WA}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i>WhatsApp us</a>
          </div>
        </div>
      </section>`;

const footer = (route) => `
    <footer class="site-footer">
      <div class="wrap footer-grid">
        <div class="footer-company">
          <a class="footer-brand" href="/" aria-label="CDB Contracting LLC home"
            ><img src="/images/cdbwhite.png" alt="CDB Contracting LLC" width="104" height="55" loading="lazy"
          /></a>
          <p class="footer-line">Building construction, civil works, fit-out and turnkey projects in Dubai.</p>
          <ul class="footer-contact">
            <li><a href="${TEL}"><i class="fa-solid fa-phone" aria-hidden="true"></i><span>${PHONE}</span></a></li>
            <li><a href="${WA}" aria-label="WhatsApp ${PHONE}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i><span>${PHONE}</span></a></li>
            <li><a href="mailto:${EMAIL}"><i class="fa-solid fa-envelope" aria-hidden="true"></i><span>${EMAIL}</span></a></li>
            <li><a href="/contact#office"><i class="fa-solid fa-location-dot" aria-hidden="true"></i><span>${ADDRESS}</span></a></li>
          </ul>
          ${part("social.html")}
        </div>
        <nav class="footer-links" aria-label="Menu">
          <h2>Menu</h2>
          ${menuLinks(route)}
        </nav>
        <nav class="footer-links" aria-label="Services">
          <h2>Services</h2>
          ${services.map((s) => `<a href="/services/${s.slug}">${s.name}</a>`).join("\n          ")}
        </nav>
        <nav class="footer-links" aria-label="Projects">
          <h2>Projects</h2>
          ${projects.map((p) => `<a href="/projects/${p.slug}">${p.name}</a>`).join("\n          ")}
        </nav>
      </div>
      <p class="footer-word" aria-hidden="true">CDB Contracting</p>
      <div class="footer-bottom">
        <div class="wrap">
          <p>© 2026 CDB Contracting LLC. All rights reserved. <a href="/privacy-policy">Privacy policy</a></p>
        </div>
      </div>
    </footer>
`;

function page({ route, title, description, main, schema = [], type = "website", preload, bannerFor, noBanner, css = "pages.css" }) {
  const url = SITE + route;
  return `<!doctype html>
<html lang="en">
  <!-- Generated by tools/build-pages.js. Edit tools/content.js or that file, then rebuild. -->
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${url}" />
    <meta name="theme-color" content="#111210" />
    <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
    <link rel="icon" href="/images/favicon-192.png" type="image/png" sizes="192x192" />
    <link rel="apple-touch-icon" href="/images/apple-touch-icon.png" />
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="CDB Contracting LLC" />
    <meta property="og:locale" content="en_AE" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE}/images/share-preview.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="CDB Contracting LLC, building contractor in Dubai" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preload" href="/fonts/TIMESS__.ttf" as="font" type="font/ttf" crossorigin />
    <link rel="preload" href="/fonts/CreatoDisplay-Regular.otf" as="font" type="font/otf" crossorigin />
${preload ? `    <link rel="preload" href="/images/${preload}" as="image" />\n` : ""}    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css" />
    <link rel="stylesheet" href="/css/${css}" />
    <script>
      document.documentElement.classList.add("js");
    </script>
    ${[company, ...schema].map(jsonLd).join("\n    ")}
  </head>
  <body id="top">${header(route)}
    <main id="main">${main}
${noBanner ? "" : banner(bannerFor)}
    </main>
${footer(route)}
    <button class="to-top" type="button" aria-label="Back to top"><i class="fa-solid fa-arrow-up" aria-hidden="true"></i></button>
    <script src="/js/pages.js"></script>
  </body>
</html>
`;
}

const pageHero = ({ image, heading, lead }) => `
      <section class="page-hero" aria-labelledby="page-title">
        ${img(image, "", 'fetchpriority="high"')}
        <div class="wrap">
          <h1 id="page-title">${heading}</h1>${lead ? `\n          <p class="lead">${lead}</p>` : ""}
        </div>
      </section>`;

// Photo cards, three per row; on the Services page the last two share the final row.
const serviceTiles = (list, level, details) => `<div class="tiles">
            ${list
              .map(
                (s) => `<article class="tile" data-reveal>
              ${img(s.image, "")}
              <i class="fa-solid fa-arrow-right tile-arrow" aria-hidden="true"></i>
              <div class="tile-body">
                <${level}><a href="/services/${s.slug}">${s.name}</a></${level}>
                <p>${s.card}</p>${details ? `
                <ul>${s.what.map(([title]) => `<li>${title}</li>`).join("")}</ul>` : ""}
              </div>
            </article>`,
              )
              .join("\n            ")}
          </div>`;

const insightCards = (level) => `<div class="blog-grid">
            ${insights
              .map(
                (g, i) => `<article class="blog-card" data-reveal style="--d: ${i / 10}s">
              <a class="thumb" href="/insights/${g.slug}" tabindex="-1" aria-hidden="true">${img(g.image, "")}</a>
              <span class="blog-tag">${g.tag}</span>
              <div class="blog-copy">
                <${level}><a href="/insights/${g.slug}">${g.title}</a></${level}>
                <p>${g.card}</p>
                <p class="read-more"><a class="text-link" href="/insights/${g.slug}">Read the guide<span class="sr-only">: ${g.title}</span></a></p>
              </div>
            </article>`,
              )
              .join("\n            ")}
          </div>`;

const qa = ([q, a], open) => `<details class="qa" id="${slugify(q)}"${open ? " open" : ""}>
              <summary>${q}</summary>
              <p>${a}</p>
            </details>`;

const pages = [];
const add = (file, options) => pages.push({ file, ...options });

const officeMap = `      <section id="office" class="office" aria-labelledby="office-title">
        <iframe
          title="Map showing Clover Bay Tower, Business Bay, Dubai"
          src="https://www.google.com/maps?q=Clover%20Bay%20Tower%2C%20Business%20Bay%2C%20Dubai&amp;z=15&amp;output=embed"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
        <div class="office-card dark">
          <h2 id="office-title">Office</h2>
          <address>Office 1701, Clover Bay Tower,<br />Marasi Drive St, Business Bay,<br />Dubai, UAE</address>
          <a
            class="button"
            href="https://www.google.com/maps/dir/?api=1&amp;destination=Clover%20Bay%20Tower%2C%20Business%20Bay%2C%20Dubai"
            target="_blank"
            rel="noopener"
            >Get directions</a
          >
        </div>
      </section>`;

/* ---------- Contact details and form (Home and Contact) ---------- */
const input = ({ id, label, attrs, optional, error, full }) => `<label class="field${full ? " full" : ""}"
                ><span class="field-label">${label}${optional ? " <small>(optional)</small>" : ""}</span
                ><input id="f-${id}" name="${id}" ${attrs} aria-describedby="f-${id}-error"${error ? ` required data-required="${error}"` : ""} />
                <span id="f-${id}-error" class="field-error"></span>
              </label>`;
const contactList = `<ul class="contact-list">
            <li>
              <i class="fa-solid fa-phone" aria-hidden="true"></i
              ><span><small>Phone</small><a href="${TEL}">${PHONE}</a></span>
            </li>
            <li>
              <i class="fa-brands fa-whatsapp" aria-hidden="true"></i
              ><span><small>WhatsApp</small><a href="${WA}" target="_blank" rel="noopener">${PHONE}</a></span>
            </li>
            <li>
              <i class="fa-solid fa-envelope" aria-hidden="true"></i
              ><span><small>Email</small><a href="mailto:${EMAIL}">${EMAIL}</a></span>
            </li>
            <li>
              <i class="fa-solid fa-location-dot" aria-hidden="true"></i
              ><span><small>Office</small><a href="#office">${ADDRESS}</a></span>
            </li>
          </ul>`;
// The original form, kept on Home at the client's request.
const homeForm = `<form
            id="enquiry"
            class="enquiry"
            action="/send-mail.php"
            method="post"
            novalidate
            data-reveal
          >
            <h3>Project enquiry</h3>
            <p id="form-note">
              Send us your details and we will reply by email or phone.
            </p>
            <div class="hp-field" aria-hidden="true">
              <label
                >Website<input
                  name="website"
                  type="text"
                  tabindex="-1"
                  autocomplete="off"
              /></label>
            </div>
            <input type="hidden" name="started" value="" />
            <div class="form-grid">
              <label class="field"
                >Full name<input
                  name="name"
                  autocomplete="name"
                  maxlength="100"
                  required
              /></label>
              <label class="field"
                >Subject<input name="subject" maxlength="140" required
              /></label>
              <label class="field"
                >Email<input
                  name="email"
                  type="email"
                  autocomplete="email"
                  maxlength="254"
                  required
              /></label>
              <label class="field"
                >Phone number<input
                  name="phone"
                  type="tel"
                  autocomplete="tel"
                  maxlength="40"
                  required
              /></label>
              <label class="field full"
                >Message<textarea
                  name="message"
                  rows="4"
                  maxlength="1200"
                  required
                  placeholder="Site location, work required and preferred start date"
                ></textarea>
              </label>
            </div>
            <button class="button" type="submit" aria-describedby="form-note">
              Send message
            </button>
            <p class="form-status" role="status" aria-live="polite"></p>
          </form>`;
const contactForm = `<!-- Field names, limits and file types are checked again in send-mail.php: keep the two in step. -->
          <form id="enquiry" class="enquiry" action="/send-mail.php" method="post" enctype="multipart/form-data" aria-labelledby="enquiry-title" novalidate>
            <h2 id="enquiry-title" class="form-title">Send an enquiry</h2>
            <div class="hp-field" aria-hidden="true">
              <label>Website<input name="website" type="text" tabindex="-1" autocomplete="off" /></label>
            </div>
            <input type="hidden" name="started" value="" />
            <div class="form-grid">
              ${input({ id: "name", label: "Name", attrs: 'autocomplete="name" maxlength="100"', error: "Enter your name." })}
              ${input({ id: "phone", label: "Phone or WhatsApp", attrs: 'type="tel" autocomplete="tel" maxlength="40"', error: "Enter your phone or WhatsApp number." })}
              <label class="field full"
                ><span class="field-label">Type of work</span
                ><select id="f-service" name="service" aria-describedby="f-service-error" required data-required="Choose the type of work, or “Not sure yet”.">
                  <option value="">Choose the type of work</option>
                  ${[...services.map((s) => [s.slug, s.name]), ["not-sure-yet", "Not sure yet"]]
                    .map(([slug, name]) => `<option value="${name}" data-service="${slug}">${name}</option>`)
                    .join("\n                  ")}
                </select>
                <span id="f-service-error" class="field-error"></span>
              </label>
              ${input({ id: "location", label: "Site location", attrs: 'maxlength="200"', error: "Enter the site location.", full: true })}
              ${input({ id: "email", label: "Email", attrs: 'type="email" autocomplete="email" maxlength="254"', optional: true, full: true })}
              <label class="field full"
                ><span class="field-label">About the job <small>(optional)</small></span
                ><textarea id="f-message" name="message" rows="4" maxlength="2000"></textarea>
              </label>
              <label class="field full"
                ><span class="field-label">Drawings or photos <small>(optional)</small></span
                ><input id="f-files" name="files[]" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.dwg,.dxf" aria-describedby="f-files-hint f-files-error" />
                <span id="f-files-hint" class="field-hint">Up to 5 files, 10 MB in total. PDF, JPG, PNG, WebP, HEIC, DWG or DXF.</span>
                <span id="f-files-error" class="field-error"></span>
              </label>
            </div>
            <button class="button" type="submit">Send Enquiry</button>
            <p class="form-status" role="status" aria-live="polite"></p>
          </form>
          <div class="sent" role="status" tabindex="-1" hidden>
            <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
            <p>
              Thank you. We have your details and will contact you by phone or email. To add photos,
              <a href="${WA}" target="_blank" rel="noopener">WhatsApp us on ${PHONE}</a>.
            </p>
          </div>`;

const sectors = ["Residential", "Commercial", "Industrial", "External works"];
const values = [
    ["Our vision", "fa-eye", "stock/villa-two-floor.webp", "Two-floor villa with large windows and a pool", "Build homes and business spaces that truly serve the people who use them."],
    ["Our mission", "fa-bullseye", "stock/plans-drawing.webp", "Person drawing building plans with a ruler", "Turn every drawing and site need into a clear plan our clients can check and trust."],
    ["Our values", "fa-handshake", "stock/site-plan-check.jpg", "Three people in hard hats checking a drawing on site", "Plan carefully. Keep every trade working together. Agree what “finished” means before handover."],
  ];

// The About section on Home is hidden at the client's request; set to true to show it again.
const SHOW_HOME_ABOUT = false;
const homeAbout = `      <!-- About -->
      <section id="about" class="section" aria-labelledby="about-title">
        <div class="wrap">
          <div class="head-split about-heading">
            <div>
              <p class="tag" data-reveal>About</p>
              <h2 id="about-title" data-reveal>We would rather argue on paper than on your site</h2>
            </div>
            <p class="copy" data-reveal>
              CDB is short for <strong>Chennai Dhaka Building Contracting LLC</strong>. Our office is in Business Bay,
              Dubai. We build villas, condominiums, commercial spaces and industrial works across the city.
            </p>
          </div>
          <div class="values">
            ${values
              .map(
                ([title, icon, file, alt, text], i) => `<article class="value-card" data-reveal style="--d: ${i / 10}s">
              <figure data-reveal="img" style="--d: ${i / 10}s">${img(file, alt)}</figure>
              <div class="value-copy">
                <div class="value-head">
                  <span class="mark" aria-hidden="true"><i class="fa-solid ${icon}"></i></span>
                  <h3>${title}</h3>
                </div>
                <p>${text}</p>
              </div>
            </article>`,
              )
              .join("\n            ")}
          </div>
        </div>
      </section>

`;

/* ---------- 1. Home ---------- */
// The "8 services, 3 sectors, 1 point of contact" section on Home. Change to true to show it again.
const SHOW_HOME_NUMBERS = false;
const homeNumbers = `      <!-- Numbers -->
      <section class="experience" aria-label="CDB in numbers">
        <div class="experience-bg" aria-hidden="true"></div>
        <div class="wrap center">
          <dl class="stats">
            <div><dt>services under one roof</dt><dd><span data-count="8">8</span></dd></div>
            <div><dt>sectors: residential, commercial, industrial</dt><dd><span data-count="3">3</span></dd></div>
            <div><dt>point of contact</dt><dd><span data-count="1">1</span></dd></div>
          </dl>
        </div>
      </section>

`;

add("index.html", {
  route: "/",
  title: "Building Contractor in Dubai | CDB Contracting LLC",
  description:
    "Business Bay contractor for villas, commercial buildings, civil works, paving, epoxy floors and fit-out in Dubai.",
  css: "home.css",
  preload: "stock/hero-site.jpg",
  main: `
      <!-- Hero -->
      <section id="home" class="hero" aria-labelledby="hero-title">
        <div class="hero-bg" aria-hidden="true">
          ${img("stock/hero-site.jpg", "", 'fetchpriority="high"')}
          <!-- Plays over the photo. If the file is missing or can't play, the photo stays. -->
          <video class="hero-video" muted loop playsinline preload="metadata">
            <source src="/video/hero-site-small.mp4" type="video/mp4" media="(max-width: 700px)" />
            <source src="/video/hero-site.mp4" type="video/mp4" />
          </video>
        </div>
        <div class="hero-grain" aria-hidden="true"></div>
        <button class="video-toggle" type="button" data-playing="true" aria-label="Pause background video">
          <i class="fa-solid fa-pause" aria-hidden="true"></i><i class="fa-solid fa-play" aria-hidden="true"></i>
          <span>Pause video</span>
        </button>
        <div class="wrap">
          <div class="hero-main">
            <div>
              <p class="tag">Building contractor in Business Bay, Dubai</p>
              <h1 id="hero-title" class="hero-heading">
                <span class="line"><span>Built in Dubai.</span></span>
                <span class="line"><span>Agreed in writing.</span></span>
              </h1>
              <p class="copy">
                Villas, offices, warehouses, paving and fit-out. You see the full work list on paper before we start.
              </p>
              <div class="hero-actions">
                <a class="button" href="/contact">Talk to Our Team</a>
                <a class="button secondary" href="${WA}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i>WhatsApp us</a>
              </div>
            </div>
          </div>
          <nav class="hero-services" aria-label="Main services">
            ${["villa-construction", "civil-external-works", "renovation-fit-out", "turnkey-construction"]
              .map((x, i) => `<a href="/services/${x}">${service(x).name} <b>0${i + 1}</b></a>`)
              .join("\n            ")}
          </nav>
        </div>
      </section>

      <!-- Start from your problem -->
      <section id="problems" class="section" aria-labelledby="problems-title">
        <div class="wrap faq-layout">
          <div class="faq-side">
            <p class="tag" data-reveal>Start from your problem</p>
            <h2 id="problems-title" data-reveal>Which one sounds like you?</h2>
            <p class="copy" data-reveal>
              You do not need to know the name of the service. Pick the line that matches your problem, and we will take you to the right page.
            </p>
          </div>
          <ul class="problem-list">
            ${services
              .map((s) => `<li><a href="/services/${s.slug}"><q>${s.problem}</q><span>${s.name}</span></a></li>`)
              .join("\n            ")}
          </ul>
        </div>
      </section>

${SHOW_HOME_ABOUT ? homeAbout : ""}      <!-- Services -->
      <section id="services" class="section dark" aria-labelledby="services-title">
        <div class="wrap services-layout">
          <div class="services-side">
            <p class="tag" data-reveal>Services</p>
            <h2 id="services-title" data-reveal>Hire us for one job, or the whole build</h2>
            <p class="copy" data-reveal>
              Need only a driveway or a warehouse floor? We can do just that. Need the full building? We join the services into one plan, with one contact for you.
            </p>
            ${ctaPair("/services", "secondary", "See All Services")}
            <p class="contact-line"><a class="text-link" href="mailto:${EMAIL}">${EMAIL}</a></p>
          </div>
          <div class="service-list">
            ${services
              .map(
                (s, i) => `<article class="service-card" data-reveal>
              <figure>${img(s.image, "")}</figure>
              <div class="service-body">
                <span class="service-index">0${i + 1}</span>
                <h3><a href="/services/${s.slug}">${s.name}</a></h3>
                <p>${s.card}</p>
                <a class="text-link" href="/services/${s.slug}">See this service<span class="sr-only">: ${s.name}</span></a>
              </div>
            </article>`,
              )
              .join("\n            ")}
          </div>
        </div>
      </section>

${SHOW_HOME_NUMBERS ? homeNumbers : ""}      <!-- Projects -->
      <section id="projects" class="section portfolio" aria-labelledby="projects-title">
        <div class="wrap">
          <div class="portfolio-heading center">
            <p class="tag" data-reveal>Projects</p>
            <h2 id="projects-title" data-reveal>How we would handle your kind of job</h2>
            <p class="copy" data-reveal>
              These are sample projects, not finished CDB jobs. They show how we plan the work, what we do and what we
              watch out for.
            </p>
          </div>
          <div class="portfolio-carousel">
            <div class="project-grid" id="portfolio-gallery" tabindex="0" role="region" aria-label="Sample projects">
              ${projects
                .map(
                  (p) => `<figure class="project-card">
                <div class="pl-photo">${img(...cardPhoto(p))}<span class="pl-type">${p.sector}</span>${sampleLabel(p)}</div>
                <figcaption>
                  <h3><a href="/projects/${p.slug}">${p.name}</a></h3>
                  <p>${p.size}</p>
                </figcaption>
              </figure>`,
                )
                .join("\n              ")}
            </div>
          </div>
          <div class="portfolio-foot">
            <div class="portfolio-progress" aria-hidden="true"><span></span></div>
            <div class="portfolio-nav">
              <button class="portfolio-arrow portfolio-prev" type="button" aria-label="Previous projects" aria-controls="portfolio-gallery">&larr;</button>
              <button class="portfolio-arrow portfolio-next" type="button" aria-label="Next projects" aria-controls="portfolio-gallery">&rarr;</button>
            </div>
          </div>
          <div class="center"><a class="button portfolio-all" href="/projects">View all projects</a></div>
        </div>
      </section>

      <!-- How we work -->
      <section id="approach" class="section dark approach" aria-labelledby="approach-title">
        <div class="wrap">
          <div class="center">
            <p class="tag" data-reveal>How we work</p>
            <h2 id="approach-title" data-reveal>You give, you get</h2>
            <p class="copy" data-reveal>
              Four clear steps, from first message to handover.
            </p>
          </div>
          <ol class="steps">
            ${steps
              .map(
                ([title, give, get], i) => `<li data-reveal style="--d: ${(i * 0.12).toFixed(2)}s">
              <span class="step-no" aria-hidden="true">0${i + 1}</span>
              <h3>${title}</h3>
              <dl>
                <dt>You give us</dt>
                <dd>${give}</dd>
                <dt>You get</dt>
                <dd>${get}</dd>
              </dl>
            </li>`,
              )
              .join("\n            ")}
          </ol>
        </div>
      </section>

      <!-- Why CDB -->
      <section id="why" class="section" aria-labelledby="why-title">
        <div class="wrap why-layout">
          <div class="why-media" data-reveal>
            ${img("stock/dubai-crane-burj.webp", "Tower cranes on a Dubai site with the Burj Khalifa behind")}
            <div class="why-badge"><strong>1</strong><span>contact from first brief to handover</span></div>
          </div>
          <div>
            <p class="tag" data-reveal>Why CDB</p>
            <h2 id="why-title" data-reveal>Four things you can hold us to</h2>
            <p class="copy" data-reveal>
              Most building disputes start with something nobody wrote down. So we settle the details on paper first, and you can check our work against them.
            </p>
            <div class="features">
              ${why
                .map(
                  ([icon, title, text], i) => `<div class="feature" data-reveal style="--d: ${(i * 0.08).toFixed(2)}s">
                <i class="fa-solid ${icon}" aria-hidden="true"></i>
                <h3>${title}</h3>
                <p>${text}</p>
              </div>`,
                )
                .join("\n              ")}
            </div>
          </div>
        </div>
      </section>

      <!-- FAQ -->
      <section id="faq" class="section sand" aria-labelledby="faq-title">
        <div class="wrap faq-layout">
          <div class="faq-side">
            <p class="tag" data-reveal>FAQ</p>
            <h2 id="faq-title" data-reveal>Questions clients ask before they start</h2>
            <a class="button" href="/faq">See all questions</a>
          </div>
          <div>
            ${faq.slice(0, 5).map((x, i) => qa(x, i === 0)).join("\n            ")}
          </div>
        </div>
      </section>

      <!-- News and insights -->
      <section id="insights" class="section" aria-labelledby="insights-title">
        <div class="wrap">
          <div class="head-split">
            <div>
              <p class="tag" data-reveal>News and insights</p>
              <h2 id="insights-title" data-reveal>Read this before you sign anything</h2>
            </div>
            <div>
              <p class="copy" data-reveal>
              Short guides from the building side of the table. Each one takes about two minutes and saves you a harder
              talk later.
            </p>
              <a class="button blog-all" href="/insights">See all insights</a>
            </div>
          </div>
          ${insightCards("h3")}
        </div>
      </section>

      <!-- Contact -->
      <section id="contact" class="section dark" aria-labelledby="contact-title">
        <div class="wrap contact-layout">
          <div>
            <p class="tag" data-reveal>Contact</p>
            <h2 id="contact-title" data-reveal>Send us the messy version</h2>
            <p class="copy" data-reveal>
              Half-finished drawings, phone photos and a voice note on WhatsApp are all fine. We will ask for the rest.
            </p>
            ${contactList}
          </div>
          ${homeForm}
        </div>
      </section>`,
});

/* ---------- 2. About ---------- */
// Hidden at the client's request: the four steps, "Four things you can hold us to" and the map.
// Set to true and rebuild to show them on the About page again.
const SHOW_ABOUT_EXTRAS = false;
// The 8 / 3 / 1 numbers on About, hidden at the client's request. Home still shows them.
const SHOW_ABOUT_NUMBERS = false;
const aboutNumbers = `

      <section class="experience about-numbers" aria-label="CDB in numbers">
        <div class="experience-bg" aria-hidden="true"></div>
        <div class="wrap center">
          <dl class="stats">
            <div><dt>services under one roof</dt><dd><span data-count="8">8</span></dd></div>
            <div><dt>sectors: residential, commercial, industrial</dt><dd><span data-count="3">3</span></dd></div>
            <div><dt>point of contact</dt><dd><span data-count="1">1</span></dd></div>
          </dl>
        </div>
      </section>`;
const aboutExtras = `

      <section class="section sand" aria-labelledby="steps-title">
        <div class="wrap">
          <div class="center">
            <h2 id="steps-title" data-reveal>You give, you get</h2>
            <p class="copy" data-reveal>
              Four clear steps, from first message to handover.
            </p>
          </div>
          <ol class="steps">
            ${steps
              .map(
                ([title, give, get], i) => `<li>
              <span class="step-no" aria-hidden="true">0${i + 1}</span>
              <h3>${title}</h3>
              <dl>
                <dt>You give us</dt>
                <dd>${give}</dd>
                <dt>You get</dt>
                <dd>${get}</dd>
              </dl>
            </li>`,
              )
              .join("\n            ")}
          </ol>
        </div>
      </section>

      <section class="section dark" aria-labelledby="hold-title">
        <div class="wrap">
          <div class="head-split">
            <h2 id="hold-title" data-reveal>Four things you can hold us to</h2>
            <p class="copy" data-reveal>
              Most building disputes start with something nobody wrote down. So we settle the details on paper first, and
              you can check our work against them.
            </p>
          </div>
          <ul class="what-list hold-list">
            ${why
              .map(
                ([icon, title, text]) => `<li data-reveal>
              <i class="fa-solid ${icon}" aria-hidden="true"></i>
              <h3>${title}</h3>
              <p>${text}</p>
            </li>`,
              )
              .join("\n            ")}
          </ul>
        </div>
      </section>

${officeMap}`;

add("about.html", {
  route: "/about",
  title: "About CDB Contracting LLC | Business Bay, Dubai",
  description: "A construction company in Business Bay, Dubai. One contact from first brief to handover.",
  main: `
      <section class="nv-scene is-about" aria-labelledby="page-title">
        <div class="nv-stage">
          <div class="nv-photo">
            ${img("stock/dubai-skyline.webp", "Dubai towers under a clear blue sky", 'fetchpriority="high"')}
            <p class="nv-title">About CDB</p>
          </div>
          <div class="nv-text wrap">
            <div>
              <h1 id="page-title">We would rather argue on paper than on your site</h1>
            </div>
            <div>
              <p>
                CDB is short for Chennai Dhaka Building Contracting LLC. Our office is in Business Bay, Dubai. We build
                villas, condominiums, commercial spaces and industrial works across the city.
              </p>
              <a class="button" href="/files/cdb-company-profile.pdf" target="_blank" rel="noopener">Company profile (PDF)</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section" aria-label="About CDB">
        <div class="wrap">
          <div class="story">
            <p class="statement" data-reveal>
              A question on paper costs a few minutes. The same question on site, with a wall already built, costs a
              wall. So we ask a lot before we start: who buys the tiles, where the trucks park, what “finished” means to
              you.
            </p>
            <div class="story-text" data-reveal>
              <p>
                Some clients need one job done, like a paved driveway or a warehouse floor. Others want one team for the
                whole build. We take on both, and you deal with one contact either way.
              </p>
            </div>
          </div>
          <div class="story-photos">
            <figure data-reveal="img">${img("stock/dubai-crane-towers.webp", "Yellow tower crane between high-rise buildings")}</figure>
            <figure data-reveal="img" style="--d: 0.1s">${img("stock/plans-review.webp", "Team going over building drawings at a table")}</figure>
          </div>
        </div>
      </section>${SHOW_ABOUT_NUMBERS ? aboutNumbers : ""}

      <section class="section${SHOW_ABOUT_NUMBERS ? "" : " follows"}" aria-label="Vision, mission and values">
        <div class="wrap beliefs">
          <figure data-reveal="img">${img("stock/villa-courtyard.webp", "Symmetrical white villa behind a pool")}</figure>
          <div>
            ${values
              .map(([title, icon, , , text], i) => {
                const lines = text.split(/(?<=\.) /); // Our values holds three short promises
                return `<article class="belief" data-reveal>
              <h2><span class="mark" aria-hidden="true"><i class="fa-solid ${icon}"></i></span>${title}</h2>
              ${lines.length > 1 ? `<ul>${lines.map((t) => `<li>${t}</li>`).join("")}</ul>` : `<p>${text}</p>`}
            </article>`;
              })
              .join("\n            ")}
          </div>
        </div>
      </section>

      <section id="team" class="section dark team" aria-labelledby="team-title">
        <div class="wrap">
          <div class="center">
            <p class="tag" data-reveal>Our team</p>
            <h2 id="team-title" data-reveal>The people behind <span>CDB.</span></h2>
            <p class="copy" data-reveal>The people you will deal with, from first brief to handover.</p>
          </div>
        </div>
        <div class="team-strip" tabindex="0" role="region" aria-label="Team members">
          <ul>
            ${team
              .map(
                (p) => `<li${p.name ? "" : ' class="is-open"'}>
              <figure>${p.photo ? img(p.photo, p.name, 'loading="lazy" draggable="false"') : '<i class="fa-regular fa-user" aria-hidden="true"></i>'}</figure>
              <h3>${p.name || "To be announced"}</h3>
              <p>${p.role}</p>
            </li>`,
              )
              .join("\n            ")}
          </ul>
          <span class="team-drag" aria-hidden="true">Drag</span>
        </div>
      </section>${SHOW_ABOUT_EXTRAS ? aboutExtras : ""}`,
});

/* ---------- 3. Services ---------- */
// Black hero with eight photo panels: hidden at the client's request, true brings it back
const SHOW_SERVICES_HERO = false;
const servicesHero = `      <section class="sv-hero dark" aria-labelledby="page-title">
        <div class="wrap sv-head">
          <div>
            <h1 id="page-title">Eight services. Take one, or let us join them up.</h1>
          </div>
          <div>
            <p>Some jobs belong together. A driveway needs the right ground levels. A warehouse needs a floor that suits its racking. Tell us the full picture at the start, and we plan it in one order.</p>
            <a class="button" href="/contact">Talk to Our Team</a>
          </div>
        </div>
        <nav class="sv-panels" aria-label="Go to a service">
          ${services
            .map(
              (s, k) => `<a href="/services/${s.slug}">${img(s.image, "", 'fetchpriority="high"')}<span class="sv-side" aria-hidden="true">${s.name}</span><span class="sv-name"><small aria-hidden="true">0${k + 1}</small>${s.name}</span></a>`,
            )
            .join("\n          ")}
        </nav>
      </section>
`;
add("services.html", {
  route: "/services",
  title: "Construction Services in Dubai | CDB Contracting LLC",
  description: "Villas, commercial buildings, civil works, paving, flooring, steel, fit-out and turnkey projects in Dubai.",
  main: `
${SHOW_SERVICES_HERO ? servicesHero : ""}
      <section class="section${SHOW_SERVICES_HERO ? "" : " is-first"}" aria-label="Services">
        <div class="wrap">${SHOW_SERVICES_HERO ? "" : `
          <h1 id="page-title" class="sr-only">Construction services in Dubai: eight services, take one or let us join them up</h1>`}
          <div class="zz">
            ${services
              .map(
                (s, k) => `<article class="zz-row">
              <div class="zz-photo" data-reveal="img">${img(s.image, s.alt, k ? 'loading="lazy"' : 'fetchpriority="high"')}</div>
              <div class="zz-text" data-reveal>
                <span class="zz-number" aria-hidden="true">0${k + 1}</span>
                <h2><a href="/services/${s.slug}">${s.name}</a></h2>
                <p>${s.card}</p>
                <ul>${s.what.map(([title]) => `<li><i class="fa-solid fa-check" aria-hidden="true"></i>${title}</li>`).join("")}</ul>
                <span class="zz-more" aria-hidden="true">See this service <i class="fa-solid fa-arrow-right"></i></span>
              </div>
            </article>`,
              )
              .join("\n            ")}
          </div>
        </div>
      </section>`,
});

const settlePanel = (s) => `<div class="svc-settle">
            <div class="svc-settle-main">
              <h2 id="settle-title">Settle these before work starts</h2>
              <ul>
                ${s.settle.map((x) => `<li><i class="fa-solid fa-check" aria-hidden="true"></i><span>${x}</span></li>`).join("\n                ")}
              </ul>
            </div>
            <div class="svc-send">
              <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
              <p><strong>To start, send:</strong> ${s.send}</p>
              ${ctaPair(contactFor(s.slug))}
            </div>
          </div>`;

for (const [n, s] of services.entries()) {
  // the next three services, going back to the first after the last
  const others = [1, 2, 3].map((k) => services[(n + k) % services.length]);
  add(`services/${s.slug}.html`, {
    route: `/services/${s.slug}`,
    title: s.title,
    description: s.description,
    noBanner: true, // the closing banner is hidden here at the client's request
    main: `
      <section class="nv-scene is-about is-service${s.reverseHero ? " is-reverse" : ""}" aria-labelledby="page-title">
        <div class="nv-stage">
          <div class="nv-photo">
            ${s.cover ? `${img(...s.cover, 'class="nv-cover" loading="lazy" fetchpriority="high"')}
            ${img(s.image, s.alt, 'class="nv-own"')}` : img(s.image, s.alt, 'fetchpriority="high"')}
            <p class="nv-title">${s.name}</p>
          </div>
          <div class="nv-text wrap">
            <div>
              <h1 id="page-title">${s.heading}</h1>
            </div>
            <div>${s.slug === "turnkey-construction" /* its card repeats the heading */ ? "" : `
              <p>${s.card}</p>`}
              <div class="actions">
                <a class="button" href="${contactFor(s.slug)}">Talk to Our Team</a>
                <a class="button outline" href="${WA}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i>WhatsApp us</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section" aria-label="${esc(s.name)}">
        <div class="wrap svc-intro">
          <p class="statement">${s.intro[0]}</p>
          <p>${s.intro[1]}</p>
        </div>
      </section>

      <section class="section sand" aria-labelledby="what-title">
        <div class="wrap">
          <h2 id="what-title" data-reveal>What we do</h2>
          <ul class="svc-cards">
            ${s.what
              .map(
                ([title, text], k) => `<li data-reveal>
              <i class="fa-solid ${s.icons[k]}" aria-hidden="true"></i>
              <h3>${title}</h3>
              <p>${text}</p>
            </li>`,
              )
              .join("\n            ")}
          </ul>
        </div>
      </section>

      <section class="section" aria-labelledby="settle-title">
        <div class="wrap">
          ${settlePanel(s)}
        </div>
      </section>

      <section class="section sand" aria-labelledby="ask-title">
        <div class="wrap faq-layout">
          <h2 id="ask-title" class="faq-side" data-reveal>People also ask</h2>
          <div class="svc-faq">
            ${s.ask.map((x, k) => qa(x, k === 0)).join("\n            ")}
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="other-title">
        <div class="wrap">
          <div class="svc-other-head">
            <h2 id="other-title" data-reveal>Other services</h2>
            <a class="button" href="/services">See all services</a>
          </div>
          ${serviceTiles(others, "h3")}
        </div>
      </section>`,
  });
}

/* ---------- 4. Projects ---------- */
const projectFigure = (p, attrs) => `<figure>
                ${img(p.image, p.alt, attrs)}
              </figure>`;

const projectCard = (p, level) => `<article class="project-card" data-sector="${slugify(p.sector)}">
              <a class="project-photo" href="/projects/${p.slug}" tabindex="-1" aria-hidden="true">${projectFigure(p, 'loading="lazy"')}</a>
              ${sampleLabel(p)}
              <${level}>${p.name}</${level}>
              <p class="project-place">${p.sector} / ${p.size}</p>
              <p class="project-text">${p.card}</p>
              <a class="button secondary" href="/projects/${p.slug}">See the plan<span class="sr-only">: ${p.name}</span></a>
            </article>`;

add("projects.html", {
  route: "/projects",
  title: "Sample Construction Projects in Dubai | CDB Contracting",
  description:
    "Sample projects that show how CDB plans villas, paving, office fit-out, warehouse floors and steel sheds in Dubai.",
  main: `
      <section id="project-list" class="pl" aria-labelledby="page-title">
        <!-- The banner is hidden at the client's request; the heading stays for Google and screen readers -->
        <h1 id="page-title" class="sr-only">Sample projects: how we would handle your kind of job</h1>
        <div class="wrap pl-layout">
          <form class="pl-filters" aria-label="Filter projects">
            <div class="pl-field">
              <label for="pl-service">Service</label>
              <select id="pl-service" name="service">
                <option value="">All services</option>
                ${services
                  .filter((s) => projects.some((p) => p.services.includes(s.slug)))
                  .map((s) => `<option value="${s.slug}">${s.name}</option>`)
                  .join("\n                ")}
              </select>
            </div>
            <div class="pl-field">
              <label for="pl-size">Size</label>
              <select id="pl-size" name="size">
                <option value="">All sizes</option>
                <option value="0-199">Under 200 m²</option>
                <option value="200-499">200 to 499 m²</option>
                <option value="500-999999">500 m² and over</option>
              </select>
            </div>
            <div class="pl-field" role="group" aria-labelledby="pl-type">
              <p id="pl-type">Project type</p>
              <div class="pl-chips">
                <button type="button" data-filter="all" aria-pressed="true">All</button>
                ${sectors.map((x) => `<button type="button" data-filter="${slugify(x)}" aria-pressed="false">${x}</button>`).join("\n                ")}
              </div>
            </div>
            <button type="reset" class="pl-clear">Clear filters</button>
            <p class="sr-only project-count" role="status"></p>
          </form>
          <div class="pl-grid">
            ${projects
              .map(
                (p, k) => `<article class="pl-card" data-sector="${slugify(p.sector)}" data-services="${p.services.join(" ")}" data-size="${parseInt(p.size.replace(/,/g, ""), 10)}">
              <div class="pl-photo">${img(...cardPhoto(p), k < 2 ? 'fetchpriority="high"' : 'loading="lazy"')}<span class="pl-type">${p.sector}</span>${sampleLabel(p)}</div>
              <h2><a href="/projects/${p.slug}">${p.name}</a></h2>
              <p>${p.size}</p>
            </article>`,
              )
              .join("\n            ")}
            <p class="pl-none" hidden>No project matches these filters. Clear them, or <a class="text-link" href="/contact">tell us about your site</a>.</p>
          </div>
        </div>
      </section>`,
});

for (const [n, p] of projects.entries()) {
  // the next three projects, going back to the first after the last
  const others = [1, 2, 3].map((k) => projects[(n + k) % projects.length]);
  const main = service(p.services[0]);
  const questions = p.services.flatMap((x) => service(x).ask).slice(0, 4);
  add(`projects/${p.slug}.html`, {
    route: `/projects/${p.slug}`,
    title: `${p.name} | ${p.sample === false ? "Project" : "Sample Project"} | CDB Contracting`,
    description: `${p.sample === false ? "Project" : "Sample project"}, ${p.sector.toLowerCase()}, ${p.size}. ${p.card}`,
    noBanner: true, // the closing banner is hidden here at the client's request
    main: `
      <section class="nv-scene is-about is-project" aria-labelledby="page-title">
        <div class="nv-stage">
          <div class="nv-photo">
            ${img(p.cover[0], p.cover[1], 'fetchpriority="high"')}
            <p class="nv-title" aria-hidden="true">${p.name}</p>
          </div>
          <div class="nv-text wrap">
            <div>
              <h1 id="page-title">${p.name}</h1>
              <p class="nv-place">${p.sector} / ${p.size}</p>
            </div>
            <div>
              <p>${p.card}</p>
              ${ctaPair(contactFor(p.services[0]))}
            </div>
          </div>
        </div>
      </section>

      <section class="section nv-glance" aria-labelledby="glance-title">
        <div class="wrap">
          <p class="tag">The project</p>
          <h2 id="glance-title" class="nv-heading" data-reveal>At a glance</h2>
          <dl>
            <div><i class="fa-solid fa-building" aria-hidden="true"></i><dt>Project type</dt><dd>${p.sector}</dd></div>
            <div><i class="fa-solid fa-ruler-combined" aria-hidden="true"></i><dt>Size</dt><dd>${p.size}</dd></div>
            <div><i class="fa-solid fa-helmet-safety" aria-hidden="true"></i><dt>Main service</dt><dd>${main.name}</dd></div>
            <div><i class="fa-solid fa-circle-notch" aria-hidden="true"></i><dt>Status</dt><dd>${p.sample === false ? "Completed" : "Sample project"}</dd></div>
          </dl>
        </div>
      </section>

      <section class="section dark" aria-labelledby="steps-title">
        <div class="wrap nv-work">
          <div>
            <p class="tag">The plan</p>
            <h2 id="steps-title" data-reveal>What we would do</h2>
          </div>
          <div class="nv-strip" tabindex="0" role="region" aria-labelledby="steps-title">
            <ol>
              ${p.steps.map((x) => `<li><p>${x}</p></li>`).join("\n              ")}
            </ol>
            <span class="team-drag" aria-hidden="true">Drag</span>
          </div>
        </div>
        <div class="wrap nv-details">
          <div>
            <i class="fa-solid fa-user-check" aria-hidden="true"></i>
            <h3>What the client needs</h3>
            <p>${p.needs}</p>
          </div>
          <div>
            <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
            <h3>The difficult part</h3>
            <p>${p.hard}</p>
          </div>
          <div>
            <i class="fa-solid fa-screwdriver-wrench" aria-hidden="true"></i>
            <h3>Services used</h3>
            <ul>
              ${p.services.map((x) => `<li><a class="text-link" href="/services/${x}">${service(x).name}</a></li>`).join("\n              ")}
            </ul>
          </div>
        </div>
      </section>

      <section class="section nv-pictures" aria-labelledby="pictures-title">
        <div class="wrap">
          <p class="tag">Gallery</p>
          <h2 id="pictures-title" class="nv-heading" data-reveal>Pictures</h2>${p.sample === false ? "" : `
          <p class="nv-sub">These show the kind of work, not finished CDB jobs.</p>`}
        </div>
        <div class="nv-gallery">
          ${[[0], [1, 4], [2, 5], [3]]
            .map(
              (column) => `<div>
            ${column.map((k) => `<figure${p.gallery[k][0].endsWith(".svg") ? ' class="is-drawing"' : ""}>${img(...p.gallery[k])}</figure>`).join("\n            ")}
          </div>`,
            )
            .join("\n          ")}
        </div>
      </section>

      <section class="section follows" aria-labelledby="settle-title">
        <div class="wrap">
          ${settlePanel(main)}
        </div>
      </section>

      <section class="section sand" aria-labelledby="ask-title">
        <div class="wrap faq-layout">
          <h2 id="ask-title" class="faq-side" data-reveal>People also ask</h2>
          <div class="svc-faq">
            ${questions.map((x, k) => qa(x, k === 0)).join("\n            ")}
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="other-title">
        <div class="wrap">
          <div class="svc-other-head">
            <h2 id="other-title" data-reveal>Other projects</h2>
            <a class="button" href="/projects">See all projects</a>
          </div>
          <div class="project-grid">
            ${others.map((x) => projectCard(x, "h3")).join("\n            ")}
          </div>
        </div>
      </section>

${officeMap}`,
  });
}

/* ---------- 5. FAQ ---------- */
add("faq.html", {
  route: "/faq",
  title: "Questions About Building in Dubai | CDB Contracting",
  description: "Answers on quotes, permits, payment stages and price changes for Dubai projects.",
  schema: [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
  main: `
      <section class="section is-first" aria-labelledby="page-title">
        <div class="wrap faq-page">
          <h1 id="page-title">Frequently Asked Questions</h1>
          <div class="faq-list">
            ${faq.map((x, i) => qa(x, i === 0)).join("\n            ")}
          </div>
        </div>
      </section>`,
});

/* ---------- 6. Contact ---------- */


add("contact.html", {
  route: "/contact",
  title: "Contact CDB Contracting LLC | Business Bay, Dubai",
  description: `Send your site location and drawings. Call or WhatsApp ${PHONE}.`,
  noBanner: true,
  main: `
      <section class="section sand is-first contact-page" aria-labelledby="page-title">
        <div class="wrap contact-layout">
          <div class="contact-side">
            <h1 id="page-title">Talk to us directly</h1>
            <p class="contact-lead">Call, WhatsApp or email us, or visit our office in Business Bay, Dubai.</p>
            ${contactList}
            <h2>Follow us</h2>
            ${part("social.html")}
          </div>
          <div>
          ${contactForm}
          </div>
        </div>
      </section>

${officeMap}`,
});

/* ---------- 7. Privacy policy ---------- */
add("privacy-policy.html", {
  route: "/privacy-policy",
  title: "Privacy Policy | CDB Contracting LLC",
  description: "How CDB Contracting LLC uses and protects the details you send.",
  main: `
      <section class="plain-hero" aria-labelledby="page-title">
        <div class="wrap">
          <h1 id="page-title">Privacy policy</h1>
        </div>
      </section>
      <section class="section" aria-label="Privacy policy">
        <div class="wrap prose">
          <!-- Remove this line once CDB has approved the text. -->
          <p><span class="todo">Draft, pending CDB approval</span></p>
          ${privacy.map((t) => `<p>${t.replace(EMAIL, `<a href="mailto:${EMAIL}">${EMAIL}</a>`)}</p>`).join("\n          ")}
        </div>
      </section>`,
});

/* ---------- 8. News and insights ---------- */
add("insights.html", {
  route: "/insights",
  title: "Construction Guides for Dubai Owners | CDB Contracting",
  description: "Short guides on villa briefs, office fit-out and comparing construction quotes in Dubai.",
  main: `
      <section class="nv-scene is-about" aria-labelledby="page-title">
        <div class="nv-stage">
          <div class="nv-photo">
            ${img("stock/plans-drawing.webp", "Person drawing building plans with a ruler", 'fetchpriority="high"')}
            <p class="nv-title">Insights</p>
          </div>
          <div class="nv-text wrap">
            <div>
              <h1 id="page-title">Read this before you sign anything</h1>
            </div>
            <div>
              <p>Short guides for owners, tenants and business managers who are planning work in Dubai.</p>
              <a class="button" href="#guides">See the guides</a>
            </div>
          </div>
        </div>
      </section>

      <section id="guides" class="section" aria-label="Guides">
        <div class="wrap">
          <div class="project-grid">
            ${insights
              .map(
                (g) => `<article class="project-card guide-card">
              <a class="project-photo" href="/insights/${g.slug}" tabindex="-1" aria-hidden="true"><figure>${img(g.image, "")}</figure></a>
              <span class="sample-label">${g.tag}</span>
              <h2><a href="/insights/${g.slug}" tabindex="-1">${g.title}</a></h2>
              <p class="project-text">${g.card}</p>
              <a class="button secondary" href="/insights/${g.slug}">Read the guide<span class="sr-only">: ${g.title}</span></a>
            </article>`,
              )
              .join("\n            ")}
          </div>
        </div>
      </section>`,
});

for (const g of insights) {
  add(`insights/${g.slug}.html`, {
    route: `/insights/${g.slug}`,
    type: "article",
    title: g.seo,
    description: g.card,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: g.title,
        description: g.card,
        image: `${SITE}/images/${g.image}`,
        mainEntityOfPage: `${SITE}/insights/${g.slug}`,
        author: { "@id": SITE + "/#company" },
        publisher: { "@id": SITE + "/#company" },
      },
    ],
    main: `
      <article>
        <header class="ar-hero">
          <div class="ar-hero-text">
            <h1>${g.title}</h1>
            ${img(g.small, "", 'class="ar-small"')}
            <p>${g.card}</p>
          </div>
          ${g.tall ? img(...g.tall, 'class="ar-tall" fetchpriority="high"') : img(g.image, g.alt, 'class="ar-tall" fetchpriority="high"')}
        </header>
        <div class="wrap ar-layout">
          <div class="ar-side">
            <div class="ar-photo">
              ${img(g.side, "", 'loading="lazy"')}
              <!-- Follows the reader through the list; the script fills it in -->
              <div class="ar-now" aria-hidden="true" hidden>
                <p><b></b><span></span></p>
                <i></i>
              </div>
            </div>
          </div>
          <div class="ar-text">
            <p class="ar-intro">${g.intro}</p>
            <h2>${g.heading}</h2>
            <ol class="ar-points">
              ${g.points.map(([lead, text]) => `<li><h3>${lead.replace(/\.$/, "")}</h3><p>${text}</p></li>`).join("\n              ")}
            </ol>
            <div class="ar-end">
              <p>${g.closing}</p>
              ${ctaPair("/contact")}
            </div>
          </div>
        </div>
      </article>

      <section class="section sand" aria-labelledby="more-title">
        <div class="wrap">
          <h2 id="more-title" class="more-title">More guides</h2>
          <div class="project-grid ar-more">
            ${insights
              .filter((x) => x !== g)
              .map(
                (x) => `<article class="project-card guide-card">
              <a class="project-photo" href="/insights/${x.slug}" tabindex="-1" aria-hidden="true"><figure>${img(x.image, "", 'loading="lazy"')}</figure></a>
              <span class="sample-label">${x.tag}</span>
              <h3><a href="/insights/${x.slug}" tabindex="-1">${x.title}</a></h3>
              <p class="project-text">${x.card}</p>
              <a class="button secondary" href="/insights/${x.slug}">Read the guide<span class="sr-only">: ${x.title}</span></a>
            </article>`,
              )
              .join("\n            ")}
          </div>
        </div>
      </section>`,
  });
}

/* ---------- Write everything ---------- */
// Paths are written from the site root above, then made relative to each page, so the
// CSS, pictures and script also load when a page is opened straight from the folder.
const relative = (html, route) => {
  const up = "../".repeat(route.split("/").length - 2);
  return html.replace(/ (href|src|action)="\/([^"]*)"/g, (_, attr, rest) => ` ${attr}="${up + rest || "./"}"`);
};
for (const p of pages) {
  const out = path.join(ROOT, p.file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, relative(page(p), p.route));
}
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}${p.route}</loc><lastmod>${UPDATED}</lastmod></url>`).join("\n")}
</urlset>
`,
);
console.log(`Wrote ${pages.length} pages and sitemap.xml`);
