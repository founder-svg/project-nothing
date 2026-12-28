// Gandhidham Metro 3D — Milestone 2 Modular Bootstrap
// Unified world scale (1 unit = 1m), shared PBR materials, 3D roads/flyover ramps, instanced foliage, dynamic vector map.
import { createCharacterFactory } from "./assets/characters.js";
import { createMaterialLibrary } from "./assets/materials.js";
import { GANDHIDHAM_CITY_DB } from "./data/cityDatabase.js";
import { createAudioEngine } from "./core/audio.js";
import { createCameraController } from "./core/camera.js";
import {
  ATMOSPHERE_PRESETS,
  CAM_MODES,
  FIXED_DT,
  MAX_FRAME_DT,
  MAX_SUBSTEPS,
  PLAYER_RADIUS_M,
  QUALITY_LEVELS,
  TILE_M
} from "./core/config.js";
import { createEventBus } from "./core/eventBus.js";
import { createInputManager } from "./core/input.js";
import { createSaveManager } from "./core/saveManager.js";
import { createGameState } from "./core/state.js";
import { createPedestrianAI } from "./entities/pedestrianAI.js";
import { createPlayerController } from "./entities/player.js";
import { createPoliceAI } from "./entities/policeAI.js";
import { createTrafficAI } from "./entities/trafficAI.js";
import { createVehicleSystem } from "./entities/vehicleSystem.js";
import { createCombatSystem } from "./gameplay/combat.js";
import { createEconomySystem, formatINR } from "./gameplay/economy.js";
import { createInteriorManager } from "./gameplay/interiors.js";
import { createMissionManager } from "./gameplay/missions.js";
import { createHudController } from "./ui/hud.js";
import { createShopModal } from "./ui/menus.js";
import { createMinimapRenderer } from "./ui/minimap.js";
import { createPromptController } from "./ui/notifications.js";
import { createPerfOverlay } from "./ui/perfOverlay.js";
import { buildWorld3D } from "./world/builder.js";
import { createCollisionWorld } from "./world/collision.js";
import { createEnvironmentController, TIME_PRESETS, WEATHER_MODES } from "./world/environment.js";
import { formatLatLon } from "./world/geoProjection.js";
import { createLODManager } from "./world/lod.js";
import { createPostProcessor } from "./world/postProcess.js";
import { createRoadGraph } from "./world/roadGraph.js";
import { createTrafficLightSystem } from "./world/trafficLights.js";
import { createWorldAdapter } from "./world/worldData.js";

function angleDiff(target, current) {
  let d = (target - current) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function bootstrap() {
  const hud = createHudController();
  const eventBus = createEventBus();

  const missingDeps = [];
  if (typeof THREE === "undefined") missingDeps.push("Three.js failed to load");
  if (!window.GAME_WORLD) missingDeps.push("world-data.js (GAME_WORLD) missing");
  if (!window.GAME_3D_MODELS) missingDeps.push("models-3d.js (GAME_3D_MODELS) missing");

  if (missingDeps.length > 0) {
    hud.showBanner("3D Engine Failed to Load", missingDeps.join(" • "));
    window.resumeGame = () => hud.pauseOverlay && hud.pauseOverlay.classList.remove("open");
    window.openMapFromMenu = () => alert("Map unavailable because 3D engine did not load.");
    window.fastTravel = () => {};
    window.selectPreset = () => {};
    window.setQuality = () => {};
    window.toggleMapStyle = () => {};
    window.selectWeather = () => {};
    window.toggleAudioMute = () => {};
    window.toggleTimeFlow = () => {};
    window.setMouseSensitivity = () => {};
    return;
  }

  const world = createWorldAdapter(window.GAME_WORLD);
  const state = createGameState();
  const collision = createCollisionWorld({
    isWater: world.isWater,
    baseGroundY: world.groundY
  });
  collision.registerBuildings(world.buildings);

  const roadGraph = createRoadGraph(world, collision);
  const trafficLights = createTrafficLightSystem({ intersections: roadGraph.intersections });
  const matLib = createMaterialLibrary();
  const charFactory = createCharacterFactory();
  const promptUI = createPromptController();

  // --- Scene, Camera & Renderer ---
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.5, 2600);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  document.getElementById("viewport").appendChild(renderer.domElement);

  let contextLost = false;
  let contextBanner = null;
  renderer.domElement.addEventListener("webglcontextlost", e => {
    e.preventDefault();
    contextLost = true;
    contextBanner = hud.showBanner("WebGL Context Lost", "Graphics driver reset detected. Waiting to restore...", false);
    eventBus.emit("render:contextLost");
  });
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    contextLost = false;
    if (contextBanner) { contextBanner.remove(); contextBanner = null; }
    eventBus.emit("render:contextRestored");
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    postProc.setSize(window.innerWidth, window.innerHeight);
  });

  // --- Lights ---
  const p0 = ATMOSPHERE_PRESETS[0];
  const hemiLight = new THREE.HemisphereLight(p0.hemiSky, p0.hemiGround, p0.hemiInt);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(p0.sunCol, p0.sunInt);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 20;
  sunLight.shadow.camera.far = 1000;
  const dShadow = 260;
  sunLight.shadow.camera.left = -dShadow;
  sunLight.shadow.camera.right = dShadow;
  sunLight.shadow.camera.top = dShadow;
  sunLight.shadow.camera.bottom = -dShadow;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // --- Build 3D World (terrain, roads, Oslo arch, flyover ramps, traffic signals, props, instanced foliage, POIs) ---
  const { skyDome, skyUniforms, cloudDome, cloudUniforms, waterUniforms, instancedCounts, poiBeacons, lodTargets, batchStats } = buildWorld3D({
    scene,
    world,
    collision,
    roadGraph,
    models: window.GAME_3D_MODELS,
    matLib,
    trafficLights
  });

  // --- Integrate Custom Gandhidham City Modules (Chawla Chowk, Oslo Flyover, NH-41 Terrain, Kutch Flora & Upright Swaminarayan GLB) ---
  if (window.CHAWLA_CHOWK && typeof window.CHAWLA_CHOWK.build === "function") {
    window.CHAWLA_CHOWK.build(scene, { TILE_3D: TILE_M, groundY: world.groundY, buildings: world.buildings, tiles: world.tiles });
  }
  if (window.GANDHIDHAM_CITY && typeof window.GANDHIDHAM_CITY.build === "function") {
    window.GANDHIDHAM_CITY.build(scene, { TILE_3D: TILE_M, groundY: world.groundY });
    const osloX = 164 * TILE_M, osloZ = 68 * TILE_M;
    collision.registerSurfaceLayer({
      id: "oslo_flyover",
      minX: osloX - 140,
      maxX: osloX + 140,
      minZ: osloZ - 9,
      maxZ: osloZ + 9,
      heightFn: (wx, wz, curY) => window.GANDHIDHAM_CITY.getElevation(wx, wz, curY)
    });
  }
  if (window.GANDHIDHAM_TERRAIN && typeof window.GANDHIDHAM_TERRAIN.build === "function") {
    window.GANDHIDHAM_TERRAIN.build(scene, { TILE_3D: TILE_M, groundY: world.groundY });
  }
  if (window.KUTCH_FLORA && typeof window.KUTCH_FLORA.build === "function") {
    window.KUTCH_FLORA.build(scene, { TILE_3D: TILE_M, groundY: world.groundY, tiles: world.tiles, COLS: world.COLS, ROWS: world.ROWS });
  }
  function loadGlbLandmark({ b64, targets, label, yOffset = 0.78, rotationY = 0, scaleMul = 0.96 }) {
    if (!b64 || !THREE.GLTFLoader || !targets || targets.length === 0) return;
    try {
      const loader = new THREE.GLTFLoader();
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      loader.parse(bytes.buffer, "", gltf => {
        const raw = gltf.scene;
        raw.rotation.x = -Math.PI / 2;
        const upright = new THREE.Group();
        upright.add(raw);
        upright.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(upright);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        upright.traverse(obj => {
          if (obj.isMesh) {
            obj.geometry.computeBoundingSphere();
            const rad = obj.geometry.boundingSphere ? obj.geometry.boundingSphere.radius : 0;
            obj.castShadow = rad > 1.8;
            obj.receiveShadow = rad > 1.0;
            if (obj.material) {
              obj.material.needsUpdate = true;
            }
          }
        });
        for (const b of targets) {
          const clone = upright.clone(true);
          const sx = (b.tw * TILE_M * 0.86) / Math.max(1, size.x);
          const sz = (b.th * TILE_M * 0.86) / Math.max(1, size.z);
          const s = Math.min(sx, sz) * scaleMul;
          clone.scale.setScalar(s);
          clone.rotation.y = rotationY + (Number(b.rotY) || 0);
          clone.position.set(
            b.cx - center.x * s,
            world.groundY(b.cx, b.cz) - box.min.y * s + yOffset,
            b.cz - center.z * s
          );
          scene.add(clone);
        }
      }, undefined, err => console.warn(label + " GLB load failed:", err));
    } catch (e) { console.warn(label + " GLB load skipped:", e); }
  }

  if (window.SWAMINARAYAN_GLB_B64 && THREE.GLTFLoader) {
    const templeTargets = world.buildings.filter(b => b.style === "glb_swaminarayan");
    loadGlbLandmark({ b64: window.SWAMINARAYAN_GLB_B64, targets: templeTargets, label: "Swaminarayan", yOffset: 0.78, rotationY: 0, scaleMul: 0.96 });
  }
  if (window.THE_ELYSIAN_GLB_B64 && THREE.GLTFLoader) {
    const elysianTargets = world.buildings.filter(b => b.style === "glb_elysian");
    // Face the main Tagore Road / Oslo Bridge approach; placed near bridge as requested.
    loadGlbLandmark({ b64: window.THE_ELYSIAN_GLB_B64, targets: elysianTargets, label: "THE ELYSIAN", yOffset: 0.72, rotationY: Math.PI / 2, scaleMul: 1.0 });
  }
  if (window.THE_ELYSIAN) {
    window.THE_ELYSIAN.build(scene, { groundY: world.groundY, collision });
  }
  const lodManager = createLODManager({ targets: lodTargets });
  const perfOverlay = createPerfOverlay();

  // --- Dynamic Day/Night Clock, Weather & Procedural Web Audio ---
  const postProc = createPostProcessor(renderer, scene, camera);
  const envCtrl = createEnvironmentController({
    scene,
    sunLight,
    hemiLight,
    skyUniforms,
    cloudUniforms,
    waterUniforms,
    matLib,
    eventBus
  });
  const audio = createAudioEngine({ eventBus });
  let envStatus = envCtrl.getState();
  let lastAiming = false;

  const combat = createCombatSystem({
    scene,
    state,
    world,
    collision,
    eventBus,
    onRespawn: () => {
      hud.setStatusOverlay(false);
      camCtrl.snap();
    }
  });
  eventBus.on("player:wasted", () => hud.setStatusOverlay(true, "WASTED", "Transporting to nearest hospital..."));

  // --- Player, Unified Vehicle Fleet & Articulated NPCs ---
  const playerRig = charFactory.buildPlayer();
  playerRig.group.visible = false;
  scene.add(playerRig.group);
  const playerCtrl = createPlayerController({ state, world, collision, eventBus });
  let playerAnim = { locState: "idle", speed: 0, speedRatio: 0, landRatio: 0, hitRatio: 0, vehicleTrans: 0, turnBank: 0 };
  let fireKick = 0;
  eventBus.on("player:damaged", () => hud.flashDamage());
  eventBus.on("combat:shot", ({ kind }) => { if (kind === "gun") fireKick = 1.0; });

  const vehicleSys = createVehicleSystem({
    scene,
    state,
    world,
    collision,
    models: window.GAME_3D_MODELS,
    eventBus
  });
  vehicleSys.populateDefaultFleet();

  const trafficAI = createTrafficAI({
    roadGraph,
    vehicleSys,
    state,
    collision,
    eventBus,
    trafficLights
  });
  trafficAI.populate(QUALITY_LEVELS.high.maxTraffic);

  const pedAI = createPedestrianAI({
    scene,
    state,
    roadGraph,
    collision,
    charFactory,
    eventBus,
    trafficLights
  });
  pedAI.populate(QUALITY_LEVELS.high.maxPeds);

  const policeAI = createPoliceAI({
    scene,
    state,
    world,
    collision,
    vehicleSys,
    charFactory,
    combat,
    eventBus,
    onBusted: () => {
      hud.setStatusOverlay(false);
      camCtrl.snap();
    }
  });
  eventBus.on("player:busted", () => hud.setStatusOverlay(true, "BUSTED", "Released outside Gandhidham Police HQ..."));

  const economy = createEconomySystem({ state, combat, policeAI, eventBus });
  const interiors = createInteriorManager({ scene, state, eventBus });
  let shopModal = null;
  shopModal = createShopModal({
    state,
    economy,
    combat,
    interiors,
    onClose: () => {
      syncOverlayUI();
      if (interiors.isInside()) camCtrl.snap();
      if (input && !state.isPaused && !state.mapOpen) input.safePointerLock();
    }
  });

  state.activeCar = state.vehicles[0];
  state.activeCar.driver = "player";
  state.player.inCar = true;
  state.player.x = state.activeCar.x;
  state.player.z = state.activeCar.z;
  state.player.y = state.activeCar.y;
  state.player.angle = state.activeCar.angle;

  // --- Dynamic Vector Minimap & Full World Map ---
  const minimap = createMinimapRenderer({
    world,
    roadGraph,
    trafficLights,
    miniCanvas: document.getElementById("minimap"),
    fullCanvas: document.getElementById("fullmapCanvas")
  });

  // --- Missions & 3-Slot Versioned Save/Load ---
  let saveManager = null;
  const missions = createMissionManager({
    scene,
    state,
    world,
    economy,
    envCtrl,
    minimap,
    eventBus,
    onAutosave: () => { if (saveManager) saveManager.save(1); }
  });
  saveManager = createSaveManager({ state, combat, economy, missions, envCtrl, world });

  function renderPauseDynamicPanels() {
    const mList = document.getElementById("missionList");
    if (mList) {
      mList.innerHTML = "";
      for (const m of missions.defs) {
        const btn = document.createElement("button");
        const active = missions.getActive()?.def.id === m.id;
        const done = missions.isCompleted(m.id);
        btn.className = `chip-btn${active ? " active" : ""}`;
        btn.textContent = `${m.title} (${done ? "DONE" : formatINR(m.reward)})`;
        btn.onclick = () => {
          missions.startMission(m.id);
          renderPauseDynamicPanels();
          resumeGame();
        };
        mList.appendChild(btn);
      }
    }
    const slotsEl = document.getElementById("saveSlots");
    if (slotsEl) {
      slotsEl.innerHTML = "";
      for (const slot of [1, 2, 3]) {
        const meta = saveManager.readSlotMeta(slot);
        const row = document.createElement("div");
        row.className = "slot-row";
        const info = document.createElement("span");
        info.textContent = meta
          ? `Slot ${slot}: ${meta.district} • ${formatINR(meta.cash)} • ${meta.completed} done`
          : `Slot ${slot}: Empty`;
        const saveBtn = document.createElement("button");
        saveBtn.className = "chip-btn";
        saveBtn.textContent = "Save";
        saveBtn.onclick = () => {
          const res = saveManager.save(slot);
          const st = document.getElementById("saveStatus");
          if (st) st.textContent = res.msg;
          promptUI.toast(res.msg, res.ok ? "ok" : "err", 4200);
          renderPauseDynamicPanels();
        };
        const loadBtn = document.createElement("button");
        loadBtn.className = "chip-btn";
        loadBtn.textContent = "Load";
        loadBtn.onclick = () => {
          const res = saveManager.load(slot, { onLoaded: () => { camCtrl.snap(); resumeGame(); } });
          const st = document.getElementById("saveStatus");
          const suffix = res.ok && res.data
            ? ` • ${formatINR(res.data.economy?.cash ?? 0)} • HP ${Math.round(res.data.player?.health ?? 100)}`
            : "";
          const fullMsg = `${res.msg}${suffix}`;
          if (st) st.textContent = fullMsg;
          promptUI.toast(fullMsg, res.ok ? "ok" : "err", 4500);
          if (!res.ok) renderPauseDynamicPanels();
        };
        row.append(info, saveBtn, loadBtn);
        slotsEl.appendChild(row);
      }
    }
  }

  const mapStyleBtn = document.getElementById("mapStyleBtn");
  window.toggleMapStyle = function () {
    const next = minimap.toggleMode();
    if (mapStyleBtn) mapStyleBtn.textContent = next === "vector" ? "Map: Vector" : "Map: Artwork";
    minimap.renderMinimap(state, performance.now(), true);
    if (state.mapOpen) minimap.renderFullMap(state, performance.now());
  };

  // --- Preset, Weather, Audio & Quality Controllers ---
  function applyPreset(idx) {
    const safeIdx = ((idx % TIME_PRESETS.length) + TIME_PRESETS.length) % TIME_PRESETS.length;
    state.presetIdx = safeIdx;
    const tp = TIME_PRESETS[safeIdx];
    envCtrl.setHour(tp.hour);
    envStatus = envCtrl.step(0, state, camera.position);
    hud.syncPresetButtons(safeIdx);
    eventBus.emit("atmosphere:changed", { presetIdx: safeIdx, preset: tp });
  }

  function selectWeather(key) {
    envCtrl.setWeather(key);
    envStatus = envCtrl.step(0, state, camera.position);
    hud.syncWeatherButtons(key);
  }

  function toggleAudioMute() {
    audio.unlock();
    const muted = audio.toggleMute();
    hud.syncMuteButton(muted);
  }

  function toggleTimeFlow() {
    state.timePaused = !state.timePaused;
    envCtrl.setTimePaused(state.timePaused);
    const btn = document.getElementById("timeFlowBtn");
    if (btn) btn.textContent = state.timePaused ? "Day/Night Cycle: Frozen" : "Day/Night Cycle: Auto";
  }

  function setMouseSensitivity(val) {
    const n = Math.max(0.4, Math.min(2.2, Number(val) || 1.0));
    state.mouseSensitivity = n;
    const lbl = document.getElementById("sensVal");
    if (lbl) lbl.textContent = `${n.toFixed(1)}x`;
  }

  function setQuality(level) {
    const q = QUALITY_LEVELS[level] || QUALITY_LEVELS.med;
    state.quality = QUALITY_LEVELS[level] ? level : "med";
    hud.syncQualityButtons(state.quality);
    if (sunLight.shadow.mapSize.x !== q.shadowMapSize || sunLight.shadow.mapSize.y !== q.shadowMapSize) {
      sunLight.shadow.mapSize.set(q.shadowMapSize, q.shadowMapSize);
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.pixelRatioMax));
    renderer.shadowMap.enabled = q.shadows;
    camera.far = q.cameraFar;
    state.bloomEnabled = q.bloom;
    state.bloomStrength = q.bloomStrength ?? 0.2;
    state.motionBlurEnabled = Boolean(q.motionBlur);
    state.colorGradingEnabled = Boolean(q.colorGrading);
    state.blurSamples = q.blurSamples ?? 5;
    if (cloudDome && cloudUniforms) {
      cloudDome.visible = (q.cloudSteps || 0) > 0;
      cloudUniforms.uSteps.value = q.cloudSteps || 0;
    }
    if (waterUniforms.uWaveScale) waterUniforms.uWaveScale.value = q.waterWaveScale ?? 1.0;
    postProc.setSize(window.innerWidth, window.innerHeight);
    trafficAI.setActiveLimit(q.maxTraffic);
    pedAI.setActiveLimit(q.maxPeds);
    lodManager.setQuality(state.quality);
    camera.updateProjectionMatrix();
    eventBus.emit("quality:changed", { level: state.quality });
  }

  // --- Spring-Arm Camera Controller ---
  const camCtrl = createCameraController({ camera, state, world, collision, skyDome, eventBus });
  function snapCamera() {
    camCtrl.snap();
  }

  // --- Vehicle Enter/Exit & Interaction Prompt ---
  function toggleVehicle() {
    vehicleSys.toggleEnterExit(playerCtrl);
  }

  function findNearbyPOI(maxDist = 11.5) {
    if (interiors.isInside()) return null;
    let best = null;
    let bestD = Infinity;
    for (const poi of roadGraph.pois) {
      const d = Math.hypot(poi.x - state.player.x, poi.z - state.player.z);
      if (d < maxDist && d < bestD) { bestD = d; best = poi; }
    }
    return best;
  }

  function handleInteract() {
    if (shopModal.isOpen()) {
      shopModal.close();
      return;
    }
    if (interiors.isInside()) {
      if (interiors.isNearExit()) {
        interiors.exitInterior();
        camCtrl.snap();
      }
      return;
    }
    const poi = findNearbyPOI(12.5);
    if (poi && (poi.type === "weapon" || poi.type === "garage" || poi.type === "safehouse")) {
      if (input) { input.resetKeys(); input.exitPointerLock(); }
      shopModal.open(poi);
      return;
    }
    if (!state.player.inCar) {
      const npcTarget = pedAI.findInteractableNpc(state.player.x, state.player.z);
      if (npcTarget) {
        const line = pedAI.greetNpc(npcTarget, state.player.x, state.player.z);
        if (line) promptUI.toast(`Local: "${line}"`, "ok", 4600);
      }
    }
  }

  function updateInteractionPrompt() {
    if (state.isPaused || state.mapOpen || shopModal.isOpen()) {
      promptUI.hide();
      return;
    }
    if (interiors.isInside()) {
      if (interiors.isNearExit()) promptUI.show("E", "Exit Safehouse");
      else promptUI.hide();
      return;
    }
    const poi = findNearbyPOI(12.5);
    if (poi && (poi.type === "garage" || !state.player.inCar)) {
      if (poi.type === "weapon" || poi.type === "garage" || poi.type === "safehouse") {
        promptUI.show("E", `${poi.name} (${poi.style.label})`);
        return;
      }
    }
    if (state.player.inCar) {
      promptUI.hide();
      return;
    }
    const nearestV = vehicleSys.findNearestEnterable(state.player.x, state.player.z);
    if (nearestV) {
      const label = nearestV.spec.label;
      const isHijack = nearestV.isNpcVehicle && nearestV.driver && !nearestV.driver.exited;
      promptUI.show("F", `${isHijack ? "Hijack" : "Enter"} ${label}`);
      return;
    }
    if (poi) {
      promptUI.show("E", `${poi.name} (${poi.style.label})`);
      return;
    }
    const npcTarget = pedAI.findInteractableNpc(state.player.x, state.player.z);
    if (npcTarget) {
      promptUI.show("E", "Talk to Local");
      return;
    }
    promptUI.hide();
  }

  let input = null;

  function syncOverlayUI() {
    hud.syncOverlays({
      isPaused: state.isPaused,
      mapOpen: state.mapOpen,
      pointerLocked: input ? input.isPointerLocked() : false
    });
  }

  function resumeGame() {
    audio.unlock();
    state.isPaused = false;
    state.mapOpen = false;
    syncOverlayUI();
    if (input) input.safePointerLock();
  }

  function pauseGame() {
    state.isPaused = true;
    renderPauseDynamicPanels();
    if (input) {
      input.resetKeys();
      input.exitPointerLock();
    }
    syncOverlayUI();
  }

  function openMapFromMenu() {
    state.isPaused = false;
    state.mapOpen = true;
    if (input) {
      input.resetKeys();
      input.exitPointerLock();
    }
    syncOverlayUI();
    minimap.renderFullMap(state, performance.now());
  }

  function fastTravel(tileC, tileR, ang = 0) {
    const laneOffset = tileR === 68 && Math.abs(ang) < 0.5 ? -5.8 : 0;
    const rawX = tileC * TILE_M;
    const rawZ = tileR * TILE_M + laneOffset;
    const [tx, tz] = state.player.inCar
      ? vehicleSys.findClearSpot(rawX, rawZ, state.activeCar)
      : collision.findSafeLandNear(rawX, rawZ, PLAYER_RADIUS_M);

    if (state.player.inCar && state.activeCar) {
      state.activeCar.x = tx;
      state.activeCar.z = tz;
      state.activeCar.vx = 0;
      state.activeCar.vz = 0;
      state.activeCar.angle = ang;
      state.activeCar.speed = 0;
    }
    state.player.x = tx;
    state.player.z = tz;
    state.player.y = collision.getSurfaceHeightAt(tx, tz, world.groundY(tx, tz));
    state.player.angle = ang;
    state.cam.yaw = ang;
    snapCamera();
    resumeGame();
    eventBus.emit("player:fastTravel", { x: tx, z: tz, angle: ang });
  }

  input = createInputManager({
    domElement: renderer.domElement,
    state,
    isGameplayActive: () => !state.isPaused && !state.mapOpen && !shopModal.isOpen(),
    onPointerLockChange: locked => {
      syncOverlayUI();
      if (!locked && !state.isPaused && !state.mapOpen && !shopModal.isOpen()) pauseGame();
    },
    onAction: (action, arg) => {
      if (action === "togglePause") {
        if (shopModal.isOpen()) { shopModal.close(); return; }
        if (state.mapOpen) { state.mapOpen = false; syncOverlayUI(); return; }
        if (state.isPaused) resumeGame();
        else pauseGame();
      } else if (action === "toggleMap") {
        if (shopModal.isOpen()) { shopModal.close(); return; }
        if (state.isPaused) { openMapFromMenu(); return; }
        state.mapOpen = !state.mapOpen;
        if (state.mapOpen) {
          input.exitPointerLock();
          syncOverlayUI();
          minimap.renderFullMap(state, performance.now());
        } else {
          syncOverlayUI();
          input.safePointerLock();
        }
      } else if (action === "interact") {
        handleInteract();
      } else if (action === "toggleVehicle") {
        toggleVehicle();
      } else if (action === "cyclePreset") {
        applyPreset((state.presetIdx + 1) % TIME_PRESETS.length);
      } else if (action === "cycleWeather") {
        const nextW = envCtrl.cycleWeather();
        hud.syncWeatherButtons(nextW);
      } else if (action === "horn") {
        audio.unlock();
        if (state.player.inCar && state.activeCar) {
          audio.playHorn();
          pedAI.triggerPanic(state.activeCar.x, state.activeCar.z, 18);
        }
      } else if (action === "toggleMute") {
        toggleAudioMute();
      } else if (action === "cycleWeapon") {
        combat.inventory.cycleNext();
      } else if (action === "reload") {
        combat.startReload();
      } else if (action === "togglePerf") {
        perfOverlay.toggle();
      } else if (action === "cycleCamera") {
        state.cam.modeIdx = (state.cam.modeIdx + 1) % CAM_MODES.length;
        state.cam.dist = CAM_MODES[state.cam.modeIdx].dist;
        state.cam.pitch = CAM_MODES[state.cam.modeIdx].pitch;
      } else if (action === "setQuality") {
        setQuality(arg);
      }
    }
  });

  window.resumeGame = resumeGame;
  window.openMapFromMenu = openMapFromMenu;
  window.fastTravel = fastTravel;
  window.selectPreset = applyPreset;
  window.selectWeather = selectWeather;
  window.toggleAudioMute = toggleAudioMute;
  window.toggleTimeFlow = toggleTimeFlow;
  window.setMouseSensitivity = setMouseSensitivity;
  window.setQuality = setQuality;

  applyPreset(0);
  hud.syncWeatherButtons("clear");
  hud.syncMuteButton(false);
  window.searchCityLocation = (query = "") => {
    const box = document.getElementById("citySearchResults");
    if (!box) return;
    const q = query.trim().toLowerCase();
    const matches = (q ? GANDHIDHAM_CITY_DB.filter(l => l.name.toLowerCase().includes(q) || l.category.includes(q)) : GANDHIDHAM_CITY_DB).slice(0, 12);
    box.innerHTML = matches.map(l => {
      const dist = Math.round(Math.hypot(l.gameX - state.player.x, l.gameZ - state.player.z));
      return `<button class="chip-btn" onclick="navigateToLocation('${l.id}')">${l.name} (${dist}m)</button>`;
    }).join("");
  };

  window.navigateToLocation = (id) => {
    const loc = GANDHIDHAM_CITY_DB.find(l => l.id === id);
    if (!loc) return;
    fastTravel(loc.gameX / TILE_M, (loc.gameZ + 22) / TILE_M, 0);
  };

  window.searchCityLocation("");
  setQuality("med");
  renderPauseDynamicPanels();
  snapCamera();

  // --- Fixed-Timestep Simulation Step ---
  function stepSimulation(dt, nowMs) {
    if (fireKick > 0) fireKick = Math.max(0, fireKick - dt * 6.5);
    if (input) input.pollGamepadActions(dt);
    const mv = !state.isPaused && !state.mapOpen ? input.getMovementInput() : null;
    if (mv) {
      if (state.player.inCar && state.activeCar) {
        vehicleSys.stepAll(dt, mv);
        const car = state.activeCar;
        state.player.x = car.x;
        state.player.z = car.z;
        state.player.y = car.y;
        state.player.angle = car.angle;
        if (nowMs - state.cam.lastLookTime > 1400 && Math.abs(car.speed) > 1.8) {
          state.cam.yaw += angleDiff(car.angle, state.cam.yaw) * (1 - Math.pow(0.06, dt));
        }
      } else {
        vehicleSys.stepAll(dt, null);
        playerAnim = playerCtrl.stepOnFoot(dt, mv);
        if (interiors.isInside()) interiors.clampInside();
      }
      lastAiming = Boolean(mv.aiming);
      combat.step(dt, { firing: Boolean(mv.firing && !state.player.inCar && !interiors.isInside()), aimAngle: state.cam.yaw, extraTargets: policeAI.getTargets() });
      policeAI.step(dt);
    } else {
      vehicleSys.stepAll(dt, null);
      combat.step(dt, { firing: false, aimAngle: state.cam.yaw });
    }

    trafficLights.step(dt);
    trafficAI.step(dt);
    pedAI.step(dt);
    missions.step(dt, nowMs);
  }

  function syncMeshes(dt, nowMs) {
    vehicleSys.syncMeshes();
    pedAI.syncMeshes(world);
    policeAI.syncMeshes();
    playerRig.group.visible = !state.player.inCar;
    if (!state.player.inCar) {
      const cInfo = combat.getHudInfo();
      playerRig.group.position.set(state.player.x, state.player.y, state.player.z);
      playerRig.group.rotation.y = -state.player.angle;
      charFactory.animateRig(playerRig, {
        locState: playerAnim.locState,
        phase: state.player.walkPhase,
        speedRatio: playerAnim.speedRatio,
        aiming: lastAiming,
        weaponId: cInfo.weaponId || "fists",
        fireKick,
        reloading: cInfo.reloading,
        reloadProgress: cInfo.reloadProgress || 0,
        landRatio: playerAnim.landRatio || 0,
        hitRatio: playerAnim.hitRatio || 0,
        vehicleTrans: playerAnim.vehicleTrans || 0,
        turnBank: playerAnim.turnBank || 0,
        dt: Math.min(0.05, Math.max(0.001, dt))
      });
    }
    const beaconScale = 1 + Math.sin(nowMs * 0.004) * 0.14;
    for (const b of poiBeacons) b.scale.set(beaconScale, beaconScale, 1);
  }

  let lastTime = performance.now();
  let accumulator = 0;

  function animate(now) {
    const rawDt = Math.min(MAX_FRAME_DT, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    accumulator += rawDt;

    let steps = 0;
    while (accumulator >= FIXED_DT && steps < MAX_SUBSTEPS) {
      stepSimulation(FIXED_DT, now);
      accumulator -= FIXED_DT;
      steps++;
    }
    if (steps === MAX_SUBSTEPS) accumulator = 0;

    waterUniforms.uTime.value = now * 0.001;
    syncMeshes(rawDt, now);

    const doSnap = state.cam.needsSnap;
    state.cam.needsSnap = false;
    camCtrl.update(rawDt, doSnap, playerAnim.speed, lastAiming);
    updateInteractionPrompt();

    envStatus = envCtrl.step(rawDt, state, camera.position);
    lodManager.update(rawDt, state.player.x, state.player.z);
    const sDir = envStatus.sunDir;
    sunLight.position.set(state.player.x + sDir[0] * 260, sDir[1] * 260, state.player.z + sDir[2] * 260);
    sunLight.target.position.set(state.player.x, 0, state.player.z);
    if (cloudDome) cloudDome.position.copy(camera.position);

    const wInfo = WEATHER_MODES[envStatus.weatherKey] || WEATHER_MODES.clear;
    audio.update({
      inCar: state.player.inCar,
      vehicle: state.activeCar,
      paused: state.isPaused || state.mapOpen,
      rainAmount: wInfo.rainAmount,
      wantedLevel: state.player.wantedLevel || 0
    });

    if (!contextLost) {
      const speedRatio = state.player.inCar && state.activeCar
        ? Math.min(1, Math.abs(state.activeCar.speed || 0) / 36)
        : Math.min(0.45, (playerAnim.speed || 0) / 16);
      const warmth = envStatus.hour >= 16.5 && envStatus.hour <= 19.0 ? 0.045 : envStatus.nightFactor > 0.6 ? -0.025 : 0.015;
      postProc.render({
        speedRatio,
        motionBlur: state.motionBlurEnabled,
        colorGrading: state.colorGradingEnabled,
        blurSamples: state.blurSamples || 5,
        bloomStrength: state.bloomEnabled ? (state.bloomStrength || 0.22) : 0,
        warmth,
        exposure: envStatus.nightFactor > 0.6 ? 1.12 : 1.04
      });
    }

    const envLabel = `${envStatus.clockLabel} • ${envStatus.weatherLabel}`;
    const gpsEl = document.getElementById("gpsReadout");
    if (gpsEl) gpsEl.textContent = `GPS: ${formatLatLon(state.player.x, state.player.z)}`;
    hud.update({ state, world, presetName: envLabel, nowMs: now, combatInfo: combat.getHudInfo(), aiming: lastAiming, policeInfo: policeAI.getHudInfo(), missionInfo: missions.getHudInfo() });
    perfOverlay.update({
      rawDt,
      renderer,
      trafficStats: trafficAI.getStats(),
      pedStats: pedAI.getStats(),
      policeStats: policeAI.getStats(),
      lodStats: lodManager.getStats(),
      quality: state.quality
    });
    minimap.renderMinimap(state, now);
    if (state.mapOpen) minimap.renderFullMap(state, now);

    requestAnimationFrame(animate);
  }

  window.__GAME_DEBUG = {
    scene,
    camera,
    renderer,
    state,
    world,
    roadGraph,
    trafficLights,
    collision,
    vehicleSys,
    trafficAI,
    pedAI,
    policeAI,
    economy,
    interiors,
    shopModal,
    missions,
    saveManager,
    lodManager,
    perfOverlay,
    envCtrl,
    audio,
    combat,
    minimap,
    eventBus,
    instancedCounts,
    batchStats,
    snapCamera,
    fastTravel,
    collisionStats: () => collision.getStats(),
    trafficStats: () => trafficAI.getStats(),
    pedStats: () => pedAI.getStats(),
    TILE_M
  };

  requestAnimationFrame(animate);
}

bootstrap();
