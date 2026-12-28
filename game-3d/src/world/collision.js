// 2D Spatial Hash Collision Engine supporting:
// - Oriented Bounding Boxes (OBBs) for rotated buildings (Three.js rotation.y convention)
// - Circular static props (trees, streetlamps, monuments, rocks, flyover piers)
// - Swept movement checks, smooth wall sliding, water blocking
// - Multi-height surface layers (flyover decks, future ramps/bridges)
import { COLLISION_CELL_M, TILE_M } from "../core/config.js";

function cellKey(cx, cz) {
  return `${cx},${cz}`;
}

export function circleIntersectsOBB(px, pz, radius, obb) {
  const dx = px - obb.cx;
  const dz = pz - obb.cz;
  // Inverse of Three.js Y-rotation: wx = lx*cos + lz*sin, wz = -lx*sin + lz*cos
  const lx = dx * obb.cos - dz * obb.sin;
  const lz = dx * obb.sin + dz * obb.cos;
  const clampedX = Math.max(-obb.halfW, Math.min(obb.halfW, lx));
  const clampedZ = Math.max(-obb.halfD, Math.min(obb.halfD, lz));
  const ox = lx - clampedX;
  const oz = lz - clampedZ;
  return ox * ox + oz * oz < radius * radius;
}

export function createCollisionWorld({ cellSize = COLLISION_CELL_M, isWater = () => false, baseGroundY = () => 0 } = {}) {
  const buckets = new Map();
  const staticShapes = [];
  const surfaceLayers = [];
  let queryStamp = 0;

  function insertIntoCells(shape, minX, minZ, maxX, maxZ) {
    const x0 = Math.floor(minX / cellSize);
    const z0 = Math.floor(minZ / cellSize);
    const x1 = Math.floor(maxX / cellSize);
    const z1 = Math.floor(maxZ / cellSize);
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const key = cellKey(x, z);
        let arr = buckets.get(key);
        if (!arr) {
          arr = [];
          buckets.set(key, arr);
        }
        arr.push(shape);
      }
    }
  }

  function addOBB({ id, cx, cz, halfW, halfD, rotY = 0, tag = "building" }) {
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const extX = Math.abs(halfW * cos) + Math.abs(halfD * sin);
    const extZ = Math.abs(halfW * sin) + Math.abs(halfD * cos);
    const shape = { kind: "obb", id, cx, cz, halfW, halfD, rotY, cos, sin, tag, _stamp: 0 };
    staticShapes.push(shape);
    insertIntoCells(shape, cx - extX, cz - extZ, cx + extX, cz + extZ);
    return shape;
  }

  function addCircle({ id, cx, cz, radius, tag = "prop" }) {
    const shape = { kind: "circle", id, cx, cz, radius, tag, _stamp: 0 };
    staticShapes.push(shape);
    insertIntoCells(shape, cx - radius, cz - radius, cx + radius, cz + radius);
    return shape;
  }

  function registerBuildings(buildingsM) {
    for (const b of buildingsM) {
      if (b.passable) continue;
      addOBB({
        id: b.id,
        cx: b.cx,
        cz: b.cz,
        halfW: b.colHalfW,
        halfD: b.colHalfD,
        rotY: b.rotY || 0,
        tag: "building"
      });
    }
  }

  // Register elevated surfaces (e.g., flyover decks or sloped ramps).
  // heightFn(wx, wz) returns deck elevation Y if inside footprint, or null otherwise.
  function registerSurfaceLayer({ id, minX, maxX, minZ, maxZ, heightFn }) {
    surfaceLayers.push({ id, minX, maxX, minZ, maxZ, heightFn });
  }

  function getSurfaceHeightAt(wx, wz, currentY = null) {
    const base = baseGroundY(wx, wz);
    if (surfaceLayers.length === 0 || currentY === null) return base;
    let best = base;
    for (const layer of surfaceLayers) {
      if (wx < layer.minX || wx > layer.maxX || wz < layer.minZ || wz > layer.maxZ) continue;
      const h = layer.heightFn(wx, wz);
      if (h !== null && h <= currentY + 2.2 && h > best) {
        best = h;
      }
    }
    return best;
  }

  function queryShapes(wx, wz, radius, filterTag = null) {
    const stamp = ++queryStamp;
    const x0 = Math.floor((wx - radius) / cellSize);
    const z0 = Math.floor((wz - radius) / cellSize);
    const x1 = Math.floor((wx + radius) / cellSize);
    const z1 = Math.floor((wz + radius) / cellSize);
    const hits = [];

    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const arr = buckets.get(cellKey(x, z));
        if (!arr) continue;
        for (const s of arr) {
          if (s._stamp === stamp) continue;
          s._stamp = stamp;
          if (filterTag && s.tag !== filterTag) continue;
          if (s.kind === "obb") {
            if (circleIntersectsOBB(wx, wz, radius, s)) hits.push(s);
          } else {
            const dx = wx - s.cx;
            const dz = wz - s.cz;
            const r = radius + s.radius;
            if (dx * dx + dz * dz < r * r) hits.push(s);
          }
        }
      }
    }
    return hits;
  }

  function collidesStatic(wx, wz, radius, filterTag = null) {
    return queryShapes(wx, wz, radius, filterTag).length > 0;
  }

  function collidesBuilding(wx, wz, radius) {
    return collidesStatic(wx, wz, radius, "building");
  }

  function isBlocked(wx, wz, radius, opts = {}) {
    if (!opts.allowWater && isWater(wx, wz)) return true;
    return collidesStatic(wx, wz, radius);
  }

  function canTravel(fromX, fromZ, toX, toZ, radius, opts = {}) {
    const dist = Math.hypot(toX - fromX, toZ - fromZ);
    const steps = Math.max(1, Math.ceil(dist / (TILE_M * 0.25)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const x = fromX + (toX - fromX) * t;
      const z = fromZ + (toZ - fromZ) * t;
      if (isBlocked(x, z, radius, opts)) return false;
    }
    return true;
  }

  // Smooth axis-separated wall slide for player/NPC movement.
  function resolveSlide(fromX, fromZ, toX, toZ, radius, opts = {}) {
    if (canTravel(fromX, fromZ, toX, toZ, radius, opts)) {
      return { x: toX, z: toZ, collided: false };
    }
    if (canTravel(fromX, fromZ, toX, fromZ, radius, opts)) {
      return { x: toX, z: fromZ, collided: true };
    }
    if (canTravel(fromX, fromZ, fromX, toZ, radius, opts)) {
      return { x: fromX, z: toZ, collided: true };
    }
    return { x: fromX, z: fromZ, collided: true };
  }

  function findSafeLandNear(cx, cz, radius = 2.0, maxTiles = 12) {
    if (!isBlocked(cx, cz, radius)) return [cx, cz];
    for (let rad = 1; rad <= maxTiles; rad++) {
      let best = null;
      let bestD = Infinity;
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
          const x = cx + dc * TILE_M;
          const z = cz + dr * TILE_M;
          if (!isBlocked(x, z, radius)) {
            const d = dc * dc + dr * dr;
            if (d < bestD) {
              bestD = d;
              best = [x, z];
            }
          }
        }
      }
      if (best) return best;
    }
    return [cx, cz];
  }

  function getStats() {
    return {
      staticCount: staticShapes.length,
      cellCount: buckets.size,
      surfaceLayerCount: surfaceLayers.length
    };
  }

  return {
    addOBB,
    addCircle,
    registerBuildings,
    registerSurfaceLayer,
    getSurfaceHeightAt,
    queryShapes,
    collidesStatic,
    collidesBuilding,
    isBlocked,
    canTravel,
    resolveSlide,
    findSafeLandNear,
    getStats
  };
}
