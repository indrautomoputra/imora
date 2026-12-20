# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Static single-page portfolio site (imora.site) for Indra Utomo Putra. Plain HTML + vanilla JS + Tailwind CSS v3, no bundler, no framework, no tests or linter. Deployed as static files via GitHub Pages (`CNAME`, `.nojekyll`).

## Commands

```bash
npm install
npm run build    # compile src/input.css -> css/tailwind.css (minified)
npm run watch    # same, rebuild on change
npm start        # npx serve .  (or just open index.html directly)
```

`css/tailwind.css` is committed build output — rerun `npm run build` after adding new Tailwind classes or editing `src/input.css`, otherwise the classes won't exist on the live site.

## Architecture

Scripts load as plain globals in this order (`index.html` bottom): Motion (self-hosted UMD, `vendor/motion/motion.js`, motion@12.43.0, global `Motion`) → `data/portfolio-data.js` → `data/i18n.js` → `js/scene.js` → `js/script.js`. A tiny inline script in `<head>` sets the `.js` class before first paint. All `localStorage` access is wrapped in try/catch (it throws when site storage is blocked).

- `data/portfolio-data.js` — Indonesian content for the JS-rendered sections: `profile` (stats, About quick facts, skills grouped by category), `certs`, `products`. Static text (hero, story chapters, about, contact) lives directly in `index.html`.
- `data/i18n.js` — `en` object with English translations, plus the global `currentLang` (from `localStorage`, default `"id"`).
- `js/script.js` — `render*()` functions build the dynamic sections from the data via template strings; `applyLang()` re-renders everything on language switch; `initMotion()` runs the entrance animations.
- `js/scene.js` — the WebGL background and everything driven by scroll position (`initScene()`).

### i18n model

- Indonesian is the default and lives in the HTML / data files. English is an overlay: `tr("dot.path")` looks up `en` and returns `null` in ID mode, callers fall back to the Indonesian value.
- Static HTML text uses `data-i18n="key.path"`; the original Indonesian text is cached in `data-i18n-id` on first switch.
- Product type labels translate via `en.types[type]`.
- Products are translated **by array index** (`en.products[i]` ↔ `products[i]`), and skill group names by their Indonesian key (`en.skillGroups["GIS & Pemetaan"]`). Reordering/adding items in `portfolio-data.js` requires the matching change in `i18n.js`.
- Product previews are static files in `assets/previews/` (800px wide WebP screenshots of the top of the page, named by `img`), not live embeds: retake them when a product changes.
- `en.certs` replaces the whole `certs` list in EN mode.

### Look

Dark only (no theme toggle): a fixed 3D scene with aurora behind glass panels. All styling is semantic CSS in `src/input.css` (Tailwind is used for its reset and build; only the `hidden` utility appears in markup). Colors are the CSS variables in `:root`. Fonts are Unbounded (`--display`, headings and numbers) and Figtree (body). Readability rules: body text sits on `.glass` / `.tile` / `.card` or over a dimmed stage, and stays around 65ch wide. `.glass` blurs the moving canvas, which is expensive: use it for a few elements only and `.tile` for anything that repeats.

### 3D scene (`js/scene.js`)

One raw WebGL point cloud, no 3D library. Each `.stage` element in `index.html` shows one shape, and the points morph into the next one near the end of the stage. **Stage order is the index** into the `SHAPE` (which shader `shape(k)` branch), `A` / `B` (colors), `TILT` and `DIM` arrays, so adding, removing or reordering a `.stage` requires the matching change in all of them. The story chapters follow the assignment history on page 3 of `cv/cv.html`.

- `.chapter` is a 180vh story chapter whose `.pin` stays stuck while its panel fades in and out.
- `#portofolio` gets its height from `products.length`; scroll position turns the `.card` carousel. Focusing a link in a card scrolls that card to the front.
- `.pin` needs `position: sticky`: no ancestor may get `overflow: hidden` (body uses `overflow-x: clip`).
- The pause button sets `motionPaused` (declared in `js/script.js`), which freezes time-based motion but not scroll.
- Without WebGL the CSS gradient on `#scene` shows and the page still works.

### Entrance animation (Motion)

`initMotion()` in `js/script.js`, driven by markup attributes:
- `data-reveal` springs an element in when it scrolls into view.
- `data-stagger` on a container animates its children in sequence, then adds `.is-in` so children re-rendered later (language switch) show at once.
- `data-count` is the target number; `countUp()` animates the first number inside the element's own text.
- `#hero-name` is split into letters.

Motion writes inline `transform` / `opacity`, so don't put CSS hover transforms on those elements. They start at `opacity: 0` only under `.js` and `prefers-reduced-motion: no-preference`; with reduced motion `initMotion()` returns early, pinning is off, the carousel is a plain grid and the scene is a still per stage. Keep the CSS and JS in sync when adding hidden-until-animated elements.

### Downloadable CV

`cv/cv.html` is the source of `assets/CV-Indra-Utomo-Putra-Syarif.pdf` (three fixed A4 pages, plain CSS, no Tailwind). The site deliberately has no link to it: `cv/index.html` serves `imora.site/cv`, which starts the download. The CV look follows the owner's RC Style Guide (github.com/indrautomoputra/rc-style-guide), not the site. It is not generated by the build: after editing it, re-export the PDF and check that nothing is clipped (each page has `overflow: hidden`):

```powershell
& "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" --headless=new --no-first-run --user-data-dir="$env:TEMP\edge-cv-$(Get-Random)" --no-pdf-header-footer --virtual-time-budget=10000 --print-to-pdf="assets\CV-Indra-Utomo-Putra-Syarif.pdf" "file:///G:/Project%20Coding/imora/cv/cv.html"
```

The CV's contact details and wording come from the owner's own CV and intentionally differ from the site in places; don't "sync" them without asking.

### Tailwind content gotcha

`tailwind.config.js` only scans `./*.html` and `./js/**/*.js` — **not `data/`**. Utility classes that only appear in data files won't be generated. Plain CSS in `src/input.css` is always kept. A new product `type` needs a translation in `en.types`. Skill icons in data are bare Font Awesome names (`fa-map`, gets `fas`) unless they carry their own prefix (`fab fa-react`).
