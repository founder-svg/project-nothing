// Unified meter-scale adapter over window.GAME_WORLD (game-3d/world-data.js).
// Standardizes all gameplay and rendering coordinates to 1 world unit = 1 meter (TILE_M = 16).
import { TILE_M } from "../core/config.js";
import { sampleTerrainField } from "./terrainNoise.js";

export function createWorldAdapter(rawWorld) {
  if (!rawWorld) throw new Error("window.GAME_WORLD is not defined");

  const { COLS, ROWS, TILE_SIZE, tiles, buildings, VECTOR_PATHS } = rawWorld;
  const WORLD_W = COLS * TILE_M;
  const WORLD_D = ROWS * TILE_M;
  const LEGACY_TO_M = TILE_M / TILE_SIZE;

  // Convert building footprints to unified meter-scale descriptors (centered OBB metadata included).
  const buildingsM = buildings.map((b, idx) => {
    const w = b.tw * TILE_M;
    const d = b.th * TILE_M;
    const cx = (b.tx + b.tw * 0.5) * TILE_M;
    const cz = (b.ty + b.th * 0.5) * TILE_M;
    return {
      ...b,
      idx,
      cx,
      cz,
      w,
      d,
      // Visual geometry uses 0.88 of tile footprint for solid buildings; keep collider matched closely.
      colHalfW: w * 0.45,
      colHalfD: d * 0.45,
      rotY: b.rotY || 0
    };
  });

  function tileAt(wx, wz) {
    const c = Math.floor(wx / TILE_M);
    const r = Math.floor(wz / TILE_M);
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return 2; // Ocean out of bounds
    return tiles[r][c];
  }

  function isWater(wx, wz) {
    return tileAt(wx, wz) === 2;
  }

  function getDistrictAt(wx, wz) {
    return rawWorld.getDistrictAt(wx / LEGACY_TO_M, wz / LEGACY_TO_M);
  }

  function getTerrainHeight(c, r) {
    const ci = Math.max(0, Math.min(COLS - 1, Math.round(c)));
    const ri = Math.max(0, Math.min(ROWS - 1, Math.round(r)));
    const t = tiles[ri][ci];
    if (t === 2) return -2.6;
    if (t === 8) return 0.14;
    if (t === 4 || t === 5 || t === 6 || t === 7) return 0.48;
    const neHill =
      ci > 175 && ri > 20 && ri < 66
        ? 4.2 * Math.sin((ci - 175) * 0.08) * Math.sin((ri - 20) * 0.07)
        : 0;
    const field = sampleTerrainField(c, r);
    return 0.56 + Math.max(0, field.elevation * 0.95 + neHill);
  }

  function vertexHeight(vc, vr) {
    let hSum = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        hSum += getTerrainHeight(vc + dc, vr + dr);
      }
    }
    return hSum / 9;
  }

  function surfaceHeightAt(wx, wz) {
    const gx = Math.max(0, Math.min(COLS, wx / TILE_M));
    const gz = Math.max(0, Math.min(ROWS, wz / TILE_M));
    const x0 = Math.floor(gx);
    const z0 = Math.floor(gz);
    const x1 = Math.min(COLS, x0 + 1);
    const z1 = Math.min(ROWS, z0 + 1);
    const fx = gx - x0;
    const fz = gz - z0;
    const h00 = vertexHeight(x0, z0);
    const h10 = vertexHeight(x1, z0);
    const h01 = vertexHeight(x0, z1);
    const h11 = vertexHeight(x1, z1);
    return (h00 * (1 - fx) + h10 * fx) * (1 - fz) + (h01 * (1 - fx) + h11 * fx) * fz;
  }

  function groundY(wx, wz) {
    return Math.max(0.48, surfaceHeightAt(wx, wz) + 0.08);
  }

  function findNearestBuilding(wx, wz) {
    let nearest = null;
    let bestSq = Infinity;
    for (const b of buildingsM) {
      const dx = b.cx - wx;
      const dz = b.cz - wz;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestSq) {
        bestSq = dSq;
        nearest = b;
      }
    }
    return nearest;
  }

  return {
    COLS,
    ROWS,
    TILE_M,
    WORLD_W,
    WORLD_D,
    tiles,
    buildings: buildingsM,
    rawBuildings: buildings,
    VECTOR_PATHS,
    tileAt,
    isWater,
    getDistrictAt,
    getTerrainHeight,
    vertexHeight,
    surfaceHeightAt,
    groundY,
    findNearestBuilding
  };
}
