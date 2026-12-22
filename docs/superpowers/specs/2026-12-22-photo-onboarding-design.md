# Photo onboarding — design (short)

## Intent

The owner adds photographs on their own schedule and wants two frictions
gone: (1) not being able to see what the site will show — titles, covers,
hero/featured picks — without running a full build; (2) remembering the
placement rules (which folder, what makes a cover, subcategories,
sidecars).

## Goals

- `npm run photos` — read-only report: totals, per-category count / cover /
  series / description, the homepage hero and featured-wall picks, and
  warnings (categories with no `featured` file, camera-default filenames,
  stray non-image files).
- `npm run add-photo -- <file> [category] [subcategory]` — copies the file
  into the folder model (never edits config), then shows the title the site
  will give it and whether it becomes a cover.
- `npm run add-collection -- <name>` — creates the category folder with a
  one-line `description.txt` stub.
- `src/photos/README.md` rewritten as a 30-second quickstart; the stale
  `main`-in-filename cover claim corrected to `featured` (the code keys
  covers on `/\bfeatured\b/i`; the library itself uses `featured`).
- `GENERIC_NAME` and `IMAGE_EXT` exported from `src/lib/photos.mjs` so the
  tool reads the same rules the scanner does — one source of truth.

## Non-goals

- No site, layout, or design changes (the layout question is separate).
- No moving or renaming existing files; copy, never move.
- No watch mode or preview server — `npm run dev` already covers that.

## Approaches

1. **Report + copiers + quickstart (chosen).** Reuses `scanPhotos`,
   `heroSlidesFor`, `featuredFor`; the tool cannot disagree with the site
   because it reads the same modules.
2. Docs-only. Rejected: leaves the invisibility friction untouched.
3. Richer CLI (watch, diff, preview). Rejected: over-engineering for a
   folder-as-content-model site; dev server already regenerates.

## Decisions

- Category optional on `add-photo` only when exactly one collection exists;
  otherwise list them and exit non-zero. A named-but-missing category is
  created (that is how new collections start with a photo in hand).
- Refuse to overwrite an existing destination file.
- Title preview comes from a post-copy `scanPhotos()` (cache invalidates on
  the new file), so what is printed is what the site computes.