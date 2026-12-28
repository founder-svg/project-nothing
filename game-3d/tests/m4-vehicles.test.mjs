// Milestone 4 unit tests: per-class vehicle specs, slip-angle drifting, wheel spin, bike lean-in, vehicle collisions & slope angles.
import assert from "node:assert/strict";
import { getVehicleSpec, VEHICLE_SPECS } from "../src/assets/vehicleSpecs.js";
import { computeSlopeAngles, resolveVehicleCollisions, stepVehiclePhysics } from "../src/entities/vehiclePhysics.js";
import { createCollisionWorld } from "../src/world/collision.js";
import { createEventBus } from "../src/core/eventBus.js";

function makeVeh(type, x = 0, z = 0, angle = 0) {
  const spec = getVehicleSpec(type);
  return {
    type, spec, x, y: 0.5, z, vx: 0, vz: 0, angle, speed: 0,
    lateralSpeed: 0, steerAngle: 0, wheelSpin: 0, pitch: 0, roll: 0,
    drifting: false, braking: false, health: spec.maxHealth, maxHealth: spec.maxHealth
  };
}

// 1. All vehicle specs distinct & valid
assert.ok(Object.keys(VEHICLE_SPECS).length >= 12);
assert.ok(getVehicleSpec("pulsar").maxSpeed > getVehicleSpec("auto").maxSpeed);
assert.ok(getVehicleSpec("tata-407").mass > getVehicleSpec("baleno").mass);
assert.equal(getVehicleSpec("bullet").leanIn, true);
assert.equal(getVehicleSpec("thar").leanIn, false);
console.log("PASS: per-class vehicle specs");

const collision = createCollisionWorld({
  isWater: () => false,
  baseGroundY: () => 0.5
});
const bus = createEventBus();

// 2. Acceleration, wheel spin, and bike lean-in vs SUV roll
const bike = makeVeh("bullet");
const suv = makeVeh("thar");
for (let i = 0; i < 60; i++) {
  stepVehiclePhysics(bike, 1 / 60, { up: true, right: true }, { collision, eventBus: bus });
  stepVehiclePhysics(suv, 1 / 60, { up: true, right: true }, { collision, eventBus: bus });
}
assert.ok(bike.speed > 15 && bike.wheelSpin < -10, "Bike accelerates and spins wheels by circumference");
assert.ok(bike.roll < 0, "Bike leans INWARD into right turn");
assert.ok(suv.roll > 0, "SUV rolls OUTWARD in right turn");
assert.ok(suv.steerAngle < 0, "Front wheels turn into right turn");
console.log("PASS: acceleration, wheel spin, steering & bike lean-in vs SUV roll");

// 3. Handbrake slip-angle drifting
const drifter = makeVeh("baleno");
drifter.vx = 30;
for (let i = 0; i < 20; i++) {
  stepVehiclePhysics(drifter, 1 / 60, { up: true, right: true, brake: true }, { collision, eventBus: bus });
}
assert.ok(Math.abs(drifter.lateralSpeed) > 2, "Handbrake turn should create measurable lateral slip speed");
console.log("PASS: handbrake slip-angle drifting (vLat =", drifter.lateralSpeed.toFixed(2), ")");

// 4. Vehicle-vs-vehicle impulse collision & damage
const a = makeVeh("thar", 0, 0, 0);
a.vx = 20;
const b = makeVeh("baleno", 4.0, 0, 0);
b.vx = 0;
let impacted = false;
bus.on("vehicle:impact", () => { impacted = true; });
resolveVehicleCollisions([a, b], bus);
assert.equal(impacted, true, "Hard vehicle collision should emit vehicle:impact");
assert.ok(a.health < a.maxHealth && b.health < b.maxHealth, "Hard impact should damage both vehicles");
assert.ok(b.x - a.x >= a.spec.radius + b.spec.radius - 0.01, "Vehicles should separate cleanly");
assert.ok(b.vx > 5, "Momentum should transfer to lighter car");
console.log("PASS: vehicle-vs-vehicle impulse separation & damage");

// 5. Terrain slope alignment
const rampCol = createCollisionWorld({
  isWater: () => false,
  baseGroundY: (x) => 0.5 + x * 0.2
});
const climber = makeVeh("thar", 10, 0, 0);
climber.y = 2.5;
const { slopePitch, slopeRoll } = computeSlopeAngles(climber, rampCol);
assert.ok(slopePitch > 0.15, "Vehicle should pitch upward on uphill slope");
assert.ok(Math.abs(slopeRoll) < 0.01, "Flat lateral slope should yield zero roll");
console.log("PASS: terrain slope alignment (slopePitch =", slopePitch.toFixed(3), ")");

console.log("\nALL MILESTONE 4 UNIT TESTS PASSED.");
