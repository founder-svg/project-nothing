// Bakes the exact designed game-3d tilemap + terrain heights into Unity-native assets.
// Uses the same world-data.js tile array, vector paths, and terrainNoise.js erosion field
// as game-3d/src/world/builder.js, so Unity's terrain matches the web design 1:1.
//
// Usage: node tools/build-unity-tilemap.mjs
// Outputs:
//   unity-project/Assets/Maps/gandhidham_tilemap.png
//   unity-project/Assets/Data/terrain_heights.json
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const webDataPath = path.join(root, 'game-3d', 'world-data.js');
const noiseSrc = fs.readFileSync(path.join(root, 'game-3d', 'src', 'world', 'terrainNoise.js'), 'utf8')
  .replace(/export function /g, 'function ');

const sandbox = { window: {}, Math, console };
vm.runInNewContext(fs.readFileSync(webDataPath, 'utf8'), sandbox, { filename: webDataPath });
vm.runInNewContext(noiseSrc + '\nthis.sampleTerrainField = sampleTerrainField;', sandbox);
const world = sandbox.window.GAME_WORLD;
const sampleTerrainField = sandbox.sampleTerrainField;
const { COLS, ROWS, tiles, VECTOR_PATHS } = world;

// ---- Minimal PNG encoder (RGB, no external deps) ----
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}
function writePng(file, w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    const dst = y * (w * 3 + 1);
    raw[dst] = 0;
    rgb.copy(raw, dst + 1, y * w * 3, (y + 1) * w * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 6 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(file, png);
}

const W = COLS * 10, H = ROWS * 10;
const sx = W / COLS, sy = H / ROWS;
const rgb = Buffer.alloc(W * H * 3);

function setPixel(x, y, r, g, b) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const o = (y * W + x) * 3;
  rgb[o] = Math.max(0, Math.min(255, Math.round(r)));
  rgb[o + 1] = Math.max(0, Math.min(255, Math.round(g)));
  rgb[o + 2] = Math.max(0, Math.min(255, Math.round(b)));
}
function fillRect(x0, y0, w, h, col) {
  const xa = Math.max(0, Math.round(x0)), ya = Math.max(0, Math.round(y0));
  const xb = Math.min(W, Math.round(x0 + w)), yb = Math.min(H, Math.round(y0 + h));
  for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) setPixel(x, y, col[0], col[1], col[2]);
}
function strokePath(pts, col, width, dash = null) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = [pts[i][0] * sx, pts[i][1] * sy];
    const [x1, y1] = [pts[i + 1][0] * sx, pts[i + 1][1] * sy];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s <= steps; s++) {
      // Dash length measured along segment
      if (dash) {
        const dist = (s / steps) * Math.hypot(x1 - x0, y1 - y0);
        if (Math.floor(dist / dash[0]) % 2 === 1) continue;
      }
      const x = x0 + (x1 - x0) * s / steps, y = y0 + (y1 - y0) * s / steps;
      const rad = width / 2;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++)
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++)
          if (dx * dx + dy * dy <= rad * rad + 0.25) setPixel(x + dx, y + dy, col[0], col[1], col[2]);
    }
  }
}
function strokeEllipse(cx, cy, rx, ry, col, width) {
  const steps = Math.max(64, Math.ceil(2 * Math.PI * Math.max(rx, ry)));
  for (let i = 0; i <= steps; i++) {
    const a = i / steps * Math.PI * 2;
    strokePath([[cx / sx + Math.cos(a) * rx / sx, cy / sy + Math.sin(a) * ry / sy],
                [cx / sx + Math.cos(a + 0.02) * rx / sx, cy / sy + Math.sin(a + 0.02) * ry / sy]], col, width);
  }
}

// 1. Base tile colors (matches game-3d/src/world/builder.js buildTerrain)
fillRect(0, 0, W, H, [201, 166, 121]);
const TILE_RGB = { 0: [201, 166, 121], 1: [77, 124, 79], 2: [22, 105, 138], 3: [158, 123, 82], 4: [201, 166, 121], 5: [201, 166, 121], 6: [148, 163, 184], 7: [201, 166, 121], 8: [230, 207, 163] };
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const t = tiles[r][c];
    let col;
    if (t === 0) {
      const f = sampleTerrainField(c + 0.5, r + 0.5);
      col = [201 - f.erosionMask * 34 - f.riverbedMask * 24 + f.ridge * 14,
             166 - f.erosionMask * 30 - f.riverbedMask * 18 + f.ridge * 10,
             121 - f.erosionMask * 24 - f.riverbedMask * 10 + f.ridge * 8];
    } else if (t === 1) {
      const f = sampleTerrainField(c + 0.5, r + 0.5);
      const gv = f.ridge * 0.3 - f.riverbedMask * 0.1;
      col = [38, 76 + gv * 50, 52 + gv * 30];
    } else if (t === 3) {
      const f = sampleTerrainField(c + 0.5, r + 0.5);
      col = [108 - f.erosionMask * 20 + f.ridge * 15, 86 - f.erosionMask * 15, 52 - f.erosionMask * 10];
    } else if (t === 4) {
      const f = sampleTerrainField(c + 0.5, r + 0.5);
      const wear = f.erosionMask * 0.2 - f.riverbedMask * 0.1;
      col = [138 + wear * 20, 145 + wear * 15, 158 + wear * 10];
    } else if (t === 5) {
      const f = sampleTerrainField(c + 0.5, r + 0.5);
      const wear = f.erosionMask * 0.4 - f.riverbedMask * 0.1;
      col = [130 + wear * 30, 130 + wear * 20, 140 + wear * 25];
    } else if (t === 8) {
      const f = sampleTerrainField(c + 0.5, r + 0.5);
      const bv = f.ridge * 0.25;
      col = [234 + bv * 20, 224 + bv * 15, 194 + bv * 10];
    } else col = TILE_RGB[t] || TILE_RGB[0];
    fillRect(c * sx - 1, r * sy - 1, sx + 2, sy + 2, col);
  }
}
// Fine grain texture speckles
for (let i = 0; i < 32000; i++) {
  const px = (i * 977) % W, py = (i * 541) % H;
  const col = i % 2 === 0 ? [110, 74, 38] : [255, 240, 210];
  setPixel(px, py, col[0], col[1], col[2]);
  setPixel(px + 1, py, col[0], col[1], col[2]);
  setPixel(px, py + 1, col[0], col[1], col[2]);
}

// 2. Vector roads, rails & runway (matches buildTerrain stroke paths)
const ROAD_DARK = [51, 65, 85], ROAD_IND = [71, 85, 105], HW_DARK = [30, 41, 59], HW_LINE = [255, 184, 77];
for (let c = 118; c <= 176; c += 7) strokePath([[c, 46], [c, 86]], ROAD_DARK, 8);
for (let r = 46; r <= 86; r += 7) strokePath([[118, r], [176, r]], ROAD_DARK, 8);
for (let c = 72; c <= 106; c += 6) strokePath([[c, 52], [c, 86]], ROAD_DARK, 7);
for (let r = 52; r <= 86; r += 6) strokePath([[72, r], [106, r]], ROAD_DARK, 7);
for (let c = 68; c <= 88; c += 5) strokePath([[c, 22], [c, 40]], ROAD_IND, 6);
for (let r = 22; r <= 40; r += 5) strokePath([[68, r], [88, r]], ROAD_IND, 6);
for (let c = 70; c <= 84; c += 5) strokePath([[c, 98], [c, 112]], ROAD_DARK, 6);
for (let r = 98; r <= 112; r += 5) strokePath([[70, r], [84, r]], ROAD_DARK, 6);

const [acx, acy] = VECTOR_PATHS.anjarCenter;
for (const rad of [6, 12, 18]) strokeEllipse(acx * sx, acy * sy, rad * sx, rad * sy, ROAD_DARK, 7);
for (let spoke = 0; spoke < 10; spoke++) {
  const a = spoke / 10 * Math.PI * 2;
  strokePath([[acx, acy], [acx + Math.cos(a) * 19, acy + Math.sin(a) * 19]], ROAD_DARK, 6);
}
for (const hw of [VECTOR_PATHS.tagoreRoad, VECTOR_PATHS.nh41Highway, VECTOR_PATHS.anjarAdipurRoad]) {
  strokePath(hw, HW_DARK, 18);
  strokePath(hw, HW_LINE, 4, [16, 10]);
}
for (const rl of [VECTOR_PATHS.railLoop, VECTOR_PATHS.portRailSpur]) {
  strokePath(rl, [74, 62, 49], 7);
  strokePath(rl, [226, 232, 240], 3, [8, 8]);
}
strokePath([[116, 38], [164, 26]], HW_DARK, 26);
strokePath([[118, 37.5], [162, 26.5]], [248, 250, 252], 3, [14, 14]);

const pngPath = path.join(root, 'unity-project', 'Assets', 'Maps', 'gandhidham_tilemap.png');
writePng(pngPath, W, H, rgb);

// 3. Terrain height grid (241 x 136 vertices), identical to web worldData.vertexHeight
function getTerrainHeight(c, r) {
  const ci = Math.max(0, Math.min(COLS - 1, Math.round(c)));
  const ri = Math.max(0, Math.min(ROWS - 1, Math.round(r)));
  const t = tiles[ri][ci];
  if (t === 2) return -2.6;
  if (t === 8) return 0.14;
  if (t === 4 || t === 5 || t === 6 || t === 7) return 0.48;
  const neHill = ci > 175 && ri > 20 && ri < 66 ? 4.2 * Math.sin((ci - 175) * 0.08) * Math.sin((ri - 20) * 0.07) : 0;
  const f = sampleTerrainField(c, r);
  return 0.56 + Math.max(0, f.elevation * 0.95 + neHill);
}
function vertexHeight(vc, vr) {
  let sum = 0;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) sum += getTerrainHeight(vc + dc, vr + dr);
  return sum / 9;
}
const heights = [];
for (let r = 0; r <= ROWS; r++) {
  const row = [];
  for (let c = 0; c <= COLS; c++) row.push(Math.round(vertexHeight(c, r) * 1000) / 1000);
  heights.push(row);
}
const hPath = path.join(root, 'unity-project', 'Assets', 'Data', 'terrain_heights.json');
fs.writeFileSync(hPath, JSON.stringify({ cols: COLS, rows: ROWS, heights }));

console.log(`Baked ${path.basename(pngPath)} (${W}x${H}, ${(fs.statSync(pngPath).size / 1024).toFixed(0)} KB) and terrain_heights.json (${COLS + 1}x${ROWS + 1})`);
