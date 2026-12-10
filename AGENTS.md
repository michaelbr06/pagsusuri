# AGENTS.md — Pagsusuri (Examination of Conscience)

This file defines non-negotiable architectural, privacy, content, styling, and verification rules for AI coding agents working in this repository.

---

## 1. Project Overview & Core Philosophy

**Pagsusuri** (`pagsusuri.com`) is a static, serverless, offline-capable **Examination of Conscience** web application built to help Catholics (especially Catholic Filipinos, in English, Tagalog, and Bisaya) prepare for the Sacrament of Reconciliation (Confession).

- **Sacred & Private by Design:** An examination of conscience contains deeply personal moral reflections. User privacy is a moral and technical invariant, not a feature flag. Nothing the user selects or views may ever be stored, logged, or transmitted.
- **Zero-Build Static Hosting:** The site is served directly as static files from **GitHub Pages** (currently bound to `pagsusuri.com` via `CNAME`, and must also remain compatible with GitHub Pages subpath deployments such as `/pagsusuri/`).
- **Readability Over Brevity:** Prefer clear, explicit, human-readable HTML, CSS, and JavaScript over clever abstractions or premature optimization.
- **Close-Ended Checklist + First-Person Summary Model:** Every examination item pairs a close-ended yes/no `question` (e.g., `"Did I neglect my daily prayers...?"`) with an affirmative first-person `text` statement (e.g., `"I neglected my daily prayers..."`). Ticking the box means `"Yes, I am guilty of this sin."` Submitting compiles only the active examination's checked items as first-person statements into a private summary list and optional Confession Guide.

---

## 2. Repository Structure & File Conventions

### Current Repository Map

```text
.
├── AGENTS.md                        # Agent architecture, privacy, and workflow rules (this file)
├── README.md                        # Brief project overview
├── CNAME                            # GitHub Pages custom domain (pagsusuri.com)
├── index.html                       # Main SPA shell (header, exam tabs, checklist, summary, guide, footer)
├── about.html                       # Static informational page explaining purpose, privacy, and offline use
├── styles.css                       # Single plain CSS stylesheet shared by index.html and about.html
├── menu.js                          # Shared accessible hamburger menu toggle (used by index.html and about.html)
├── script.js                        # Native ES module registering the Stimulus "confession" controller
├── translations.js                  # UI strings, Confession Guide templates, tab registry, language transformer
├── manifest.json                    # PWA web app manifest (relative start_url: ".")
├── sw.js                            # Service Worker (network-first with offline cache fallback)
└── data/
    ├── ten-commandments.js          # 10 Commandments examination (8 sections incl. 6&9, 7&10; 73 items, IDs: TC1_1..TC8_8)
    ├── seven-capital-sins.js        # 7 Capital Sins examination (7 categories, 41 items, IDs: CS1_1..CS7_6)
    └── two-general-commandments.js  # 2 General Commandments examination (2 categories, 99 items, IDs: G1..G18, N1..N81)
```

### Conventions for New Directories & Files

- **Pages (`/*.html`):** Keep top-level pages at the repository root (`index.html`, `about.html`). Use semantic landmarks (`<header>`, `<main>`, `<nav>`, `<footer>`).
- **Static Content (`data/`):** Store all examination categories, prompts, prayers, and reflections under `data/` using kebab-case filenames (e.g., `data/ten-commandments.js`, or `data/*.json` / `data/*.md` if migrated to pure data formats). Never hardcode large prompt lists inline in `index.html` or `script.js`.
- **HTML Partials (`partials/` — convention when adopting HTML-over-the-wire):** If introducing hypermedia partial swaps, place static HTML fragments in `partials/` using kebab-case names (e.g., `partials/confession-guide-en.html`, `partials/exam-ten-commandments.html`). Partials must be standalone HTML fragments (no `<!doctype>`, `<html>`, `<head>`, or `<body>`).
- **Vendored Scripts (`vendor/` — convention for third-party libraries):** If any lightweight client library (e.g., Stimulus, htmx) is used, prefer vendoring a pinned minified file under `vendor/` rather than loading from external CDNs, and include it in `sw.js` `ASSETS`.
- **Service Worker Cache (`sw.js`):** Whenever you add, rename, or remove any static page, stylesheet, script, data file, or partial, update the `ASSETS` array in `sw.js` using relative `./` paths so offline PWA functionality does not break.

---

## 3. Tech Stack & No-Build Rules

### Strict Boundaries

- **Do:** Write plain HTML5, plain CSS3, and minimal standard ES2020+ JavaScript (`<script type="module">`) that runs directly in modern browsers with zero compilation.
- **Do:** Keep all asset, link, import, manifest, and Service Worker paths **relative** (`./styles.css`, `./script.js`, `./data/ten-commandments.js`, `./sw.js`, `about.html`, `start_url: "."`). Never use root-relative paths starting with `/` (e.g., `/styles.css`, `/data/...`) so the app works identically on custom domains (`https://pagsusuri.com/`) and GitHub Pages subpaths (`https://<user>.github.io/<repo>/`).
- **Do Not:** Introduce bundlers, transpilers, task runners, or frameworks (no Vite, Webpack, Parcel, Rollup, TypeScript, Babel, React, Vue, Svelte, Next.js, Astro, or `package.json` runtime dependencies).
- **Do Not:** Introduce Tailwind CSS, Sass/SCSS, Less, PostCSS, or CSS-in-JS.
- **Do Not:** Introduce any backend server, serverless function, database, authentication system, or external REST/GraphQL API.

### Current Interactivity & HTML-over-the-Wire Rules

- **Current implementation:** `index.html` loads `@hotwired/stimulus` (currently v3.2.2 via `unpkg.com`) and `script.js` mounts a single `confession` controller that manages in-memory view toggles (`checklistView`, `summaryView`, `confessionGuideView`) and renders tab/checklist HTML from `translations.js`.
- **HTML-over-the-Wire (Hypermedia / Partial Swaps) Rules:** If refactoring toward or adding hypermedia partial swaps (via `fetch` + fragment swap, htmx, Turbo, or Alpine-ajax):
  - **Do:** Use **static `GET` requests only** against pre-authored `.html` files in `./partials/` (e.g., `fetch("./partials/about-prayers.html")` or `hx-get="./partials/..."` with `hx-swap="innerHTML"`).
  - **Do:** Target explicit container IDs/regions (e.g., `#exam-panel`) and update ARIA state (`aria-selected`, `aria-busy`, `aria-live`) and focus cleanly after every swap.
  - **Do:** Cache every partial in `sw.js` `ASSETS` so swaps work offline.
  - **Do Not:** Use `POST`, `PUT`, `PATCH`, or `DELETE` requests, server-side template rendering, or dynamic server endpoints — GitHub Pages only serves static `GET` assets.
  - **Do Not:** Send user-selected sin IDs or text in `GET` query parameters when fetching partials (that leaks private selections into browser history and server/CDN access logs).

---

## 4. Privacy & Ephemeral State Guardrails (Critical)

This section is **non-negotiable**. Violating any rule here compromises the privacy of a penitent's confession.

### Banned Storage, State Leakage & Network APIs

- **Do Not** use `localStorage`, `sessionStorage`, `IndexedDB`, WebSQL, or `document.cookie` for any user selections, notes, preferences, or session state.
- **Do Not** encode checked items, sin counts, or reflections into the URL (`window.location.search`, `window.location.hash`, `history.pushState` / `replaceState`).
- **Do Not** add analytics, telemetry, error-tracking SDKs, A/B testing scripts, social widgets, or third-party tracking pixels (no Google Analytics, Plausible, Sentry, Meta Pixel, etc.).
- **Do Not** transmit user inputs or selections over `fetch`, `XMLHttpRequest`, `navigator.sendBeacon`, WebSockets, or `mailto:` pre-filled sin bodies.
- **Do Not** store user selections inside the Service Worker `Cache` API (`sw.js` must only cache static application assets for `GET` requests).
- **Do Not** log checked items or personal reflection text to `console.log` / `console.debug`.

### Ephemeral Memory-Only State Lifecycle

- **Do:** Keep all user state strictly in JavaScript memory inside the controller instance (currently `this.selectionsByTab = {}` in `script.js`, keyed by examination tab ID).
- **Do:** Ensure refreshing the page, closing the tab/window, or clicking **Reset** (`window.location.reload()`) wipes all selections completely and returns to the default view (`DEFAULT_EXAM_ID = "tenCommandments"`).
- **Do:** Clear sensitive in-memory references (`this.selectionsByTab = {}`) and reset checkbox DOM state on `pagehide` / `beforeunload` (and avoid relying on browser BFCache form restoration) so navigating back or reopening a cached page never resurfaces previously checked sins.
- **Do:** Keep `sw.js` unregistered on `localhost` / `127.0.0.1` (as currently configured in `index.html`) so local development never serves stale files.
- **Do:** Treat clipboard operations (`copyList`, `copyGuide`) as explicit user-initiated actions only, and never copy automatically without a button click.
- **Third-Party CDN Caution:** Avoid adding new external CDN links (which expose visitor metadata to third-party servers). Where an external script already exists (currently Stimulus on `unpkg.com`), prefer either vendoring it locally in `./vendor/` or migrating to zero-dependency vanilla JS, and if kept on a CDN temporarily, add Subresource Integrity (`integrity` + `crossorigin="anonymous"`).

---

## 5. Content Schema & Editing Guidelines

### Current Static Content Flow

1. Examination datasets live in `data/*.js` and export a named array of category objects:
   - `data/ten-commandments.js` -> `tenCommandmentsCategories`
   - `data/seven-capital-sins.js` -> `sevenCapitalSinsCategories`
   - `data/two-general-commandments.js` -> `twoGeneralCommandmentsCategories`
2. `translations.js` imports those arrays, pairs them with `uiData` (UI chrome + `confessionGuide` templates containing the `{{SINS_LIST}}` placeholder) and `examinationsData` (ordered tab definitions), exports `DEFAULT_EXAM_ID` (`"tenCommandments"`), and transforms them into `translations = { en, tg, bs }`.
3. `script.js` reads `translations[this.langValue]` and renders only the active examination's categories and items.

### Exact Schema

Every examination dataset in `data/*.js` must conform to:

```js
export const exampleCategories = [
  {
    id: "unique-category-slug",        // Unique within the examination
    header: {
      en: "Category Heading",          // Required (also serves as fallback)
      tg: "Pamagat sa Tagalog",        // Required
      bs: "Ulohan sa Bisaya",          // Required
    },
    items: [
      {
        id: "PREFIX1_1",               // Globally unique across ALL examinations
        section: {                     // Optional subsection label (e.g. "(For children)")
          en: "(For all)",
          tg: "(Para sa lahat)",
          bs: "(Alang sa tanan)",
        },
        question: {
          en: "Did I ...?",            // Required close-ended yes/no question ("Yes" = guilty)
          tg: "... ba ...?",           // Required
          bs: "... ba ...?",           // Required
        },
        text: {
          en: "I ...",                 // Required affirmative first-person statement for summary/guide
          tg: "...",                   // Required
          bs: "...",                   // Required
        },
      },
    ],
  },
];
```

`translations.js` exposes each language as:

```js
{
  ui: {
    title, prepareBtn, confessionGuideBtn, copyListBtn, copyListCopied,
    editListBtn, copyGuideBtn, backBtn, selectAtLeastOne, resetBtn,
    summaryTitle, confessionGuideTitle, confessionGuide, confessionGuideCopied
  },
  examinations: [
    {
      id: "tenCommandments" | "sevenCapitalSins" | "twoGeneralCommandments",
      label: string,
      categories: [{ id: string, header: string, items: [{ id: string, question: string, text: string }] }]
    }
  ]
}
```

*(If migrating content from `data/*.js` to static `data/*.json`, `data/*.yaml`, or `data/*.md` files in the future: preserve this exact logical schema, load via relative `fetch("./data/...")` `GET` calls, cache every file in `sw.js` `ASSETS`, and validate syntax before committing.)*

### Content Authoring & Safety Rules

- **Do:** Keep every `item.id` **globally unique** across all examinations using clear prefixes (`TC<cmd>_<n>` for 10 Commandments, `CS<sin>_<n>` for 7 Capital Sins, `G<n>` / `N<n>` for 2 General Commandments).
- **Do:** Provide complete `en`, `tg`, and `bs` translations for every new UI label, tab label, category header, and sin item. Never leave empty strings.
- **Do:** Preserve the `{{SINS_LIST}}` placeholder in every language's `uiData.confessionGuide`.
- **Do:** Write every `question` as a clear, concise **close-ended yes/no question** ending in `?` where answering **"Yes"** unambiguously means the penitent committed the sin (never phrase a question so "Yes" means innocent).
- **Do:** Write every `text` as a matching **affirmative first-person statement** (`"I ..."`), suitable for reading directly in the confessional.
- **Do:** Follow standard **Catholic catechetical numbering** for the 10 Commandments (1st: no other gods/idolatry; 9th: coveting neighbor's wife; 10th: coveting neighbor's goods) and the traditional 7 Capital Sins (Pride, Greed, Lust, Anger, Gluttony, Envy, Sloth).
- **Do:** Keep the tone pastoral, sober, honest, and non-sensational — avoid scrupulous, shaming, or legalistic phrasing.
- **Do:** Escape or avoid untrusted HTML characters (`<`, `>`) inside item text, since `script.js` currently interpolates `item.text` into HTML strings.
- **Do Not:** Silently delete or renumber existing `item.id` values without checking all references across `translations.js` and `script.js`.

---

## 6. Plain CSS & Accessibility Standards

### CSS Architecture (`styles.css`)

- **Custom Properties (`:root`):** Use and extend the existing CSS variables instead of hardcoding colors:
  - `--primary: #2c3e50` (primary text, borders, toast background)
  - `--accent: #7f00ff` (primary actions, active tab, checkbox checkmark)
  - `--bg: #f4f7f6` (calm page background)
- **Do:** Use semantic, component-scoped class names (`.exam-tabs`, `.tab-btn`, `.tab-count`, `.category-section`, `.sin-item`, `.summary-actions`, `.guide-text`, `.toast`).
- **Do:** Keep cascade and specificity low and predictable. Avoid adding new `!important` declarations (only `.hidden` and legacy checkbox sizing currently use it).
- **Do:** Watch out for the existing global `button { flex: 1; padding: 14px; ... }` rule in `styles.css`. Any specialized button (like `.menu-toggle` or `.tab-btn`) must explicitly style its own padding, background, and layout — or refactor the global `button` rule into explicit button classes when touching button styles.
- **Do:** Define styles for every class referenced in HTML (e.g., if `.btn-secondary` is used on `copyListBtn`, ensure it has an explicit style rule in `styles.css`).
- **Do:** Preserve calm, mobile-first typography (`max-width: 720px` centered container, generous line height `1.6`, comfortable `44px+` touch targets, readable `24px` custom checkboxes, and compact responsive rules at `@media (max-width: 720px)` and `@media (max-width: 480px)`).
- **Do:** Maintain WCAG AA color contrast (`>= 4.5:1` for body text, `>= 3:1` for UI controls) and respect `@media (prefers-reduced-motion: reduce)` for transitions and toast animations.
- **Do:** Consider discreet/quiet reading environments (church pews, confessional lines): avoid bright flashing effects, loud animations, or intrusive banners, and add `@media print` rules if print support is requested (hiding `.footer-controls`, `header`, and `.exam-tabs`).

### Semantic HTML & Accessibility

- **Do:** Maintain the WAI-ARIA tabs pattern for examination switching:
  - `<nav role="tablist" aria-label="...">`
  - `<button type="button" role="tab" id="tab-..." aria-selected="true|false" aria-controls="exam-panel">`
  - `<div role="tabpanel" id="exam-panel" aria-labelledby="tab-...">`
- **Do:** Keep every checkbox wrapped in a `<label class="sin-item">` so tapping anywhere on the prompt text toggles the checkbox.
- **Do:** Preserve visible keyboard focus styles (`:focus-visible`) on all interactive controls (`button`, `a`, `select`, `input[type="checkbox"]`).
- **Do:** When updating dynamic regions (tab swaps, view transitions, toast notifications, or future HTML partial swaps), announce status updates appropriately (`role="status"` / `aria-live="polite"` on toasts) and manage focus cleanly.
- **Do:** Keep `<html lang="...">` synchronized with the active language (`en`, `tl`/`tg`, `ceb`/`bs`) when switching languages, and pair dropdown menus (`.menu-toggle`) with `aria-expanded` and `Escape`-key dismissal when modifying header controls.

---

## 7. Verification & Local Testing Workflow

Because this repository has **no build step**, agents must verify every change directly against static serving and automated checks.

### 1. Local Static Server & Subpath Testing

- **Preferred interactive preview:** VS Code **Go Live** extension.
- **CLI static server (root):**
  ```sh
  python3 -m http.server 8080
  ```
  Open `http://localhost:8080/` and verify `index.html`, `about.html`, tabs, language switching, summary list, and confession guide.
- **Subpath deployment check:** Serve from the parent directory (`python3 -m http.server 8080 --directory ..`) and open `http://localhost:8080/pagsusuri/` to confirm zero broken relative paths (404s in DevTools Network tab).

### 2. Syntax & Content Integrity Checks

Run these checks from the repository root after any JS or content change:

```sh
# Syntax-check all JavaScript files
node --check script.js && node --check sw.js && node --check translations.js \
  && node --check data/ten-commandments.js \
  && node --check data/seven-capital-sins.js \
  && node --check data/two-general-commandments.js
```

```sh
# Validate translations, unique IDs, non-empty strings, Stimulus targets, and zero storage APIs
node --input-type=module -e '
import fs from "node:fs";
import { DEFAULT_EXAM_ID, translations } from "./translations.js";

for (const lang of ["en", "tg", "bs"]) {
  const data = translations[lang];
  if (!data) throw new Error(`Missing language: ${lang}`);
  for (const [k, v] of Object.entries(data.ui)) {
    if (!v || typeof v !== "string") throw new Error(`Empty ui.${k} (${lang})`);
  }
  if (!data.ui.confessionGuide.includes("{{SINS_LIST}}")) {
    throw new Error(`Missing {{SINS_LIST}} in ${lang} confessionGuide`);
  }
  const seen = new Set();
  for (const exam of data.examinations) {
    if (!exam.label || !exam.categories.length) throw new Error(`Invalid exam ${exam.id}`);
    for (const cat of exam.categories) {
      if (!cat.header || !cat.items.length) throw new Error(`Invalid category ${cat.id}`);
      for (const item of cat.items) {
        if (!item.id || !item.question || !item.text) throw new Error(`Invalid item in ${cat.id} (${lang})`);
        if (!item.question.trim().endsWith("?")) throw new Error(`Question must end with ?: ${item.id} (${lang})`);
        if (seen.has(item.id)) throw new Error(`Duplicate item ID: ${item.id}`);
        seen.add(item.id);
      }
    }
  }
}

const scriptSrc = fs.readFileSync("./script.js", "utf8");
const htmlSrc = fs.readFileSync("./index.html", "utf8");
const swSrc = fs.readFileSync("./sw.js", "utf8");

if (/localStorage|sessionStorage|indexedDB|document\.cookie/.test(scriptSrc)) {
  throw new Error("Forbidden browser storage API found in script.js");
}

const targetsMatch = scriptSrc.match(/static targets = \[([\s\S]*?)\];/);
for (const [, target] of targetsMatch[1].matchAll(/"([^"]+)"/g)) {
  if (!htmlSrc.includes(`data-confession-target="${target}"`)) {
    throw new Error(`Missing data-confession-target="${target}" in index.html`);
  }
}

for (const file of fs.readdirSync("./data").filter((f) => f.endsWith(".js"))) {
  if (!swSrc.includes(`./data/${file}`)) {
    throw new Error(`data/${file} is missing from sw.js ASSETS`);
  }
}

console.log("All static integrity checks passed. Default exam:", DEFAULT_EXAM_ID);
'
```

### 3. Privacy & Browser Verification Checklist

Before finalizing changes, verify in browser DevTools (or automated checks):

1. **Zero Persistence:** Check Application/Storage tab — `Local Storage`, `Session Storage`, `IndexedDB`, and `Cookies` must all be completely empty before and after checking sins, switching tabs, and viewing the summary.
2. **Refresh Wipe:** Check items across multiple tabs, reload the browser, and confirm all checkboxes reset to unchecked and the active tab resets to `10 Commandments`.
3. **Zero Outbound User Data:** Inspect DevTools Network tab while checking items, switching tabs, submitting, and opening the Confession Guide — zero network requests should fire for user interactions (and no user selections appear in any request URL).
4. **Offline Readiness:** Verify every static file in the app is listed in `sw.js` `ASSETS` with relative `./` paths.
5. **Responsive & Keyboard Usability:** Test at mobile width (`360px`–`390px`) and desktop width (`>= 768px`), tab through controls via keyboard, and confirm no horizontal overflow or clipped tab labels.
