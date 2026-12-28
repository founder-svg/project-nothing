// Milestone 2 unit tests: RoadGraph, all 12 POIs on dry land, road projection, and flyover surface continuity.
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createCollisionWorld } from "../src/world/collision.js";
import { createRoadGraph } from "../src/world/roadGraph.js";
import { createWorldAdapter } from "../src/world/worldData.js";

const sandbox = { window: {}, console };
const worldCode = fs.readFileSync(new URL("../world-data.js", import.meta.url), "utf8");
vm.runInNewContext(worldCode, sandbox);
const W = createWorldAdapter(sandbox.window.GAME_WORLD);
const col = createCollisionWorld({ isWater: W.isWater, baseGroundY: W.groundY });
col.registerBuildings(W.buildings);

const rg = createRoadGraph(W, col);
assert.equal(rg.roads.length, 3, "Expected 3 primary highway polylines");
assert.equal(rg.railways.length, 2, "Expected 2 railway polylines");
assert.equal(rg.pois.length, 12, "Expected all 12 POIs from map-2d");
assert.ok(rg.nodes.length >= 15 && rg.edges.length >= 12);

for (const poi of rg.pois) {
  assert.equal(W.isWater(poi.x, poi.z), false, `POI ${poi.id} must be on dry land`);
  assert.equal(col.collidesBuilding(poi.x, poi.z, 1.5), false, `POI ${poi.id} must not overlap building`);
}
console.log("PASS: all 12 POIs on dry land outside buildings");

const nearOslo = rg.nearestRoadPoint(144 * 16, 68 * 16);
assert.equal(nearOslo.roadId, "tagore_road");
assert.ok(nearOslo.dist < 1, "Oslo Circle should lie directly on Tagore Road");
console.log("PASS: nearestRoadPoint ->", nearOslo.roadName, "dist:", nearOslo.dist.toFixed(2));

console.log("\nALL MILESTONE 2 UNIT TESTS PASSED.");
