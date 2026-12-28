// Data-driven Mission State Machine with 3D objective light-pillar beacon, timer, rewards & autosave hook.
import { MISSION_DEFS } from "../data/missionDefs.js";
import { formatINR } from "./economy.js";

export function createMissionManager({ scene, state, world, economy, envCtrl, minimap, eventBus, onAutosave }) {
  const completedIds = new Set();
  let active = null; // { def, stepIdx, timeLeft }
  let bannerMsg = "";
  let bannerTimer = 0;

  // Shared 3D golden objective beacon (pillar + spinning ground ring)
  let beaconGroup = null;
  if (typeof THREE !== "undefined" && scene) {
    beaconGroup = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 5.4, 32),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.4;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 2.2, 58, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.position.y = 29;
    beaconGroup.add(ring, beam);
    beaconGroup.visible = false;
    scene.add(beaconGroup);
  }

  function showBanner(msg, dur = 3.5) {
    bannerMsg = msg;
    bannerTimer = dur;
  }

  function updateWaypoint() {
    if (!minimap) return;
    if (active) {
      const step = active.def.steps[active.stepIdx];
      if (step) minimap.setObjective({ x: step.x, z: step.z, label: step.label });
    } else {
      minimap.setObjective(null);
    }
  }

  function startMission(id) {
    const def = MISSION_DEFS.find(m => m.id === id);
    if (!def) return false;
    active = { def, stepIdx: 0, timeLeft: def.timeLimit || 0 };
    if (def.setHour !== undefined && envCtrl) envCtrl.setHour(def.setHour);
    updateWaypoint();
    showBanner(`MISSION STARTED: ${def.title}`);
    if (eventBus) eventBus.emit("mission:started", { id: def.id, title: def.title });
    return true;
  }

  function abandonMission(reason = "Mission Abandoned") {
    if (!active) return;
    const title = active.def.title;
    active = null;
    if (beaconGroup) beaconGroup.visible = false;
    updateWaypoint();
    showBanner(`${reason}: ${title}`, 3.5);
    if (eventBus) eventBus.emit("mission:failed", { reason, title });
  }

  function completeMission() {
    const def = active.def;
    active = null;
    if (beaconGroup) beaconGroup.visible = false;
    updateWaypoint();
    completedIds.add(def.id);
    const payout = economy ? economy.addCash(def.reward, `mission_${def.id}`) : def.reward;
    showBanner(`MISSION PASSED: ${def.title} (+${formatINR(def.reward)})`, 5.0);
    if (eventBus) eventBus.emit("mission:completed", { id: def.id, reward: def.reward, cash: payout });
    if (onAutosave) onAutosave();
  }

  if (eventBus) {
    eventBus.on("player:wasted", () => abandonMission("WASTED"));
    eventBus.on("player:busted", () => abandonMission("BUSTED"));
  }

  function step(dt, nowMs = 0) {
    if (bannerTimer > 0) {
      bannerTimer = Math.max(0, bannerTimer - dt);
      if (bannerTimer === 0) bannerMsg = "";
    }
    if (!active) {
      if (beaconGroup) beaconGroup.visible = false;
      return;
    }

    if (active.timeLeft > 0 && !state.isPaused && !state.mapOpen) {
      active.timeLeft -= dt;
      if (active.timeLeft <= 0) {
        abandonMission("TIME UP");
        return;
      }
    }

    const cur = active.def.steps[active.stepIdx];
    if (!cur) { completeMission(); return; }

    const d = Math.hypot(state.player.x - cur.x, state.player.z - cur.z);
    if (beaconGroup) {
      beaconGroup.visible = true;
      beaconGroup.position.set(cur.x, world.groundY(cur.x, cur.z), cur.z);
      const pulse = 1 + Math.sin(nowMs * 0.006) * 0.1;
      beaconGroup.scale.set(pulse, 1, pulse);
    }

    if (d <= cur.radius) {
      active.stepIdx += 1;
      if (active.stepIdx >= active.def.steps.length) {
        completeMission();
      } else {
        const next = active.def.steps[active.stepIdx];
        updateWaypoint();
        showBanner(`CHECKPOINT ${active.stepIdx + 1}/${active.def.steps.length}: ${next.label}`, 3.0);
        if (eventBus) eventBus.emit("mission:checkpoint", { id: active.def.id, stepIdx: active.stepIdx });
      }
    }
  }

  function getHudInfo() {
    if (active) {
      const cur = active.def.steps[active.stepIdx];
      const dist = cur ? Math.round(Math.hypot(state.player.x - cur.x, state.player.z - cur.z)) : 0;
      const tStr = active.timeLeft > 0 ? ` • ${Math.ceil(active.timeLeft)}s` : "";
      return {
        visible: true,
        title: `${active.def.title} (${active.stepIdx + 1}/${active.def.steps.length})${tStr}`,
        detail: `${cur.label} — ${dist}m`
      };
    }
    if (bannerMsg) {
      return { visible: true, title: "GANDHIDHAM METRO", detail: bannerMsg };
    }
    return { visible: false, title: "", detail: "" };
  }

  function serialize() {
    return { completedIds: [...completedIds] };
  }

  function hydrate(data) {
    completedIds.clear();
    if (data && Array.isArray(data.completedIds)) {
      for (const id of data.completedIds) completedIds.add(id);
    }
  }

  return {
    defs: MISSION_DEFS,
    startMission,
    abandonMission,
    step,
    getActive: () => active,
    isCompleted: id => completedIds.has(id),
    getHudInfo,
    serialize,
    hydrate
  };
}
