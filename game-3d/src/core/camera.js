// Third-person spring-arm camera with:
// - Smooth walking <-> driving transition blending
// - Over-the-shoulder weapon aiming zoom & FOV transition
// - Building/terrain collision pullback (fast-in, gentle ease-out)
// - Subtle damped impulse dip/shake for landing, weapon recoil & damage reactions
import { CAM_MODES } from "../core/config.js";

export function computeCameraPullback({ px, pz, desiredX, desiredZ, collision, minDist = 3.2 }) {
  const dx = desiredX - px;
  const dz = desiredZ - pz;
  const totalDist = Math.hypot(dx, dz);
  if (totalDist < 0.01) return { x: desiredX, z: desiredZ, dist: 0, occluded: false };

  const samples = Math.max(4, Math.ceil(totalDist / 1.5));
  for (let i = 1; i <= samples; i++) {
    const t = i / samples;
    const sx = px + dx * t;
    const sz = pz + dz * t;
    if (collision.collidesBuilding(sx, sz, 0.7)) {
      const safeDist = Math.max(minDist, totalDist * Math.max(0, (i - 1) / samples));
      const inv = safeDist / totalDist;
      return { x: px + dx * inv, z: pz + dz * inv, dist: safeDist, occluded: true };
    }
  }
  return { x: desiredX, z: desiredZ, dist: totalDist, occluded: false };
}

export function createCameraController({ camera, state, world, collision, skyDome, eventBus = null }) {
  const camTarget = new THREE.Vector3();
  const camDesired = new THREE.Vector3();
  const BASE_FOV = 60;
  let currentFov = BASE_FOV;

  // Blended rig parameters eliminate harsh cuts between walking, aiming & driving
  let blendDist = Math.min(state.cam.dist, 7.5);
  let blendShoulder = 0;
  let blendLookAhead = 10;
  let blendHeight = 1.8;
  let blendTargetY = 1.7;

  // Micro-impulse state for landing compression, weapon recoil & damage feedback
  let shakeAmp = 0;
  let dipOffset = 0;
  let shakePhase = 0;

  function addImpulse({ shake = 0, dip = 0 } = {}) {
    shakeAmp = Math.min(0.45, shakeAmp + shake);
    dipOffset = Math.max(-0.55, Math.min(0.45, dipOffset + dip));
  }

  if (eventBus) {
    eventBus.on("player:landed", ({ impact = 5 }) => {
      addImpulse({ dip: -Math.min(0.32, impact * 0.02), shake: Math.min(0.12, impact * 0.008) });
    });
    eventBus.on("player:damaged", () => {
      addImpulse({ shake: 0.24, dip: -0.1 });
    });
    eventBus.on("combat:shot", ({ weaponId, kind }) => {
      if (kind === "gun") {
        addImpulse({ shake: weaponId === "shotgun" ? 0.16 : weaponId === "rifle" ? 0.08 : 0.05 });
      }
    });
  }

  function update(dt, snap = false, playerSpeed = 0, aiming = false) {
    const px = state.player.x;
    const pz = state.player.z;
    const mode = CAM_MODES[state.cam.modeIdx];
    const inCar = state.player.inCar;
    const isAiming = Boolean(aiming && !inCar);

    const targetDist = inCar
      ? state.cam.dist
      : isAiming
        ? 4.4
        : Math.min(state.cam.dist, 7.8 + (state.cam.modeIdx === 2 ? 4.5 : 0));
    const targetShoulder = inCar ? 0 : isAiming ? 1.15 : 0.78;
    const targetLookAhead = inCar ? mode.lookAhead : isAiming ? 7.5 : 4.2;
    const targetHeight = inCar ? 1.85 : isAiming ? 1.82 : 1.75;
    const targetYOff = inCar ? 1.7 : isAiming ? 1.62 : 1.55;

    if (snap) {
      blendDist = targetDist;
      blendShoulder = targetShoulder;
      blendLookAhead = targetLookAhead;
      blendHeight = targetHeight;
      blendTargetY = targetYOff;
    } else {
      const k = Math.min(1, 1 - Math.exp(-9 * dt));
      blendDist += (targetDist - blendDist) * k;
      blendShoulder += (targetShoulder - blendShoulder) * k;
      blendLookAhead += (targetLookAhead - blendLookAhead) * k;
      blendHeight += (targetHeight - blendHeight) * k;
      blendTargetY += (targetYOff - blendTargetY) * k;
    }

    // Decay micro-impulses smoothly
    shakePhase += dt * 42;
    shakeAmp *= Math.exp(-11 * dt);
    dipOffset *= Math.exp(-10 * dt);
    const sx = shakeAmp > 0.005 ? Math.sin(shakePhase) * shakeAmp : 0;
    const sy = shakeAmp > 0.005 ? Math.cos(shakePhase * 1.37) * shakeAmp * 0.65 : 0;

    const horizDist = Math.cos(state.cam.pitch) * blendDist;
    const rightX = -Math.sin(state.cam.yaw) * blendShoulder;
    const rightZ = Math.cos(state.cam.yaw) * blendShoulder;

    const anchorX = px + rightX;
    const anchorZ = pz + rightZ;
    const groundHere = collision.getSurfaceHeightAt(px, pz, state.player.y);
    const heightBase = (inCar ? groundHere : Math.max(groundHere, state.player.y)) + blendHeight + dipOffset;
    const rawDesX = anchorX - Math.cos(state.cam.yaw) * horizDist;
    const rawDesZ = anchorZ - Math.sin(state.cam.yaw) * horizDist;

    const pulled = computeCameraPullback({
      px: anchorX,
      pz: anchorZ,
      desiredX: rawDesX,
      desiredZ: rawDesZ,
      collision,
      minDist: inCar ? 5.5 : 2.3
    });

    let camY = heightBase + Math.max(inCar ? 2.2 : 0.78, Math.sin(state.cam.pitch) * blendDist);
    camY = Math.max(camY, world.surfaceHeightAt(pulled.x, pulled.z) + 1.6);
    camDesired.set(pulled.x + sx, camY + sy, pulled.z);

    if (snap) {
      camera.position.copy(camDesired);
    } else {
      const alpha = pulled.occluded ? 1 - Math.pow(0.00001, dt) : 1 - Math.pow(0.0008, dt);
      camera.position.lerp(camDesired, alpha);
      const minCamY = world.surfaceHeightAt(camera.position.x, camera.position.z) + 1.2;
      if (camera.position.y < minCamY) camera.position.y = minCamY;
    }

    camTarget.set(
      anchorX + Math.cos(state.cam.yaw) * blendLookAhead + sx * 0.4,
      (inCar ? groundHere : Math.max(groundHere, state.player.y)) + blendTargetY + dipOffset * 0.5 + sy * 0.4,
      anchorZ + Math.sin(state.cam.yaw) * blendLookAhead
    );
    camera.lookAt(camTarget);

    // Dynamic FOV: widens on fast driving/sprint, narrows on over-the-shoulder aiming
    const targetFov = inCar
      ? BASE_FOV + Math.min(12, Math.abs(state.activeCar ? state.activeCar.speed : 0) * 0.27)
      : isAiming
        ? 50
        : BASE_FOV + Math.min(5, Math.max(0, playerSpeed - 8.5) * 0.75);
    if (snap) currentFov = targetFov;
    else currentFov += (targetFov - currentFov) * Math.min(1, dt * 8);
    if (Math.abs(camera.fov - currentFov) > 0.05) {
      camera.fov = currentFov;
      camera.updateProjectionMatrix();
    }

    if (skyDome) skyDome.position.copy(camera.position);
  }

  function snap() {
    state.cam.needsSnap = true;
    update(1 / 60, true, 0, false);
  }

  return { update, snap, addImpulse };
}
