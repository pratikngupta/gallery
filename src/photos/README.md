# Your photographs live here

The site reads this folder at build time. Nothing else needs editing.

## 30-second version

```
npm run add-photo -- ~/Downloads/heron_featured.jpg birds   # copy one in, see its title
npm run add-collection -- coastal                           # start a new category
npm run photos                                              # what the site will show
npm run build                                               # ship it (or npm run dev)
```

`npm run photos` prints the library as the site sees it — counts, covers,
series, the hero and featured-wall picks — before you spend a build.

## The rules that matter

- **A folder = a category.** `birds/` appears in the index as "Birds".
- **A subfolder = a subcategory.** `aircraft/civil/` shows as a labeled
  sub-block inside Aircraft.
- **Covers:** put `featured` in a filename (`heron_featured.jpg`) — it
  becomes the category's image in the index and on portal cards. With no
  `featured` file, the cover is the category's first photo.
- **Homepage showcase:** `hero` in a filename puts a print in the
  auto-switching hero carousel.
- **Titles come from file names.** Underscores and hyphens become spaces.
  Aircraft models (`F-16`, `F-18`, `F-22`, `CMV-22`, `RCAF T-33`), places
  (`CN Tower`, `Big Sur`), and numbered sequences (`f_22_raptor_7.jpg` →
  "F-22 Raptor #07") normalize automatically. Camera-default names
  (`IMG_9092`) fall back to the folder's name.
- **Camera settings** (camera, lens, aperture, shutter, ISO) are read
  automatically from each JPEG — nothing to type.
- **Overrides:** put a `dusk_formation.txt` next to a photo with a line
  `Title: Whatever you like` (plus optional `Note:` and `Location:`).
- **`description.txt`** in a folder is the one-line description under the
  category.
- **Files directly in this folder** (no subfolder) count toward Field Notes.

Deep spec for naming, covers, ids and the build pipeline:
`docs/IMAGE-NAMING.md`.