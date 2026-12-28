// Shared Traffic Signal Controller & 3D Signal Gantry Builder.
// Drives real EW/NS phase cycles across signalized intersections and safe pedestrian crosswalk phases.
// Uses shared geometries and one material triplet per intersection to minimize draw calls and prevent leaks.

const PHASE_LIST = ["EW_GREEN", "EW_YELLOW", "ALL_RED_1", "NS_GREEN", "NS_YELLOW", "ALL_RED_2"];

function phaseToColors(phase) {
  switch (phase) {
    case "EW_GREEN":
      return { ew: "green", ns: "red", pedCrossNS: false, pedCrossEW: true };
    case "EW_YELLOW":
      return { ew: "yellow", ns: "red", pedCrossNS: false, pedCrossEW: false };
    case "NS_GREEN":
      return { ew: "red", ns: "green", pedCrossNS: true, pedCrossEW: false };
    case "NS_YELLOW":
      return { ew: "red", ns: "yellow", pedCrossNS: false, pedCrossEW: false };
    default:
      return { ew: "red", ns: "red", pedCrossNS: false, pedCrossEW: false };
  }
}

export function createTrafficLightSystem({ intersections = [] } = {}) {
  const entries = intersections.map(jct => {
    const durations = [
      jct.greenEW || 12,
      jct.yellowEW || 2.5,
      jct.allRed || 1.5,
      jct.greenNS || 8,
      jct.yellowNS || 2.0,
      jct.allRed || 1.5
    ];
    const totalCycle = durations.reduce((a, b) => a + b, 0);
    const startTimer = ((jct.cycleOffset || 0) % totalCycle + totalCycle) % totalCycle;
    const entry = {
      def: jct,
      durations,
      totalCycle,
      timer: startTimer,
      phaseIdx: 0,
      phase: "EW_GREEN",
      state: phaseToColors("EW_GREEN"),
      bulbMats: null, // { ew: { red, yellow, green }, ns: { red, yellow, green } }
      pedMats: null
    };
    syncEntryPhase(entry);
    return entry;
  });

  const byId = new Map(entries.map(e => [e.def.id, e]));
  const sharedGeos = [];
  const sharedMats = [];
  let builtGroup = null;

  function syncEntryPhase(entry) {
    let rem = entry.timer;
    let idx = 0;
    for (let i = 0; i < entry.durations.length; i++) {
      if (rem < entry.durations[i]) { idx = i; break; }
      rem -= entry.durations[i];
      idx = i;
    }
    entry.phaseIdx = idx;
    entry.phase = PHASE_LIST[idx];
    entry.state = phaseToColors(entry.phase);
    applyBulbVisuals(entry);
  }

  function setBulb(mat, on, onColor, offColor) {
    if (!mat) return;
    mat.color.setHex(on ? onColor : offColor);
    mat.emissive.setHex(on ? onColor : 0x000000);
    mat.emissiveIntensity = on ? 1.85 : 0.0;
  }

  function applyBulbVisuals(entry) {
    if (!entry.bulbMats) return;
    const { ew, ns, pedCrossNS } = entry.state;
    setBulb(entry.bulbMats.ew.red, ew === "red", 0xff2b2b, 0x3b1212);
    setBulb(entry.bulbMats.ew.yellow, ew === "yellow", 0xffbe0b, 0x3b2f0b);
    setBulb(entry.bulbMats.ew.green, ew === "green", 0x22c55e, 0x0c331c);

    setBulb(entry.bulbMats.ns.red, ns === "red", 0xff2b2b, 0x3b1212);
    setBulb(entry.bulbMats.ns.yellow, ns === "yellow", 0xffbe0b, 0x3b2f0b);
    setBulb(entry.bulbMats.ns.green, ns === "green", 0x22c55e, 0x0c331c);

    if (entry.pedMats) {
      setBulb(entry.pedMats.walk, pedCrossNS, 0x38bdf8, 0x102736);
      setBulb(entry.pedMats.stop, !pedCrossNS, 0xf97316, 0x331b0e);
    }
  }

  function step(dt) {
    if (dt <= 0) return;
    for (const entry of entries) {
      entry.timer = (entry.timer + dt) % entry.totalCycle;
      const prevPhase = entry.phase;
      let rem = entry.timer;
      let idx = 0;
      for (let i = 0; i < entry.durations.length; i++) {
        if (rem < entry.durations[i]) { idx = i; break; }
        rem -= entry.durations[i];
        idx = i;
      }
      const nextPhase = PHASE_LIST[idx];
      if (nextPhase !== prevPhase) {
        entry.phaseIdx = idx;
        entry.phase = nextPhase;
        entry.state = phaseToColors(nextPhase);
        applyBulbVisuals(entry);
      }
    }
  }

  function getSignalState(intersectionId) {
    const entry = byId.get(intersectionId);
    if (!entry) return null;
    return { id: entry.def.id, phase: entry.phase, ...entry.state };
  }

  function getAllStates() {
    return entries.map(e => ({
      id: e.def.id,
      x: e.def.x,
      z: e.def.z,
      phase: e.phase,
      ew: e.state.ew,
      ns: e.state.ns,
      pedCrossNS: e.state.pedCrossNS
    }));
  }

  function canPedCross(intersectionId, axis = "NS") {
    const entry = byId.get(intersectionId);
    if (!entry) return true;
    return axis === "NS" ? entry.state.pedCrossNS : entry.state.pedCrossEW;
  }

  // Query whether an approaching vehicle should brake/stop for a signalized intersection.
  // Never tells a vehicle already inside the intersection box to stop mid-junction!
  function queryStopForVehicle(x, z, fx, fz, speed = 0) {
    let best = null;
    for (const entry of entries) {
      const j = entry.def;
      const dx = j.x - x;
      const dz = j.z - z;
      const distSq = dx * dx + dz * dz;
      const checkR = j.stopLineDist + 28;
      if (distSq > checkR * checkR) continue;

      const absFx = Math.abs(fx);
      const absFz = Math.abs(fz);
      const isEW = absFx >= absFz;
      const light = isEW ? entry.state.ew : entry.state.ns;
      if (light === "green") continue;

      // Signed distance along the vehicle's forward axis to intersection center
      const along = dx * fx + dz * fz;
      const lateral = Math.abs(-dx * fz + dz * fx);
      if (lateral > (isEW ? j.boxHalfZ + 4 : j.boxHalfX + 4)) continue;

      // Distance remaining before the stop line (positive = still before stop line)
      const distToStop = along - j.stopLineDist;
      if (distToStop < -3.2) continue; // Already past the stop line — clear the junction!

      // On yellow, allow fast vehicles already very close (< 6m) to safely clear instead of slamming brakes
      if (light === "yellow" && distToStop < 5.5 && speed > 10) continue;

      const lookAhead = Math.max(22, speed * 2.1 + 9);
      if (distToStop <= lookAhead) {
        if (!best || distToStop < best.distToStop) {
          best = {
            shouldStop: true,
            intersectionId: j.id,
            signal: light,
            distToStop: Math.max(0, distToStop)
          };
        }
      }
    }
    return best;
  }

  function buildMeshes(scene, world, collision, matLib) {
    if (!scene || typeof THREE === "undefined" || entries.length === 0) return null;
    if (builtGroup) return builtGroup;

    builtGroup = new THREE.Group();
    builtGroup.name = "traffic_signals_group";

    const poleGeo = new THREE.CylinderGeometry(0.16, 0.22, 6.8, 8);
    const armGeo = new THREE.BoxGeometry(5.6, 0.22, 0.22);
    const housingGeo = new THREE.BoxGeometry(0.56, 1.55, 0.44);
    const bulbGeo = new THREE.SphereGeometry(0.17, 8, 8);
    const stripeGeo = new THREE.BoxGeometry(3.2, 0.08, 0.72);
    const pedBoxGeo = new THREE.BoxGeometry(0.42, 0.74, 0.34);
    const pedLensGeo = new THREE.BoxGeometry(0.24, 0.24, 0.08);
    sharedGeos.push(poleGeo, armGeo, housingGeo, bulbGeo, stripeGeo, pedBoxGeo, pedLensGeo);

    const poleMat = matLib ? matLib.MAT.darkSteel : new THREE.MeshStandardMaterial({ color: 0x2f3640, roughness: 0.45, metalness: 0.7 });
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6, metalness: 0.35 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85, metalness: 0.02 });
    sharedMats.push(housingMat, stripeMat);

    const makeBulbMat = () => {
      const m = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.25 });
      sharedMats.push(m);
      return m;
    };

    for (const entry of entries) {
      const j = entry.def;
      const gy = world ? world.groundY(j.x, j.z) : 0;

      entry.bulbMats = {
        ew: { red: makeBulbMat(), yellow: makeBulbMat(), green: makeBulbMat() },
        ns: { red: makeBulbMat(), yellow: makeBulbMat(), green: makeBulbMat() }
      };
      entry.pedMats = { walk: makeBulbMat(), stop: makeBulbMat() };
      applyBulbVisuals(entry);

      // Zebra crosswalk stripes on both west and east edges of the junction (spanning north <-> south kerbs)
      for (const side of [-1, 1]) {
        const cx = j.x + side * j.crosswalkOffset;
        for (let zOff = -10.5; zOff <= 10.5; zOff += 2.35) {
          const stripe = new THREE.Mesh(stripeGeo, stripeMat);
          stripe.position.set(cx, gy + 0.16, j.z + zOff);
          stripe.receiveShadow = true;
          builtGroup.add(stripe);
        }
      }

      // Two diagonal cantilever signal poles (NE and SW corners) so East/West drivers clearly see overhead lights
      const corners = [
        { sx: 1, sz: -1, armSign: 1 }, // North-East corner extending south over north lane
        { sx: -1, sz: 1, armSign: -1 } // South-West corner extending north over south lane
      ];
      for (const c of corners) {
        const px = j.x + c.sx * 14.5;
        const pz = j.z + c.sz * 13.8;
        const pGround = world ? world.groundY(px, pz) : gy;

        const g = new THREE.Group();
        g.position.set(px, pGround, pz);

        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.y = 3.4;
        pole.castShadow = true;
        g.add(pole);

        // Cantilever arm reaching over the carriageway (along Z)
        const arm = new THREE.Mesh(armGeo, poleMat);
        arm.rotation.y = Math.PI / 2;
        arm.position.set(0, 6.45, c.armSign * 2.75);
        g.add(arm);

        // Overhead EW signal housing (faces both +X and -X with bulbs protruding slightly)
        const housing = new THREE.Mesh(housingGeo, housingMat);
        housing.position.set(0, 5.75, c.armSign * 4.9);
        g.add(housing);

        const bulbYs = [0.46, 0.0, -0.46];
        const ewOrder = [entry.bulbMats.ew.red, entry.bulbMats.ew.yellow, entry.bulbMats.ew.green];
        for (let b = 0; b < 3; b++) {
          for (const faceX of [-0.26, 0.26]) {
            const bulb = new THREE.Mesh(bulbGeo, ewOrder[b]);
            bulb.position.set(faceX, bulbYs[b], 0);
            housing.add(bulb);
          }
        }

        // Pedestrian crossing signal box mounted at eye height on the pole
        const pBox = new THREE.Mesh(pedBoxGeo, housingMat);
        pBox.position.set(0, 2.75, c.armSign * 0.34);
        g.add(pBox);

        const pStop = new THREE.Mesh(pedLensGeo, entry.pedMats.stop);
        pStop.position.set(0, 0.16, c.armSign * 0.18);
        pBox.add(pStop);

        const pWalk = new THREE.Mesh(pedLensGeo, entry.pedMats.walk);
        pWalk.position.set(0, -0.16, c.armSign * 0.18);
        pBox.add(pWalk);

        builtGroup.add(g);
        if (collision) {
          collision.addCircle({ id: `sig_${j.id}_${c.sx}_${c.sz}`, cx: px, cz: pz, radius: 0.42, tag: "signal" });
        }
      }
    }

    scene.add(builtGroup);
    return builtGroup;
  }

  function dispose() {
    if (builtGroup && builtGroup.parent) builtGroup.parent.remove(builtGroup);
    for (const g of sharedGeos) g.dispose();
    for (const m of sharedMats) m.dispose();
    sharedGeos.length = 0;
    sharedMats.length = 0;
    builtGroup = null;
  }

  return {
    entries,
    step,
    getSignalState,
    getAllStates,
    canPedCross,
    queryStopForVehicle,
    buildMeshes,
    dispose
  };
}
