// Checks building parity between Unity (primary) and the preserved web preview.
// Usage: node tools/check-world-parity.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const unityPath = path.join(root, 'unity-project', 'Assets', 'Data', 'gandhidham_world.json');
const webPath = path.join(root, 'game-3d', 'world-data.js');

const unity = JSON.parse(fs.readFileSync(unityPath, 'utf8').replace(/^\uFEFF/, ''));
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(webPath, 'utf8'), sandbox, { filename: webPath });
const web = sandbox.window.GAME_WORLD;

const keyFields = ['tx', 'ty', 'tw', 'th', 'height', 'style'];
const unityById = new Map(unity.buildings.map((b) => [b.id, b]));
const webById = new Map(web.buildings.map((b) => [b.id, b]));

const errors = [];
for (const id of unityById.keys()) if (!webById.has(id)) errors.push(`Missing in web build: ${id}`);
for (const id of webById.keys()) if (!unityById.has(id)) errors.push(`Missing in Unity JSON: ${id}`);

for (const [id, ub] of unityById) {
  const wb = webById.get(id);
  if (!wb) continue;
  for (const field of keyFields) {
    const a = ub[field];
    const b = wb[field];
    if (a === undefined && b === undefined) continue;
    const norm = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v)) ? Number(v) : v);
    if (norm(a) !== norm(b)) errors.push(`Mismatch ${id}.${field}: Unity=${JSON.stringify(a)} Web=${JSON.stringify(b)}`);
  }
}

if (unity.COLS !== web.COLS || unity.ROWS !== web.ROWS || unity.TILE_SIZE !== web.TILE_SIZE) {
  errors.push('World dimensions differ between Unity JSON and web world-data.js');
}

if (errors.length) {
  console.error(`World parity FAILED (${errors.length} issue(s)):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`World parity OK: ${unity.buildings.length} buildings, ${unity.COLS}x${unity.ROWS} tiles.`);
