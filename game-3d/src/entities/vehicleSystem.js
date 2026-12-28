// Unified Vehicle Fleet System (eliminates the legacy cars vs npcVehicles split).
// Manages spawning, enter/exit door safety checks, hijacking, and mesh syncing.
import { getVehicleSpec } from "../assets/vehicleSpecs.js";
import { ENTER_VEHICLE_RADIUS_M, NPC_RADIUS_M, PLAYER_RADIUS_M, TILE_M } from "../core/config.js";
import { computeSlopeAngles, dampParkedVehicle, resolveVehicleCollisions, stepVehiclePhysics } from "./vehiclePhysics.js";

// True Indian left-hand driving lane offset on Tagore Road (+X eastbound => -Z north side is LEFT!)
const LANE_OFFSET_M = -5.8;

const DEFAULT_FLEET = [
  // Player starter & parked Gandhidham fleet (diverse authentic Indian vehicles!)
  { c: 136, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0xc8102e, type: "thar", ownership: "player" },
  { c: 92, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0x32e6ff, type: "harrier", ownership: "parked" },
  { c: 49, r: 39, zOff: 0, angle: 0.4, color: 0xffb84d, type: "baleno", ownership: "parked" },
  { c: 70, r: 102, zOff: 0, angle: -0.7, color: 0x5ce67e, type: "dzire", ownership: "parked" },
  { c: 158, r: 91, zOff: 0, angle: 1.5, color: 0x14532d, type: "auto", ownership: "parked" },
  { c: 133, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0x111827, type: "bullet", ownership: "parked" },
  { c: 152, r: 68, zOff: -LANE_OFFSET_M, angle: Math.PI, color: 0x1d4ed8, type: "pulsar", ownership: "parked" },
  { c: 129, r: 68, zOff: -LANE_OFFSET_M, angle: Math.PI, color: 0xf1f5f9, type: "activa", ownership: "parked" },
  { c: 165, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0xeab308, type: "ace", ownership: "parked" },
  { c: 168, r: 92, zOff: 0, angle: 0.2, color: 0x1d4ed8, type: "tata-407", ownership: "parked" },
  // NPC-owned vehicles (hijackable with driver handoff!)
  { c: 100, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0x181c24, type: "mahindra-jeep", ownership: "npc" },
  { c: 110, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0x3b424c, type: "harrier", ownership: "npc" },
  { c: 120, r: 68, zOff: LANE_OFFSET_M, angle: 0.05, color: 0x7c8594, type: "baleno", ownership: "npc" }
];

export function createVehicleSystem({ scene, state, world, collision, models, eventBus }) {
  let nextId = 1;

  function spawnVehicle({ x, z, angle = 0, color = null, type = "thar", ownership = "parked", plateIdx = null }) {
    const spec = getVehicleSpec(type);
    const pIdx = plateIdx !== null ? plateIdx : nextId;
    const model = models.buildCar3D(color, type, pIdx);
    // Ensure wheel rotation order supports simultaneous steering (Y) and rolling spin (Z)
    for (const w of model.wheels) w.rotation.order = "YXZ";
    scene.add(model.group);

    const gy = collision.getSurfaceHeightAt(x, z, world.groundY(x, z));
    const v = {
      id: `veh_${nextId++}`,
      type,
      spec,
      ownership,
      isNpcVehicle: ownership === "npc",
      x,
      y: gy,
      z,
      vx: 0,
      vz: 0,
      angle,
      speed: 0,
      lateralSpeed: 0,
      steerAngle: 0,
      wheelSpin: 0,
      pitch: 0,
      roll: 0,
      drifting: false,
      braking: false,
      health: spec.maxHealth,
      maxHealth: spec.maxHealth,
      driver: null,
      model
    };
    state.vehicles.push(v);
    return v;
  }

  function populateDefaultFleet() {
    state.vehicles = [];
    DEFAULT_FLEET.forEach((cfg, idx) => {
      spawnVehicle({
        x: cfg.c * TILE_M,
        z: cfg.r * TILE_M + (cfg.zOff || 0),
        angle: cfg.angle,
        color: cfg.color,
        type: cfg.type,
        ownership: cfg.ownership,
        plateIdx: idx
      });
    });
    return state.vehicles;
  }

  function findClearSpot(x, z, ignoreVehicle) {
    const isClear = (cx, cz) => {
      const r = ignoreVehicle ? ignoreVehicle.spec.radius : 2.5;
      if (collision.isBlocked(cx, cz, r)) return false;
      for (const v of state.vehicles) {
        if (v === ignoreVehicle) continue;
        if (Math.hypot(v.x - cx, v.z - cz) < r + v.spec.radius + 2.5) return false;
      }
      return true;
    };
    if (isClear(x, z)) return [x, z];
    for (let ring = 1; ring <= 6; ring++) {
      const dist = ring * 7.5;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tx = x + Math.cos(a) * dist;
        const tz = z + Math.sin(a) * dist;
        if (isClear(tx, tz)) return [tx, tz];
      }
    }
    return collision.findSafeLandNear(x, z, ignoreVehicle ? ignoreVehicle.spec.radius : 2.5);
  }

  function findNearestEnterable(px, pz) {
    let best = null;
    let bestDist = Infinity;
    for (const v of state.vehicles) {
      if (v.model && v.model.group && v.model.group.visible === false) continue;
      const d = Math.hypot(v.x - px, v.z - pz);
      if (d < ENTER_VEHICLE_RADIUS_M && d < bestDist) {
        bestDist = d;
        best = v;
      }
    }
    return best;
  }

  function toggleEnterExit(playerCtrl) {
    if (state.player.inCar && state.activeCar) {
      const car = state.activeCar;
      const off = car.spec.exitOffset;
      const exitAngles = [car.angle + Math.PI / 2, car.angle - Math.PI / 2, car.angle + Math.PI, car.angle];
      let ex = car.x;
      let ez = car.z;
      for (const a of exitAngles) {
        const tx = car.x + Math.cos(a) * off;
        const tz = car.z + Math.sin(a) * off;
        if (!collision.isBlocked(tx, tz, PLAYER_RADIUS_M)) {
          ex = tx;
          ez = tz;
          break;
        }
      }
      state.player.inCar = false;
      state.player.x = ex;
      state.player.z = ez;
      state.player.y = collision.getSurfaceHeightAt(ex, ez, state.player.y);
      playerCtrl.resetVelocity();
      eventBus.emit("vehicle:exited", { vehicle: car });
      return true;
    }

    const target = findNearestEnterable(state.player.x, state.player.z);
    if (!target) return false;

    if (target.isNpcVehicle && target.driver && !target.driver.exited) {
      target.driver.exited = true;
      const ped = state.npcs[target.driver.pedestrianIndex];
      if (ped) {
        ped.walking = true;
        ped.angle = target.angle + Math.PI;
        const px = target.x + Math.cos(ped.angle) * (target.spec.exitOffset + 0.8);
        const pz = target.z + Math.sin(ped.angle) * (target.spec.exitOffset + 0.8);
        if (!collision.isBlocked(px, pz, NPC_RADIUS_M)) {
          ped.x = px;
          ped.z = pz;
        }
      }
      target.ownership = "player";
      target.isNpcVehicle = false;
      eventBus.emit("vehicle:hijacked", { vehicle: target });
    }

    state.activeCar = target;
    state.player.inCar = true;
    state.player.x = target.x;
    state.player.z = target.z;
    state.player.y = target.y;
    playerCtrl.setInVehicle();
    eventBus.emit("vehicle:entered", { vehicle: target });
    return true;
  }

  function stepAll(dt, activeInput) {
    for (const v of state.vehicles) {
      if (state.player.inCar && v === state.activeCar && activeInput) {
        stepVehiclePhysics(v, dt, activeInput, { collision, eventBus });
      } else {
        dampParkedVehicle(v, dt, collision);
      }
      v.y = collision.getSurfaceHeightAt(v.x, v.z, v.y);
    }
    resolveVehicleCollisions(state.vehicles, eventBus);
  }

  function syncMeshes() {
    for (const v of state.vehicles) {
      const { slopePitch, slopeRoll } = computeSlopeAngles(v, collision);
      v.model.group.position.set(v.x, v.y, v.z);
      v.model.group.rotation.y = -v.angle;
      if (v.model.bodyGroup) {
        v.model.bodyGroup.rotation.z = slopePitch + v.pitch;
        v.model.bodyGroup.rotation.x = slopeRoll + v.roll;
      }
      const frontCount = v.spec.frontWheelCount;
      for (let i = 0; i < v.model.wheels.length; i++) {
        const w = v.model.wheels[i];
        w.rotation.y = i < frontCount ? v.steerAngle : 0;
        w.rotation.z = v.wheelSpin;
      }
    }
  }

  return {
    spawnVehicle,
    populateDefaultFleet,
    findClearSpot,
    findNearestEnterable,
    toggleEnterExit,
    stepAll,
    syncMeshes
  };
}
