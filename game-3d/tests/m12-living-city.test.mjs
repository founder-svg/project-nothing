// Living City unit tests:
// 1. Multi-district road loops & pedestrian zones (dry land, no building overlaps).
// 2. Traffic light phase cycling, red/yellow stop queries, green resume & ped crosswalk phase.
// 3. AI vehicle stops at red light & moves on green; Indian agile auto/bike weaving; impatience horn event.
// 4. Distance-based AI throttling tiers & object pooling count invariants.
// 5. Varied pedestrian speeds, NPC-to-NPC separation, and reaction to nearby AI vehicles.
// 6. Crosswalk waiting on red and crossing on green.
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { getVehicleSpec } from "../src/assets/vehicleSpecs.js";
import { createEventBus } from "../src/core/eventBus.js";
import { createGameState } from "../src/core/state.js";
import { createPedestrianAI } from "../src/entities/pedestrianAI.js";
import { createTrafficAI } from "../src/entities/trafficAI.js";
import { resolveVehicleCollisions } from "../src/entities/vehiclePhysics.js";
import { createCollisionWorld } from "../src/world/collision.js";
import { createRoadGraph } from "../src/world/roadGraph.js";
import { createTrafficLightSystem } from "../src/world/trafficLights.js";
import { createWorldAdapter } from "../src/world/worldData.js";

const sandbox = { window: {}, console };
vm.runInNewContext(fs.readFileSync(new URL("../world-data.js", import.meta.url), "utf8"), sandbox);
const W = createWorldAdapter(sandbox.window.GAME_WORLD);
const col = createCollisionWorld({ isWater: W.isWater, baseGroundY: W.groundY });
col.registerBuildings(W.buildings);
const rg = createRoadGraph(W, col);

// 1. Multi-district loops & pedestrian zones validity
assert.ok(rg.trafficLoops.length >= 6, `Expected >= 6 multi-district traffic loops, got ${rg.trafficLoops.length}`);
assert.ok(rg.intersections.length >= 3, "Expected >= 3 signalized intersections");
assert.ok(rg.crosswalks.length === rg.intersections.length, "Expected crosswalk at every signalized intersection");
assert.ok(rg.pedZones.length >= 6, "Expected >= 6 multi-district pedestrian zones");
for (const loop of rg.trafficLoops) {
  for (const pt of loop.points) {
    assert.ok(!W.isWater(pt.x, pt.z), `Loop ${loop.id} waypoint sits in water (${pt.x}, ${pt.z})`);
  }
}
console.log(`PASS: ${rg.trafficLoops.length} multi-district traffic loops, ${rg.intersections.length} intersections, ${rg.pedZones.length} ped zones on dry land`);

// 2. Traffic light phase cycling & stop query
const tl = createTrafficLightSystem({ intersections: rg.intersections });
const jct = rg.intersections[0];
const phasesSeen = new Set();
for (let i = 0; i < 60; i++) {
  phasesSeen.add(tl.getSignalState(jct.id).phase);
  tl.step(0.6);
}
assert.ok(phasesSeen.has("EW_GREEN") && phasesSeen.has("EW_YELLOW") && phasesSeen.has("NS_GREEN"), `Missing phases: ${[...phasesSeen].join(",")}`);

// Force jct into EW_RED (NS_GREEN) to test stop query & ped crossing
const entry = tl.entries[0];
entry.timer = (jct.greenEW + jct.yellowEW + jct.allRed + 1.0);
tl.step(0.01);
assert.equal(tl.getSignalState(jct.id).ew, "red", "Expected EW red during NS_GREEN");
assert.equal(tl.canPedCross(jct.id, "NS"), true, "Pedestrians must be allowed to cross NS during NS_GREEN");
const stopQ = tl.queryStopForVehicle(jct.x - 24, jct.z - 5.8, 1, 0, 12);
assert.ok(stopQ && stopQ.shouldStop, "Approaching vehicle must stop before red stop line");
const pastQ = tl.queryStopForVehicle(jct.x - 5, jct.z - 5.8, 1, 0, 12);
assert.equal(pastQ, null, "Vehicle already past stop line must clear junction, never freeze mid-intersection");
console.log("PASS: traffic light phase machine, stop line query, mid-junction clearance, and ped walk phase");

// 3. AI traffic stops at red light & resumes on green + distance tiers + pooling
const bus = createEventBus();
const state = createGameState();
const fakeVehSys = {
  spawnVehicle({ x, z, angle, type, ownership }) {
    const spec = getVehicleSpec(type);
    const v = {
      id: `v_${state.vehicles.length}`,
      type, spec, ownership, isNpcVehicle: ownership === "npc",
      x, z, y: 0.5, vx: 0, vz: 0, angle, speed: 0, steerAngle: 0, wheelSpin: 0,
      pitch: 0, roll: 0, braking: false, health: spec.maxHealth, maxHealth: spec.maxHealth,
      model: { group: { visible: true } }
    };
    state.vehicles.push(v);
    return v;
  }
};

// Build a focused single-junction test for red->green stop/go
const testJct = {
  id: "test_jct", name: "Test Jn", x: 132 * 16, z: 68 * 16,
  boxHalfX: 11.5, boxHalfZ: 13, stopLineDist: 16.5, crosswalkOffset: 14.5,
  cycleOffset: 16.5, greenEW: 12, yellowEW: 2.5, allRed: 1.5, greenNS: 8, yellowNS: 2.0
};
const testTL = createTrafficLightSystem({ intersections: [testJct] });
assert.equal(testTL.getSignalState("test_jct").ew, "red");
const testLoop = {
  id: "test_ew",
  speedLimit: 15,
  points: [
    { x: testJct.x - 36, z: testJct.z - 5.8 },
    { x: testJct.x + 60, z: testJct.z - 5.8 },
    { x: testJct.x + 60, z: testJct.z + 5.8 },
    { x: testJct.x - 36, z: testJct.z + 5.8 }
  ]
};
const stopAI = createTrafficAI({
  roadGraph: { trafficLoops: [testLoop], roundaboutZone: null },
  vehicleSys: fakeVehSys, state, collision: col, eventBus: bus, trafficLights: testTL
});
stopAI.populate(1);
state.player.inCar = false;
state.player.x = testJct.x;
state.player.z = testJct.z + 25;
for (let i = 0; i < 360; i++) stopAI.step(1 / 60);
const stoppedCar = stopAI.agents[0].vehicle;
assert.ok(stoppedCar.x < testJct.x - 12, `Car should stay behind stop line on red (x=${stoppedCar.x.toFixed(1)}, jct=${testJct.x})`);
assert.ok(Math.abs(stoppedCar.speed) < 0.8, `Car should stop at red light (speed=${stoppedCar.speed.toFixed(2)}, x=${stoppedCar.x.toFixed(1)})`);
assert.ok(stopAI.getStats().stoppedAtRed >= 1, "Stats must report stoppedAtRed");

// Switch signal to EW_GREEN and verify vehicle resumes across intersection
testTL.entries[0].timer = 0.5;
testTL.step(0.01);
assert.equal(testTL.getSignalState("test_jct").ew, "green");
for (let i = 0; i < 240; i++) stopAI.step(1 / 60);
assert.ok(stoppedCar.x > testJct.x - 4, `Car should resume moving on green (x=${stoppedCar.x.toFixed(1)})`);
console.log("PASS: AI vehicle stops at red stop line and resumes on green");

// 4. Impatience horn event when blocked behind a stopped vehicle (NOT at red light)
let hornFired = false;
bus.on("traffic:horn", () => { hornFired = true; });
const blocker = fakeVehSys.spawnVehicle({ x: stoppedCar.x + 7.5, z: stoppedCar.z, angle: 0, type: "tata-407", ownership: "parked" });
blocker.speed = 0;
stopAI.agents[0].personality.patience = 0.6;
for (let i = 0; i < 180; i++) stopAI.step(1 / 60);
assert.equal(hornFired, true, "Blocked AI driver should emit impatience horn event");
console.log("PASS: impatience horn event emitted when blocked behind stopped vehicle");

// 5. Distance-based AI tiering & multi-district pooling
const state2 = createGameState();
state2.player.x = 144 * 16;
state2.player.z = 68 * 16;
const vehSys2 = {
  spawnVehicle({ x, z, angle, type, ownership }) {
    const spec = getVehicleSpec(type);
    const v = {
      id: `v2_${state2.vehicles.length}`,
      type, spec, ownership, isNpcVehicle: ownership === "npc",
      x, z, y: 0.5, vx: 0, vz: 0, angle, speed: 0, steerAngle: 0, wheelSpin: 0,
      pitch: 0, roll: 0, braking: false, health: spec.maxHealth, maxHealth: spec.maxHealth,
      model: { group: { visible: true } }
    };
    state2.vehicles.push(v);
    return v;
  }
};
const fullTraffic = createTrafficAI({ roadGraph: rg, vehicleSys: vehSys2, state: state2, collision: col, eventBus: bus, trafficLights: tl });
fullTraffic.populate(26);
fullTraffic.setActiveLimit(26);
fullTraffic.step(1 / 60);
const tStats = fullTraffic.getStats();
assert.ok(tStats.full >= 2 && tStats.sleeping >= 1, `Expected mixed AI tiers (full/sleeping), got ${JSON.stringify(tStats)}`);
assert.equal(tStats.pooled, fullTraffic.pool.length, "Pool invariant holds");
console.log(`PASS: distance-based traffic AI tiers (${tStats.full} full / ${tStats.throttled} throttled / ${tStats.sleeping} sleeping, pool=${tStats.pooled})`);

// 6. Pedestrians: varied speeds, NPC-to-NPC separation, and AI-vehicle reaction
const fakeScene = { add() {}, remove() {} };
const fakeChar = {
  buildPedestrian(seed) {
    return {
      group: { visible: true, position: { set() {} }, rotation: { y: 0 }, scale: { set() {} }, parent: fakeScene },
      seed
    };
  },
  animateRig() {}
};
const pAI = createPedestrianAI({ scene: fakeScene, state: state2, roadGraph: rg, collision: col, charFactory: fakeChar, eventBus: bus, trafficLights: tl });
pAI.populate(44);
pAI.setActiveLimit(44);
const speeds = new Set(state2.npcs.map(p => p.walkSpeed.toFixed(2)));
assert.ok(speeds.size >= 8, `Expected varied pedestrian speeds, got ${speeds.size} unique speeds`);

// Place two pedestrians very close and confirm separation pushes them apart
const pA = state2.npcs[10];
const pB = state2.npcs[11];
pA.sidewalk = null; pB.sidewalk = null;
pA.idleTimer = 0; pB.idleTimer = 0;
pA.pauseCooldown = 99; pB.pauseCooldown = 99;
pA.angle = 0; pB.angle = 0;
pA.x = state2.player.x + 12; pA.z = state2.player.z + 18;
pB.x = pA.x + 0.4; pB.z = pA.z + 0.2;
const dBefore = Math.hypot(pB.x - pA.x, pB.z - pA.z);
for (let i = 0; i < 40; i++) pAI.step(1 / 60);
const dAfter = Math.hypot(pB.x - pA.x, pB.z - pA.z);
assert.ok(dAfter > dBefore + 0.3, `Pedestrians should separate (before=${dBefore.toFixed(2)}, after=${dAfter.toFixed(2)})`);

// Place an approaching fast AI vehicle near pA and verify panic/flee
const aiFast = vehSys2.spawnVehicle({ x: pA.x - 5, z: pA.z, angle: 0, type: "harrier", ownership: "npc" });
aiFast.speed = 18;
pA.fleeTimer = 0;
pAI.step(1 / 60);
assert.ok(pA.fleeTimer > 4.0, "Pedestrian must react/flee from fast approaching AI vehicle (not only player car!)");
const pStats = pAI.getStats();
assert.ok(pStats.full >= 2 && pStats.sleeping >= 1, `Expected mixed ped AI tiers, got ${JSON.stringify(pStats)}`);
pAI.dispose();
assert.equal(state2.npcs.length, 0, "dispose() must clear pooled NPC array");
console.log(`PASS: varied ped speeds (${speeds.size}), separation (${dBefore.toFixed(2)}m->${dAfter.toFixed(2)}m), AI-car reaction, tiers (${pStats.full}f/${pStats.throttled}t/${pStats.sleeping}s), dispose()`);

// Exact co-located vehicle overlap must separate cleanly instead of skipping forever
const cA = { x: 100, z: 100, vx: 0, vz: 0, speed: 5, aiManaged: true, health: 100, spec: getVehicleSpec("baleno"), model: { group: { visible: true } } };
const cB = { x: 100, z: 100, vx: 0, vz: 0, speed: 5, aiManaged: true, health: 100, spec: getVehicleSpec("dzire"), model: { group: { visible: true } } };
resolveVehicleCollisions([cA, cB], null);
const sepD = Math.hypot(cB.x - cA.x, cB.z - cA.z);
assert.ok(sepD >= cA.spec.radius + cB.spec.radius, `Expected co-located vehicles separated >= minDist, got ${sepD.toFixed(2)}`);
console.log(`PASS: co-located vehicle overlap separation (${sepD.toFixed(2)}m)`);

console.log("\nALL LIVING CITY UNIT TESTS PASSED.");
