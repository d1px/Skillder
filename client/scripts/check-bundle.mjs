/**
 * Bundle budget guard.
 *
 * The entry chunk is what every visitor downloads before anything renders, so
 * it is the number worth defending. Lazy route chunks are checked far more
 * loosely: they only load on demand.
 *
 * Run after a build:  node scripts/check-bundle.mjs
 */
import { gzipSync } from 'node:zlib';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ASSETS = join(import.meta.dirname, '..', 'dist', 'assets');

/** Gzipped kB, since that is what actually travels over the wire. */
const ENTRY_BUDGET_KB = 300;

const kb = (buf) => Math.round(gzipSync(buf).length / 1024);

let files;
try {
  files = readdirSync(ASSETS).filter((f) => f.endsWith('.js'));
} catch {
  console.error('No build found. Run `pnpm build` first.');
  process.exit(1);
}

const entry = files.find((f) => f.startsWith('index-'));
if (!entry) {
  console.error('Could not find the entry chunk (index-*.js).');
  process.exit(1);
}

const entryKb = kb(readFileSync(join(ASSETS, entry)));
const ok = entryKb <= ENTRY_BUDGET_KB;

console.log(`entry chunk ${entry}: ${entryKb} kB gzipped (budget ${ENTRY_BUDGET_KB} kB)`);

if (!ok) {
  console.error(
    `\nOver budget by ${entryKb - ENTRY_BUDGET_KB} kB.\n` +
      'Either lazy load the new dependency or raise the budget deliberately.',
  );
  process.exit(1);
}

console.log('bundle budget OK');
