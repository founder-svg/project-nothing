// Gandhidham Metro 3D — Phase 4: Authentic Indian & Gandhidham 3D Vehicle Fleet
window.GAME_3D_VEHICLES = (function () {
  function makePlateTex(numText) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 36;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, 128, 36);
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(0, 0, 14, 36);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 126, 34);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 16px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(numText, 70, 19);
    return new THREE.CanvasTexture(c);
  }

  function makeContactShadowTex() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    g.addColorStop(0, "rgba(0,0,0,0.62)");
    g.addColorStop(0.65, "rgba(0,0,0,0.28)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  const CONTACT_TEX = makeContactShadowTex();
  const PLATE_TEX = [
    makePlateTex("GJ 12 CD 4512"),
    makePlateTex("GJ 12 AK 7801"),
    makePlateTex("GJ 12 BW 1947"),
    makePlateTex("GJ 12 T 8821")
  ];

  function paintMat(color, metal = 0.65, rough = 0.22) {
    return new THREE.MeshPhysicalMaterial({
      color,
      metalness: metal,
      roughness: rough,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14
    });
  }

  function stdMat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      map: opts.map || null,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.6,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.15,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 0
    });
  }

  const GLASS_MAT = new THREE.MeshPhysicalMaterial({
    color: 0x0b1320,
    metalness: 0.2,
    roughness: 0.08,
    clearcoat: 1.0,
    opacity: 0.92,
    transparent: true
  });
  const TIRE_MAT = stdMat(0x111827, { roughness: 0.88, metalness: 0.05 });
  const ALLOY_MAT = stdMat(0xd1d5db, { metalness: 0.85, roughness: 0.2 });
  const CALIPER_MAT = stdMat(0xdc2626, { roughness: 0.4 });
  const HEAD_MAT = stdMat(0xfef9c3, { emissive: 0xfef08a, emissiveIntensity: 1.6 });
  const TAIL_MAT = stdMat(0xef4444, { emissive: 0xef4444, emissiveIntensity: 1.4 });
  const CHROME_MAT = stdMat(0xe5e7eb, { metalness: 0.92, roughness: 0.12 });

  function addBox(parent, w, h, d, x, y, z, mat, shadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addWheel(parent, x, y, z, r = 0.44, w = 0.32) {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 16), TIRE_MAT);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.56, r * 0.56, w + 0.02, 10), ALLOY_MAT);
    rim.rotation.x = Math.PI / 2;
    const cal = new THREE.Mesh(new THREE.BoxGeometry(r * 0.35, r * 0.35, w * 0.6), CALIPER_MAT);
    cal.position.set(r * 0.25, 0, 0);
    wg.add(tire, rim, cal);
    parent.add(wg);
    return wg;
  }

  function addPlate(parent, x, y, z, rotY, idx = 0) {
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.22),
      new THREE.MeshBasicMaterial({ map: PLATE_TEX[idx % PLATE_TEX.length] })
    );
    p.position.set(x, y, z);
    p.rotation.y = rotY;
    parent.add(p);
  }

  function addContactShadow(parent, length, width) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(length * 1.15, width * 1.2),
      new THREE.MeshBasicMaterial({ map: CONTACT_TEX, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.03;
    parent.add(m);
  }

  let _tharRoxxGlbPromise = null;
  function loadTharRoxxGlb(onLoaded) {
    if (typeof window === "undefined" || !THREE.GLTFLoader || window.location.protocol === "file:") return;
    if (!_tharRoxxGlbPromise) {
      _tharRoxxGlbPromise = new Promise((resolve) => {
        new THREE.GLTFLoader().load(
          "./assets/vehicles/thar_roxx.glb",
          (gltf) => resolve(gltf.scene),
          undefined,
          () => resolve(null)
        );
      });
    }
    _tharRoxxGlbPromise.then((proto) => {
      if (proto) onLoaded(proto.clone(true));
    });
  }

  function buildVehicle3D(type = "thar", colorOverride = null, plateIdx = 0) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);
    const wheels = [];

    if (type === "thar") {
      // Mahindra Thar ROXX 5-Door — Tango Red Metallic Clearcoat + High-Detail Procedural + Optional GLB Upgrade
      const col = colorOverride || 0xc8102e;
      const bodyM = paintMat(col, 0.78, 0.14);
      const trimM = stdMat(0x141820, { roughness: 0.76, metalness: 0.12 });
      const skidM = stdMat(0x94a3b8, { roughness: 0.35, metalness: 0.75 });
      const drlMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
      const amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      addContactShadow(root, 5.0, 2.55);

      const procShell = new THREE.Group();
      body.add(procShell);

      // 5-Door Extended Lower Body & Clamshell Hood
      addBox(procShell, 4.42, 0.92, 1.92, 0, 0.98, 0, bodyM);
      addBox(procShell, 4.58, 0.24, 2.02, 0, 0.48, 0, trimM); // Rugged chassis sill & bumpers
      addBox(procShell, 0.26, 0.18, 1.18, 2.22, 0.36, 0, skidM); // Front metallic bash/skid plate

      // Flared matte-black wheel arches & side-step running boards
      for (const sz of [-1.01, 1.01]) {
        addBox(procShell, 2.15, 0.08, 0.22, 0, 0.42, sz * 1.02, trimM); // Side step
        for (const wx of [1.42, -1.42]) {
          addBox(procShell, 1.05, 0.18, 0.24, wx, 0.92, sz, trimM);
        }
        // ORVM side mirrors
        addBox(procShell, 0.18, 0.16, 0.24, 0.65, 1.48, sz * 1.05, trimM);
      }

      // 5-Door Contrast Black Hardtop Cabin & Window Glazing
      addBox(procShell, 2.86, 0.88, 1.84, -0.48, 1.84, 0, trimM);
      addBox(procShell, 2.55, 0.68, 1.88, -0.44, 1.8, 0, GLASS_MAT, false);
      // C-pillar body-color accent (signature Thar ROXX triangular rear quarter)
      for (const sz of [-0.93, 0.93]) {
        addBox(procShell, 0.36, 0.72, 0.06, -1.45, 1.8, sz, bodyM);
      }

      // Sculpted Hood & 6-Slot Thar ROXX Grille + Circular LED Halo Headlamps
      addBox(procShell, 1.38, 0.14, 1.84, 1.48, 1.48, 0, bodyM);
      addBox(procShell, 0.16, 0.56, 1.24, 2.22, 1.12, 0, bodyM);
      for (let s = -0.44; s <= 0.44; s += 0.175) {
        addBox(procShell, 0.18, 0.42, 0.09, 2.24, 1.12, s, trimM, false);
      }
      for (const sz of [-0.74, 0.74]) {
        const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16), HEAD_MAT);
        hl.rotation.z = Math.PI / 2;
        hl.position.set(2.24, 1.12, sz);
        procShell.add(hl);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 8, 20), drlMat);
        halo.rotation.y = Math.PI / 2;
        halo.position.set(2.31, 1.12, sz);
        procShell.add(halo);
        // Fender DRL/indicator strip
        addBox(procShell, 0.12, 0.07, 0.24, 1.98, 1.0, sz * 1.34, amberMat, false);
        // Rear LED tail lamp
        addBox(procShell, 0.14, 0.36, 0.22, -2.23, 1.08, sz, TAIL_MAT, false);
      }

      // Tailgate-Mounted Full-Size Spare Alloy Wheel
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.28, 18), TIRE_MAT);
      spare.rotation.z = Math.PI / 2;
      spare.position.set(-2.36, 1.24, 0);
      procShell.add(spare);
      const spareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 12), ALLOY_MAT);
      spareRim.rotation.z = Math.PI / 2;
      spareRim.position.set(-2.36, 1.24, 0);
      procShell.add(spareRim);

      addPlate(procShell, 2.34, 0.56, 0, Math.PI / 2, plateIdx);
      addPlate(procShell, -2.34, 0.62, 0, -Math.PI / 2, plateIdx);

      for (const [wx, wz] of [[1.42, 1.06], [1.42, -1.06], [-1.42, 1.06], [-1.42, -1.06]]) {
        wheels.push(addWheel(root, wx, 0.49, wz, 0.49, 0.36));
      }

      // Upgrade with the real Thar ROXX GLB model asynchronously when served over HTTP/HTTPS
      if (colorOverride === 0xc8102e || colorOverride === null) {
        loadTharRoxxGlb((glb) => {
          const box = new THREE.Box3().setFromObject(glb);
          const sz = box.getSize(new THREE.Vector3());
          const maxHoriz = Math.max(sz.x, sz.z) || 2;
          const sc = 4.45 / maxHoriz;
          glb.scale.setScalar(sc);
          // Align GLB forward (+Z) to vehicle forward (+X) and rest wheels on ground
          if (sz.z >= sz.x) glb.rotation.y = Math.PI / 2;
          glb.updateMatrixWorld(true);
          const box2 = new THREE.Box3().setFromObject(glb);
          const ctr = box2.getCenter(new THREE.Vector3());
          glb.position.set(-ctr.x, -box2.min.y + 0.04, -ctr.z);
          glb.traverse((ch) => {
            if (ch.isMesh) {
              ch.castShadow = true;
              ch.receiveShadow = true;
            }
          });
          procShell.visible = false;
          for (const w of wheels) w.visible = false;
          body.add(glb);
        });
      }
    } else if (type === "harrier") {
      // Tata Harrier / Creta–style Mid-Size SUV (connected DRLs, sculpted silhouette)
      const col = colorOverride || 0x3b424c;
      const bodyM = paintMat(col, 0.72, 0.2);
      addContactShadow(root, 4.9, 2.4);
      const shape = new THREE.Shape();
      shape.moveTo(-2.35, 0.42);
      shape.lineTo(2.35, 0.42);
      shape.lineTo(2.42, 0.95);
      shape.lineTo(1.15, 1.26);
      shape.lineTo(0.35, 1.85);
      shape.lineTo(-1.55, 1.82);
      shape.lineTo(-2.25, 1.25);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.98, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.1, bevelSegments: 2 });
      geo.translate(0, 0, -0.99);
      const mesh = new THREE.Mesh(geo, bodyM);
      mesh.castShadow = true;
      body.add(mesh);
      addBox(body, 1.9, 0.56, 1.84, -0.45, 1.56, 0, GLASS_MAT, false);
      // Connected Front DRL bar & Rear LED strip
      addBox(body, 0.12, 0.12, 1.75, 2.42, 1.05, 0, HEAD_MAT, false);
      addBox(body, 0.12, 0.14, 1.75, -2.36, 1.12, 0, TAIL_MAT, false);
      addPlate(body, 2.48, 0.62, 0, Math.PI / 2, plateIdx);
      addPlate(body, -2.4, 0.68, 0, -Math.PI / 2, plateIdx);
      for (const [wx, wz] of [[1.45, 1.05], [1.45, -1.05], [-1.45, 1.05], [-1.45, -1.05]]) {
        wheels.push(addWheel(root, wx, 0.46, wz, 0.46, 0.32));
      }
    } else if (type === "baleno" || type === "dzire") {
      // Baleno Hatchback / Dzire White Sedan
      const isSedan = type === "dzire";
      const col = colorOverride || (isSedan ? 0xf1f5f9 : 0x7c8594);
      const bodyM = paintMat(col, isSedan ? 0.35 : 0.72, 0.2);
      addContactShadow(root, 4.4, 2.2);
      const shape = new THREE.Shape();
      shape.moveTo(-2.1, 0.35);
      shape.lineTo(2.15, 0.35);
      shape.lineTo(2.2, 0.8);
      shape.lineTo(1.05, 1.05);
      shape.lineTo(0.35, 1.62);
      shape.lineTo(-1.05, 1.6);
      if (isSedan) {
        shape.lineTo(-1.55, 1.08);
        shape.lineTo(-2.15, 1.02);
      } else {
        shape.lineTo(-1.95, 1.12);
      }
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.84, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 2 });
      geo.translate(0, 0, -0.92);
      const mesh = new THREE.Mesh(geo, bodyM);
      mesh.castShadow = true;
      body.add(mesh);
      addBox(body, 1.55, 0.48, 1.72, -0.25, 1.36, 0, GLASS_MAT, false);
      addBox(body, 0.12, 0.22, 0.42, 2.2, 0.78, -0.65, HEAD_MAT, false);
      addBox(body, 0.12, 0.22, 0.42, 2.2, 0.78, 0.65, HEAD_MAT, false);
      addBox(body, 0.12, 0.24, 0.45, -2.14, 0.92, -0.64, TAIL_MAT, false);
      addBox(body, 0.12, 0.24, 0.45, -2.14, 0.92, 0.64, TAIL_MAT, false);
      addPlate(body, 2.25, 0.52, 0, Math.PI / 2, plateIdx);
      addPlate(body, -2.18, 0.58, 0, -Math.PI / 2, plateIdx);
      for (const [wx, wz] of [[1.32, 0.96], [1.32, -0.96], [-1.32, 0.96], [-1.32, -0.96]]) {
        wheels.push(addWheel(root, wx, 0.4, wz, 0.4, 0.28));
      }
    } else if (type === "auto") {
      // Iconic Green & Yellow Bajaj RE Auto-Rickshaw!
      addContactShadow(root, 3.0, 1.8);
      const greenM = paintMat(0x14532d, 0.3, 0.32);
      const yellowCanopy = stdMat(0xfacc15, { roughness: 0.55 });
      addBox(body, 2.5, 0.72, 1.48, -0.1, 0.72, 0, greenM);
      addBox(body, 0.65, 1.1, 1.1, 1.05, 0.85, 0, greenM); // front cowl
      // Windshield + yellow canopy roof
      const ws = addBox(body, 0.08, 0.78, 1.12, 0.75, 1.5, 0, GLASS_MAT, false);
      ws.rotation.z = -0.25;
      addBox(body, 2.35, 0.22, 1.44, -0.18, 1.92, 0, yellowCanopy);
      addBox(body, 0.8, 0.65, 1.38, -0.95, 1.45, 0, yellowCanopy); // rear hood
      // Single front round headlamp & rear taillights
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12), HEAD_MAT);
      hl.rotation.z = Math.PI / 2;
      hl.position.set(1.4, 0.85, 0);
      body.add(hl);
      addBox(body, 0.1, 0.18, 0.25, -1.36, 0.78, -0.52, TAIL_MAT, false);
      addBox(body, 0.1, 0.18, 0.25, -1.36, 0.78, 0.52, TAIL_MAT, false);
      wheels.push(addWheel(root, 1.05, 0.32, 0, 0.32, 0.22));
      wheels.push(addWheel(root, -0.92, 0.32, 0.7, 0.32, 0.22));
      wheels.push(addWheel(root, -0.92, 0.32, -0.7, 0.32, 0.22));
    } else if (type === "bullet" || type === "scooter") {
      // Royal Enfield Classic / Scooter with Rider
      const isBullet = type === "bullet";
      addContactShadow(root, 2.2, 0.9);
      const frameM = paintMat(colorOverride || (isBullet ? 0x111827 : 0xe2e8f0), 0.7, 0.25);
      addBox(body, 1.5, 0.38, 0.26, 0, 0.62, 0, frameM);
      if (isBullet) {
        addBox(body, 0.62, 0.34, 0.36, 0.28, 0.95, 0, paintMat(0x7f1d1d, 0.6, 0.2)); // teardrop fuel tank
        addBox(body, 1.25, 0.1, 0.08, -0.15, 0.38, 0.22, CHROME_MAT, false); // chrome exhaust
      } else {
        addBox(body, 0.45, 0.72, 0.36, 0.58, 0.85, 0, frameM); // scooter front apron
      }
      // Handlebars & circular headlamp
      addBox(body, 0.08, 0.55, 0.08, 0.62, 1.05, 0, CHROME_MAT, false);
      addBox(body, 0.08, 0.08, 0.72, 0.58, 1.28, 0, CHROME_MAT, false);
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 12), HEAD_MAT);
      hl.rotation.z = Math.PI / 2;
      hl.position.set(0.75, 1.08, 0);
      body.add(hl);
      // Rider silhouette + helmet
      addBox(body, 0.35, 0.72, 0.46, -0.18, 1.32, 0, stdMat(0x1e293b));
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), stdMat(0x0f172a, { roughness: 0.25 }));
      helm.position.set(-0.12, 1.84, 0);
      body.add(helm);
      wheels.push(addWheel(root, 0.76, 0.34, 0, 0.34, 0.14));
      wheels.push(addWheel(root, -0.74, 0.34, 0, 0.34, 0.16));
    } else if (type === "ace" || type === "eicher") {
      // Tata Ace (Chhota Hathi) or Eicher Box Truck
      const isBox = type === "eicher";
      const len = isBox ? 5.8 : 4.1;
      addContactShadow(root, len, 2.2);
      const cabM = paintMat(colorOverride || (isBox ? 0xf8fafc : 0xeab308), 0.35, 0.3);
      addBox(body, isBox ? 1.65 : 1.35, isBox ? 2.1 : 1.65, isBox ? 2.05 : 1.68, len * 0.32, isBox ? 1.45 : 1.15, 0, cabM);
      addBox(body, 0.15, 0.72, isBox ? 1.9 : 1.54, len * 0.32 + (isBox ? 0.78 : 0.62), isBox ? 1.85 : 1.42, 0, GLASS_MAT, false);
      // Cargo box or canvas-covered pickup bed
      const cargoMat = stdMat(isBox ? 0xe2e8f0 : 0x3f3f46, { roughness: 0.75 });
      addBox(body, len * 0.62, isBox ? 2.35 : 1.45, isBox ? 2.12 : 1.72, -len * 0.18, isBox ? 1.65 : 1.25, 0, cargoMat);
      addBox(body, 0.12, 0.24, 0.36, len * 0.48, 0.75, -0.62, HEAD_MAT, false);
      addBox(body, 0.12, 0.24, 0.36, len * 0.48, 0.75, 0.62, HEAD_MAT, false);
      addBox(body, 0.12, 0.22, 0.4, -len * 0.5, 0.68, -0.65, TAIL_MAT, false);
      addBox(body, 0.12, 0.22, 0.4, -len * 0.5, 0.68, 0.65, TAIL_MAT, false);
      const ax = len * 0.32;
      for (const [wx, wz] of [[ax, 0.95], [ax, -0.95], [-ax, 0.95], [-ax, -0.95]]) {
        wheels.push(addWheel(root, wx, isBox ? 0.48 : 0.38, wz, isBox ? 0.48 : 0.38, 0.3));
      }
    } else if (type === "sedan" || type === "hatchback") {
      // White compact sedan / hatchback (common Indian family cars)
      const isSedan = type === "sedan";
      const col = colorOverride || (isSedan ? 0xffffff : 0xf1f5f9);
      const bodyM = paintMat(col, isSedan ? 0.32 : 0.72, 0.2);
      addContactShadow(root, isSedan ? 4.0 : 4.2, isSedan ? 2.0 : 2.2);
      const shape = new THREE.Shape();
      shape.moveTo(-2.0, 0.3);
      shape.lineTo(2.0, 0.3);
      shape.lineTo(isSedan ? 2.1 : 2.2, isSedan ? 0.8 : 0.85);
      shape.lineTo(isSedan ? 1.05 : 1.15, isSedan ? 1.55 : 1.7);
      shape.lineTo(-1.05, isSedan ? 1.55 : 1.7);
      if (isSedan) {
        shape.lineTo(-1.55, 1.08);
        shape.lineTo(-2.15, 1.02);
      }
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: isSedan ? 1.84 : 1.84, bevelEnabled: true, bevelThickness: isSedan ? 0.12 : 0.12, bevelSize: isSedan ? 0.08 : 0.08, bevelSegments: isSedan ? 2 : 2 });
      geo.translate(0, 0, -0.92);
      const mesh = new THREE.Mesh(geo, bodyM);
      mesh.castShadow = true;
      body.add(mesh);
      addBox(body, 0.12, 0.22, 0.42, 2.2, 0.78, -0.65, GLASS_MAT, false);
      addBox(body, 0.12, 0.22, 0.42, 2.2, 0.78, 0.65, GLASS_MAT, false);
      addBox(body, 0.12, 0.24, 0.45, -2.14, 0.92, -0.64, TAIL_MAT, false);
      addBox(body, 0.12, 0.24, 0.45, -2.14, 0.92, 0.64, TAIL_MAT, false);
      addPlate(body, 2.25, 0.52, 0, Math.PI / 2, plateIdx);
      addPlate(body, -2.18, 0.58, 0, -Math.PI / 2, plateIdx);
      for (const [wx, wz] of [[1.32, 0.96], [1.32, -0.96], [-1.32, 0.96], [-1.32, -0.96]]) {
        wheels.push(addWheel(root, wx, 0.4, wz, 0.4, 0.28));
      }
  } else {
      // Heavy Kandla Port / NH-41 Container Trailer Truck
      addContactShadow(root, 8.6, 2.6);
      const cabM = paintMat(colorOverride || 0xdc2626, 0.45, 0.28);
      addBox(body, 2.1, 2.4, 2.2, 3.0, 1.65, 0, cabM);
      addBox(body, 0.2, 0.85, 2.0, 3.98, 2.05, 0, GLASS_MAT, false);
      addBox(body, 6.0, 2.5, 2.32, -1.2, 1.95, 0, stdMat(0x1d4ed8, { roughness: 0.6 }));
      addBox(body, 0.12, 0.28, 0.42, 4.06, 0.85, -0.78, HEAD_MAT, false);
      addBox(body, 0.12, 0.28, 0.42, 4.06, 0.85, 0.78, HEAD_MAT, false);
      addBox(body, 0.12, 0.25, 0.45, -4.22, 0.85, -0.82, TAIL_MAT, false);
      addBox(body, 0.12, 0.25, 0.45, -4.22, 0.85, 0.82, TAIL_MAT, false);
      for (const [wx, wz] of [[3.0, 1.1], [3.0, -1.1], [-0.4, 1.1], [-0.4, -1.1], [-2.8, 1.1], [-2.8, -1.1]]) {
        wheels.push(addWheel(root, wx, 0.52, wz, 0.52, 0.36));
      }
    }

    return { group: root, bodyGroup: body, wheels, type };
  }

  return { buildVehicle3D };
})();
