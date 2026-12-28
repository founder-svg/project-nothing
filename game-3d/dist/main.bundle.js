// Auto-generated browser bundle for file:// & http:// compatibility (node tools/build-bundle.mjs)
(function () {
  const __mods = {
  "./src/assets/characters.js": function (__exp, __req) {
// Articulated humanoid character rig factory with smooth pose-blended procedural animations.
// Reusable across Player, Pedestrians, and Gujarat Police officers (100% cached shared geometries/materials).
const PLAYER_PALETTE = {
  shirt: 0xff4fd8, // Vice/Kutch magenta jacket
  pants: 0x1e293b,
  shoes: 0xf8fafc,
  skin: 0xc68642,
  hair: 0x111827,
  accent: 0x32e6ff,
  attachWeapons: true
};

const PED_SHIRTS = [
  0x2563eb, 0xdc2626, 0x059669, 0xd97706, 0x7c3aed, 0x0891b2, 0xf1f5f9, 0xbe185d,
  0xca8a04, 0x0f766e, 0xea580c, 0x4f46e5, 0x15803d, 0xdb2777, 0xb45309, 0x0284c7
];
const PED_PANTS = [0x1e293b, 0x334155, 0x3f3f46, 0x44403c, 0x1e3a8a, 0xf5f5f4, 0x78350f, 0x312e81];
const PED_SKINS = [0xc68642, 0xb07a52, 0x8d5524, 0xd6a57a, 0xa06a3e];
const PED_HAIRS = [0x111827, 0x1f2937, 0x292524, 0x451a03, 0x64748b];
const PED_SHOES = [0x1f2937, 0x3f3f46, 0x451a03, 0xe2e8f0];
const PED_ACCENTS = [0xf59e0b, 0x0ea5e9, 0xef4444, 0x10b981, 0xf43f5e, 0x78350f, 0xf8fafc];
const POLICE_PALETTE = {
  shirt: 0xc2a878, // Gujarat Police khaki
  pants: 0xa68b5b,
  shoes: 0x111827,
  skin: 0xb07a52,
  hair: 0x111827,
  accent: 0x1d4ed8
};

function createCharacterFactory() {
  const matCache = new Map();
  const geoCache = {
    thigh: new THREE.BoxGeometry(0.18, 0.44, 0.18),
    shin: new THREE.BoxGeometry(0.15, 0.42, 0.16),
    shoe: new THREE.BoxGeometry(0.24, 0.12, 0.16),
    torso: new THREE.BoxGeometry(0.32, 0.62, 0.46),
    kurtaHem: new THREE.BoxGeometry(0.36, 0.28, 0.5),
    upperArm: new THREE.BoxGeometry(0.14, 0.32, 0.14),
    foreArm: new THREE.BoxGeometry(0.12, 0.3, 0.12),
    head: new THREE.SphereGeometry(0.19, 10, 10),
    neck: new THREE.CylinderGeometry(0.065, 0.08, 0.14, 8),
    hair: new THREE.SphereGeometry(0.2, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
    capCrown: new THREE.CylinderGeometry(0.18, 0.195, 0.12, 10),
    capBrim: new THREE.BoxGeometry(0.18, 0.035, 0.24),
    backpack: new THREE.BoxGeometry(0.16, 0.38, 0.3),
    shadow: new THREE.PlaneGeometry(0.9, 0.9),
    badge: new THREE.BoxGeometry(0.06, 0.12, 0.18),
    // Shared handheld weapon geometries
    pistolSlide: new THREE.BoxGeometry(0.26, 0.08, 0.06),
    pistolGrip: new THREE.BoxGeometry(0.06, 0.14, 0.05),
    longBarrel: new THREE.BoxGeometry(0.62, 0.075, 0.065),
    longStock: new THREE.BoxGeometry(0.24, 0.12, 0.06),
    longMag: new THREE.BoxGeometry(0.07, 0.18, 0.05)
  };

  const shadowTex = (() => {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    g.addColorStop(0, "rgba(0,0,0,0.52)");
    g.addColorStop(0.65, "rgba(0,0,0,0.22)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });

  function getMat(color, roughness = 0.72, metalness = 0.05) {
    const key = `${color}_${roughness}_${metalness}`;
    let m = matCache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      matCache.set(key, m);
    }
    return m;
  }

  function makeMesh(geo, mat, x, y, z, cast = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    return m;
  }

  function buildWeaponGroup(foreArm) {
    const gunMat = getMat(0x1f2937, 0.38, 0.78);
    const woodMat = getMat(0x78350f, 0.68, 0.08);
    const holder = new THREE.Group();
    holder.position.set(0.06, -0.25, 0);
    holder.rotation.z = Math.PI / 2; // Align barrel forward along +X when arm raises forward

    const pistol = new THREE.Group();
    pistol.add(makeMesh(geoCache.pistolSlide, gunMat, 0.1, 0.04, 0, false));
    pistol.add(makeMesh(geoCache.pistolGrip, gunMat, -0.01, -0.04, 0, false));
    pistol.visible = false;

    const smg = new THREE.Group();
    smg.add(makeMesh(geoCache.pistolSlide, gunMat, 0.14, 0.04, 0, false));
    smg.add(makeMesh(geoCache.longMag, gunMat, 0.12, -0.08, 0, false));
    smg.add(makeMesh(geoCache.pistolGrip, gunMat, 0.0, -0.05, 0, false));
    smg.visible = false;

    const shotgun = new THREE.Group();
    shotgun.add(makeMesh(geoCache.longBarrel, gunMat, 0.24, 0.05, 0, false));
    shotgun.add(makeMesh(geoCache.longStock, woodMat, -0.08, 0.01, 0, false));
    shotgun.visible = false;

    const rifle = new THREE.Group();
    rifle.add(makeMesh(geoCache.longBarrel, gunMat, 0.26, 0.05, 0, false));
    rifle.add(makeMesh(geoCache.longStock, woodMat, -0.08, 0.01, 0, false));
    rifle.add(makeMesh(geoCache.longMag, gunMat, 0.16, -0.07, 0, false));
    rifle.visible = false;

    holder.add(pistol, smg, shotgun, rifle);
    foreArm.add(holder);
    return { holder, pistol, smg, shotgun, rifle };
  }

  function buildRig(palette) {
    const root = new THREE.Group();
    const shadow = new THREE.Mesh(geoCache.shadow, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    root.add(shadow);

    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = 0.92; // Hip height above ground
    root.add(bodyPivot);

    const skinM = getMat(palette.skin, 0.65);
    const shirtM = getMat(palette.shirt, 0.62);
    const pantsM = getMat(palette.pants, 0.78);
    const shoeM = getMat(palette.shoes, 0.55);
    const hairM = getMat(palette.hair, 0.85);

    // Torso (faces +X locally so rotation.y = -angle aligns with world heading)
    const torso = makeMesh(geoCache.torso, shirtM, 0, 0.34, 0);
    bodyPivot.add(torso);

    if (palette.accent !== undefined) {
      torso.add(makeMesh(geoCache.badge, getMat(palette.accent, 0.4), 0.15, 0.08, 0.08, false));
    }

    // Head pivot seated cleanly on a neck atop torso (no floating gap)
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.32, 0);
    torso.add(headPivot);
    headPivot.add(makeMesh(geoCache.neck, skinM, 0, 0.06, 0, false));
    headPivot.add(makeMesh(geoCache.head, skinM, 0, 0.2, 0));
    headPivot.add(makeMesh(geoCache.hair, hairM, -0.01, 0.23, 0, false));

    if (palette.capColor !== undefined) {
      const capM = getMat(palette.capColor, 0.7);
      headPivot.add(makeMesh(geoCache.capCrown, capM, 0, 0.34, 0, false));
      headPivot.add(makeMesh(geoCache.capBrim, capM, 0.14, 0.29, 0, false));
    }
    if (palette.hasKurta) {
      torso.add(makeMesh(geoCache.kurtaHem, shirtM, 0, -0.34, 0, false));
    }
    if (palette.bagColor !== undefined) {
      torso.add(makeMesh(geoCache.backpack, getMat(palette.bagColor, 0.8), -0.22, 0.02, 0, false));
    }

    function makeLeg(zSide) {
      const hip = new THREE.Group();
      hip.position.set(0, 0, zSide);
      hip.add(makeMesh(geoCache.thigh, pantsM, 0, -0.22, 0));
      const knee = new THREE.Group();
      knee.position.set(0, -0.42, 0);
      knee.add(makeMesh(geoCache.shin, pantsM, 0, -0.21, 0));
      knee.add(makeMesh(geoCache.shoe, shoeM, 0.05, -0.44, 0, false));
      hip.add(knee);
      bodyPivot.add(hip);
      return { hip, knee };
    }

    function makeArm(zSide, withWeapon = false) {
      const shoulder = new THREE.Group();
      shoulder.position.set(0, 0.58, zSide);
      shoulder.add(makeMesh(geoCache.upperArm, shirtM, 0, -0.15, 0));
      const elbow = new THREE.Group();
      elbow.position.set(0, -0.3, 0);
      elbow.add(makeMesh(geoCache.foreArm, skinM, 0, -0.14, 0));
      const weapons = withWeapon ? buildWeaponGroup(elbow) : null;
      shoulder.add(elbow);
      bodyPivot.add(shoulder);
      return { shoulder, elbow, weapons };
    }

    const leftLeg = makeLeg(-0.12);
    const rightLeg = makeLeg(0.12);
    const leftArm = makeArm(-0.31, false);
    const rightArm = makeArm(0.31, Boolean(palette.attachWeapons));

    return {
      group: root,
      bodyPivot,
      torso,
      headPivot,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
      shadow,
      weapons: rightArm.weapons,
      // Persistent pose state for smooth exponential joint blending
      pose: {
        bodyBob: 0, bodyLean: 0, bodyTwist: 0, bodyBank: 0,
        headYaw: 0, headPitch: 0,
        lHip: 0, rHip: 0, lKnee: 0, rKnee: 0,
        lArm: 0, rArm: 0, lElbow: 0.12, rElbow: 0.12,
        lArmRoll: 0, rArmRoll: 0
      }
    };
  }

  function buildPlayer() {
    return buildRig(PLAYER_PALETTE);
  }

  function buildPedestrian(seed = 0) {
    const s = Math.abs(Math.floor(seed));
    const rig = buildRig({
      shirt: PED_SHIRTS[(s * 3) % PED_SHIRTS.length],
      pants: PED_PANTS[(s * 5 + 1) % PED_PANTS.length],
      shoes: PED_SHOES[(s * 7) % PED_SHOES.length],
      skin: PED_SKINS[(s * 2 + 1) % PED_SKINS.length],
      hair: PED_HAIRS[(s * 11) % PED_HAIRS.length],
      capColor: s % 5 === 0 ? PED_ACCENTS[(s * 3) % PED_ACCENTS.length] : undefined,
      hasKurta: s % 4 === 1,
      bagColor: s % 6 === 2 ? PED_ACCENTS[(s * 5 + 2) % PED_ACCENTS.length] : undefined
    });
    const hScale = 0.89 + ((s * 37) % 20) * 0.01;
    const wScale = 0.94 + ((s * 19) % 13) * 0.01;
    rig.group.scale.set(wScale, hScale, wScale);
    return rig;
  }

  function buildPoliceOfficer() {
    return buildRig(POLICE_PALETTE);
  }

  function setEquippedWeapon(rig, weaponId = "fists") {
    if (!rig || !rig.weapons) return;
    const w = rig.weapons;
    w.pistol.visible = weaponId === "pistol";
    w.smg.visible = weaponId === "smg";
    w.shotgun.visible = weaponId === "shotgun";
    w.rifle.visible = weaponId === "rifle";
  }

  function animateRig(rig, opts = {}) {
    const {
      locState = "idle",
      phase = 0,
      speedRatio = 0,
      headLookYaw = 0,
      aiming = false,
      weaponId = "fists",
      fireKick = 0,
      reloading = false,
      reloadProgress = 0,
      landRatio = 0,
      hitRatio = 0,
      vehicleTrans = 0,
      turnBank = 0,
      wave = false,
      dt = 0
    } = opts;

    let bodyBob = 0;
    let bodyLean = 0;
    let bodyTwist = 0;
    let bodyBank = turnBank;
    let headYaw = headLookYaw;
    let headPitch = 0;
    let lHip = 0;
    let rHip = 0;
    let lKnee = 0;
    let rKnee = 0;
    let lArm = 0;
    let rArm = 0;
    let lElbow = 0.12;
    let rElbow = 0.12;
    let lArmRoll = 0;
    let rArmRoll = 0;

    if (locState === "walk" || locState === "run" || locState === "sprint") {
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      const isSprint = locState === "sprint";
      const isRun = locState === "run";
      const amp = isSprint ? 0.92 : isRun ? 0.68 : 0.44;
      const kneeAmp = isSprint ? 1.05 : isRun ? 0.72 : 0.42;
      const armAmp = isSprint ? 0.92 : isRun ? 0.66 : 0.38;

      lHip = s * amp;
      rHip = -s * amp;
      lKnee = -Math.max(0, -c) * kneeAmp;
      rKnee = -Math.max(0, c) * kneeAmp;
      lArm = -s * armAmp;
      rArm = s * armAmp;
      lElbow = (isSprint ? 0.78 : isRun ? 0.55 : 0.22) + Math.max(0, -s) * (isSprint ? 0.45 : 0.24);
      rElbow = (isSprint ? 0.78 : isRun ? 0.55 : 0.22) + Math.max(0, s) * (isSprint ? 0.45 : 0.24);
      bodyBob = Math.abs(c) * (isSprint ? 0.095 : isRun ? 0.068 : 0.04);
      bodyLean = isSprint ? -0.22 : isRun ? -0.11 : -0.04 * Math.min(1, speedRatio);
      bodyTwist = -s * (isSprint ? 0.16 : isRun ? 0.1 : 0.05);
    } else if (locState === "jump") {
      lHip = 0.52;
      rHip = -0.32;
      lKnee = -0.68;
      rKnee = -0.38;
      lArm = 0.68;
      rArm = -0.45;
      lElbow = 0.55;
      rElbow = 0.45;
      bodyLean = -0.12;
      bodyBob = 0.04;
    } else if (locState === "fall") {
      lHip = 0.28;
      rHip = -0.22;
      lKnee = -0.35;
      rKnee = -0.25;
      lArm = 0.82;
      rArm = 0.74;
      lElbow = 0.32;
      rElbow = 0.32;
      lArmRoll = -0.26;
      rArmRoll = 0.26;
      bodyLean = 0.06;
    } else if (locState === "swim") {
      const s = Math.sin(phase);
      bodyBob = Math.sin(phase * 0.5) * 0.06 - 0.15;
      bodyLean = -0.88;
      lHip = s * 0.36;
      rHip = -s * 0.36;
      lArm = Math.sin(phase) * 0.98 + 0.42;
      rArm = Math.sin(phase + Math.PI) * 0.98 + 0.42;
      lElbow = 0.22;
      rElbow = 0.22;
    } else {
      // Natural idle breathing & subtle weight shift
      const breath = Math.sin(phase * 0.55);
      const sway = Math.sin(phase * 0.24);
      bodyBob = breath * 0.016;
      bodyBank += sway * 0.018;
      lArm = 0.04 + breath * 0.025;
      rArm = -0.04 - breath * 0.025;
      lElbow = 0.14;
      rElbow = 0.14;
      if (wave) {
        rArm = 1.9 + Math.sin(phase * 3.5) * 0.32;
        rElbow = 0.75 + Math.sin(phase * 3.5) * 0.22;
        rArmRoll = 0.32;
        headPitch = -0.08 * Math.sin(phase * 2);
      }
    }

    // Upper-body weapon aiming, recoil & reload overlays (blend cleanly with legs!)
    const hasGun = weaponId !== "fists" && weaponId !== "none";
    if (reloading && hasGun) {
      const dip = Math.sin(Math.min(1, reloadProgress) * Math.PI);
      rArm = 1.05 - dip * 0.28;
      rElbow = 0.52 + dip * 0.25;
      lArm = 0.65 + dip * 0.65;
      lElbow = 0.7 + dip * 0.55;
      lArmRoll = 0.38 * dip;
      bodyTwist = 0.18;
      headPitch = 0.18 * dip;
    } else if ((aiming || fireKick > 0.01) && hasGun) {
      const twoHanded = weaponId === "rifle" || weaponId === "shotgun" || weaponId === "smg";
      const kick = Math.min(1, fireKick);
      rArm = Math.PI * 0.5 - 0.06 + kick * 0.26;
      rElbow = 0.14 + kick * 0.18;
      if (twoHanded) {
        lArm = Math.PI * 0.44 + kick * 0.18;
        lElbow = 0.68;
        lArmRoll = 0.45;
      } else {
        lArm = 0.92;
        lElbow = 0.65;
        lArmRoll = 0.28;
      }
      bodyTwist = twoHanded ? -0.22 : -0.14;
      bodyLean += kick * 0.12;
      headYaw -= bodyTwist * 0.8;
    } else if (hasGun && locState === "idle") {
      // Relaxed low-ready gun carry
      rArm = 0.35;
      rElbow = 0.45;
    }

    // Landing compression squash
    if (landRatio > 0.01) {
      const sq = Math.min(1, landRatio);
      bodyBob -= sq * 0.22;
      bodyLean -= sq * 0.16;
      lHip += sq * 0.48;
      rHip += sq * 0.48;
      lKnee -= sq * 0.82;
      rKnee -= sq * 0.82;
    }

    // Vehicle enter/exit crouch-step blend
    if (vehicleTrans > 0.01) {
      const vt = Math.sin(Math.min(1, vehicleTrans) * Math.PI);
      bodyBob -= vt * 0.2;
      bodyLean -= vt * 0.28;
      rArm = Math.max(rArm, vt * 1.15);
      lHip += vt * 0.4;
      lKnee -= vt * 0.55;
    }

    // Damage hit-flinch reaction
    if (hitRatio > 0.01) {
      const hr = Math.min(1, hitRatio);
      bodyLean += hr * 0.32;
      bodyTwist += hr * 0.26;
      lArm += hr * 0.48;
      rArm += hr * 0.42;
      headPitch -= hr * 0.25;
    }

    // Exponential pose blending when dt > 0 (eliminates robotic pose snaps!)
    const p = rig.pose;
    const blend = dt > 0 ? Math.min(1, 1 - Math.exp(-16 * dt)) : 1;
    const lerp = (a, b) => a + (b - a) * blend;

    p.bodyBob = lerp(p.bodyBob, bodyBob);
    p.bodyLean = lerp(p.bodyLean, bodyLean);
    p.bodyTwist = lerp(p.bodyTwist, bodyTwist);
    p.bodyBank = lerp(p.bodyBank, bodyBank);
    p.headYaw = lerp(p.headYaw, headYaw);
    p.headPitch = lerp(p.headPitch, headPitch);
    p.lHip = lerp(p.lHip, lHip);
    p.rHip = lerp(p.rHip, rHip);
    p.lKnee = lerp(p.lKnee, lKnee);
    p.rKnee = lerp(p.rKnee, rKnee);
    p.lArm = lerp(p.lArm, lArm);
    p.rArm = lerp(p.rArm, rArm);
    p.lElbow = lerp(p.lElbow, lElbow);
    p.rElbow = lerp(p.rElbow, rElbow);
    p.lArmRoll = lerp(p.lArmRoll, lArmRoll);
    p.rArmRoll = lerp(p.rArmRoll, rArmRoll);

    rig.bodyPivot.position.y = 0.92 + p.bodyBob;
    rig.torso.rotation.set(p.bodyBank, p.bodyTwist, p.bodyLean);
    if (rig.headPivot) {
      rig.headPivot.rotation.set(0, p.headYaw, p.headPitch);
    }
    rig.leftLeg.hip.rotation.z = p.lHip;
    rig.rightLeg.hip.rotation.z = p.rHip;
    rig.leftLeg.knee.rotation.z = p.lKnee;
    rig.rightLeg.knee.rotation.z = p.rKnee;
    rig.leftArm.shoulder.rotation.set(p.lArmRoll, 0, p.lArm);
    rig.rightArm.shoulder.rotation.set(p.rArmRoll, 0, p.rArm);
    rig.leftArm.elbow.rotation.z = p.lElbow;
    rig.rightArm.elbow.rotation.z = p.rElbow;

    if (rig.weapons) setEquippedWeapon(rig, weaponId);
  }

  function dispose() {
    for (const geo of Object.values(geoCache)) geo.dispose();
    for (const mat of matCache.values()) mat.dispose();
    matCache.clear();
    shadowMat.dispose();
    shadowTex.dispose();
  }

  return { buildPlayer, buildPedestrian, buildPoliceOfficer, setEquippedWeapon, animateRig, dispose };
}

__exp.createCharacterFactory = createCharacterFactory;
  },
  "./src/assets/materials.js": function (__exp, __req) {
// Shared cached PBR material & CanvasTexture library (sRGB-aware, disposable).
// Incorporates weathered asphalt, concrete, and road/bridge materials from city-hq.js.
function createMaterialLibrary() {
  const textures = [];
  const materials = [];

  function trackTex(t) {
    textures.push(t);
    return t;
  }

  function trackMat(m) {
    materials.push(m);
    return m;
  }

  function makeCanvas(w = 512, h = 512) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return [c, c.getContext("2d")];
  }

  function makeTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isColor && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return trackTex(tex);
  }

  function createAsphaltTextures() {
    const [albC, alb] = makeCanvas(512, 512);
    const [bmpC, bmp] = makeCanvas(512, 512);

    alb.fillStyle = "#2b2f36";
    alb.fillRect(0, 0, 512, 512);
    bmp.fillStyle = "#808080";
    bmp.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 16000; i++) {
      const x = (i * 97) % 512;
      const y = (i * 193) % 512;
      const shade = i % 3 === 0 ? 58 : i % 3 === 1 ? 32 : 44;
      alb.fillStyle = `rgb(${shade},${shade + 2},${shade + 4})`;
      alb.fillRect(x, y, 2, 2);
      bmp.fillStyle = i % 2 === 0 ? "#9a9a9a" : "#666666";
      bmp.fillRect(x, y, 2, 2);
    }

    // Subtle patched tar repair blocks
    alb.fillStyle = "rgba(20, 22, 26, 0.35)";
    alb.fillRect(48, 120, 90, 64);
    alb.fillRect(310, 340, 110, 55);

    // Kutch sand dust blown onto shoulders
    const leftDust = alb.createLinearGradient(0, 0, 64, 0);
    leftDust.addColorStop(0, "rgba(180, 148, 108, 0.44)");
    leftDust.addColorStop(1, "rgba(180, 148, 108, 0)");
    alb.fillStyle = leftDust;
    alb.fillRect(0, 0, 64, 512);

    const rightDust = alb.createLinearGradient(448, 0, 512, 0);
    rightDust.addColorStop(0, "rgba(180, 148, 108, 0)");
    rightDust.addColorStop(1, "rgba(180, 148, 108, 0.44)");
    alb.fillStyle = rightDust;
    alb.fillRect(448, 0, 64, 512);

    // Faded white dashed lane lines
    alb.fillStyle = "rgba(235, 238, 242, 0.72)";
    for (let y = 20; y < 512; y += 96) {
      alb.fillRect(126, y, 6, 48);
      alb.fillRect(380, y, 6, 48);
    }

    return {
      map: makeTex(albC, 1, 1, true),
      bumpMap: makeTex(bmpC, 1, 1, false),
      normalMap: createNormalFromHeight(bmpC, 2.2, 1, 1),
      roughnessMap: createRoughnessFromHeight(bmpC, 0.72, 0.95, 1, 1)
    };
  }

  function createNormalFromHeight(heightCanvas, strength = 2.0, rx = 1, ry = 1) {
    const w = heightCanvas.width;
    const h = heightCanvas.height;
    const src = heightCanvas.getContext("2d").getImageData(0, 0, w, h).data;
    const [nc, nctx] = makeCanvas(w, h);
    const out = nctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const xm = (x - 1 + w) % w;
        const xp = (x + 1) % w;
        const ym = (y - 1 + h) % h;
        const yp = (y + 1) % h;
        const hL = src[(y * w + xm) * 4] / 255;
        const hR = src[(y * w + xp) * 4] / 255;
        const hU = src[(ym * w + x) * 4] / 255;
        const hD = src[(yp * w + x) * 4] / 255;
        const dx = (hL - hR) * strength;
        const dy = (hU - hD) * strength;
        const len = Math.hypot(dx, dy, 1.0) || 1;
        const idx = (y * w + x) * 4;
        out.data[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
        out.data[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
        out.data[idx + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
        out.data[idx + 3] = 255;
      }
    }
    nctx.putImageData(out, 0, 0);
    return makeTex(nc, rx, ry, false);
  }

  function createRoughnessFromHeight(heightCanvas, minR = 0.65, maxR = 0.95, rx = 1, ry = 1) {
    const w = heightCanvas.width;
    const h = heightCanvas.height;
    const src = heightCanvas.getContext("2d").getImageData(0, 0, w, h).data;
    const [rc, rctx] = makeCanvas(w, h);
    const out = rctx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const t = src[i * 4] / 255;
      const v = Math.round((minR + (maxR - minR) * (1 - t)) * 255);
      out.data[i * 4] = v;
      out.data[i * 4 + 1] = v;
      out.data[i * 4 + 2] = v;
      out.data[i * 4 + 3] = 255;
    }
    rctx.putImageData(out, 0, 0);
    return makeTex(rc, rx, ry, false);
  }

  function createConcreteTextures() {
    const [albC, alb] = makeCanvas(256, 256);
    const [bmpC, bmp] = makeCanvas(256, 256);
    alb.fillStyle = "#b5b2a8";
    alb.fillRect(0, 0, 256, 256);
    bmp.fillStyle = "#808080";
    bmp.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4500; i++) {
      const x = (i * 89) % 256;
      const y = (i * 157) % 256;
      alb.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.05)";
      alb.fillRect(x, y, 3, 2);
      bmp.fillStyle = i % 2 === 0 ? "#686868" : "#989898";
      bmp.fillRect(x, y, 2, 2);
    }
    alb.fillStyle = "rgba(40,40,38,0.4)";
    alb.fillRect(0, 126, 256, 3);
    bmp.fillStyle = "#202020";
    bmp.fillRect(0, 126, 256, 3);
    return {
      map: makeTex(albC, 2, 1, true),
      bumpMap: makeTex(bmpC, 2, 1, false)
    };
  }

  function createTerrainDetailBump() {
    const [bmpC, bmp] = makeCanvas(256, 256);
    bmp.fillStyle = "#808080";
    bmp.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 9000; i++) {
      const x = (i * 53) % 256;
      const y = (i * 131) % 256;
      const v = 96 + ((i * 29) % 64);
      bmp.fillStyle = `rgb(${v},${v},${v})`;
      bmp.fillRect(x, y, 3, 3);
    }
    return makeTex(bmpC, 120, 68, false);
  }

  function createBrickPaverTex() {
    const [albC, alb] = makeCanvas(128, 128);
    alb.fillStyle = "#8d5b49";
    alb.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 8; r++) {
      const off = (r % 2) * 16;
      for (let c = -1; c < 5; c++) {
        alb.fillStyle = (r + c) % 2 === 0 ? "#a46a57" : "#956150";
        alb.fillRect(c * 32 + off + 1, r * 16 + 1, 30, 14);
      }
    }
    return makeTex(albC, 1, 8, true);
  }

  const asphaltTex = createAsphaltTextures();
  const concreteTex = createConcreteTextures();
  const terrainDetailBump = createTerrainDetailBump();
  const paverMap = createBrickPaverTex();

  const MAT = {
    asphalt: trackMat(new THREE.MeshStandardMaterial({
      map: asphaltTex.map,
      normalMap: asphaltTex.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: asphaltTex.roughnessMap,
      roughness: 0.88,
      metalness: 0.04
    })),
    concrete: trackMat(new THREE.MeshStandardMaterial({
      map: concreteTex.map,
      bumpMap: concreteTex.bumpMap,
      bumpScale: 0.18,
      roughness: 0.88,
      metalness: 0.04
    })),
    brickPaver: trackMat(new THREE.MeshStandardMaterial({
      map: paverMap,
      roughness: 0.9,
      metalness: 0.02
    })),
    darkSteel: trackMat(new THREE.MeshStandardMaterial({ color: 0x2f3640, roughness: 0.45, metalness: 0.72 })),
    lightSteel: trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.38, metalness: 0.65 })),
    wire: trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 })),
    lampGlow: trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xffb703, emissiveIntensity: 1.4 })),
    clockFace: trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, emissive: 0xfef08a, emissiveIntensity: 0.95 })),
    osloPlaza: trackMat(new THREE.MeshStandardMaterial({ color: 0x1f242b, roughness: 0.55 })),
    osloLawn: trackMat(new THREE.MeshStandardMaterial({ color: 0x4d7c4f, roughness: 0.82 })),
    osloObelisk: trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.2 })),
    osloNeon: trackMat(new THREE.MeshStandardMaterial({ color: 0xff4fd8, emissive: 0xff4fd8, emissiveIntensity: 1.0 })),
    barkNeem: trackMat(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 })),
    barkPalm: trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.92 })),
    leafNeem: trackMat(new THREE.MeshStandardMaterial({ color: 0x3b733e, roughness: 0.82 })),
    leafPalm: trackMat(new THREE.MeshStandardMaterial({ color: 0x2d7a47, roughness: 0.72 })),
    leafAcacia: trackMat(new THREE.MeshStandardMaterial({ color: 0x4d7c4f, roughness: 0.86 })),
    rock: trackMat(new THREE.MeshStandardMaterial({ color: 0x9a7b5c, roughness: 0.94, metalness: 0.02 }))
  };

  function getAsphaltTiled(repeatX, repeatY) {
    const alb = asphaltTex.map.clone();
    alb.repeat.set(repeatX, repeatY);
    alb.needsUpdate = true;
    trackTex(alb);
    const bmp = asphaltTex.bumpMap.clone();
    bmp.repeat.set(repeatX, repeatY);
    bmp.needsUpdate = true;
    trackTex(bmp);
    return trackMat(new THREE.MeshStandardMaterial({
      map: alb,
      bumpMap: bmp,
      bumpScale: 0.14,
      roughness: 0.86,
      metalness: 0.05
    }));
  }

  function disposeAll() {
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
    materials.length = 0;
    textures.length = 0;
  }

  return { MAT, terrainDetailBump, getAsphaltTiled, makeTex, trackMat, trackTex, disposeAll };
}

__exp.createMaterialLibrary = createMaterialLibrary;
  },
  "./src/data/cityDatabase.js": function (__exp, __req) {
// Auto-generated from OSM Overpass & verified Google Earth anchors (node tools/build-city-db.mjs)
const GANDHIDHAM_CITY_DB = [
  {
    "id": "the_elysian",
    "name": "The Elysian (Sector 8)",
    "lat": 23.06583749,
    "lon": 70.13266904,
    "category": "bank_office",
    "estimatedHeightM": 17.5,
    "floors": 4,
    "assetPath": "./assets/structures/the_elysian_building.glb",
    "verificationStatus": "verified",
    "source": "User GLB + Google Earth Ref (Sector 8, Plot 115)",
    "confidence": "high",
    "gameX": 561.23,
    "gameZ": 1483.09,
    "tileC": 35.1,
    "tileR": 92.7
  },
  {
    "id": "chawla_chowk_verified",
    "name": "Chawla Chowk",
    "lat": 23.068487,
    "lon": 70.1447557,
    "category": "commercial",
    "estimatedHeightM": 15,
    "floors": 2,
    "assetPath": "./chawla-chowk.js",
    "verificationStatus": "verified",
    "source": "OSM Way 727462692 + Street View Pano",
    "confidence": "high",
    "gameX": 2211.76,
    "gameZ": 1092.47,
    "tileC": 138.2,
    "tileR": 68.3
  },
  {
    "id": "osm_node_1540868277",
    "name": "àªàª¾àªàª§à«àª§àª¾àª®",
    "lat": 23.071874,
    "lon": 70.131715,
    "gameX": 430.95,
    "gameZ": 593.07,
    "tileC": 26.9,
    "tileR": 37.1,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/1540868277",
    "confidence": "medium"
  },
  {
    "id": "osm_node_3299342035",
    "name": "Mukesh Guest House",
    "lat": 23.07103,
    "lon": 70.145585,
    "gameX": 2325.01,
    "gameZ": 717.62,
    "tileC": 145.3,
    "tileR": 44.9,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/3299342035",
    "confidence": "medium"
  },
  {
    "id": "osm_node_4001726457",
    "name": "Radisson Hotel Kandla",
    "lat": 23.085534,
    "lon": 70.108675,
    "gameX": -2715.35,
    "gameZ": -1420.81,
    "tileC": -169.7,
    "tileR": -88.8,
    "category": "restaurant_hotel",
    "estimatedHeightM": 10,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/4001726457",
    "confidence": "medium"
  },
  {
    "id": "osm_node_4241039103",
    "name": "Kandla port trust township",
    "lat": 23.077144,
    "lon": 70.133123,
    "gameX": 623.26,
    "gameZ": -183.82,
    "tileC": 39,
    "tileR": -11.5,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/4241039103",
    "confidence": "medium"
  },
  {
    "id": "osm_node_4241047006",
    "name": "Gandhi Samadhi",
    "lat": 23.068766,
    "lon": 70.135222,
    "gameX": 909.87,
    "gameZ": 1051.41,
    "tileC": 56.9,
    "tileR": 65.7,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/4241047006",
    "confidence": "medium"
  },
  {
    "id": "osm_node_4241074806",
    "name": "Rajvi Resort",
    "lat": 23.084914,
    "lon": 70.105876,
    "gameX": -3097.64,
    "gameZ": -1329.4,
    "tileC": -193.6,
    "tileR": -83.1,
    "category": "restaurant_hotel",
    "estimatedHeightM": 10,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/4241074806",
    "confidence": "medium"
  },
  {
    "id": "osm_node_4287487550",
    "name": "IFFCO àªà«àª²à«àª¨à«",
    "lat": 23.06352,
    "lon": 70.120026,
    "gameX": -1165.22,
    "gameZ": 1824.81,
    "tileC": -72.8,
    "tileR": 114.1,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/4287487550",
    "confidence": "medium"
  },
  {
    "id": "osm_node_4287712634",
    "name": "IOC Colony",
    "lat": 23.06967,
    "lon": 70.119222,
    "gameX": -1275.07,
    "gameZ": 918.1,
    "tileC": -79.7,
    "tileR": 57.4,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/4287712634",
    "confidence": "medium"
  },
  {
    "id": "osm_node_4327969289",
    "name": "Coffee",
    "lat": 23.075607,
    "lon": 70.107481,
    "gameX": -2878.44,
    "gameZ": 42.72,
    "tileC": -179.9,
    "tileR": 2.7,
    "category": "restaurant_hotel",
    "estimatedHeightM": 10,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/4327969289",
    "confidence": "medium"
  },
  {
    "id": "osm_node_4585125296",
    "name": "Delux",
    "lat": 23.070141,
    "lon": 70.108477,
    "gameX": -2742.4,
    "gameZ": 848.69,
    "tileC": -171.4,
    "tileR": 53,
    "category": "commercial",
    "estimatedHeightM": 10.5,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/4585125296",
    "confidence": "medium"
  },
  {
    "id": "osm_node_5406951022",
    "name": "Gurudwara",
    "lat": 23.070781,
    "lon": 70.13846,
    "gameX": 1352.03,
    "gameZ": 754.2,
    "tileC": 84.5,
    "tileR": 47.1,
    "category": "religious",
    "estimatedHeightM": 14.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/5406951022",
    "confidence": "medium"
  },
  {
    "id": "osm_node_6855752844",
    "name": "àªàª³àªªàª¾àª¦àª°",
    "lat": 23.090381,
    "lon": 70.114182,
    "gameX": -1963.35,
    "gameZ": -2135.41,
    "tileC": -122.7,
    "tileR": -133.5,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/6855752844",
    "confidence": "medium"
  },
  {
    "id": "osm_node_6898346668",
    "name": "Rajabhai Patel Blood Bank (IMA)",
    "lat": 23.073685,
    "lon": 70.114462,
    "gameX": -1925.12,
    "gameZ": 326.12,
    "tileC": -120.3,
    "tileR": 20.4,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/6898346668",
    "confidence": "medium"
  },
  {
    "id": "osm_node_6974331873",
    "name": "Shivam Eye Care, Kachchh",
    "lat": 23.068309,
    "lon": 70.126996,
    "gameX": -213.51,
    "gameZ": 1118.69,
    "tileC": -13.3,
    "tileR": 69.9,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/6974331873",
    "confidence": "medium"
  },
  {
    "id": "osm_node_6976136392",
    "name": "Tap orthopaedic Hospital",
    "lat": 23.07449,
    "lon": 70.103604,
    "gameX": -3407.9,
    "gameZ": 207.43,
    "tileC": -213,
    "tileR": 13,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/6976136392",
    "confidence": "medium"
  },
  {
    "id": "osm_node_6981550786",
    "name": "Vora General and Surgical Hospital",
    "lat": 23.071712,
    "lon": 70.134358,
    "gameX": 791.93,
    "gameZ": 616.98,
    "tileC": 49.5,
    "tileR": 38.6,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/6981550786",
    "confidence": "medium"
  },
  {
    "id": "osm_node_6982002905",
    "name": "Gandhi Surgical Hospital",
    "lat": 23.064364,
    "lon": 70.127754,
    "gameX": -110.03,
    "gameZ": 1700.27,
    "tileC": -6.9,
    "tileR": 106.3,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/6982002905",
    "confidence": "medium"
  },
  {
    "id": "osm_node_6982092097",
    "name": "Life Line Hospital, Kachchh",
    "lat": 23.074936,
    "lon": 70.114788,
    "gameX": -1880.56,
    "gameZ": 141.66,
    "tileC": -117.5,
    "tileR": 8.9,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/6982092097",
    "confidence": "medium"
  },
  {
    "id": "osm_node_6986058021",
    "name": "Omkar Medical Nursing Home",
    "lat": 23.068983,
    "lon": 70.136473,
    "gameX": 1080.65,
    "gameZ": 1019.37,
    "tileC": 67.5,
    "tileR": 63.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/6986058021",
    "confidence": "medium"
  },
  {
    "id": "osm_node_6986106605",
    "name": "Morakhia Heart Hospital",
    "lat": 23.066273,
    "lon": 70.132636,
    "gameX": 556.69,
    "gameZ": 1418.85,
    "tileC": 34.8,
    "tileR": 88.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/6986106605",
    "confidence": "medium"
  },
  {
    "id": "osm_node_6987467532",
    "name": "Gandhidham Jain Seva Samiti Kusumben Kantilal Dedhia Hospital",
    "lat": 23.079323,
    "lon": 70.103244,
    "gameX": -3456.98,
    "gameZ": -505.17,
    "tileC": -216.1,
    "tileR": -31.6,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/6987467532",
    "confidence": "medium"
  },
  {
    "id": "osm_node_6991502072",
    "name": "Pramukhswami Nursing Home",
    "lat": 23.066472,
    "lon": 70.134789,
    "gameX": 850.71,
    "gameZ": 1389.56,
    "tileC": 53.2,
    "tileR": 86.8,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/6991502072",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7105222182",
    "name": "Gopalpura",
    "lat": 23.085423,
    "lon": 70.132187,
    "gameX": 495.39,
    "gameZ": -1404.4,
    "tileC": 31,
    "tileR": -87.8,
    "category": "transport",
    "estimatedHeightM": 9.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7105222182",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7105222184",
    "name": "Gandhidham Junction",
    "lat": 23.06839,
    "lon": 70.147712,
    "gameX": 2615.48,
    "gameZ": 1106.78,
    "tileC": 163.5,
    "tileR": 69.2,
    "category": "transport",
    "estimatedHeightM": 9.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7105222184",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140608",
    "name": "Spandan Children Hospital",
    "lat": 23.067196,
    "lon": 70.131365,
    "gameX": 383.21,
    "gameZ": 1282.82,
    "tileC": 24,
    "tileR": 80.2,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140608",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140609",
    "name": "Anand Hospital",
    "lat": 23.068903,
    "lon": 70.133274,
    "gameX": 643.84,
    "gameZ": 1031.13,
    "tileC": 40.2,
    "tileR": 64.4,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140609",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140610",
    "name": "Masoom Children Hospital",
    "lat": 23.067765,
    "lon": 70.134437,
    "gameX": 802.66,
    "gameZ": 1198.91,
    "tileC": 50.2,
    "tileR": 74.9,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140610",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140611",
    "name": "Agaria Hospital",
    "lat": 23.074325,
    "lon": 70.113036,
    "gameX": -2119.82,
    "gameZ": 231.76,
    "tileC": -132.5,
    "tileR": 14.5,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140611",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140612",
    "name": "Dr. Sarita's Pain Care Hospital",
    "lat": 23.067204,
    "lon": 70.131924,
    "gameX": 459.52,
    "gameZ": 1281.67,
    "tileC": 28.7,
    "tileR": 80.1,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140612",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140613",
    "name": "Vansh Children Hospital",
    "lat": 23.066432,
    "lon": 70.130538,
    "gameX": 270.27,
    "gameZ": 1395.48,
    "tileC": 16.9,
    "tileR": 87.2,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140613",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140614",
    "name": "Sreehari Hospital",
    "lat": 23.067448,
    "lon": 70.131435,
    "gameX": 392.71,
    "gameZ": 1245.65,
    "tileC": 24.5,
    "tileR": 77.9,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140614",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140615",
    "name": "Mehta Surgical Hospital",
    "lat": 23.06793,
    "lon": 70.134396,
    "gameX": 797.06,
    "gameZ": 1174.59,
    "tileC": 49.8,
    "tileR": 73.4,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140615",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140616",
    "name": "Pragati Hospital & ICU",
    "lat": 23.066706,
    "lon": 70.131455,
    "gameX": 395.44,
    "gameZ": 1355.04,
    "tileC": 24.7,
    "tileR": 84.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140616",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140617",
    "name": "Dr. J.K Ayar Hospital",
    "lat": 23.067534,
    "lon": 70.131031,
    "gameX": 337.54,
    "gameZ": 1232.97,
    "tileC": 21.1,
    "tileR": 77.1,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140617",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140618",
    "name": "Dr. K.L Shukla",
    "lat": 23.067845,
    "lon": 70.13502,
    "gameX": 882.23,
    "gameZ": 1187.16,
    "tileC": 55.1,
    "tileR": 74.2,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140618",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140619",
    "name": "Bachpan Children Hospital",
    "lat": 23.081608,
    "lon": 70.125945,
    "gameX": -357.05,
    "gameZ": -841.99,
    "tileC": -22.3,
    "tileR": -52.6,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140619",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140620",
    "name": "Akshar Ayurvedic Hospital and Panchakarma Centre",
    "lat": 23.064531,
    "lon": 70.130895,
    "gameX": 318.97,
    "gameZ": 1675.71,
    "tileC": 19.9,
    "tileR": 104.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140620",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140621",
    "name": "Tanmay Children Hospital",
    "lat": 23.065738,
    "lon": 70.130739,
    "gameX": 297.67,
    "gameZ": 1497.76,
    "tileC": 18.6,
    "tileR": 93.6,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140621",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140622",
    "name": "Aatmiya Hospital",
    "lat": 23.066412,
    "lon": 70.131448,
    "gameX": 394.49,
    "gameZ": 1398.39,
    "tileC": 24.7,
    "tileR": 87.4,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140622",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140623",
    "name": "Shah Orthopedic and Maternity Hospital",
    "lat": 23.065731,
    "lon": 70.131171,
    "gameX": 356.66,
    "gameZ": 1498.79,
    "tileC": 22.3,
    "tileR": 93.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140623",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140624",
    "name": "Astha Clinic",
    "lat": 23.081774,
    "lon": 70.126337,
    "gameX": -303.5,
    "gameZ": -866.39,
    "tileC": -19,
    "tileR": -54.1,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140624",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140625",
    "name": "Sathwik Ayurveda Panchakarma Clinic",
    "lat": 23.071988,
    "lon": 70.132147,
    "gameX": 489.94,
    "gameZ": 576.31,
    "tileC": 30.6,
    "tileR": 36,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140625",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140626",
    "name": "Nathani Orthopedic Hospital",
    "lat": 23.069856,
    "lon": 70.106348,
    "gameX": -3033.12,
    "gameZ": 890.63,
    "tileC": -189.6,
    "tileR": 55.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140626",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140627",
    "name": "Dr. Rajgor Clinic",
    "lat": 23.076786,
    "lon": 70.121681,
    "gameX": -939.23,
    "gameZ": -131.07,
    "tileC": -58.7,
    "tileR": -8.2,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140627",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140628",
    "name": "Killol Hospital",
    "lat": 23.069348,
    "lon": 70.134178,
    "gameX": 767.29,
    "gameZ": 965.53,
    "tileC": 48,
    "tileR": 60.3,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140628",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140629",
    "name": "Relief Children and Dental Hospital",
    "lat": 23.065487,
    "lon": 70.132821,
    "gameX": 581.98,
    "gameZ": 1534.76,
    "tileC": 36.4,
    "tileR": 95.9,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140629",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140630",
    "name": "Fine Vision Laser Centre",
    "lat": 23.06547,
    "lon": 70.13035,
    "gameX": 244.52,
    "gameZ": 1537.21,
    "tileC": 15.3,
    "tileR": 96.1,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140630",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140631",
    "name": "Agarwal Sewa Samiti Hospital",
    "lat": 23.085527,
    "lon": 70.127495,
    "gameX": -145.33,
    "gameZ": -1419.77,
    "tileC": -9.1,
    "tileR": -88.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140631",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140632",
    "name": "Chaudary Hospital",
    "lat": 23.075309,
    "lon": 70.128506,
    "gameX": -7.27,
    "gameZ": 86.69,
    "tileC": -0.5,
    "tileR": 5.4,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140632",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140633",
    "name": "Natural Skin and Hair Transplant Clinic",
    "lat": 23.067198,
    "lon": 70.131216,
    "gameX": 362.85,
    "gameZ": 1282.54,
    "tileC": 22.7,
    "tileR": 80.2,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140633",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140634",
    "name": "Dev Hospital",
    "lat": 23.069296,
    "lon": 70.132974,
    "gameX": 602.92,
    "gameZ": 973.25,
    "tileC": 37.7,
    "tileR": 60.8,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140634",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140635",
    "name": "Shree Sharda Hospital",
    "lat": 23.081834,
    "lon": 70.123489,
    "gameX": -692.38,
    "gameZ": -875.31,
    "tileC": -43.3,
    "tileR": -54.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140635",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140636",
    "name": "Shreeji Eye Hospital",
    "lat": 23.071915,
    "lon": 70.132758,
    "gameX": 573.38,
    "gameZ": 587.07,
    "tileC": 35.8,
    "tileR": 36.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140636",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140637",
    "name": "Ridhi Clinic",
    "lat": 23.075934,
    "lon": 70.124358,
    "gameX": -573.74,
    "gameZ": -5.46,
    "tileC": -35.9,
    "tileR": -0.3,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140637",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140638",
    "name": "Homiya Hospital",
    "lat": 23.064507,
    "lon": 70.131792,
    "gameX": 441.46,
    "gameZ": 1679.25,
    "tileC": 27.6,
    "tileR": 105,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140638",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140639",
    "name": "Zulela Clinic",
    "lat": 23.074497,
    "lon": 70.12783,
    "gameX": -99.61,
    "gameZ": 206.39,
    "tileC": -6.2,
    "tileR": 12.9,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140639",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140640",
    "name": "Dasani Surgical Hospital",
    "lat": 23.066184,
    "lon": 70.130712,
    "gameX": 293.98,
    "gameZ": 1432,
    "tileC": 18.4,
    "tileR": 89.5,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140640",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140641",
    "name": "Accupressure Health Centre",
    "lat": 23.077324,
    "lon": 70.119567,
    "gameX": -1228,
    "gameZ": -210.39,
    "tileC": -76.7,
    "tileR": -13.1,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140641",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140642",
    "name": "Dr. Hirani ENT Clinic",
    "lat": 23.0669,
    "lon": 70.134419,
    "gameX": 800.2,
    "gameZ": 1326.44,
    "tileC": 50,
    "tileR": 82.9,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140642",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140643",
    "name": "Vinayak Hospital",
    "lat": 23.073378,
    "lon": 70.100535,
    "gameX": -3826.93,
    "gameZ": 371.38,
    "tileC": -239.2,
    "tileR": 23.2,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140643",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140644",
    "name": "Shivam Hospital",
    "lat": 23.08204,
    "lon": 70.123646,
    "gameX": -670.97,
    "gameZ": -905.71,
    "tileC": -41.9,
    "tileR": -56.6,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140644",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140645",
    "name": "Ridhi Women's Hospital",
    "lat": 23.070071,
    "lon": 70.131485,
    "gameX": 399.54,
    "gameZ": 858.95,
    "tileC": 25,
    "tileR": 53.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140645",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140646",
    "name": "Dr. V D Jethani Family Care Clinic",
    "lat": 23.067477,
    "lon": 70.131156,
    "gameX": 354.57,
    "gameZ": 1241.45,
    "tileC": 22.2,
    "tileR": 77.6,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140646",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140647",
    "name": "Mantra Orthopedic Hospital",
    "lat": 23.065591,
    "lon": 70.133847,
    "gameX": 722.09,
    "gameZ": 1519.43,
    "tileC": 45.1,
    "tileR": 95,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140647",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140648",
    "name": "We Care Hospital",
    "lat": 23.08107,
    "lon": 70.12026,
    "gameX": -1133.32,
    "gameZ": -762.67,
    "tileC": -70.8,
    "tileR": -47.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140648",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140649",
    "name": "New Life Medi-Surge Hospital and Diabetes Centre",
    "lat": 23.065511,
    "lon": 70.132597,
    "gameX": 551.39,
    "gameZ": 1531.3,
    "tileC": 34.5,
    "tileR": 95.7,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140649",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140650",
    "name": "Dr. Goswami Hospital",
    "lat": 23.067507,
    "lon": 70.132208,
    "gameX": 498.27,
    "gameZ": 1236.95,
    "tileC": 31.1,
    "tileR": 77.3,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140650",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140651",
    "name": "Atlantis Hospital",
    "lat": 23.065367,
    "lon": 70.13257,
    "gameX": 547.66,
    "gameZ": 1552.5,
    "tileC": 34.2,
    "tileR": 97,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140651",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140652",
    "name": "Dental Clinic",
    "lat": 23.08286,
    "lon": 70.126846,
    "gameX": -234.01,
    "gameZ": -1026.6,
    "tileC": -14.6,
    "tileR": -64.2,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140652",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140653",
    "name": "Maa Hospital",
    "lat": 23.067406,
    "lon": 70.132015,
    "gameX": 471.91,
    "gameZ": 1251.84,
    "tileC": 29.5,
    "tileR": 78.2,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140653",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140654",
    "name": "Dr. Batra's Homeopathic Clinic",
    "lat": 23.06462,
    "lon": 70.133336,
    "gameX": 652.31,
    "gameZ": 1662.59,
    "tileC": 40.8,
    "tileR": 103.9,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140654",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140655",
    "name": "Agarwal Clinic",
    "lat": 23.0575,
    "lon": 70.118589,
    "gameX": -1361.5,
    "gameZ": 2712.35,
    "tileC": -85.1,
    "tileR": 169.5,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140655",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140656",
    "name": "Mediaid Healthcare Clinic",
    "lat": 23.082176,
    "lon": 70.120218,
    "gameX": -1139.06,
    "gameZ": -925.73,
    "tileC": -71.2,
    "tileR": -57.9,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140656",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140657",
    "name": "Gurukul Hospital",
    "lat": 23.076423,
    "lon": 70.120031,
    "gameX": -1164.54,
    "gameZ": -77.6,
    "tileC": -72.8,
    "tileR": -4.8,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140657",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140658",
    "name": "Lilashah Dispensary",
    "lat": 23.072112,
    "lon": 70.131199,
    "gameX": 360.48,
    "gameZ": 558.03,
    "tileC": 22.5,
    "tileR": 34.9,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140658",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140659",
    "name": "Anugrah Hospital",
    "lat": 23.069332,
    "lon": 70.113558,
    "gameX": -2048.54,
    "gameZ": 967.89,
    "tileC": -128,
    "tileR": 60.5,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140659",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140660",
    "name": "Eva Women's Hospital",
    "lat": 23.074135,
    "lon": 70.129431,
    "gameX": 119.05,
    "gameZ": 259.77,
    "tileC": 7.4,
    "tileR": 16.2,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140660",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140661",
    "name": "Ashadeep Eye Hospital",
    "lat": 23.065908,
    "lon": 70.132545,
    "gameX": 544.28,
    "gameZ": 1472.65,
    "tileC": 34,
    "tileR": 92,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140661",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140662",
    "name": "Dr. M.S. Guwalani Memorial Hospital",
    "lat": 23.068425,
    "lon": 70.134403,
    "gameX": 798.02,
    "gameZ": 1101.61,
    "tileC": 49.9,
    "tileR": 68.9,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140662",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140663",
    "name": "Raghuvanshi Hospital",
    "lat": 23.066589,
    "lon": 70.123849,
    "gameX": -643.22,
    "gameZ": 1372.29,
    "tileC": -40.2,
    "tileR": 85.8,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140663",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140664",
    "name": "Sowmya Skin Clinic",
    "lat": 23.067761,
    "lon": 70.131984,
    "gameX": 467.68,
    "gameZ": 1199.5,
    "tileC": 29.2,
    "tileR": 75,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140664",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140665",
    "name": "Satya Sai Orthopedic Hospital Trust",
    "lat": 23.068895,
    "lon": 70.113638,
    "gameX": -2037.61,
    "gameZ": 1032.31,
    "tileC": -127.4,
    "tileR": 64.5,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140665",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140666",
    "name": "Dr. Shukla Panchakarma Clinic",
    "lat": 23.078943,
    "lon": 70.118508,
    "gameX": -1372.57,
    "gameZ": -449.08,
    "tileC": -85.8,
    "tileR": -28.1,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140666",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140667",
    "name": "Urban Health Centre",
    "lat": 23.076654,
    "lon": 70.129435,
    "gameX": 119.6,
    "gameZ": -111.61,
    "tileC": 7.5,
    "tileR": -7,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140667",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140668",
    "name": "Dr. Alpa Gor Hospital",
    "lat": 23.071908,
    "lon": 70.133025,
    "gameX": 609.89,
    "gameZ": 588.04,
    "tileC": 38.1,
    "tileR": 36.8,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140668",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140669",
    "name": "Vibrant Eye Care",
    "lat": 23.065644,
    "lon": 70.133853,
    "gameX": 722.91,
    "gameZ": 1511.62,
    "tileC": 45.2,
    "tileR": 94.5,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140669",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140670",
    "name": "Dr. L.K Prajapati",
    "lat": 23.075914,
    "lon": 70.124424,
    "gameX": -564.71,
    "gameZ": -2.47,
    "tileC": -35.3,
    "tileR": -0.2,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140670",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140671",
    "name": "Dhanwantari Hospital",
    "lat": 23.065556,
    "lon": 70.124707,
    "gameX": -526.05,
    "gameZ": 1524.59,
    "tileC": -32.9,
    "tileR": 95.3,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140671",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140672",
    "name": "Dr. Nitin H Shah",
    "lat": 23.071756,
    "lon": 70.132309,
    "gameX": 512.06,
    "gameZ": 610.51,
    "tileC": 32,
    "tileR": 38.2,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140672",
    "confidence": "medium"
  },
  {
    "id": "osm_node_7862140673",
    "name": "Sterling Ramakrishna Speciality Hospital",
    "lat": 23.069223,
    "lon": 70.122139,
    "gameX": -876.73,
    "gameZ": 983.96,
    "tileC": -54.8,
    "tileR": 61.5,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/7862140673",
    "confidence": "medium"
  },
  {
    "id": "osm_node_8831043260",
    "name": "C/o. Raman Roadways Pvt Ltd,",
    "lat": 23.068737,
    "lon": 70.133876,
    "gameX": 726.01,
    "gameZ": 1055.62,
    "tileC": 45.4,
    "tileR": 66,
    "category": "bank_office",
    "estimatedHeightM": 13.5,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/8831043260",
    "confidence": "medium"
  },
  {
    "id": "osm_node_10253757760",
    "name": "Seema Electronics",
    "lat": 23.068341,
    "lon": 70.143431,
    "gameX": 2030.92,
    "gameZ": 1114.05,
    "tileC": 126.9,
    "tileR": 69.6,
    "category": "commercial",
    "estimatedHeightM": 10.5,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/10253757760",
    "confidence": "medium"
  },
  {
    "id": "osm_node_11168803476",
    "name": "Kunj Society",
    "lat": 23.081161,
    "lon": 70.104829,
    "gameX": -3240.52,
    "gameZ": -776.09,
    "tileC": -202.5,
    "tileR": -48.5,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/11168803476",
    "confidence": "medium"
  },
  {
    "id": "osm_node_11168819900",
    "name": "FCI Colony",
    "lat": 23.079253,
    "lon": 70.137587,
    "gameX": 1232.8,
    "gameZ": -494.73,
    "tileC": 77.1,
    "tileR": -30.9,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/11168819900",
    "confidence": "medium"
  },
  {
    "id": "osm_node_11168853669",
    "name": "Weispun",
    "lat": 23.084461,
    "lon": 70.123399,
    "gameX": -704.66,
    "gameZ": -1262.57,
    "tileC": -44,
    "tileR": -78.9,
    "category": "bank_office",
    "estimatedHeightM": 13.5,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/11168853669",
    "confidence": "medium"
  },
  {
    "id": "osm_node_11168877254",
    "name": "Dwarika Furniture",
    "lat": 23.072533,
    "lon": 70.128589,
    "gameX": 4.03,
    "gameZ": 496.02,
    "tileC": 0.3,
    "tileR": 31,
    "category": "commercial",
    "estimatedHeightM": 10.5,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/11168877254",
    "confidence": "medium"
  },
  {
    "id": "osm_node_11168877255",
    "name": "Gurukul Gandhidham",
    "lat": 23.080046,
    "lon": 70.109824,
    "gameX": -2558.49,
    "gameZ": -611.69,
    "tileC": -159.9,
    "tileR": -38.2,
    "category": "religious",
    "estimatedHeightM": 14.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/11168877255",
    "confidence": "medium"
  },
  {
    "id": "osm_node_11168877262",
    "name": "Subhash Nagar",
    "lat": 23.080756,
    "lon": 70.108793,
    "gameX": -2699.28,
    "gameZ": -716.41,
    "tileC": -168.7,
    "tileR": -44.8,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/11168877262",
    "confidence": "medium"
  },
  {
    "id": "osm_node_11168895464",
    "name": "Bhavani Nagar",
    "lat": 23.090244,
    "lon": 70.11085,
    "gameX": -2418.3,
    "gameZ": -2115.14,
    "tileC": -151.1,
    "tileR": -132.2,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/11168895464",
    "confidence": "medium"
  },
  {
    "id": "osm_node_11168915190",
    "name": "Sindhu Baug",
    "lat": 23.072727,
    "lon": 70.11527,
    "gameX": -1814.75,
    "gameZ": 467.34,
    "tileC": -113.4,
    "tileR": 29.2,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/11168915190",
    "confidence": "medium"
  },
  {
    "id": "osm_node_11168917712",
    "name": "Apna Nagar",
    "lat": 23.075407,
    "lon": 70.130507,
    "gameX": 265.94,
    "gameZ": 72.24,
    "tileC": 16.6,
    "tileR": 4.5,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/11168917712",
    "confidence": "medium"
  },
  {
    "id": "osm_node_11168929393",
    "name": "Om Cineplex",
    "lat": 23.075889,
    "lon": 70.10739,
    "gameX": -2890.8,
    "gameZ": 1.2,
    "tileC": -180.7,
    "tileR": 0.1,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/11168929393",
    "confidence": "medium"
  },
  {
    "id": "osm_node_11959812587",
    "name": "APJ FRIENDS GROUP & CO.",
    "lat": 23.075423,
    "lon": 70.11326,
    "gameX": -2089.26,
    "gameZ": 69.95,
    "tileC": -130.6,
    "tileR": 4.4,
    "category": "commercial",
    "estimatedHeightM": 10.5,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/11959812587",
    "confidence": "medium"
  },
  {
    "id": "osm_node_12167801475",
    "name": "Rajhans Cinemas",
    "lat": 23.075313,
    "lon": 70.116298,
    "gameX": -1674.35,
    "gameZ": 86.07,
    "tileC": -104.6,
    "tileR": 5.4,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/12167801475",
    "confidence": "medium"
  },
  {
    "id": "osm_node_12167873791",
    "name": "Sathwara Market",
    "lat": 23.054473,
    "lon": 70.128782,
    "gameX": 30.37,
    "gameZ": 3158.52,
    "tileC": 1.9,
    "tileR": 197.4,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/12167873791",
    "confidence": "medium"
  },
  {
    "id": "osm_node_14492501245",
    "name": "Delhivery Courier and Cargo",
    "lat": 23.07906,
    "lon": 70.11976,
    "gameX": -1201.6,
    "gameZ": -466.33,
    "tileC": -75.1,
    "tileR": -29.1,
    "category": "bank_office",
    "estimatedHeightM": 13.5,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap node/14492501245",
    "confidence": "medium"
  },
  {
    "id": "osm_way_140766255",
    "name": "St. Josephs Hospital, Kachchh",
    "lat": 23.059687,
    "lon": 70.123473,
    "gameX": -694.58,
    "gameZ": 2389.84,
    "tileC": -43.4,
    "tileR": 149.4,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/140766255",
    "confidence": "medium"
  },
  {
    "id": "osm_way_140960345",
    "name": "SARASWATI SCHOOL",
    "lat": 23.08084,
    "lon": 70.127066,
    "gameX": -203.95,
    "gameZ": -728.75,
    "tileC": -12.7,
    "tileR": -45.5,
    "category": "school_college",
    "estimatedHeightM": 10.5,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/140960345",
    "confidence": "medium"
  },
  {
    "id": "osm_way_323140172",
    "name": "Gandhidham Bus Station",
    "lat": 23.071594,
    "lon": 70.145711,
    "gameX": 2342.27,
    "gameZ": 634.45,
    "tileC": 146.4,
    "tileR": 39.7,
    "category": "transport",
    "estimatedHeightM": 9.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/323140172",
    "confidence": "medium"
  },
  {
    "id": "osm_way_410257073",
    "name": "Shiv Temple",
    "lat": 23.070693,
    "lon": 70.131682,
    "gameX": 426.47,
    "gameZ": 767.22,
    "tileC": 26.7,
    "tileR": 48,
    "category": "religious",
    "estimatedHeightM": 14.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/410257073",
    "confidence": "medium"
  },
  {
    "id": "osm_way_410280932",
    "name": "Gazibo food parlour",
    "lat": 23.072337,
    "lon": 70.131584,
    "gameX": 413.04,
    "gameZ": 524.82,
    "tileC": 25.8,
    "tileR": 32.8,
    "category": "shopping",
    "estimatedHeightM": 12,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/410280932",
    "confidence": "medium"
  },
  {
    "id": "osm_way_410280966",
    "name": "Naya Jeevan Store",
    "lat": 23.072286,
    "lon": 70.131868,
    "gameX": 451.77,
    "gameZ": 532.45,
    "tileC": 28.2,
    "tileR": 33.3,
    "category": "shopping",
    "estimatedHeightM": 12,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/410280966",
    "confidence": "medium"
  },
  {
    "id": "osm_way_411241039",
    "name": "Om theatre",
    "lat": 23.075791,
    "lon": 70.107594,
    "gameX": -2862.94,
    "gameZ": 15.59,
    "tileC": -178.9,
    "tileR": 1,
    "category": "residential",
    "estimatedHeightM": 7.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/411241039",
    "confidence": "medium"
  },
  {
    "id": "osm_way_424725846",
    "name": "DPS Gandhidham",
    "lat": 23.084152,
    "lon": 70.100328,
    "gameX": -3855.19,
    "gameZ": -1216.98,
    "tileC": -240.9,
    "tileR": -76.1,
    "category": "school_college",
    "estimatedHeightM": 10.5,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/424725846",
    "confidence": "medium"
  },
  {
    "id": "osm_way_429281664",
    "name": "Ambe Temple",
    "lat": 23.076257,
    "lon": 70.132639,
    "gameX": 557.11,
    "gameZ": -53.01,
    "tileC": 34.8,
    "tileR": -3.3,
    "category": "religious",
    "estimatedHeightM": 14.5,
    "floors": 2,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/429281664",
    "confidence": "medium"
  },
  {
    "id": "osm_way_429281665",
    "name": "Green Palace",
    "lat": 23.068841,
    "lon": 70.14007,
    "gameX": 1571.86,
    "gameZ": 1040.23,
    "tileC": 98.2,
    "tileR": 65,
    "category": "restaurant_hotel",
    "estimatedHeightM": 10,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/429281665",
    "confidence": "medium"
  },
  {
    "id": "osm_way_429281667",
    "name": "KPT Hospital",
    "lat": 23.081851,
    "lon": 70.135067,
    "gameX": 888.7,
    "gameZ": -877.76,
    "tileC": 55.5,
    "tileR": -54.9,
    "category": "hospital",
    "estimatedHeightM": 14,
    "floors": 4,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/429281667",
    "confidence": "medium"
  },
  {
    "id": "osm_way_429281669",
    "name": "Vandana Parlour",
    "lat": 23.069534,
    "lon": 70.131444,
    "gameX": 393.98,
    "gameZ": 938.15,
    "tileC": 24.6,
    "tileR": 58.6,
    "category": "shopping",
    "estimatedHeightM": 12,
    "floors": 3,
    "assetPath": "procedural_pbr",
    "verificationStatus": "approximated",
    "source": "OpenStreetMap way/429281669",
    "confidence": "medium"
  }
];

__exp.GANDHIDHAM_CITY_DB = GANDHIDHAM_CITY_DB;
  },
  "./src/core/audio.js": function (__exp, __req) {
// Procedural Web Audio API Engine (zero external copyrighted audio files required).
// Provides RPM-pitched vehicle engine, tire drift screech, Indian dual-tone horn, rain bed, thunder & impact SFX.
function createAudioEngine({ eventBus } = {}) {
  let ctx = null;
  let master = null;
  let engineOsc = null;
  let engineGain = null;
  let engineFilter = null;
  let screechGain = null;
  let rainGain = null;
  let sirenOsc = null;
  let sirenGain = null;
  let sirenLfo = null;
  let noiseBuf = null;
  let muted = false;
  let unlocked = false;

  function makeNoiseBuffer(audioCtx) {
    const len = audioCtx.sampleRate * 2;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function unlock() {
    if (unlocked || typeof window === "undefined") return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.35;
      master.connect(ctx.destination);

      noiseBuf = makeNoiseBuffer(ctx);

      // Continuous RPM-pitched engine
      engineOsc = ctx.createOscillator();
      engineOsc.type = "sawtooth";
      engineOsc.frequency.value = 55;
      engineFilter = ctx.createBiquadFilter();
      engineFilter.type = "lowpass";
      engineFilter.frequency.value = 240;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0;
      engineOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(master);
      engineOsc.start();

      // Drift tire screech loop
      const screechSrc = ctx.createBufferSource();
      screechSrc.buffer = noiseBuf;
      screechSrc.loop = true;
      const screechBand = ctx.createBiquadFilter();
      screechBand.type = "bandpass";
      screechBand.frequency.value = 1450;
      screechBand.Q.value = 5.5;
      screechGain = ctx.createGain();
      screechGain.gain.value = 0;
      screechSrc.connect(screechBand);
      screechBand.connect(screechGain);
      screechGain.connect(master);
      screechSrc.start();

      // Rain ambience loop
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = noiseBuf;
      rainSrc.loop = true;
      const rainBand = ctx.createBiquadFilter();
      rainBand.type = "bandpass";
      rainBand.frequency.value = 950;
      rainBand.Q.value = 0.6;
      rainGain = ctx.createGain();
      rainGain.gain.value = 0;
      rainSrc.connect(rainBand);
      rainBand.connect(rainGain);
      rainGain.connect(master);
      rainSrc.start();

      // Police siren loop (auto-fades in when wanted >= 2)
      sirenOsc = ctx.createOscillator();
      sirenOsc.type = "triangle";
      sirenOsc.frequency.value = 720;
      sirenLfo = ctx.createOscillator();
      sirenLfo.type = "sine";
      sirenLfo.frequency.value = 1.6;
      const sirenDepth = ctx.createGain();
      sirenDepth.gain.value = 180;
      sirenLfo.connect(sirenDepth);
      sirenDepth.connect(sirenOsc.frequency);
      sirenGain = ctx.createGain();
      sirenGain.gain.value = 0;
      sirenOsc.connect(sirenGain);
      sirenGain.connect(master);
      sirenOsc.start();
      sirenLfo.start();

      unlocked = true;
      return true;
    } catch (_) {
      return false;
    }
  }

  function playHorn(gainScale = 1.0) {
    if (!unlocked || muted || !ctx || !master) return;
    const now = ctx.currentTime;
    const peak = Math.max(0.015, 0.16 * gainScale);
    const hold = Math.max(0.01, 0.14 * gainScale);
    for (const freq of [440, 554.37]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(peak, now + 0.02);
      g.gain.setValueAtTime(hold, now + 0.24);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.36);
    }
  }

  function playImpact(intensity = 0.5) {
    if (!unlocked || muted || !ctx || !master || !noiseBuf) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 180;
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.45, intensity * 0.4), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(lp);
    lp.connect(g);
    g.connect(master);
    src.start(now);
    src.stop(now + 0.24);
  }

  function playThunder() {
    if (!unlocked || muted || !ctx || !master || !noiseBuf) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 110;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
    src.connect(lp);
    lp.connect(g);
    g.connect(master);
    src.start(now);
    src.stop(now + 2.7);
  }

  function playDoorClick() {
    if (!unlocked || muted || !ctx || !master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.08);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  function playGunshot(weaponId = "pistol") {
    if (!unlocked || muted || !ctx || !master || !noiseBuf) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = weaponId === "shotgun" ? 520 : weaponId === "rifle" ? 880 : 1250;
    bp.Q.value = 0.85;
    const g = ctx.createGain();
    g.gain.setValueAtTime(weaponId === "shotgun" ? 0.36 : 0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (weaponId === "shotgun" ? 0.24 : 0.12));
    src.connect(bp);
    bp.connect(g);
    g.connect(master);
    src.start(now);
    src.stop(now + 0.26);
  }

  function playExplosion() {
    if (!unlocked || muted || !ctx || !master || !noiseBuf) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 160;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    src.connect(lp);
    lp.connect(g);
    g.connect(master);
    src.start(now);
    src.stop(now + 0.95);
  }

  function playReload() {
    if (!unlocked || muted || !ctx || !master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.setValueAtTime(760, now + 0.08);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  if (eventBus) {
    eventBus.on("vehicle:impact", ({ speed }) => playImpact(Math.min(1, (speed || 10) / 30)));
    eventBus.on("vehicle:entered", playDoorClick);
    eventBus.on("vehicle:exited", playDoorClick);
    eventBus.on("weather:thunder", playThunder);
    eventBus.on("combat:shot", ({ weaponId, kind }) => {
      if (kind === "gun") playGunshot(weaponId);
      else playImpact(0.4);
    });
    eventBus.on("combat:explosion", playExplosion);
    eventBus.on("combat:reload", playReload);
    eventBus.on("traffic:horn", ({ distToPlayer = 40 }) => {
      const scale = Math.max(0.08, Math.min(0.45, 1 - distToPlayer / 110));
      playHorn(scale);
    });
  }

  function update({ inCar, vehicle, paused, rainAmount = 0, wantedLevel = 0 }) {
    if (!unlocked || !ctx) return;
    const now = ctx.currentTime;
    if (paused || muted) {
      engineGain.gain.setTargetAtTime(0, now, 0.08);
      screechGain.gain.setTargetAtTime(0, now, 0.06);
      rainGain.gain.setTargetAtTime(0, now, 0.12);
      if (sirenGain) sirenGain.gain.setTargetAtTime(0, now, 0.12);
      return;
    }

    if (inCar && vehicle && vehicle.spec) {
      const ratio = Math.min(1.2, Math.abs(vehicle.speed) / Math.max(10, vehicle.spec.maxSpeed));
      const baseHz = vehicle.spec.category === "bike" || vehicle.spec.category === "scooter"
        ? 78
        : vehicle.spec.category === "truck"
          ? 42
          : vehicle.spec.category === "three_wheeler"
            ? 70
            : 54;
      engineOsc.frequency.setTargetAtTime(baseHz + ratio * 125, now, 0.06);
      engineFilter.frequency.setTargetAtTime(210 + ratio * 520, now, 0.06);
      engineGain.gain.setTargetAtTime(0.07 + ratio * 0.1, now, 0.06);
      screechGain.gain.setTargetAtTime(vehicle.drifting ? 0.12 : 0, now, 0.05);
    } else {
      engineGain.gain.setTargetAtTime(0, now, 0.08);
      screechGain.gain.setTargetAtTime(0, now, 0.05);
    }

    rainGain.gain.setTargetAtTime(rainAmount * 0.14, now, 0.2);
    if (sirenGain) sirenGain.gain.setTargetAtTime(wantedLevel >= 2 ? 0.055 : 0, now, 0.25);
  }

  function setMuted(val) {
    muted = Boolean(val);
    if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.35, ctx.currentTime, 0.05);
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  return { unlock, update, playHorn, playImpact, playThunder, setMuted, toggleMute, isMuted: () => muted, isUnlocked: () => unlocked };
}

__exp.createAudioEngine = createAudioEngine;
  },
  "./src/core/config.js": function (__exp, __req) {
// Gandhidham Metro 3D — Unified World Configuration (1 world unit = 1 meter)
const TILE_M = 16; // 240 x 135 tiles => 3840m x 2160m island
const FIXED_DT = 1 / 60;
const MAX_FRAME_DT = 0.05;
const MAX_SUBSTEPS = 5;

// Spatial hash cell size in meters
const COLLISION_CELL_M = 32;

// Gameplay radii in meters
const PLAYER_RADIUS_M = 0.85;
const VEHICLE_RADIUS_M = 2.6;
const NPC_RADIUS_M = 0.75;
const ENTER_VEHICLE_RADIUS_M = 10.5;
const EXIT_VEHICLE_OFFSET_M = 3.2;

// Physics constants in meters/sec (1 unit = 1m; 45 m/s ≈ 162 km/h)
const VEHICLE_ACCEL_MPS2 = 30;
const VEHICLE_MAX_SPEED_MPS = 45;
const VEHICLE_REVERSE_MAX_MPS = -18;
const PLAYER_WALK_SPEED_MPS = 8.5;
const PLAYER_SPRINT_SPEED_MPS = 15.0;
const NPC_WALK_SPEED_MPS = 2.2;

// Camera presets
const CAM_MODES = [
  { dist: 24, pitch: 0.36, lookAhead: 10 },
  { dist: 15, pitch: 0.22, lookAhead: 14 },
  { dist: 50, pitch: 0.62, lookAhead: 8 }
];

// Atmosphere presets (lighting, fog, sky uniforms)
const ATMOSPHERE_PRESETS = [
  {
    name: "GTA 6 SUNSET",
    zenith: 0x261d4a,
    horizon: 0xf4845f,
    sunCol: 0xffd180,
    fog: 0xd9736a,
    fogDensity: 0.00095,
    sunDir: [-0.7, 0.28, -0.5],
    sunInt: 2.1,
    hemiSky: 0xffa67a,
    hemiGround: 0x2e213d,
    hemiInt: 0.9,
    bloomIntensity: 0.8,
    bloomThreshold: 0.6,
    bloomStrength: 1.2
  },
  {
    name: "VICE NEON NIGHT",
    zenith: 0x050817,
    horizon: 0x241642,
    sunCol: 0x818cf8,
    fog: 0x0c1026,
    fogDensity: 0.00125,
    sunDir: [0.5, 0.55, 0.4],
    sunInt: 0.75,
    hemiSky: 0x4338ca,
    hemiGround: 0x0f172a,
    hemiInt: 0.6,
    bloomIntensity: 1.2,
    bloomThreshold: 0.5,
    bloomStrength: 1.5
  },
  {
    name: "RDR 2 GOLDEN NOON",
    zenith: 0x2563eb,
    horizon: 0xfde68a,
    sunCol: 0xfffbeb,
    fog: 0xd6e6f2,
    fogDensity: 0.00065,
    sunDir: [0.45, 0.75, 0.35],
    sunInt: 2.0,
    hemiSky: 0x93c5fd,
    hemiGround: 0x85623d,
    hemiInt: 0.95,
    bloomIntensity: 0.5,
    bloomThreshold: 0.7,
    bloomStrength: 0.8
  }
];

const QUALITY_LEVELS = {
  low: { pixelRatioMax: 1.0, shadows: false, shadowMapSize: 1024, cameraFar: 1400, bloom: false, cloudSteps: 0, motionBlur: false, colorGrading: false, blurSamples: 0, bloomStrength: 0.0, waterWaveScale: 0.45, maxTraffic: 10, maxPeds: 20 },
  med: { pixelRatioMax: 1.4, shadows: true, shadowMapSize: 1024, cameraFar: 2000, bloom: true, cloudSteps: 6, motionBlur: false, colorGrading: true, blurSamples: 3, bloomStrength: 0.18, waterWaveScale: 0.85, maxTraffic: 18, maxPeds: 38 },
  high: { pixelRatioMax: 1.8, shadows: true, shadowMapSize: 2048, cameraFar: 2600, bloom: true, cloudSteps: 12, motionBlur: true, colorGrading: true, blurSamples: 5, bloomStrength: 0.24, waterWaveScale: 1.0, maxTraffic: 26, maxPeds: 52 },
  ultra: { pixelRatioMax: 2.0, shadows: true, shadowMapSize: 4096, cameraFar: 3000, bloom: true, cloudSteps: 20, motionBlur: true, colorGrading: true, blurSamples: 7, bloomStrength: 0.28, waterWaveScale: 1.2, maxTraffic: 30, maxPeds: 60 }
};

const INITIAL_PLAYER_TILE = { c: 136, r: 68, angle: 0 };

const PLAYER_CAR_CONFIGS = [
  { c: 136, r: 68, angle: 0, color: 0xc8102e, type: "thar" },
  { c: 92, r: 68, angle: 0, color: 0x32e6ff, type: "harrier" },
  { c: 49, r: 39, angle: 0.4, color: 0xffb84d, type: "baleno" },
  { c: 70, r: 102, angle: -0.7, color: 0x5ce67e, type: "dzire" },
  { c: 158, r: 91, angle: 1.5, color: 0xf8fafc, type: "auto" }
];

const NPC_VEHICLE_CONFIGS = [
  { c: 100, r: 68, angle: 0, color: 0x181c24, type: "thar" },
  { c: 110, r: 68, angle: 0, color: 0x3b424c, type: "harrier" },
  { c: 120, r: 68, angle: 0.2, color: 0x7c8594, type: "baleno" }
];

const NPC_SPAWN_SEEDS = [
  [130, 66], [138, 66], [142, 66], [146, 66], [126, 70],
  [96, 66], [104, 66], [116, 66], [132, 70], [148, 70]
];

__exp.TILE_M = TILE_M;
__exp.FIXED_DT = FIXED_DT;
__exp.MAX_FRAME_DT = MAX_FRAME_DT;
__exp.MAX_SUBSTEPS = MAX_SUBSTEPS;
__exp.COLLISION_CELL_M = COLLISION_CELL_M;
__exp.PLAYER_RADIUS_M = PLAYER_RADIUS_M;
__exp.VEHICLE_RADIUS_M = VEHICLE_RADIUS_M;
__exp.NPC_RADIUS_M = NPC_RADIUS_M;
__exp.ENTER_VEHICLE_RADIUS_M = ENTER_VEHICLE_RADIUS_M;
__exp.EXIT_VEHICLE_OFFSET_M = EXIT_VEHICLE_OFFSET_M;
__exp.VEHICLE_ACCEL_MPS2 = VEHICLE_ACCEL_MPS2;
__exp.VEHICLE_MAX_SPEED_MPS = VEHICLE_MAX_SPEED_MPS;
__exp.VEHICLE_REVERSE_MAX_MPS = VEHICLE_REVERSE_MAX_MPS;
__exp.PLAYER_WALK_SPEED_MPS = PLAYER_WALK_SPEED_MPS;
__exp.PLAYER_SPRINT_SPEED_MPS = PLAYER_SPRINT_SPEED_MPS;
__exp.NPC_WALK_SPEED_MPS = NPC_WALK_SPEED_MPS;
__exp.CAM_MODES = CAM_MODES;
__exp.ATMOSPHERE_PRESETS = ATMOSPHERE_PRESETS;
__exp.QUALITY_LEVELS = QUALITY_LEVELS;
__exp.INITIAL_PLAYER_TILE = INITIAL_PLAYER_TILE;
__exp.PLAYER_CAR_CONFIGS = PLAYER_CAR_CONFIGS;
__exp.NPC_VEHICLE_CONFIGS = NPC_VEHICLE_CONFIGS;
__exp.NPC_SPAWN_SEEDS = NPC_SPAWN_SEEDS;
  },
  "./src/core/camera.js": function (__exp, __req) {
// Third-person spring-arm camera with:
// - Smooth walking <-> driving transition blending
// - Over-the-shoulder weapon aiming zoom & FOV transition
// - Building/terrain collision pullback (fast-in, gentle ease-out)
// - Subtle damped impulse dip/shake for landing, weapon recoil & damage reactions
const { CAM_MODES } = __req("./src/core/config.js");

function computeCameraPullback({ px, pz, desiredX, desiredZ, collision, minDist = 3.2 }) {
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

function createCameraController({ camera, state, world, collision, skyDome, eventBus = null }) {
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

__exp.computeCameraPullback = computeCameraPullback;
__exp.createCameraController = createCameraController;
  },
  "./src/core/eventBus.js": function (__exp, __req) {
// Decoupled publish/subscribe event bus for gameplay, UI, and world systems.
function createEventBus() {
  const listeners = new Map();

  function on(event, handler) {
    if (typeof handler !== "function") return () => {};
    let set = listeners.get(event);
    if (!set) {
      set = new Set();
      listeners.set(event, set);
    }
    set.add(handler);
    return () => off(event, handler);
  }

  function off(event, handler) {
    const set = listeners.get(event);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) listeners.delete(event);
  }

  function emit(event, payload) {
    const set = listeners.get(event);
    if (!set) return;
    for (const handler of [...set]) {
      handler(payload);
    }
  }

  function clear() {
    listeners.clear();
  }

  return { on, off, emit, clear };
}

__exp.createEventBus = createEventBus;
  },
  "./src/core/input.js": function (__exp, __req) {
// Unified keyboard, mouse, wheel, and pointer-lock input manager.
function createInputManager({ domElement, state, isGameplayActive, onAction, onPointerLockChange }) {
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

__exp.createInputManager = createInputManager;
  },
  "./src/core/saveManager.js": function (__exp, __req) {
// Versioned 3-Slot Save/Load Manager (localStorage + safe corruption fallback + JSON export).
const SAVE_SCHEMA_VERSION = 1;
const STORAGE_PREFIX = "gandhidham_metro_save_v1_slot_";

function defaultStorage() {
  if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  const mem = new Map();
  return {
    getItem: k => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: k => mem.delete(k)
  };
}

function createSaveManager({ state, combat, economy, missions, envCtrl, world, storage = null }) {
  const store = storage || defaultStorage();

  function key(slot) {
    return `${STORAGE_PREFIX}${slot}`;
  }

  function buildSnapshot() {
    return {
      schemaVersion: SAVE_SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      district: world ? world.getDistrictAt(state.player.x, state.player.z) : "Gandhidham",
      player: {
        x: Math.round(state.player.x * 10) / 10,
        z: Math.round(state.player.z * 10) / 10,
        angle: state.player.angle,
        health: Math.round(state.player.health),
        armor: Math.round(state.player.armor)
      },
      economy: economy ? economy.serialize() : { cash: state.player.cash },
      inventory: combat ? combat.inventory.serialize() : null,
      missions: missions ? missions.serialize() : { completedIds: [] },
      env: envCtrl ? { hour: envCtrl.getState().hour, weatherKey: envCtrl.getState().weatherKey } : null,
      quality: state.quality
    };
  }

  function save(slot = 1) {
    try {
      const snap = buildSnapshot();
      store.setItem(key(slot), JSON.stringify(snap));
      return { ok: true, msg: `Saved Slot ${slot} (${snap.district})`, data: snap };
    } catch (err) {
      return { ok: false, msg: `Save failed: ${err.message}` };
    }
  }

  function readSlotMeta(slot = 1) {
    try {
      const raw = store.getItem(key(slot));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.schemaVersion !== SAVE_SCHEMA_VERSION) return null;
      return {
        slot,
        savedAt: parsed.savedAt,
        district: parsed.district || "Gandhidham",
        cash: parsed.economy?.cash ?? 0,
        completed: parsed.missions?.completedIds?.length ?? 0
      };
    } catch (_) {
      return null;
    }
  }

  function load(slot = 1, { onLoaded } = {}) {
    try {
      const raw = store.getItem(key(slot));
      if (!raw) return { ok: false, msg: `Slot ${slot} is empty` };
      const data = JSON.parse(raw);
      if (!data || data.schemaVersion !== SAVE_SCHEMA_VERSION) {
        return { ok: false, msg: `Slot ${slot} save version mismatch` };
      }

      if (data.player) {
        state.player.inCar = false;
        state.player.x = Number(data.player.x) || state.player.x;
        state.player.z = Number(data.player.z) || state.player.z;
        state.player.y = world ? world.groundY(state.player.x, state.player.z) : 0.5;
        state.player.angle = Number(data.player.angle) || 0;
        state.cam.yaw = state.player.angle;
        state.player.health = Math.max(10, Math.min(state.player.maxHealth, Number(data.player.health) || 100));
        state.player.armor = Math.max(0, Math.min(100, Number(data.player.armor) || 0));
      }
      if (economy && data.economy) economy.hydrate(data.economy);
      if (combat && data.inventory) combat.inventory.hydrate(data.inventory);
      if (missions && data.missions) missions.hydrate(data.missions);
      if (envCtrl && data.env) {
        if (typeof data.env.hour === "number") envCtrl.setHour(data.env.hour);
        if (data.env.weatherKey) envCtrl.setWeather(data.env.weatherKey);
      }
      if (onLoaded) onLoaded(data);
      return { ok: true, msg: `Loaded Slot ${slot} (${data.district || "Gandhidham"})`, data };
    } catch (_) {
      return { ok: false, msg: `Slot ${slot} is corrupted` };
    }
  }

  function exportJson() {
    return JSON.stringify(buildSnapshot(), null, 2);
  }

  return { save, load, readSlotMeta, exportJson, buildSnapshot };
}

__exp.createSaveManager = createSaveManager;
__exp.SAVE_SCHEMA_VERSION = SAVE_SCHEMA_VERSION;
  },
  "./src/core/state.js": function (__exp, __req) {
// Canonical mutable game state shared across core modules (coordinates in meters).
const { CAM_MODES, INITIAL_PLAYER_TILE, TILE_M } = __req("./src/core/config.js");

function createGameState() {
  const startX = INITIAL_PLAYER_TILE.c * TILE_M;
  const startZ = INITIAL_PLAYER_TILE.r * TILE_M;

  return {
    isPaused: true,
    mapOpen: false,
    presetIdx: 0,
    quality: "med",
    bloomEnabled: true,
    mouseSensitivity: 1.0,
    timePaused: false,

    player: {
      x: startX,
      z: startZ,
      y: 0,
      angle: INITIAL_PLAYER_TILE.angle,
      inCar: true,
      walkPhase: 0,
      health: 100,
      maxHealth: 100,
      armor: 0,
      stamina: 100,
      maxStamina: 100,
      exhausted: false,
      cash: 25000,
      wantedLevel: 0
    },

    vehicles: [],
    npcs: [],
    activeCar: null,

    cam: {
      modeIdx: 0,
      yaw: INITIAL_PLAYER_TILE.angle,
      pitch: CAM_MODES[0].pitch,
      dist: CAM_MODES[0].dist,
      lastMouseX: null,
      lastMouseY: null,
      lastLookTime: 0,
      needsSnap: true
    }
  };
}

__exp.createGameState = createGameState;
  },
  "./src/entities/pedestrianAI.js": function (__exp, __req) {
// Pooled Multi-District Pedestrian AI (Gandhidham, Oslo Circle, Adipur, Anjar, GIDC, Shinay, Kandla Port).
// Features: varied speeds & appearances, idle/look-around pauses, NPC-to-NPC separation,
// reactions to ALL nearby vehicles (AI + player + police), signal-controlled crosswalk crossings,
// player-centered recycling, and distance-based AI update throttling.
const { NPC_RADIUS_M, TILE_M } = __req("./src/core/config.js");

const FLEE_SPEED_MPS = 7.4;
const FLEE_DURATION_S = 5.0;
const FULL_PED_DIST_SQ = 80 * 80;
const THROTTLED_PED_DIST_SQ = 180 * 180;
const RECYCLE_PED_DIST_SQ = 210 * 210;
const THROTTLED_STEP_S = 0.1; // ~10 Hz mid-range update
const SEPARATION_DIST = 2.15;
const SEPARATION_DIST_SQ = SEPARATION_DIST * SEPARATION_DIST;
const NPC_GREETINGS = [
  "Kem cho! Watch the signals near Oslo Circle — heavy traffic today.",
  "Looking for parts or a tune-up? Tagore Customs Garage is right on Tagore Road.",
  "Gandhi Market gets busy after dusk. Mind the auto-rickshaws!",
  "Head south-west past Adipur if you want a peaceful drive by Shinay Lake.",
  "Careful near Kandla Port and IXY runway — Gujarat Police patrol both tightly.",
  "Ammu-Nation east of Oslo Circle sells gear if you need backup.",
  "Hot Kutch wind today! Good weather to cruise Anjar's old ring road.",
  "Press M anytime to mark a route across East Kutch on your map."
];

const SEP_CELL_M = 8;
const GREET_DIST_SQ = 4.6 * 4.6;

function pickPointInZone(zone, seed) {
  const f1 = ((seed * 0.6180339887) % 1 + 1) % 1;
  const f2 = ((seed * 0.3819660113) % 1 + 1) % 1;
  if (zone.kind === "ring") {
    const a = f1 * Math.PI * 2;
    const rad = zone.r + (f2 - 0.5) * (zone.spread || 2);
    return [zone.cx + Math.cos(a) * rad, zone.cz + Math.sin(a) * rad];
  }
  return [
    zone.cx + (f1 - 0.5) * 2 * (zone.rx || 16),
    zone.cz + (f2 - 0.5) * 2 * (zone.rz || 16)
  ];
}

function createPedestrianAI({ scene, state, roadGraph, collision, charFactory, eventBus, trafficLights = null }) {
  const sepBuckets = new Map(); // Reusable cell -> ped index list map (zero per-frame alloc churn)
  let simTime = 0;
  let lastFastPanicMs = 0;
  let stats = { total: 0, active: 0, full: 0, throttled: 0, sleeping: 0, fleeing: 0, waitingCross: 0 };

  function triggerPanic(ox, oz, radius = 26) {
    const rSq = radius * radius;
    for (const ped of state.npcs) {
      if (ped.downed) continue;
      const dx = ped.x - ox;
      const dz = ped.z - oz;
      const dSq = dx * dx + dz * dz;
      if (dSq < rSq && dSq > 0.0001) {
        ped.fleeTimer = FLEE_DURATION_S;
        ped.fleeAngle = Math.atan2(dz, dx);
        ped.idleTimer = 0;
        ped.crossing = null;
        ped.waitingCross = false;
      }
    }
  }

  if (eventBus) {
    eventBus.on("vehicle:hijacked", ({ vehicle }) => triggerPanic(vehicle.x, vehicle.z, 30));
    eventBus.on("crime:gunshot", ({ x, z }) => triggerPanic(x, z, 55));
    eventBus.on("traffic:horn", ({ x, z }) => triggerPanic(x, z, 11));
    eventBus.on("player:fastTravel", ({ x, z }) => {
      const limit = state.activePedLimit || state.npcs.length;
      for (let i = 0; i < state.npcs.length && i < limit; i++) {
        const ped = state.npcs[i];
        if ((ped.x - x) ** 2 + (ped.z - z) ** 2 > RECYCLE_PED_DIST_SQ) {
          tryRecyclePed(ped, i, x, z);
        }
      }
    });
  }

  function buildWeightedZones() {
    const zones = roadGraph.pedZones || [];
    const list = [];
    for (const z of zones) {
      const w = Math.max(1, z.weight || 1);
      for (let i = 0; i < w; i++) list.push(z);
    }
    return list;
  }

  function assignZoneSpot(ped, zone, seed) {
    const [rx, rz] = pickPointInZone(zone, seed);
    const [sx, sz] = collision.findSafeLandNear(rx, rz, NPC_RADIUS_M, 6);
    ped.x = sx;
    ped.z = sz;
    ped.sidewalk = null;
    ped.zone = zone;
    ped.crossing = null;
    ped.waitingCross = false;
    ped.idleTimer = 0;
    ped.wanderTimer = 3.5 + ((seed * 13) % 6);
    ped.angle = ((seed * 1.37) % (Math.PI * 2));
  }

  function populate(count = 38) {
    const sidewalks = roadGraph.sidewalkPaths || [];
    const weightedZones = buildWeightedZones();
    state.npcs = [];

    // Reserve roughly 55% for Tagore Road sidewalks (lively central artery) and 45% across all districts
    const sidewalkTarget = sidewalks.length > 0 ? Math.floor(count * 0.56) : 0;

    for (let i = 0; i < count; i++) {
      let x = 136 * TILE_M;
      let z = 68 * TILE_M - 14.2;
      let sidewalk = null;
      let zone = null;
      const dir = i % 2 === 0 ? 1 : -1;

      if (i < sidewalkTarget && sidewalks.length > 0) {
        sidewalk = sidewalks[i % sidewalks.length];
        const t = ((i * 0.37 + 0.11) % 1);
        x = sidewalk.minX + (sidewalk.maxX - sidewalk.minX) * t;
        z = sidewalk.z + ((i % 3) - 1) * 0.85;
      } else if (weightedZones.length > 0) {
        zone = weightedZones[(i - sidewalkTarget) % weightedZones.length];
        const [rx, rz] = pickPointInZone(zone, i + 17);
        [x, z] = collision.findSafeLandNear(rx, rz, NPC_RADIUS_M, 6);
      } else {
        const spots = [[92, 66], [108, 66], [49, 40], [72, 100]];
        const [sc, sr] = spots[i % spots.length];
        [x, z] = collision.findSafeLandNear(sc * TILE_M, sr * TILE_M, NPC_RADIUS_M);
      }

      const rig = charFactory.buildPedestrian(i);
      scene.add(rig.group);
      // Varied natural walk speeds (1.45–2.95 m/s)
      const walkSpeed = 1.45 + ((i * 29) % 16) * 0.1;
      state.npcs.push({
        x,
        z,
        angle: dir > 0 ? 0 : Math.PI,
        dir,
        sidewalk,
        zone,
        rig,
        walking: true,
        walkSpeed,
        walkPhase: i * 0.8,
        idleTimer: 0,
        pauseCooldown: 4.5 + ((i * 19) % 9),
        wanderTimer: 3.5 + ((i * 11) % 6),
        crossCooldown: 6 + ((i * 7) % 10),
        crossing: null, // { intersectionId, targetZ, sideSign }
        waitingCross: false,
        waveTimer: 0,
        headLookYaw: 0,
        fleeTimer: 0,
        fleeAngle: 0,
        vehicle: null,
        accumDt: (i % 5) * 0.02,
        tier: "full",
        sepVx: 0,
        sepVz: 0
      });
    }

    // Link at most one driver pedestrian to each non-AI parked NPC vehicle
    const parkedNpcVehs = state.vehicles.filter(v => v.isNpcVehicle && !v.aiManaged);
    parkedNpcVehs.forEach((v, idx) => {
      const ped = state.npcs[idx];
      if (!ped) return;
      ped.vehicle = v;
      ped.sidewalk = null;
      ped.zone = null;
      ped.x = v.x + Math.cos(v.angle + Math.PI / 2) * v.spec.exitOffset;
      ped.z = v.z + Math.sin(v.angle + Math.PI / 2) * v.spec.exitOffset;
      v.driver = { pedestrianIndex: idx, exited: false };
    });

    stats.total = state.npcs.length;
    return state.npcs;
  }

  function setActiveLimit(maxPeds) {
    state.activePedLimit = maxPeds;
    for (let i = 0; i < state.npcs.length; i++) {
      state.npcs[i].rig.group.visible = i < maxPeds;
    }
  }

  function buildSeparationGrid(limit, px, pz) {
    for (const list of sepBuckets.values()) list.length = 0;
    for (let i = 0; i < state.npcs.length; i++) {
      const ped = state.npcs[i];
      if (i >= limit || ped.downed) continue;
      if ((ped.x - px) ** 2 + (ped.z - pz) ** 2 > FULL_PED_DIST_SQ) continue;
      const cx = Math.floor(ped.x / SEP_CELL_M);
      const cz = Math.floor(ped.z / SEP_CELL_M);
      const key = (cx + 1000) * 4096 + (cz + 1000);
      let bucket = sepBuckets.get(key);
      if (!bucket) { bucket = []; sepBuckets.set(key, bucket); }
      bucket.push(i);
    }
  }

  function computeSeparation(pedIdx) {
    const ped = state.npcs[pedIdx];
    let pushX = 0;
    let pushZ = 0;
    const cx = Math.floor(ped.x / SEP_CELL_M);
    const cz = Math.floor(ped.z / SEP_CELL_M);

    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const key = (cx + ox + 1000) * 4096 + (cz + oz + 1000);
        const bucket = sepBuckets.get(key);
        if (!bucket || bucket.length === 0) continue;
        for (let b = 0; b < bucket.length; b++) {
          const otherIdx = bucket[b];
          if (otherIdx === pedIdx) continue;
          const other = state.npcs[otherIdx];
          const dx = ped.x - other.x;
          const dz = ped.z - other.z;
          const dSq = dx * dx + dz * dz;
          if (dSq >= SEPARATION_DIST_SQ) continue;
          if (dSq < 0.0001) {
            // Deterministic micro-nudge to break exact overlap
            const ang = (pedIdx * 1.7) % (Math.PI * 2);
            pushX += Math.cos(ang) * 1.4;
            pushZ += Math.sin(ang) * 1.4;
          } else {
            const d = Math.sqrt(dSq);
            const strength = (SEPARATION_DIST - d) / SEPARATION_DIST;
            pushX += (dx / d) * strength * 2.4;
            pushZ += (dz / d) * strength * 2.4;
          }
        }
      }
    }
    ped.sepVx = pushX;
    ped.sepVz = pushZ;
  }

  function reactToNearbyVehicles(ped) {
    if (ped.fleeTimer > 0) return;
    for (const v of state.vehicles) {
      if (v.model && v.model.group && v.model.group.visible === false) continue;
      const spd = Math.abs(v.speed);
      if (spd < 4.2) continue;

      const dx = ped.x - v.x;
      const dz = ped.z - v.z;
      const alertR = spd > 12 ? 9.5 : 7.5;
      const dSq = dx * dx + dz * dz;
      if (dSq > alertR * alertR || dSq < 0.0001) continue;

      const fx = Math.cos(v.angle);
      const fz = Math.sin(v.angle);
      const along = dx * fx + dz * fz;
      const side = -dx * fz + dz * fx;
      // Only react if vehicle is approaching toward the pedestrian (not driving away)
      if (along < -1.5 || along > alertR) continue;
      if (Math.abs(side) > v.spec.radius + 3.6) continue;

      if (spd > 12.5) {
        ped.fleeTimer = FLEE_DURATION_S;
        ped.fleeAngle = Math.atan2(dz, dx);
        ped.idleTimer = 0;
        ped.crossing = null;
        ped.waitingCross = false;
      } else {
        // Polite step sideways out of the vehicle's path + glance toward it
        const evadeSign = side >= 0 ? 1 : -1;
        ped.sepVx += -fz * evadeSign * 4.2;
        ped.sepVz += fx * evadeSign * 4.2;
        ped.headLookYaw = Math.max(-0.7, Math.min(0.7, evadeSign * 0.55));
      }
      return;
    }
  }

  function findCrosswalkNear(ped) {
    const xwalks = roadGraph.crosswalks;
    if (!xwalks || !ped.sidewalk) return null;
    for (const xw of xwalks) {
      if (Math.abs(ped.x - xw.x) < xw.halfWidth) {
        const isNorth = Math.abs(ped.z - xw.northZ) < 2.6;
        const isSouth = Math.abs(ped.z - xw.southZ) < 2.6;
        if (isNorth || isSouth) return { xw, fromNorth: isNorth };
      }
    }
    return null;
  }

  function tryRecyclePed(ped, idx, px, pz) {
    // Don't recycle parked-car drivers or downed peds
    if (ped.vehicle || ped.downed) return false;
    const zones = roadGraph.pedZones || [];
    const sidewalks = roadGraph.sidewalkPaths || [];
    let bestZone = null;
    let bestDistSq = Infinity;
    for (const z of zones) {
      const dSq = (z.cx - px) ** 2 + (z.cz - pz) ** 2;
      if (dSq < 40 * 40 || dSq > 160 * 160) continue;
      if (dSq < bestDistSq) { bestDistSq = dSq; bestZone = z; }
    }
    if (bestZone) {
      assignZoneSpot(ped, bestZone, idx + Math.floor(simTime * 3));
      return true;
    }
    // Check Tagore sidewalks if near Tagore Road
    for (const sw of sidewalks) {
      const clampX = Math.max(sw.minX, Math.min(sw.maxX, px + ((idx % 2 === 0 ? 1 : -1) * 75)));
      const dSq = (clampX - px) ** 2 + (sw.z - pz) ** 2;
      if (dSq >= 55 * 55 && dSq <= 145 * 145) {
        ped.sidewalk = sw;
        ped.zone = null;
        ped.x = clampX;
        ped.z = sw.z + ((idx % 3) - 1) * 0.85;
        ped.crossing = null;
        ped.waitingCross = false;
        ped.idleTimer = 0;
        return true;
      }
    }
    return false;
  }

  function stepPed(ped, pedIdx, dt, isFull) {
    ped.sepVx = 0;
    ped.sepVz = 0;
    ped.headLookYaw = 0;
    ped.crossCooldown = Math.max(0, ped.crossCooldown - dt);

    if (isFull) {
      computeSeparation(pedIdx);
      reactToNearbyVehicles(ped);
    }

    if (ped.fleeTimer > 0) {
      ped.fleeTimer = Math.max(0, ped.fleeTimer - dt);
      ped.angle = ped.fleeAngle;
      const vx = Math.cos(ped.angle) * FLEE_SPEED_MPS + ped.sepVx * 0.6;
      const vz = Math.sin(ped.angle) * FLEE_SPEED_MPS + ped.sepVz * 0.6;
      const slid = collision.resolveSlide(ped.x, ped.z, ped.x + vx * dt, ped.z + vz * dt, NPC_RADIUS_M);
      if (slid.collided) ped.fleeAngle += Math.PI * 0.55;
      ped.x = slid.x;
      ped.z = slid.z;
      ped.walking = true;
      ped.walkPhase += dt * 13;
      return;
    }

    // Active crosswalk crossing across Tagore Road
    if (ped.crossing) {
      const targetZ = ped.crossing.targetZ;
      const dz = targetZ - ped.z;
      const stepSpd = ped.walkSpeed * 1.15;
      ped.angle = dz >= 0 ? Math.PI / 2 : -Math.PI / 2;
      if (Math.abs(dz) <= stepSpd * dt + 0.35) {
        ped.z = targetZ;
        // Bind to destination sidewalk matching crossing side
        const destSw = (roadGraph.sidewalkPaths || []).find(sw =>
          ped.x >= sw.minX - 2 && ped.x <= sw.maxX + 2 && Math.abs(sw.z - targetZ) < 2.2
        );
        if (destSw) ped.sidewalk = destSw;
        ped.angle = ped.dir > 0 ? 0 : Math.PI;
        ped.crossing = null;
        ped.crossCooldown = 14 + (pedIdx % 7);
      } else {
        ped.z += Math.sign(dz) * stepSpd * dt;
      }
      ped.walking = true;
      ped.walkPhase += dt * (3.0 * stepSpd);
      return;
    }

    // Waiting politely at crosswalk curb for pedestrian green light
    if (ped.waitingCross) {
      if (trafficLights && trafficLights.canPedCross(ped.waitingCross.intersectionId, "NS")) {
        const targetZ = ped.waitingCross.fromNorth ? ped.waitingCross.southZ : ped.waitingCross.northZ;
        ped.crossing = { intersectionId: ped.waitingCross.intersectionId, targetZ };
        ped.waitingCross = false;
        ped.walking = true;
        return;
      }
      ped.walking = false;
      ped.angle = ped.waitingCross.fromNorth ? Math.PI / 2 : -Math.PI / 2;
      ped.headLookYaw = Math.sin(simTime * 1.4 + pedIdx) * 0.45; // Looks left/right for traffic
      ped.waitingCross.timer -= dt;
      if (ped.waitingCross.timer <= 0) {
        ped.waitingCross = false;
        ped.crossCooldown = 10;
        ped.angle = ped.dir > 0 ? 0 : Math.PI;
      }
      ped.walkPhase += dt * 2.0;
      return;
    }

    // Natural brief idle / window-shopping / chatting / greeting pause
    if (ped.waveTimer > 0) ped.waveTimer = Math.max(0, ped.waveTimer - dt);
    if (ped.idleTimer > 0) {
      ped.idleTimer = Math.max(0, ped.idleTimer - dt);
      ped.walking = false;
      if (isFull) ped.headLookYaw = Math.sin(simTime * 1.1 + pedIdx * 0.9) * 0.42;
      // Still gently yield space if another ped bumps into us
      if (Math.abs(ped.sepVx) > 0.1 || Math.abs(ped.sepVz) > 0.1) {
        const slid = collision.resolveSlide(ped.x, ped.z, ped.x + ped.sepVx * dt * 0.5, ped.z + ped.sepVz * dt * 0.5, NPC_RADIUS_M);
        ped.x = slid.x;
        ped.z = slid.z;
      }
      ped.walkPhase += dt * 1.6;
      return;
    }

    // Trigger occasional crosswalk check on Tagore sidewalks
    if (isFull && ped.sidewalk && ped.crossCooldown <= 0 && trafficLights) {
      const cw = findCrosswalkNear(ped);
      if (cw && (pedIdx % 3 === 0)) {
        if (trafficLights.canPedCross(cw.xw.intersectionId, "NS")) {
          ped.crossing = {
            intersectionId: cw.xw.intersectionId,
            targetZ: cw.fromNorth ? cw.xw.southZ : cw.xw.northZ
          };
          return;
        } else {
          ped.waitingCross = {
            intersectionId: cw.xw.intersectionId,
            fromNorth: cw.fromNorth,
            northZ: cw.xw.northZ,
            southZ: cw.xw.southZ,
            timer: 7.5
          };
          ped.walking = false;
          return;
        }
      }
    }

    // Trigger occasional idle/chat pause
    if (isFull) {
      ped.pauseCooldown -= dt;
      if (ped.pauseCooldown <= 0 && !ped.vehicle) {
        ped.idleTimer = 1.6 + ((pedIdx * 17) % 4) * 0.7;
        ped.pauseCooldown = 8.5 + ((pedIdx * 11) % 9);
        ped.walking = false;
        return;
      }
    }

    // Normal walking with sidewalk clamping, zone wandering, and NPC-to-NPC separation steering
    ped.walking = true;
    const baseVx = Math.cos(ped.angle) * ped.walkSpeed;
    const baseVz = Math.sin(ped.angle) * ped.walkSpeed;
    const nx = ped.x + (baseVx + ped.sepVx) * dt;
    const nz = ped.z + (baseVz + ped.sepVz) * dt;

    if (ped.sidewalk) {
      if (nx < ped.sidewalk.minX) { ped.dir = 1; ped.angle = 0; }
      else if (nx > ped.sidewalk.maxX) { ped.dir = -1; ped.angle = Math.PI; }
      // Gently keep sidewalk pedestrians near their brick footpath band while allowing side-steps
      const clampedZ = Math.max(ped.sidewalk.z - 1.9, Math.min(ped.sidewalk.z + 1.9, nz));
      const slid = collision.resolveSlide(ped.x, ped.z, nx, clampedZ, NPC_RADIUS_M);
      if (slid.collided) {
        ped.dir *= -1;
        ped.angle = ped.dir > 0 ? 0 : Math.PI;
      } else {
        ped.x = slid.x;
        ped.z = slid.z;
      }
    } else {
      ped.wanderTimer -= dt;
      if (ped.wanderTimer <= 0) {
        ped.wanderTimer = 3.5 + ((pedIdx * 13) % 5);
        // If drifting far from home zone, steer gently back toward zone center
        if (ped.zone) {
          const zdx = ped.zone.cx - ped.x;
          const zdz = ped.zone.cz - ped.z;
          const maxR = ped.zone.kind === "ring" ? (ped.zone.r + 24) : Math.max(ped.zone.rx || 16, ped.zone.rz || 16) + 12;
          if (zdx * zdx + zdz * zdz > maxR * maxR) {
            ped.angle = Math.atan2(zdz, zdx);
          } else {
            ped.angle += (((pedIdx * 7 + Math.floor(simTime)) % 5) - 2) * 0.45;
          }
        } else {
          ped.angle += (((pedIdx * 7 + Math.floor(simTime)) % 5) - 2) * 0.4;
        }
      }
      const slid = collision.resolveSlide(ped.x, ped.z, nx, nz, NPC_RADIUS_M);
      if (slid.collided) {
        ped.angle += Math.PI * 0.65;
      } else {
        ped.x = slid.x;
        ped.z = slid.z;
      }
    }

    // Natural stride cadence proportional to actual walking speed
    ped.walkPhase += dt * (2.95 * ped.walkSpeed);
  }

  function step(dt) {
    simTime += dt;
    const limit = state.activePedLimit || state.npcs.length;
    const px = state.player.x;
    const pz = state.player.z;

    // Throttled panic pulse when player drives very fast
    const nowMs = simTime * 1000;
    if (state.player.inCar && state.activeCar && Math.abs(state.activeCar.speed) > 14 && nowMs - lastFastPanicMs > 180) {
      lastFastPanicMs = nowMs;
      triggerPanic(state.activeCar.x, state.activeCar.z, 9.5);
    }

    buildSeparationGrid(limit, px, pz);

    let full = 0;
    let throttled = 0;
    let sleeping = 0;
    let fleeing = 0;
    let waitingCross = 0;

    for (let i = 0; i < state.npcs.length; i++) {
      const ped = state.npcs[i];
      if (i >= limit || ped.downed) continue;

      const dSq = (ped.x - px) ** 2 + (ped.z - pz) ** 2;
      if (dSq <= FULL_PED_DIST_SQ) {
        ped.tier = "full";
        full++;
        stepPed(ped, i, dt, true);
      } else if (dSq <= THROTTLED_PED_DIST_SQ) {
        ped.tier = "throttled";
        throttled++;
        ped.accumDt += dt;
        if (ped.accumDt >= THROTTLED_STEP_S) {
          stepPed(ped, i, ped.accumDt, false);
          ped.accumDt = 0;
        }
      } else {
        ped.tier = "sleeping";
        sleeping++;
        if (dSq > RECYCLE_PED_DIST_SQ && Math.random() < dt * 0.25) {
          tryRecyclePed(ped, i, px, pz);
        }
      }

      if (ped.fleeTimer > 0) fleeing++;
      if (ped.waitingCross) waitingCross++;
    }

    stats = {
      total: state.npcs.length,
      active: Math.min(state.npcs.length, limit),
      full,
      throttled,
      sleeping,
      fleeing,
      waitingCross
    };
  }

  function syncMeshes(world) {
    const limit = state.activePedLimit || state.npcs.length;
    const px = state.player.x;
    const pz = state.player.z;
    for (let i = 0; i < state.npcs.length; i++) {
      const ped = state.npcs[i];
      if (i >= limit) continue;
      if (ped.downed) {
        ped.rig.group.position.set(ped.x, world.groundY(ped.x, ped.z) + 0.16, ped.z);
        continue;
      }
      // Hide very distant sleeping peds cleanly (zero wasted shadow/draw calls far beyond view)
      const dSq = (ped.x - px) ** 2 + (ped.z - pz) ** 2;
      const inRange = dSq <= RECYCLE_PED_DIST_SQ;
      ped.rig.group.visible = inRange;
      if (!inRange) continue;

      ped.rig.group.position.set(ped.x, world.groundY(ped.x, ped.z), ped.z);
      ped.rig.group.rotation.y = -ped.angle;
      const locState = ped.fleeTimer > 0 ? "sprint" : ped.walking ? "walk" : "idle";
      charFactory.animateRig(ped.rig, {
        locState,
        phase: ped.walkPhase,
        speedRatio: ped.fleeTimer > 0 ? 1 : Math.min(0.85, ped.walkSpeed / 3.2),
        headLookYaw: ped.headLookYaw,
        wave: ped.waveTimer > 0,
        dt: 1 / 30
      });
    }
  }

  function dispose() {
    for (const ped of state.npcs) {
      if (ped.rig && ped.rig.group && ped.rig.group.parent) {
        ped.rig.group.parent.remove(ped.rig.group);
      }
    }
    state.npcs.length = 0;
    sepBuckets.clear();
  }

  function findInteractableNpc(px, pz) {
    const limit = state.activePedLimit || state.npcs.length;
    let best = null;
    let bestIdx = -1;
    let bestDSq = GREET_DIST_SQ;
    for (let i = 0; i < state.npcs.length && i < limit; i++) {
      const ped = state.npcs[i];
      if (ped.downed || ped.fleeTimer > 0 || ped.crossing) continue;
      if (ped.rig && ped.rig.group && !ped.rig.group.visible) continue;
      const dSq = (ped.x - px) ** 2 + (ped.z - pz) ** 2;
      if (dSq < bestDSq) {
        bestDSq = dSq;
        best = ped;
        bestIdx = i;
      }
    }
    return best ? { ped: best, index: bestIdx } : null;
  }

  function greetNpc(target, px, pz) {
    if (!target || !target.ped) return null;
    const { ped, index } = target;
    ped.idleTimer = 3.2;
    ped.waveTimer = 2.6;
    ped.walking = false;
    ped.waitingCross = false;
    ped.angle = Math.atan2(pz - ped.z, px - ped.x);
    return NPC_GREETINGS[Math.abs(index) % NPC_GREETINGS.length];
  }

  return {
    populate,
    setActiveLimit,
    triggerPanic,
    findInteractableNpc,
    greetNpc,
    step,
    syncMeshes,
    dispose,
    getStats: () => ({ ...stats })
  };
}

__exp.createPedestrianAI = createPedestrianAI;
  },
  "./src/entities/player.js": function (__exp, __req) {
// Third-person player controller:
// - Smooth walk / run / sprint with momentum accel/decel & banking turns
// - Real Stamina system with exhaustion hysteresis
// - Crisp jumping with coyote time, jump buffering & landing recovery
// - Aim-mode strafing alignment, damage flinch, vehicle enter/exit transition & swimming
const {
  PLAYER_RADIUS_M,
  PLAYER_SPRINT_SPEED_MPS,
  PLAYER_WALK_SPEED_MPS
} = __req("./src/core/config.js");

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

function createPlayerController({ state, world, collision, eventBus }) {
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

__exp.createPlayerController = createPlayerController;
  },
  "./src/entities/policeAI.js": function (__exp, __req) {
// 1–5 Star Police & Wanted-Level AI System (Gujarat Police khaki officers + flashing patrol jeeps).
// Includes LOS escape cooldown, restricted Kandla Port / IXY Runway triggers, gunfire combat, and Busted respawn.
const { NPC_RADIUS_M, TILE_M } = __req("./src/core/config.js");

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

function checkRestrictedZone(x, z) {
  for (const rz of RESTRICTED_ZONES) {
    if (x >= rz.minX && x <= rz.maxX && z >= rz.minZ && z <= rz.maxZ) return rz;
  }
  return null;
}

function createPoliceAI({ scene, state, world, collision, vehicleSys, charFactory, combat, eventBus, onBusted }) {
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

__exp.checkRestrictedZone = checkRestrictedZone;
__exp.createPoliceAI = createPoliceAI;
  },
  "./src/entities/trafficAI.js": function (__exp, __req) {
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

function createTrafficAI({ roadGraph, vehicleSys, state, collision, eventBus, trafficLights = null }) {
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

__exp.createTrafficAI = createTrafficAI;
  },
  "./src/assets/vehicleSpecs.js": function (__exp, __req) {
// Per-class Indian vehicle specifications (1 unit = 1 meter, m/s, m/s^2, kg).
const VEHICLE_SPECS = {
  thar: {
    label: "Mahindra Thar",
    category: "suv",
    mass: 1750,
    accel: 30,
    brake: 38,
    maxSpeed: 46, // ~165 km/h
    reverseMax: -16,
    grip: 7.2,
    driftGrip: 2.0,
    turnRate: 2.4,
    wheelRadius: 0.48,
    frontWheelCount: 2,
    radius: 2.4,
    exitOffset: 3.1,
    rollFactor: 0.14,
    pitchFactor: 0.08,
    leanIn: false,
    maxHealth: 150
  },
  harrier: {
    label: "Tata Harrier",
    category: "suv",
    mass: 1700,
    accel: 33,
    brake: 42,
    maxSpeed: 50, // ~180 km/h
    reverseMax: -18,
    grip: 8.4,
    driftGrip: 2.2,
    turnRate: 2.3,
    wheelRadius: 0.46,
    frontWheelCount: 2,
    radius: 2.45,
    exitOffset: 3.1,
    rollFactor: 0.11,
    pitchFactor: 0.07,
    leanIn: false,
    maxHealth: 140
  },
  baleno: {
    label: "Maruti Baleno",
    category: "hatchback",
    mass: 950,
    accel: 31,
    brake: 40,
    maxSpeed: 47, // ~169 km/h
    reverseMax: -17,
    grip: 9.0,
    driftGrip: 2.1,
    turnRate: 2.75,
    wheelRadius: 0.4,
    frontWheelCount: 2,
    radius: 2.15,
    exitOffset: 2.8,
    rollFactor: 0.09,
    pitchFactor: 0.06,
    leanIn: false,
    maxHealth: 100
  },
  dzire: {
    label: "Maruti Dzire",
    category: "sedan",
    mass: 1020,
    accel: 29,
    brake: 38,
    maxSpeed: 46, // ~165 km/h
    reverseMax: -16,
    grip: 8.6,
    driftGrip: 2.1,
    turnRate: 2.6,
    wheelRadius: 0.4,
    frontWheelCount: 2,
    radius: 2.2,
    exitOffset: 2.85,
    rollFactor: 0.09,
    pitchFactor: 0.06,
    leanIn: false,
    maxHealth: 100
  },
  auto: {
    label: "Bajaj Auto-Rickshaw",
    category: "three_wheeler",
    mass: 420,
    accel: 22,
    brake: 28,
    maxSpeed: 28, // ~100 km/h arcade-tuned
    reverseMax: -10,
    grip: 6.5,
    driftGrip: 1.9,
    turnRate: 3.4,
    wheelRadius: 0.32,
    frontWheelCount: 1,
    radius: 1.65,
    exitOffset: 2.35,
    rollFactor: 0.24,
    pitchFactor: 0.1,
    leanIn: false,
    maxHealth: 70
  },
  bullet: {
    label: "Royal Enfield Bullet",
    category: "bike",
    mass: 210,
    accel: 38,
    brake: 42,
    maxSpeed: 44, // ~158 km/h
    reverseMax: -7,
    grip: 9.8,
    driftGrip: 2.8,
    turnRate: 3.2,
    wheelRadius: 0.34,
    frontWheelCount: 1,
    radius: 1.15,
    exitOffset: 1.95,
    rollFactor: 0.46,
    pitchFactor: 0.09,
    leanIn: true,
    maxHealth: 65
  },
  pulsar: {
    label: "Bajaj Pulsar",
    category: "bike",
    mass: 165,
    accel: 42,
    brake: 44,
    maxSpeed: 48, // ~173 km/h
    reverseMax: -7,
    grip: 10.2,
    driftGrip: 2.9,
    turnRate: 3.4,
    wheelRadius: 0.34,
    frontWheelCount: 1,
    radius: 1.1,
    exitOffset: 1.9,
    rollFactor: 0.52,
    pitchFactor: 0.1,
    leanIn: true,
    maxHealth: 60
  },
  activa: {
    label: "Honda Activa",
    category: "scooter",
    mass: 115,
    accel: 26,
    brake: 32,
    maxSpeed: 30, // ~108 km/h
    reverseMax: -6,
    grip: 9.2,
    driftGrip: 2.8,
    turnRate: 3.5,
    wheelRadius: 0.28,
    frontWheelCount: 1,
    radius: 1.0,
    exitOffset: 1.8,
    rollFactor: 0.38,
    pitchFactor: 0.08,
    leanIn: true,
    maxHealth: 55
  },
  "mahindra-jeep": {
    label: "Mahindra Open Jeep",
    category: "suv",
    mass: 1550,
    accel: 27,
    brake: 32,
    maxSpeed: 41,
    reverseMax: -14,
    grip: 6.8,
    driftGrip: 1.8,
    turnRate: 2.5,
    wheelRadius: 0.44,
    frontWheelCount: 2,
    radius: 2.25,
    exitOffset: 2.9,
    rollFactor: 0.18,
    pitchFactor: 0.09,
    leanIn: false,
    maxHealth: 135
  },
  ace: {
    label: "Tata Ace",
    category: "truck",
    mass: 1400,
    accel: 20,
    brake: 28,
    maxSpeed: 31,
    reverseMax: -11,
    grip: 6.4,
    driftGrip: 1.9,
    turnRate: 2.15,
    wheelRadius: 0.38,
    frontWheelCount: 2,
    radius: 2.4,
    exitOffset: 3.0,
    rollFactor: 0.18,
    pitchFactor: 0.09,
    leanIn: false,
    maxHealth: 140
  },
  "tata-407": {
    label: "Tata 407 Truck",
    category: "truck",
    mass: 2800,
    accel: 16,
    brake: 24,
    maxSpeed: 29,
    reverseMax: -10,
    grip: 5.8,
    driftGrip: 1.7,
    turnRate: 1.85,
    wheelRadius: 0.46,
    frontWheelCount: 2,
    radius: 2.9,
    exitOffset: 3.3,
    rollFactor: 0.16,
    pitchFactor: 0.08,
    leanIn: false,
    maxHealth: 200
  },
  eicher: {
    label: "Eicher Box Truck",
    category: "truck",
    mass: 4200,
    accel: 14,
    brake: 22,
    maxSpeed: 28,
    reverseMax: -9,
    grip: 5.5,
    driftGrip: 1.6,
    turnRate: 1.65,
    wheelRadius: 0.48,
    frontWheelCount: 2,
    radius: 3.2,
    exitOffset: 3.5,
    rollFactor: 0.15,
    pitchFactor: 0.07,
    leanIn: false,
    maxHealth: 240
  }
};

function getVehicleSpec(type) {
  return VEHICLE_SPECS[type] || VEHICLE_SPECS.thar;
}

__exp.getVehicleSpec = getVehicleSpec;
__exp.VEHICLE_SPECS = VEHICLE_SPECS;
  },
  "./src/entities/vehiclePhysics.js": function (__exp, __req) {
// Arcade-sim vehicle physics:
// - 2D forward/lateral velocity decomposition (slip-angle drifting!)
// - Per-class handling, speed-sensitive steering & front-wheel yaw
// - Suspension pitch (accel/brake) & body roll (or bike lean-in!)
// - Terrain-normal slope alignment for flyover ramps & hills
// - Vehicle-vs-vehicle impulse collision & health/damage
const { getVehicleSpec } = __req("./src/assets/vehicleSpecs.js");

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function stepVehiclePhysics(v, dt, input, { collision, eventBus }) {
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

function dampParkedVehicle(v, dt, collision) {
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

function resolveVehicleCollisions(vehicles, eventBus = null) {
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

function computeSlopeAngles(v, collision) {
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

__exp.stepVehiclePhysics = stepVehiclePhysics;
__exp.dampParkedVehicle = dampParkedVehicle;
__exp.resolveVehicleCollisions = resolveVehicleCollisions;
__exp.computeSlopeAngles = computeSlopeAngles;
  },
  "./src/entities/vehicleSystem.js": function (__exp, __req) {
// Unified Vehicle Fleet System (eliminates the legacy cars vs npcVehicles split).
// Manages spawning, enter/exit door safety checks, hijacking, and mesh syncing.
const { getVehicleSpec } = __req("./src/assets/vehicleSpecs.js");
const { ENTER_VEHICLE_RADIUS_M, NPC_RADIUS_M, PLAYER_RADIUS_M, TILE_M } = __req("./src/core/config.js");
const { computeSlopeAngles, dampParkedVehicle, resolveVehicleCollisions, stepVehiclePhysics } = __req("./src/entities/vehiclePhysics.js");

// True Indian left-hand driving lane offset on Tagore Road (+X eastbound => -Z north side is LEFT!)
const LANE_OFFSET_M = -5.8;

const DEFAULT_FLEET = [
  // Player starter & parked Gandhidham fleet (diverse authentic Indian vehicles!)
  { c: 136, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0xc8102e, type: "thar", ownership: "player" },
  { c: 92, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0x32e6ff, type: "harrier", ownership: "parked" },
  { c: 49, r: 39, zOff: 0, angle: 0.4, color: 0xffb84d, type: "baleno", ownership: "parked" },
  { c: 70, r: 102, zOff: 0, angle: -0.7, color: 0x5ce67e, type: "dzire", ownership: "parked" },
  { c: 158, r: 91, zOff: 0, angle: 1.5, color: 0x14532d, type: "auto", ownership: "parked" },
  { c: 133, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0x111827, type: "bullet", ownership: "parked" },
  { c: 152, r: 68, zOff: -LANE_OFFSET_M, angle: Math.PI, color: 0x1d4ed8, type: "pulsar", ownership: "parked" },
  { c: 129, r: 68, zOff: -LANE_OFFSET_M, angle: Math.PI, color: 0xf1f5f9, type: "activa", ownership: "parked" },
  { c: 165, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0xeab308, type: "ace", ownership: "parked" },
  { c: 168, r: 92, zOff: 0, angle: 0.2, color: 0x1d4ed8, type: "tata-407", ownership: "parked" },
  // NPC-owned vehicles (hijackable with driver handoff!)
  { c: 100, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0x181c24, type: "mahindra-jeep", ownership: "npc" },
  { c: 110, r: 68, zOff: LANE_OFFSET_M, angle: 0, color: 0x3b424c, type: "harrier", ownership: "npc" },
  { c: 120, r: 68, zOff: LANE_OFFSET_M, angle: 0.05, color: 0x7c8594, type: "baleno", ownership: "npc" }
];

function createVehicleSystem({ scene, state, world, collision, models, eventBus }) {
  let nextId = 1;

  function spawnVehicle({ x, z, angle = 0, color = null, type = "thar", ownership = "parked", plateIdx = null }) {
    const spec = getVehicleSpec(type);
    const pIdx = plateIdx !== null ? plateIdx : nextId;
    const model = models.buildCar3D(color, type, pIdx);
    // Ensure wheel rotation order supports simultaneous steering (Y) and rolling spin (Z)
    for (const w of model.wheels) w.rotation.order = "YXZ";
    scene.add(model.group);

    const gy = collision.getSurfaceHeightAt(x, z, world.groundY(x, z));
    const v = {
      id: `veh_${nextId++}`,
      type,
      spec,
      ownership,
      isNpcVehicle: ownership === "npc",
      x,
      y: gy,
      z,
      vx: 0,
      vz: 0,
      angle,
      speed: 0,
      lateralSpeed: 0,
      steerAngle: 0,
      wheelSpin: 0,
      pitch: 0,
      roll: 0,
      drifting: false,
      braking: false,
      health: spec.maxHealth,
      maxHealth: spec.maxHealth,
      driver: null,
      model
    };
    state.vehicles.push(v);
    return v;
  }

  function populateDefaultFleet() {
    state.vehicles = [];
    DEFAULT_FLEET.forEach((cfg, idx) => {
      spawnVehicle({
        x: cfg.c * TILE_M,
        z: cfg.r * TILE_M + (cfg.zOff || 0),
        angle: cfg.angle,
        color: cfg.color,
        type: cfg.type,
        ownership: cfg.ownership,
        plateIdx: idx
      });
    });
    return state.vehicles;
  }

  function findClearSpot(x, z, ignoreVehicle) {
    const isClear = (cx, cz) => {
      const r = ignoreVehicle ? ignoreVehicle.spec.radius : 2.5;
      if (collision.isBlocked(cx, cz, r)) return false;
      for (const v of state.vehicles) {
        if (v === ignoreVehicle) continue;
        if (Math.hypot(v.x - cx, v.z - cz) < r + v.spec.radius + 2.5) return false;
      }
      return true;
    };
    if (isClear(x, z)) return [x, z];
    for (let ring = 1; ring <= 6; ring++) {
      const dist = ring * 7.5;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tx = x + Math.cos(a) * dist;
        const tz = z + Math.sin(a) * dist;
        if (isClear(tx, tz)) return [tx, tz];
      }
    }
    return collision.findSafeLandNear(x, z, ignoreVehicle ? ignoreVehicle.spec.radius : 2.5);
  }

  function findNearestEnterable(px, pz) {
    let best = null;
    let bestDist = Infinity;
    for (const v of state.vehicles) {
      if (v.model && v.model.group && v.model.group.visible === false) continue;
      const d = Math.hypot(v.x - px, v.z - pz);
      if (d < ENTER_VEHICLE_RADIUS_M && d < bestDist) {
        bestDist = d;
        best = v;
      }
    }
    return best;
  }

  function toggleEnterExit(playerCtrl) {
    if (state.player.inCar && state.activeCar) {
      const car = state.activeCar;
      const off = car.spec.exitOffset;
      const exitAngles = [car.angle + Math.PI / 2, car.angle - Math.PI / 2, car.angle + Math.PI, car.angle];
      let ex = car.x;
      let ez = car.z;
      for (const a of exitAngles) {
        const tx = car.x + Math.cos(a) * off;
        const tz = car.z + Math.sin(a) * off;
        if (!collision.isBlocked(tx, tz, PLAYER_RADIUS_M)) {
          ex = tx;
          ez = tz;
          break;
        }
      }
      state.player.inCar = false;
      state.player.x = ex;
      state.player.z = ez;
      state.player.y = collision.getSurfaceHeightAt(ex, ez, state.player.y);
      playerCtrl.resetVelocity();
      eventBus.emit("vehicle:exited", { vehicle: car });
      return true;
    }

    const target = findNearestEnterable(state.player.x, state.player.z);
    if (!target) return false;

    if (target.isNpcVehicle && target.driver && !target.driver.exited) {
      target.driver.exited = true;
      const ped = state.npcs[target.driver.pedestrianIndex];
      if (ped) {
        ped.walking = true;
        ped.angle = target.angle + Math.PI;
        const px = target.x + Math.cos(ped.angle) * (target.spec.exitOffset + 0.8);
        const pz = target.z + Math.sin(ped.angle) * (target.spec.exitOffset + 0.8);
        if (!collision.isBlocked(px, pz, NPC_RADIUS_M)) {
          ped.x = px;
          ped.z = pz;
        }
      }
      target.ownership = "player";
      target.isNpcVehicle = false;
      eventBus.emit("vehicle:hijacked", { vehicle: target });
    }

    state.activeCar = target;
    state.player.inCar = true;
    state.player.x = target.x;
    state.player.z = target.z;
    state.player.y = target.y;
    playerCtrl.setInVehicle();
    eventBus.emit("vehicle:entered", { vehicle: target });
    return true;
  }

  function stepAll(dt, activeInput) {
    for (const v of state.vehicles) {
      if (state.player.inCar && v === state.activeCar && activeInput) {
        stepVehiclePhysics(v, dt, activeInput, { collision, eventBus });
      } else {
        dampParkedVehicle(v, dt, collision);
      }
      v.y = collision.getSurfaceHeightAt(v.x, v.z, v.y);
    }
    resolveVehicleCollisions(state.vehicles, eventBus);
  }

  function syncMeshes() {
    for (const v of state.vehicles) {
      const { slopePitch, slopeRoll } = computeSlopeAngles(v, collision);
      v.model.group.position.set(v.x, v.y, v.z);
      v.model.group.rotation.y = -v.angle;
      if (v.model.bodyGroup) {
        v.model.bodyGroup.rotation.z = slopePitch + v.pitch;
        v.model.bodyGroup.rotation.x = slopeRoll + v.roll;
      }
      const frontCount = v.spec.frontWheelCount;
      for (let i = 0; i < v.model.wheels.length; i++) {
        const w = v.model.wheels[i];
        w.rotation.y = i < frontCount ? v.steerAngle : 0;
        w.rotation.z = v.wheelSpin;
      }
    }
  }

  return {
    spawnVehicle,
    populateDefaultFleet,
    findClearSpot,
    findNearestEnterable,
    toggleEnterExit,
    stepAll,
    syncMeshes
  };
}

__exp.createVehicleSystem = createVehicleSystem;
  },
  "./src/gameplay/weapons.js": function (__exp, __req) {
// Data-driven weapon catalog & player inventory (ready for M9 Ammu-Nation purchases).
const WEAPON_CATALOG = {
  unarmed: {
    id: "unarmed",
    name: "Fists",
    kind: "melee",
    damage: 18,
    range: 3.2,
    fireRate: 2.2,
    magSize: 0,
    reloadTime: 0,
    pellets: 1,
    spread: 0,
    price: 0,
    color: 0xf8fafc
  },
  pistol: {
    id: "pistol",
    name: "9mm Pistol",
    kind: "gun",
    damage: 28,
    range: 65,
    fireRate: 4.5,
    magSize: 12,
    reloadTime: 1.1,
    pellets: 1,
    spread: 0.015,
    price: 1500,
    color: 0x334155
  },
  smg: {
    id: "smg",
    name: "Micro SMG",
    kind: "gun",
    damage: 17,
    range: 55,
    fireRate: 11,
    magSize: 30,
    reloadTime: 1.45,
    pellets: 1,
    spread: 0.045,
    price: 4500,
    color: 0x1e293b
  },
  shotgun: {
    id: "shotgun",
    name: "Pump Shotgun",
    kind: "gun",
    damage: 16,
    range: 28,
    fireRate: 1.25,
    magSize: 8,
    reloadTime: 1.85,
    pellets: 6,
    spread: 0.09,
    price: 6500,
    color: 0x475569
  },
  rifle: {
    id: "rifle",
    name: "AK Carbine",
    kind: "gun",
    damage: 34,
    range: 95,
    fireRate: 7.2,
    magSize: 30,
    reloadTime: 1.75,
    pellets: 1,
    spread: 0.024,
    price: 12000,
    color: 0x78350f
  }
};

const WEAPON_ORDER = ["unarmed", "pistol", "smg", "shotgun", "rifle"];

function createWeaponInventory() {
  const owned = new Set(["unarmed", "pistol"]);
  const mag = { unarmed: 0, pistol: 12, smg: 0, shotgun: 0, rifle: 0 };
  const reserve = { unarmed: 0, pistol: 60, smg: 0, shotgun: 0, rifle: 0 };
  let activeId = "pistol";

  function grantWeapon(id, bonusAmmo = 0) {
    const spec = WEAPON_CATALOG[id];
    if (!spec) return false;
    const isNew = !owned.has(id);
    owned.add(id);
    if (spec.kind === "gun") {
      if (isNew) mag[id] = spec.magSize;
      reserve[id] = Math.min(999, (reserve[id] || 0) + (bonusAmmo || spec.magSize * 3));
    }
    return true;
  }

  function addAmmo(id, amount) {
    const spec = WEAPON_CATALOG[id];
    if (!spec || spec.kind !== "gun" || !owned.has(id)) return false;
    reserve[id] = Math.min(999, (reserve[id] || 0) + amount);
    return true;
  }

  function equip(id) {
    if (!owned.has(id)) return false;
    activeId = id;
    return true;
  }

  function cycleNext() {
    const list = WEAPON_ORDER.filter(id => owned.has(id));
    if (list.length <= 1) return activeId;
    const idx = list.indexOf(activeId);
    activeId = list[(idx + 1) % list.length];
    return activeId;
  }

  function getActive() {
    const spec = WEAPON_CATALOG[activeId] || WEAPON_CATALOG.unarmed;
    return {
      spec,
      id: spec.id,
      mag: mag[spec.id] || 0,
      reserve: reserve[spec.id] || 0
    };
  }

  function consumeRound() {
    const spec = WEAPON_CATALOG[activeId];
    if (!spec || spec.kind !== "gun") return true;
    if ((mag[activeId] || 0) <= 0) return false;
    mag[activeId] -= 1;
    return true;
  }

  function finishReload() {
    const spec = WEAPON_CATALOG[activeId];
    if (!spec || spec.kind !== "gun") return false;
    const needed = spec.magSize - (mag[activeId] || 0);
    if (needed <= 0 || (reserve[activeId] || 0) <= 0) return false;
    const taken = Math.min(needed, reserve[activeId]);
    mag[activeId] += taken;
    reserve[activeId] -= taken;
    return true;
  }

  function serialize() {
    return { owned: [...owned], mag: { ...mag }, reserve: { ...reserve }, activeId };
  }

  function hydrate(data) {
    if (!data) return;
    if (Array.isArray(data.owned)) {
      owned.clear();
      owned.add("unarmed");
      for (const id of data.owned) if (WEAPON_CATALOG[id]) owned.add(id);
    }
    if (data.mag) Object.assign(mag, data.mag);
    if (data.reserve) Object.assign(reserve, data.reserve);
    if (data.activeId && owned.has(data.activeId)) activeId = data.activeId;
  }

  return { grantWeapon, addAmmo, equip, cycleNext, getActive, consumeRound, finishReload, isOwned: id => owned.has(id), serialize, hydrate };
}

__exp.createWeaponInventory = createWeaponInventory;
__exp.WEAPON_CATALOG = WEAPON_CATALOG;
__exp.WEAPON_ORDER = WEAPON_ORDER;
  },
  "./src/gameplay/combat.js": function (__exp, __req) {
// Third-person combat, hitscan raycasting, pooled tracers/explosions, NPC knockdown & hospital respawn.
const { TILE_M } = __req("./src/core/config.js");
const { createWeaponInventory } = __req("./src/gameplay/weapons.js");

const HOSPITALS = [
  { id: "sterling_hospital", name: "Sterling Hospital (Gandhidham)", x: 162 * TILE_M, z: 54 * TILE_M, angle: Math.PI },
  { id: "rambagh_hospital", name: "Rambagh Hospital (Adipur)", x: 97 * TILE_M, z: 78 * TILE_M, angle: 0 }
];

function nearestHospital(x, z) {
  let best = HOSPITALS[0];
  let bestD = Infinity;
  for (const h of HOSPITALS) {
    const d = Math.hypot(h.x - x, h.z - z);
    if (d < bestD) { bestD = d; best = h; }
  }
  return best;
}

function createCombatSystem({ scene, state, world, collision, eventBus, onRespawn }) {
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

__exp.nearestHospital = nearestHospital;
__exp.createCombatSystem = createCombatSystem;
  },
  "./src/gameplay/economy.js": function (__exp, __req) {
// INR (₹) Economy, Ammu-Nation Shop, Mod Garage & Safehouse Ownership Logic.
const { WEAPON_CATALOG } = __req("./src/gameplay/weapons.js");

const PAINT_COLORS = [
  { name: "Vice Pink", hex: 0xff4fd8 },
  { name: "Cyan Pulse", hex: 0x32e6ff },
  { name: "Kutch Gold", hex: 0xffb84d },
  { name: "Stealth Black", hex: 0x181c24 },
  { name: "Arctic White", hex: 0xf1f5f9 },
  { name: "Crimson Red", hex: 0xdc2626 },
  { name: "Emerald", hex: 0x10b981 },
  { name: "Royal Blue", hex: 0x2563eb }
];

const GARAGE_PRICES = {
  repair: 500,
  respray: 750,
  clearWanted: 1200,
  engineTune: 2000
};

const ARMOR_PRICE = 1200;
const AMMO_PRICE = 400;

function formatINR(amount) {
  return `₹${Math.max(0, Math.round(amount)).toLocaleString("en-IN")}`;
}

function applyVehiclePaint(vehicle, hexColor) {
  if (!vehicle || !vehicle.model || !vehicle.model.bodyGroup) return false;
  let updated = false;
  vehicle.model.bodyGroup.traverse(obj => {
    if (!obj.isMesh || !obj.material) return;
    // Clone shared physical paint material once per vehicle so we don't repaint every other car of that class
    if (obj.material.isMeshPhysicalMaterial && obj.material.transparent !== true) {
      if (!obj.userData._uniquePaint) {
        obj.material = obj.material.clone();
        obj.userData._uniquePaint = true;
      }
      obj.material.color.setHex(hexColor);
      updated = true;
    }
  });
  return updated;
}

function createEconomySystem({ state, combat, policeAI, eventBus }) {
  const ownedSafehouses = new Set(["sh_gandhidham"]);
  const tunedVehicles = new Set();

  if (state.player.cash === undefined || state.player.cash === 0) {
    state.player.cash = 25000;
  }

  function addCash(amount, reason = "") {
    const val = Math.max(0, Math.round(amount));
    state.player.cash += val;
    if (eventBus) eventBus.emit("economy:cashChanged", { cash: state.player.cash, delta: val, reason });
    return state.player.cash;
  }

  function spendCash(amount, reason = "") {
    const cost = Math.max(0, Math.round(amount));
    if (state.player.cash < cost) return false;
    state.player.cash -= cost;
    if (eventBus) eventBus.emit("economy:cashChanged", { cash: state.player.cash, delta: -cost, reason });
    return true;
  }

  function buyWeapon(weaponId) {
    const spec = WEAPON_CATALOG[weaponId];
    if (!spec || spec.kind !== "gun") return { ok: false, msg: "Invalid weapon" };
    if (combat.inventory.isOwned(weaponId)) {
      if (!spendCash(AMMO_PRICE, `ammo_${weaponId}`)) return { ok: false, msg: "Insufficient cash" };
      combat.inventory.addAmmo(weaponId, spec.magSize * 2);
      combat.inventory.equip(weaponId);
      return { ok: true, msg: `Bought ${spec.magSize * 2} rounds for ${spec.name}` };
    }
    if (!spendCash(spec.price, `weapon_${weaponId}`)) return { ok: false, msg: "Insufficient cash" };
    combat.inventory.grantWeapon(weaponId, spec.magSize * 3);
    combat.inventory.equip(weaponId);
    return { ok: true, msg: `Purchased ${spec.name}` };
  }

  function buyArmor() {
    if (state.player.armor >= 100) return { ok: false, msg: "Armor already full" };
    if (!spendCash(ARMOR_PRICE, "armor")) return { ok: false, msg: "Insufficient cash" };
    state.player.armor = 100;
    return { ok: true, msg: "Body Armor equipped (100%)" };
  }

  function repairVehicle(vehicle = state.activeCar) {
    if (!vehicle) return { ok: false, msg: "No active vehicle" };
    if (vehicle.health >= vehicle.maxHealth) return { ok: false, msg: "Vehicle already pristine" };
    if (!spendCash(GARAGE_PRICES.repair, "repair")) return { ok: false, msg: "Insufficient cash" };
    vehicle.health = vehicle.maxHealth;
    return { ok: true, msg: `${vehicle.spec.label} repaired!` };
  }

  function resprayVehicle(hexColor, colorName = "Custom", vehicle = state.activeCar) {
    if (!vehicle) return { ok: false, msg: "No active vehicle" };
    if (!spendCash(GARAGE_PRICES.respray, "respray")) return { ok: false, msg: "Insufficient cash" };
    applyVehiclePaint(vehicle, hexColor);
    vehicle.paintHex = hexColor;
    return { ok: true, msg: `Resprayed ${colorName}` };
  }

  function clearWantedAtGarage() {
    if ((state.player.wantedLevel || 0) <= 0) return { ok: false, msg: "No active wanted level" };
    if (!spendCash(GARAGE_PRICES.clearWanted, "clearWanted")) return { ok: false, msg: "Insufficient cash" };
    if (policeAI) policeAI.clearWanted();
    return { ok: true, msg: "Plates swapped — Wanted cleared!" };
  }

  function tuneEngine(vehicle = state.activeCar) {
    if (!vehicle) return { ok: false, msg: "No active vehicle" };
    if (tunedVehicles.has(vehicle.id)) return { ok: false, msg: "Engine already tuned" };
    if (!spendCash(GARAGE_PRICES.engineTune, "engineTune")) return { ok: false, msg: "Insufficient cash" };
    tunedVehicles.add(vehicle.id);
    vehicle.spec = {
      ...vehicle.spec,
      accel: vehicle.spec.accel * 1.18,
      maxSpeed: vehicle.spec.maxSpeed * 1.14
    };
    vehicle.tuned = true;
    return { ok: true, msg: `${vehicle.spec.label} Stage-1 Tune installed!` };
  }

  function buySafehouse(poiId, price = 10000) {
    if (ownedSafehouses.has(poiId)) return { ok: true, msg: "Already owned" };
    if (!spendCash(price, `safehouse_${poiId}`)) return { ok: false, msg: "Insufficient cash" };
    ownedSafehouses.add(poiId);
    return { ok: true, msg: "Safehouse purchased!" };
  }

  function serialize() {
    return {
      cash: state.player.cash,
      ownedSafehouses: [...ownedSafehouses],
      tunedVehicles: [...tunedVehicles]
    };
  }

  function hydrate(data) {
    if (!data) return;
    if (typeof data.cash === "number") state.player.cash = Math.max(0, Math.round(data.cash));
    if (Array.isArray(data.ownedSafehouses)) {
      ownedSafehouses.clear();
      ownedSafehouses.add("sh_gandhidham");
      for (const id of data.ownedSafehouses) ownedSafehouses.add(id);
    }
    if (Array.isArray(data.tunedVehicles)) {
      tunedVehicles.clear();
      for (const id of data.tunedVehicles) tunedVehicles.add(id);
    }
  }

  return {
    addCash,
    spendCash,
    buyWeapon,
    buyArmor,
    repairVehicle,
    resprayVehicle,
    clearWantedAtGarage,
    tuneEngine,
    buySafehouse,
    isSafehouseOwned: id => ownedSafehouses.has(id),
    serialize,
    hydrate
  };
}

__exp.formatINR = formatINR;
__exp.applyVehiclePaint = applyVehiclePaint;
__exp.createEconomySystem = createEconomySystem;
__exp.PAINT_COLORS = PAINT_COLORS;
__exp.GARAGE_PRICES = GARAGE_PRICES;
__exp.ARMOR_PRICE = ARMOR_PRICE;
__exp.AMMO_PRICE = AMMO_PRICE;
  },
  "./src/gameplay/interiors.js": function (__exp, __req) {
// Enterable isolated hero interior rooms (tucked cleanly at y = 320m above exterior world fog).
function createInteriorManager({ scene, state, eventBus }) {
  const INTERIOR_Y = 320;
  const ROOM_ORIGIN = { x: 1800, y: INTERIOR_Y, z: 1200 };
  let activeInterior = null; // { id, name, returnX, returnY, returnZ, returnAngle }
  let roomGroup = null;

  function buildSafehouseRoom() {
    if (typeof THREE === "undefined" || !scene || roomGroup) return;
    roomGroup = new THREE.Group();
    roomGroup.position.set(ROOM_ORIGIN.x, ROOM_ORIGIN.y, ROOM_ORIGIN.z);
    roomGroup.visible = false;

    const floorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1e8dc, roughness: 0.8 });
    const rugMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.9 });
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.72 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x32e6ff, emissive: 0x32e6ff, emissiveIntensity: 0.6 });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 14), floorMat);
    floor.position.set(0, -0.2, 0);
    roomGroup.add(floor);

    const ceil = new THREE.Mesh(new THREE.BoxGeometry(16, 0.3, 14), wallMat);
    ceil.position.set(0, 5.2, 0);
    roomGroup.add(ceil);

    // Walls
    const walls = [
      [16, 5.2, 0.4, 0, 2.6, -7],
      [16, 5.2, 0.4, 0, 2.6, 7],
      [0.4, 5.2, 14, -8, 2.6, 0],
      [0.4, 5.2, 14, 8, 2.6, 0]
    ];
    for (const [w, h, d, x, y, z] of walls) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, y, z);
      roomGroup.add(m);
    }

    // Lounge rug, sofa, coffee table, bed
    const rug = new THREE.Mesh(new THREE.BoxGeometry(6, 0.08, 4.5), rugMat);
    rug.position.set(-2, 0.04, 0);
    roomGroup.add(rug);
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.0, 1.6), sofaMat);
    sofa.position.set(-2, 0.5, -2.5);
    roomGroup.add(sofa);
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.2), woodMat);
    table.position.set(-2, 0.28, -0.5);
    roomGroup.add(table);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 4.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }));
    bed.position.set(4.5, 0.35, -3.5);
    roomGroup.add(bed);

    // Glowing exit doorway marker
    const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.8, 0.2), doorMat);
    exitDoor.position.set(0, 1.4, 6.7);
    roomGroup.add(exitDoor);

    const interiorLight = new THREE.PointLight(0xfff1d6, 1.8, 24);
    interiorLight.position.set(0, 4.4, 0);
    roomGroup.add(interiorLight);

    scene.add(roomGroup);
  }

  function enterSafehouse(poi) {
    if (activeInterior) return false;
    buildSafehouseRoom();
    activeInterior = {
      id: poi.id,
      name: poi.name,
      returnX: state.player.x,
      returnY: state.player.y,
      returnZ: state.player.z,
      returnAngle: state.player.angle
    };
    state.player.inCar = false;
    state.player.x = ROOM_ORIGIN.x;
    state.player.y = ROOM_ORIGIN.y;
    state.player.z = ROOM_ORIGIN.z + 4.2;
    state.player.angle = -Math.PI / 2;
    state.cam.yaw = -Math.PI / 2;
    if (roomGroup) roomGroup.visible = true;
    if (eventBus) eventBus.emit("interior:entered", { poi });
    return true;
  }

  function exitInterior() {
    if (!activeInterior) return false;
    const ret = activeInterior;
    activeInterior = null;
    if (roomGroup) roomGroup.visible = false;
    state.player.x = ret.returnX;
    state.player.y = ret.returnY;
    state.player.z = ret.returnZ;
    state.player.angle = ret.returnAngle;
    state.cam.yaw = ret.returnAngle;
    if (eventBus) eventBus.emit("interior:exited", { id: ret.id });
    return true;
  }

  function isNearExit() {
    if (!activeInterior) return false;
    return Math.hypot(state.player.x - ROOM_ORIGIN.x, state.player.z - (ROOM_ORIGIN.z + 6.4)) < 2.8;
  }

  function clampInside() {
    if (!activeInterior) return;
    state.player.x = Math.max(ROOM_ORIGIN.x - 7.1, Math.min(ROOM_ORIGIN.x + 7.1, state.player.x));
    state.player.z = Math.max(ROOM_ORIGIN.z - 6.1, Math.min(ROOM_ORIGIN.z + 6.2, state.player.z));
    state.player.y = INTERIOR_Y;
  }

  return {
    enterSafehouse,
    exitInterior,
    clampInside,
    isInside: () => Boolean(activeInterior),
    isNearExit,
    getActive: () => activeInterior
  };
}

__exp.createInteriorManager = createInteriorManager;
  },
  "./src/data/missionDefs.js": function (__exp, __req) {
// Playable Gandhidham Metro Storyline & Activity Mission Definitions (unified meter coords).
const { TILE_M } = __req("./src/core/config.js");

function pt(c, r, label, radius = 14) {
  return { x: c * TILE_M, z: r * TILE_M, c, r, label, radius };
}

const MISSION_DEFS = [
  {
    id: "m_welcome_oslo",
    title: "Welcome to Oslo Circle",
    category: "story",
    reward: 5000,
    timeLimit: 0,
    desc: "Get oriented in Gandhidham: cruise Oslo Circle, visit your safehouse, and stop by Ammu-Nation.",
    steps: [
      { ...pt(144, 68, "Drive around Oslo Circle", 28), hint: "Follow Tagore Road east" },
      { ...pt(138, 62, "Check in at Oslo Safehouse", 16), hint: "Green H beacon north of Tagore Rd" },
      { ...pt(154, 66, "Visit Ammu-Nation (Gandhidham)", 16), hint: "Red W beacon east of Oslo Circle" }
    ]
  },
  {
    id: "m_tagore_sprint",
    title: "Tagore Midnight Sprint",
    category: "race",
    reward: 12000,
    timeLimit: 95,
    setHour: 21.5,
    desc: "High-speed street sprint from Adipur straight down Tagore Road to Oslo Circle!",
    steps: [
      { ...pt(104, 68, "Checkpoint 1: Adipur Start Gate", 18), hint: "Launch east along Tagore Road" },
      { ...pt(115, 68, "Checkpoint 2: Gandhi Samadhi", 18), hint: "Stay on the golden arterial" },
      { ...pt(134, 68, "Checkpoint 3: Main Market Arch", 18), hint: "Push past the clock arch" },
      { ...pt(147, 68, "Finish: East of Oslo Circle", 18), hint: "Cross the finish line!" }
    ]
  },
  {
    id: "m_shinay_circuit",
    title: "Shinay Dam Dirt Circuit",
    category: "race",
    reward: 15000,
    timeLimit: 110,
    desc: "4×4 lakeside time trial around restored Shinay Lake & Dam.",
    steps: [
      { ...pt(73, 94, "Checkpoint 1: Shinay Lake Cabin", 18), hint: "Start along the east shore" },
      { ...pt(73, 104, "Checkpoint 2: Shinay Village", 18), hint: "Head south along the lake road" },
      { ...pt(64, 110, "Checkpoint 3: Coastal Pier Turn", 20), hint: "Swing south of the lake" },
      { ...pt(73, 98, "Finish: Shinay Dam Pump House", 18), hint: "Return to the dam!" }
    ]
  },
  {
    id: "m_gidc_freight",
    title: "GIDC Freight Drop",
    category: "job",
    reward: 18000,
    timeLimit: 140,
    desc: "Run urgent industrial cargo from Anjar GIDC down to Kandla Port gate.",
    steps: [
      { ...pt(78, 27, "Pickup: GIDC Industrial Estate", 20), hint: "Collect manifest between factories" },
      { ...pt(138, 46, "Checkpoint: Gandhidham Railway Stn", 20), hint: "Transit north Gandhidham" },
      { ...pt(158, 91, "Dropoff: Kandla Port Gate", 20), hint: "Deliver cargo to DPA apron" }
    ]
  },
  {
    id: "m_ixy_raid",
    title: "IXY Airfield Raid",
    category: "heist",
    reward: 25000,
    timeLimit: 160,
    desc: "Breach Kandla Airport (IXY) runway, seize the flight manifest, and escape to Gandhi Samadhi.",
    steps: [
      { ...pt(132, 37, "Reach IXY Airport Terminal", 20), hint: "Restricted 2-star airfield zone" },
      { ...pt(145, 31, "Grab Manifest at Parked Aircraft", 20), hint: "Cross the runway apron fast!" },
      { ...pt(108, 68, "Escape to Gandhi Samadhi", 20), hint: "Lose the police & reach Adipur" }
    ]
  },
  {
    id: "m_kandla_heist",
    title: "Kandla Container Heist",
    category: "heist",
    reward: 50000,
    timeLimit: 190,
    desc: "Breach high-security Deendayal Port docks, secure smuggled cargo, and deliver to Anjar safehouse!",
    steps: [
      { ...pt(164, 92, "Infiltrate Kandla Cargo Berth 1", 22), hint: "Expect heavy 3-star port security" },
      { ...pt(178, 68, "Break out via NH-41 Flyover", 22), hint: "Speed north out of the docks" },
      { ...pt(42, 42, "Deliver Loot to Anjar Safehouse", 22), hint: "Final drop in Old Anjar" }
    ]
  }
];

__exp.MISSION_DEFS = MISSION_DEFS;
  },
  "./src/gameplay/missions.js": function (__exp, __req) {
// Data-driven Mission State Machine with 3D objective light-pillar beacon, timer, rewards & autosave hook.
const { MISSION_DEFS } = __req("./src/data/missionDefs.js");
const { formatINR } = __req("./src/gameplay/economy.js");

function createMissionManager({ scene, state, world, economy, envCtrl, minimap, eventBus, onAutosave }) {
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

__exp.createMissionManager = createMissionManager;
  },
  "./src/ui/hud.js": function (__exp, __req) {
// Dirty-checked HUD, landmark toast, and error/context-lost banner controller.
function createHudController() {
  const hudDistrictEl = document.getElementById("hudDistrict");
  const hudStatsEl = document.getElementById("hudStats");
  const hudModeEl = document.getElementById("hudMode");
  const toastTitleEl = document.getElementById("toastTitle");
  const toastDescEl = document.getElementById("toastDesc");
  const hpFillEl = document.getElementById("hpFill");
  const armorFillEl = document.getElementById("armorFill");
  const staminaFillEl = document.getElementById("staminaFill");
  const damageVignetteEl = document.getElementById("damageVignette");
  const hudWeaponEl = document.getElementById("hudWeapon");
  const hudCashEl = document.getElementById("hudCash");
  const hudWantedEl = document.getElementById("hudWanted");
  const missionBannerEl = document.getElementById("missionBanner");
  const missionTitleEl = document.getElementById("missionTitle");
  const missionDetailEl = document.getElementById("missionDetail");
  const reticleEl = document.getElementById("aimReticle");
  const wastedOverlayEl = document.getElementById("wastedOverlay");
  const statusTitleEl = document.getElementById("statusTitle");
  const statusSubEl = document.getElementById("statusSub");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const fullmapOverlay = document.getElementById("fullmapOverlay");

  const cache = {
    dist: "",
    stats: "",
    mode: "",
    weapon: "",
    cash: -1,
    wanted: -1,
    hp: -1,
    armor: -1,
    stamina: -1,
    exhausted: false,
    missionKey: "",
    landmarkId: "",
    lastLandmarkScan: 0
  };

  function setTextIfChanged(el, key, value) {
    if (el && cache[key] !== value) {
      el.textContent = value;
      cache[key] = value;
    }
  }

  function update({ state, world, presetName, nowMs, combatInfo = null, aiming = false, policeInfo = null, missionInfo = null }) {
    const distName = world.getDistrictAt(state.player.x, state.player.z);
    setTextIfChanged(hudDistrictEl, "dist", distName);

    const kmh = state.player.inCar && state.activeCar
      ? Math.round(Math.abs(state.activeCar.speed) * 3.6)
      : 0;
    const driftTag = state.player.inCar && state.activeCar && state.activeCar.drifting ? "  •  DRIFT" : "";
    setTextIfChanged(hudStatsEl, "stats", `SPEED: ${kmh} km/h${driftTag}  |  ${presetName}`);

    const vehLabel = state.player.inCar && state.activeCar && state.activeCar.spec
      ? `${state.activeCar.spec.label} (${Math.round((state.activeCar.health / state.activeCar.maxHealth) * 100)}%)`
      : null;
    const modeStr = state.player.inCar
      ? `${vehLabel || "IN VEHICLE"} — F Exit | Space Drift`
      : "ON FOOT — F near vehicle | Shift Sprint | Space Jump";
    setTextIfChanged(hudModeEl, "mode", modeStr);

    const stamVal = Math.round(state.player.stamina !== undefined ? state.player.stamina : 100);
    if (staminaFillEl) {
      if (cache.stamina !== stamVal) {
        cache.stamina = stamVal;
        const maxS = state.player.maxStamina || 100;
        staminaFillEl.style.width = `${Math.max(0, Math.min(100, (stamVal / maxS) * 100))}%`;
      }
      const ex = Boolean(state.player.exhausted);
      if (cache.exhausted !== ex) {
        cache.exhausted = ex;
        staminaFillEl.classList.toggle("exhausted", ex);
      }
    }

    if (combatInfo) {
      if (hpFillEl && cache.hp !== combatInfo.health) {
        cache.hp = combatInfo.health;
        hpFillEl.style.width = `${Math.max(0, Math.min(100, (combatInfo.health / combatInfo.maxHealth) * 100))}%`;
      }
      if (armorFillEl && cache.armor !== combatInfo.armor) {
        cache.armor = combatInfo.armor;
        armorFillEl.style.width = `${Math.max(0, Math.min(100, combatInfo.armor))}%`;
      }
      const wLabel = combatInfo.kind === "gun"
        ? `${combatInfo.weaponName.toUpperCase()} • ${combatInfo.reloading ? "RELOADING..." : `${combatInfo.mag} / ${combatInfo.reserve}`}`
        : combatInfo.weaponName.toUpperCase();
      setTextIfChanged(hudWeaponEl, "weapon", wLabel);
    }

    const cashVal = Math.max(0, Math.round(state.player.cash || 0));
    if (hudCashEl && cache.cash !== cashVal) {
      cache.cash = cashVal;
      hudCashEl.textContent = `₹${cashVal.toLocaleString("en-IN")}`;
    }

    const stars = state.player.wantedLevel || 0;
    if (hudWantedEl) {
      hudWantedEl.classList.toggle("cooling", Boolean(policeInfo && policeInfo.cooling));
      if (cache.wanted !== stars) {
        cache.wanted = stars;
        hudWantedEl.classList.toggle("active", stars > 0);
        hudWantedEl.textContent = stars > 0 ? "★".repeat(stars) + "☆".repeat(Math.max(0, 5 - stars)) : "";
      }
    }

    if (reticleEl) {
      const showReticle = !state.isPaused && !state.mapOpen && !state.player.inCar && (aiming || (combatInfo && combatInfo.kind === "gun"));
      reticleEl.classList.toggle("visible", Boolean(showReticle));
    }

    if (missionBannerEl) {
      const vis = Boolean(missionInfo && missionInfo.visible && !state.isPaused && !state.mapOpen);
      missionBannerEl.classList.toggle("visible", vis);
      if (vis) {
        const key = `${missionInfo.title}|${missionInfo.detail}`;
        if (cache.missionKey !== key) {
          cache.missionKey = key;
          if (missionTitleEl) missionTitleEl.textContent = missionInfo.title;
          if (missionDetailEl) missionDetailEl.textContent = missionInfo.detail;
        }
      }
    }

    if (nowMs - cache.lastLandmarkScan > 250) {
      cache.lastLandmarkScan = nowMs;
      const nearest = world.findNearestBuilding(state.player.x, state.player.z);
      if (nearest && cache.landmarkId !== nearest.id) {
        cache.landmarkId = nearest.id;
        if (toastTitleEl) toastTitleEl.textContent = nearest.name;
        if (toastDescEl) toastDescEl.textContent = `${nearest.district} — ${nearest.info}`;
      }
    }
  }

  function syncOverlays({ isPaused, mapOpen, pointerLocked }) {
    if (pauseOverlay) pauseOverlay.classList.toggle("open", isPaused);
    if (fullmapOverlay) fullmapOverlay.classList.toggle("open", mapOpen);
    const playing = !isPaused && !mapOpen;
    document.body.classList.toggle("gameplay-active", playing);
    document.body.classList.toggle("pointer-locked", playing && pointerLocked);
  }

  function syncPresetButtons(idx) {
    document.querySelectorAll("[data-preset]").forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.preset) === idx);
    });
  }

  function syncWeatherButtons(key) {
    document.querySelectorAll("[data-weather]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.weather === key);
    });
  }

  function syncMuteButton(muted) {
    const btn = document.getElementById("audioToggleBtn");
    if (btn) {
      btn.textContent = muted ? "Audio: Muted (N)" : "Audio: On (N)";
      btn.classList.toggle("active", !muted);
    }
  }

  function showBanner(title, detail, withRetry = true) {
    const div = document.createElement("div");
    div.className = "game-error-overlay";
    const strong = document.createElement("b");
    strong.textContent = title;
    div.appendChild(strong);
    div.appendChild(document.createElement("br"));
    const span = document.createElement("span");
    span.textContent = detail;
    div.appendChild(span);
    if (withRetry) {
      div.appendChild(document.createElement("br"));
      const btn = document.createElement("button");
      btn.textContent = "Reload";
      btn.onclick = () => location.reload();
      div.appendChild(btn);
    }
    document.body.appendChild(div);
    return div;
  }

  function syncQualityButtons(level) {
    document.querySelectorAll("[data-q]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.q === level);
    });
  }

  function setStatusOverlay(open, title = "WASTED", sub = "Transporting to nearest hospital...") {
    if (!wastedOverlayEl) return;
    wastedOverlayEl.classList.toggle("open", open);
    if (statusTitleEl) statusTitleEl.textContent = title;
    if (statusSubEl) statusSubEl.textContent = sub;
  }

  let flashTimer = null;
  function flashDamage() {
    if (!damageVignetteEl) return;
    damageVignetteEl.classList.add("flash");
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      damageVignetteEl.classList.remove("flash");
      flashTimer = null;
    }, 180);
  }

  return { update, syncOverlays, syncPresetButtons, syncQualityButtons, syncWeatherButtons, syncMuteButton, setStatusOverlay, showBanner, flashDamage, pauseOverlay, fullmapOverlay };
}

__exp.createHudController = createHudController;
  },
  "./src/ui/menus.js": function (__exp, __req) {
// Interactive Shop (Ammu-Nation), Mod Garage & Safehouse Modal UI.
const { ARMOR_PRICE, formatINR, GARAGE_PRICES, PAINT_COLORS } = __req("./src/gameplay/economy.js");
const { WEAPON_CATALOG } = __req("./src/gameplay/weapons.js");

function createShopModal({ state, economy, combat, interiors, onClose }) {
  const overlay = document.getElementById("shopOverlay");
  const titleEl = document.getElementById("shopTitle");
  const subEl = document.getElementById("shopSub");
  const cashEl = document.getElementById("shopCash");
  const bodyEl = document.getElementById("shopBody");
  const msgEl = document.getElementById("shopMsg");
  const closeBtn = document.getElementById("shopCloseBtn");

  let isOpen = false;
  let currentPoi = null;

  function setMessage(text, ok = true) {
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.style.color = ok ? "#4ade80" : "#f87171";
  }

  function refreshCash() {
    if (cashEl) cashEl.textContent = formatINR(state.player.cash);
  }

  function addActionBtn(label, subLabel, handler) {
    const btn = document.createElement("button");
    btn.className = "shop-item-btn";
    const left = document.createElement("span");
    left.textContent = label;
    const right = document.createElement("span");
    right.className = "shop-price";
    right.textContent = subLabel;
    btn.append(left, right);
    btn.onclick = () => {
      const res = handler();
      if (res && res.msg) setMessage(res.msg, res.ok);
      refreshCash();
      renderBody();
    };
    bodyEl.appendChild(btn);
  }

  function renderBody() {
    if (!bodyEl || !currentPoi) return;
    bodyEl.innerHTML = "";
    refreshCash();

    if (currentPoi.type === "weapon") {
      if (subEl) subEl.textContent = "Ammu-Nation — Weapons, Ammo & Body Armor";
      for (const id of ["pistol", "smg", "shotgun", "rifle"]) {
        const w = WEAPON_CATALOG[id];
        const owned = combat.inventory.isOwned(id);
        addActionBtn(
          owned ? `${w.name} — Ammo (+${w.magSize * 2})` : w.name,
          owned ? formatINR(400) : formatINR(w.price),
          () => economy.buyWeapon(id)
        );
      }
      addActionBtn("Kevlar Body Armor (100%)", formatINR(ARMOR_PRICE), () => economy.buyArmor());
    } else if (currentPoi.type === "garage") {
      if (subEl) subEl.textContent = "Mod Shop — Repair, Respray, Tune & Clear Heat";
      if (!state.activeCar) {
        setMessage("Drive or own a vehicle to customize!", false);
        return;
      }
      addActionBtn(`Repair ${state.activeCar.spec.label}`, formatINR(GARAGE_PRICES.repair), () => economy.repairVehicle());
      addActionBtn("Stage-1 Engine Tune (+14% Speed)", state.activeCar.tuned ? "INSTALLED" : formatINR(GARAGE_PRICES.engineTune), () => economy.tuneEngine());
      addActionBtn("Swap Plates (Clear Wanted)", (state.player.wantedLevel || 0) > 0 ? formatINR(GARAGE_PRICES.clearWanted) : "CLEAN", () => economy.clearWantedAtGarage());

      const paintLabel = document.createElement("div");
      paintLabel.className = "section-label";
      paintLabel.textContent = `Respray Paint (${formatINR(GARAGE_PRICES.respray)})`;
      bodyEl.appendChild(paintLabel);

      const grid = document.createElement("div");
      grid.className = "paint-grid";
      for (const pc of PAINT_COLORS) {
        const sw = document.createElement("button");
        sw.className = "paint-swatch";
        sw.style.background = `#${pc.hex.toString(16).padStart(6, "0")}`;
        sw.title = pc.name;
        sw.onclick = () => {
          const res = economy.resprayVehicle(pc.hex, pc.name);
          setMessage(res.msg, res.ok);
          refreshCash();
        };
        grid.appendChild(sw);
      }
      bodyEl.appendChild(grid);
    } else if (currentPoi.type === "safehouse") {
      const owned = economy.isSafehouseOwned(currentPoi.id);
      if (subEl) subEl.textContent = owned ? "Owned Safehouse — Rest, Heal & Enter" : "Property for Sale";
      if (!owned) {
        addActionBtn(`Buy ${currentPoi.name}`, formatINR(10000), () => economy.buySafehouse(currentPoi.id, 10000));
      } else {
        addActionBtn("Enter Interior Room", "FREE", () => {
          interiors.enterSafehouse(currentPoi);
          close();
          return { ok: true, msg: "Entered safehouse" };
        });
        addActionBtn("Rest & Restore Full Health", "FREE", () => {
          combat.healPlayer(100, 0);
          return { ok: true, msg: "Health restored to 100%!" };
        });
      }
    }
  }

  function open(poi) {
    if (!overlay || !poi) return;
    currentPoi = poi;
    isOpen = true;
    if (titleEl) titleEl.textContent = poi.name;
    setMessage("Select an option below", true);
    renderBody();
    overlay.classList.add("open");
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    currentPoi = null;
    if (overlay) overlay.classList.remove("open");
    if (onClose) onClose();
  }

  if (closeBtn) closeBtn.onclick = close;

  return { open, close, isOpen: () => isOpen };
}

__exp.createShopModal = createShopModal;
  },
  "./src/ui/minimap.js": function (__exp, __req) {
// Dynamic Vector Minimap & Fullscreen World Map renderer synced to worldData + roadGraph + POIs.
// Supports Vector (default, 100% accurate to 3D world) vs Artwork overlay, plus click-to-set GPS waypoint.
const MINI_COLORS = {
  0: "#c9a679", 1: "#4d7c4f", 2: "#16698a", 3: "#9e7b52",
  4: "#475569", 5: "#ffb84d", 6: "#94a3b8", 7: "#334155", 8: "#e6cfa3"
};

function createMinimapRenderer({ world, roadGraph, trafficLights = null, miniCanvas, fullCanvas, mapImageUrl = "./island_map.jpg" }) {
  const miniCtx = miniCanvas ? miniCanvas.getContext("2d") : null;
  const fullCtx = fullCanvas ? fullCanvas.getContext("2d") : null;

  let mode = "vector"; // "vector" | "artwork"
  let waypoint = null; // { x, z } user-clicked waypoint
  let objective = null; // { x, z, label } active mission objective

  const islandMapImg = new Image();
  let islandMapReady = false;
  islandMapImg.onload = () => { islandMapReady = true; };
  islandMapImg.src = mapImageUrl;

  // Bake high-contrast static vector base map once (drawn directly from live tiles, roads, buildings, POIs)
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = 1280;
  baseCanvas.height = 720;
  const bctx = baseCanvas.getContext("2d");
  const bxScale = baseCanvas.width / world.WORLD_W;
  const bzScale = baseCanvas.height / world.WORLD_D;
  const tileW = baseCanvas.width / world.COLS;
  const tileH = baseCanvas.height / world.ROWS;

  for (let r = 0; r < world.ROWS; r++) {
    for (let c = 0; c < world.COLS; c++) {
      bctx.fillStyle = MINI_COLORS[world.tiles[r][c]] || "#c9a679";
      bctx.fillRect(c * tileW, r * tileH, tileW + 0.6, tileH + 0.6);
    }
  }

  // Vector railways
  if (roadGraph) {
    bctx.strokeStyle = "#cbd5e1";
    bctx.lineWidth = 2;
    bctx.setLineDash([6, 5]);
    for (const rl of roadGraph.railways) {
      bctx.beginPath();
      rl.points.forEach((p, i) => {
        if (i === 0) bctx.moveTo(p.x * bxScale, p.z * bzScale);
        else bctx.lineTo(p.x * bxScale, p.z * bzScale);
      });
      bctx.stroke();
    }
    bctx.setLineDash([]);

    // Vector highways
    for (const road of roadGraph.roads) {
      bctx.strokeStyle = road.kind === "arterial" ? "#ff4fd8" : "#ffb84d";
      bctx.lineWidth = road.kind === "arterial" ? 4.5 : 3.5;
      bctx.lineCap = "round";
      bctx.lineJoin = "round";
      bctx.beginPath();
      road.points.forEach((p, i) => {
        if (i === 0) bctx.moveTo(p.x * bxScale, p.z * bzScale);
        else bctx.lineTo(p.x * bxScale, p.z * bzScale);
      });
      bctx.stroke();
    }
  }

  // Building footprints
  bctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  bctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
  bctx.lineWidth = 0.7;
  for (const b of world.buildings) {
    if (b.passable) continue;
    bctx.save();
    bctx.translate(b.cx * bxScale, b.cz * bzScale);
    bctx.rotate(-b.rotY);
    const rw = b.w * bxScale;
    const rd = b.d * bzScale;
    bctx.fillRect(-rw * 0.5, -rd * 0.5, rw, rd);
    bctx.strokeRect(-rw * 0.5, -rd * 0.5, rw, rd);
    bctx.restore();
  }

  // District labels baked cleanly
  const districtLabels = [
    ["GANDHIDHAM", 145, 60], ["ADIPUR", 92, 61], ["ANJAR", 44, 34],
    ["GIDC", 78, 25], ["SHINAY LAKE", 62, 97], ["KANDLA AIRPORT", 142, 29],
    ["KANDLA PORT", 168, 95]
  ];
  bctx.font = "800 16px Inter, sans-serif";
  bctx.textAlign = "center";
  bctx.lineWidth = 4;
  bctx.strokeStyle = "rgba(8, 12, 20, 0.85)";
  bctx.fillStyle = "#ffffff";
  for (const [name, c, r] of districtLabels) {
    const lx = (c / world.COLS) * baseCanvas.width;
    const ly = (r / world.ROWS) * baseCanvas.height;
    bctx.strokeText(name, lx, ly);
    bctx.fillText(name, lx, ly);
  }

  // Click-to-set / right-click-to-clear GPS waypoint on fullscreen map
  if (fullCanvas) {
    fullCanvas.addEventListener("click", e => {
      const rect = fullCanvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const nz = (e.clientY - rect.top) / rect.height;
      waypoint = { x: nx * world.WORLD_W, z: nz * world.WORLD_D };
    });
    fullCanvas.addEventListener("contextmenu", e => {
      e.preventDefault();
      waypoint = null;
    });
  }

  let lastMiniDrawMs = 0;

  function drawPlayerArrow(ctx, x, y, angle, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = "#ff4fd8";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(9 * scale, 0);
    ctx.lineTo(-6 * scale, -6 * scale);
    ctx.lineTo(-3 * scale, 0);
    ctx.lineTo(-6 * scale, 6 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawPois(ctx, sx, sy, w, h, cropX, cropY, cropW, cropH, isFull) {
    if (!roadGraph) return;
    for (const poi of roadGraph.pois) {
      const px = poi.x * sx;
      const py = poi.z * sy;
      if (!isFull && (px < cropX - 10 || px > cropX + cropW + 10 || py < cropY - 10 || py > cropY + cropH + 10)) continue;
      const dx = isFull ? px : ((px - cropX) / cropW) * w;
      const dy = isFull ? py : ((py - cropY) / cropH) * h;
      const rad = isFull ? 10 : 6;
      ctx.fillStyle = "#0b0f17";
      ctx.strokeStyle = poi.style.color;
      ctx.lineWidth = isFull ? 2.4 : 1.8;
      ctx.beginPath();
      ctx.arc(dx, dy, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isFull) {
        ctx.fillStyle = poi.style.color;
        ctx.font = "800 10px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(poi.style.icon, dx, dy + 0.5);
      }
    }
  }

  function render(targetCtx, w, h, state, isFullMap, nowMs) {
    if (!targetCtx) return;
    const refEntity = state.player.inCar && state.activeCar ? state.activeCar : state.player;
    const pxNorm = refEntity.x / world.WORLD_W;
    const pzNorm = refEntity.z / world.WORLD_D;
    const pAngle = refEntity.angle;

    const useArtwork = mode === "artwork" && islandMapReady;
    const srcCanvas = useArtwork ? islandMapImg : baseCanvas;
    const sw = useArtwork ? islandMapImg.naturalWidth : baseCanvas.width;
    const sh = useArtwork ? islandMapImg.naturalHeight : baseCanvas.height;

    targetCtx.imageSmoothingEnabled = true;
    targetCtx.imageSmoothingQuality = "high";

    if (isFullMap) {
      targetCtx.drawImage(srcCanvas, 0, 0, w, h);
      drawPois(targetCtx, w / world.WORLD_W, h / world.WORLD_D, w, h, 0, 0, w, h, true);

      // Vehicle blips (unified fleet array)
      for (const c of state.vehicles) {
        if (c === state.activeCar && state.player.inCar) continue;
        const cx = (c.x / world.WORLD_W) * w;
        const cz = (c.z / world.WORLD_D) * h;
        targetCtx.fillStyle = c.isPolice
          ? (Math.sin(nowMs * 0.014) > 0 ? "#ef4444" : "#3b82f6")
          : (c.isNpcVehicle ? "#ffb84d" : "#32e6ff");
        targetCtx.strokeStyle = "#0f172a";
        targetCtx.lineWidth = 1.5;
        targetCtx.beginPath();
        targetCtx.arc(cx, cz, 4.5, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.stroke();
      }

      const px = pxNorm * w;
      const pz = pzNorm * h;
      const activeTarget = objective || waypoint;
      if (activeTarget) {
        const lineCol = objective ? "#fbbf24" : "#ff4fd8";
        const wx = (activeTarget.x / world.WORLD_W) * w;
        const wz = (activeTarget.z / world.WORLD_D) * h;
        targetCtx.strokeStyle = lineCol;
        targetCtx.lineWidth = 2.6;
        targetCtx.setLineDash([7, 6]);
        targetCtx.beginPath();
        targetCtx.moveTo(px, pz);
        targetCtx.lineTo(wx, wz);
        targetCtx.stroke();
        targetCtx.setLineDash([]);
        targetCtx.fillStyle = lineCol;
        targetCtx.beginPath();
        targetCtx.arc(wx, wz, 7.5, 0, Math.PI * 2);
        targetCtx.fill();
      }

      const pulse = 11 + Math.sin(nowMs * 0.006) * 4;
      targetCtx.strokeStyle = "rgba(50, 230, 255, 0.9)";
      targetCtx.lineWidth = 2.5;
      targetCtx.beginPath();
      targetCtx.arc(px, pz, pulse, 0, Math.PI * 2);
      targetCtx.stroke();
      drawPlayerArrow(targetCtx, px, pz, pAngle, 1.25);
    } else {
      const cropW = sw * 0.24;
      const cropH = sh * 0.24;
      const sx = Math.max(0, Math.min(sw - cropW, pxNorm * sw - cropW / 2));
      const sy = Math.max(0, Math.min(sh - cropH, pzNorm * sh - cropH / 2));
      targetCtx.drawImage(srcCanvas, sx, sy, cropW, cropH, 0, 0, w, h);
      drawPois(targetCtx, sw / world.WORLD_W, sh / world.WORLD_D, w, h, sx, sy, cropW, cropH, false);

      const miniTarget = objective || waypoint;
      if (miniTarget) {
        const lineCol = objective ? "#fbbf24" : "#ff4fd8";
        const wx = ((miniTarget.x / world.WORLD_W * sw - sx) / cropW) * w;
        const wz = ((miniTarget.z / world.WORLD_D * sh - sy) / cropH) * h;
        const bx = ((pxNorm * sw - sx) / cropW) * w;
        const by = ((pzNorm * sh - sy) / cropH) * h;
        targetCtx.strokeStyle = lineCol;
        targetCtx.lineWidth = 2.2;
        targetCtx.beginPath();
        targetCtx.moveTo(bx, by);
        targetCtx.lineTo(wx, wz);
        targetCtx.stroke();
      }

      // Live traffic signal state dots along Tagore Road intersections
      if (trafficLights) {
        for (const sig of trafficLights.getAllStates()) {
          const sxp = sig.x / world.WORLD_W * sw;
          const szp = sig.z / world.WORLD_D * sh;
          if (sxp < sx - 4 || sxp > sx + cropW + 4 || szp < sy - 4 || szp > sy + cropH + 4) continue;
          const dx = ((sxp - sx) / cropW) * w;
          const dy = ((szp - sy) / cropH) * h;
          targetCtx.fillStyle = sig.ew === "green" ? "#22c55e" : sig.ew === "yellow" ? "#f59e0b" : "#ef4444";
          targetCtx.strokeStyle = "#0b0f17";
          targetCtx.lineWidth = 1.2;
          targetCtx.beginPath();
          targetCtx.arc(dx, dy, 3.2, 0, Math.PI * 2);
          targetCtx.fill();
          targetCtx.stroke();
        }
      }

      // Show nearby traffic/vehicle blips on minimap too
      for (const c of state.vehicles) {
        if (c === state.activeCar && state.player.inCar) continue;
        if (c.model && c.model.group && !c.model.group.visible) continue;
        const vx = c.x / world.WORLD_W * sw;
        const vz = c.z / world.WORLD_D * sh;
        if (vx < sx - 4 || vx > sx + cropW + 4 || vz < sy - 4 || vz > sy + cropH + 4) continue;
        const dx = ((vx - sx) / cropW) * w;
        const dy = ((vz - sy) / cropH) * h;
        targetCtx.fillStyle = c.isPolice
          ? (Math.sin(nowMs * 0.014) > 0 ? "#ef4444" : "#3b82f6")
          : (c.aiManaged ? "#fbbf24" : (c.isNpcVehicle ? "#ffb84d" : "#32e6ff"));
        targetCtx.beginPath();
        targetCtx.arc(dx, dy, c.isPolice ? 3.8 : (c.aiManaged ? 2.4 : 3.2), 0, Math.PI * 2);
        targetCtx.fill();
      }

      const blipX = ((pxNorm * sw - sx) / cropW) * w;
      const blipY = ((pzNorm * sh - sy) / cropH) * h;
      drawPlayerArrow(targetCtx, blipX, blipY, pAngle, 0.9);
    }
  }

  function setMode(next) {
    mode = next === "artwork" ? "artwork" : "vector";
    return mode;
  }

  function toggleMode() {
    return setMode(mode === "vector" ? "artwork" : "vector");
  }

  function renderMinimap(state, nowMs, force = false) {
    if (!force && nowMs - lastMiniDrawMs < 33) return;
    lastMiniDrawMs = nowMs;
    render(miniCtx, miniCanvas.width, miniCanvas.height, state, false, nowMs);
  }

  function renderFullMap(state, nowMs) {
    render(fullCtx, fullCanvas.width, fullCanvas.height, state, true, nowMs);
  }

  return {
    renderMinimap,
    renderFullMap,
    setMode,
    toggleMode,
    getMode: () => mode,
    getWaypoint: () => waypoint,
    clearWaypoint: () => { waypoint = null; },
    setObjective: obj => { objective = obj; }
  };
}

__exp.createMinimapRenderer = createMinimapRenderer;
  },
  "./src/ui/notifications.js": function (__exp, __req) {
// Contextual interaction prompt pill (bottom-center) & transient system confirmation toast (top-center).
function createPromptController() {
  const el = document.getElementById("interactPrompt");
  const keyEl = document.getElementById("interactKey");
  const textEl = document.getElementById("interactText");
  const toastEl = document.getElementById("systemToast");
  let lastKey = "";
  let lastText = "";
  let lastVisible = false;
  let toastTimer = null;

  function show(key, text) {
    if (!el) return;
    if (!lastVisible) {
      el.classList.add("visible");
      lastVisible = true;
    }
    if (keyEl && lastKey !== key) {
      keyEl.textContent = key;
      lastKey = key;
    }
    if (textEl && lastText !== text) {
      textEl.textContent = text;
      lastText = text;
    }
  }

  function hide() {
    if (!el || !lastVisible) return;
    el.classList.remove("visible");
    lastVisible = false;
  }

  function toast(message, kind = "ok", durationMs = 4000) {
    if (!toastEl || !message) return;
    toastEl.textContent = message;
    toastEl.className = `system-toast visible ${kind}`;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("visible");
      toastTimer = null;
    }, durationMs);
  }

  return { show, hide, toast };
}

__exp.createPromptController = createPromptController;
  },
  "./src/ui/perfOverlay.js": function (__exp, __req) {
// F3 real-time performance profiler overlay (FPS, frame time, draw calls, triangles, entities, LOD).
function createPerfOverlay() {
  const el = document.getElementById("perfOverlay");
  let visible = false;
  let accumMs = 0;
  let frames = 0;
  let fps = 60;
  let frameMs = 16.7;

  function toggle() {
    visible = !visible;
    if (el) el.classList.toggle("open", visible);
    return visible;
  }

  function update({ rawDt, renderer, trafficStats, pedStats, policeStats, lodStats, quality }) {
    accumMs += rawDt * 1000;
    frames += 1;
    if (accumMs >= 400) {
      fps = Math.round((frames * 1000) / accumMs);
      frameMs = Math.round((accumMs / frames) * 10) / 10;
      accumMs = 0;
      frames = 0;
      if (visible && el) {
        const info = renderer && renderer.info ? renderer.info.render : { calls: 0, triangles: 0 };
        const tTier = trafficStats.full !== undefined ? ` (${trafficStats.full}f/${trafficStats.throttled}t/${trafficStats.sleeping}s, red:${trafficStats.stoppedAtRed || 0})` : "";
        const pTier = pedStats.full !== undefined ? ` (${pedStats.full}f/${pedStats.throttled}t/${pedStats.sleeping}s)` : "";
        el.textContent = [
          `FPS: ${fps} (${frameMs} ms)  |  QUALITY: ${String(quality).toUpperCase()}`,
          `DRAW CALLS: ${info.calls}  |  TRIS: ${Math.round(info.triangles / 1000)}k`,
          `TRAFFIC: ${trafficStats.active}/${trafficStats.total}${tTier}  |  POLICE: ${policeStats.officers}o/${policeStats.jeeps}j`,
          `PEDS: ${pedStats.active}/${pedStats.total}${pTier}  |  LOD: ${lodStats.visible}/${lodStats.total} (${lodStats.maxDist}m)`
        ].join("\n");
      }
    }
  }

  return { toggle, update, isVisible: () => visible };
}

__exp.createPerfOverlay = createPerfOverlay;
  },
  "./src/world/cloudShader.js": function (__exp, __req) {
// Volumetric Raymarched Cloud Sky Layer with Quality-Scaled Steps & Wind Drift

function createVolumetricClouds(scene, p0) {
  const cloudUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(...p0.sunDir).normalize() },
    uSunCol: { value: new THREE.Color(p0.sunCol) },
    uSkyCol: { value: new THREE.Color(p0.horizon) },
    uCoverage: { value: 0.44 },
    uSteps: { value: 8 },
    uNightFactor: { value: 0.2 }
  };

  const cloudMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    uniforms: cloudUniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunCol;
      uniform vec3 uSkyCol;
      uniform float uCoverage;
      uniform float uSteps;
      uniform float uNightFactor;
      varying vec3 vWorldDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }

      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.06 + vec3(13.1, 7.7, 5.3);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        if (dir.y < 0.02 || uSteps < 0.5) discard;

        vec3 sunD = normalize(uSunDir);
        float sunDot = max(dot(dir, sunD), 0.0);
        float steps = clamp(uSteps, 2.0, 20.0);

        float transmittance = 1.0;
        vec3 accum = vec3(0.0);
        float distBase = 160.0 / max(dir.y, 0.08);
        distBase = min(distBase, 1400.0);
        float thickness = 95.0 / max(dir.y, 0.12);
        thickness = min(thickness, 360.0);
        float stepLen = thickness / steps;

        vec3 wind = vec3(uTime * 1.4, 0.0, uTime * 0.65);

        for (int i = 0; i < 20; i++) {
          if (float(i) >= steps || transmittance < 0.05) break;
          float t = (float(i) + 0.5) / steps;
          vec3 p = dir * (distBase + t * thickness) * 0.012 + wind * 0.025;
          float d = fbm(p) - (1.0 - uCoverage);
          if (d > 0.0) {
            float density = d * 1.85;
            // Self-shadowing light sample toward sun
            float dSun = fbm(p + sunD * 0.32) - (1.0 - uCoverage);
            float lightEnergy = exp(-max(dSun, 0.0) * 2.6);
            float silver = pow(sunDot, 6.0) * 0.65;

            vec3 litCol = mix(uSkyCol * 0.72, uSunCol * (1.05 + silver), clamp(lightEnergy, 0.15, 1.0));
            litCol *= (1.0 - uNightFactor * 0.68);

            float alpha = 1.0 - exp(-density * stepLen * 0.012);
            accum += transmittance * litCol * alpha;
            transmittance *= (1.0 - alpha);
          }
        }

        // Horizon fade so clouds blend into atmospheric scattering smoothly
        float horizonFade = smoothstep(0.02, 0.22, dir.y);
        float alphaOut = (1.0 - transmittance) * horizonFade * 0.92;
        if (alphaOut < 0.01) discard;
        gl_FragColor = vec4(accum / max(1.0 - transmittance, 0.001), alphaOut);
      }
    `
  });

  const cloudDome = new THREE.Mesh(new THREE.SphereGeometry(1140, 28, 18), cloudMat);
  cloudDome.renderOrder = -950;
  scene.add(cloudDome);
  return { cloudDome, cloudUniforms };
}

__exp.createVolumetricClouds = createVolumetricClouds;
  },
  "./src/world/skyShader.js": function (__exp, __req) {
// Physically Inspired Rayleigh + Mie Atmospheric Scattering Sky Dome

function createAtmosphericSky(scene, p0) {
  const skyUniforms = {
    uZenith: { value: new THREE.Color(p0.zenith) },
    uHorizon: { value: new THREE.Color(p0.horizon) },
    uSunCol: { value: new THREE.Color(p0.sunCol) },
    uSunDir: { value: new THREE.Vector3(...p0.sunDir).normalize() },
    uTurbidity: { value: 1.0 },
    uNightFactor: { value: 0.2 }
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uSunCol;
      uniform vec3 uSunDir;
      uniform float uTurbidity;
      uniform float uNightFactor;
      varying vec3 vWorldDir;

      const float PI = 3.14159265;

      // Cornette-Shanks Mie phase function
      float miePhase(float cosTheta, float g) {
        float g2 = g * g;
        float num = 3.0 * (1.0 - g2) * (1.0 + cosTheta * cosTheta);
        float den = 2.0 * (2.0 + g2) * pow(max(1.0 + g2 - 2.0 * g * cosTheta, 0.001), 1.5);
        return num / (4.0 * PI * den);
      }

      // Rayleigh phase function
      float rayleighPhase(float cosTheta) {
        return (3.0 / (16.0 * PI)) * (1.0 + cosTheta * cosTheta);
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        vec3 sunD = normalize(uSunDir);
        float y = clamp(dir.y, 0.0, 1.0);
        float cosTheta = dot(dir, sunD);

        // Optical depth approximation (thicker scattering near horizon)
        float airMass = 1.0 / (y + 0.11);
        float rayleighFactor = exp(-y * 2.4);

        vec3 rayleighCol = mix(uHorizon, uZenith, pow(y, 0.52));
        rayleighCol *= 0.88 + 0.22 * rayleighPhase(cosTheta);

        // Mie forward scattering haze & golden sun aureole
        float mie = miePhase(cosTheta, 0.76) * (0.45 + 0.55 * uTurbidity);
        float horizonGlow = pow(1.0 - y, 3.2) * (0.35 + 0.45 * max(cosTheta, 0.0));
        vec3 mieCol = uSunCol * (mie * 1.15 + horizonGlow * 0.55) * (1.0 - uNightFactor * 0.72);

        // Crisp solar disk
        float sunDisk = smoothstep(0.9992, 0.99985, cosTheta) * (1.0 - uNightFactor * 0.85);
        vec3 col = rayleighCol + mieCol + uSunCol * sunDisk * 2.4;

        // Subtle starfield glint at night near zenith
        if (uNightFactor > 0.35 && y > 0.12) {
          float star = fract(sin(dot(floor(dir * 420.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          col += vec3(0.85, 0.9, 1.0) * step(0.9965, star) * (uNightFactor - 0.35) * y * 1.3;
        }

        // Below-horizon atmospheric ground bounce
        if (dir.y < 0.0) {
          col = mix(uHorizon * 0.65, uHorizon * 0.28, clamp(-dir.y * 4.0, 0.0, 1.0));
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 20), skyMat);
  skyDome.renderOrder = -1000;
  scene.add(skyDome);
  return { skyDome, skyUniforms };
}

__exp.createAtmosphericSky = createAtmosphericSky;
  },
  "./src/world/staticBatcher.js": function (__exp, __req) {
// Zero-dependency static geometry batcher for Three.js r147+.
// Merges compatible static meshes by canonical material & shadow signature while preserving
// world transforms, normals, UVs, PBR textures, emissives, transparency, and shadow flags.

function matSignature(mat, castShadow, receiveShadow) {
  const col = mat.color ? mat.color.getHexString() : "none";
  const em = mat.emissive ? mat.emissive.getHexString() : "none";
  const mapId = mat.map ? mat.map.uuid : "";
  const bmpId = mat.bumpMap ? mat.bumpMap.uuid : "";
  const rghId = mat.roughnessMap ? mat.roughnessMap.uuid : "";
  const emMapId = mat.emissiveMap ? mat.emissiveMap.uuid : "";
  const r = mat.roughness !== undefined ? mat.roughness.toFixed(2) : "";
  const m = mat.metalness !== undefined ? mat.metalness.toFixed(2) : "";
  const bs = mat.bumpScale !== undefined ? mat.bumpScale.toFixed(2) : "";
  const ei = mat.emissiveIntensity !== undefined ? mat.emissiveIntensity.toFixed(2) : "";
  const op = mat.opacity !== undefined ? mat.opacity.toFixed(2) : "1.00";
  return [
    mat.type || "M",
    col, em, ei, r, m, bs,
    mat.transparent ? 1 : 0, op,
    mat.side ?? 0,
    mat.depthWrite === false ? 0 : 1,
    mapId, bmpId, rghId, emMapId,
    castShadow ? 1 : 0,
    receiveShadow ? 1 : 0
  ].join("|");
}

function mergeBucket(items, canonicalMat, castShadow, receiveShadow, name) {
  let totalVerts = 0;
  const prepared = [];
  const normalMat = new THREE.Matrix3();
  const vec = new THREE.Vector3();

  for (let i = 0; i < items.length; i++) {
    const mesh = items[i];
    const src = mesh.geometry;
    if (!src || !src.attributes || !src.attributes.position) continue;
    const geo = src.index ? src.toNonIndexed() : src.clone();
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const posAttr = geo.attributes.position;
    const vCount = posAttr.count;
    if (vCount === 0) { geo.dispose(); continue; }

    totalVerts += vCount;
    prepared.push({ geo, vCount, matrixWorld: mesh.matrixWorld });
  }

  if (totalVerts === 0) return null;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  let offset3 = 0;
  let offset2 = 0;

  for (let i = 0; i < prepared.length; i++) {
    const { geo, vCount, matrixWorld } = prepared[i];
    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    const uvAttr = geo.attributes.uv;

    normalMat.getNormalMatrix(matrixWorld);

    for (let v = 0; v < vCount; v++) {
      vec.fromBufferAttribute(posAttr, v).applyMatrix4(matrixWorld);
      positions[offset3] = vec.x;
      positions[offset3 + 1] = vec.y;
      positions[offset3 + 2] = vec.z;

      vec.fromBufferAttribute(normAttr, v).applyMatrix3(normalMat).normalize();
      normals[offset3] = vec.x;
      normals[offset3 + 1] = vec.y;
      normals[offset3 + 2] = vec.z;
      offset3 += 3;

      if (uvAttr) {
        uvs[offset2] = uvAttr.getX(v);
        uvs[offset2 + 1] = uvAttr.getY(v);
      }
      offset2 += 2;
    }

    geo.dispose();
  }

  const mergedGeo = new THREE.BufferGeometry();
  mergedGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  mergedGeo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  mergedGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  mergedGeo.computeBoundingSphere();

  const mergedMesh = new THREE.Mesh(mergedGeo, canonicalMat);
  mergedMesh.name = name;
  mergedMesh.castShadow = castShadow;
  mergedMesh.receiveShadow = receiveShadow;
  return mergedMesh;
}

function batchStaticGroups(groups, { name = "static_batch", disposeRedundantMats = true } = {}) {
  const buckets = new Map();
  const seenMats = new Set();
  const canonicalMats = new Set();
  let beforeCalls = 0;
  const sourceGeos = new Set();

  for (const root of groups) {
    root.updateMatrixWorld(true);
    root.traverse(obj => {
      if (!obj.isMesh || !obj.geometry || !obj.material || Array.isArray(obj.material)) return;
      beforeCalls++;
      sourceGeos.add(obj.geometry);
      const mat = obj.material;
      seenMats.add(mat);
      const key = matSignature(mat, obj.castShadow, obj.receiveShadow);
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = { mat, castShadow: obj.castShadow, receiveShadow: obj.receiveShadow, items: [] };
        buckets.set(key, bucket);
        canonicalMats.add(mat);
      }
      bucket.items.push(obj);
    });
  }

  const group = new THREE.Group();
  group.name = name;
  let idx = 0;
  for (const bucket of buckets.values()) {
    const merged = mergeBucket(bucket.items, bucket.mat, bucket.castShadow, bucket.receiveShadow, `${name}_${idx++}`);
    if (merged) group.add(merged);
  }

  // Dispose original individual geometries (source textures remain intact on canonical materials)
  for (const g of sourceGeos) g.dispose();

  let disposedMaterials = 0;
  if (disposeRedundantMats) {
    for (const m of seenMats) {
      if (!canonicalMats.has(m) && typeof m.dispose === "function") {
        m.dispose();
        disposedMaterials++;
      }
    }
  }

  return {
    group,
    beforeCalls,
    afterCalls: group.children.length,
    bucketCount: buckets.size,
    disposedMaterials
  };
}

function batchObjectInPlace(root, { name = "lod_batch" } = {}) {
  // Collect meshes in local coordinates relative to root
  const savedPos = root.position.clone();
  const savedRot = root.rotation.clone();
  const savedScale = root.scale.clone();
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0);
  root.scale.set(1, 1, 1);

  const res = batchStaticGroups([root], { name, disposeRedundantMats: true });
  while (root.children.length > 0) root.remove(root.children[0]);
  while (res.group.children.length > 0) root.add(res.group.children[0]);

  root.position.copy(savedPos);
  root.rotation.copy(savedRot);
  root.scale.copy(savedScale);
  root.updateMatrixWorld(true);
  return { beforeCalls: res.beforeCalls, afterCalls: res.afterCalls };
}

__exp.batchStaticGroups = batchStaticGroups;
__exp.batchObjectInPlace = batchObjectInPlace;
  },
  "./src/world/terrainNoise.js": function (__exp, __req) {
// Multi-scale Procedural Erosion Noise for Kutch / Gandhidham Terrain
// Combines Domain Warping, Ridged Multifractal Noise, and Hydraulic/Thermal Erosion masks
// while preserving flat playable zones (roads, buildings, ports, runways).

function hash2(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function valueNoise2D(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smoothstep(x - ix);
  const fz = smoothstep(z - iz);
  const v00 = hash2(ix, iz);
  const v10 = hash2(ix + 1, iz);
  const v01 = hash2(ix, iz + 1);
  const v11 = hash2(ix + 1, iz + 1);
  return lerp(lerp(v00, v10, fx), lerp(v01, v11, fx), fz);
}

function fbm2D(x, z, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1.0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2D(x * freq, z * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

function ridgedMultifractal2D(x, z, octaves = 4) {
  let sum = 0;
  let amp = 0.55;
  let freq = 1.0;
  let weight = 1.0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    let n = 1.0 - Math.abs(valueNoise2D(x * freq, z * freq) * 2.0 - 1.0);
    n = n * n * weight;
    weight = Math.max(0.15, Math.min(1.0, n * 1.8));
    sum += n * amp;
    norm += amp;
    freq *= 2.12;
    amp *= 0.48;
  }
  return sum / norm;
}

// Samples domain-warped elevation + hydraulic/thermal erosion masks in tile coordinates (c, r)
function sampleTerrainField(c, r) {
  const nx = c * 0.045;
  const nz = r * 0.045;

  // Domain warping breaks up grid-aligned repetition
  const wx = (fbm2D(nx + 5.2, nz + 1.3, 3) - 0.5) * 1.65;
  const wz = (fbm2D(nx + 1.7, nz + 9.4, 3) - 0.5) * 1.65;

  const base = fbm2D(nx + wx, nz + wz, 4);
  const ridge = ridgedMultifractal2D((nx + wx) * 1.4, (nz + wz) * 1.4, 4);

  // Hydraulic gully / dry Kutch riverbed channel mask (narrow valleys where ridged flow concentrates)
  const flowVal = Math.abs(fbm2D(nx * 1.8 + wx * 0.7, nz * 1.8 + wz * 0.7, 3) - 0.5) * 2.0;
  const riverbedMask = Math.max(0, 1.0 - flowVal * 4.2);

  // Thermal talus / rocky slope mask
  const eps = 0.18;
  const hR = ridgedMultifractal2D((nx + eps + wx) * 1.4, (nz + wz) * 1.4, 3);
  const hU = ridgedMultifractal2D((nx + wx) * 1.4, (nz + eps + wz) * 1.4, 3);
  const slope = Math.min(1.0, Math.hypot(hR - ridge, hU - ridge) * 3.8);

  // Carve subtle gullies along dry riverbeds & raise rocky Kutch ridges
  const elevation = Math.max(0, (base * 1.35 + ridge * 1.85 - riverbedMask * 0.55));
  const erosionMask = Math.min(1.0, slope * 0.7 + riverbedMask * 0.5);

  return { elevation, ridge, erosionMask, riverbedMask, slope };
}

__exp.valueNoise2D = valueNoise2D;
__exp.fbm2D = fbm2D;
__exp.ridgedMultifractal2D = ridgedMultifractal2D;
__exp.sampleTerrainField = sampleTerrainField;
  },
  "./src/world/waterShader.js": function (__exp, __req) {
// Advanced Multi-Layer Gerstner Wave, Fresnel & Shoreline Water Shader

function createOceanWater(scene, world, p0) {
  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(...p0.sunDir).normalize() },
    uSunCol: { value: new THREE.Color(p0.sunCol) },
    uSkyCol: { value: new THREE.Color(p0.horizon) },
    uWaveScale: { value: 1.0 },
    uQuality: { value: 1.0 }
  };

  const oceanMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: true,
    vertexShader: `
      uniform float uTime;
      uniform float uWaveScale;
      varying vec3 vWorldPos;
      varying float vWaveH;

      vec3 gerstner(vec2 pos, vec2 dir, float steepness, float wavelength, float speed, float t) {
        float k = 6.28318 / wavelength;
        float c = sqrt(9.8 / k) * speed;
        vec2 d = normalize(dir);
        float f = k * (dot(d, pos) - c * t);
        float a = (steepness / k) * uWaveScale;
        return vec3(d.x * a * cos(f), a * sin(f), d.y * a * cos(f));
      }

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vec2 xz = wp.xz;
        vec3 disp = vec3(0.0);
        disp += gerstner(xz, vec2(0.85, 0.52), 0.16, 46.0, 1.0, uTime);
        disp += gerstner(xz, vec2(-0.45, 0.89), 0.12, 28.0, 1.15, uTime);
        disp += gerstner(xz, vec2(0.32, -0.94), 0.08, 15.0, 1.35, uTime);
        wp.xyz += disp;
        vWorldPos = wp.xyz;
        vWaveH = disp.y;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunCol;
      uniform vec3 uSkyCol;
      uniform float uWaveScale;
      varying vec3 vWorldPos;
      varying float vWaveH;

      void main() {
        vec2 p = vWorldPos.xz * 0.065;
        float w1 = sin(p.x * 1.9 + uTime * 1.45) * cos(p.y * 1.6 - uTime * 1.2);
        float w2 = sin(p.x * 4.3 - uTime * 2.1 + p.y * 3.1) * 0.45;
        float w3 = cos(p.x * 8.7 + uTime * 2.8 - p.y * 6.4) * 0.22;
        vec3 n = normalize(vec3((w1 + w2 + w3) * 0.11 * uWaveScale, 1.0, (w1 - w2 + w3) * 0.11 * uWaveScale));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.4);

        // Depth-inspired Kutch coast color (shallow turquoise near island -> deep Arabian Sea)
        vec3 deepCol = vec3(0.025, 0.21, 0.34);
        vec3 shallowCol = vec3(0.07, 0.46, 0.56);
        float crest = clamp(0.45 + vWaveH * 0.55 + w1 * 0.22, 0.0, 1.0);
        vec3 waterCol = mix(deepCol, shallowCol, crest);

        // Sky reflection + sun specular
        vec3 col = mix(waterCol, uSkyCol * 0.9, clamp(fresnel * 0.72, 0.0, 0.88));
        vec3 halfV = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(n, halfV), 0.0), 110.0);
        col += uSunCol * spec * 1.35;

        // Subtle whitecap foam on steeper wave crests
        float foam = smoothstep(0.32, 0.65, vWaveH + w2 * 0.25) * clamp(uWaveScale * 0.55, 0.0, 1.0);
        col = mix(col, vec3(0.88, 0.93, 0.96), foam * 0.45);

        gl_FragColor = vec4(col, 0.94);
      }
    `
  });

  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(world.WORLD_W * 2.4, world.WORLD_D * 2.4, 140, 90),
    oceanMat
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(world.WORLD_W / 2, 0.0, world.WORLD_D / 2);
  scene.add(ocean);
  return { ocean, waterUniforms };
}

__exp.createOceanWater = createOceanWater;
  },
  "./src/world/builder.js": function (__exp, __req) {
// World 3D Geometry Builder:
// - Sky dome, animated ocean shader, heightmapped terrain with tiled bump detail
// - 3D kerbed asphalt roads, raised brick footpaths & medians (ported from city-hq.js)
// - NH-41 concrete flyover bridge with drivable sloped ramps (registered as surface layer)
// - Oslo Circle plaza, monument, neon ring & parabolic steel clock arch
// - Wired props: thela carts, telecom towers, electric poles, sagging wires, POI beacons
// - InstancedMesh foliage & rocks (cuts hundreds of draw calls down to ~7)
const { ATMOSPHERE_PRESETS, TILE_M } = __req("./src/core/config.js");
const { createVolumetricClouds } = __req("./src/world/cloudShader.js");
const { createAtmosphericSky } = __req("./src/world/skyShader.js");
const { batchObjectInPlace, batchStaticGroups } = __req("./src/world/staticBatcher.js");
const { sampleTerrainField } = __req("./src/world/terrainNoise.js");
const { createOceanWater } = __req("./src/world/waterShader.js");

function buildSkyDome(scene, p0) {
  const skyUniforms = {
    uZenith: { value: new THREE.Color(p0.zenith) },
    uHorizon: { value: new THREE.Color(p0.horizon) },
    uSunCol: { value: new THREE.Color(p0.sunCol) },
    uSunDir: { value: new THREE.Vector3(...p0.sunDir).normalize() }
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uSunCol;
      uniform vec3 uSunDir;
      varying vec3 vWorldDir;
      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uZenith, pow(h, 0.55));
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunCol * pow(sunDot, 16.0) * 0.35;
        col += uSunCol * smoothstep(0.996, 0.9992, sunDot) * 1.4;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), skyMat);
  skyDome.renderOrder = -1000;
  scene.add(skyDome);
  return { skyDome, skyUniforms };
}

function buildOcean(scene, world, p0) {
  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(...p0.sunDir).normalize() },
    uSunCol: { value: new THREE.Color(p0.sunCol) },
    uSkyCol: { value: new THREE.Color(p0.horizon) }
  };
  const oceanMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: true,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunCol;
      uniform vec3 uSkyCol;
      varying vec3 vWorldPos;
      void main() {
        vec2 p = vWorldPos.xz * 0.05;
        float w1 = sin(p.x * 1.7 + uTime * 1.3) * cos(p.y * 1.4 - uTime * 1.1);
        float w2 = sin(p.x * 3.1 - uTime * 1.9 + p.y * 2.3) * 0.5;
        vec3 n = normalize(vec3((w1 + w2) * 0.08, 1.0, (w1 - w2) * 0.08));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);
        vec3 deepCol = vec3(0.03, 0.24, 0.36);
        vec3 shallowCol = vec3(0.07, 0.48, 0.60);
        vec3 base = mix(deepCol, shallowCol, 0.45 + 0.3 * w1);
        vec3 col = mix(base, uSkyCol * 0.85, fresnel * 0.65);
        vec3 halfV = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(n, halfV), 0.0), 90.0);
        col += uSunCol * spec * 1.1;
        gl_FragColor = vec4(col, 0.94);
      }
    `
  });
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(world.WORLD_W * 2.4, world.WORLD_D * 2.4), oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(world.WORLD_W / 2, 0.0, world.WORLD_D / 2);
  scene.add(ocean);
  return { ocean, waterUniforms };
}

function buildTerrain(scene, world, matLib) {
  const texCanvas = document.createElement("canvas");
  texCanvas.width = 2560;
  texCanvas.height = 1440;
  const tctx = texCanvas.getContext("2d");
  const sx = texCanvas.width / world.COLS;
  const sy = texCanvas.height / world.ROWS;

  tctx.fillStyle = "#c9a679";
  tctx.fillRect(0, 0, texCanvas.width, texCanvas.height);
  const TILE_HEX = {
    0: "#c9a679", 1: "#4d7c4f", 2: "#16698a", 3: "#9e7b52",
    4: "#c9a679", 5: "#c9a679", 6: "#94a3b8", 7: "#c9a679", 8: "#e6cfa3"
  };
  for (let r = 0; r < world.ROWS; r++) {
    for (let c = 0; c < world.COLS; c++) {
      const t = world.tiles[r][c];
      if (t === 0) {
        // Erosion-modulated arid Kutch soil, rocky ridge & dry riverbed tint
        const f = sampleTerrainField(c + 0.5, r + 0.5);
        const rv = Math.round(201 - f.erosionMask * 34 - f.riverbedMask * 24 + f.ridge * 14);
        const gv = Math.round(166 - f.erosionMask * 30 - f.riverbedMask * 18 + f.ridge * 10);
        const bv = Math.round(121 - f.erosionMask * 24 - f.riverbedMask * 10 + f.ridge * 8);
        tctx.fillStyle = `rgb(${rv},${gv},${bv})`;
        tctx.fillRect(c * sx - 1, r * sy - 1, sx + 2, sy + 2);
        continue;
      }
      if (t === 1) {
        // Grass/Park: subtle elevation-based grass color variation
        const f = sampleTerrainField(c + 0.5, r + 0.5);
        const grassVar = f.ridge * 0.3 - f.riverbedMask * 0.1;
        const g = Math.round(76 + grassVar * 50);
        const b = Math.round(52 + grassVar * 30);
        tctx.fillStyle = `rgb(38,${g},${b})`;
        tctx.fillRect(c * sx - 1, r * sy - 1, sx + 2, sy + 2);
        continue;
      }
      if (t === 3) {
        // Dirt Trail: worn path colors with erosion accents
        const f = sampleTerrainField(c + 0.5, r + 0.5);
        const d = Math.round(108 - f.erosionMask * 20 + f.ridge * 15);
        tctx.fillStyle = `rgb(${d},${Math.round(86 - f.erosionMask * 15)},${Math.round(52 - f.erosionMask * 10)})`;
        tctx.fillRect(c * sx - 1, r * sy - 1, sx + 2, sy + 2);
        continue;
      }
      if (t === 4) {
        // City Road: road surface with subtle wear patterns
        const f = sampleTerrainField(c + 0.5, r + 0.5);
        const roadWear = f.erosionMask * 0.2 - f.riverbedMask * 0.1;
        const rVal = Math.round(138 + roadWear * 20);
        const gVal = Math.round(145 + roadWear * 15);
        const bVal = Math.round(158 + roadWear * 10);
        tctx.fillStyle = `rgb(${rVal},${gVal},${bVal})`;
        tctx.fillRect(c * sx - 1, r * sy - 1, sx + 2, sy + 2);
        continue;
      }
      if (t === 5) {
        // Highway: higher-speed road with stronger wear
        const f = sampleTerrainField(c + 0.5, r + 0.5);
        const hWear = f.erosionMask * 0.4 - f.riverbedMask * 0.1;
        const rVal = Math.round(130 + hWear * 30);
        const gVal = Math.round(130 + hWear * 20);
        const bVal = Math.round(140 + hWear * 25);
        tctx.fillStyle = `rgb(${rVal},${gVal},${bVal})`;
        tctx.fillRect(c * sx - 1, r * sy - 1, sx + 2, sy + 2);
        continue;
      }
      if (t === 8) {
        // Coastal Beach Sand: subtle variation along tideline
        const f = sampleTerrainField(c + 0.5, r + 0.5);
        const bVar = f.ridge * 0.25;
        tctx.fillStyle = `rgb(${Math.round(234 + bVar * 20)},${Math.round(224 + bVar * 15)},${Math.round(194 + bVar * 10)})`;
        tctx.fillRect(c * sx - 1, r * sy - 1, sx + 2, sy + 2);
        continue;
      }
      if (t === 0 || t === 4 || t === 5 || t === 7) continue;
      tctx.fillStyle = TILE_HEX[t];
      tctx.fillRect(c * sx - 1, r * sy - 1, sx + 2, sy + 2);
    }
  }
  for (let i = 0; i < 32000; i++) {
    const px = (i * 977) % texCanvas.width;
    const py = (i * 541) % texCanvas.height;
    tctx.fillStyle = i % 2 === 0 ? "rgba(110, 74, 38, 0.14)" : "rgba(255, 240, 210, 0.12)";
    tctx.fillRect(px, py, 3, 2);
  }

  function strokePath(pts, color, width, dash = []) {
    tctx.save();
    tctx.strokeStyle = color;
    tctx.lineWidth = width;
    tctx.lineCap = "round";
    tctx.lineJoin = "round";
    tctx.setLineDash(dash);
    tctx.beginPath();
    tctx.moveTo(pts[0][0] * sx, pts[0][1] * sy);
    for (let i = 1; i < pts.length; i++) tctx.lineTo(pts[i][0] * sx, pts[i][1] * sy);
    tctx.stroke();
    tctx.restore();
  }

  for (let c = 118; c <= 176; c += 7) strokePath([[c, 46], [c, 86]], "#334155", 8);
  for (let r = 46; r <= 86; r += 7) strokePath([[118, r], [176, r]], "#334155", 8);
  for (let c = 72; c <= 106; c += 6) strokePath([[c, 52], [c, 86]], "#334155", 7);
  for (let r = 52; r <= 86; r += 6) strokePath([[72, r], [106, r]], "#334155", 7);
  for (let c = 68; c <= 88; c += 5) strokePath([[c, 22], [c, 40]], "#475569", 6);
  for (let r = 22; r <= 40; r += 5) strokePath([[68, r], [88, r]], "#475569", 6);
  for (let c = 70; c <= 84; c += 5) strokePath([[c, 98], [c, 112]], "#334155", 6);
  for (let r = 98; r <= 112; r += 5) strokePath([[70, r], [84, r]], "#334155", 6);

  const [acx, acy] = world.VECTOR_PATHS.anjarCenter;
  tctx.strokeStyle = "#334155";
  tctx.lineWidth = 7;
  for (const rad of [6, 12, 18]) {
    tctx.beginPath();
    tctx.ellipse(acx * sx, acy * sy, rad * sx, rad * sy, 0, 0, Math.PI * 2);
    tctx.stroke();
  }
  for (let spoke = 0; spoke < 10; spoke++) {
    const a = (spoke / 10) * Math.PI * 2;
    strokePath([[acx, acy], [acx + Math.cos(a) * 19, acy + Math.sin(a) * 19]], "#334155", 6);
  }
  for (const hw of [world.VECTOR_PATHS.tagoreRoad, world.VECTOR_PATHS.nh41Highway, world.VECTOR_PATHS.anjarAdipurRoad]) {
    strokePath(hw, "#1e293b", 18);
    strokePath(hw, "#ffb84d", 4, [16, 10]);
  }
  for (const rl of [world.VECTOR_PATHS.railLoop, world.VECTOR_PATHS.portRailSpur]) {
    strokePath(rl, "#4a3e31", 7);
    strokePath(rl, "#e2e8f0", 3, [8, 8]);
  }
  strokePath([[116, 38], [164, 26]], "#1e293b", 26);
  strokePath([[118, 37.5], [162, 26.5]], "#f8fafc", 3, [14, 14]);

  const terrainTex = new THREE.CanvasTexture(texCanvas);
  terrainTex.anisotropy = 8;
  if (THREE.sRGBEncoding) terrainTex.encoding = THREE.sRGBEncoding;
  matLib.trackTex(terrainTex);

  const terrainGeo = new THREE.PlaneGeometry(world.WORLD_W, world.WORLD_D, world.COLS, world.ROWS);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const wx = posAttr.getX(i) + world.WORLD_W / 2;
    const wz = posAttr.getZ(i) + world.WORLD_D / 2;
    posAttr.setY(i, world.vertexHeight(wx / TILE_M, wz / TILE_M));
  }
  terrainGeo.computeVertexNormals();
  const terrainMat = matLib.trackMat(new THREE.MeshStandardMaterial({
    map: terrainTex,
    bumpMap: matLib.terrainDetailBump,
    bumpScale: 0.22,
    roughness: 0.9,
    metalness: 0.03
  }));
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.position.set(world.WORLD_W / 2, 0, world.WORLD_D / 2);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);
  return terrainMesh;
}

function buildTagoreRoad3D(scene, world, matLib) {
  if (typeof window !== "undefined" && window.GANDHIDHAM_CITY) return;
  const z = 68 * TILE_M;
  const roadW = 24;
  const segments = [
    { c0: 74, c1: 142.6 }, // Adipur -> west side of Oslo Circle
    { c0: 145.4, c1: 176.5 } // east side of Oslo Circle -> NH-41 flyover underpass
  ];
  for (const seg of segments) {
    const len = (seg.c1 - seg.c0) * TILE_M;
    const cx = ((seg.c0 + seg.c1) * 0.5) * TILE_M;
    const gy = world.groundY(cx, z);
    const roadMat = matLib.getAsphaltTiled(1, Math.max(1, Math.round(len / 28)));
    const g = new THREE.Group();
    g.position.set(cx, gy, z);
    g.rotation.y = Math.PI / 2; // Road length runs along world X

    const deck = new THREE.Mesh(new THREE.BoxGeometry(roadW, 0.22, len), roadMat);
    deck.position.set(0, 0.04, 0);
    deck.receiveShadow = true;
    g.add(deck);

    // Concrete kerbs & brick footpaths flanking Tagore Road
    for (const side of [-1, 1]) {
      const path = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.34, len), matLib.MAT.brickPaver);
      path.position.set(side * (roadW * 0.5 + 2.1), 0.14, 0);
      path.receiveShadow = true;
      g.add(path);

      const kerb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, len), matLib.MAT.concrete);
      kerb.position.set(side * (roadW * 0.5 + 0.15), 0.18, 0);
      kerb.receiveShadow = true;
      g.add(kerb);
    }

    // Subtle central median strip
    const median = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, len), matLib.MAT.concrete);
    median.position.set(0, 0.14, 0);
    median.receiveShadow = true;
    g.add(median);

    scene.add(g);
  }
}

function buildOsloCircleHQ(scene, world, collision, matLib, buildTree3D) {
  if (typeof window !== "undefined" && window.GANDHIDHAM_CITY) return;
  const osloX = 144 * TILE_M;
  const osloZ = 68 * TILE_M;
  const gy = world.groundY(osloX, osloZ);

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 0.36, 36), matLib.MAT.osloPlaza);
  plaza.position.set(osloX, gy + 0.05, osloZ);
  plaza.receiveShadow = true;
  scene.add(plaza);

  const center = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.2, 1.35, 24), matLib.MAT.osloLawn);
  center.position.set(osloX, gy + 0.55, osloZ);
  scene.add(center);
  collision.addCircle({ id: "oslo_island", cx: osloX, cz: osloZ, radius: 9.0, tag: "monument" });

  const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 2.0, 12, 8), matLib.MAT.osloObelisk);
  obelisk.position.set(osloX, gy + 6.72, osloZ);
  obelisk.castShadow = true;
  scene.add(obelisk);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.28, 10, 28), matLib.MAT.osloNeon);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(osloX, gy + 1.36, osloZ);
  scene.add(ring);

  for (let a = 0; a < 6; a++) {
    const ang = (a / 6) * Math.PI * 2;
    const t = buildTree3D("neem");
    t.scale.setScalar(0.85);
    const tx = osloX + Math.cos(ang) * 6.5;
    const tz = osloZ + Math.sin(ang) * 6.5;
    t.position.set(tx, gy + 0.9, tz);
    scene.add(t);
  }

  // Commercial building near Oslo Overbridge approach - a small shop/restaurant
  // Positioned on west side of the bridge, facing Tagore Road
  const bridgeBuilding = new THREE.Group();
  bridgeBuilding.position.set(140 * TILE_M, gy + 1.2, 68 * TILE_M);
  bridgeBuilding.rotation.y = Math.PI; // Face east toward the road
  
  // Building base structure
  const baseHeight = 5.5;
  const baseWidth = 6.0;
  const baseDepth = 4.0;
  
  // Main building walls using sandstone PBR material
  const wallMat = PBR.sandstone; // Using existing sandstone material
  
  // Main building box
  const mainBox = new THREE.Mesh(
    new THREE.BoxGeometry(baseWidth, baseHeight, baseDepth),
    new THREE.MeshStandardMaterial({
      map: wallMat.map,
      normalMap: wallMat.bumpMap,
      roughness: wallMat.roughness,
      metalness: wallMat.metalness,
      color: 0xe4cfa9
    })
  );
  mainBox.castShadow = true;
  mainBox.receiveShadow = true;
  bridgeBuilding.add(mainBox);
  
  // Window cutouts (simple dark rectangles)
  const windowColor = new THREE.Color(0x1e293b);
  for (let w = -2; w < 2; w++) {
    for (let d = -1; d < 1; d++) {
      const window = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 1.8, 0.2),
        new THREE.MeshStandardMaterial({ color: windowColor, emissive: 0x0a0a0a })
      );
      window.position.set(w * 1.05 + 0.4, 0.9, d * 1.05 + 0.2);
      window.castShadow = true;
      window.receiveShadow = true;
      mainBox.add(window);
    }
  }
  
  // Roof structure (flat roof with slight slope)
  const roofHeight = 1.2;
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(baseWidth * 0.9, roofHeight, baseDepth * 0.9),
    new THREE.MeshStandardMaterial({
      map: wallMat.map,
      normalMap: wallMat.bumpMap,
      roughness: 0.8,
      metalness: 0.05,
      color: 0xd4b486
    })
  );
  roof.position.set(0, baseHeight + roofHeight / 2, 0);
  roof.castShadow = true;
  bridgeBuilding.add(roof);
  
  // Chimney/ventilation element
  const chimney = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.5, 1.8, 12),
    new THREE.MeshStandardMaterial({
      map: PBR.industrial.map,
      normalMap: PBR.industrial.bumpMap,
      roughness: 0.7,
      metalness: 0.4,
      color: 0x525e6e
    })
  );
  chimney.position.set(-2.2, baseHeight + 0.9, 0);
  chimney.castShadow = true;
  bridgeBuilding.add(chimney);
  
  // Billboard/ signage on front face
  const signMat = new THREE.MeshStandardMaterial({
    map: PBR.industrial.map,
    roughness: 0.9,
    metalness: 0.1,
    color: 0xfbbf24
  });
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.2),
    signMat
  );
  sign.position.set(0, baseHeight + 0.6, -2.05);
  sign.rotation.x = -Math.PI / 2; // Face downward
  sign.castShadow = true;
  bridgeBuilding.add(sign);
  
  // Add some paving/steps in front
  const steps = new THREE.Mesh(
    new THREE.BoxGeometry(baseWidth + 2, 0.3, 2.0),
    new THREE.MeshStandardMaterial({ color: 0xe4cfa9, roughness: 0.8 })
  );
  steps.position.set(0, 0.15, -baseDepth / 2 - 1.0);
  steps.castShadow = true;
  bridgeBuilding.add(steps);
  
  // Add 2 potted plants on either side of entrance
  for (const side of [-1, 1]) {
    const plant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.4, 1.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })
    );
    plant.position.set(side * 2.5, 0.75, -baseDepth / 2 - 0.3);
    plant.castShadow = true;
    bridgeBuilding.add(plant);
  }
  
  scene.add(bridgeBuilding);
  
// Iconic parabolic steel Oslo Clock Arch (ported from city-hq.js)
  const archSpan = 28;
  const archH = 20;
  const archGroup = new THREE.Group();
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-archSpan / 2, 0, 0),
    new THREE.Vector3(0, archH * 1.45, 0),
    new THREE.Vector3(archSpan / 2, 0, 0)
  );
  const archMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.9, 12, false), matLib.MAT.lightSteel);
  archMesh.castShadow = true;
  archGroup.add(archMesh);
  for (const s of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.2, 3.0), matLib.MAT.concrete);
    foot.position.set(s * (archSpan / 2), 1.1, 0);
    foot.castShadow = true;
    archGroup.add(foot);
  }
  const clockY = archH * 0.78;
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 1.4, 24), matLib.MAT.darkSteel);
  housing.rotation.x = Math.PI / 2;
  housing.position.set(0, clockY, 0);
  archGroup.add(housing);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 1.5, 24), matLib.MAT.clockFace);
  face.rotation.x = Math.PI / 2;
  face.position.set(0, clockY, 0);
  archGroup.add(face);
  archGroup.rotation.y = Math.PI / 2; // Spans north-south across Tagore Road
  archGroup.position.set(141.8 * TILE_M, gy, osloZ);
  scene.add(archGroup);
}

function buildNH41FlyoverHQ(scene, world, collision, matLib) {
  const flyX = 178 * TILE_M;
  const flyZ = 68 * TILE_M;
  const gy = world.groundY(flyX, flyZ);
  const deckLength = 72;
  const deckWidth = 14;
  const clearance = 8.4;
  const deckTopY = gy + clearance + 0.85;
  const rampLen = 36;
  const rise = deckTopY - gy;
  const rampAngle = Math.atan2(rise, rampLen);
  const deckAsphalt = matLib.getAsphaltTiled(1, 5);
  const rampAsphalt = matLib.getAsphaltTiled(1, 2.5);

  const g = new THREE.Group();
  g.position.set(flyX, gy, flyZ);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(deckWidth, 1.4, deckLength), matLib.MAT.concrete);
  deck.position.set(0, clearance, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  const deckRoad = new THREE.Mesh(new THREE.BoxGeometry(deckWidth - 1.2, 0.2, deckLength), deckAsphalt);
  deckRoad.position.set(0, clearance + 0.78, 0);
  deckRoad.receiveShadow = true;
  g.add(deckRoad);

  for (const s of [-1, 1]) {
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.2, deckLength), matLib.MAT.concrete);
    barrier.position.set(s * (deckWidth / 2 - 0.32), clearance + 1.2, 0);
    barrier.castShadow = true;
    g.add(barrier);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, deckLength), matLib.MAT.lightSteel);
    rail.position.set(s * (deckWidth / 2 - 0.32), clearance + 2.05, 0);
    g.add(rail);
  }

  for (const pz of [-deckLength * 0.35, deckLength * 0.35]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(deckWidth * 0.9, 1.2, 2.2), matLib.MAT.concrete);
    cap.position.set(0, clearance - 1.15, pz);
    g.add(cap);
    for (const px of [-deckWidth * 0.28, deckWidth * 0.28]) {
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, clearance - 1.3, 12), matLib.MAT.concrete);
      pier.position.set(px, (clearance - 1.3) / 2, pz);
      pier.castShadow = true;
      g.add(pier);
      collision.addCircle({ id: `fly_pier_${pz}_${px}`, cx: flyX + px, cz: flyZ + pz, radius: 1.35, tag: "pier" });
    }
  }

  // Drivable sloped approach ramps (north & south)
  const diagLen = Math.hypot(rampLen, rise);
  for (const dir of [-1, 1]) {
    const ramp = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.BoxGeometry(deckWidth, 1.1, diagLen), matLib.MAT.concrete);
    slab.castShadow = true;
    slab.receiveShadow = true;
    ramp.add(slab);
    const top = new THREE.Mesh(new THREE.BoxGeometry(deckWidth - 1.2, 0.2, diagLen), rampAsphalt);
    top.position.set(0, 0.62, 0);
    top.receiveShadow = true;
    ramp.add(top);
    ramp.rotation.x = dir * rampAngle;
    ramp.position.set(0, rise * 0.5 - 0.35, dir * (deckLength * 0.5 + rampLen * 0.5));
    g.add(ramp);
  }
  scene.add(g);

  // Register exact over/under multi-height surface layer
  collision.registerSurfaceLayer({
    id: "nh41_flyover",
    minX: flyX - deckWidth * 0.5,
    maxX: flyX + deckWidth * 0.5,
    minZ: flyZ - deckLength * 0.5 - rampLen,
    maxZ: flyZ + deckLength * 0.5 + rampLen,
    heightFn: (_wx, wz) => {
      const dz = Math.abs(wz - flyZ);
      if (dz <= deckLength * 0.5) return deckTopY;
      if (dz <= deckLength * 0.5 + rampLen) {
        const t = 1 - (dz - deckLength * 0.5) / rampLen;
        return gy + rise * Math.max(0, Math.min(1, t));
      }
      return null;
    }
  });
}

function buildInstancedFoliageAndRocks(scene, world, collision, matLib) {
  const neemList = [];
  const palmList = [];
  const acaciaList = [];
  const rockList = [];

  for (let r = 4; r < world.ROWS - 4; r += 3) {
    for (let c = 4; c < world.COLS - 4; c += 3) {
      const t = world.tiles[r][c];
      const wx = (c + 0.5) * TILE_M;
      const wz = (r + 0.5) * TILE_M;
      if (collision.collidesBuilding(wx, wz, 3.0)) continue;
      if (t === 1 && (c * 7 + r * 11) % 4 === 0) {
        neemList.push({ x: wx, y: world.groundY(wx, wz), z: wz, s: 0.9 + ((c + r) % 3) * 0.14 });
        collision.addCircle({ id: `neem_${c}_${r}`, cx: wx, cz: wz, radius: 0.7, tag: "tree" });
      } else if (t === 8 && (c + r) % 2 === 0) {
        palmList.push({ x: wx, y: world.groundY(wx, wz), z: wz, s: 0.95 + ((c * 3 + r) % 3) * 0.12 });
        collision.addCircle({ id: `palm_${c}_${r}`, cx: wx, cz: wz, radius: 0.6, tag: "tree" });
      } else if (t === 0 && (c * 13 + r * 17) % 17 === 0) {
        acaciaList.push({ x: wx, y: world.groundY(wx, wz), z: wz, s: 0.9 + ((c + r * 2) % 3) * 0.15 });
        collision.addCircle({ id: `acacia_${c}_${r}`, cx: wx, cz: wz, radius: 0.6, tag: "tree" });
      } else if (t === 0 && (c * 23 + r * 29) % 31 === 0) {
        const rs = 1.0 + ((c + r) % 3) * 0.4;
        rockList.push({ x: wx, y: world.groundY(wx, wz), z: wz, s: rs, rot: (c * 1.7 + r) % (Math.PI * 2) });
        collision.addCircle({ id: `rock_${c}_${r}`, cx: wx, cz: wz, radius: 1.7 * rs, tag: "rock" });
      }
    }
  }

  const dummy = new THREE.Object3D();

  function addInstances(geo, mat, items, yOffset, scaleFn) {
    if (items.length === 0) return null;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    im.castShadow = true;
    im.receiveShadow = true;
    items.forEach((it, i) => {
      dummy.position.set(it.x, it.y + yOffset * it.s, it.z);
      dummy.rotation.set(0, it.rot || 0, 0);
      const sc = scaleFn ? scaleFn(it.s) : [it.s, it.s, it.s];
      dummy.scale.set(sc[0], sc[1], sc[2]);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
    scene.add(im);
    return im;
  }

  // Neem (2 draw calls)
  addInstances(new THREE.CylinderGeometry(0.42, 0.68, 4.2, 8), matLib.MAT.barkNeem, neemList, 2.1);
  addInstances(new THREE.IcosahedronGeometry(2.8, 1), matLib.MAT.leafNeem, neemList, 5.2);

  // Palm (2 draw calls)
  addInstances(new THREE.CylinderGeometry(0.3, 0.56, 7.6, 7), matLib.MAT.barkPalm, palmList, 3.8);
  addInstances(new THREE.ConeGeometry(3.4, 2.2, 7), matLib.MAT.leafPalm, palmList, 8.0);

  // Acacia (2 draw calls)
  addInstances(new THREE.CylinderGeometry(0.25, 0.45, 3.2, 6), matLib.MAT.barkNeem, acaciaList, 1.6);
  addInstances(new THREE.CylinderGeometry(2.6, 1.2, 1.4, 9), matLib.MAT.leafAcacia, acaciaList, 3.5);

  // Sandstone rocks (1 draw call)
  addInstances(new THREE.DodecahedronGeometry(1.8, 1), matLib.MAT.rock, rockList, 0.85, s => [s * 1.25, s * 0.72, s * 1.05]);

  return { neem: neemList.length, palm: palmList.length, acacia: acaciaList.length, rock: rockList.length };
}

function buildPOIBeacons(scene, world, roadGraph, matLib) {
  const beacons = [];
  const ringGeo = new THREE.RingGeometry(2.6, 3.4, 28);
  const beamGeo = new THREE.CylinderGeometry(0.42, 0.85, 26, 10, 1, true);
  for (const poi of roadGraph.pois) {
    const g = new THREE.Group();
    const gy = world.groundY(poi.x, poi.z);
    g.position.set(poi.x, gy, poi.z);

    const ringMat = matLib.trackMat(new THREE.MeshBasicMaterial({
      color: poi.style.hex,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false
    }));
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.36;
    g.add(ring);

    const beamMat = matLib.trackMat(new THREE.MeshBasicMaterial({
      color: poi.style.hex,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false
    }));
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 13.2;
    g.add(beam);

    scene.add(g);
    beacons.push(ring);
  }
  return beacons;
}

function buildWorld3D({ scene, world, collision, roadGraph, models, matLib, trafficLights = null }) {
  const p0 = ATMOSPHERE_PRESETS[0];
  const { skyDome, skyUniforms } = createAtmosphericSky(scene, p0);
  const { cloudDome, cloudUniforms } = createVolumetricClouds(scene, p0);
  const { waterUniforms } = createOceanWater(scene, world, p0);
  buildTerrain(scene, world, matLib);
  buildTagoreRoad3D(scene, world, matLib);
  buildOsloCircleHQ(scene, world, collision, matLib, models.buildTree3D);
  buildNH41FlyoverHQ(scene, world, collision, matLib);

  const lodTargets = [];

  // Tagore Road median trees & local clusters (skip Chawla Chowk c=132..145 & Oslo Overbridge c=155..173)
  for (let c = 78; c <= 172; c += 5) {
    if ((c >= 132 && c <= 145) || (c >= 155 && c <= 173)) continue;
    const mx = c * TILE_M;
    const mz = 68 * TILE_M;
    const medTree = models.buildTree3D("neem");
    medTree.scale.setScalar(0.8);
    medTree.position.set(mx, world.groundY(mx, mz) + 0.25, mz);
    scene.add(medTree);
    lodTargets.push({ object: medTree, x: mx, z: mz });
    collision.addCircle({ id: `med_tree_${c}`, cx: mx, cz: mz, radius: 0.7, tag: "tree" });

    if (c % 15 === 0) {
      for (const [ox, oz] of [[-1.5, 2.2], [1.2, -2.4], [2.4, 2.0]]) {
        const lx = (c + ox) * TILE_M;
        const lz = (68 + oz) * TILE_M;
        if (world.isWater(lx, lz) || collision.collidesBuilding(lx, lz, 2.5)) continue;
        const t = models.buildTree3D("neem");
        t.scale.setScalar(0.75);
        t.position.set(lx, world.groundY(lx, lz), lz);
        scene.add(t);
        lodTargets.push({ object: t, x: lx, z: lz });
        collision.addCircle({ id: `cluster_tree_${c}_${ox}`, cx: lx, cz: lz, radius: 0.65, tag: "tree" });
      }
    }
  }

  // Buildings (batched globally by canonical material signature to slash downtown draw calls!)
  const buildingGroups = [];
  for (const b of world.buildings) {
    const mesh3d = models.buildBuilding3D(b, TILE_M, b.idx);
    mesh3d.position.set(b.cx, world.groundY(b.cx, b.cz), b.cz);
    buildingGroups.push(mesh3d);
  }
  const buildingBatch = batchStaticGroups(buildingGroups, { name: "batched_buildings" });
  scene.add(buildingBatch.group);

  // Parked aircraft at Kandla Airport (IXY)
  const plane1 = models.buildPlane3D();
  plane1.position.set(145 * TILE_M, 0.6, 31 * TILE_M);
  plane1.rotation.y = 0.24;
  scene.add(plane1);

  // Tagore Road streetlamps & overhead sagging wires (wires/insulators batched together, lamps batched in-place for LOD)
  const insGeo = new THREE.SphereGeometry(0.12, 6, 6);
  const staticWireGroups = [];
  let lodBefore = 0;
  let lodAfter = 0;
  for (let c = 78; c <= 172; c += 8) {
    const px = c * TILE_M;
    const pz = 65.8 * TILE_M;
    const py = world.groundY(px, pz);
    const lamp = models.buildStreetLamp3D();
    lamp.position.set(px, py, pz);
    const lb = batchObjectInPlace(lamp, { name: `lamp_${c}` });
    lodBefore += lb.beforeCalls;
    lodAfter += lb.afterCalls;
    scene.add(lamp);
    lodTargets.push({ object: lamp, x: px, z: pz });
    collision.addCircle({ id: `lamp_${c}`, cx: px, cz: pz, radius: 0.45, tag: "lamp" });

    const ins = new THREE.Mesh(insGeo, matLib.MAT.wire);
    ins.position.set(px, py + 10.65, pz);
    staticWireGroups.push(ins);

    if (c < 172) {
      const nx = (c + 8) * TILE_M;
      const ny = world.groundY(nx, pz);
      staticWireGroups.push(models.buildWireSpan3D(px, py + 10.55, pz, nx, ny + 10.55, pz));
    }
  }

  // Wire previously unused authentic street props: thela carts, telecom towers, electric poles
  const thelaSpots = [
    [139, 69.2, 0x0284c7], [147, 69.2, 0xea580c], [151, 69.2, 0x16a34a],
    [132, 66.4, 0xdc2626], [125, 69.2, 0xd97706]
  ];
  for (const [tc, tr, col] of thelaSpots) {
    const wx = tc * TILE_M;
    const wz = tr * TILE_M;
    const cart = models.buildThelaCart3D(col);
    cart.position.set(wx, world.groundY(wx, wz) + 0.15, wz);
    const cb = batchObjectInPlace(cart, { name: `thela_${tc}` });
    lodBefore += cb.beforeCalls;
    lodAfter += cb.afterCalls;
    scene.add(cart);
    lodTargets.push({ object: cart, x: wx, z: wz });
    collision.addCircle({ id: `thela_${tc}_${tr}`, cx: wx, cz: wz, radius: 1.4, tag: "prop" });
  }

  const staticPropGroups = [];
  const towerSpots = [[154, 53], [48, 36], [174, 86]];
  for (const [tc, tr] of towerSpots) {
    const wx = tc * TILE_M;
    const wz = tr * TILE_M;
    if (world.isWater(wx, wz)) continue;
    const tower = models.buildTelecomTower3D();
    tower.position.set(wx, world.groundY(wx, wz), wz);
    staticPropGroups.push(tower);
    collision.addCircle({ id: `tower_${tc}_${tr}`, cx: wx, cz: wz, radius: 2.1, tag: "prop" });
  }

  const poleSpots = [82, 92, 102, 112];
  for (let i = 0; i < poleSpots.length; i++) {
    const wx = poleSpots[i] * TILE_M;
    const wz = 70.1 * TILE_M;
    const py = world.groundY(wx, wz);
    const pole = models.buildElectricPole3D();
    pole.position.set(wx, py, wz);
    staticPropGroups.push(pole);
    collision.addCircle({ id: `epole_${i}`, cx: wx, cz: wz, radius: 0.35, tag: "prop" });
    if (i < poleSpots.length - 1) {
      const nx = poleSpots[i + 1] * TILE_M;
      const ny = world.groundY(nx, wz);
      staticWireGroups.push(models.buildWireSpan3D(wx, py + 8.6, wz, nx, ny + 8.6, wz));
    }
  }

  const propBatch = batchStaticGroups([...staticWireGroups, ...staticPropGroups], { name: "batched_props", disposeRedundantMats: true });
  scene.add(propBatch.group);

  const instancedCounts = buildInstancedFoliageAndRocks(scene, world, collision, matLib);
  const poiBeacons = buildPOIBeacons(scene, world, roadGraph, matLib);
  if (trafficLights) trafficLights.buildMeshes(scene, world, collision, matLib);

  const batchStats = {
    buildingsBefore: buildingBatch.beforeCalls,
    buildingsAfter: buildingBatch.afterCalls,
    propsBefore: propBatch.beforeCalls,
    propsAfter: propBatch.afterCalls,
    lodBefore,
    lodAfter,
    disposedMaterials: buildingBatch.disposedMaterials + propBatch.disposedMaterials
  };

  return { skyDome, skyUniforms, cloudDome, cloudUniforms, waterUniforms, instancedCounts, poiBeacons, lodTargets, batchStats };
}

__exp.buildWorld3D = buildWorld3D;
  },
  "./src/world/collision.js": function (__exp, __req) {
// 2D Spatial Hash Collision Engine supporting:
// - Oriented Bounding Boxes (OBBs) for rotated buildings (Three.js rotation.y convention)
// - Circular static props (trees, streetlamps, monuments, rocks, flyover piers)
// - Swept movement checks, smooth wall sliding, water blocking
// - Multi-height surface layers (flyover decks, future ramps/bridges)
const { COLLISION_CELL_M, TILE_M } = __req("./src/core/config.js");

function cellKey(cx, cz) {
  return `${cx},${cz}`;
}

function circleIntersectsOBB(px, pz, radius, obb) {
  const dx = px - obb.cx;
  const dz = pz - obb.cz;
  // Inverse of Three.js Y-rotation: wx = lx*cos + lz*sin, wz = -lx*sin + lz*cos
  const lx = dx * obb.cos - dz * obb.sin;
  const lz = dx * obb.sin + dz * obb.cos;
  const clampedX = Math.max(-obb.halfW, Math.min(obb.halfW, lx));
  const clampedZ = Math.max(-obb.halfD, Math.min(obb.halfD, lz));
  const ox = lx - clampedX;
  const oz = lz - clampedZ;
  return ox * ox + oz * oz < radius * radius;
}

function createCollisionWorld({ cellSize = COLLISION_CELL_M, isWater = () => false, baseGroundY = () => 0 } = {}) {
  const buckets = new Map();
  const staticShapes = [];
  const surfaceLayers = [];
  let queryStamp = 0;

  function insertIntoCells(shape, minX, minZ, maxX, maxZ) {
    const x0 = Math.floor(minX / cellSize);
    const z0 = Math.floor(minZ / cellSize);
    const x1 = Math.floor(maxX / cellSize);
    const z1 = Math.floor(maxZ / cellSize);
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const key = cellKey(x, z);
        let arr = buckets.get(key);
        if (!arr) {
          arr = [];
          buckets.set(key, arr);
        }
        arr.push(shape);
      }
    }
  }

  function addOBB({ id, cx, cz, halfW, halfD, rotY = 0, tag = "building" }) {
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const extX = Math.abs(halfW * cos) + Math.abs(halfD * sin);
    const extZ = Math.abs(halfW * sin) + Math.abs(halfD * cos);
    const shape = { kind: "obb", id, cx, cz, halfW, halfD, rotY, cos, sin, tag, _stamp: 0 };
    staticShapes.push(shape);
    insertIntoCells(shape, cx - extX, cz - extZ, cx + extX, cz + extZ);
    return shape;
  }

  function addCircle({ id, cx, cz, radius, tag = "prop" }) {
    const shape = { kind: "circle", id, cx, cz, radius, tag, _stamp: 0 };
    staticShapes.push(shape);
    insertIntoCells(shape, cx - radius, cz - radius, cx + radius, cz + radius);
    return shape;
  }

  function registerBuildings(buildingsM) {
    for (const b of buildingsM) {
      if (b.passable) continue;
      addOBB({
        id: b.id,
        cx: b.cx,
        cz: b.cz,
        halfW: b.colHalfW,
        halfD: b.colHalfD,
        rotY: b.rotY || 0,
        tag: "building"
      });
    }
  }

  // Register elevated surfaces (e.g., flyover decks or sloped ramps).
  // heightFn(wx, wz) returns deck elevation Y if inside footprint, or null otherwise.
  function registerSurfaceLayer({ id, minX, maxX, minZ, maxZ, heightFn }) {
    surfaceLayers.push({ id, minX, maxX, minZ, maxZ, heightFn });
  }

  function getSurfaceHeightAt(wx, wz, currentY = null) {
    const base = baseGroundY(wx, wz);
    if (surfaceLayers.length === 0 || currentY === null) return base;
    let best = base;
    for (const layer of surfaceLayers) {
      if (wx < layer.minX || wx > layer.maxX || wz < layer.minZ || wz > layer.maxZ) continue;
      const h = layer.heightFn(wx, wz);
      if (h !== null && h <= currentY + 2.2 && h > best) {
        best = h;
      }
    }
    return best;
  }

  function queryShapes(wx, wz, radius, filterTag = null) {
    const stamp = ++queryStamp;
    const x0 = Math.floor((wx - radius) / cellSize);
    const z0 = Math.floor((wz - radius) / cellSize);
    const x1 = Math.floor((wx + radius) / cellSize);
    const z1 = Math.floor((wz + radius) / cellSize);
    const hits = [];

    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const arr = buckets.get(cellKey(x, z));
        if (!arr) continue;
        for (const s of arr) {
          if (s._stamp === stamp) continue;
          s._stamp = stamp;
          if (filterTag && s.tag !== filterTag) continue;
          if (s.kind === "obb") {
            if (circleIntersectsOBB(wx, wz, radius, s)) hits.push(s);
          } else {
            const dx = wx - s.cx;
            const dz = wz - s.cz;
            const r = radius + s.radius;
            if (dx * dx + dz * dz < r * r) hits.push(s);
          }
        }
      }
    }
    return hits;
  }

  function collidesStatic(wx, wz, radius, filterTag = null) {
    return queryShapes(wx, wz, radius, filterTag).length > 0;
  }

  function collidesBuilding(wx, wz, radius) {
    return collidesStatic(wx, wz, radius, "building");
  }

  function isBlocked(wx, wz, radius, opts = {}) {
    if (!opts.allowWater && isWater(wx, wz)) return true;
    return collidesStatic(wx, wz, radius);
  }

  function canTravel(fromX, fromZ, toX, toZ, radius, opts = {}) {
    const dist = Math.hypot(toX - fromX, toZ - fromZ);
    const steps = Math.max(1, Math.ceil(dist / (TILE_M * 0.25)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const x = fromX + (toX - fromX) * t;
      const z = fromZ + (toZ - fromZ) * t;
      if (isBlocked(x, z, radius, opts)) return false;
    }
    return true;
  }

  // Smooth axis-separated wall slide for player/NPC movement.
  function resolveSlide(fromX, fromZ, toX, toZ, radius, opts = {}) {
    if (canTravel(fromX, fromZ, toX, toZ, radius, opts)) {
      return { x: toX, z: toZ, collided: false };
    }
    if (canTravel(fromX, fromZ, toX, fromZ, radius, opts)) {
      return { x: toX, z: fromZ, collided: true };
    }
    if (canTravel(fromX, fromZ, fromX, toZ, radius, opts)) {
      return { x: fromX, z: toZ, collided: true };
    }
    return { x: fromX, z: fromZ, collided: true };
  }

  function findSafeLandNear(cx, cz, radius = 2.0, maxTiles = 12) {
    if (!isBlocked(cx, cz, radius)) return [cx, cz];
    for (let rad = 1; rad <= maxTiles; rad++) {
      let best = null;
      let bestD = Infinity;
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
          const x = cx + dc * TILE_M;
          const z = cz + dr * TILE_M;
          if (!isBlocked(x, z, radius)) {
            const d = dc * dc + dr * dr;
            if (d < bestD) {
              bestD = d;
              best = [x, z];
            }
          }
        }
      }
      if (best) return best;
    }
    return [cx, cz];
  }

  function getStats() {
    return {
      staticCount: staticShapes.length,
      cellCount: buckets.size,
      surfaceLayerCount: surfaceLayers.length
    };
  }

  return {
    addOBB,
    addCircle,
    registerBuildings,
    registerSurfaceLayer,
    getSurfaceHeightAt,
    queryShapes,
    collidesStatic,
    collidesBuilding,
    isBlocked,
    canTravel,
    resolveSlide,
    findSafeLandNear,
    getStats
  };
}

__exp.circleIntersectsOBB = circleIntersectsOBB;
__exp.createCollisionWorld = createCollisionWorld;
  },
  "./src/world/environment.js": function (__exp, __req) {
// Dynamic 24-Hour Day/Night Clock, Weather State Machine & Dusk Lighting Controller.
// Lightweight for iGPUs: uses shared emissive materials, 1 pooled headlight SpotLight, and 1 LineSegments rain buffer.

const KEYFRAMES = [
  { hour: 0, zenith: 0x050817, horizon: 0x1c1438, sunCol: 0x818cf8, fog: 0x0b1024, fogD: 0.0012, sunInt: 0.65, hemiSky: 0x4338ca, hemiGnd: 0x0f172a, hemiInt: 0.58, night: 1.0 },
  { hour: 5.5, zenith: 0x161b47, horizon: 0x8f4f6b, sunCol: 0xffb38a, fog: 0x5c3e59, fogD: 0.00105, sunInt: 0.95, hemiSky: 0x81689d, hemiGnd: 0x241d2e, hemiInt: 0.68, night: 0.65 },
  { hour: 7.0, zenith: 0x2563eb, horizon: 0xfdc689, sunCol: 0xffe4b5, fog: 0xd9c7b8, fogD: 0.0008, sunInt: 1.65, hemiSky: 0x93c5fd, hemiGnd: 0x7c5e42, hemiInt: 0.85, night: 0.1 },
  { hour: 12.5, zenith: 0x1d4ed8, horizon: 0xfde68a, sunCol: 0xfffbeb, fog: 0xd6e6f2, fogD: 0.00062, sunInt: 2.05, hemiSky: 0x93c5fd, hemiGnd: 0x85623d, hemiInt: 0.95, night: 0.0 },
  { hour: 17.75, zenith: 0x261d4a, horizon: 0xf4845f, sunCol: 0xffd180, fog: 0xd9736a, fogD: 0.00095, sunInt: 2.1, hemiSky: 0xffa67a, hemiGnd: 0x2e213d, hemiInt: 0.9, night: 0.2 },
  { hour: 19.5, zenith: 0x0f1030, horizon: 0x5c2c52, sunCol: 0xc084fc, fog: 0x1e1836, fogD: 0.00118, sunInt: 0.9, hemiSky: 0x4f46e5, hemiGnd: 0x111827, hemiInt: 0.65, night: 0.82 },
  { hour: 21.5, zenith: 0x050817, horizon: 0x241642, sunCol: 0x818cf8, fog: 0x0c1026, fogD: 0.00125, sunInt: 0.75, hemiSky: 0x4338ca, hemiGnd: 0x0f172a, hemiInt: 0.6, night: 1.0 },
  { hour: 24, zenith: 0x050817, horizon: 0x1c1438, sunCol: 0x818cf8, fog: 0x0b1024, fogD: 0.0012, sunInt: 0.65, hemiSky: 0x4338ca, hemiGnd: 0x0f172a, hemiInt: 0.58, night: 1.0 }
];

const WEATHER_MODES = {
  clear: { label: "CLEAR", fogMul: 1.0, rainAmount: 0, dustAmount: 0, asphaltRough: 0.86, lightDim: 1.0, skyTint: 0xffffff, lightning: false },
  dust: { label: "KUTCH DUST", fogMul: 1.65, rainAmount: 0, dustAmount: 1.0, asphaltRough: 0.92, lightDim: 0.88, skyTint: 0xe6b87d, lightning: false },
  monsoon: { label: "MONSOON", fogMul: 1.45, rainAmount: 0.45, dustAmount: 0, asphaltRough: 0.34, lightDim: 0.72, skyTint: 0x7c8ea6, lightning: false },
  rain: { label: "HEAVY RAIN", fogMul: 1.9, rainAmount: 1.0, dustAmount: 0, asphaltRough: 0.22, lightDim: 0.58, skyTint: 0x5c6d87, lightning: true }
};

const WEATHER_ORDER = ["clear", "dust", "monsoon", "rain"];

const TIME_PRESETS = [
  { name: "GTA 6 SUNSET", hour: 17.75 },
  { name: "VICE NEON NIGHT", hour: 21.5 },
  { name: "RDR 2 GOLDEN NOON", hour: 12.5 },
  { name: "KUTCH DAWN", hour: 6.2 }
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpHex(c1, c2, t) {
  const r1 = (c1 >> 16) & 255;
  const g1 = (c1 >> 8) & 255;
  const b1 = c1 & 255;
  const r2 = (c2 >> 16) & 255;
  const g2 = (c2 >> 8) & 255;
  const b2 = c2 & 255;
  const r = Math.round(lerp(r1, r2, t));
  const g = Math.round(lerp(g1, g2, t));
  const b = Math.round(lerp(b1, b2, t));
  return (r << 16) | (g << 8) | b;
}

function sampleTimeOfDay(hour) {
  const h = ((hour % 24) + 24) % 24;
  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[KEYFRAMES.length - 1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (h >= KEYFRAMES[i].hour && h <= KEYFRAMES[i + 1].hour) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.001, k1.hour - k0.hour);
  const t = (h - k0.hour) / span;
  // Compute sun direction arc across sky (East at 6h -> Overhead at 12h -> West at 18h)
  const dayRad = ((h - 6) / 12) * Math.PI;
  const sunX = -Math.cos(dayRad) * 0.78;
  const sunY = h >= 5.5 && h <= 18.8 ? Math.max(0.14, Math.sin(dayRad) * 0.85) : 0.48;
  const sunZ = -0.45;
  const len = Math.hypot(sunX, sunY, sunZ) || 1;

  return {
    zenith: lerpHex(k0.zenith, k1.zenith, t),
    horizon: lerpHex(k0.horizon, k1.horizon, t),
    sunCol: lerpHex(k0.sunCol, k1.sunCol, t),
    fog: lerpHex(k0.fog, k1.fog, t),
    fogDensity: lerp(k0.fogD, k1.fogD, t),
    sunInt: lerp(k0.sunInt, k1.sunInt, t),
    hemiSky: lerpHex(k0.hemiSky, k1.hemiSky, t),
    hemiGnd: lerpHex(k0.hemiGnd, k1.hemiGnd, t),
    hemiInt: lerp(k0.hemiInt, k1.hemiInt, t),
    nightFactor: lerp(k0.night, k1.night, t),
    sunDir: [sunX / len, sunY / len, sunZ / len]
  };
}

function formatClock(hour) {
  const h = ((hour % 24) + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function createEnvironmentController({ scene, sunLight, hemiLight, skyUniforms, cloudUniforms = null, waterUniforms, matLib, eventBus }) {
  let hour = 17.75; // Starts at iconic GTA 6 sunset
  let hoursPerSec = 0.04; // 1 full 24h cycle ≈ 10 real-time minutes (smooth ambient drift)
  let timePaused = false;
  let weatherKey = "clear";
  let nightFactor = 0.2;
  let lightningTimer = 6.5;
  let flashIntensity = 0;

  // One pooled headlight SpotLight strictly for the player's active vehicle (iGPU-friendly)
  const headlight = typeof THREE !== "undefined" ? new THREE.SpotLight(0xfff4cc, 0, 58, Math.PI / 5.2, 0.55, 1.3) : null;
  if (headlight) {
    headlight.castShadow = false;
    scene.add(headlight);
    scene.add(headlight.target);
  }

  // Pooled rain streak LineSegments around camera (single draw call!)
  let rainLines = null;
  const RAIN_COUNT = 520;
  const rainOffsets = new Float32Array(RAIN_COUNT * 3);
  if (typeof THREE !== "undefined") {
    const pos = new Float32Array(RAIN_COUNT * 2 * 3);
    for (let i = 0; i < RAIN_COUNT; i++) {
      rainOffsets[i * 3] = ((i * 73.1) % 100) - 50;
      rainOffsets[i * 3 + 1] = ((i * 41.7) % 44);
      rainOffsets[i * 3 + 2] = ((i * 91.3) % 100) - 50;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.42, depthWrite: false });
    rainLines = new THREE.LineSegments(geo, mat);
    rainLines.visible = false;
    rainLines.frustumCulled = false;
    scene.add(rainLines);
  }

  function setHour(nextHour) {
    hour = ((nextHour % 24) + 24) % 24;
  }

  function setWeather(key) {
    if (!WEATHER_MODES[key]) return;
    weatherKey = key;
    if (eventBus) eventBus.emit("weather:changed", { weather: key, info: WEATHER_MODES[key] });
  }

  function cycleWeather() {
    const idx = WEATHER_ORDER.indexOf(weatherKey);
    const next = WEATHER_ORDER[(idx + 1) % WEATHER_ORDER.length];
    setWeather(next);
    return next;
  }

  function step(dt, state, cameraPos) {
    if (!timePaused && !state.isPaused && !state.mapOpen) {
      hour = (hour + hoursPerSec * dt) % 24;
    }

    const tod = sampleTimeOfDay(hour);
    const w = WEATHER_MODES[weatherKey];
    nightFactor = tod.nightFactor;

    // Lightning flash during heavy rain
    if (w.lightning && !state.isPaused && !state.mapOpen) {
      lightningTimer -= dt;
      if (lightningTimer <= 0) {
        flashIntensity = 1.6;
        lightningTimer = 7 + ((Math.floor(hour * 100) * 17) % 11);
        if (eventBus) eventBus.emit("weather:thunder", { intensity: 0.85 });
      }
    }
    flashIntensity *= Math.exp(-8 * dt);

    const fogCol = w.skyTint === 0xffffff ? tod.fog : lerpHex(tod.fog, w.skyTint, 0.45);
    const fogD = tod.fogDensity * w.fogMul;
    if (!scene.fog) scene.fog = new THREE.FogExp2(fogCol, fogD);
    else {
      scene.fog.color.setHex(fogCol);
      scene.fog.density = fogD;
    }

    sunLight.color.setHex(tod.sunCol);
    sunLight.intensity = tod.sunInt * w.lightDim + flashIntensity * 1.4;
    hemiLight.color.setHex(tod.hemiSky);
    hemiLight.groundColor.setHex(tod.hemiGnd);
    hemiLight.intensity = tod.hemiInt * Math.max(0.7, w.lightDim) + flashIntensity * 0.6;

    skyUniforms.uZenith.value.setHex(lerpHex(tod.zenith, w.skyTint, w.skyTint === 0xffffff ? 0 : 0.35));
    skyUniforms.uHorizon.value.setHex(lerpHex(tod.horizon, w.skyTint, w.skyTint === 0xffffff ? 0 : 0.4));
    skyUniforms.uSunCol.value.setHex(tod.sunCol);
    skyUniforms.uSunDir.value.set(...tod.sunDir).normalize();
    if (skyUniforms.uTurbidity) skyUniforms.uTurbidity.value = w.dustAmount > 0 ? 1.85 : w.rainAmount > 0 ? 1.45 : 1.0;
    if (skyUniforms.uNightFactor) skyUniforms.uNightFactor.value = nightFactor;

    if (cloudUniforms) {
      cloudUniforms.uTime.value += dt;
      cloudUniforms.uSunDir.value.set(...tod.sunDir).normalize();
      cloudUniforms.uSunCol.value.setHex(tod.sunCol);
      cloudUniforms.uSkyCol.value.setHex(lerpHex(tod.horizon, w.skyTint, w.skyTint === 0xffffff ? 0 : 0.4));
      cloudUniforms.uNightFactor.value = nightFactor;
      cloudUniforms.uCoverage.value = w.rainAmount > 0 ? 0.68 : w.dustAmount > 0 ? 0.36 : 0.44;
    }

    waterUniforms.uSunDir.value.set(...tod.sunDir).normalize();
    waterUniforms.uSunCol.value.setHex(tod.sunCol);
    waterUniforms.uSkyCol.value.setHex(lerpHex(tod.horizon, w.skyTint, w.skyTint === 0xffffff ? 0 : 0.4));
    if (waterUniforms.uWaveScale) waterUniforms.uWaveScale.value = w.rainAmount > 0 ? 1.45 : w.dustAmount > 0 ? 1.1 : 0.95;

    // Update road wetness & automatic dusk streetlamp emissives
    if (matLib && matLib.MAT) {
      if (matLib.MAT.asphalt) matLib.MAT.asphalt.roughness = w.asphaltRough;
      if (matLib.MAT.lampGlow) matLib.MAT.lampGlow.emissiveIntensity = 0.25 + nightFactor * 1.9 + (w.rainAmount > 0 ? 0.5 : 0);
      if (matLib.MAT.clockFace) matLib.MAT.clockFace.emissiveIntensity = 0.45 + nightFactor * 1.1;
    }

    // Active player vehicle headlight beam
    if (headlight) {
      const active = state.player.inCar && state.activeCar;
      const beamOn = active && (nightFactor > 0.32 || w.rainAmount > 0.3);
      headlight.intensity = beamOn ? Math.min(2.6, 1.2 + nightFactor * 1.4) : 0;
      if (beamOn) {
        const car = state.activeCar;
        const cos = Math.cos(car.angle);
        const sin = Math.sin(car.angle);
        headlight.position.set(car.x + cos * 1.9, car.y + 1.15, car.z + sin * 1.9);
        headlight.target.position.set(car.x + cos * 26, car.y + 0.1, car.z + sin * 26);
      }
    }

    // Rain particle update
    if (rainLines && cameraPos) {
      const activeRain = w.rainAmount > 0;
      rainLines.visible = activeRain;
      if (activeRain) {
        const attr = rainLines.geometry.attributes.position;
        const arr = attr.array;
        const fallSpeed = 38 * (0.6 + w.rainAmount * 0.6);
        const streakLen = 1.6 + w.rainAmount * 1.1;
        const drawCount = Math.floor(RAIN_COUNT * w.rainAmount);
        for (let i = 0; i < RAIN_COUNT; i++) {
          if (i >= drawCount) {
            arr[i * 6 + 1] = -999;
            arr[i * 6 + 4] = -999;
            continue;
          }
          rainOffsets[i * 3 + 1] -= fallSpeed * dt;
          if (rainOffsets[i * 3 + 1] < -4) rainOffsets[i * 3 + 1] += 44;
          const rx = cameraPos.x + rainOffsets[i * 3];
          const ry = cameraPos.y + rainOffsets[i * 3 + 1] - 12;
          const rz = cameraPos.z + rainOffsets[i * 3 + 2];
          arr[i * 6] = rx;
          arr[i * 6 + 1] = ry;
          arr[i * 6 + 2] = rz;
          arr[i * 6 + 3] = rx - 0.18;
          arr[i * 6 + 4] = ry - streakLen;
          arr[i * 6 + 5] = rz;
        }
        attr.needsUpdate = true;
      }
    }

    return { hour, clockLabel: formatClock(hour), weatherKey, weatherLabel: w.label, nightFactor, sunDir: tod.sunDir };
  }

  return {
    setHour,
    setWeather,
    cycleWeather,
    setTimePaused: v => { timePaused = Boolean(v); },
    step,
    getState: () => ({ hour, clockLabel: formatClock(hour), weatherKey, weatherLabel: WEATHER_MODES[weatherKey].label, nightFactor })
  };
}

__exp.sampleTimeOfDay = sampleTimeOfDay;
__exp.formatClock = formatClock;
__exp.createEnvironmentController = createEnvironmentController;
__exp.WEATHER_MODES = WEATHER_MODES;
__exp.WEATHER_ORDER = WEATHER_ORDER;
__exp.TIME_PRESETS = TIME_PRESETS;
  },
  "./src/world/geoProjection.js": function (__exp, __req) {
// WGS84 <-> Local ENU <-> Gandhidham Metro 3D World Coordinate Projection
const DEG = Math.PI / 180;

const GEO_ORIGIN = {
  lat: 23.068487,
  lon: 70.1447557,
  roundaboutEastM: 15.18,
  roundaboutNorthM: -2.65,
  anchorX: 2232,
  anchorZ: 1096,
  metersPerUnit: 0.75
};

const M_PER_DEG_LAT = 110574;
const M_PER_DEG_LON = 111320 * Math.cos(GEO_ORIGIN.lat * DEG);

function latLonToGame(lat, lon) {
  const east_m = (lon - GEO_ORIGIN.lon) * M_PER_DEG_LON;
  const north_m = (lat - GEO_ORIGIN.lat) * M_PER_DEG_LAT;
  return {
    x: GEO_ORIGIN.anchorX + (east_m - GEO_ORIGIN.roundaboutEastM) / GEO_ORIGIN.metersPerUnit,
    z: GEO_ORIGIN.anchorZ - (north_m - GEO_ORIGIN.roundaboutNorthM) / GEO_ORIGIN.metersPerUnit
  };
}

function gameToLatLon(x, z) {
  const east_m = GEO_ORIGIN.roundaboutEastM + (x - GEO_ORIGIN.anchorX) * GEO_ORIGIN.metersPerUnit;
  const north_m = GEO_ORIGIN.roundaboutNorthM - (z - GEO_ORIGIN.anchorZ) * GEO_ORIGIN.metersPerUnit;
  return {
    lat: GEO_ORIGIN.lat + north_m / M_PER_DEG_LAT,
    lon: GEO_ORIGIN.lon + east_m / M_PER_DEG_LON
  };
}

function formatLatLon(x, z) {
  const { lat, lon } = gameToLatLon(x, z);
  return `${lat.toFixed(5)}°N, ${lon.toFixed(5)}°E`;
}

__exp.latLonToGame = latLonToGame;
__exp.gameToLatLon = gameToLatLon;
__exp.formatLatLon = formatLatLon;
__exp.GEO_ORIGIN = GEO_ORIGIN;
  },
  "./src/world/lod.js": function (__exp, __req) {
// Distance-based visibility LOD culling manager with hysteresis (prevents popping during high-speed driving).
const QUALITY_LOD_DIST = {
  low: 290,
  med: 480,
  high: 780
};

function createLODManager({ targets = [], hysteresis = 35 } = {}) {
  let maxDist = QUALITY_LOD_DIST.med;
  let timer = 0;
  let visibleCount = targets.length;

  function setQuality(level) {
    maxDist = QUALITY_LOD_DIST[level] || QUALITY_LOD_DIST.med;
    timer = 0; // Apply on next update
  }

  function update(dt, px, pz, force = false) {
    timer -= dt;
    if (!force && timer > 0) return;
    timer = 0.25; // Lightweight 4 Hz check

    const hideDist = maxDist + hysteresis;
    const showDist = Math.max(40, maxDist - hysteresis);
    const hideSq = hideDist * hideDist;
    const showSq = showDist * showDist;
    let vis = 0;

    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      const dx = t.x - px;
      const dz = t.z - pz;
      const dSq = dx * dx + dz * dz;
      const obj = t.object;
      if (!obj) continue;
      if (obj.visible && dSq > hideSq) {
        obj.visible = false;
      } else if (!obj.visible && dSq < showSq) {
        obj.visible = true;
      }
      if (obj.visible) vis++;
    }
    visibleCount = vis;
  }

  return {
    setQuality,
    update,
    getStats: () => ({ visible: visibleCount, total: targets.length, maxDist })
  };
}

__exp.createLODManager = createLODManager;
  },
  "./src/world/postProcess.js": function (__exp, __req) {
// Unified Post-Processing Pipeline: Velocity Motion Blur + Filmic Color Grading + Soft Bloom
// Renders into an offscreen WebGLRenderTarget BEFORE HTML HUD so all UI/minimap/text stays razor-sharp.

function createPostProcessor(renderer, scene, camera) {
  const gl = renderer.getContext();
  const supportsDepthTex = Boolean(
    renderer.capabilities.isWebGL2 ||
    (gl && (gl.getExtension("WEBGL_depth_texture") || gl.getExtension("WEBKIT_WEBGL_depth_texture")))
  );

  let width = Math.max(2, window.innerWidth);
  let height = Math.max(2, window.innerHeight);

  const rtParams = {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat
  };
  let rt = new THREE.WebGLRenderTarget(width, height, rtParams);
  if (supportsDepthTex) {
    rt.depthTexture = new THREE.DepthTexture(width, height);
    rt.depthTexture.type = THREE.UnsignedShortType;
  }

  const prevViewProj = new THREE.Matrix4();
  const currViewProj = new THREE.Matrix4();
  const invViewProj = new THREE.Matrix4();
  let hasPrev = false;

  const uniforms = {
    tDiffuse: { value: rt.texture },
    tDepth: { value: rt.depthTexture || null },
    uHasDepth: { value: supportsDepthTex ? 1.0 : 0.0 },
    uTexelSize: { value: new THREE.Vector2(1 / width, 1 / height) },
    uPrevViewProj: { value: prevViewProj },
    uInvViewProj: { value: invViewProj },
    uBlurStrength: { value: 0.35 },
    uBlurSamples: { value: 5 },
    uMotionEnabled: { value: 1.0 },
    uGradingEnabled: { value: 1.0 },
    uBloomStrength: { value: 0.22 },
    uExposure: { value: 1.04 },
    uContrast: { value: 1.08 },
    uSaturation: { value: 1.06 },
    uWarmth: { value: 0.03 }
  };

  const quadScene = new THREE.Scene();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadMat = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform sampler2D tDepth;
      uniform float uHasDepth;
      uniform vec2 uTexelSize;
      uniform mat4 uPrevViewProj;
      uniform mat4 uInvViewProj;
      uniform float uBlurStrength;
      uniform float uBlurSamples;
      uniform float uMotionEnabled;
      uniform float uGradingEnabled;
      uniform float uBloomStrength;
      uniform float uExposure;
      uniform float uContrast;
      uniform float uSaturation;
      uniform float uWarmth;
      varying vec2 vUv;

      vec3 acesFilmic(vec3 x) {
        float a = 2.51;
        float b = 0.03;
        float c = 2.43;
        float d = 0.59;
        float e = 0.14;
        return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
      }

      void main() {
        vec3 col = texture2D(tDiffuse, vUv).rgb;

        // 1. Velocity-based Camera/Vehicle Motion Blur
        if (uMotionEnabled > 0.5 && uHasDepth > 0.5 && uBlurStrength > 0.005) {
          float z = texture2D(tDepth, vUv).r;
          vec4 ndc = vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
          vec4 worldPos = uInvViewProj * ndc;
          worldPos /= max(worldPos.w, 0.0001);
          vec4 prevClip = uPrevViewProj * worldPos;
          vec2 prevUv = (prevClip.xy / max(prevClip.w, 0.0001)) * 0.5 + 0.5;
          vec2 vel = (vUv - prevUv) * uBlurStrength;
          // Clamp max blur so high-speed driving stays readable
          float maxVel = 0.018;
          float len = length(vel);
          if (len > maxVel) vel *= maxVel / len;
          if (len > 0.0006) {
            int samples = int(clamp(uBlurSamples, 2.0, 8.0));
            vec3 acc = col;
            for (int i = 1; i < 8; i++) {
              if (i >= samples) break;
              float f = (float(i) / float(samples - 1)) - 0.5;
              acc += texture2D(tDiffuse, clamp(vUv + vel * f, 0.001, 0.999)).rgb;
            }
            col = acc / float(samples);
          }
        }

        // 2. Subtle Highlight Bloom + Cinematic Color Grading
        if (uGradingEnabled > 0.5) {
          if (uBloomStrength > 0.01) {
            vec2 off = uTexelSize * 3.0;
            vec3 b = (
              texture2D(tDiffuse, vUv + vec2(off.x, 0.0)).rgb +
              texture2D(tDiffuse, vUv - vec2(off.x, 0.0)).rgb +
              texture2D(tDiffuse, vUv + vec2(0.0, off.y)).rgb +
              texture2D(tDiffuse, vUv - vec2(0.0, off.y)).rgb
            ) * 0.25;
            float lumB = dot(b, vec3(0.2126, 0.7152, 0.0722));
            col += max(b - 0.72, 0.0) * smoothstep(0.65, 1.0, lumB) * uBloomStrength;
          }

          col *= uExposure;
          // Warm/cool white balance shift
          col.r *= (1.0 + uWarmth);
          col.b *= (1.0 - uWarmth * 0.85);

          // Filmic contrast + saturation
          col = (col - 0.5) * uContrast + 0.5;
          float luma = dot(max(col, 0.0), vec3(0.2126, 0.7152, 0.0722));
          col = mix(vec3(luma), col, uSaturation);
          col = acesFilmic(max(col, 0.0));

          // Gentle cinematic vignette
          vec2 d = vUv - 0.5;
          col *= 1.0 - dot(d, d) * 0.18;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadMat);
  quadScene.add(quad);

  function setSize(w, h) {
    width = Math.max(2, Math.floor(w));
    height = Math.max(2, Math.floor(h));
    rt.setSize(width, height);
    uniforms.uTexelSize.value.set(1 / width, 1 / height);
  }

  function render({ speedRatio = 0, motionBlur = true, colorGrading = true, blurSamples = 5, bloomStrength = 0.22, warmth = 0.03, exposure = 1.04 } = {}) {
    if (!colorGrading && !motionBlur) {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      hasPrev = false;
      return;
    }

    camera.updateMatrixWorld();
    currViewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    invViewProj.copy(currViewProj).invert();
    if (!hasPrev) {
      prevViewProj.copy(currViewProj);
      hasPrev = true;
    }

    uniforms.uMotionEnabled.value = motionBlur ? 1.0 : 0.0;
    uniforms.uGradingEnabled.value = colorGrading ? 1.0 : 0.0;
    uniforms.uBlurStrength.value = 0.12 + Math.min(1.0, speedRatio) * 0.42;
    uniforms.uBlurSamples.value = blurSamples;
    uniforms.uBloomStrength.value = bloomStrength;
    uniforms.uWarmth.value = warmth;
    uniforms.uExposure.value = exposure;

    renderer.setRenderTarget(rt);
    renderer.clear();
    renderer.render(scene, camera);

    renderer.setRenderTarget(null);
    renderer.render(quadScene, quadCam);

    prevViewProj.copy(currViewProj);
  }

  function dispose() {
    rt.dispose();
    quadMat.dispose();
    quad.geometry.dispose();
  }

  return { setSize, render, dispose, uniforms };
}

__exp.createPostProcessor = createPostProcessor;
  },
  "./src/world/roadGraph.js": function (__exp, __req) {
// Authoritative road network graph (meters) & unified POI catalog aligned with map-2d/map-data.js.
const { TILE_M } = __req("./src/core/config.js");

const POI_STYLE = {
  safehouse: { color: "#5ce67e", hex: 0x5ce67e, icon: "H", label: "Safehouse" },
  weapon: { color: "#ff5c7a", hex: 0xff5c7a, icon: "W", label: "Ammu-Nation" },
  garage: { color: "#32e6ff", hex: 0x32e6ff, icon: "G", label: "Mod Garage" },
  heist: { color: "#ffb84d", hex: 0xffb84d, icon: "$", label: "Heist / Raid" },
  race: { color: "#ff4fd8", hex: 0xff4fd8, icon: "R", label: "Street / Dirt Race" }
};

// All 12 POIs from map-2d/map-data.js calibrated to the 240x135 tilemap (dry, accessible coordinates).
const RAW_POIS = [
  { id: "sh_gandhidham", name: "Oslo Safehouse", type: "safehouse", district: "Gandhidham", c: 138, r: 62, desc: "Penthouse apartment near Oslo Circle with 2-car garage." },
  { id: "sh_adipur", name: "Adipur Villa Safehouse", type: "safehouse", district: "Adipur", c: 96, r: 78, desc: "Quiet suburban safehouse in Adipur Sector." },
  { id: "sh_anjar", name: "Anjar Courtyard Safehouse", type: "safehouse", district: "Anjar", c: 42, r: 42, desc: "Historic haveli hideout in Old Anjar." },
  { id: "sh_shinay", name: "Shinay Lake Cabin", type: "safehouse", district: "Shinay", c: 73, r: 94, desc: "Lakeside off-grid stash house overlooking Shinay Lake." },

  { id: "ammu_gdm", name: "Ammu-Nation (Gandhidham)", type: "weapon", district: "Gandhidham", c: 154, r: 66, desc: "Primary weapons & armor dealer." },
  { id: "ammu_anjar", name: "Ammu-Nation (GIDC Anjar)", type: "weapon", district: "GIDC", c: 75, r: 34, desc: "Industrial black-market arms shop." },

  { id: "gar_gdm", name: "Tagore Customs Garage", type: "garage", district: "Gandhidham", c: 126, r: 66, desc: "Vehicle tuning, respray & wanted-level clear." },
  { id: "gar_adipur", name: "Adipur Mod Shop", type: "garage", district: "Adipur", c: 84, r: 66, desc: "Street tuner & repair bay." },

  { id: "heist_port", name: "Kandla Container Heist", type: "heist", district: "Kandla Port", c: 164, r: 92, desc: "Major dockyard heist: intercept smuggled cargo at Berth 7." },
  { id: "heist_airport", name: "IXY Airfield Raid", type: "heist", district: "Kandla Airport", c: 132, r: 37, desc: "Steal a twin-prop aircraft from the Kandla runway." },

  { id: "race_shinay", name: "Shinay Dam Dirt Circuit", type: "race", district: "Shinay", c: 72, r: 105, desc: "4x4 & dirtbike off-road time trial around Shinay Lake." },
  { id: "race_tagore", name: "Tagore Midnight Sprint", type: "race", district: "Adipur", c: 104, r: 68, desc: "High-speed street race from Adipur to Oslo Circle." }
];

function tilesToMeters(pts) {
  return pts.map(([c, r]) => ({ x: c * TILE_M, z: r * TILE_M, c, r }));
}

function createRoadGraph(world, collision = null) {
  const vp = world.VECTOR_PATHS;

  const roads = [
    { id: "tagore_road", name: "Tagore Road", kind: "arterial", width: 22, points: tilesToMeters(vp.tagoreRoad) },
    { id: "nh41_highway", name: "NH-41 / NH-8A Expressway", kind: "highway", width: 18, points: tilesToMeters(vp.nh41Highway) },
    { id: "anjar_adipur_road", name: "Anjar–Adipur–Shinay Hwy", kind: "highway", width: 14, points: tilesToMeters(vp.anjarAdipurRoad) }
  ];

  const railways = [
    { id: "rail_loop", name: "Kutch Broad-Gauge Line", points: tilesToMeters(vp.railLoop) },
    { id: "port_rail_spur", name: "Kandla Port Cargo Spur", points: tilesToMeters(vp.portRailSpur) }
  ];

  // Build straight navigable graph segments (ready for M5 Traffic AI & M10 A* GPS routing)
  const nodes = [];
  const edges = [];
  for (const road of roads) {
    let prevNodeId = null;
    for (let i = 0; i < road.points.length; i++) {
      const p = road.points[i];
      const nodeId = `${road.id}_${i}`;
      nodes.push({ id: nodeId, roadId: road.id, x: p.x, z: p.z });
      if (prevNodeId !== null) {
        const prev = nodes[nodes.length - 2];
        const length = Math.hypot(p.x - prev.x, p.z - prev.z);
        edges.push({ from: prevNodeId, to: nodeId, roadId: road.id, kind: road.kind, width: road.width, length });
      }
      prevNodeId = nodeId;
    }
  }

  // Convert POIs to unified meter coords and snap onto nearest dry land outside buildings
  const pois = RAW_POIS.map(p => {
    let x = p.c * TILE_M;
    let z = p.r * TILE_M;
    if (collision) {
      [x, z] = collision.findSafeLandNear(x, z, 2.2, 8);
    }
    return { ...p, x, z, style: POI_STYLE[p.type] };
  });

  function nearestRoadPoint(wx, wz) {
    let best = null;
    let bestDistSq = Infinity;
    for (const road of roads) {
      for (let i = 0; i < road.points.length - 1; i++) {
        const a = road.points[i];
        const b = road.points[i + 1];
        const vx = b.x - a.x;
        const vz = b.z - a.z;
        const lenSq = vx * vx + vz * vz;
        const t = lenSq > 0 ? Math.max(0, Math.min(1, ((wx - a.x) * vx + (wz - a.z) * vz) / lenSq)) : 0;
        const px = a.x + vx * t;
        const pz = a.z + vz * t;
        const dSq = (wx - px) * (wx - px) + (wz - pz) * (wz - pz);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          best = { roadId: road.id, roadName: road.name, x: px, z: pz, dist: Math.sqrt(dSq) };
        }
      }
    }
    return best;
  }

  function snapPt(x, z, radius = 2.6) {
    if (!collision) return { x, z };
    if (!collision.isBlocked(x, z, radius)) return { x, z };
    const [sx, sz] = collision.findSafeLandNear(x, z, radius, 6);
    return { x: sx, z: sz };
  }

  function buildCircularLoop(cx, cz, radius, segments = 12, clockwise = true) {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const t = clockwise ? i / segments : -i / segments;
      const a = t * Math.PI * 2;
      const p = snapPt(cx + Math.cos(a) * radius, cz + Math.sin(a) * radius, 2.8);
      pts.push(p);
    }
    return pts;
  }

  function buildRectLoop(c0, r0, c1, r1, laneOffM = 4.2) {
    // Clockwise perimeter (+X right, +Z down => inner block stays on driver's RIGHT = Indian left-hand traffic!)
    const x0 = c0 * TILE_M - laneOffM;
    const x1 = c1 * TILE_M + laneOffM;
    const z0 = r0 * TILE_M - laneOffM;
    const z1 = r1 * TILE_M + laneOffM;
    return [
      { x: x0, z: z0 },
      { x: (x0 + x1) * 0.5, z: z0 },
      { x: x1, z: z0 },
      { x: x1, z: (z0 + z1) * 0.5 },
      { x: x1, z: z1 },
      { x: (x0 + x1) * 0.5, z: z1 },
      { x: x0, z: z1 },
      { x: x0, z: (z0 + z1) * 0.5 }
    ].map(p => snapPt(p.x, p.z, 2.6));
  }

  function buildOsloRoundaboutWaypoints(radius = 15.5, segments = 16) {
    const cx = 144 * TILE_M;
    const cz = 68 * TILE_M;
    const pts = [];
    // Clockwise looking from above = true Indian left-hand roundabout circulation (central island stays on driver's RIGHT)
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push({ x: cx + Math.cos(a) * radius, z: cz + Math.sin(a) * radius });
    }
    return pts;
  }

  // Authoritative Tagore Road geometry & Indian left-hand traffic loops
  const tagoreZ = 68 * TILE_M;
  const laneOff = 5.8;
  const osloX = 144 * TILE_M;
  const anjarCx = vp.anjarCenter[0] * TILE_M;
  const anjarCz = vp.anjarCenter[1] * TILE_M;

  // Signalized intersections along Tagore Road (EW traffic stops cleanly before stopLineDist on Red/Yellow)
  const intersections = [
    {
      id: "adipur_tagore_jct",
      name: "Adipur Gandhi Samadhi Jn",
      x: 104 * TILE_M,
      z: tagoreZ,
      boxHalfX: 11.5,
      boxHalfZ: 13.0,
      stopLineDist: 16.5,
      crosswalkOffset: 14.5,
      cycleOffset: 0,
      greenEW: 12,
      yellowEW: 2.5,
      allRed: 1.5,
      greenNS: 8,
      yellowNS: 2.0
    },
    {
      id: "sector_market_jct",
      name: "Sector Market / Tagore Jn",
      x: 132 * TILE_M,
      z: tagoreZ,
      boxHalfX: 11.5,
      boxHalfZ: 13.0,
      stopLineDist: 16.5,
      crosswalkOffset: 14.5,
      cycleOffset: 11,
      greenEW: 11,
      yellowEW: 2.5,
      allRed: 1.5,
      greenNS: 8.5,
      yellowNS: 2.0
    },
    {
      id: "banking_circle_jct",
      name: "Banking Circle / Market Jn",
      x: 152 * TILE_M,
      z: tagoreZ,
      boxHalfX: 11.5,
      boxHalfZ: 13.0,
      stopLineDist: 16.5,
      crosswalkOffset: 14.5,
      cycleOffset: 6,
      greenEW: 11.5,
      yellowEW: 2.5,
      allRed: 1.5,
      greenNS: 8,
      yellowNS: 2.0
    }
  ];

  // Oslo Circle roundabout yield-to-circulating zone
  const roundaboutZone = {
    id: "oslo_roundabout",
    x: osloX,
    z: tagoreZ,
    innerR: 9.2,
    outerR: 22.0,
    entryR: 30.0
  };

  // Multi-district traffic loops across Gandhidham, Adipur, Anjar, GIDC & Shinay
  const trafficLoops = [
    {
      id: "oslo_roundabout",
      district: "Gandhidham",
      speedLimit: 11,
      points: buildOsloRoundaboutWaypoints(15.5, 16)
    },
    {
      id: "tagore_corridor",
      district: "Gandhidham",
      speedLimit: 18,
      // Eastbound north lane -> Oslo north curve -> Eastbound to flyover underpass -> U-turn loop -> Westbound south lane -> Adipur return
      points: [
        { x: 76 * TILE_M, z: tagoreZ - laneOff },
        { x: 104 * TILE_M, z: tagoreZ - laneOff },
        { x: 112 * TILE_M, z: tagoreZ - laneOff },
        { x: 132 * TILE_M, z: tagoreZ - laneOff },
        { x: 138 * TILE_M, z: tagoreZ - laneOff },
        { x: 142.4 * TILE_M, z: tagoreZ - 14.2 },
        { x: 144 * TILE_M, z: tagoreZ - 15.5 },
        { x: 145.6 * TILE_M, z: tagoreZ - 14.2 },
        { x: 148 * TILE_M, z: tagoreZ - laneOff },
        { x: 152 * TILE_M, z: tagoreZ - laneOff },
        { x: 173 * TILE_M, z: tagoreZ - laneOff },
        { x: 174.5 * TILE_M, z: tagoreZ },
        { x: 173 * TILE_M, z: tagoreZ + laneOff },
        { x: 152 * TILE_M, z: tagoreZ + laneOff },
        { x: 148 * TILE_M, z: tagoreZ + laneOff },
        { x: 145.6 * TILE_M, z: tagoreZ + 14.2 },
        { x: 144 * TILE_M, z: tagoreZ + 15.5 },
        { x: 142.4 * TILE_M, z: tagoreZ + 14.2 },
        { x: 138 * TILE_M, z: tagoreZ + laneOff },
        { x: 132 * TILE_M, z: tagoreZ + laneOff },
        { x: 112 * TILE_M, z: tagoreZ + laneOff },
        { x: 104 * TILE_M, z: tagoreZ + laneOff },
        { x: 76 * TILE_M, z: tagoreZ + laneOff },
        { x: 75 * TILE_M, z: tagoreZ }
      ]
    },
    {
      id: "adipur_sector_loop",
      district: "Adipur",
      speedLimit: 14,
      points: buildRectLoop(78, 56, 102, 74, 4.0)
    },
    {
      id: "anjar_ring_loop",
      district: "Anjar",
      speedLimit: 12,
      points: buildCircularLoop(anjarCx, anjarCz, 12 * TILE_M, 14, true)
    },
    {
      id: "gidc_industrial_loop",
      district: "GIDC",
      speedLimit: 15,
      points: buildRectLoop(71, 25, 85, 37, 3.8)
    },
    {
      id: "shinay_dam_loop",
      district: "Shinay",
      speedLimit: 14,
      points: buildRectLoop(73, 98, 82, 110, 3.2)
    }
  ];

  // Brick footpath sidewalk lanes flanking Tagore Road (outside kerbs, ±14.2m)
  const sidewalkPaths = [
    { id: "tagore_north_walk", district: "Gandhidham", z: tagoreZ - 14.2, minX: 77 * TILE_M, maxX: 140 * TILE_M },
    { id: "tagore_south_walk", district: "Gandhidham", z: tagoreZ + 14.2, minX: 77 * TILE_M, maxX: 140 * TILE_M },
    { id: "tagore_east_north_walk", district: "Gandhidham", z: tagoreZ - 14.2, minX: 147 * TILE_M, maxX: 174 * TILE_M },
    { id: "tagore_east_south_walk", district: "Gandhidham", z: tagoreZ + 14.2, minX: 147 * TILE_M, maxX: 174 * TILE_M }
  ];

  // Signal-controlled north-south crosswalks across Tagore Road at each signalized intersection
  const crosswalks = intersections.map(jct => ({
    id: `${jct.id}_xwalk`,
    intersectionId: jct.id,
    x: jct.x,
    northZ: tagoreZ - 14.2,
    southZ: tagoreZ + 14.2,
    halfWidth: 2.2
  }));

  // Multi-district pedestrian patrol zones (used to populate & recycle pedestrians around the player)
  const pedZones = [
    { id: "oslo_plaza", district: "Gandhidham", kind: "ring", cx: osloX, cz: tagoreZ, r: 21.0, spread: 1.5, weight: 3 },
    { id: "gdm_market_north", district: "Gandhidham", kind: "box", cx: 149 * TILE_M, cz: 62 * TILE_M, rx: 14 * TILE_M, rz: 4 * TILE_M, weight: 2 },
    { id: "gdm_sector_south", district: "Gandhidham", kind: "box", cx: 132 * TILE_M, cz: 74 * TILE_M, rx: 14 * TILE_M, rz: 4 * TILE_M, weight: 2 },
    { id: "adipur_center", district: "Adipur", kind: "box", cx: 92 * TILE_M, cz: 64 * TILE_M, rx: 14 * TILE_M, rz: 10 * TILE_M, weight: 2 },
    { id: "anjar_old_town", district: "Anjar", kind: "ring", cx: anjarCx, cz: anjarCz, r: 9.5 * TILE_M, spread: 14, weight: 2 },
    { id: "gidc_frontage", district: "GIDC", kind: "box", cx: 77 * TILE_M, cz: 34 * TILE_M, rx: 9 * TILE_M, rz: 5 * TILE_M, weight: 1 },
    { id: "shinay_promenade", district: "Shinay", kind: "box", cx: 74 * TILE_M, cz: 100 * TILE_M, rx: 6 * TILE_M, rz: 9 * TILE_M, weight: 1 },
    { id: "kandla_port_apron", district: "Kandla Port", kind: "box", cx: 164 * TILE_M, cz: 92 * TILE_M, rx: 9 * TILE_M, rz: 5 * TILE_M, weight: 1 }
  ];

  return {
    roads,
    railways,
    nodes,
    edges,
    pois,
    intersections,
    roundaboutZone,
    trafficLoops,
    sidewalkPaths,
    crosswalks,
    pedZones,
    anjarCenter: { x: anjarCx, z: anjarCz },
    nearestRoadPoint
  };
}

__exp.createRoadGraph = createRoadGraph;
__exp.POI_STYLE = POI_STYLE;
  },
  "./src/world/trafficLights.js": function (__exp, __req) {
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

function createTrafficLightSystem({ intersections = [] } = {}) {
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

__exp.createTrafficLightSystem = createTrafficLightSystem;
  },
  "./src/world/worldData.js": function (__exp, __req) {
// Unified meter-scale adapter over window.GAME_WORLD (game-3d/world-data.js).
// Standardizes all gameplay and rendering coordinates to 1 world unit = 1 meter (TILE_M = 16).
const { TILE_M } = __req("./src/core/config.js");
const { sampleTerrainField } = __req("./src/world/terrainNoise.js");

function createWorldAdapter(rawWorld) {
  if (!rawWorld) throw new Error("window.GAME_WORLD is not defined");

  const { COLS, ROWS, TILE_SIZE, tiles, buildings, VECTOR_PATHS } = rawWorld;
  const WORLD_W = COLS * TILE_M;
  const WORLD_D = ROWS * TILE_M;
  const LEGACY_TO_M = TILE_M / TILE_SIZE;

  // Convert building footprints to unified meter-scale descriptors (centered OBB metadata included).
  const buildingsM = buildings.map((b, idx) => {
    const w = b.tw * TILE_M;
    const d = b.th * TILE_M;
    const cx = (b.tx + b.tw * 0.5) * TILE_M;
    const cz = (b.ty + b.th * 0.5) * TILE_M;
    return {
      ...b,
      idx,
      cx,
      cz,
      w,
      d,
      // Visual geometry uses 0.88 of tile footprint for solid buildings; keep collider matched closely.
      colHalfW: w * 0.45,
      colHalfD: d * 0.45,
      rotY: b.rotY || 0
    };
  });

  function tileAt(wx, wz) {
    const c = Math.floor(wx / TILE_M);
    const r = Math.floor(wz / TILE_M);
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return 2; // Ocean out of bounds
    return tiles[r][c];
  }

  function isWater(wx, wz) {
    return tileAt(wx, wz) === 2;
  }

  function getDistrictAt(wx, wz) {
    return rawWorld.getDistrictAt(wx / LEGACY_TO_M, wz / LEGACY_TO_M);
  }

  function getTerrainHeight(c, r) {
    const ci = Math.max(0, Math.min(COLS - 1, Math.round(c)));
    const ri = Math.max(0, Math.min(ROWS - 1, Math.round(r)));
    const t = tiles[ri][ci];
    if (t === 2) return -2.6;
    if (t === 8) return 0.14;
    if (t === 4 || t === 5 || t === 6 || t === 7) return 0.48;
    const neHill =
      ci > 175 && ri > 20 && ri < 66
        ? 4.2 * Math.sin((ci - 175) * 0.08) * Math.sin((ri - 20) * 0.07)
        : 0;
    const field = sampleTerrainField(c, r);
    return 0.56 + Math.max(0, field.elevation * 0.95 + neHill);
  }

  function vertexHeight(vc, vr) {
    let hSum = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        hSum += getTerrainHeight(vc + dc, vr + dr);
      }
    }
    return hSum / 9;
  }

  function surfaceHeightAt(wx, wz) {
    const gx = Math.max(0, Math.min(COLS, wx / TILE_M));
    const gz = Math.max(0, Math.min(ROWS, wz / TILE_M));
    const x0 = Math.floor(gx);
    const z0 = Math.floor(gz);
    const x1 = Math.min(COLS, x0 + 1);
    const z1 = Math.min(ROWS, z0 + 1);
    const fx = gx - x0;
    const fz = gz - z0;
    const h00 = vertexHeight(x0, z0);
    const h10 = vertexHeight(x1, z0);
    const h01 = vertexHeight(x0, z1);
    const h11 = vertexHeight(x1, z1);
    return (h00 * (1 - fx) + h10 * fx) * (1 - fz) + (h01 * (1 - fx) + h11 * fx) * fz;
  }

  function groundY(wx, wz) {
    return Math.max(0.48, surfaceHeightAt(wx, wz) + 0.08);
  }

  function findNearestBuilding(wx, wz) {
    let nearest = null;
    let bestSq = Infinity;
    for (const b of buildingsM) {
      const dx = b.cx - wx;
      const dz = b.cz - wz;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestSq) {
        bestSq = dSq;
        nearest = b;
      }
    }
    return nearest;
  }

  return {
    COLS,
    ROWS,
    TILE_M,
    WORLD_W,
    WORLD_D,
    tiles,
    buildings: buildingsM,
    rawBuildings: buildings,
    VECTOR_PATHS,
    tileAt,
    isWater,
    getDistrictAt,
    getTerrainHeight,
    vertexHeight,
    surfaceHeightAt,
    groundY,
    findNearestBuilding
  };
}

__exp.createWorldAdapter = createWorldAdapter;
  },
  "./src/main.js": function (__exp, __req) {
// Gandhidham Metro 3D — Milestone 2 Modular Bootstrap
// Unified world scale (1 unit = 1m), shared PBR materials, 3D roads/flyover ramps, instanced foliage, dynamic vector map.
const { createCharacterFactory } = __req("./src/assets/characters.js");
const { createMaterialLibrary } = __req("./src/assets/materials.js");
const { GANDHIDHAM_CITY_DB } = __req("./src/data/cityDatabase.js");
const { createAudioEngine } = __req("./src/core/audio.js");
const { createCameraController } = __req("./src/core/camera.js");
const {
  ATMOSPHERE_PRESETS,
  CAM_MODES,
  FIXED_DT,
  MAX_FRAME_DT,
  MAX_SUBSTEPS,
  PLAYER_RADIUS_M,
  QUALITY_LEVELS,
  TILE_M
} = __req("./src/core/config.js");
const { createEventBus } = __req("./src/core/eventBus.js");
const { createInputManager } = __req("./src/core/input.js");
const { createSaveManager } = __req("./src/core/saveManager.js");
const { createGameState } = __req("./src/core/state.js");
const { createPedestrianAI } = __req("./src/entities/pedestrianAI.js");
const { createPlayerController } = __req("./src/entities/player.js");
const { createPoliceAI } = __req("./src/entities/policeAI.js");
const { createTrafficAI } = __req("./src/entities/trafficAI.js");
const { createVehicleSystem } = __req("./src/entities/vehicleSystem.js");
const { createCombatSystem } = __req("./src/gameplay/combat.js");
const { createEconomySystem, formatINR } = __req("./src/gameplay/economy.js");
const { createInteriorManager } = __req("./src/gameplay/interiors.js");
const { createMissionManager } = __req("./src/gameplay/missions.js");
const { createHudController } = __req("./src/ui/hud.js");
const { createShopModal } = __req("./src/ui/menus.js");
const { createMinimapRenderer } = __req("./src/ui/minimap.js");
const { createPromptController } = __req("./src/ui/notifications.js");
const { createPerfOverlay } = __req("./src/ui/perfOverlay.js");
const { buildWorld3D } = __req("./src/world/builder.js");
const { createCollisionWorld } = __req("./src/world/collision.js");
const { createEnvironmentController, TIME_PRESETS, WEATHER_MODES } = __req("./src/world/environment.js");
const { formatLatLon } = __req("./src/world/geoProjection.js");
const { createLODManager } = __req("./src/world/lod.js");
const { createPostProcessor } = __req("./src/world/postProcess.js");
const { createRoadGraph } = __req("./src/world/roadGraph.js");
const { createTrafficLightSystem } = __req("./src/world/trafficLights.js");
const { createWorldAdapter } = __req("./src/world/worldData.js");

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

  }
  };
  const __cache = {};
  function __req(id) {
    if (__cache[id]) return __cache[id];
    const mod = __mods[id];
    if (!mod) throw new Error("Missing bundled module: " + id);
    const exp = {};
    __cache[id] = exp;
    mod(exp, __req);
    return exp;
  }
  __req("./src/main.js");
})();
