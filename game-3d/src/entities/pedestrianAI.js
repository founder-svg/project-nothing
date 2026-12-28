// Pooled Multi-District Pedestrian AI (Gandhidham, Oslo Circle, Adipur, Anjar, GIDC, Shinay, Kandla Port).
// Features: varied speeds & appearances, idle/look-around pauses, NPC-to-NPC separation,
// reactions to ALL nearby vehicles (AI + player + police), signal-controlled crosswalk crossings,
// player-centered recycling, and distance-based AI update throttling.
import { NPC_RADIUS_M, TILE_M } from "../core/config.js";

const FLEE_SPEED_MPS = 7.4;
const FLEE_DURATION_S = 5.0;
const FULL_PED_DIST_SQ = 80 * 80;
const THROTTLED_PED_DIST_SQ = 180 * 180;
const RECYCLE_PED_DIST_SQ = 210 * 210;
const THROTTLED_STEP_S = 0.1; // ~10 Hz mid-range update
const SEPARATION_DIST = 2.15;
const SEPARATION_DIST_SQ = SEPARATION_DIST * SEPARATION_DIST;
const NPC_GREETINGS = [
  "Kem cho! Watch the signals near Oslo Circle — heavy traffic today.",
  "Looking for parts or a tune-up? Tagore Customs Garage is right on Tagore Road.",
  "Gandhi Market gets busy after dusk. Mind the auto-rickshaws!",
  "Head south-west past Adipur if you want a peaceful drive by Shinay Lake.",
  "Careful near Kandla Port and IXY runway — Gujarat Police patrol both tightly.",
  "Ammu-Nation east of Oslo Circle sells gear if you need backup.",
  "Hot Kutch wind today! Good weather to cruise Anjar's old ring road.",
  "Press M anytime to mark a route across East Kutch on your map."
];

const SEP_CELL_M = 8;
const GREET_DIST_SQ = 4.6 * 4.6;

function pickPointInZone(zone, seed) {
  const f1 = ((seed * 0.6180339887) % 1 + 1) % 1;
  const f2 = ((seed * 0.3819660113) % 1 + 1) % 1;
  if (zone.kind === "ring") {
    const a = f1 * Math.PI * 2;
    const rad = zone.r + (f2 - 0.5) * (zone.spread || 2);
    return [zone.cx + Math.cos(a) * rad, zone.cz + Math.sin(a) * rad];
  }
  return [
    zone.cx + (f1 - 0.5) * 2 * (zone.rx || 16),
    zone.cz + (f2 - 0.5) * 2 * (zone.rz || 16)
  ];
}

export function createPedestrianAI({ scene, state, roadGraph, collision, charFactory, eventBus, trafficLights = null }) {
  const sepBuckets = new Map(); // Reusable cell -> ped index list map (zero per-frame alloc churn)
  let simTime = 0;
  let lastFastPanicMs = 0;
  let stats = { total: 0, active: 0, full: 0, throttled: 0, sleeping: 0, fleeing: 0, waitingCross: 0 };

  function triggerPanic(ox, oz, radius = 26) {
    const rSq = radius * radius;
    for (const ped of state.npcs) {
      if (ped.downed) continue;
      const dx = ped.x - ox;
      const dz = ped.z - oz;
      const dSq = dx * dx + dz * dz;
      if (dSq < rSq && dSq > 0.0001) {
        ped.fleeTimer = FLEE_DURATION_S;
        ped.fleeAngle = Math.atan2(dz, dx);
        ped.idleTimer = 0;
        ped.crossing = null;
        ped.waitingCross = false;
      }
    }
  }

  if (eventBus) {
    eventBus.on("vehicle:hijacked", ({ vehicle }) => triggerPanic(vehicle.x, vehicle.z, 30));
    eventBus.on("crime:gunshot", ({ x, z }) => triggerPanic(x, z, 55));
    eventBus.on("traffic:horn", ({ x, z }) => triggerPanic(x, z, 11));
    eventBus.on("player:fastTravel", ({ x, z }) => {
      const limit = state.activePedLimit || state.npcs.length;
      for (let i = 0; i < state.npcs.length && i < limit; i++) {
        const ped = state.npcs[i];
        if ((ped.x - x) ** 2 + (ped.z - z) ** 2 > RECYCLE_PED_DIST_SQ) {
          tryRecyclePed(ped, i, x, z);
        }
      }
    });
  }

  function buildWeightedZones() {
    const zones = roadGraph.pedZones || [];
    const list = [];
    for (const z of zones) {
      const w = Math.max(1, z.weight || 1);
      for (let i = 0; i < w; i++) list.push(z);
    }
    return list;
  }

  function assignZoneSpot(ped, zone, seed) {
    const [rx, rz] = pickPointInZone(zone, seed);
    const [sx, sz] = collision.findSafeLandNear(rx, rz, NPC_RADIUS_M, 6);
    ped.x = sx;
    ped.z = sz;
    ped.sidewalk = null;
    ped.zone = zone;
    ped.crossing = null;
    ped.waitingCross = false;
    ped.idleTimer = 0;
    ped.wanderTimer = 3.5 + ((seed * 13) % 6);
    ped.angle = ((seed * 1.37) % (Math.PI * 2));
  }

  function populate(count = 38) {
    const sidewalks = roadGraph.sidewalkPaths || [];
    const weightedZones = buildWeightedZones();
    state.npcs = [];

    // Reserve roughly 55% for Tagore Road sidewalks (lively central artery) and 45% across all districts
    const sidewalkTarget = sidewalks.length > 0 ? Math.floor(count * 0.56) : 0;

    for (let i = 0; i < count; i++) {
      let x = 136 * TILE_M;
      let z = 68 * TILE_M - 14.2;
      let sidewalk = null;
      let zone = null;
      const dir = i % 2 === 0 ? 1 : -1;

      if (i < sidewalkTarget && sidewalks.length > 0) {
        sidewalk = sidewalks[i % sidewalks.length];
        const t = ((i * 0.37 + 0.11) % 1);
        x = sidewalk.minX + (sidewalk.maxX - sidewalk.minX) * t;
        z = sidewalk.z + ((i % 3) - 1) * 0.85;
      } else if (weightedZones.length > 0) {
        zone = weightedZones[(i - sidewalkTarget) % weightedZones.length];
        const [rx, rz] = pickPointInZone(zone, i + 17);
        [x, z] = collision.findSafeLandNear(rx, rz, NPC_RADIUS_M, 6);
      } else {
        const spots = [[92, 66], [108, 66], [49, 40], [72, 100]];
        const [sc, sr] = spots[i % spots.length];
        [x, z] = collision.findSafeLandNear(sc * TILE_M, sr * TILE_M, NPC_RADIUS_M);
      }

      const rig = charFactory.buildPedestrian(i);
      scene.add(rig.group);
      // Varied natural walk speeds (1.45–2.95 m/s)
      const walkSpeed = 1.45 + ((i * 29) % 16) * 0.1;
      state.npcs.push({
        x,
        z,
        angle: dir > 0 ? 0 : Math.PI,
        dir,
        sidewalk,
        zone,
        rig,
        walking: true,
        walkSpeed,
        walkPhase: i * 0.8,
        idleTimer: 0,
        pauseCooldown: 4.5 + ((i * 19) % 9),
        wanderTimer: 3.5 + ((i * 11) % 6),
        crossCooldown: 6 + ((i * 7) % 10),
        crossing: null, // { intersectionId, targetZ, sideSign }
        waitingCross: false,
        waveTimer: 0,
        headLookYaw: 0,
        fleeTimer: 0,
        fleeAngle: 0,
        vehicle: null,
        accumDt: (i % 5) * 0.02,
        tier: "full",
        sepVx: 0,
        sepVz: 0
      });
    }

    // Link at most one driver pedestrian to each non-AI parked NPC vehicle
    const parkedNpcVehs = state.vehicles.filter(v => v.isNpcVehicle && !v.aiManaged);
    parkedNpcVehs.forEach((v, idx) => {
      const ped = state.npcs[idx];
      if (!ped) return;
      ped.vehicle = v;
      ped.sidewalk = null;
      ped.zone = null;
      ped.x = v.x + Math.cos(v.angle + Math.PI / 2) * v.spec.exitOffset;
      ped.z = v.z + Math.sin(v.angle + Math.PI / 2) * v.spec.exitOffset;
      v.driver = { pedestrianIndex: idx, exited: false };
    });

    stats.total = state.npcs.length;
    return state.npcs;
  }

  function setActiveLimit(maxPeds) {
    state.activePedLimit = maxPeds;
    for (let i = 0; i < state.npcs.length; i++) {
      state.npcs[i].rig.group.visible = i < maxPeds;
    }
  }

  function buildSeparationGrid(limit, px, pz) {
    for (const list of sepBuckets.values()) list.length = 0;
    for (let i = 0; i < state.npcs.length; i++) {
      const ped = state.npcs[i];
      if (i >= limit || ped.downed) continue;
      if ((ped.x - px) ** 2 + (ped.z - pz) ** 2 > FULL_PED_DIST_SQ) continue;
      const cx = Math.floor(ped.x / SEP_CELL_M);
      const cz = Math.floor(ped.z / SEP_CELL_M);
      const key = (cx + 1000) * 4096 + (cz + 1000);
      let bucket = sepBuckets.get(key);
      if (!bucket) { bucket = []; sepBuckets.set(key, bucket); }
      bucket.push(i);
    }
  }

  function computeSeparation(pedIdx) {
    const ped = state.npcs[pedIdx];
    let pushX = 0;
    let pushZ = 0;
    const cx = Math.floor(ped.x / SEP_CELL_M);
    const cz = Math.floor(ped.z / SEP_CELL_M);

    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const key = (cx + ox + 1000) * 4096 + (cz + oz + 1000);
        const bucket = sepBuckets.get(key);
        if (!bucket || bucket.length === 0) continue;
        for (let b = 0; b < bucket.length; b++) {
          const otherIdx = bucket[b];
          if (otherIdx === pedIdx) continue;
          const other = state.npcs[otherIdx];
          const dx = ped.x - other.x;
          const dz = ped.z - other.z;
          const dSq = dx * dx + dz * dz;
          if (dSq >= SEPARATION_DIST_SQ) continue;
          if (dSq < 0.0001) {
            // Deterministic micro-nudge to break exact overlap
            const ang = (pedIdx * 1.7) % (Math.PI * 2);
            pushX += Math.cos(ang) * 1.4;
            pushZ += Math.sin(ang) * 1.4;
          } else {
            const d = Math.sqrt(dSq);
            const strength = (SEPARATION_DIST - d) / SEPARATION_DIST;
            pushX += (dx / d) * strength * 2.4;
            pushZ += (dz / d) * strength * 2.4;
          }
        }
      }
    }
    ped.sepVx = pushX;
    ped.sepVz = pushZ;
  }

  function reactToNearbyVehicles(ped) {
    if (ped.fleeTimer > 0) return;
    for (const v of state.vehicles) {
      if (v.model && v.model.group && v.model.group.visible === false) continue;
      const spd = Math.abs(v.speed);
      if (spd < 4.2) continue;

      const dx = ped.x - v.x;
      const dz = ped.z - v.z;
      const alertR = spd > 12 ? 9.5 : 7.5;
      const dSq = dx * dx + dz * dz;
      if (dSq > alertR * alertR || dSq < 0.0001) continue;

      const fx = Math.cos(v.angle);
      const fz = Math.sin(v.angle);
      const along = dx * fx + dz * fz;
      const side = -dx * fz + dz * fx;
      // Only react if vehicle is approaching toward the pedestrian (not driving away)
      if (along < -1.5 || along > alertR) continue;
      if (Math.abs(side) > v.spec.radius + 3.6) continue;

      if (spd > 12.5) {
        ped.fleeTimer = FLEE_DURATION_S;
        ped.fleeAngle = Math.atan2(dz, dx);
        ped.idleTimer = 0;
        ped.crossing = null;
        ped.waitingCross = false;
      } else {
        // Polite step sideways out of the vehicle's path + glance toward it
        const evadeSign = side >= 0 ? 1 : -1;
        ped.sepVx += -fz * evadeSign * 4.2;
        ped.sepVz += fx * evadeSign * 4.2;
        ped.headLookYaw = Math.max(-0.7, Math.min(0.7, evadeSign * 0.55));
      }
      return;
    }
  }

  function findCrosswalkNear(ped) {
    const xwalks = roadGraph.crosswalks;
    if (!xwalks || !ped.sidewalk) return null;
    for (const xw of xwalks) {
      if (Math.abs(ped.x - xw.x) < xw.halfWidth) {
        const isNorth = Math.abs(ped.z - xw.northZ) < 2.6;
        const isSouth = Math.abs(ped.z - xw.southZ) < 2.6;
        if (isNorth || isSouth) return { xw, fromNorth: isNorth };
      }
    }
    return null;
  }

  function tryRecyclePed(ped, idx, px, pz) {
    // Don't recycle parked-car drivers or downed peds
    if (ped.vehicle || ped.downed) return false;
    const zones = roadGraph.pedZones || [];
    const sidewalks = roadGraph.sidewalkPaths || [];
    let bestZone = null;
    let bestDistSq = Infinity;
    for (const z of zones) {
      const dSq = (z.cx - px) ** 2 + (z.cz - pz) ** 2;
      if (dSq < 40 * 40 || dSq > 160 * 160) continue;
      if (dSq < bestDistSq) { bestDistSq = dSq; bestZone = z; }
    }
    if (bestZone) {
      assignZoneSpot(ped, bestZone, idx + Math.floor(simTime * 3));
      return true;
    }
    // Check Tagore sidewalks if near Tagore Road
    for (const sw of sidewalks) {
      const clampX = Math.max(sw.minX, Math.min(sw.maxX, px + ((idx % 2 === 0 ? 1 : -1) * 75)));
      const dSq = (clampX - px) ** 2 + (sw.z - pz) ** 2;
      if (dSq >= 55 * 55 && dSq <= 145 * 145) {
        ped.sidewalk = sw;
        ped.zone = null;
        ped.x = clampX;
        ped.z = sw.z + ((idx % 3) - 1) * 0.85;
        ped.crossing = null;
        ped.waitingCross = false;
        ped.idleTimer = 0;
        return true;
      }
    }
    return false;
  }

  function stepPed(ped, pedIdx, dt, isFull) {
    ped.sepVx = 0;
    ped.sepVz = 0;
    ped.headLookYaw = 0;
    ped.crossCooldown = Math.max(0, ped.crossCooldown - dt);

    if (isFull) {
      computeSeparation(pedIdx);
      reactToNearbyVehicles(ped);
    }

    if (ped.fleeTimer > 0) {
      ped.fleeTimer = Math.max(0, ped.fleeTimer - dt);
      ped.angle = ped.fleeAngle;
      const vx = Math.cos(ped.angle) * FLEE_SPEED_MPS + ped.sepVx * 0.6;
      const vz = Math.sin(ped.angle) * FLEE_SPEED_MPS + ped.sepVz * 0.6;
      const slid = collision.resolveSlide(ped.x, ped.z, ped.x + vx * dt, ped.z + vz * dt, NPC_RADIUS_M);
      if (slid.collided) ped.fleeAngle += Math.PI * 0.55;
      ped.x = slid.x;
      ped.z = slid.z;
      ped.walking = true;
      ped.walkPhase += dt * 13;
      return;
    }

    // Active crosswalk crossing across Tagore Road
    if (ped.crossing) {
      const targetZ = ped.crossing.targetZ;
      const dz = targetZ - ped.z;
      const stepSpd = ped.walkSpeed * 1.15;
      ped.angle = dz >= 0 ? Math.PI / 2 : -Math.PI / 2;
      if (Math.abs(dz) <= stepSpd * dt + 0.35) {
        ped.z = targetZ;
        // Bind to destination sidewalk matching crossing side
        const destSw = (roadGraph.sidewalkPaths || []).find(sw =>
          ped.x >= sw.minX - 2 && ped.x <= sw.maxX + 2 && Math.abs(sw.z - targetZ) < 2.2
        );
        if (destSw) ped.sidewalk = destSw;
        ped.angle = ped.dir > 0 ? 0 : Math.PI;
        ped.crossing = null;
        ped.crossCooldown = 14 + (pedIdx % 7);
      } else {
        ped.z += Math.sign(dz) * stepSpd * dt;
      }
      ped.walking = true;
      ped.walkPhase += dt * (3.0 * stepSpd);
      return;
    }

    // Waiting politely at crosswalk curb for pedestrian green light
    if (ped.waitingCross) {
      if (trafficLights && trafficLights.canPedCross(ped.waitingCross.intersectionId, "NS")) {
        const targetZ = ped.waitingCross.fromNorth ? ped.waitingCross.southZ : ped.waitingCross.northZ;
        ped.crossing = { intersectionId: ped.waitingCross.intersectionId, targetZ };
        ped.waitingCross = false;
        ped.walking = true;
        return;
      }
      ped.walking = false;
      ped.angle = ped.waitingCross.fromNorth ? Math.PI / 2 : -Math.PI / 2;
      ped.headLookYaw = Math.sin(simTime * 1.4 + pedIdx) * 0.45; // Looks left/right for traffic
      ped.waitingCross.timer -= dt;
      if (ped.waitingCross.timer <= 0) {
        ped.waitingCross = false;
        ped.crossCooldown = 10;
        ped.angle = ped.dir > 0 ? 0 : Math.PI;
      }
      ped.walkPhase += dt * 2.0;
      return;
    }

    // Natural brief idle / window-shopping / chatting / greeting pause
    if (ped.waveTimer > 0) ped.waveTimer = Math.max(0, ped.waveTimer - dt);
    if (ped.idleTimer > 0) {
      ped.idleTimer = Math.max(0, ped.idleTimer - dt);
      ped.walking = false;
      if (isFull) ped.headLookYaw = Math.sin(simTime * 1.1 + pedIdx * 0.9) * 0.42;
      // Still gently yield space if another ped bumps into us
      if (Math.abs(ped.sepVx) > 0.1 || Math.abs(ped.sepVz) > 0.1) {
        const slid = collision.resolveSlide(ped.x, ped.z, ped.x + ped.sepVx * dt * 0.5, ped.z + ped.sepVz * dt * 0.5, NPC_RADIUS_M);
        ped.x = slid.x;
        ped.z = slid.z;
      }
      ped.walkPhase += dt * 1.6;
      return;
    }

    // Trigger occasional crosswalk check on Tagore sidewalks
    if (isFull && ped.sidewalk && ped.crossCooldown <= 0 && trafficLights) {
      const cw = findCrosswalkNear(ped);
      if (cw && (pedIdx % 3 === 0)) {
        if (trafficLights.canPedCross(cw.xw.intersectionId, "NS")) {
          ped.crossing = {
            intersectionId: cw.xw.intersectionId,
            targetZ: cw.fromNorth ? cw.xw.southZ : cw.xw.northZ
          };
          return;
        } else {
          ped.waitingCross = {
            intersectionId: cw.xw.intersectionId,
            fromNorth: cw.fromNorth,
            northZ: cw.xw.northZ,
            southZ: cw.xw.southZ,
            timer: 7.5
          };
          ped.walking = false;
          return;
        }
      }
    }

    // Trigger occasional idle/chat pause
    if (isFull) {
      ped.pauseCooldown -= dt;
      if (ped.pauseCooldown <= 0 && !ped.vehicle) {
        ped.idleTimer = 1.6 + ((pedIdx * 17) % 4) * 0.7;
        ped.pauseCooldown = 8.5 + ((pedIdx * 11) % 9);
        ped.walking = false;
        return;
      }
    }

    // Normal walking with sidewalk clamping, zone wandering, and NPC-to-NPC separation steering
    ped.walking = true;
    const baseVx = Math.cos(ped.angle) * ped.walkSpeed;
    const baseVz = Math.sin(ped.angle) * ped.walkSpeed;
    const nx = ped.x + (baseVx + ped.sepVx) * dt;
    const nz = ped.z + (baseVz + ped.sepVz) * dt;

    if (ped.sidewalk) {
      if (nx < ped.sidewalk.minX) { ped.dir = 1; ped.angle = 0; }
      else if (nx > ped.sidewalk.maxX) { ped.dir = -1; ped.angle = Math.PI; }
      // Gently keep sidewalk pedestrians near their brick footpath band while allowing side-steps
      const clampedZ = Math.max(ped.sidewalk.z - 1.9, Math.min(ped.sidewalk.z + 1.9, nz));
      const slid = collision.resolveSlide(ped.x, ped.z, nx, clampedZ, NPC_RADIUS_M);
      if (slid.collided) {
        ped.dir *= -1;
        ped.angle = ped.dir > 0 ? 0 : Math.PI;
      } else {
        ped.x = slid.x;
        ped.z = slid.z;
      }
    } else {
      ped.wanderTimer -= dt;
      if (ped.wanderTimer <= 0) {
        ped.wanderTimer = 3.5 + ((pedIdx * 13) % 5);
        // If drifting far from home zone, steer gently back toward zone center
        if (ped.zone) {
          const zdx = ped.zone.cx - ped.x;
          const zdz = ped.zone.cz - ped.z;
          const maxR = ped.zone.kind === "ring" ? (ped.zone.r + 24) : Math.max(ped.zone.rx || 16, ped.zone.rz || 16) + 12;
          if (zdx * zdx + zdz * zdz > maxR * maxR) {
            ped.angle = Math.atan2(zdz, zdx);
          } else {
            ped.angle += (((pedIdx * 7 + Math.floor(simTime)) % 5) - 2) * 0.45;
          }
        } else {
          ped.angle += (((pedIdx * 7 + Math.floor(simTime)) % 5) - 2) * 0.4;
        }
      }
      const slid = collision.resolveSlide(ped.x, ped.z, nx, nz, NPC_RADIUS_M);
      if (slid.collided) {
        ped.angle += Math.PI * 0.65;
      } else {
        ped.x = slid.x;
        ped.z = slid.z;
      }
    }

    // Natural stride cadence proportional to actual walking speed
    ped.walkPhase += dt * (2.95 * ped.walkSpeed);
  }

  function step(dt) {
    simTime += dt;
    const limit = state.activePedLimit || state.npcs.length;
    const px = state.player.x;
    const pz = state.player.z;

    // Throttled panic pulse when player drives very fast
    const nowMs = simTime * 1000;
    if (state.player.inCar && state.activeCar && Math.abs(state.activeCar.speed) > 14 && nowMs - lastFastPanicMs > 180) {
      lastFastPanicMs = nowMs;
      triggerPanic(state.activeCar.x, state.activeCar.z, 9.5);
    }

    buildSeparationGrid(limit, px, pz);

    let full = 0;
    let throttled = 0;
    let sleeping = 0;
    let fleeing = 0;
    let waitingCross = 0;

    for (let i = 0; i < state.npcs.length; i++) {
      const ped = state.npcs[i];
      if (i >= limit || ped.downed) continue;

      const dSq = (ped.x - px) ** 2 + (ped.z - pz) ** 2;
      if (dSq <= FULL_PED_DIST_SQ) {
        ped.tier = "full";
        full++;
        stepPed(ped, i, dt, true);
      } else if (dSq <= THROTTLED_PED_DIST_SQ) {
        ped.tier = "throttled";
        throttled++;
        ped.accumDt += dt;
        if (ped.accumDt >= THROTTLED_STEP_S) {
          stepPed(ped, i, ped.accumDt, false);
          ped.accumDt = 0;
        }
      } else {
        ped.tier = "sleeping";
        sleeping++;
        if (dSq > RECYCLE_PED_DIST_SQ && Math.random() < dt * 0.25) {
          tryRecyclePed(ped, i, px, pz);
        }
      }

      if (ped.fleeTimer > 0) fleeing++;
      if (ped.waitingCross) waitingCross++;
    }

    stats = {
      total: state.npcs.length,
      active: Math.min(state.npcs.length, limit),
      full,
      throttled,
      sleeping,
      fleeing,
      waitingCross
    };
  }

  function syncMeshes(world) {
    const limit = state.activePedLimit || state.npcs.length;
    const px = state.player.x;
    const pz = state.player.z;
    for (let i = 0; i < state.npcs.length; i++) {
      const ped = state.npcs[i];
      if (i >= limit) continue;
      if (ped.downed) {
        ped.rig.group.position.set(ped.x, world.groundY(ped.x, ped.z) + 0.16, ped.z);
        continue;
      }
      // Hide very distant sleeping peds cleanly (zero wasted shadow/draw calls far beyond view)
      const dSq = (ped.x - px) ** 2 + (ped.z - pz) ** 2;
      const inRange = dSq <= RECYCLE_PED_DIST_SQ;
      ped.rig.group.visible = inRange;
      if (!inRange) continue;

      ped.rig.group.position.set(ped.x, world.groundY(ped.x, ped.z), ped.z);
      ped.rig.group.rotation.y = -ped.angle;
      const locState = ped.fleeTimer > 0 ? "sprint" : ped.walking ? "walk" : "idle";
      charFactory.animateRig(ped.rig, {
        locState,
        phase: ped.walkPhase,
        speedRatio: ped.fleeTimer > 0 ? 1 : Math.min(0.85, ped.walkSpeed / 3.2),
        headLookYaw: ped.headLookYaw,
        wave: ped.waveTimer > 0,
        dt: 1 / 30
      });
    }
  }

  function dispose() {
    for (const ped of state.npcs) {
      if (ped.rig && ped.rig.group && ped.rig.group.parent) {
        ped.rig.group.parent.remove(ped.rig.group);
      }
    }
    state.npcs.length = 0;
    sepBuckets.clear();
  }

  function findInteractableNpc(px, pz) {
    const limit = state.activePedLimit || state.npcs.length;
    let best = null;
    let bestIdx = -1;
    let bestDSq = GREET_DIST_SQ;
    for (let i = 0; i < state.npcs.length && i < limit; i++) {
      const ped = state.npcs[i];
      if (ped.downed || ped.fleeTimer > 0 || ped.crossing) continue;
      if (ped.rig && ped.rig.group && !ped.rig.group.visible) continue;
      const dSq = (ped.x - px) ** 2 + (ped.z - pz) ** 2;
      if (dSq < bestDSq) {
        bestDSq = dSq;
        best = ped;
        bestIdx = i;
      }
    }
    return best ? { ped: best, index: bestIdx } : null;
  }

  function greetNpc(target, px, pz) {
    if (!target || !target.ped) return null;
    const { ped, index } = target;
    ped.idleTimer = 3.2;
    ped.waveTimer = 2.6;
    ped.walking = false;
    ped.waitingCross = false;
    ped.angle = Math.atan2(pz - ped.z, px - ped.x);
    return NPC_GREETINGS[Math.abs(index) % NPC_GREETINGS.length];
  }

  return {
    populate,
    setActiveLimit,
    triggerPanic,
    findInteractableNpc,
    greetNpc,
    step,
    syncMeshes,
    dispose,
    getStats: () => ({ ...stats })
  };
}
