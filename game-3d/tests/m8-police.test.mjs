// Milestone 8 unit tests: wanted escalation, restricted zones, officer spawn/damage, LOS escape cooldown, clearWanted & Busted respawn.
import assert from "node:assert/strict";
import { createEventBus } from "../src/core/eventBus.js";
import { createGameState } from "../src/core/state.js";
import { checkRestrictedZone, createPoliceAI } from "../src/entities/policeAI.js";
import { createCollisionWorld } from "../src/world/collision.js";

// 1. Restricted zone detection
assert.ok(checkRestrictedZone(165 * 16, 100 * 16)?.id === "kandla_port_restricted");
assert.ok(checkRestrictedZone(140 * 16, 32 * 16)?.id === "ixy_runway_restricted");
assert.equal(checkRestrictedZone(136 * 16, 68 * 16), null);
console.log("PASS: restricted Kandla Port / IXY Runway detection");

const state = createGameState();
state.player.inCar = false;
state.player.x = 100;
state.player.z = 100;
const world = { groundY: () => 0.5 };
const col = createCollisionWorld({ isWater: () => false, baseGroundY: () => 0.5 });
const bus = createEventBus();
const fakeVehSys = {
  spawnVehicle({ x, z, angle }) {
    const v = { id: "cop_jeep", x, z, angle, speed: 0, vx: 0, vz: 0, wheelSpin: 0, spec: { radius: 2.25, wheelRadius: 0.44 }, model: { group: { visible: true }, bodyGroup: null } };
    state.vehicles.push(v);
    return v;
  }
};
let bustedCount = 0;
bus.on("player:busted", () => { bustedCount++; });

const police = createPoliceAI({ scene: null, state, world, collision: col, vehicleSys: fakeVehSys, charFactory: null, combat: null, eventBus: bus });

// 2. Crime event escalation
bus.emit("crime:gunshot", { x: 100, z: 100 });
assert.equal(state.player.wantedLevel, 1);
bus.emit("crime:explosion", { x: 100, z: 100 });
assert.ok(state.player.wantedLevel >= 2, "Explosion should escalate wanted level to >= 2 stars");
console.log("PASS: crime event escalation (stars =", state.player.wantedLevel, ")");

// 3. Spawning police units on step
for (let i = 0; i < 60 * 6; i++) police.step(1 / 60);
assert.ok(police.officers.length >= 1, "Expected police officers spawned");
assert.ok(police.jeeps.length >= 1, "Expected patrol jeep spawned at >= 2 stars");
console.log("PASS: police unit dispatch (officers =", police.officers.length, ", jeeps =", police.jeeps.length, ")");

// 4. clearWanted resets stars & despawns units
police.clearWanted();
assert.equal(state.player.wantedLevel, 0);
assert.equal(police.officers.length, 0);
assert.equal(police.jeeps.length, 0);
console.log("PASS: clearWanted()");

// 5. LOS escape cooldown clears stars when hidden behind a wall (enclosed room so no spawned officer can see player)
col.addOBB({ id: "hide_wall_e", cx: 120, cz: 100, halfW: 2, halfD: 60, rotY: 0, tag: "building" });
col.addOBB({ id: "hide_wall_w", cx: 80, cz: 100, halfW: 2, halfD: 60, rotY: 0, tag: "building" });
col.addOBB({ id: "hide_wall_n", cx: 100, cz: 80, halfW: 60, halfD: 2, rotY: 0, tag: "building" });
col.addOBB({ id: "hide_wall_s", cx: 100, cz: 120, halfW: 60, halfD: 2, rotY: 0, tag: "building" });
police.setStars(1);
// Run >12s with player completely hidden from LOS
const beforeLosBusted = bustedCount;
for (let i = 0; i < 60 * 14; i++) {
  state.player.x = 100;
  state.player.z = 100;
  police.step(1 / 60);
}
assert.equal(bustedCount, beforeLosBusted, "Player hidden behind walls must not be busted");
assert.equal(state.player.wantedLevel, 0, "Escaping LOS for >12s should clear wanted stars");
console.log("PASS: LOS escape cooldown");

// 6. Busted trigger at low stars when officer reaches player
police.setStars(1);
police.officers.push({ x: 101, z: 100, angle: Math.PI, hp: 75, downed: false, fireCooldown: 1, walkPhase: 0, onHit() {} });
police.step(1 / 60);
assert.equal(bustedCount, beforeLosBusted + 1);
assert.equal(police.getHudInfo().busted, true);
console.log("PASS: BUSTED arrest trigger");

console.log("\nALL MILESTONE 8 UNIT TESTS PASSED.");
