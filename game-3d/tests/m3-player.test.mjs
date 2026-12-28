// Milestone 3 unit tests: player state machine (idle/walk/sprint/jump/fall/swim), wall-slide, and camera pullback.
import assert from "node:assert/strict";
import { computeCameraPullback } from "../src/core/camera.js";
import { createEventBus } from "../src/core/eventBus.js";
import { createGameState } from "../src/core/state.js";
import { createPlayerController } from "../src/entities/player.js";
import { createCollisionWorld } from "../src/world/collision.js";

const world = {
  WORLD_W: 1000,
  WORLD_D: 1000,
  isWater: (x) => x > 500
};
const collision = createCollisionWorld({
  isWater: world.isWater,
  baseGroundY: (x) => (x > 500 ? -2.6 : 0.5)
});
collision.addOBB({ id: "wall", cx: 200, cz: 100, halfW: 5, halfD: 20, rotY: 0, tag: "building" });

const bus = createEventBus();
const state = createGameState();
state.player.inCar = false;
state.player.x = 100;
state.player.z = 100;
state.player.y = 0.5;
state.cam.yaw = 0;

const ctrl = createPlayerController({ state, world, collision, eventBus: bus });
const none = { up: false, down: false, left: false, right: false, sprint: false, jump: false };

// 1. Idle
let out = ctrl.stepOnFoot(1 / 60, none);
assert.equal(out.locState, "idle");

// 2. Walk -> Sprint acceleration
for (let i = 0; i < 30; i++) out = ctrl.stepOnFoot(1 / 60, { ...none, up: true });
assert.equal(out.locState, "walk");
assert.ok(state.player.x > 102, "Player should move forward along +X");

for (let i = 0; i < 35; i++) out = ctrl.stepOnFoot(1 / 60, { ...none, up: true, sprint: true });
assert.equal(out.locState, "sprint");
assert.ok(out.speed > 10, "Sprint speed should exceed walk threshold");
console.log("PASS: player idle -> walk -> sprint acceleration");

// 3. Jump -> Fall -> Land
let jumped = false;
bus.on("player:jumped", () => { jumped = true; });
out = ctrl.stepOnFoot(1 / 60, { ...none, jump: true });
assert.equal(jumped, true);
assert.equal(out.locState, "jump");
assert.ok(state.player.y > 0.5);

let sawFall = false;
let landed = false;
for (let i = 0; i < 90; i++) {
  out = ctrl.stepOnFoot(1 / 60, none);
  if (out.locState === "fall") sawFall = true;
  if (sawFall && out.grounded) { landed = true; break; }
}
assert.ok(sawFall && landed, "Player should arc into fall and land back on ground");
assert.equal(state.player.y, 0.5);
console.log("PASS: player jump -> fall -> land");

// 4. Water swimming (allowWater lets player enter & float)
state.player.x = 510;
state.player.y = 0.0;
for (let i = 0; i < 30; i++) out = ctrl.stepOnFoot(1 / 60, { ...none, up: true });
assert.equal(out.locState, "swim");
assert.ok(state.player.y > -0.5 && state.player.y < 0.2, "Player should float at water surface");
console.log("PASS: player swim buoyancy");

// 5. Camera spring-arm pullback against wall at x=195
const clearCam = computeCameraPullback({ px: 170, pz: 100, desiredX: 185, desiredZ: 100, collision });
assert.equal(clearCam.occluded, false);
const hitCam = computeCameraPullback({ px: 185, pz: 100, desiredX: 210, desiredZ: 100, collision });
assert.equal(hitCam.occluded, true);
assert.ok(hitCam.x < 195, "Camera must pull forward in front of wall");
console.log("PASS: camera spring-arm pullback");

// 6. Stamina drain/exhaustion hysteresis, landing recovery, aim lock & damage flinch
state.player.x = 120;
state.player.z = 100;
state.player.y = 0.5;
state.player.stamina = 100;
state.player.exhausted = false;
let sawExhausted = false;
for (let i = 0; i < 360; i++) {
  out = ctrl.stepOnFoot(1 / 60, { ...none, up: true, sprint: true });
  if (state.player.exhausted) { sawExhausted = true; break; }
}
assert.equal(sawExhausted, true, "Continuous sprinting must trigger stamina exhaustion");
assert.equal(state.player.stamina, 0);
for (let i = 0; i < 180; i++) out = ctrl.stepOnFoot(1 / 60, none);
assert.equal(state.player.exhausted, false, "Idle resting must recover stamina past exhaustion threshold");
assert.ok(state.player.stamina > 22);

let landedEvent = false;
bus.on("player:landed", () => { landedEvent = true; });
ctrl.stepOnFoot(1 / 60, { ...none, jump: true });
for (let i = 0; i < 90; i++) {
  out = ctrl.stepOnFoot(1 / 60, none);
  if (landedEvent) break;
}
assert.equal(landedEvent, true, "player:landed event must fire on touchdown");
assert.ok(out.landRatio > 0, "Landing compression ratio should be active right after touchdown");

bus.emit("player:damaged", { health: 80, armor: 0 });
out = ctrl.stepOnFoot(1 / 60, none);
assert.ok(out.hitRatio > 0, "Damage flinch hitRatio should trigger on player:damaged");

state.cam.yaw = Math.PI * 0.5;
for (let i = 0; i < 30; i++) out = ctrl.stepOnFoot(1 / 60, { ...none, aiming: true, left: true });
assert.ok(Math.abs(state.player.angle - Math.PI * 0.5) < 0.15, "Aim-mode strafing should lock facing to camera yaw");
console.log("PASS: stamina exhaustion/recovery, landing compression, damage flinch & aim-mode facing lock");

console.log("\nALL MILESTONE 3 UNIT TESTS PASSED.");
