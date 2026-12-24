// SALTWIND CARAVAN hand-in (Node 22, standard library only).
//
// The game lives in game/ as plain static files that a desktop browser
// plays offline: an open world of six salt basins crossed on foot or
// by wind-yacht. This program copies game/ and screenshots/ beside it
// into the output directory and writes dossier.json there with the
// vendored make.fun library, which is the summary the judge reads.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the competition gate: dossier text, screenshot count and
// size, and the game/ file-count and byte ceilings.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shotFiles = existsSync(join(here, 'screenshots'))
    ? readdirSync(join(here, 'screenshots')).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort()
    : [];
  // Revision pass: fail loudly here, not in the grader, if the
  // screenshot set the brief demands (3-4 real renders, each under
  // the 256 KiB dossier cap) is missing or oversized.
  if (shotFiles.length < 3 || shotFiles.length > 4) {
    throw new Error(`expected 3-4 screenshots, found ${shotFiles.length}: ${shotFiles.join(', ')}`);
  }
  for (const f of shotFiles) {
    const bytes = statSync(join(here, 'screenshots', f)).size;
    if (bytes > caps.screenshots.max_bytes) {
      throw new Error(`screenshot ${f} is ${bytes} bytes, over the ${caps.screenshots.max_bytes} cap`);
    }
  }
  console.log(
    `saltwind-caravan: dossier.json written (${dossier.length} bytes, ` +
    `${shotFiles.length} screenshots [${shotFiles.join(', ')}], ` +
    '6 salt basins, 18 landmarks, 12 quests, 1 wind-yacht)',
  );
} catch (err) {
  console.error('saltwind-caravan: dossier refused:', err instanceof Error ? err.message : err);
  process.exitCode = 1;
}
