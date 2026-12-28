// Unified keyboard, mouse, wheel, and pointer-lock input manager.
export function createInputManager({ domElement, state, isGameplayActive, onAction, onPointerLockChange }) {
  const keys = Object.create(null);
  const prevPadBtns = Object.create(null);
  let mouseLeft = false;
  let mouseRight = false;

  function readGamepad() {
    if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") return null;
    const pads = navigator.getGamepads();
    if (!pads) return null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) return pads[i];
    }
    return null;
  }

  function padPressed(pad, idx) {
    return Boolean(pad && pad.buttons && pad.buttons[idx] && pad.buttons[idx].pressed);
  }

  function padJustPressed(pad, idx) {
    const now = padPressed(pad, idx);
    const was = Boolean(prevPadBtns[idx]);
    prevPadBtns[idx] = now;
    return now && !was;
  }

  function pollGamepadActions(dt = 1 / 60) {
    const pad = readGamepad();
    if (!pad) return;
    if (padJustPressed(pad, 9)) { onAction("togglePause"); return; } // Start
    if (!isGameplayActive()) return;
    if (padJustPressed(pad, 3)) onAction("toggleVehicle"); // Y / Triangle
    if (padJustPressed(pad, 2)) onAction("interact");      // X / Square
    if (padJustPressed(pad, 12)) onAction("cycleWeapon");  // D-Pad Up
    if (padJustPressed(pad, 14)) onAction("reload");       // D-Pad Left
    if (padJustPressed(pad, 13)) onAction("cycleCamera");  // D-Pad Down
    // Right stick smooth camera look
    const rx = pad.axes && pad.axes.length > 2 ? pad.axes[2] : 0;
    const ry = pad.axes && pad.axes.length > 3 ? pad.axes[3] : 0;
    if (Math.abs(rx) > 0.18 || Math.abs(ry) > 0.18) {
      const sens = state.mouseSensitivity || 1.0;
      state.cam.yaw += rx * 2.4 * sens * dt;
      state.cam.pitch = Math.max(0.06, Math.min(1.15, state.cam.pitch + ry * 1.6 * sens * dt));
      state.cam.lastLookTime = performance.now();
    }
  }

  function safePointerLock() {
    try {
      const p = domElement && domElement.requestPointerLock && domElement.requestPointerLock();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch (_) {
      // Pointer lock is optional (may fail without gesture or on restricted origins)
    }
  }

  function exitPointerLock() {
    try {
      if (document.pointerLockElement && document.exitPointerLock) {
        document.exitPointerLock();
      }
    } catch (_) {
      // Ignore browser exit errors
    }
  }

  function resetKeys() {
    for (const k of Object.keys(keys)) keys[k] = false;
    mouseLeft = false;
    mouseRight = false;
    state.cam.lastMouseX = null;
    state.cam.lastMouseY = null;
  }

  function onKeyDown(e) {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (k === "p" || e.key === "Escape") {
      onAction("togglePause");
      return;
    }
    if (k === "m") {
      onAction("toggleMap");
      return;
    }
    if (!isGameplayActive()) return;

    if (k === "f" || e.key === "Enter") onAction("toggleVehicle");
    else if (k === "e") onAction("interact");
    else if (k === "g") onAction("cyclePreset");
    else if (k === "u") onAction("cycleWeather");
    else if (k === "h") onAction("horn");
    else if (k === "n") onAction("toggleMute");
    else if (k === "q") onAction("cycleWeapon");
    else if (k === "r") onAction("reload");
    else if (e.key === "F3") { e.preventDefault(); onAction("togglePerf"); }
    else if (k === "v") onAction("cycleCamera");
    else if (k === "1") onAction("setQuality", "low");
    else if (k === "2") onAction("setQuality", "med");
    else if (k === "3") onAction("setQuality", "high");
  }

  function onKeyUp(e) {
    keys[e.key.toLowerCase()] = false;
  }

  function onMouseMove(e) {
    if (!isGameplayActive()) return;
    let dx = 0;
    let dy = 0;
    if (document.pointerLockElement === domElement) {
      dx = e.movementX || 0;
      dy = e.movementY || 0;
    } else {
      if (state.cam.lastMouseX !== null && state.cam.lastMouseY !== null) {
        dx = e.clientX - state.cam.lastMouseX;
        dy = e.clientY - state.cam.lastMouseY;
      }
      state.cam.lastMouseX = e.clientX;
      state.cam.lastMouseY = e.clientY;
      if (Math.abs(dx) > 120 || Math.abs(dy) > 120) return;
    }
    if (dx !== 0 || dy !== 0) {
      const sens = state.mouseSensitivity || 1.0;
      state.cam.yaw += dx * 0.0045 * sens;
      state.cam.pitch = Math.max(0.06, Math.min(1.15, state.cam.pitch + dy * 0.0038 * sens));
      state.cam.lastLookTime = performance.now();
    }
  }

  function onMouseLeave() {
    state.cam.lastMouseX = null;
    state.cam.lastMouseY = null;
  }

  function onWheel(e) {
    if (!isGameplayActive()) return;
    state.cam.dist = Math.max(8, Math.min(80, state.cam.dist + e.deltaY * 0.02));
  }

  function onMouseDown(e) {
    if (!isGameplayActive()) return;
    if (e.button === 0) mouseLeft = true;
    else if (e.button === 2) mouseRight = true;
  }

  function onMouseUp(e) {
    if (e.button === 0) mouseLeft = false;
    else if (e.button === 2) mouseRight = false;
  }

  function onContextMenu(e) {
    if (isGameplayActive()) e.preventDefault();
  }

  function onCanvasClick() {
    if (isGameplayActive() && document.pointerLockElement !== domElement) {
      safePointerLock();
    }
  }

  function onLockChange() {
    if (typeof onPointerLockChange === "function") {
      onPointerLockChange(document.pointerLockElement === domElement);
    }
  }

  function onWindowBlur() {
    resetKeys();
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("mousemove", onMouseMove);
  window.addEventListener("mouseleave", onMouseLeave);
  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("blur", onWindowBlur);
  window.addEventListener("mousedown", onMouseDown);
  window.addEventListener("mouseup", onMouseUp);
  window.addEventListener("contextmenu", onContextMenu);
  document.addEventListener("pointerlockchange", onLockChange);
  if (domElement) domElement.addEventListener("click", onCanvasClick);

  function getMovementInput() {
    const pad = readGamepad();
    const lx = pad && pad.axes && pad.axes.length > 0 ? pad.axes[0] : 0;
    const ly = pad && pad.axes && pad.axes.length > 1 ? pad.axes[1] : 0;
    const dead = 0.2;
    return {
      up: Boolean(keys["w"] || keys["arrowup"] || ly < -dead),
      down: Boolean(keys["s"] || keys["arrowdown"] || ly > dead),
      left: Boolean(keys["a"] || keys["arrowleft"] || lx < -dead),
      right: Boolean(keys["d"] || keys["arrowright"] || lx > dead),
      brake: Boolean(keys[" "] || padPressed(pad, 0) || padPressed(pad, 1)),
      jump: Boolean(keys[" "] || padPressed(pad, 0)),
      sprint: Boolean(keys["shift"] || padPressed(pad, 1)),
      interact: Boolean(keys["e"] || padPressed(pad, 2)),
      firing: mouseLeft || padPressed(pad, 5) || padPressed(pad, 7),
      aiming: mouseRight || padPressed(pad, 4) || padPressed(pad, 6)
    };
  }

  function isPointerLocked() {
    return document.pointerLockElement === domElement;
  }

  function destroy() {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseleave", onMouseLeave);
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("blur", onWindowBlur);
    window.removeEventListener("mousedown", onMouseDown);
    window.removeEventListener("mouseup", onMouseUp);
    window.removeEventListener("contextmenu", onContextMenu);
    document.removeEventListener("pointerlockchange", onLockChange);
    if (domElement) domElement.removeEventListener("click", onCanvasClick);
  }

  return { getMovementInput, pollGamepadActions, safePointerLock, exitPointerLock, isPointerLocked, resetKeys, destroy };
}
