// splendor-3d.js — Detailed Hero Honda Splendor+ 3D Model for Gandhidham Metro 3D
// Compatible with Three.js r147+ | Returns { group, wheels, steering, headlight }

window.SPLENDOR_3D = (function () {
  function makePlateTex(text = "GJ-12\nK 4521") {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 120);
    // Blue IND strip
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(8, 8, 28, 112);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("IND", 22, 72);
    // Registration digits
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 36px Arial, sans-serif";
    const lines = text.split("\n");
    ctx.fillText(lines[0], 142, 54);
    ctx.fillText(lines[1] || "", 142, 98);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeTankDecalTex(baseHex = "#0f172a", stripe1 = "#dc2626", stripe2 = "#cbd5e1") {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 256);
    // Signature Splendor+ dual diagonal stripes
    ctx.fillStyle = stripe2;
    ctx.beginPath();
    ctx.moveTo(40, 170); ctx.lineTo(470, 95); ctx.lineTo(470, 122); ctx.lineTo(40, 198);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = stripe1;
    ctx.beginPath();
    ctx.moveTo(40, 145); ctx.lineTo(470, 72); ctx.lineTo(470, 92); ctx.lineTo(40, 166);
    ctx.closePath(); ctx.fill();
    // Side badge text
    ctx.fillStyle = "#f8fafc";
    ctx.font = "italic bold 38px Arial, sans-serif";
    ctx.fillText("Hero", 300, 210);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function add(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, cast = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function buildAlloyWheel(radius, tireTube, tireMat, alloyMat, drumMat) {
    const wg = new THREE.Group();
    // Rubber Tire
    add(wg, new THREE.TorusGeometry(radius, tireTube, 12, 28), tireMat, 0, 0, 0);
    // Rim Band
    add(wg, new THREE.TorusGeometry(radius - tireTube * 0.68, 0.04, 8, 24), alloyMat, 0, 0, 0);
    // 5-Spoke Splendor+ Alloy Design
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      add(wg, new THREE.BoxGeometry(0.055, radius * 1.65, 0.045), alloyMat, 0, 0, 0, 0, 0, a);
    }
    // Center Brake Drum Hub
    add(wg, new THREE.CylinderGeometry(0.16, 0.16, 0.14, 14), drumMat, 0, 0, 0, Math.PI / 2, 0, 0);
    return wg;
  }

  /**
   * Builds a 3D Hero Splendor+ oriented facing +X (matching index.html vehicle physics).
   * @param {Object} opts - { color: "#0f172a", stripeColor: "#dc2626", plate: "GJ-12\nK 4521" }
   */
  function buildSplendor3D(opts = {}) {
    const bodyHex = opts.color !== undefined ? opts.color : "#111827";
    const stripeHex = opts.stripeColor || "#dc2626";
    const plateText = opts.plate || "GJ-12\nK 4521";

    const g = new THREE.Group();

    // --- Materials ---
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: bodyHex,
      roughness: 0.22,
      metalness: 0.45,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12
    });
    const tankMat = new THREE.MeshPhysicalMaterial({
      map: makeTankDecalTex(bodyHex, stripeHex, "#cbd5e1"),
      roughness: 0.2,
      metalness: 0.35,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1
    });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.14 });
    const engineMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.72, roughness: 0.38 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55, roughness: 0.5 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.02 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.92, metalness: 0.02 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.4, roughness: 0.15 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.1, roughness: 0.2 });
    const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.5, roughness: 0.3 });
    const plateMat = new THREE.MeshStandardMaterial({ map: makePlateTex(plateText), roughness: 0.4 });

    // --- 1. Rear & Front Alloy Wheels (Y = 0.52 sits cleanly on road surface) ---
    const wheelRadius = 0.44;
    const tireTube = 0.095;
    const wheelY = wheelRadius + tireTube * 0.9; // ~0.525
    const frontWheel = buildAlloyWheel(wheelRadius, tireTube, tireMat, darkMetalMat, engineMat);
    frontWheel.position.set(1.05, wheelY, 0);
    g.add(frontWheel);

    const rearWheel = buildAlloyWheel(wheelRadius, tireTube, tireMat, darkMetalMat, engineMat);
    rearWheel.position.set(-1.02, wheelY, 0);
    g.add(rearWheel);

    // --- 2. Chassis, Tubular Frame & 97.2cc Sloper Engine Block ---
    add(g, new THREE.BoxGeometry(1.15, 0.12, 0.22), darkMetalMat, -0.05, 0.62, 0); // Lower cradle
    // Engine crankcase + finned horizontal cylinder
    add(g, new THREE.BoxGeometry(0.56, 0.42, 0.38), engineMat, -0.08, 0.66, 0);
    add(g, new THREE.CylinderGeometry(0.16, 0.16, 0.44, 12), darkMetalMat, -0.1, 0.68, 0.02, Math.PI / 2, 0, 0);
    // Horizontal finned cylinder head facing forward
    add(g, new THREE.BoxGeometry(0.32, 0.24, 0.28), engineMat, 0.26, 0.72, 0, 0, 0, 0.22);
    // Kick starter & footpeg bar
    add(g, new THREE.CylinderGeometry(0.025, 0.025, 0.78, 8), darkMetalMat, -0.06, 0.52, 0, Math.PI / 2, 0, 0);
    // Dual rear shock absorbers (chrome springs)
    for (const sz of [-0.19, 0.19]) {
      add(g, new THREE.CylinderGeometry(0.042, 0.042, 0.68, 8), chromeMat, -0.82, 0.82, sz, 0, 0, -0.45);
      // Swingarm
      add(g, new THREE.BoxGeometry(0.72, 0.065, 0.05), darkMetalMat, -0.68, 0.54, sz * 0.92);
    }
    // Classic Left-Side Saree Guard (very authentic Indian commuter detail)
    add(g, new THREE.BoxGeometry(0.48, 0.26, 0.025), darkMetalMat, -0.96, 0.84, -0.24, 0, 0, 0.1);

    // --- 3. Iconic Long Chrome Exhaust with Black Heat Shield (Right Side) ---
    add(g, new THREE.CylinderGeometry(0.045, 0.045, 0.62, 10), chromeMat, 0.22, 0.46, 0.22, 0, 0, 1.35);
    const muffler = add(g, new THREE.CylinderGeometry(0.075, 0.055, 1.25, 12), chromeMat, -0.58, 0.54, 0.25, 0, 0, Math.PI / 2 - 0.12);
    // Black heat shield plate
    add(g, new THREE.BoxGeometry(0.72, 0.11, 0.03), darkMetalMat, -0.62, 0.57, 0.31, 0, 0, -0.12);
    void muffler;

    // --- 4. Signature Sculpted Fuel Tank (with Hero Stripes) ---
    const tankShape = new THREE.Shape();
    tankShape.moveTo(-0.36, 0.0);
    tankShape.lineTo(0.42, 0.04);
    tankShape.quadraticCurveTo(0.46, 0.26, 0.28, 0.34);
    tankShape.quadraticCurveTo(-0.05, 0.38, -0.36, 0.18);
    tankShape.closePath();
    const tankGeo = new THREE.ExtrudeGeometry(tankShape, {
      depth: 0.34, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 3
    });
    tankGeo.translate(0, 0, -0.17);
    add(g, tankGeo, tankMat, 0.28, 1.04, 0);

    // Side utility panels beneath seat
    add(g, new THREE.BoxGeometry(0.62, 0.26, 0.34), paintMat, -0.28, 0.94, 0);

    // --- 5. Long Flat Commuter Seat & Chrome Rear Grab-Rail Carrier ---
    add(g, new THREE.BoxGeometry(1.06, 0.16, 0.36), seatMat, -0.46, 1.18, 0, 0, 0, 0.04);
    // Chrome pillion grab-rail / luggage carrier
    add(g, new THREE.BoxGeometry(0.46, 0.04, 0.36), chromeMat, -1.06, 1.24, 0);
    add(g, new THREE.BoxGeometry(0.4, 0.04, 0.04), chromeMat, -0.92, 1.16, 0.19, 0, 0, 0.35);
    add(g, new THREE.BoxGeometry(0.4, 0.04, 0.04), chromeMat, -0.92, 1.16, -0.19, 0, 0, 0.35);

    // --- 6. Rear Fender, Tail Light, Indicators & Gujarat License Plate ---
    add(g, new THREE.BoxGeometry(0.56, 0.08, 0.28), paintMat, -1.06, 1.06, 0, 0, 0, -0.12);
    add(g, new THREE.BoxGeometry(0.14, 0.14, 0.22), tailMat, -1.32, 1.04, 0, 0, 0, -0.25, false);
    add(g, new THREE.BoxGeometry(0.08, 0.07, 0.09), amberMat, -1.28, 1.02, 0.19, 0, 0, 0, false);
    add(g, new THREE.BoxGeometry(0.08, 0.07, 0.09), amberMat, -1.28, 1.02, -0.19, 0, 0, 0, false);
    // Rear mudguard flap + GJ-12 plate
    add(g, new THREE.BoxGeometry(0.06, 0.28, 0.26), tireMat, -1.36, 0.84, 0, 0, 0, -0.35);
    add(g, new THREE.BoxGeometry(0.02, 0.16, 0.28), plateMat, -1.40, 0.86, 0, 0, 0, -0.35, false);

    // --- 7. Steering Assembly (Forks, Rectangular Headlight Cowl, Handlebar & Mirrors) ---
    const steering = new THREE.Group();
    steering.position.set(0.76, 1.28, 0);
    g.add(steering);

    // Telescopic front forks (angled down to front wheel)
    for (const fz of [-0.14, 0.14]) {
      add(steering, new THREE.CylinderGeometry(0.036, 0.036, 0.82, 8), chromeMat, 0.15, -0.38, fz, 0, 0, 0.38);
      add(steering, new THREE.CylinderGeometry(0.048, 0.048, 0.42, 8), engineMat, 0.24, -0.58, fz, 0, 0, 0.38);
    }
    // Front fender
    add(steering, new THREE.BoxGeometry(0.56, 0.08, 0.24), paintMat, 0.29, -0.44, 0, 0, 0, 0.15);

    // Iconic Splendor+ Rectangular Headlight Cowl & Visor
    add(steering, new THREE.BoxGeometry(0.28, 0.34, 0.34), paintMat, 0.18, 0.16, 0, 0, 0, -0.18);
    add(steering, new THREE.BoxGeometry(0.06, 0.18, 0.26), glassMat, 0.33, 0.14, 0, 0, 0, -0.18, false);
    // Front amber indicators
    add(steering, new THREE.BoxGeometry(0.08, 0.07, 0.09), amberMat, 0.20, 0.12, 0.22, 0, 0, 0, false);
    add(steering, new THREE.BoxGeometry(0.08, 0.07, 0.09), amberMat, 0.20, 0.12, -0.22, 0, 0, 0, false);
    // Front GJ-12 plate on cowl
    add(steering, new THREE.BoxGeometry(0.02, 0.1, 0.22), plateMat, 0.27, 0.02, 0, 0, 0, -0.18, false);

    // Handlebar, grips & rear-view mirrors
    add(steering, new THREE.CylinderGeometry(0.026, 0.026, 0.92, 8), chromeMat, -0.02, 0.36, 0, Math.PI / 2, 0, 0);
    for (const side of [-1, 1]) {
      add(steering, new THREE.CylinderGeometry(0.036, 0.036, 0.18, 8), seatMat, -0.04, 0.36, side * 0.42, Math.PI / 2, 0, 0);
      // Mirror stalk + oval mirror
      add(steering, new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), darkMetalMat, 0.0, 0.48, side * 0.32, side * 0.28, 0, 0);
      add(steering, new THREE.BoxGeometry(0.03, 0.09, 0.14), chromeMat, 0.0, 0.6, side * 0.38, 0, side * 0.15, 0);
    }

    // Subtle real PointLight headlight beam (active at night)
    let headlight = null;
    if (opts.headlight !== false) {
      headlight = new THREE.PointLight(0xfef08a, 0.9, 26);
      headlight.position.set(1.2, 0.15, 0);
      steering.add(headlight);
    }

    // Scale to match the 3D world proportions (cars are ~5.5 units long, ~2.0 tall)
    g.scale.setScalar(0.95);

    return { group: g, wheels: [frontWheel, rearWheel], steering, headlight };
  }

  return { buildSplendor3D };
})();
