// Milestone 1 unit tests: EventBus, Spatial Hash OBB Collision, Surface Layers, World Adapter.
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createEventBus } from "../src/core/eventBus.js";
import { circleIntersectsOBB, createCollisionWorld } from "../src/world/collision.js";
import { createWorldAdapter } from "../src/world/worldData.js";

// 1. EventBus
{
  const bus = createEventBus();
  const seen = [];
  const off = bus.on("ping", x => seen.push(x));
  bus.emit("ping", 1);
  bus.emit("ping", 2);
  off();
  bus.emit("ping", 3);
  assert.deepEqual(seen, [1, 2], "EventBus subscribe/emit/unsubscribe failed");
  bus.clear();
  console.log("PASS: eventBus");
}

// 2. Rotated OBB math (Three.js rotation.y convention)
{
  // Wide box (halfW=10, halfD=2) rotated 90 deg CCW -> becomes tall along Z (halfW_eff=2, halfD_eff=10)
  const rotY = Math.PI / 2;
  const obb = { cx: 0, cz: 0, halfW: 10, halfD: 2, rotY, cos: Math.cos(rotY), sin: Math.sin(rotY) };
  assert.equal(circleIntersectsOBB(0, 8, 1, obb), true, "Point along rotated Z should hit");
  assert.equal(circleIntersectsOBB(0, -8, 1, obb), true, "Point along negative rotated Z should hit");
  assert.equal(circleIntersectsOBB(8, 0, 1, obb), false, "Point along unrotated X should miss after 90 deg rot");
  console.log("PASS: circleIntersectsOBB (90 deg rotation)");
}

// 3. Spatial hash grid + circle props + slide + water + surface layers
{
  const waterFn = (x, z) => x > 100;
  const baseGround = () => 0.5;
  const col = createCollisionWorld({ cellSize: 32, isWater: waterFn, baseGroundY: baseGround });
  col.addOBB({ id: "b1", cx: 20, cz: 20, halfW: 8, halfD: 8, rotY: 0, tag: "building" });
  col.addOBB({ id: "rot", cx: 60, cz: 20, halfW: 10, halfD: 3, rotY: 0.24, tag: "building" });
  col.addCircle({ id: "tree1", cx: 40, cz: 50, radius: 1.0, tag: "tree" });
  col.registerSurfaceLayer({
    id: "bridge",
    minX: 10, maxX: 30, minZ: 70, maxZ: 90,
    heightFn: () => 9.0
  });

  assert.equal(col.collidesBuilding(20, 20, 1), true);
  assert.equal(col.collidesBuilding(40, 50, 1), false, "Tree should not match building filter");
  assert.equal(col.collidesStatic(40, 50, 0.5), true, "Tree should match static collider");
  assert.equal(col.isBlocked(105, 0, 1), true, "Water should block");
  assert.equal(col.canTravel(95, 0, 105, 0, 1), false, "Swept check must block crossing into water");

  // Smooth wall slide along building west wall (wall is at x = 12)
  const slide = col.resolveSlide(10, 20, 13, 25, 1.0);
  assert.equal(slide.collided, true);
  assert.equal(slide.x, 10, "Should slide along Z keeping safe X");
  assert.equal(slide.z, 25, "Should advance along free Z axis");

  // Surface layer: under bridge stays on ground, above bridge snaps to deck
  assert.equal(col.getSurfaceHeightAt(20, 80, 1.0), 0.5);
  assert.equal(col.getSurfaceHeightAt(20, 80, 9.5), 9.0);
  console.log("PASS: spatial hash collision + slide + surface layers");
}

// 4. WorldAdapter coordinate unification against real world-data.js
{
  const sandbox = { window: {}, console };
  const worldCode = fs.readFileSync(new URL("../world-data.js", import.meta.url), "utf8");
  vm.runInNewContext(worldCode, sandbox);
  const W = createWorldAdapter(sandbox.window.GAME_WORLD);

  assert.equal(W.TILE_M, 16);
  assert.equal(W.WORLD_W, 240 * 16);
  assert.equal(W.WORLD_D, 135 * 16);
  assert.equal(W.buildings.length, 63);
  assert.equal(W.isWater(62 * 16, 97 * 16), true, "Shinay Lake center must be water in meter space");
  assert.equal(W.getDistrictAt(144 * 16, 68 * 16), "Gandhidham");
  assert.equal(W.getDistrictAt(108 * 16, 68 * 16), "Adipur");
  assert.equal(W.getDistrictAt(100 * 16, 35 * 16), "GIDC");

  const col = createCollisionWorld({ isWater: W.isWater, baseGroundY: W.groundY });
  col.registerBuildings(W.buildings);
  const airport = W.buildings.find(b => b.id === "ixy_terminal");
  assert.ok(airport && airport.rotY === 0.24);
  assert.equal(col.collidesBuilding(airport.cx, airport.cz, 1.0), true);
  // Oslo Circle spawn must be clear
  assert.equal(col.isBlocked(136 * 16, 68 * 16, 2.6), false);
  const stats = col.getStats();
  assert.ok(stats.staticCount > 55 && stats.cellCount > 50);
  console.log("PASS: worldAdapter + real world collision stats:", stats);
}

console.log("\nALL MILESTONE 1 UNIT TESTS PASSED.");
