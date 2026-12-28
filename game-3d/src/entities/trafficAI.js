// Moving Left-Hand Indian Traffic AI across Gandhidham, Oslo Circle, Adipur, Anjar, GIDC & Shinay.
// Features: traffic light compliance, roundabout yield, agile auto/two-wheeler weaving/overtaking,
// impatience horn events, object pooling, player-centered recycling, and distance-based AI throttling.

const TRAFFIC_TYPES = [
  { type: "auto", color: 0x14532d, agile: true },
  { type: "baleno", color: 0x64748b, agile: false },
  { type: "dzire", color: 0xf1f5f9, agile: false },
  { type: "harrier", color: 0x3b424c, agile: false },
  { type: "thar", color: 0x1f2937, agile: false },
  { type: "bullet", color: 0x111827, agile: true },
  { type: "pulsar", color: 0x1d4ed8, agile: true },
  { type: "activa", color: 0xe2e8f0, agile: true },
  { type: "ace", color: 0xeab308, agile: false },
  { type: "mahindra-jeep", color: 0x526d82, agile: false },
  { type: "tata-407", color: 0x1d4ed8, agile: false }
];

const FULL_AI_DIST_SQ = 95 * 95;
const THROTTLED_AI_DIST_SQ = 220 * 220;
const RECYCLE_DIST_SQ = 275 * 275;
const THROTTLED_STEP_S = 0.1; // ~10 Hz for mid-range traffic
const HORN_GLOBAL_COOLDOWN_S = 4.5;

function angleDiff(target, current) {
  let d = (target - current) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createTrafficAI({ roadGraph, vehicleSys, state, collision, eventBus, trafficLights = null }) {
  const agents = []; // Active AI-managed agents: { vehicle, loop, wpIdx, cruiseSpeed, ... }
  const pool = []; // All spawned pool slots (never destroyed during runtime)
  let simTime = 0;
  let lastHornTime = -10;
  let stats = { total: 0, active: 0, full: 0, throttled: 0, sleeping: 0, stoppedAtRed: 0, weaving: 0, pooled: 0 };

  function makePersonality(seed) {
    const agg = 0.25 + ((seed * 37) % 10) * 0.075; // 0.25..0.925
    return {
      aggression: agg,
      speedMul: 0.8 + ((seed * 13) % 6) * 0.055, // 0.80..1.075
      patience: 2.8 + ((seed * 17) % 5) * 0.85, // 2.8..6.2s before horn
      weaveBias: seed % 2 === 0 ? -1 : 1
    };
  }

  function isClearSpawn(x, z, minClear = 15.5) {
    const minSq = minClear * minClear;
    for (const v of state.vehicles) {
      if (v.model && v.model.group && v.model.group.visible === false) continue;
      const dx = v.x - x;
      const dz = v.z - z;
      if (dx * dx + dz * dz < minSq) return false;
    }
    return true;
  }

  function assignToLoop(agent, loop, wpIdx) {
    const pts = loop.points;
    const i0 = ((wpIdx % pts.length) + pts.length) % pts.length;
    const cur = pts[i0];
    const next = pts[(i0 + 1) % pts.length];
    const v = agent.vehicle;
    v.x = cur.x;
    v.z = cur.z;
    v.vx = 0;
    v.vz = 0;
    v.speed = 0;
    v.braking = false;
    v.angle = Math.atan2(next.z - cur.z, next.x - cur.x);
    agent.loop = loop;
    agent.wpIdx = (i0 + 1) % pts.length;
    agent.laneOffset = 0;
    agent.targetLaneOffset = 0;
    agent.weaveTimer = 0;
    agent.stuckTimer = 0;
    agent.hornTimer = 0;
    agent.stoppedAtSignal = false;
    agent.accumDt = 0;
    const limit = Math.min(loop.speedLimit, v.spec.maxSpeed * 0.56);
    agent.cruiseSpeed = limit * agent.personality.speedMul;
  }

  function spawnAgent(loop, wpIdx, typeIdx) {
    const pts = loop.points;
    const cur = pts[wpIdx % pts.length];
    const next = pts[(wpIdx + 1) % pts.length];
    const angle = Math.atan2(next.z - cur.z, next.x - cur.x);
    const tpl = TRAFFIC_TYPES[typeIdx % TRAFFIC_TYPES.length];

    if (!isClearSpawn(cur.x, cur.z, 15.5)) return null;

    const v = vehicleSys.spawnVehicle({
      x: cur.x,
      z: cur.z,
      angle,
      color: tpl.color,
      type: tpl.type,
      ownership: "npc",
      plateIdx: typeIdx
    });
    v.aiManaged = true;
    const personality = makePersonality(typeIdx + 1);
    const speedLimit = Math.min(loop.speedLimit, v.spec.maxSpeed * 0.56);
    const agent = {
      id: `tr_${pool.length}`,
      vehicle: v,
      loop,
      wpIdx: (wpIdx + 1) % pts.length,
      cruiseSpeed: speedLimit * personality.speedMul,
      personality,
      canWeave: tpl.agile,
      laneOffset: 0,
      targetLaneOffset: 0,
      weaveTimer: 0,
      stuckTimer: 0,
      hornTimer: 0,
      stoppedAtSignal: false,
      accumDt: (typeIdx % 5) * 0.02,
      tier: "full",
      detached: false
    };
    agents.push(agent);
    pool.push(agent);
    return agent;
  }

  function populate(count = 22) {
    const loops = roadGraph.trafficLoops || [];
    if (loops.length === 0) return agents;

    const byId = new Map(loops.map(l => [l.id, l]));
    const osloLoop = byId.get("oslo_roundabout") || loops[0];
    const tagoreLoop = byId.get("tagore_corridor") || loops[1] || loops[0];
    const districtLoops = loops.filter(l => l !== osloLoop && l !== tagoreLoop);

    // Weighted city-wide distribution: Oslo Circle + Tagore artery + Adipur/Anjar/GIDC/Shinay loops
    let spawned = 0;
    const osloTarget = Math.min(3, count);
    for (let i = 0; i < osloTarget && spawned < count; i++) {
      const wpIdx = Math.floor((i / osloTarget) * osloLoop.points.length);
      if (spawnAgent(osloLoop, wpIdx, spawned)) spawned++;
    }

    const districtTarget = districtLoops.length > 0 ? Math.min(districtLoops.length * 2, Math.floor(count * 0.35)) : 0;
    const tagoreTarget = Math.max(4, count - osloTarget - districtTarget);

    for (let i = 0; i < tagoreLoop.points.length && spawned < osloTarget + tagoreTarget && spawned < count; i++) {
      const wpIdx = Math.floor((i / Math.max(1, tagoreTarget)) * tagoreLoop.points.length) % tagoreLoop.points.length;
      if (spawnAgent(tagoreLoop, wpIdx, spawned + 3)) spawned++;
    }

    if (districtLoops.length > 0) {
      let idx = 0;
      while (spawned < count && idx < districtLoops.length * 4) {
        const dl = districtLoops[idx % districtLoops.length];
        const wpIdx = Math.floor((idx / districtLoops.length) * 3) % dl.points.length;
        if (spawnAgent(dl, wpIdx, spawned + 7)) spawned++;
        idx++;
      }
    }

    // Top up on Tagore corridor if any district slot skipped due to spawn overlap
    for (let i = 0; i < tagoreLoop.points.length && spawned < count; i++) {
      if (spawnAgent(tagoreLoop, i, spawned + 11)) spawned++;
    }

    stats.total = agents.length;
    stats.pooled = pool.length;
    return agents;
  }

  // Stop AI driving a vehicle the moment the player hijacks or enters it
  if (eventBus) {
    eventBus.on("vehicle:hijacked", ({ vehicle }) => detach(vehicle));
    eventBus.on("vehicle:entered", ({ vehicle }) => detach(vehicle));
    eventBus.on("player:fastTravel", ({ x, z }) => {
      const limit = state.activeTrafficLimit || agents.length;
      for (let i = 0; i < agents.length && i < limit; i++) {
        const a = agents[i];
        if ((a.vehicle.x - x) ** 2 + (a.vehicle.z - z) ** 2 > RECYCLE_DIST_SQ) {
          tryRecycleAgent(a, x, z);
        }
      }
    });
  }

  function detach(vehicle) {
    const idx = agents.findIndex(a => a.vehicle === vehicle);
    if (idx !== -1) {
      agents[idx].vehicle.aiManaged = false;
      agents[idx].detached = true;
      agents.splice(idx, 1);
      stats.total = agents.length;
    }
  }

  function setActiveLimit(maxTraffic) {
    state.activeTrafficLimit = maxTraffic;
    for (let i = 0; i < agents.length; i++) {
      const active = i < maxTraffic;
      const v = agents[i].vehicle;
      if (v.model && v.model.group) v.model.group.visible = active;
    }
  }

  function isRoundaboutOccupied(v, zone) {
    const dcx = v.x - zone.x;
    const dcz = v.z - zone.z;
    const distFromCenterSq = dcx * dcx + dcz * dcz;
    // Only yield when approaching the entry ring from outside
    if (distFromCenterSq < zone.outerR * zone.outerR || distFromCenterSq > zone.entryR * zone.entryR) return false;
    // Compute vehicle's approach angle relative to roundabout center; circulating clockwise comes from (-sin, cos)
    const approachAng = Math.atan2(dcz, dcx);
    for (const other of state.vehicles) {
      if (other === v) continue;
      if (other.model && other.model.group && other.model.group.visible === false) continue;
      if (Math.abs(other.speed) < 1.2) continue;
      const ocx = other.x - zone.x;
      const ocz = other.z - zone.z;
      const odSq = ocx * ocx + ocz * ocz;
      if (odSq < zone.innerR * zone.innerR || odSq > zone.outerR * zone.outerR) continue;
      const oAng = Math.atan2(ocz, ocx);
      // In clockwise circulation, approaching traffic from driver's RIGHT sits just behind approachAng
      const rel = angleDiff(approachAng, oAng);
      if (rel > -0.15 && rel < 1.25) return true;
    }
    return false;
  }

  function canShiftLateral(v, fx, fz, offset) {
    // Perpendicular left/right unit vector (checks midpoint & destination to prevent side-swiping)
    const nx = -fz;
    const nz = fx;
    const tx = v.x + nx * offset + fx * 4.0;
    const tz = v.z + nz * offset + fz * 4.0;
    if (collision.isBlocked(tx, tz, v.spec.radius + 0.5)) return false;
    const mx = v.x + nx * offset * 0.5 + fx * 2.0;
    const mz = v.z + nz * offset * 0.5 + fz * 2.0;
    for (const other of state.vehicles) {
      if (other === v) continue;
      if (other.model && other.model.group && other.model.group.visible === false) continue;
      const r = v.spec.radius + other.spec.radius + 2.4;
      const rSq = r * r;
      const dx = other.x - tx;
      const dz = other.z - tz;
      if (dx * dx + dz * dz < rSq) return false;
      const mdx = other.x - mx;
      const mdz = other.z - mz;
      if (mdx * mdx + mdz * mdz < rSq) return false;
    }
    return true;
  }

  function tryRecycleAgent(agent, px, pz) {
    const loops = roadGraph.trafficLoops || [];
    if (loops.length === 0) return false;
    let bestLoop = null;
    let bestWp = -1;
    let bestScore = Infinity;

    for (const loop of loops) {
      const pts = loop.points;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const dSq = (p.x - px) * (p.x - px) + (p.z - pz) * (p.z - pz);
        // Recycle quietly into a sweet spot ring (95–210m from player, no pop-in!)
        if (dSq < 95 * 95 || dSq > 210 * 210) continue;
        if (!isClearSpawn(p.x, p.z, 18)) continue;
        if (dSq < bestScore) {
          bestScore = dSq;
          bestLoop = loop;
          bestWp = i;
        }
      }
    }

    if (bestLoop && bestWp !== -1) {
      assignToLoop(agent, bestLoop, bestWp);
      return true;
    }
    return false;
  }

  function stepAgent(agent, dt, isFull) {
    const v = agent.vehicle;
    const pts = agent.loop.points;
    const target = pts[agent.wpIdx];
    const baseDx = target.x - v.x;
    const baseDz = target.z - v.z;
    const dist = Math.hypot(baseDx, baseDz);

    if (dist < 7.5) {
      agent.wpIdx = (agent.wpIdx + 1) % pts.length;
    }

    // Apply subtle Indian lateral weave offset for agile two-wheelers & autos filtering past slow vehicles
    let aimX = target.x;
    let aimZ = target.z;
    if (isFull && Math.abs(agent.laneOffset) > 0.05 && dist > 6) {
      const invD = 1 / dist;
      aimX += -baseDz * invD * agent.laneOffset;
      aimZ += baseDx * invD * agent.laneOffset;
    }

    const dx = aimX - v.x;
    const dz = aimZ - v.z;
    const wantAngle = Math.atan2(dz, dx);
    const diff = angleDiff(wantAngle, v.angle);
    const maxTurn = v.spec.turnRate * 0.95 * dt;
    v.angle += Math.max(-maxTurn, Math.min(maxTurn, diff * Math.min(1, dt * 6)));
    v.steerAngle += (-Math.max(-0.45, Math.min(0.45, diff)) - v.steerAngle) * Math.min(1, dt * 8);

    // Slow down for sharp corners
    let desiredSpd = agent.cruiseSpeed * (Math.abs(diff) > 0.65 ? 0.45 : Math.abs(diff) > 0.35 ? 0.72 : 1.0);
    const fx = Math.cos(v.angle);
    const fz = Math.sin(v.angle);
    let blockedAhead = false;
    let blockingVeh = null;
    agent.stoppedAtSignal = false;

    // 1. Traffic light check (stops cleanly before stop line on Red/Yellow)
    if (trafficLights) {
      const sig = trafficLights.queryStopForVehicle(v.x, v.z, fx, fz, Math.abs(v.speed));
      if (sig && sig.shouldStop) {
        if (sig.distToStop <= 3.6) {
          desiredSpd = 0;
          blockedAhead = true;
          agent.stoppedAtSignal = true;
        } else {
          const factor = Math.max(0.18, (sig.distToStop - 3.2) / 18);
          desiredSpd = Math.min(desiredSpd, agent.cruiseSpeed * factor);
          if (sig.distToStop < 7.0) agent.stoppedAtSignal = true;
        }
      }
    }

    // 2. Oslo Circle roundabout yield-to-circulating check (skip if already on the roundabout loop)
    if (isFull && !agent.stoppedAtSignal && roadGraph.roundaboutZone && agent.loop.id !== "oslo_roundabout") {
      if (isRoundaboutOccupied(v, roadGraph.roundaboutZone)) {
        desiredSpd = Math.min(desiredSpd, 1.5);
        blockedAhead = true;
      }
    }

    // 3. Forward obstacle / vehicle spacing check with squared-distance early-out
    const inRoundabout = agent.loop.id === "oslo_roundabout";
    const coneDot = inRoundabout ? 0.45 : (isFull ? 0.68 : 0.74);
    let nearestAheadDist = Infinity;
    for (const other of state.vehicles) {
      if (other === v) continue;
      if (other.model && other.model.group && other.model.group.visible === false) continue;
      const ox = other.x - v.x;
      const oz = other.z - v.z;
      const minGap = v.spec.radius + other.spec.radius + (isFull ? 15.5 : 12.5);
      const dSq = ox * ox + oz * oz;
      if (dSq > minGap * minGap || dSq < 0.0001) continue;
      const d = Math.sqrt(dSq);
      const dot = (ox * fx + oz * fz) / d;
      if (dot > coneDot) {
        const brakeDist = v.spec.radius + other.spec.radius + (inRoundabout ? 5.8 : 5.2);
        if (d < brakeDist) {
          desiredSpd = 0;
          blockedAhead = true;
          blockingVeh = other;
          nearestAheadDist = d;
          break;
        } else {
          const factor = (d - brakeDist) / Math.max(1, minGap - brakeDist);
          const cap = agent.cruiseSpeed * Math.max(0.14, factor);
          if (cap < desiredSpd) desiredSpd = cap;
          if (d < nearestAheadDist) {
            nearestAheadDist = d;
            blockingVeh = other;
          }
        }
      }
    }

    // 4. Indian two-wheeler & auto-rickshaw agile filtering/overtaking around slow vehicles
    if (isFull && agent.canWeave && !agent.stoppedAtSignal && blockingVeh && Math.abs(blockingVeh.speed) < agent.cruiseSpeed * 0.65 && agent.loop.id !== "oslo_roundabout") {
      const side = agent.personality.weaveBias * 2.55;
      if (canShiftLateral(v, fx, fz, side)) {
        agent.targetLaneOffset = side;
        agent.weaveTimer = 2.6;
        desiredSpd = Math.max(desiredSpd, agent.cruiseSpeed * 0.52);
      } else if (canShiftLateral(v, fx, fz, -side)) {
        agent.targetLaneOffset = -side;
        agent.weaveTimer = 2.6;
        desiredSpd = Math.max(desiredSpd, agent.cruiseSpeed * 0.52);
      }
    } else if (agent.weaveTimer > 0) {
      agent.weaveTimer = Math.max(0, agent.weaveTimer - dt);
      if (agent.weaveTimer === 0) agent.targetLaneOffset = 0;
    }
    agent.laneOffset += (agent.targetLaneOffset - agent.laneOffset) * Math.min(1, dt * 2.6);

    // 5. Yield to on-foot player crossing directly ahead
    if (isFull && !state.player.inCar) {
      const px = state.player.x - v.x;
      const pz = state.player.z - v.z;
      const pdSq = px * px + pz * pz;
      if (pdSq < 13.5 * 13.5 && pdSq > 0.0001) {
        const pd = Math.sqrt(pdSq);
        if ((px * fx + pz * fz) / pd > 0.78) {
          desiredSpd = 0;
          blockedAhead = true;
        }
      }
    }

    // 6. Impatience horn when stuck behind a vehicle/player (NOT at a red light!)
    if (isFull && blockedAhead && !agent.stoppedAtSignal && Math.abs(v.speed) < 1.2) {
      agent.hornTimer += dt;
      if (agent.hornTimer > agent.personality.patience && simTime - lastHornTime > HORN_GLOBAL_COOLDOWN_S) {
        lastHornTime = simTime;
        agent.hornTimer = 0;
        const dPlayer = Math.hypot(v.x - state.player.x, v.z - state.player.z);
        if (eventBus && dPlayer < 105) {
          eventBus.emit("traffic:horn", { x: v.x, z: v.z, distToPlayer: dPlayer, vehicle: v });
        }
      }
    } else {
      agent.hornTimer = Math.max(0, agent.hornTimer - dt * 0.5);
    }

    // 7. Smooth accel / decel & brake light state
    const rate = desiredSpd < v.speed ? 24 : 10.5;
    v.speed += (desiredSpd - v.speed) * Math.min(1, rate * dt * 0.42);
    if (Math.abs(v.speed) < 0.05 && desiredSpd === 0) v.speed = 0;
    v.braking = desiredSpd < v.speed - 0.6 || (agent.stoppedAtSignal && v.speed < 0.5);

    v.vx = fx * v.speed;
    v.vz = fz * v.speed;
    const nx = v.x + v.vx * dt;
    const nz = v.z + v.vz * dt;
    if (collision.canTravel(v.x, v.z, nx, nz, v.spec.radius)) {
      v.x = nx;
      v.z = nz;
      agent.stuckTimer = blockedAhead ? 0 : Math.max(0, agent.stuckTimer - dt);
    } else {
      v.speed *= 0.2;
      v.vx = 0;
      v.vz = 0;
      agent.stuckTimer += dt;
    }

    v.wheelSpin -= (v.speed * dt) / v.spec.wheelRadius;
    v.roll += ((Math.max(-1, Math.min(1, diff)) * (v.spec.leanIn ? -0.22 : 0.06)) - v.roll) * Math.min(1, dt * 6);
    v.pitch += ((v.braking ? 0.045 : 0) - v.pitch) * Math.min(1, dt * 8);

    // Deadlock recovery only when safely away from player AND target waypoint is unoccupied
    if (agent.stuckTimer > 6) {
      const dpSq = (v.x - state.player.x) ** 2 + (v.z - state.player.z) ** 2;
      if (dpSq > 85 * 85 && isClearSpawn(target.x, target.z, 16)) {
        v.x = target.x;
        v.z = target.z;
        v.speed = 0;
        v.vx = 0;
        v.vz = 0;
        agent.stuckTimer = 0;
      }
    }
  }

  function step(dt) {
    simTime += dt;
    const limit = state.activeTrafficLimit || agents.length;
    const px = state.player.x;
    const pz = state.player.z;

    let full = 0;
    let throttled = 0;
    let sleeping = 0;
    let stoppedAtRed = 0;
    let weaving = 0;

    for (let i = 0; i < agents.length; i++) {
      const agent = agents[i];
      const v = agent.vehicle;
      if (i >= limit || (state.player.inCar && v === state.activeCar)) continue;

      const dSq = (v.x - px) * (v.x - px) + (v.z - pz) * (v.z - pz);

      if (dSq <= FULL_AI_DIST_SQ) {
        agent.tier = "full";
        full++;
        stepAgent(agent, dt, true);
      } else if (dSq <= THROTTLED_AI_DIST_SQ) {
        agent.tier = "throttled";
        throttled++;
        agent.accumDt += dt;
        if (agent.accumDt >= THROTTLED_STEP_S) {
          stepAgent(agent, agent.accumDt, false);
          agent.accumDt = 0;
        }
      } else {
        agent.tier = "sleeping";
        sleeping++;
        // Quietly recycle far-away agents into active road loops near the player
        if (dSq > RECYCLE_DIST_SQ && Math.random() < dt * 0.25) {
          tryRecycleAgent(agent, px, pz);
        }
      }

      if (agent.stoppedAtSignal) stoppedAtRed++;
      if (Math.abs(agent.laneOffset) > 0.35) weaving++;
    }

    stats = {
      total: agents.length,
      active: Math.min(agents.length, limit),
      full,
      throttled,
      sleeping,
      stoppedAtRed,
      weaving,
      pooled: pool.length
    };
  }

  return {
    agents,
    pool,
    populate,
    detach,
    setActiveLimit,
    step,
    getStats: () => ({ ...stats })
  };
}
