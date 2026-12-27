// city-hq.js — High-Texture PBR Buildings, Roads, Flyover Bridges & Street Props
// Drop-in module for Gandhidham Metro 3D (Three.js r147+)

window.CITY_HQ = (function () {
  // --- 1. Procedural PBR Texture Set Generator (Albedo + Bump + Roughness) ---
  function makeCanvas(size = 512) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    return [c, c.getContext("2d")];
  }

  function makeTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isColor && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Weathered asphalt with cracks, patches, tire wear & lane markings
  function createAsphaltPBR() {
    const [albC, alb] = makeCanvas(512);
    const [bmpC, bmp] = makeCanvas(512);

    alb.fillStyle = "#2b2f36";
    alb.fillRect(0, 0, 512, 512);
    bmp.fillStyle = "#808080";
    bmp.fillRect(0, 0, 512, 512);

    // Aggregate speckle noise
    for (let i = 0; i < 16000; i++) {
      const x = (i * 97) % 512;
      const y = (i * 193) % 512;
      const shade = i % 3 === 0 ? 58 : i % 3 === 1 ? 32 : 44;
      alb.fillStyle = `rgb(${shade},${shade + 2},${shade + 4})`;
      alb.fillRect(x, y, 2, 2);
      bmp.fillStyle = i % 2 === 0 ? "#9a9a9a" : "#666666";
      bmp.fillRect(x, y, 2, 2);
    }

    // Subtle patched tar repair areas
    alb.fillStyle = "rgba(20, 22, 26, 0.35)";
    alb.fillRect(48, 120, 90, 64);
    alb.fillRect(310, 340, 110, 55);

    // Faint sandy Kutch dust on edges
    const leftDust = alb.createLinearGradient(0, 0, 72, 0);
    leftDust.addColorStop(0, "rgba(180, 148, 108, 0.48)");
    leftDust.addColorStop(1, "rgba(180, 148, 108, 0)");
    alb.fillStyle = leftDust;
    alb.fillRect(0, 0, 72, 512);

    const rightDust = alb.createLinearGradient(440, 0, 512, 0);
    rightDust.addColorStop(0, "rgba(180, 148, 108, 0)");
    rightDust.addColorStop(1, "rgba(180, 148, 108, 0.48)");
    alb.fillStyle = rightDust;
    alb.fillRect(440, 0, 72, 512);

    // Dashed faded white lane markings
    alb.fillStyle = "rgba(235, 238, 242, 0.72)";
    for (let y = 20; y < 512; y += 96) {
      alb.fillRect(252, y, 8, 52);
    }

    return {
      map: makeTex(albC, 1, 8, true),
      bumpMap: makeTex(bmpC, 1, 8, false),
      bumpScale: 0.14,
      roughness: 0.86,
      metalness: 0.05
    };
  }

  // Weathered Indian concrete/stucco shop & apartment facade PBR
  function createIndianFacadePBR(baseColor, hasShutters = true) {
    const [albC, alb] = makeCanvas(512);
    const [bmpC, bmp] = makeCanvas(512);

    alb.fillStyle = baseColor;
    alb.fillRect(0, 0, 512, 512);
    bmp.fillStyle = "#888888";
    bmp.fillRect(0, 0, 512, 512);

    // Stucco grain & monsoon rain streaks from top parapet
    for (let i = 0; i < 6000; i++) {
      const x = (i * 131) % 512;
      const y = (i * 71) % 512;
      alb.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.035)" : "rgba(255,255,255,0.035)";
      alb.fillRect(x, y, 4, 2);
      bmp.fillStyle = i % 2 === 0 ? "#7a7a7a" : "#969696";
      bmp.fillRect(x, y, 3, 2);
    }
    for (let sx = 0; sx < 512; sx += 14) {
      const h = 45 + (sx * 19) % 110;
      const g = alb.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "rgba(72, 62, 50, 0.34)");
      g.addColorStop(1, "rgba(72, 62, 50, 0)");
      alb.fillStyle = g;
      alb.fillRect(sx, 0, 8, h);
    }

    // Upper floor recessed windows with iron security grills & damp sills
    const rows = hasShutters ? 2 : 3;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 4; c++) {
        const x = c * 128 + 20;
        const y = r * 145 + 36;
        // Damp stain under sill
        alb.fillStyle = "rgba(60, 52, 42, 0.28)";
        alb.fillRect(x + 2, y + 84, 84, 22);
        // Window frame & glass
        alb.fillStyle = "#2b3440";
        alb.fillRect(x, y, 88, 84);
        alb.fillStyle = (r + c) % 3 === 0 ? "#fde68a" : "#1e293b";
        alb.fillRect(x + 8, y + 8, 72, 68);
        // Iron grill bars
        alb.fillStyle = "#111827";
        for (let gx = x + 22; gx < x + 76; gx += 16) alb.fillRect(gx, y + 8, 3, 68);
        alb.fillRect(x + 8, y + 40, 72, 3);
        // Bump recess
        bmp.fillStyle = "#262626";
        bmp.fillRect(x + 6, y + 6, 76, 72);
      }
    }

    // Ground floor ribbed steel rolling shutters
    if (hasShutters) {
      for (let c = 0; c < 4; c++) {
        const x = c * 128 + 12;
        const y = 342;
        alb.fillStyle = c % 2 === 0 ? "#5a6573" : "#4b5563";
        alb.fillRect(x, y, 104, 162);
        for (let ry = y + 8; ry < 502; ry += 10) {
          alb.fillStyle = "rgba(255,255,255,0.16)";
          alb.fillRect(x + 2, ry, 100, 2);
          alb.fillStyle = "rgba(0,0,0,0.28)";
          alb.fillRect(x + 2, ry + 2, 100, 2);
          bmp.fillStyle = "#c0c0c0";
          bmp.fillRect(x + 2, ry, 100, 3);
          bmp.fillStyle = "#404040";
          bmp.fillRect(x + 2, ry + 3, 100, 3);
        }
      }
    }

    return {
      map: makeTex(albC, 1, 1, true),
      bumpMap: makeTex(bmpC, 1, 1, false),
      bumpScale: 0.25,
      roughness: 0.78,
      metalness: 0.06
    };
  }

  // Raw weathered concrete PBR for flyover bridges, piers & kerbs
  function createConcretePBR() {
    const [albC, alb] = makeCanvas(512);
    const [bmpC, bmp] = makeCanvas(512);
    alb.fillStyle = "#b5b2a8";
    alb.fillRect(0, 0, 512, 512);
    bmp.fillStyle = "#808080";
    bmp.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      const x = (i * 89) % 512;
      const y = (i * 157) % 512;
      alb.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.05)";
      alb.fillRect(x, y, 4, 3);
      bmp.fillStyle = i % 2 === 0 ? "#6a6a6a" : "#969696";
      bmp.fillRect(x, y, 3, 3);
    }
    // Expansion joints
    alb.fillStyle = "rgba(40,40,38,0.4)";
    alb.fillRect(0, 254, 512, 4);
    bmp.fillStyle = "#202020";
    bmp.fillRect(0, 254, 512, 4);

    return {
      map: makeTex(albC, 2, 1, true),
      bumpMap: makeTex(bmpC, 2, 1, false),
      bumpScale: 0.18,
      roughness: 0.88,
      metalness: 0.04
    };
  }

  // Bilingual Indian shop signboard texture
  function createSignTexture(title, sub, bgHex, fgHex) {
    const [c, ctx] = makeCanvas(512);
    c.height = 112;
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 112);
    ctx.strokeStyle = fgHex;
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 102);
    ctx.fillStyle = fgHex;
    ctx.font = "bold 40px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, 256, 54);
    ctx.font = "bold 22px Inter, Arial, sans-serif";
    ctx.fillText(sub, 256, 90);
    return makeTex(c, 1, 1, true);
  }

  // Cache shared PBR materials for smooth FPS
  const MAT = {
    asphalt: new THREE.MeshStandardMaterial(createAsphaltPBR()),
    concrete: new THREE.MeshStandardMaterial(createConcretePBR()),
    shopCream: new THREE.MeshStandardMaterial(createIndianFacadePBR("#ded5c3", true)),
    shopSand: new THREE.MeshStandardMaterial(createIndianFacadePBR("#d9c3a3", true)),
    aptPlaster: new THREE.MeshStandardMaterial(createIndianFacadePBR("#d6d0c4", false)),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x2f3640, roughness: 0.45, metalness: 0.72 }),
    lightSteel: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.38, metalness: 0.65 }),
    brickPaver: new THREE.MeshStandardMaterial({ color: 0x9c6654, roughness: 0.9, metalness: 0.02 }),
    sintexBlack: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.1 }),
    sintexBlue: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.1 })
  };

  function add(parent, geo, mat, x = 0, y = 0, z = 0, cast = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // --- 2. High-Detail Highway / Tagore Road Segment with Median, Footpaths & Streetlamps ---
  function buildRoadSegmentHQ(length = 120, width = 22) {
    const g = new THREE.Group();
    // Asphalt roadbed
    add(g, new THREE.BoxGeometry(width, 0.35, length), MAT.asphalt, 0, 0.18, 0, false);
    // Concrete kerbs & brick footpaths on both sides
    for (const side of [-1, 1]) {
      add(g, new THREE.BoxGeometry(4.5, 0.55, length), MAT.brickPaver, side * (width / 2 + 2.25), 0.28, 0, false);
      add(g, new THREE.BoxGeometry(0.45, 0.65, length), MAT.concrete, side * (width / 2 + 0.1), 0.33, 0, false);
    }
    // Central raised median divider
    add(g, new THREE.BoxGeometry(1.4, 0.65, length), MAT.concrete, 0, 0.33, 0);
    // Double-arm Indian highway streetlights every 36 units
    for (let z = -length / 2 + 18; z < length / 2; z += 36) {
      add(g, new THREE.CylinderGeometry(0.14, 0.22, 8.5, 8), MAT.darkSteel, 0, 4.5, z);
      add(g, new THREE.BoxGeometry(4.4, 0.16, 0.18), MAT.darkSteel, 0, 8.65, z);
      const lampMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xffb703, emissiveIntensity: 1.4 });
      add(g, new THREE.BoxGeometry(0.7, 0.2, 0.35), lampMat, -2.0, 8.52, z, false);
      add(g, new THREE.BoxGeometry(0.7, 0.2, 0.35), lampMat, 2.0, 8.52, z, false);
    }
    return g;
  }

  // --- 3. Concrete Flyover Bridge (NH-41 / Galpadar Style) ---
  function buildFlyoverBridgeHQ(deckLength = 72, deckWidth = 14, clearance = 8.5) {
    const g = new THREE.Group();
    // Main elevated concrete deck + side barrier walls
    add(g, new THREE.BoxGeometry(deckWidth, 1.4, deckLength), MAT.concrete, 0, clearance, 0);
    add(g, new THREE.BoxGeometry(deckWidth - 1.2, 0.22, deckLength), MAT.asphalt, 0, clearance + 0.78, 0, false);
    for (const s of [-1, 1]) {
      add(g, new THREE.BoxGeometry(0.65, 1.2, deckLength), MAT.concrete, s * (deckWidth / 2 - 0.32), clearance + 1.2, 0);
      // Steel crash guardrail top rail
      add(g, new THREE.BoxGeometry(0.18, 0.18, deckLength), MAT.lightSteel, s * (deckWidth / 2 - 0.32), clearance + 2.1, 0);
    }
    // Dual cylindrical piers with cross-beam pier caps
    for (const pz of [-deckLength * 0.34, 0, deckLength * 0.34]) {
      add(g, new THREE.BoxGeometry(deckWidth * 0.9, 1.2, 2.2), MAT.concrete, 0, clearance - 1.2, pz);
      for (const px of [-deckWidth * 0.26, deckWidth * 0.26]) {
        add(g, new THREE.CylinderGeometry(1.05, 1.25, clearance - 1.4, 14), MAT.concrete, px, (clearance - 1.4) / 2, pz);
      }
    }
    // Sloped approach ramps on both ends
    const rampLen = 28;
    const rampAngle = Math.atan2(clearance, rampLen);
    for (const dir of [-1, 1]) {
      const ramp = new THREE.Group();
      add(ramp, new THREE.BoxGeometry(deckWidth, 1.2, rampLen), MAT.concrete, 0, 0, 0);
      add(ramp, new THREE.BoxGeometry(deckWidth - 1.2, 0.2, rampLen), MAT.asphalt, 0, 0.65, 0, false);
      ramp.rotation.x = dir * rampAngle;
      ramp.position.set(0, clearance / 2 - 0.2, dir * (deckLength / 2 + rampLen * 0.48));
      g.add(ramp);
    }
    return g;
  }

  // --- 4. Authentic Gandhidham Commercial Market Building (Shutters + Signboards + Rooftop Tanks) ---
  function buildMarketBuildingHQ(w = 24, h = 13, d = 16, signTitle = "GANDHI MARKET", signSub = "ELECTRONICS & HARDWARE", signBg = "#1e3a8a") {
    const g = new THREE.Group();
    const wallMat = Math.random() > 0.5 ? MAT.shopCream : MAT.shopSand;
    add(g, new THREE.BoxGeometry(w, h, d), wallMat, 0, h / 2, 0);

    // Overhanging concrete chhajja ledges between floors
    add(g, new THREE.BoxGeometry(w + 0.9, 0.45, d + 1.2), MAT.concrete, 0, 4.4, 0.2);
    add(g, new THREE.BoxGeometry(w + 0.6, 0.4, d + 0.8), MAT.concrete, 0, 8.6, 0.1);

    // Bilingual fascia signboard & slanted corrugated shop awning
    const signTex = createSignTexture(signTitle, signSub, signBg, "#fef08a");
    add(g, new THREE.BoxGeometry(w * 0.86, 1.7, 0.35), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }), 0, 5.4, d / 2 + 0.45, false);
    const awning = add(g, new THREE.BoxGeometry(w * 0.92, 0.22, 3.2), new THREE.MeshStandardMaterial({ color: signBg, roughness: 0.6 }), 0, 3.7, d / 2 + 1.4);
    awning.rotation.x = 0.3;

    // Parapet walls + stairwell headroom + Sintex water tanks + DTH dish
    const pMat = MAT.concrete;
    add(g, new THREE.BoxGeometry(w + 0.4, 1.2, 0.5), pMat, 0, h + 0.6, d / 2);
    add(g, new THREE.BoxGeometry(w + 0.4, 1.2, 0.5), pMat, 0, h + 0.6, -d / 2);
    add(g, new THREE.BoxGeometry(0.5, 1.2, d), pMat, w / 2, h + 0.6, 0);
    add(g, new THREE.BoxGeometry(0.5, 1.2, d), pMat, -w / 2, h + 0.6, 0);
    add(g, new THREE.BoxGeometry(w * 0.24, 2.8, d * 0.28), MAT.aptPlaster, -w * 0.28, h + 1.4, -d * 0.18);
    add(g, new THREE.CylinderGeometry(1.15, 1.15, 2.0, 14), MAT.sintexBlack, w * 0.26, h + 1.0, -d * 0.18);
    add(g, new THREE.CylinderGeometry(0.95, 0.95, 1.8, 14), MAT.sintexBlue, w * 0.12, h + 0.9, -d * 0.18);
    // DTH Dish antenna
    const dish = add(g, new THREE.CylinderGeometry(0.85, 0.12, 0.25, 14), MAT.lightSteel, w * 0.35, h + 1.6, d * 0.2);
    dish.rotation.x = 0.85;
    dish.rotation.z = -0.4;

    return g;
  }

  // --- 5. Iconic Oslo Circle Parabolic Steel Arch with Illuminated Clock ---
  function buildOsloArchHQ(span = 26, height = 22) {
    const g = new THREE.Group();
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-span / 2, 0, 0),
      new THREE.Vector3(0, height * 1.45, 0),
      new THREE.Vector3(span / 2, 0, 0)
    );
    const archGeo = new THREE.TubeGeometry(curve, 32, 0.95, 12, false);
    add(g, archGeo, MAT.lightSteel, 0, 0, 0);

    // Concrete anchor footings
    add(g, new THREE.BoxGeometry(3.2, 2.2, 3.2), MAT.concrete, -span / 2, 1.1, 0);
    add(g, new THREE.BoxGeometry(3.2, 2.2, 3.2), MAT.concrete, span / 2, 1.1, 0);

    // Illuminated dual-face clock housing at apex
    const clockY = height * 0.78;
    const housing = add(g, new THREE.CylinderGeometry(2.3, 2.3, 1.4, 24), MAT.darkSteel, 0, clockY, 0);
    housing.rotation.x = Math.PI / 2;
    const faceMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, emissive: 0xfef08a, emissiveIntensity: 0.9 });
    const face = add(g, new THREE.CylinderGeometry(1.95, 1.95, 1.5, 24), faceMat, 0, clockY, 0, false);
    face.rotation.x = Math.PI / 2;
    return g;
  }

  return {
    MAT,
    buildRoadSegmentHQ,
    buildFlyoverBridgeHQ,
    buildMarketBuildingHQ,
    buildOsloArchHQ
  };
})();