# Knowledge — what this project knows

Read this before changing anything visual or content-related. This file is the
shared memory for humans and agents.

## The owner
Pratik Gupta, photographer. Library lives at `~/Pictures/photos` and was
copied into `src/photos/` on 2026-10-22 (56 photos, 102MB). He organizes in
folders himself; current categories: aircraft (25, incl. F-16/F-18/F-22/
osprey/rca f t33), buildings (8, modern/), landscape (8, coastal/ + mountains/),
wildlife (15, per-species subfolders). Photos are high quality and real — the
footer says "Every photograph is real." His feedback
history: the single endless page was too long to scroll → per-collection pages
were added (see Decisions); then (Oct 2026) he asked for the home/collection
pages to match a centered reference layout — hero CTA, centered headings and
filter chips, clean tiles with hover titles — while keeping the darkroom
tokens and typefaces.

## Design system (the contract)
- **Two modes, one token set.** Dark is the default mode and light is the
  alternate. `:root` in `src/styles/global.css` is the source of truth: one
  graphite token block per mode defining `--bg`, `--text`, `--accent`,
  `--meta`, `--frame` (dark `#090909`, light `#ffffff`).
  `--darkroom #0e0d0b` + `--darkroom-text` (the hero badge, the print scrim, the
  zoom popover — dark in both modes), `--radius: 8px` for prints and
  `--radius-pill: 9999px` for chips, `--container: 1320px`, and `--gutter`,
  `--page-top`, `--page-bottom` as clamps so the page breathes at every width.
  The header is one row on every screen. On mobile: wordmark + a MENU
  trigger opening a native `popover` dropdown that holds the nav links and
  the theme toggle. On desktop (≥641px):
  wordmark + inline nav links, and the theme toggle sit directly in the row —
  there is no MENU trigger, because a menu holding only the appearance
  control was a false promise. (Owner: the two-row phone header was dropped
  for this layout.) The toggle is
  event-delegated, persisted in `localStorage`
  (`darkroom-theme`), and reapplied by the inline head
  script on `astro:after-swap` — no flash, no first-paint drift.
- **Contrast is measured, not assumed.** The graphite accent measures at
  least AA (4.5:1) against its own `--bg` in both modes (13.0:1 dark,
  10.9:1 light), so `--accent-text` is simply `var(--accent)`. Every
  `--meta` also measures at least 4.6:1 on its own
  background.
- **Motion budget is a token, not a literal.** `--t-fast: .2s` for state changes,
  `--t-reveal: .6s` for the blur-up develop, `--t-hero: .85s` for the showcase.
  No duration is written inline.
- **Typefaces (owner decision, 2026-12):** taken from the portfolio project —
  Bricolage Grotesque (500/600) leads the headings, Public Sans (400–700)
  carries the prose, Monaspace Krypton (400/500) is the mono voice for
  EXIF, specs, numbering and counts. All three are self-hosted from
  `@fontsource` packages imported in the layout; the Google Fonts CDN link
  is gone, so the site carries no third-party runtime dependency. Display
  lines ask for 700 and the 600 face answers (closest match, no synthesis).
  Nothing else may be requested and unused.
- **Accent discipline:** `--accent` (graphite grey) appears only on
  active/hover/focus states. Never as decoration, never as hue-as-content.
- **Tokens are the palette:** every UI element is built from the token set
  (`--bg`, `--text`, `--frame`, `--meta`, `--accent`) and its own inversion.
  The pill switcher and the archive CTA are ink-on-paper in dark mode and paper-on-ink
  in light mode, which is why they need no palette-specific hexes.
- **Structure encodes information, not decoration:** no tracked ALL-CAPS eyebrows,
  no `→`/`↓` appended to link or button text, no drop shadow lifting a print off the
  wall. The breadcrumb and the role line are sentence case; the header wordmark and
  nav stay uppercase because they are the mark.
- **Hero badge tells the truth:** it shows a place only when the library states one
  (a `location:` line in a `photo.txt` sidecar, or a place name literally in a folder
  or filename) — otherwise it names the series the folder holds. Geography is never
  guessed: an unknown place hides the badge rather than asserting "Toronto, Canada".
- **No photo chrome:** no cards, borders, or shadows on grid images. The only
  tile chrome is a unified 8px radius (`--radius: 8px`) and a title-only hover
  scrim (shown on hover-capable devices; never on touch). Full metadata lives on
  the `/photo/<id>` detail page.
- **Layout & Header:**
  - Header is a single compact horizontal bar (`h-14` / 56px) on mobile with 44×44px touch targets;
    on desktop it is a sticky glass bar constrained to the 1320px content grid container.
  - Home: editorial hero whose showcase is decided by the library (see Content
    conventions), a Pause control in the hero bar, featured works wall (9 items,
    balanced 3 columns, excluding every print the showcase is showing), and an
    "Explore the full gallery" (`#full-gallery`) archive portal.
  - Collections: in-place switching (owner decision, 2026-02): every
    collection page ships the whole wall (inactive categories' tiles render
    `hidden`) and the category pills are buttons that filter it in place —
    switching a collection must not reload the page. One switcher row per
    level: the category row on "All", the active category's series row
    after a selection — the other row is hidden, never stacked, so no
    Birds chips appear while Aircraft is active. The title, description,
    breadcrumb, series chips and `<title>` follow the switch, and a
    `pushState` keeps the URL at `/collections/<category>/` so back, reload
    and shared links land exactly where the wall shows. "Back to gallery"
    and the breadcrumb's Gallery link are real links (JS-off, crawlers) but
    intercepted for the same in-place switch. The static
    per-category pages exist for the URLs (portal links, search, sharing);
    the switch itself never navigates. Series chips filter the visible
    category (same in-place pattern, no URL change). Dynamic breadcrumbs
    (`Gallery / Aircraft / [Subcategory]`, the subcategory crumb appears only
    when a filter is active), high-contrast solid active pills, and a "Back to
    gallery" capsule at the head of a category's chip row — the breadcrumb
    crumb alone was too quiet to find.
    Capsule radius on navigation, 8px on filters, so the two read as
    different kinds of control without adding chrome. The crumb floats in
    the page-top padding band (`top: calc(var(--page-top) - 2.4rem)`, scoped
    to `.collection .breadcrumb`) instead of sitting in flow, so the heading,
    description, pills and wall start at exactly the same level on every
    collection view — the page never "drops down" to record a filter.
    Note: `.pill-nav`/`.subcat-nav` are author-level `display: flex`, which
    beats the UA rule behind `hidden` — they carry their own `[hidden]`
    overrides, the same trap as `.ph-frame` and `.breadcrumb`.
  - Detail: an origin-aware back chip (`.photo-back`: `← Home`, `← Gallery`,
    `← Aircraft`, `← Previous print`) at the head of the breadcrumb line on
    desktop, pointing at the page the click actually came from. Always visible
    (styled as a capsule, elevated with `z-index: 10` above Astro's transition
    overlay layers), with `view-transition-name: none` to keep it outside the
    view transition system. On mobile the existing `← [Series]` link is the
    affordance and takes the same dynamic label. With no recorded origin
    (direct URL, JS off) the chip falls back to the print's own series page.
    `85vh` `object-contain` image, a 340px sticky sidebar with a structured spec
    table, and one quiet line under it — `Previous · F-22 Raptor #04` /
    `Next · F-22 Raptor #06` — walking the series in wall order. It does not
    render for a series of one.
  - Masonry via CSS `columns` (3/2/1 at 1024/640px). The zoom popover is always dark in both themes.
- **The carousel stops.** Inactive hero slides are `inert` and `aria-hidden`, so
  keyboard users never land on an invisible link; the pause button in the hero
  bar carries `aria-pressed`. The showcase is `role="group"` with
  `aria-roledescription="carousel"` — `role="carousel"` is not a real ARIA role.

## Content conventions (teach these to anyone adding photos)
1. Put photos in `src/photos/<category>/` — any folder works, no config.
2. A photo with `featured` in the name (e.g. `toronto-skyline-featured.jpeg`) becomes
   its category's cover in the index and lands on the home featured wall.
3. Subfolders become subcategories (e.g. `aircraft/F-16 Falcon/`).
4. Files at the `src/photos/` root land in Field Notes.
5. The filename is dynamically normalized into a polished title: underscores/hyphens become spaces,
   model acronyms are standardized (`F-16`, `F-18`, `F-22`, `CMV-22`, `RCAF T-33`, `CN Tower`, `Big Sur`),
   trailing numbers become `#07`, and selection tags are stripped (`featured`,
   `cover`, `hero` — `f_22_raptor_7.jpg` → "F-22 Raptor #07").
   Camera-default filenames (`IMG_9092`) take the folder name as the title instead
   (`wildlife/squirrel/IMG_9092.JPG` → "Squirrel"); duplicates in one folder are numbered.
6. A `description.txt` in a category folder: first line shown under the title.
7. Camera settings display automatically in a structured spec table (Camera, Lens, Focal Length, Aperture,
   Shutter, ISO, Captured). To override a caption or add a blurb to the detail page, add a `photo.txt` sidecar
   with `Title: ...`, `Note: ...`, `Location: ...`. `Location:` is what puts a
   place on the hero badge — without it, the badge names the series instead. A photo with
   `hero` in the filename goes into the home showcase; with no hero photos the showcase is each collection's cover,
   capped at 6. Nobody edits code to change the hero.
8. After adding files: `npm run build` (renditions regenerate only for what's new) and deploy. Nothing else.

## Decisions made (and why — don't re-litigate without a reason)
- **Fonts from the portfolio project (owner decision, 2026-12):** the
  gallery's type moved to the set the portfolio actually displays —
  Bricolage Grotesque headings, Public Sans body, Monaspace Krypton mono —
  self-hosted via @fontsource in the layout, Google Fonts CDN dropped. The
  prior Archivo-everything + JetBrains Mono rule is replaced, not parked.
- **Palette picker removed — light/dark only (owner decision, 2026-12):**
  the five-swatch picker (Graphite/Slate/Stone/Sage/Plum) was dropped; the
  owner is good with just light and dark. Graphite is the only accent set;
  the `data-palette` attribute, the slate/stone/sage/plum token blocks, the
  `.palette-dot` CSS and the picker JS were deleted, not parked.
- **Dropdown menu on mobile, inline appearance controls on desktop (owner
  decision, 2026-02, iterated to final form):** the owner dropped the
  two-row phone header. First final: a MENU text trigger at every width (no
  icon chrome — the site's letter-spaced caps carry it). Owner follow-up:
  on desktop the hamburger only held the appearance controls (the nav links
  were already inline in the row), which was a false promise — so at ≥641px
  the MENU trigger is hidden and the theme toggle sits
  directly in the header row (`.header-appearance`, one component with the
  in-menu copy, `src/components/AppearanceControls.astro`). Mobile is
  unchanged: the native `popover` menu is a **right-anchored panel**,
  hanging flush under the trigger: `right: var(--gutter)`, `width: min(20rem, calc(100% -
  var(--gutter)))` — nearly full-width at ~320px, a right-side panel with
  the page visible on the left from ~360px up. It shows the nav links
  (`.menu-nav`) plus the appearance controls. Two UA-stylesheet traps live in the CSS comments: the dialog's
  `inset: 0` must be cleared (`left: auto`) or the `right` inset is ignored,
  and hiding `.site-nav` drops it out of grid auto-placement, so the mobile
  row switches to a 2-column grid. The trigger toggles via `popovertarget`;
  Esc/focus are native, outside-tap close and post-navigation close are the
  only JS (in `Layout`). Rejected along the way: two-row phone header,
  circular hamburger trigger, a menu that hid the desktop nav, a full-width
  phone sheet, a left-anchored panel, and a desktop hamburger that held
  only the appearance controls.
- **In-place collection switching over per-page pill navigation (owner
  decision, 2026-02):** the owner found that switching collections
  (e.g. All → Aircraft) reloaded the whole section — title, pills, wall, and
  a scroll reset — which read as a page reload. Fix: `/collections/` and
  `/collections/<category>/` render the identical full wall (inactive
  categories `hidden`), the category pills are buttons, and switching only
  retoggles `hidden` plus the head content; `history.pushState` moves the
  URL (no navigation), `popstate` restores it. Rejected: animating the view
  transition swap (navigation motion is banned by the design system) and
  keeping separate per-category walls (the reload would remain).
- **Astro, not React/Next:** the site is content, not an app; zero-JS output
  is the exact fit.
- **Git + files over a CMS:** see `docs/ARCHITECTURE.md` → "Why no CMS".
- **Per-collection pages over one long page:** the owner found the single
  6000px page too long to scroll. Borrowed from
  `~/Downloads/astro-photography-portfolio-main` (its collection routes +
  pill switcher + hero scroll cue + nav underline hover) — its Tailwind/
  Playfair/white visual system was NOT adopted; only the IA and micro-UX.
- **Per-photo detail pages + popover zoom + view transitions:** borrowed from
  `~/Downloads/astro-frame-shift-main` on the owner's request. Replaced the
  hash-based lightbox entirely — real `/photo/<id>` routes are shareable and
  SEO-friendly. Related ranking: same subseries (score 2) before same series
  (score 1), capped at 8. The zoom is a native `popover` element (no JS).
- **Sharp script over `astro:assets`:** Astro 7's `getImage` rejects file-path
  strings and our photos are discovered, not imported (see ARCHITECTURE).
- **No route may collide with an index route:** a `src/pages/collections.astro`
  stub used to shadow `collections/index.astro` — Astro warns and skips the
  duplicate at build time (the file silently never ships), while in dev its
  meta-refresh got stuck under client-side navigation ("Moving to…" screen).
  It was deleted. URLs use trailing slashes; static hosts resolve the
  directory form, the dev server redirects the bare form.
- **Category pages show one ungrouped wall.** Subcategory pills filter the prints;
  they do not section the page into per-subcategory blocks with headers. The owner
  asked for every photo of the category together, so the sectioned layout is gone —
  `groupsFor` and its `.subcat-*` CSS were deleted, not parked. Same for the "series
  sleeve" (`.series-*`) that was drafted and never built. Do not rebuild either.
- **Collection pages show the full collection.** (An early 12-photo cap with
  a "Load more" button was added for "pages become too long" and later
  removed at the owner's request — the per-category page structure is what
  keeps pages short.)
- **WebP renditions over AVIF:** AVIF quality-per-byte is better but encode time
  at build grows fast with a large library; WebP is the pragmatic 90%.
- **CSS columns masonry over JS masonry:** no layout shift, no JS cost,
  and reading order is column-wise, which reads fine for a gallery.
- **Real `/photo/<id>` routes over the old hash lightbox** (`#photo/...`):
  the hash lightbox was replaced entirely — real routes are shareable and
  SEO-friendly.
- **exifr at build time** rather than storing EXIF in files: the photographer
  will never want to write metadata by hand, and JPEGs already carry it.

## Gotchas
- **Media queries add no specificity.** A base rule written later in
  `global.css` silently beats an earlier `@media` override — that is how the
  whole mobile block sat inert for a phase. Responsive overrides belong AFTER
  the rules they override; the mobile block lives at the end of the file.
  Breakpoints: 640 and 1024 are the structural ones (they match the `sizes`
  strings in the components and the 360/768/1440 test widths in AGENTS.md);
  840 (about grid) and 480 (portal grid) are component exceptions.
- **`hidden` alone is not enough.** An author-level `display` beats the UA rule
  behind `hidden`, so every element the components toggle — `.ph-frame`,
  `.hero-location-pill`, `.breadcrumb-sub`, the desktop `.photo-back` chip — needs
  its own `[hidden] { display: none }` rule. Setting the attribute and expecting it
  to work is the trap.
- **Navigation animates nothing.** Wildcard `::view-transition-group/old/new(*)`
  rules in `global.css` (unlayered, so they outrank Astro's generated
  `@layer astro` fades) make every page swap instant — root, tiles, detail
  image, and the pinned header and footer alike. To reintroduce shared-element
  motion later, those wildcard rules are the gate to beat.
- **Under ClientRouter there is no "previous page".** `document.referrer` and
  `window.history` never record an in-site hop (the router keeps one document), so
  the back chip on a detail page can only learn where the click came from from
  `astro:before-swap`'s `from` URL, which `Layout.astro` stashes on
  `window.__fromUrl`. Anything that needs an origin trail has to use that hook.
- **The hero must never carry `transition:name`.** Detail image and hero slide
  would otherwise share a name and Astro would morph between them (detail print
  → thumbnail zoom-out). All navigation animation is currently switched off, so
  this hazard is latent rather than active — but it returns the moment any
  shared-element transition is reintroduced.
- **Elements inside a transitioning wrapper need `z-index: 10; position: relative`**
  to render above Astro's `::view-transition-old/new` overlay layers that hide
  the original DOM during SPA swaps. `.photo-back` uses this pattern.
- **Blur-up needs two passes.** Tiles ship with a 40px `src`, a `data-srcset`,
  and `sizes`. The Layout upgrade step promotes `data-srcset` onto the real
  `srcset` and also touches `src`, which is what guarantees the second `load`
  event; that second pass adds `is-loaded` and ends the blur. The placeholder is
  gated on `[data-js]`, set by the head script — with JS off there is nothing to
  unblur. Every `<img>` carries intrinsic `width`/`height` read from
  `public/renditions/manifest.json`, so the wall cannot reflow as prints develop.
- **`scanPhotos()` is memoized** on a `path:mtime` signature of the images and
  their sidecars, and awaits the scan already in flight rather than starting a
  second one: `getStaticPaths` plus every page render would otherwise parse the
  EXIF of 56 photographs 57 times per build.
- The theme script in `Layout.astro` must stay `is:inline` and in `<head>`;
  Astro will otherwise bundle it and you get a light/dark flash on load.
- Photo ids are filesystem paths — moving a file changes its
  `/photo/...` URL (old links 404). Note it before any reorganization.
- `exifr` can throw on unusual containers (HEIC, truncated files). The scanner
  catches it and moves on — never let one bad photo kill the build.
- **Astro hoists `getStaticPaths`** out of the frontmatter: its body can only
  see imports, not consts declared in the frontmatter (bit us once with
  RELATED_LIMIT). Keep `getStaticPaths` bodies self-contained.

## Open questions for the owner
- Contact / commission details for the footer (currently "prints available on request").
- Which prints belong in the home showcase? Answer it in the library, not in
  code: `Hero: 1` (then `Hero: 2`, and so on) in a sidecar. Until the owner
  ranks them, the showcase is each collection's cover.
- Caption cleanup: several filenames are raw camera names (`f_16_falcon_2.jpg`)
  — a rename pass or `photo.txt` sidecars would make captions read properly.
