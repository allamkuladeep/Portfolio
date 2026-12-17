/**
 * Gate: portability. Rebuilds the site under a base path that is not "/" and
 * runs the link check on the result. The server answers only under that path,
 * so a link that hard-codes the root fails.
 *
 *   node scripts/check-base-path.mjs
 */
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkLinks, report } from './lib/link-check.mjs';

const BASE = '/base-path-check/';
const OUT = 'dist-base';
const astro = fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs', import.meta.url));

rmSync(OUT, { recursive: true, force: true });
const build = spawnSync(process.execPath, [astro, 'build'], {
  stdio: 'inherit',
  env: { ...process.env, BASE_PATH: BASE, OUT_DIR: OUT },
});
if (build.status !== 0) {
  console.error(`Portability build: the build under ${BASE} failed.`);
  process.exit(1);
}

const ok = report(`Portability build under ${BASE}`, await checkLinks({ dir: OUT, base: BASE }));
rmSync(OUT, { recursive: true, force: true });
process.exit(ok ? 0 : 1);
