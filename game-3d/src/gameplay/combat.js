// Third-person combat, hitscan raycasting, pooled tracers/explosions, NPC knockdown & hospital respawn.
import { TILE_M } from "../core/config.js";
import { createWeaponInventory } from "./weapons.js";

const HOSPITALS = [
  { id: "sterling_hospital", name: "Sterling Hospital (Gandhidham)", x: 162 * TILE_M, z: 54 * TILE_M, angle: Math.PI },
  { id: "rambagh_hospital", name: "Rambagh Hospital (Adipur)", x: 97 * TILE_M, z: 78 * TILE_M, angle: 0 }
];

export function nearestHospital(x, z) {
  let best = HOSPITALS[0];
  let bestD = Infinity;
  for (const h of HOSPITALS) {
    const d = Math.hypot(h.x - x, h.z - z);
    if (d < bestD) { bestD = d; best = h; }
  }
  return best;
}

export function createCombatSystem({ scene, state, world, collision, eventBus, onRespawn }) {
  const inventory = createWeaponInventory();
  let cooldown = 0;
  let reloadTimer = 0;
  let wastedTimer = 0;
  let wasted = false;

  // Pooled tracer lines & explosion rings (safe in headless Node tests when THREE is undefined)
  const tracers = [];
  const blasts = [];
  const hasThree = typeof THREE !== "undefined" && Boolean(scene);

  function spawnTracer(x1, y1, z1, x2, y2, z2, color = 0xfef08a) {
    if (!hasThree) return;
    const pts = [new THREE.Vector3(x1, y1, z1), new THREE.Vector3(x2, y2, z2)];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    tracers.push({ line, geo, mat, life: 0.085 });
  }

  function spawnBlast(x, y, z, color = 0xf97316, maxScale = 9) {
    if (!hasThree) return;
    const geo = new THREE.RingGeometry(0.5, 1.4, 24);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y + 0.5, z);
    scene.add(ring);
    blasts.push({ mesh: ring, geo, mat, life: 0.45, maxLife: 0.45, maxScale });
  }

  // Swept 2D raycast against buildings/props, vehicles, and NPCs/officers
  function castShot(ox, oy, oz, dirX, dirZ, range, damage, extraTargets = []) {
    const stepM = 1.6;
    const steps = Math.ceil(range / stepM);
    let hitX = ox + dirX * range;
    let hitZ = oz + dirZ * range;
    let hitKind = "none";

    for (let i = 1; i <= steps; i++) {
      const dist = i * stepM;
      const sx = ox + dirX * dist;
      const sz = oz + dirZ * dist;

      // World geometry block
      if (collision.collidesStatic(sx, sz, 0.25)) {
        hitX = sx;
        hitZ = sz;
        hitKind = "world";
        break;
      }

      // Vehicles
      let hitVeh = null;
      for (const v of state.vehicles) {
        if (v.model && v.model.group && v.model.group.visible === false) continue;
        if (state.player.inCar && v === state.activeCar) continue;
        if (Math.hypot(v.x - sx, v.z - sz) < v.spec.radius) {
          hitVeh = v;
          break;
        }
      }
      if (hitVeh) {
        hitX = sx;
        hitZ = sz;
        hitKind = "vehicle";
        const wasAlive = hitVeh.health > 0;
        hitVeh.health = Math.max(0, hitVeh.health - damage);
        eventBus.emit("vehicle:impact", { vehicle: hitVeh, speed: 18, damage, kind: "gunshot" });
        if (wasAlive && hitVeh.health <= 0) {
          spawnBlast(hitVeh.x, hitVeh.y, hitVeh.z, 0xf97316, 12);
          eventBus.emit("combat:explosion", { x: hitVeh.x, z: hitVeh.z, vehicle: hitVeh });
          eventBus.emit("crime:explosion", { x: hitVeh.x, z: hitVeh.z });
        }
        break;
      }

      // NPC pedestrians
      let hitPed = null;
      for (const ped of state.npcs) {
        if (ped.downed) continue;
        if (ped.rig && ped.rig.group && ped.rig.group.visible === false) continue;
        if (Math.hypot(ped.x - sx, ped.z - sz) < 0.9) {
          hitPed = ped;
          break;
        }
      }
      if (hitPed) {
        hitX = sx;
        hitZ = sz;
        hitKind = "ped";
        hitPed.hp = (hitPed.hp !== undefined ? hitPed.hp : 60) - damage;
        if (hitPed.hp <= 0) {
          hitPed.downed = true;
          hitPed.walking = false;
          hitPed.fleeTimer = 0;
          if (hitPed.rig && hitPed.rig.group) hitPed.rig.group.rotation.z = Math.PI * 0.48;
          eventBus.emit("crime:assault", { x: hitPed.x, z: hitPed.z, fatal: true });
        } else {
          hitPed.fleeTimer = 7;
          hitPed.fleeAngle = Math.atan2(dirZ, dirX);
          eventBus.emit("crime:assault", { x: hitPed.x, z: hitPed.z, fatal: false });
        }
        break;
      }

      // Optional extra targets (e.g. M8 police officers)
      let hitExtra = null;
      for (const tgt of extraTargets) {
        if (tgt.downed) continue;
        if (Math.hypot(tgt.x - sx, tgt.z - sz) < 0.95) {
          hitExtra = tgt;
          break;
        }
      }
      if (hitExtra) {
        hitX = sx;
        hitZ = sz;
        hitKind = "enemy";
        hitExtra.onHit(damage, dirX, dirZ);
        break;
      }
    }

    spawnTracer(ox, oy, oz, hitX, oy - 0.08, hitZ);
    return { hitKind, hitX, hitZ };
  }

  function startReload() {
    const active = inventory.getActive();
    if (active.spec.kind !== "gun" || reloadTimer > 0) return false;
    if (active.mag >= active.spec.magSize || active.reserve <= 0) return false;
    reloadTimer = active.spec.reloadTime;
    eventBus.emit("combat:reload", { weaponId: active.id });
    return true;
  }

  function tryFire(aimAngle, extraTargets = []) {
    if (wasted || state.player.inCar || cooldown > 0 || reloadTimer > 0) return false;
    const active = inventory.getActive();
    const spec = active.spec;
    if (spec.kind === "gun" && !inventory.consumeRound()) {
      startReload();
      return false;
    }

    cooldown = 1 / spec.fireRate;
    const ox = state.player.x + Math.cos(aimAngle) * 0.7;
    const oy = state.player.y + 1.45;
    const oz = state.player.z + Math.sin(aimAngle) * 0.7;

    let lastHit = null;
    for (let i = 0; i < spec.pellets; i++) {
      const jitter = spec.spread > 0 ? (((i * 37 + Math.floor(performance.now())) % 100) / 100 - 0.5) * 2 * spec.spread : 0;
      const a = aimAngle + jitter;
      lastHit = castShot(ox, oy, oz, Math.cos(a), Math.sin(a), spec.range, spec.damage, extraTargets);
    }

    eventBus.emit("combat:shot", { weaponId: spec.id, kind: spec.kind, x: state.player.x, z: state.player.z, hit: lastHit });
    if (spec.kind === "gun") {
      eventBus.emit("crime:gunshot", { x: state.player.x, z: state.player.z, weaponId: spec.id });
    }
    return true;
  }

  function damagePlayer(amount) {
    if (wasted || amount <= 0) return;
    let rem = amount;
    if (state.player.armor > 0) {
      const absorbed = Math.min(state.player.armor, rem);
      state.player.armor -= absorbed;
      rem -= absorbed;
    }
    state.player.health = Math.max(0, state.player.health - rem);
    eventBus.emit("player:damaged", { health: state.player.health, armor: state.player.armor });
    if (state.player.health <= 0) {
      wasted = true;
      wastedTimer = 2.8;
      eventBus.emit("player:wasted", { x: state.player.x, z: state.player.z });
    }
  }

  function healPlayer(health = 100, armor = 0) {
    state.player.health = Math.min(state.player.maxHealth, Math.max(state.player.health, health));
    if (armor > 0) state.player.armor = Math.min(100, Math.max(state.player.armor, armor));
  }

  function step(dt, { firing = false, aimAngle = 0, extraTargets = [] } = {}) {
    if (cooldown > 0) cooldown = Math.max(0, cooldown - dt);
    if (reloadTimer > 0) {
      reloadTimer -= dt;
      if (reloadTimer <= 0) {
        reloadTimer = 0;
        inventory.finishReload();
      }
    }

    if (wasted) {
      wastedTimer -= dt;
      if (wastedTimer <= 0) {
        wasted = false;
        const hosp = nearestHospital(state.player.x, state.player.z);
        const [rx, rz] = collision.findSafeLandNear(hosp.x, hosp.z, 1.2);
        state.player.inCar = false;
        state.player.x = rx;
        state.player.z = rz;
        state.player.y = world.groundY(rx, rz);
        state.player.angle = hosp.angle;
        state.player.health = state.player.maxHealth;
        state.player.wantedLevel = 0;
        eventBus.emit("player:respawned", { hospital: hosp });
        if (onRespawn) onRespawn(hosp);
      }
    } else if (firing && !state.player.inCar) {
      tryFire(aimAngle, extraTargets);
    }

    // Update tracer VFX
    for (let i = tracers.length - 1; i >= 0; i--) {
      const t = tracers[i];
      t.life -= dt;
      if (t.life <= 0) {
        scene.remove(t.line);
        t.geo.dispose();
        t.mat.dispose();
        tracers.splice(i, 1);
      } else {
        t.mat.opacity = t.life / 0.085;
      }
    }

    // Update explosion blast rings
    for (let i = blasts.length - 1; i >= 0; i--) {
      const b = blasts[i];
      b.life -= dt;
      if (b.life <= 0) {
        scene.remove(b.mesh);
        b.geo.dispose();
        b.mat.dispose();
        blasts.splice(i, 1);
      } else {
        const p = 1 - b.life / b.maxLife;
        const s = 1 + p * b.maxScale;
        b.mesh.scale.set(s, s, 1);
        b.mat.opacity = 1 - p;
      }
    }
  }

  return {
    inventory,
    tryFire,
    startReload,
    damagePlayer,
    healPlayer,
    step,
    spawnBlast,
    isWasted: () => wasted,
    isReloading: () => reloadTimer > 0,
    getHudInfo: () => {
      const a = inventory.getActive();
      const rt = a.spec.reloadTime || 1;
      return {
        weaponId: a.id,
        weaponName: a.spec.name,
        kind: a.spec.kind,
        mag: a.mag,
        reserve: a.reserve,
        reloading: reloadTimer > 0,
        reloadProgress: reloadTimer > 0 ? Math.max(0, Math.min(1, 1 - reloadTimer / rt)) : 0,
        health: Math.round(state.player.health),
        maxHealth: state.player.maxHealth,
        armor: Math.round(state.player.armor),
        wasted
      };
    }
  };
}
