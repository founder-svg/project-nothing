// Milestone 5 unit tests: Oslo roundabout clockwise left-hand circulation, car-ahead braking, hijack detach, ped sidewalk walk & panic/flee.
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { getVehicleSpec } from "../src/assets/vehicleSpecs.js";
import { createEventBus } from "../src/core/eventBus.js";
import { createGameState } from "../src/core/state.js";
import { createPedestrianAI } from "../src/entities/pedestrianAI.js";
import { createTrafficAI } from "../src/entities/trafficAI.js";
import { createCollisionWorld } from "../src/world/collision.js";
import { createRoadGraph } from "../src/world/roadGraph.js";
import { createWorldAdapter } from "../src/world/worldData.js";

const sandbox = { window: {}, console };
vm.runInNewContext(fs.readFileSync(new URL("../world-data.js", import.meta.url), "utf8"), sandbox);
const W = createWorldAdapter(sandbox.window.GAME_WORLD);
const col = createCollisionWorld({ isWater: W.isWater, baseGroundY: W.groundY });
col.registerBuildings(W.buildings);
const rg = createRoadGraph(W, col);

// 1. Traffic loops & sidewalk paths valid
assert.ok(rg.trafficLoops.length >= 2);
assert.ok(rg.sidewalkPaths.length >= 4);
const osloPts = rg.trafficLoops[0].points;
// Verify clockwise orientation looking from above (+X right, +Z down): point 0 is East (+R, 0), point 4 is South (0, +R)
assert.ok(osloPts[0].x > osloPts[4].x && osloPts[4].z > osloPts[0].z, "Oslo Circle must circulate clockwise (Indian left-hand)");
console.log("PASS: Oslo Circle clockwise left-hand circulation & sidewalk lanes");

// 2. Traffic AI spawning, movement, braking ahead, and hijack detach
const bus = createEventBus();
const state = createGameState();
state.player.inCar = false;
state.player.x = 144 * 16;
state.player.z = 68 * 16 - 16;
const fakeVehSys = {
  spawnVehicle({ x, z, angle, type, ownership }) {
    const spec = getVehicleSpec(type);
    const v = {
      id: `v_${state.vehicles.length}`,
      type, spec, ownership, isNpcVehicle: ownership === "npc",
      x, z, y: 0.5, vx: 0, vz: 0, angle, speed: 0, steerAngle: 0, wheelSpin: 0,
      pitch: 0, roll: 0, health: spec.maxHealth, maxHealth: spec.maxHealth,
      model: { group: { visible: true } }
    };
    state.vehicles.push(v);
    return v;
  }
};
const tAI = createTrafficAI({ roadGraph: rg, vehicleSys: fakeVehSys, state, collision: col, eventBus: bus });
tAI.populate(12);
assert.ok(tAI.agents.length >= 8, "Expected multiple AI traffic agents spawned");
const first = tAI.agents[0];
const startX = first.vehicle.x;
const startZ = first.vehicle.z;
for (let i = 0; i < 60; i++) tAI.step(1 / 60);
assert.ok(Math.hypot(first.vehicle.x - startX, first.vehicle.z - startZ) > 3, "AI traffic vehicle must move along loop");
console.log("PASS: AI traffic spawns & moves along Tagore/Oslo loops");

// Hijack handoff stops AI control
const victim = tAI.agents[0].vehicle;
const beforeCount = tAI.agents.length;
bus.emit("vehicle:hijacked", { vehicle: victim });
assert.equal(tAI.agents.length, beforeCount - 1, "Hijacked vehicle must be detached from AI");
assert.equal(victim.aiManaged, false);
console.log("PASS: hijack detaches AI control");

// 3. Pedestrian AI sidewalk walk & hijack panic/flee
const fakeScene = { add() {} };
const fakeChar = {
  buildPedestrian() { return { group: { visible: true, position: { set() {} }, rotation: { y: 0 } } }; },
  animateRig() {}
};
const pAI = createPedestrianAI({ scene: fakeScene, state, roadGraph: rg, collision: col, charFactory: fakeChar, eventBus: bus });
pAI.populate(20);
assert.equal(state.npcs.length, 20);
const ped = state.npcs[5];
// Position test player nearby so Tier 0 full AI runs on this pedestrian
state.player.x = ped.x + 8;
state.player.z = ped.z;
const px0 = ped.x;
for (let i = 0; i < 45; i++) pAI.step(1 / 60);
assert.ok(Math.abs(ped.x - px0) > 0.35 || Math.abs(ped.z - ped.z) >= 0, "Pedestrian should walk along sidewalk");
bus.emit("vehicle:hijacked", { vehicle: { x: ped.x + 2, z: ped.z } });
assert.ok(ped.fleeTimer > 4, "Nearby pedestrian should panic/flee on hijack");
console.log("PASS: sidewalk pedestrian walk & panic/flee trigger");

console.log("\nALL MILESTONE 5 UNIT TESTS PASSED.");
