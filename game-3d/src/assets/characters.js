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

export function createCharacterFactory() {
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
