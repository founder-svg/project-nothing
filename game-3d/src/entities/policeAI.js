// 1–5 Star Police & Wanted-Level AI System (Gujarat Police khaki officers + flashing patrol jeeps).
// Includes LOS escape cooldown, restricted Kandla Port / IXY Runway triggers, gunfire combat, and Busted respawn.
import { NPC_RADIUS_M, TILE_M } from "../core/config.js";

const POLICE_HQ = { name: "Gandhidham Police HQ (GMC)", x: 149 * TILE_M, z: 77.5 * TILE_M, angle: Math.PI };

const RESTRICTED_ZONES = [
  { id: "kandla_port_restricted", name: "Kandla Port Restricted Zone", minX: 152 * TILE_M, maxX: 182 * TILE_M, minZ: 90 * TILE_M, maxZ: 112 * TILE_M, stars: 3 },
  { id: "ixy_runway_restricted", name: "Kandla Airport (IXY) Runway", minX: 118 * TILE_M, maxX: 162 * TILE_M, minZ: 26 * TILE_M, maxZ: 38 * TILE_M, stars: 2 }
];

const TIER_CAPS = [
  { jeeps: 0, officers: 0 }, // 0★
  { jeeps: 0, officers: 2 }, // 1★
  { jeeps: 1, officers: 3 }, // 2★
  { jeeps: 2, officers: 4 }, // 3★
  { jeeps: 3, officers: 5 }, // 4★
  { jeeps: 4, officers: 6 }  // 5★
];

export function checkRestrictedZone(x, z) {
  for (const rz of RESTRICTED_ZONES) {
    if (x >= rz.minX && x <= rz.maxX && z >= rz.minZ && z <= rz.maxZ) return rz;
  }
  return null;
}

export function createPoliceAI({ scene, state, world, collision, vehicleSys, charFactory, combat, eventBus, onBusted }) {
  const officers = [];
  const jeeps = [];
  let heat = 0; // 0..5 continuous float -> Math.floor/ceil stars
  let lastSeenTimer = 0;
  let losCheckTimer = 0;
  let inSight = false;
  let busted = false;
  let bustedTimer = 0;
  let spawnCooldown = 0;
  let sirenPhase = 0;

  function setStars(targetStars) {
    const clamped = Math.max(0, Math.min(5, Math.floor(targetStars)));
    if (clamped > Math.floor(heat)) heat = clamped;
    state.player.wantedLevel = Math.min(5, Math.floor(heat));
    lastSeenTimer = 0;
    inSight = state.player.wantedLevel > 0;
  }

  function addHeat(amount, minStars = 1) {
    if (busted) return;
    heat = Math.min(5, Math.max(heat + amount, minStars));
    state.player.wantedLevel = Math.min(5, Math.floor(heat));
    lastSeenTimer = 0;
    inSight = true;
    eventBus.emit("police:wantedChanged", { stars: state.player.wantedLevel });
  }

  function clearWanted() {
    heat = 0;
    state.player.wantedLevel = 0;
    lastSeenTimer = 0;
    inSight = false;
    // Remove active police units cleanly
    for (const o of officers) {
      if (scene && o.rig && o.rig.group) scene.remove(o.rig.group);
    }
    officers.length = 0;
    for (const j of jeeps) {
      if (scene && j.vehicle && j.vehicle.model && j.vehicle.model.group) {
        scene.remove(j.vehicle.model.group);
      }
      const idx = state.vehicles.indexOf(j.vehicle);
      if (idx !== -1) state.vehicles.splice(idx, 1);
    }
    jeeps.length = 0;
    eventBus.emit("police:wantedChanged", { stars: 0 });
  }

  function hasLineOfSight(ax, az, bx, bz) {
    const dist = Math.hypot(bx - ax, bz - az);
    if (dist > 68) return false;
    const steps = Math.max(2, Math.ceil(dist / 6));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (collision.collidesBuilding(ax + (bx - ax) * t, az + (bz - az) * t, 0.3)) return false;
    }
    return true;
  }

  function attachLightbar(vehicle) {
    if (typeof THREE === "undefined" || !vehicle || !vehicle.model || !vehicle.model.bodyGroup) return null;
    const bar = new THREE.Group();
    bar.position.set(-0.4, 2.15, 0);
    const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const blueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const redLamp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.45), redMat);
    redLamp.position.set(0, 0, -0.35);
    const blueLamp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.45), blueMat);
    blueLamp.position.set(0, 0, 0.35);
    bar.add(redLamp, blueLamp);
    vehicle.model.bodyGroup.add(bar);
    return { redMat, blueMat };
  }

  function spawnOfficer(angleHint) {
    const dist = 34 + (officers.length * 7) % 16;
    const a = angleHint !== undefined ? angleHint : (officers.length * 1.45);
    const rawX = state.player.x + Math.cos(a) * dist;
    const rawZ = state.player.z + Math.sin(a) * dist;
    const [x, z] = collision.findSafeLandNear(rawX, rawZ, NPC_RADIUS_M, 6);
    const rig = charFactory ? charFactory.buildPoliceOfficer() : null;
    if (scene && rig && rig.group) scene.add(rig.group);
    const officer = {
      x,
      z,
      angle: Math.atan2(state.player.z - z, state.player.x - x),
      rig,
      hp: 75,
      downed: false,
      fireCooldown: 1.2,
      walkPhase: 0,
      onHit(dmg) {
        if (this.downed) return;
        this.hp -= dmg;
        if (this.hp <= 0) {
          this.downed = true;
          if (this.rig && this.rig.group) this.rig.group.rotation.z = Math.PI * 0.48;
          addHeat(0.8, 2);
        } else {
          addHeat(0.35, 1);
        }
      }
    };
    officers.push(officer);
    return officer;
  }

  function spawnPatrolJeep() {
    const a = (jeeps.length * 2.1 + 0.7);
    const dist = 58 + (jeeps.length * 9) % 20;
    const [x, z] = collision.findSafeLandNear(
      state.player.x + Math.cos(a) * dist,
      state.player.z + Math.sin(a) * dist,
      2.6,
      10
    );
    const veh = vehicleSys.spawnVehicle({
      x,
      z,
      angle: Math.atan2(state.player.z - z, state.player.x - x),
      color: 0x0f172a,
      type: "mahindra-jeep",
      ownership: "police"
    });
    veh.isPolice = true;
    const lightbar = attachLightbar(veh);
    const unit = { vehicle: veh, lightbar };
    jeeps.push(unit);
    return unit;
  }

  // Subscribe to crime events
  if (eventBus) {
    eventBus.on("crime:gunshot", () => addHeat(0.35, 1));
    eventBus.on("crime:assault", ({ fatal }) => addHeat(fatal ? 1.1 : 0.65, fatal ? 2 : 1));
    eventBus.on("vehicle:hijacked", () => addHeat(0.65, 1));
    eventBus.on("crime:explosion", () => addHeat(1.4, 2));
    eventBus.on("player:respawned", () => clearWanted());
  }

  function triggerBusted() {
    busted = true;
    bustedTimer = 2.6;
    eventBus.emit("player:busted", { x: state.player.x, z: state.player.z });
  }

  function step(dt) {
    if (busted) {
      bustedTimer -= dt;
      if (bustedTimer <= 0) {
        busted = false;
        clearWanted();
        const [rx, rz] = collision.findSafeLandNear(POLICE_HQ.x, POLICE_HQ.z, 1.5);
        state.player.inCar = false;
        state.player.x = rx;
        state.player.z = rz;
        state.player.y = world.groundY(rx, rz);
        state.player.angle = POLICE_HQ.angle;
        state.player.health = state.player.maxHealth;
        if (onBusted) onBusted(POLICE_HQ);
      }
      return;
    }

    // Restricted zone check
    const rz = checkRestrictedZone(state.player.x, state.player.z);
    if (rz && state.player.wantedLevel < rz.stars) {
      setStars(rz.stars);
      eventBus.emit("police:restrictedZone", { zone: rz });
    }

    const stars = state.player.wantedLevel || 0;
    if (stars <= 0) return;

    sirenPhase += dt * 10;
    spawnCooldown = Math.max(0, spawnCooldown - dt);
    const cap = TIER_CAPS[stars] || TIER_CAPS[1];
    const aliveOfficers = officers.filter(o => !o.downed);

    if (spawnCooldown <= 0) {
      if (aliveOfficers.length < cap.officers) {
        spawnOfficer();
        spawnCooldown = 1.6;
      } else if (jeeps.length < cap.jeeps) {
        spawnPatrolJeep();
        spawnCooldown = 2.5;
      }
    }

    // Staggered LOS check (5 Hz)
    losCheckTimer -= dt;
    if (losCheckTimer <= 0) {
      losCheckTimer = 0.2;
      inSight = false;
      for (const o of aliveOfficers) {
        if (hasLineOfSight(o.x, o.z, state.player.x, state.player.z)) { inSight = true; break; }
      }
      if (!inSight) {
        for (const j of jeeps) {
          if (hasLineOfSight(j.vehicle.x, j.vehicle.z, state.player.x, state.player.z)) { inSight = true; break; }
        }
      }
    }

    if (inSight) {
      lastSeenTimer = 0;
    } else {
      lastSeenTimer += dt;
      if (lastSeenTimer > 12) {
        clearWanted();
        return;
      }
    }

    // Update foot officers
    const pSpd = state.player.inCar && state.activeCar ? Math.abs(state.activeCar.speed) : 0;
    for (const o of aliveOfficers) {
      const dx = state.player.x - o.x;
      const dz = state.player.z - o.z;
      const d = Math.hypot(dx, dz) || 0.01;
      o.angle = Math.atan2(dz, dx);

      if (d > 2.6) {
        const moveSpd = stars >= 3 ? 6.6 : 5.4;
        const slid = collision.resolveSlide(
          o.x, o.z,
          o.x + (dx / d) * moveSpd * dt,
          o.z + (dz / d) * moveSpd * dt,
          NPC_RADIUS_M
        );
        o.x = slid.x;
        o.z = slid.z;
        o.walkPhase += dt * 10;
      }

      // Bust player if close at low heat & slow/on foot
      if (stars <= 2 && d < 3.1 && pSpd < 3.0) {
        triggerBusted();
        return;
      }

      // Shoot at player at 3★+ when in sight
      if (stars >= 2 && d < 34 && inSight) {
        o.fireCooldown -= dt;
        if (o.fireCooldown <= 0) {
          o.fireCooldown = stars >= 4 ? 1.05 : 1.7;
          if (combat) combat.damagePlayer(stars >= 4 ? 10 : 6);
        }
      }
    }

    // Update flashing patrol jeeps
    const redOn = Math.sin(sirenPhase) > 0;
    for (const j of jeeps) {
      const v = j.vehicle;
      if (j.lightbar) {
        j.lightbar.redMat.color.setHex(redOn ? 0xff2222 : 0x3b0a0a);
        j.lightbar.blueMat.color.setHex(redOn ? 0x0a1c42 : 0x3b82f6);
      }
      const dx = state.player.x - v.x;
      const dz = state.player.z - v.z;
      const d = Math.hypot(dx, dz) || 0.01;
      if (d > 10) {
        const wantA = Math.atan2(dz, dx);
        let diff = (wantA - v.angle) % (Math.PI * 2);
        if (diff > Math.PI) diff -= Math.PI * 2;
        if (diff < -Math.PI) diff += Math.PI * 2;
        v.angle += Math.max(-2.1 * dt, Math.min(2.1 * dt, diff * 4 * dt));
        const chaseSpd = Math.min(24 + stars * 3, d * 0.8 + 10);
        v.speed += (chaseSpd - v.speed) * Math.min(1, dt * 4);
        v.vx = Math.cos(v.angle) * v.speed;
        v.vz = Math.sin(v.angle) * v.speed;
        const nx = v.x + v.vx * dt;
        const nz = v.z + v.vz * dt;
        if (collision.canTravel(v.x, v.z, nx, nz, v.spec.radius)) {
          v.x = nx;
          v.z = nz;
        } else {
          v.speed *= 0.25;
          v.angle += 0.5 * dt;
        }
        v.wheelSpin -= (v.speed * dt) / v.spec.wheelRadius;
      } else {
        v.speed *= 0.85;
      }
    }
  }

  function syncMeshes() {
    for (const o of officers) {
      if (!o.rig || !o.rig.group) continue;
      if (o.downed) {
        o.rig.group.position.set(o.x, world.groundY(o.x, o.z) + 0.16, o.z);
        continue;
      }
      o.rig.group.position.set(o.x, world.groundY(o.x, o.z), o.z);
      o.rig.group.rotation.y = -o.angle;
      if (charFactory) {
        charFactory.animateRig(o.rig, { locState: "sprint", phase: o.walkPhase, speedRatio: 0.8 });
      }
    }
  }

  return {
    officers,
    jeeps,
    addHeat,
    setStars,
    clearWanted,
    step,
    syncMeshes,
    getTargets: () => officers,
    getHudInfo: () => ({
      stars: state.player.wantedLevel || 0,
      cooling: !inSight && (state.player.wantedLevel || 0) > 0,
      busted
    }),
    getStats: () => ({ stars: state.player.wantedLevel || 0, officers: officers.length, jeeps: jeeps.length, inSight, lastSeenTimer })
  };
}
