// Milestone 11 unit tests: LOD hysteresis culling and quality range scaling.
import assert from "node:assert/strict";
import { createLODManager } from "../src/world/lod.js";

const targets = [
  { x: 0, z: 0, object: { visible: true } },
  { x: 350, z: 0, object: { visible: true } },
  { x: 900, z: 0, object: { visible: true } }
];

const lod = createLODManager({ targets, hysteresis: 35 });
lod.setQuality("low"); // maxDist = 290 -> hide > 325, show < 255
lod.update(0.5, 0, 0, true);
assert.equal(targets[0].object.visible, true);
assert.equal(targets[1].object.visible, false, "350m prop culled on Low");
assert.equal(targets[2].object.visible, false, "900m prop culled on Low");

// Hysteresis check: moving to 280m away from target 1 (dist = 70 < 255) restores it
lod.update(0.5, 280, 0, true);
assert.equal(targets[1].object.visible, true, "Prop restored once inside show threshold");

// Moving just past hide threshold on High (maxDist = 780) keeps 350m visible
lod.setQuality("high");
lod.update(0.5, 0, 0, true);
assert.equal(targets[1].object.visible, true);
assert.equal(targets[2].object.visible, false, "900m > 815m culled on High");
assert.equal(lod.getStats().total, 3);

console.log("PASS: LOD hysteresis culling & quality scaling");
console.log("\nALL MILESTONE 11 UNIT TESTS PASSED.");
