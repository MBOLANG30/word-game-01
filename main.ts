// main.ts — Word Morph entry point (Node 22, standard library only).
//
// What this program does, in order:
//   1. Copies this repo's game/ and screenshots/ into the output directory
//      ($MAKEFUN_OUTPUT_DIR, or /output when the variable is unset).
//   2. Builds /output/dossier.json with the vendored make.fun library
//      (./vendor/makefun-game.ts), under the scorer's caps.
//   3. If the dossier is refused, prints every refusal it can find and
//      exits 1 instead of writing a bad dossier.
//
// The game itself is plain static files (game/index.html plus ES modules,
// no library, no network), so there is no build step: staging is a copy.
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// and play the game with `node serve.ts` (http://localhost:8080).

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: text budget for the dossier, at
// most 4 screenshots of at most 256 KiB each, at most 993 files / 48 MiB in
// game/, and no game path longer than 1000 bytes.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy the entry's payload (game/ + screenshots/) into the output dir. */
function stagePayload(outDir: string): void {
  const gameSrc = join(REPO_ROOT, 'game');
  if (!existsSync(join(gameSrc, 'index.html'))) {
    throw new Error(`main.ts: game/index.html is missing under ${gameSrc} — nothing to stage`);
  }
  mkdirSync(outDir, { recursive: true });
  cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
  if (existsSync(join(REPO_ROOT, 'screenshots'))) {
    cpSync(join(REPO_ROOT, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
}

/**
 * Walk a directory tree and collect every entry below it, as paths relative
 * to the tree root, with each file's size. Symlinks and special files are
 * reported as problems instead of being followed.
 */
function walkTree(root: string): { files: { rel: string; bytes: number }[]; problems: string[] } {
  const files: { rel: string; bytes: number }[] = [];
  const problems: string[] = [];
  const visit = (dir: string, rel: string): void => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      problems.push(`${rel || '.'} cannot be listed`);
      return;
    }
    for (const entry of entries) {
      const childRel = rel === '' ? entry.name : `${rel}/${entry.name}`;
      const childPath = join(dir, entry.name);
      let st;
      try {
        st = statSync(childPath);
      } catch {
        problems.push(`${childRel} cannot be stat'ed`);
        continue;
      }
      if (entry.isDirectory()) visit(childPath, childRel);
      else if (entry.isFile()) files.push({ rel: childRel, bytes: st.size });
      else problems.push(`${childRel} is not a plain file`);
    }
  };
  visit(root, '');
  return { files, problems };
}

const fmt = (n: number): string => n.toLocaleString('en-US');

/**
 * Every reason buildDossier would refuse this staged output, as lines.
 * buildDossier itself stops at the first refusal; this lists them all so a
 * local run shows the full repair list in one go. It only reads directory
 * listings and the first 8 bytes of each screenshot.
 */
function listRefusals(outDir: string, caps: DossierCaps): string[] {
  const lines: string[] = [];

  // game/: file count, total bytes, index.html present and small enough,
  // no over-long paths, no non-files.
  const gameDir = join(outDir, 'game');
  if (!existsSync(gameDir) || !statSync(gameDir).isDirectory()) {
    lines.push('game/ is missing (the static game, index.html at its root)');
  } else {
    const { files, problems } = walkTree(gameDir);
    lines.push(...problems.map((p) => `game/${p}`));
    if (files.length > caps.game_max_files) {
      lines.push(`game/ has ${fmt(files.length)} files (max ${fmt(caps.game_max_files)})`);
    }
    const totalBytes = files.reduce((sum, f) => sum + f.bytes, 0);
    if (totalBytes > caps.game_max_bytes) {
      lines.push(`game/ totals ${fmt(totalBytes)} bytes (max ${fmt(caps.game_max_bytes)})`);
    }
    for (const f of files) {
      if (Buffer.byteLength(f.rel) > caps.game_path_max_bytes) {
        lines.push(`game/${f.rel} is a ${fmt(Buffer.byteLength(f.rel))}-byte path (max ${fmt(caps.game_path_max_bytes)})`);
      }
    }
    const index = files.find((f) => f.rel === 'index.html');
    if (!index) lines.push('game/index.html is missing (the page a browser opens)');
    else if (index.bytes > INDEX_HTML_MAX_BYTES) {
      lines.push(`game/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  // screenshots/: 1-4 files, each a PNG or JPEG under the byte cap, with a
  // plain file name. The first by name is the cover.
  const shotsDir = join(outDir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) {
    lines.push('screenshots/ is missing (it holds the PNG/JPEG screenshots)');
  } else {
    const names = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (names.length === 0) lines.push('screenshots/ holds no image (the first by name is the cover)');
    if (names.length > maxShots) {
      lines.push(`screenshots/ has ${names.length} files (max ${maxShots}): ${names.join(', ')}`);
    }
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of names) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        lines.push(`screenshots/${name}: bad name (letters, digits, . _ -, 1-128 chars, not starting with . or -)`);
      }
      const shotPath = join(shotsDir, name);
      const size = statSync(shotPath).size;
      if (size > maxShotBytes) {
        lines.push(`screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const head = readFileSync(shotPath).subarray(0, 8);
      const isPng = head.equals(pngMagic);
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) lines.push(`screenshots/${name} is neither PNG nor JPEG`);
    }
  }
  return lines;
}

// ---- run -------------------------------------------------------------------

stagePayload(OUTPUT_DIR);
try {
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), buildDossier(OUTPUT_DIR, CAPS));
  console.log(`dossier.json written to ${OUTPUT_DIR}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const refusals = listRefusals(OUTPUT_DIR, CAPS);
  const detail = refusals.length > 0
    ? `buildDossier refuses this entry (${refusals.length} reason${refusals.length === 1 ? '' : 's'}):\n${refusals.map((l) => `  ${l}`).join('\n')}`
    : 'buildDossier refuses this entry.';
  console.error(`main.ts: no dossier.json written: ${detail}\n(buildDossier stopped at the first it met: ${err.message})`);
  process.exitCode = 1;
}
