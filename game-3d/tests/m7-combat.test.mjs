// Milestone 7 unit tests: weapon inventory, reload, hitscan vehicle/ped/world hits, explosion, armor->health drain, and hospital respawn.
import assert from "node:assert/strict";
import { createEventBus } from "../src/core/eventBus.js";
import { createGameState } from "../src/core/state.js";
import { createCombatSystem, nearestHospital } from "../src/gameplay/combat.js";
import { createWeaponInventory } from "../src/gameplay/weapons.js";
import { createCollisionWorld } from "../src/world/collision.js";

// 1. Inventory grant, cycle, ammo & reload
const inv = createWeaponInventory();
assert.equal(inv.getActive().id, "pistol");
inv.grantWeapon("shotgun", 16);
assert.equal(inv.isOwned("shotgun"), true);
assert.equal(inv.consumeRound(), true);
assert.equal(inv.getActive().mag, 11);
assert.equal(inv.finishReload(), true);
assert.equal(inv.getActive().mag, 12);
assert.equal(inv.getActive().reserve, 59);
inv.cycleNext(); // shotgun
assert.equal(inv.getActive().id, "shotgun");
console.log("PASS: weapon inventory grant/fire/reload/cycle");

// 2. Hitscan hits vehicle & triggers explosion + crime event on 0 HP
const state = createGameState();
state.player.inCar = false;
state.player.x = 100;
state.player.z = 100;
state.player.y = 0.5;
const world = { groundY: () => 0.5 };
const col = createCollisionWorld({ isWater: () => false, baseGroundY: () => 0.5 });
const bus = createEventBus();
const events = [];
bus.on("combat:explosion", () => events.push("explosion"));
bus.on("crime:gunshot", () => events.push("gunshot"));
bus.on("player:wasted", () => events.push("wasted"));
bus.on("player:respawned", () => events.push("respawned"));

state.vehicles.push({
  id: "target_car",
  x: 112,
  z: 100,
  y: 0.5,
  health: 20,
  maxHealth: 100,
  spec: { radius: 2.5 }
});

const combat = createCombatSystem({ scene: null, state, world, collision: col, eventBus: bus });
assert.equal(combat.tryFire(0), true);
assert.equal(state.vehicles[0].health, 0, "Shot should destroy 20 HP target vehicle");
assert.ok(events.includes("gunshot") && events.includes("explosion"), "Should emit gunshot & explosion events");
console.log("PASS: hitscan vehicle hit & explosion event");

// 3. Armor -> health drain & hospital respawn
state.player.armor = 30;
state.player.health = 50;
combat.damagePlayer(45);
assert.equal(state.player.armor, 0, "Armor absorbs damage first");
assert.equal(state.player.health, 35, "Remainder drains health");
combat.damagePlayer(40);
assert.equal(combat.isWasted(), true);
assert.ok(events.includes("wasted"));

for (let i = 0; i < 180; i++) combat.step(1 / 60, { firing: false });
assert.equal(combat.isWasted(), false);
assert.equal(state.player.health, 100);
assert.ok(events.includes("respawned"));
console.log("PASS: armor->health drain & WASTED hospital respawn");

// 4. Nearest hospital selection
assert.equal(nearestHospital(160 * 16, 55 * 16).id, "sterling_hospital");
assert.equal(nearestHospital(95 * 16, 75 * 16).id, "rambagh_hospital");
console.log("PASS: nearestHospital (Sterling / Rambagh)");

console.log("\nALL MILESTONE 7 UNIT TESTS PASSED.");
