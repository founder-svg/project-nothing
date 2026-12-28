// Arcade-sim vehicle physics:
// - 2D forward/lateral velocity decomposition (slip-angle drifting!)
// - Per-class handling, speed-sensitive steering & front-wheel yaw
// - Suspension pitch (accel/brake) & body roll (or bike lean-in!)
// - Terrain-normal slope alignment for flyover ramps & hills
// - Vehicle-vs-vehicle impulse collision & health/damage
import { getVehicleSpec } from "../assets/vehicleSpecs.js";

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function stepVehiclePhysics(v, dt, input, { collision, eventBus }) {
  const spec = v.spec || getVehicleSpec(v.type);
  const cos = Math.cos(v.angle);
  const sin = Math.sin(v.angle);
  const rightX = -sin;
  const rightZ = cos;

  // Decompose world velocity into forward & lateral local components
  let vFwd = v.vx * cos + v.vz * sin;
  let vLat = v.vx * rightX + v.vz * rightZ;
  const prevFwd = vFwd;

  // Throttle, braking & reverse
  const throttle = (input.up ? 1 : 0) - (input.down ? 1 : 0);
  if (throttle > 0) {
    vFwd += spec.accel * dt;
  } else if (throttle < 0) {
    if (vFwd > 1.5) vFwd -= spec.brake * dt;
    else vFwd -= spec.accel * 0.58 * dt;
  }

  // Handbrake locks rear drag & lets tail drift
  const drifting = Boolean(input.brake && Math.abs(vFwd) > 4);
  if (input.brake) {
    vFwd *= Math.pow(0.08, dt);
  }

  // Rolling drag + aerodynamic damping
  vFwd *= Math.exp(-0.55 * dt);
  vFwd = clamp(vFwd, spec.reverseMax, spec.maxSpeed);

  // Speed-sensitive steering (smooth curve so low speed turns briskly & high speed stays stable)
  const steerInput = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const targetSteer = -steerInput * (Math.abs(vFwd) > 22 ? 0.34 : 0.52);
  v.steerAngle += (targetSteer - v.steerAngle) * Math.min(1, dt * 11);

  if (Math.abs(vFwd) > 0.6) {
    const dir = vFwd >= 0 ? 1 : -1;
    const speedFactor = clamp(Math.abs(vFwd) / 10, 0.22, 1.0);
    const highSpeedTame = 1 / (1 + Math.abs(vFwd) * 0.018);
    const driftBoost = drifting ? 1.38 : 1.0;
    v.angle += steerInput * spec.turnRate * speedFactor * highSpeedTame * driftBoost * dt * dir;
  }

  // Lateral grip kills sideways slip (smoothly lower during handbrake drift!)
  const activeGrip = drifting ? spec.driftGrip : spec.grip;
  vLat *= Math.exp(-activeGrip * dt);

  // Recombine momentum using the PRE-turn heading so steering produces real slip-angle drift!
  v.vx = cos * vFwd - sin * vLat;
  v.vz = sin * vFwd + cos * vLat;

  // Measure slip against the POST-turn heading for visual drift state
  const nCos = Math.cos(v.angle);
  const nSin = Math.sin(v.angle);
  const postLat = v.vx * (-nSin) + v.vz * nCos;
  v.lateralSpeed = postLat;

  const nextX = v.x + v.vx * dt;
  const nextZ = v.z + v.vz * dt;
  if (collision.canTravel(v.x, v.z, nextX, nextZ, spec.radius)) {
    v.x = nextX;
    v.z = nextZ;
  } else {
    const impactSpd = Math.hypot(v.vx, v.vz);
    v.vx *= -0.35;
    v.vz *= -0.35;
    vFwd *= -0.35;
    if (impactSpd > 10) {
      const dmg = Math.min(28, (impactSpd - 8) * 0.9);
      v.health = Math.max(0, v.health - dmg);
      if (eventBus) eventBus.emit("vehicle:impact", { vehicle: v, speed: impactSpd, damage: dmg, kind: "world" });
    }
  }

  v.speed = vFwd;
  v.drifting = drifting && Math.abs(v.lateralSpeed) > 2.2;
  v.braking = Boolean(input.down && prevFwd > 1.2) || Boolean(input.brake);

  // Accurate wheel spin from circumference (delta angle = distance / radius)
  v.wheelSpin -= (vFwd * dt) / spec.wheelRadius;

  // Suspension pitch (squat on accel / dive on brake) & roll (outward cars / lean-in bikes!)
  const longAccel = (vFwd - prevFwd) / Math.max(0.001, dt);
  const targetPitch = clamp(-longAccel * 0.0028, -spec.pitchFactor, spec.pitchFactor);
  const latTurnForce = steerInput * clamp(Math.abs(vFwd) / 20, 0, 1);
  const targetRoll = spec.leanIn
    ? -latTurnForce * spec.rollFactor
    : latTurnForce * spec.rollFactor;

  v.pitch += (targetPitch - v.pitch) * Math.min(1, dt * 8);
  v.roll += (targetRoll - v.roll) * Math.min(1, dt * 8);
}

export function dampParkedVehicle(v, dt, collision) {
  const spd = Math.hypot(v.vx, v.vz);
  if (spd < 0.05) {
    v.vx = 0;
    v.vz = 0;
    v.speed = 0;
    v.pitch *= Math.exp(-8 * dt);
    v.roll *= Math.exp(-8 * dt);
    return;
  }
  const spec = v.spec || getVehicleSpec(v.type);
  const drag = Math.exp(-2.8 * dt);
  v.vx *= drag;
  v.vz *= drag;
  const nx = v.x + v.vx * dt;
  const nz = v.z + v.vz * dt;
  if (collision.canTravel(v.x, v.z, nx, nz, spec.radius)) {
    v.x = nx;
    v.z = nz;
  } else {
    v.vx *= -0.3;
    v.vz *= -0.3;
  }
  const cos = Math.cos(v.angle);
  const sin = Math.sin(v.angle);
  v.speed = v.vx * cos + v.vz * sin;
  v.wheelSpin -= (v.speed * dt) / spec.wheelRadius;
  v.pitch *= Math.exp(-8 * dt);
  v.roll *= Math.exp(-8 * dt);
}

export function resolveVehicleCollisions(vehicles, eventBus = null) {
  const padding = 0.25;
  const iterations = 2;
  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < vehicles.length; i++) {
      const a = vehicles[i];
      if (a.model && a.model.group && a.model.group.visible === false) continue;
      const rA = a.spec.radius;
      for (let j = i + 1; j < vehicles.length; j++) {
        const b = vehicles[j];
        if (b.model && b.model.group && b.model.group.visible === false) continue;
        const rB = b.spec.radius;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const minDist = rA + rB + padding;
        const distSq = dx * dx + dz * dz;
        if (distSq >= minDist * minDist) continue;

        let nx = 1;
        let nz = 0;
        let dist = 0;
        if (distSq < 0.0001) {
          // Break exact co-located overlap deterministically instead of skipping forever
          const ang = (i * 1.7 + j * 2.3) % (Math.PI * 2);
          nx = Math.cos(ang);
          nz = Math.sin(ang);
        } else {
          dist = Math.sqrt(distSq);
          nx = dx / dist;
          nz = dz / dist;
        }
        const overlap = minDist - dist;

        const invA = 1 / a.spec.mass;
        const invB = 1 / b.spec.mass;
        const invSum = invA + invB;

        // Position separation proportional to inverse mass
        a.x -= nx * overlap * (invA / invSum);
        a.z -= nz * overlap * (invA / invSum);
        b.x += nx * overlap * (invB / invSum);
        b.z += nz * overlap * (invB / invSum);

        // Apply impulse only on first solver iteration to prevent double-bouncing
        if (iter > 0) continue;

        // Relative velocity along contact normal
        const rvx = b.vx - a.vx;
        const rvz = b.vz - a.vz;
        const relNormal = rvx * nx + rvz * nz;
        if (relNormal >= 0) continue;

        const restitution = 0.28;
        const impulse = (-(1 + restitution) * relNormal) / invSum;
        a.vx -= impulse * nx * invA;
        a.vz -= impulse * nz * invA;
        b.vx += impulse * nx * invB;
        b.vz += impulse * nz * invB;

        // Keep AI vehicle scalar speed consistent when bumped or queued tightly
        if (a.aiManaged && Math.abs(relNormal) > 0.5) a.speed *= 0.4;
        if (b.aiManaged && Math.abs(relNormal) > 0.5) b.speed *= 0.4;

        const impact = Math.abs(relNormal);
        if (impact > 8) {
          const dmgA = Math.min(20, (impact - 6) * (invA / invSum) * 1.4);
          const dmgB = Math.min(20, (impact - 6) * (invB / invSum) * 1.4);
          a.health = Math.max(0, a.health - dmgA);
          b.health = Math.max(0, b.health - dmgB);
          if (eventBus) eventBus.emit("vehicle:impact", { vehicle: a, other: b, speed: impact, damage: dmgA, kind: "vehicle" });
        }
      }
    }
  }
}

export function computeSlopeAngles(v, collision) {
  const sampleDist = Math.max(1.4, v.spec.radius * 0.75);
  const cos = Math.cos(v.angle);
  const sin = Math.sin(v.angle);
  const refY = v.y;
  const frontY = collision.getSurfaceHeightAt(v.x + cos * sampleDist, v.z + sin * sampleDist, refY);
  const backY = collision.getSurfaceHeightAt(v.x - cos * sampleDist, v.z - sin * sampleDist, refY);
  const leftY = collision.getSurfaceHeightAt(v.x + sin * sampleDist, v.z - cos * sampleDist, refY);
  const rightY = collision.getSurfaceHeightAt(v.x - sin * sampleDist, v.z + cos * sampleDist, refY);
  return {
    slopePitch: Math.atan2(frontY - backY, sampleDist * 2),
    slopeRoll: Math.atan2(rightY - leftY, sampleDist * 2)
  };
}
