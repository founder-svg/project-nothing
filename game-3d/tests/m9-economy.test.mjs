// Milestone 9 unit tests: INR economy validation, Ammu-Nation purchases, Mod Garage upgrades/wanted clear, Safehouses & Interiors.
import assert from "node:assert/strict";
import { createEventBus } from "../src/core/eventBus.js";
import { createGameState } from "../src/core/state.js";
import { createCombatSystem } from "../src/gameplay/combat.js";
import { createEconomySystem, formatINR } from "../src/gameplay/economy.js";
import { createInteriorManager } from "../src/gameplay/interiors.js";
import { createCollisionWorld } from "../src/world/collision.js";

const state = createGameState();
const bus = createEventBus();
const col = createCollisionWorld({ isWater: () => false, baseGroundY: () => 0.5 });
const combat = createCombatSystem({ scene: null, state, world: { groundY: () => 0.5 }, collision: col, eventBus: bus });
let cleared = false;
const fakePolice = { clearWanted() { cleared = true; state.player.wantedLevel = 0; } };
state.activeCar = { id: "thar_1", spec: { label: "Mahindra Thar", accel: 30, maxSpeed: 46 }, health: 80, maxHealth: 150, model: null };

const econ = createEconomySystem({ state, combat, policeAI: fakePolice, eventBus: bus });

// 1. Format & starter balance validation
assert.equal(formatINR(25000), "₹25,000");
assert.equal(state.player.cash, 25000);
assert.equal(econ.spendCash(999999), false, "Must reject overdraft");
assert.equal(state.player.cash, 25000);
console.log("PASS: INR economy validation");

// 2. Ammu-Nation purchases
const buySmg = econ.buyWeapon("smg");
assert.equal(buySmg.ok, true);
assert.equal(combat.inventory.isOwned("smg"), true);
const buyArmor = econ.buyArmor();
assert.equal(buyArmor.ok, true);
assert.equal(state.player.armor, 100);
console.log("PASS: Ammu-Nation weapon & armor purchases");

// 3. Mod Garage repair, tune & clear wanted
state.player.wantedLevel = 3;
assert.equal(econ.repairVehicle().ok, true);
assert.equal(state.activeCar.health, 150);
assert.equal(econ.tuneEngine().ok, true);
assert.ok(state.activeCar.spec.maxSpeed > 50, "Engine tune should raise top speed");
assert.equal(econ.clearWantedAtGarage().ok, true);
assert.equal(cleared, true);
assert.equal(state.player.wantedLevel, 0);
console.log("PASS: Mod Garage repair, engine tune & wanted clear");

// 4. Safehouse ownership & interior enter/exit
assert.equal(econ.isSafehouseOwned("sh_gandhidham"), true);
assert.equal(econ.isSafehouseOwned("sh_shinay"), false);
assert.equal(econ.buySafehouse("sh_shinay", 10000).ok, true);
assert.equal(econ.isSafehouseOwned("sh_shinay"), true);

state.player.x = 2200; state.player.y = 0.5; state.player.z = 990;
const interiors = createInteriorManager({ scene: null, state, eventBus: bus });
interiors.enterSafehouse({ id: "sh_gandhidham", name: "Oslo Safehouse" });
assert.equal(interiors.isInside(), true);
assert.equal(state.player.y, 320);
state.player.x += 100;
interiors.clampInside();
assert.ok(state.player.x < 1808, "Must stay clamped inside room walls");
interiors.exitInterior();
assert.equal(interiors.isInside(), false);
assert.equal(state.player.x, 2200);
assert.equal(state.player.y, 0.5);
console.log("PASS: safehouse ownership & interior enter/clamp/exit");

console.log("\nALL MILESTONE 9 UNIT TESTS PASSED.");
