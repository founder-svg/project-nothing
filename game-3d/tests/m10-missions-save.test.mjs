// Milestone 10 unit tests: all 6 mission defs valid, mission start->checkpoint->complete->reward, fail on wasted, and 3-slot save/load + corrupt fallback.
import assert from "node:assert/strict";
import { createEventBus } from "../src/core/eventBus.js";
import { createSaveManager } from "../src/core/saveManager.js";
import { createGameState } from "../src/core/state.js";
import { MISSION_DEFS } from "../src/data/missionDefs.js";
import { createCombatSystem } from "../src/gameplay/combat.js";
import { createEconomySystem } from "../src/gameplay/economy.js";
import { createMissionManager } from "../src/gameplay/missions.js";
import { createCollisionWorld } from "../src/world/collision.js";

// 1. Validate all 6 mission definitions
assert.equal(MISSION_DEFS.length, 6);
for (const m of MISSION_DEFS) {
  assert.ok(m.id && m.title && m.reward > 0 && m.steps.length >= 2);
}
console.log("PASS: all 6 mission definitions valid");

const state = createGameState();
const bus = createEventBus();
const world = { groundY: () => 0.5, getDistrictAt: () => "Gandhidham" };
const col = createCollisionWorld({ isWater: () => false, baseGroundY: () => 0.5 });
const combat = createCombatSystem({ scene: null, state, world, collision: col, eventBus: bus });
const economy = createEconomySystem({ state, combat, policeAI: null, eventBus: bus });

let lastObj = null;
const fakeMinimap = { setObjective(o) { lastObj = o; } };
let autosaved = 0;
const missions = createMissionManager({
  scene: null, state, world, economy, envCtrl: null, minimap: fakeMinimap, eventBus: bus,
  onAutosave: () => { autosaved++; }
});

// 2. Mission start -> checkpoint advance -> complete -> reward payout + autosave
const startCash = state.player.cash;
assert.equal(missions.startMission("m_welcome_oslo"), true);
assert.ok(lastObj && lastObj.label.includes("Oslo Circle"), "Objective waypoint synced to minimap");

for (const step of MISSION_DEFS[0].steps) {
  state.player.x = step.x;
  state.player.z = step.z;
  missions.step(1 / 60, 100);
}
assert.equal(missions.isCompleted("m_welcome_oslo"), true);
assert.equal(missions.getActive(), null);
assert.equal(state.player.cash, startCash + MISSION_DEFS[0].reward);
assert.equal(autosaved, 1);
assert.equal(lastObj, null, "Objective cleared after completion");
console.log("PASS: mission start -> checkpoints -> complete -> INR reward + autosave");

// 3. Fail on wasted
missions.startMission("m_kandla_heist");
bus.emit("player:wasted");
assert.equal(missions.getActive(), null);
console.log("PASS: mission fails cleanly on WASTED");

// 4. Versioned Save / Load / Corrupt fallback (all 6 categories: position, money, inventory, health, missions, environment)
const memStore = new Map();
const storage = {
  getItem: k => memStore.has(k) ? memStore.get(k) : null,
  setItem: (k, v) => memStore.set(k, v),
  removeItem: k => memStore.delete(k)
};
let mockHour = 21.5;
let mockWeather = "rain";
const mockEnv = {
  getState: () => ({ hour: mockHour, weatherKey: mockWeather }),
  setHour: h => { mockHour = h; },
  setWeather: w => { mockWeather = w; }
};
const saver = createSaveManager({ state, combat, economy, missions, envCtrl: mockEnv, world, storage });
economy.addCash(777);
combat.inventory.grantWeapon("rifle", 60);
state.player.x = 1234.5;
state.player.z = 876.2;
state.player.health = 74;
state.player.armor = 55;
const saved = saver.save(1);
assert.equal(saved.ok, true);
assert.equal(saver.readSlotMeta(1).completed, 1);

// Mutate every saved field & reload from Slot 1
state.player.cash = 10;
state.player.x = 0;
state.player.z = 0;
state.player.health = 15;
state.player.armor = 0;
mockHour = 6.0;
mockWeather = "clear";
const loaded = saver.load(1);
assert.equal(loaded.ok, true);
assert.equal(state.player.x, 1234.5);
assert.equal(state.player.z, 876.2);
assert.equal(state.player.health, 74);
assert.equal(state.player.armor, 55);
assert.equal(state.player.cash, startCash + MISSION_DEFS[0].reward + 777);
assert.equal(combat.inventory.isOwned("rifle"), true);
assert.equal(missions.isCompleted("m_welcome_oslo"), true);
assert.equal(mockHour, 21.5);
assert.equal(mockWeather, "rain");

// Corrupted save handled gracefully
storage.setItem("gandhidham_metro_save_v1_slot_2", "{broken json!!!");
assert.equal(saver.load(2).ok, false);
assert.equal(saver.readSlotMeta(2), null);
console.log("PASS: 3-slot save/load roundtrip (pos, cash, inventory, health/armor, missions, env) & corrupt JSON safety");

console.log("\nALL MILESTONE 10 UNIT TESTS PASSED.");
