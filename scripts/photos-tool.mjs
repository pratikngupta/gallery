#!/usr/bin/env node
// One tool, three jobs (report / add / new). Everything it prints is read
// through the same scanner the site uses (src/lib/photos.mjs), so the tool
// cannot disagree with the site about titles, covers, or picks.
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  scanPhotos,
  PHOTOS_DIR,
  IMAGE_EXT,
  GENERIC_NAME,
} from '../src/lib/photos.mjs';
import { heroSlidesFor, featuredFor } from '../src/lib/render.mjs';

const [cmd, ...args] = process.argv.slice(2);

const rel = (p) => path.relative(process.cwd(), p).split(path.sep).join('/');

// The scanner strips selection tags before testing a name; mirror that.
const stripTags = (s) =>
  s.replace(/[-_]*(?:coverart|cover|featured|hero)[-_]*/gi, '').trim();

async function walk(dir) {
  let entries = [];
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const out = [];
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name.startsWith('.')) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

async function report() {
  const { categories, photos, empty } = await scanPhotos();
  if (empty) {
    console.log('The library is empty — drop a folder into src/photos/ and rebuild.');
    return;
  }
  const hero = heroSlidesFor(photos, categories);
  const featured = featuredFor(photos, categories, 9, hero.map((s) => s.id));

  console.log(`${photos.length} photographs · ${categories.length} collections`);
  console.log('');
  for (const c of categories) {
    const line = `${c.name} · ${c.count} ${c.count === 1 ? 'photograph' : 'photographs'}`;
    console.log(c.description ? `${line} — “${c.description}”` : line);
    console.log(
      `  cover: ${c.cover ? c.cover.title : 'none yet — falls back to the first photo'}`
    );
    if (c.subcategories.length) {
      console.log(
        `  series: ${c.subcategories.map((s) => `${s.name} (${s.photos.length})`).join(' · ')}`
      );
    }
  }
  console.log('');
  if (hero.length) console.log(`hero slides: ${hero.map((s) => s.title).join(' · ')}`);
  if (featured.length)
    console.log(`featured wall: ${featured.map((p) => p.title).join(' · ')}`);

  const warnings = [];
  for (const c of categories) {
    if (!c.photos.some((p) => p.isFeatured)) {
      warnings.push(
        `${c.name} has no file with “featured” in the name — its cover is the first photo it finds`
      );
    }
  }
  for (const file of await walk(PHOTOS_DIR)) {
    const base = path.basename(file);
    const ext = path.extname(base).toLowerCase();
    if (!IMAGE_EXT.has(ext)) {
      if (!base.endsWith('.txt')) warnings.push(`stray file the site ignores: ${rel(file)}`);
      continue;
    }
    if (GENERIC_NAME.test(stripTags(path.basename(file, ext)))) {
      warnings.push(`${rel(file)} has a camera-default name — the site titles it after its folder`);
    }
  }
  if (warnings.length) {
    console.log('');
    for (const w of warnings) console.log(`note: ${w}`);
  }
}

async function add(fileArg, catArg, subArg) {
  if (!fileArg) {
    console.error('usage: npm run add-photo -- <file> [category] [subcategory]');
    process.exit(1);
  }
  const src = path.resolve(fileArg);
  const ext = path.extname(src).toLowerCase();
  if (!IMAGE_EXT.has(ext)) {
    console.error(
      `not an image (${ext || 'no extension'}) — the site reads ${[...IMAGE_EXT].join(', ')}`
    );
    process.exit(1);
  }
  const { categories } = await scanPhotos();
  let category = catArg?.trim();
  if (!category) {
    if (categories.length === 1) {
      category = categories[0].key;
    } else {
      console.error(
        `which collection? existing: ${categories.map((c) => c.key).join(', ')} — or name a new one, it will be created`
      );
      process.exit(1);
    }
  }
  const sub = subArg?.trim();
  const destDir = path.join(PHOTOS_DIR, category, ...(sub ? [sub] : []));
  const dest = path.join(destDir, path.basename(src));
  await fs.mkdir(destDir, { recursive: true });
  const taken = await fs.stat(dest).then(
    () => true,
    () => false
  );
  if (taken) {
    console.error(`already there: ${rel(dest)}`);
    process.exit(1);
  }
  await fs.copyFile(src, dest);

  const { photos } = await scanPhotos();
  const placed = photos.find((ph) => ph.src === rel(dest));
  console.log(`placed: ${rel(dest)}`);
  if (placed)
    console.log(
      `the site will call it “${placed.title}”${placed.location ? ` · ${placed.location}` : ''}`
    );
  if (/\bfeatured\b/i.test(path.basename(src)))
    console.log('carries “featured” — it becomes the category cover');
  else console.log('add “featured” to the filename if it should become the cover');
  console.log('next: npm run dev to see it, npm run build to ship it');
}

async function create(nameArg) {
  const name = nameArg?.trim();
  if (!name) {
    console.error('usage: npm run add-collection -- <name>');
    process.exit(1);
  }
  if (!/^[A-Za-z0-9 _'-]+$/.test(name)) {
    console.error(
      'use letters, numbers, spaces, hyphens or underscores — the folder name becomes the category'
    );
    process.exit(1);
  }
  const dir = path.join(PHOTOS_DIR, name);
  const exists = await fs.stat(dir).then(
    () => true,
    () => false
  );
  if (exists) {
    console.error(
      `collection folder already exists: ${rel(dir)} — drop photos in, or pick another name`
    );
    process.exit(1);
  }
  await fs.mkdir(dir);
  await fs.writeFile(
    path.join(dir, 'description.txt'),
    'One line about this collection — it appears under the category. Edit or delete freely.\n'
  );
  console.log(`created: ${rel(dir)}`);
  console.log(`drop photos in: npm run add-photo -- <file> ${name}`);
  console.log('next: npm run build');
}

switch (cmd) {
  case 'report':
    await report();
    break;
  case 'add':
    await add(...args);
    break;
  case 'new':
    await create(...args);
    break;
  default:
    console.error('usage: node scripts/photos-tool.mjs <report|add|new> [...]');
    process.exit(1);
}