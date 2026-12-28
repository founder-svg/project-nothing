// Third-person player controller:
// - Smooth walk / run / sprint with momentum accel/decel & banking turns
// - Real Stamina system with exhaustion hysteresis
// - Crisp jumping with coyote time, jump buffering & landing recovery
// - Aim-mode strafing alignment, damage flinch, vehicle enter/exit transition & swimming
import {
  PLAYER_RADIUS_M,
  PLAYER_SPRINT_SPEED_MPS,
  PLAYER_WALK_SPEED_MPS
} from "../core/config.js";

const GRAVITY = 27.5;
const JUMP_VELOCITY = 10.6;
const SWIM_SPEED_MPS = 5.4;
const WATER_SURFACE_Y = -0.25;
const GROUND_ACCEL = 42;
const GROUND_FRICTION = 14;
const AIR_ACCEL = 15;
const COYOTE_TIME_S = 0.12;
const JUMP_BUFFER_S = 0.12;
const STAMINA_SPRINT_DRAIN = 20; // per second
const STAMINA_JUMP_COST = 12;
const STAMINA_REGEN_IDLE = 20;
const STAMINA_REGEN_WALK = 11;
const EXHAUST_RECOVER_AT = 22;

function angleDiff(target, current) {
  let d = (target - current) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createPlayerController({ state, world, collision, eventBus }) {
  const vel = { x: 0, y: 0, z: 0 };
  let grounded = true;
  let wasGrounded = true;
  let coyoteTimer = 0;
  let jumpBufferTimer = 0;
  let prevJumpHeld = false;
  let landTimer = 0;
  let landDuration = 0.22;
  let hitTimer = 0;
  let vehicleTransTimer = 0;
  let turnBank = 0;
  let peakFallSpeed = 0;
  let locState = "idle"; // idle | walk | run | sprint | jump | fall | swim | inVehicle

  if (eventBus) {
    eventBus.on("player:damaged", () => {
      hitTimer = 0.28;
    });
    eventBus.on("vehicle:exited", () => {
      vehicleTransTimer = 0.36;
    });
    eventBus.on("vehicle:entered", () => {
      vehicleTransTimer = 0.3;
    });
    eventBus.on("player:respawned", () => {
      state.player.stamina = state.player.maxStamina || 100;
      state.player.exhausted = false;
      hitTimer = 0;
      landTimer = 0;
      resetVelocity();
    });
  }

  function resetVelocity() {
    vel.x = 0;
    vel.y = 0;
    vel.z = 0;
    turnBank = 0;
  }

  function stepOnFoot(dt, mv) {
    const p = state.player;
    if (p.maxStamina === undefined) p.maxStamina = 100;
    if (p.stamina === undefined) p.stamina = p.maxStamina;
    if (p.exhausted === undefined) p.exhausted = false;

    const isWaterHere = world.isWater(p.x, p.z);
    const isSwimming = isWaterHere && p.y <= WATER_SURFACE_Y + 0.35;

    // Tick action timers
    if (landTimer > 0) landTimer = Math.max(0, landTimer - dt);
    if (hitTimer > 0) hitTimer = Math.max(0, hitTimer - dt);
    if (vehicleTransTimer > 0) vehicleTransTimer = Math.max(0, vehicleTransTimer - dt);

    // Jump edge buffer (responsive jumping just before landing)
    const jumpPressed = Boolean(mv.jump && !prevJumpHeld);
    prevJumpHeld = Boolean(mv.jump);
    if (jumpPressed) jumpBufferTimer = JUMP_BUFFER_S;
    else if (jumpBufferTimer > 0) jumpBufferTimer = Math.max(0, jumpBufferTimer - dt);

    // Desired movement vector in camera-relative XZ plane
    let fwd = 0;
    let strafe = 0;
    if (mv.up) fwd += 1;
    if (mv.down) fwd -= 1;
    if (mv.right) strafe += 1;
    if (mv.left) strafe -= 1;

    const hasInput = fwd !== 0 || strafe !== 0;
    const wantSprint = Boolean(mv.sprint && hasInput && !isSwimming && !mv.aiming && !p.exhausted && p.stamina > 0);

    // Stamina drain & regeneration with exhaustion hysteresis
    if (wantSprint && grounded) {
      p.stamina = Math.max(0, p.stamina - STAMINA_SPRINT_DRAIN * dt);
      if (p.stamina <= 0.5) {
        p.stamina = 0;
        p.exhausted = true;
      }
    } else if (!wantSprint) {
      const regen = hasInput ? STAMINA_REGEN_WALK : STAMINA_REGEN_IDLE;
      p.stamina = Math.min(p.maxStamina, p.stamina + regen * dt);
      if (p.exhausted && p.stamina >= EXHAUST_RECOVER_AT) {
        p.exhausted = false;
      }
    }

    let wantX = 0;
    let wantZ = 0;
    if (hasInput) {
      const fx = Math.cos(state.cam.yaw);
      const fz = Math.sin(state.cam.yaw);
      const rx = -Math.sin(state.cam.yaw);
      const rz = Math.cos(state.cam.yaw);
      const mx = fx * fwd + rx * strafe;
      const mz = fz * fwd + rz * strafe;
      const len = Math.hypot(mx, mz) || 1;
      const maxSpd = isSwimming
        ? SWIM_SPEED_MPS
        : mv.aiming
          ? PLAYER_WALK_SPEED_MPS * 0.62
          : wantSprint
            ? PLAYER_SPRINT_SPEED_MPS
            : PLAYER_WALK_SPEED_MPS;
      wantX = (mx / len) * maxSpd;
      wantZ = (mz / len) * maxSpd;
    }

    // Smooth horizontal acceleration / friction
    const accel = grounded || isSwimming ? GROUND_ACCEL : AIR_ACCEL;
    if (hasInput) {
      const k = Math.min(1, accel * dt * 0.25);
      vel.x += (wantX - vel.x) * k;
      vel.z += (wantZ - vel.z) * k;
    } else {
      const drag = Math.exp(-(isSwimming ? 5 : GROUND_FRICTION) * dt);
      vel.x *= drag;
      vel.z *= drag;
      if (Math.hypot(vel.x, vel.z) < 0.08) {
        vel.x = 0;
        vel.z = 0;
      }
    }

    // Wall-sliding movement (players may wade/swim into water and climb back out)
    const nextX = p.x + vel.x * dt;
    const nextZ = p.z + vel.z * dt;
    const clampedX = Math.max(4, Math.min(world.WORLD_W - 4, nextX));
    const clampedZ = Math.max(4, Math.min(world.WORLD_D - 4, nextZ));
    const slid = collision.resolveSlide(p.x, p.z, clampedX, clampedZ, PLAYER_RADIUS_M, { allowWater: true });
    if (slid.x === p.x && Math.abs(vel.x) > 0.01) vel.x = 0;
    if (slid.z === p.z && Math.abs(vel.z) > 0.01) vel.z = 0;
    p.x = slid.x;
    p.z = slid.z;

    // Facing & subtle turn banking (when aiming, torso locks smoothly to camera yaw for crisp TPS shooting)
    const horizSpd = Math.hypot(vel.x, vel.z);
    let angDelta = 0;
    if (mv.aiming && !isSwimming) {
      angDelta = angleDiff(state.cam.yaw, p.angle);
      p.angle += angDelta * Math.min(1, dt * 18);
    } else if (horizSpd > 0.45) {
      const moveAngle = Math.atan2(vel.z, vel.x);
      angDelta = angleDiff(moveAngle, p.angle);
      p.angle += angDelta * Math.min(1, dt * 13);
    }
    const targetBank = Math.max(-0.22, Math.min(0.22, angDelta * (horizSpd / PLAYER_SPRINT_SPEED_MPS) * 0.65));
    turnBank += (targetBank - turnBank) * Math.min(1, dt * 10);

    // Vertical physics: swim buoyancy vs gravity / coyote-time jump / landing recovery
    const newWater = world.isWater(p.x, p.z);
    const newGround = collision.getSurfaceHeightAt(p.x, p.z, p.y);
    wasGrounded = grounded;

    if (newWater && p.y <= WATER_SURFACE_Y + 0.35) {
      p.y += (WATER_SURFACE_Y - p.y) * Math.min(1, dt * 6);
      vel.y = 0;
      grounded = false;
      coyoteTimer = 0;
      peakFallSpeed = 0;
      locState = "swim";
      p.walkPhase += dt * (horizSpd > 0.5 ? 6.5 : 2.2);
    } else {
      if (grounded) coyoteTimer = COYOTE_TIME_S;
      else coyoteTimer = Math.max(0, coyoteTimer - dt);

      const canJump = (grounded || coyoteTimer > 0) && (jumpBufferTimer > 0 || (mv.jump && grounded));
      if (canJump && (p.stamina >= 4 || grounded)) {
        vel.y = JUMP_VELOCITY;
        grounded = false;
        coyoteTimer = 0;
        jumpBufferTimer = 0;
        peakFallSpeed = 0;
        p.stamina = Math.max(0, p.stamina - STAMINA_JUMP_COST);
        if (p.stamina <= 0.1) p.exhausted = true;
        if (eventBus) eventBus.emit("player:jumped", { x: p.x, y: p.y, z: p.z });
      }

      vel.y -= GRAVITY * dt;
      if (!grounded && vel.y < -peakFallSpeed) peakFallSpeed = -vel.y;
      p.y += vel.y * dt;

      if (p.y <= newGround) {
        if (!wasGrounded && peakFallSpeed > 3.5) {
          landDuration = Math.min(0.32, 0.16 + peakFallSpeed * 0.01);
          landTimer = landDuration;
          if (eventBus) eventBus.emit("player:landed", { x: p.x, y: newGround, z: p.z, impact: peakFallSpeed });
        }
        p.y = newGround;
        vel.y = 0;
        grounded = true;
        peakFallSpeed = 0;
      } else if (p.y - newGround < 0.28 && vel.y <= 0 && grounded) {
        p.y = newGround;
        vel.y = 0;
      } else {
        grounded = false;
      }

      if (!grounded) {
        locState = vel.y > 0.5 ? "jump" : "fall";
      } else if (horizSpd > PLAYER_WALK_SPEED_MPS + 2.2) {
        locState = "sprint";
        p.walkPhase += dt * 13.8;
      } else if (horizSpd > PLAYER_WALK_SPEED_MPS + 0.35) {
        locState = "run";
        p.walkPhase += dt * 10.6;
      } else if (horizSpd > 0.45) {
        locState = "walk";
        p.walkPhase += dt * (4.2 + horizSpd * 0.62);
      } else {
        locState = "idle";
        p.walkPhase += dt * 2.2;
      }
    }

    if (!newWater && p.y < newGround) p.y = newGround;

    return {
      locState,
      speed: horizSpd,
      speedRatio: horizSpd / PLAYER_SPRINT_SPEED_MPS,
      grounded,
      swimming: locState === "swim",
      stamina: p.stamina,
      exhausted: p.exhausted,
      landRatio: landDuration > 0 ? landTimer / landDuration : 0,
      hitRatio: hitTimer / 0.28,
      vehicleTrans: vehicleTransTimer / 0.36,
      turnBank
    };
  }

  return {
    stepOnFoot,
    resetVelocity,
    triggerVehicleTransition: () => { vehicleTransTimer = 0.32; },
    getState: () => ({ locState, grounded, vel: { ...vel }, stamina: state.player.stamina, exhausted: state.player.exhausted }),
    setInVehicle: () => { locState = "inVehicle"; vehicleTransTimer = 0.32; resetVelocity(); }
  };
}
