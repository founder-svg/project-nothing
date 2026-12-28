// Gandhidham Metro 3D — Phase 3: Photorealistic Weathered PBR Architecture & Street Clutter
window.GAME_3D_MODELS = (function () {
  // Deterministic PRNG for consistent weathering without flickering
  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // --- Procedural PBR Texture Generator (Albedo + Bump + Roughness) ---
  function makeWeatheredPBR(baseHex, winDark, winGlow, mode) {
    const S = 512;
    const alb = document.createElement("canvas");
    const bmp = document.createElement("canvas");
    const rgh = document.createElement("canvas");
    alb.width = bmp.width = rgh.width = S;
    alb.height = bmp.height = rgh.height = S;

    const actx = alb.getContext("2d");
    const bctx = bmp.getContext("2d");
    const rctx = rgh.getContext("2d");

    actx.fillStyle = baseHex;
    actx.fillRect(0, 0, S, S);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, S, S);
    rctx.fillStyle = "#c8c8c8"; // mostly matte concrete/stucco
    rctx.fillRect(0, 0, S, S);

    // Sun-bleached mottling & concrete blotches
    for (let i = 0; i < 1600; i++) {
      const x = hash(i * 1.1) * S;
      const y = hash(i * 2.3) * S;
      const w = 4 + hash(i * 3.7) * 18;
      const h = 3 + hash(i * 4.9) * 12;
      const dark = i % 2 === 0;
      actx.fillStyle = dark ? "rgba(45, 38, 30, 0.055)" : "rgba(255, 250, 240, 0.045)";
      actx.fillRect(x, y, w, h);
      bctx.fillStyle = dark ? "rgba(95,95,95,0.22)" : "rgba(155,155,155,0.22)";
      bctx.fillRect(x, y, w, h);
    }

    // Monsoon rain streaks dripping from parapet & ledges (signature look in reference photo!)
    for (let i = 0; i < 95; i++) {
      const sx = hash(i * 7.3) * S;
      const sy = (i % 3 === 0) ? 0 : hash(i * 5.1) * S * 0.65;
      const len = 32 + hash(i * 9.7) * 110;
      const grad = actx.createLinearGradient(sx, sy, sx, sy + len);
      grad.addColorStop(0, "rgba(38, 32, 26, 0.28)");
      grad.addColorStop(1, "rgba(38, 32, 26, 0.0)");
      actx.fillStyle = grad;
      actx.fillRect(sx, sy, 3 + hash(i) * 5, len);
    }

    if (mode === "corrugated") {
      for (let x = 0; x < S; x += 10) {
        actx.fillStyle = x % 20 === 0 ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.16)";
        actx.fillRect(x, 0, 5, S);
        bctx.fillStyle = x % 20 === 0 ? "#b8b8b8" : "#484848";
        bctx.fillRect(x, 0, 5, S);
      }
    } else if (mode === "indian_shop") {
      // Upper 2 residential/commercial floors with recessed grilled windows & rain stains
      for (let r = 0; r < 2; r++) {
        for (let col = 0; col < 4; col++) {
          const x = col * 128 + 20;
          const y = r * 142 + 34;
          // Damp stain under sill
          const sg = actx.createLinearGradient(x, y + 84, x, y + 124);
          sg.addColorStop(0, "rgba(35,30,24,0.34)");
          sg.addColorStop(1, "rgba(35,30,24,0)");
          actx.fillStyle = sg;
          actx.fillRect(x - 4, y + 84, 96, 40);

          // Recessed shadow cavity
          actx.fillStyle = "#1e293b";
          actx.fillRect(x, y, 88, 84);
          bctx.fillStyle = "#222222";
          bctx.fillRect(x, y, 88, 84);
          rctx.fillStyle = "#353535"; // shiny glass
          rctx.fillRect(x + 8, y + 8, 72, 68);

          const lit = ((r * 3 + col * 5) % 4) !== 0;
          actx.fillStyle = lit ? winGlow : winDark;
          actx.fillRect(x + 8, y + 8, 72, 68);

          // Metal security grille bars & mullions
          actx.fillStyle = "#1f2937";
          for (let gx = x + 22; gx < x + 76; gx += 16) actx.fillRect(gx, y + 8, 3, 68);
          actx.fillRect(x + 8, y + 40, 72, 4);
        }
      }
      // Ground-floor ribbed steel rolling shutters
      for (let col = 0; col < 4; col++) {
        const x = col * 128 + 12;
        actx.fillStyle = col === 1 ? "#475569" : "#5c6470";
        actx.fillRect(x, 348, 104, 158);
        bctx.fillStyle = "#404040";
        bctx.fillRect(x, 348, 104, 158);
        rctx.fillStyle = "#707070";
        rctx.fillRect(x, 348, 104, 158);
        for (let sy = 356; sy < 502; sy += 10) {
          actx.fillStyle = "rgba(255,255,255,0.16)";
          actx.fillRect(x + 2, sy, 100, 3);
          actx.fillStyle = "rgba(0,0,0,0.28)";
          actx.fillRect(x + 2, sy + 4, 100, 2);
          bctx.fillStyle = "#a0a0a0";
          bctx.fillRect(x + 2, sy, 100, 4);
        }
      }
    } else if (mode === "apartments" || mode === "glass") {
      const rows = mode === "glass" ? 8 : 4;
      const cols = mode === "glass" ? 6 : 4;
      const pw = S / cols;
      const ph = S / rows;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const x = col * pw + 8;
          const y = r * ph + 10;
          const ww = pw - 16;
          const wh = ph - 18;
          const lit = ((r * 7 + col * 13) % 5) !== 0;
          actx.fillStyle = lit ? winGlow : winDark;
          actx.fillRect(x, y, ww, wh);
          bctx.fillStyle = "#2b2b2b";
          bctx.fillRect(x, y, ww, wh);
          rctx.fillStyle = "#222222";
          rctx.fillRect(x, y, ww, wh);
          actx.fillStyle = "rgba(255,255,255,0.22)";
          actx.fillRect(x, y, ww, 3);
        }
      }
    }

    const map = new THREE.CanvasTexture(alb);
    const bumpMap = new THREE.CanvasTexture(bmp);
    const roughnessMap = new THREE.CanvasTexture(rgh);
    [map, bumpMap, roughnessMap].forEach(t => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
    });
    return { map, bumpMap, roughnessMap };
  }

  function makeSignTex(line1, line2, bgHex, fgHex, borderHex = "#ffffff") {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = fgHex;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 40px Inter, Arial, sans-serif";
    ctx.fillText(line1, 256, line2 ? 46 : 64);
    if (line2) {
      ctx.font = "bold 24px Inter, Arial, sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fillText(line2, 256, 92);
    }
    return new THREE.CanvasTexture(c);
  }

  const PBR = {
    indianShop: makeWeatheredPBR("#d9cfc0", "#1e293b", "#f6d38b", "indian_shop"),
    indianCream: makeWeatheredPBR("#dfd4c1", "#334155", "#fde68a", "apartments"),
    modernGlass: makeWeatheredPBR("#1e293b", "#0f172a", "#38bdf8", "glass"),
    sandstone: makeWeatheredPBR("#e4cfa9", "#000", "#000", "stone"),
    industrial: makeWeatheredPBR("#525e6e", "#000", "#000", "corrugated"),
    hospital: makeWeatheredPBR("#e9edf2", "#334155", "#bae6fd", "apartments")
  };

  const SIGNS = [
    makeSignTex("OSLO CINEMA", "ओस्लो सिनेमा • DOLBY ATMOS", "#7f1d1d", "#fde047"),
    makeSignTex("GANDHI MARKET", "ELECTRONICS & MOBILES", "#1e3a8a", "#ffffff", "#fbbf24"),
    makeSignTex("SHREE CHAMUNDA", "શ્રી ચામુંડા ટ્રેડર્સ • HARDWARE", "#9a3412", "#fef08a"),
    makeSignTex("CHAWLA CHOWK", "KUTCH BAZAAR • SECTOR 12", "#0f766e", "#ffffff"),
    makeSignTex("NEW KUTCH EMPORIUM", "HANDICRAFTS & TEXTILES", "#7c2d12", "#fde68a")
  ];
  const STATION_SIGN = makeSignTex("GANDHIDHAM JN (GIMB)", "गांधीधाम जंक्शन • ગાંધીધામ", "#991b1b", "#fde047");
  const OSLO_ROOF_SIGN = makeSignTex("OSLO", "CINEMA • EST 1950", "#1e1b4b", "#ffb84d", "#ff4fd8");

  function mat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      map: opts.map || null,
      bumpMap: opts.bumpMap || null,
      bumpScale: opts.bumpScale !== undefined ? opts.bumpScale : (opts.bumpMap ? 0.18 : 0),
      roughnessMap: opts.roughnessMap || null,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.72,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.08,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 0
    });
  }

  function addMesh(parent, geo, material, x, y, z, shadow = true) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addRooftopClutter(g, w, h, d, seed = 1) {
    const conc = mat(0xb8afa2, { map: PBR.sandstone.map, bumpMap: PBR.sandstone.bumpMap, roughness: 0.85 });
    // Weathered rooftop parapet walls
    addMesh(g, new THREE.BoxGeometry(w + 0.5, 1.2, 0.55), conc, 0, h + 0.6, d / 2);
    addMesh(g, new THREE.BoxGeometry(w + 0.5, 1.2, 0.55), conc, 0, h + 0.6, -d / 2);
    addMesh(g, new THREE.BoxGeometry(0.55, 1.2, d), conc, w / 2, h + 0.6, 0);
    addMesh(g, new THREE.BoxGeometry(0.55, 1.2, d), conc, -w / 2, h + 0.6, 0);

    // Staircase mumty / headroom
    addMesh(g, new THREE.BoxGeometry(w * 0.25, 2.8, d * 0.25), conc, -w * 0.24, h + 1.4, -d * 0.2);

    // Black & Blue Cylindrical Sintex Water Tanks (multiple sizes)
    const sintexColors = [0x111827, 0x0369a1, 0x0284c7];
    for (const dx of [-w * 0.34, w * 0.34, 0]) {
      for (const dz of [-d * 0.22, d * 0.22]) {
        const tankH = 2.0 + (seed % 3) * 0.5;
        addMesh(g, new THREE.CylinderGeometry(1.15, 1.15, tankH, 14), mat(sintexColors[0], { roughness: 0.45 }), w * 0.24 + dx, h + 1.0, dz - d * 0.22);
        addMesh(g, new THREE.CylinderGeometry(1.0, 1.0, tankH - 0.25, 14), mat(sintexColors[1], { roughness: 0.45 }), w * 0.08 + dx, h + 0.88, dz - d * 0.22);
      }
    }

    // DTH Satellite Dish Antennas
    for (const dx of [-w * 0.34, w * 0.34]) {
      const dish = addMesh(g, new THREE.SphereGeometry(0.85, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0xe2e8f0, { metalness: 0.3 }), dx, h + 1.65, d * 0.32, false);
      dish.rotation.x = 0.85;
      dish.rotation.z = dx > 0 ? -0.4 : 0.4;
      addMesh(g, new THREE.CylinderGeometry(0.08, 0.08, 0.8, 6), mat(0x475569), dx, h + 1.35, d * 0.32, false);
    }

    // Steel Truss Rooftop Billboard Frame (matching reference photo!)
    if (seed % 3 !== 1) {  // Show on 2 out of 3 buildings for variety
      const frameMat = mat(0x334155, { metalness: 0.65, roughness: 0.4 });
      const bx = -w * 0.05, bz = d * 0.15;
      const bw = w * 0.56, bh = 3.8;
      addMesh(g, new THREE.BoxGeometry(0.25, bh + 1.4, 0.25), frameMat, bx - bw * 0.42, h + 1.9, bz, false);
      addMesh(g, new THREE.BoxGeometry(0.25, bh + 1.4, 0.25), frameMat, bx + bw * 0.42, h + 1.9, bz, false);
      for (let gx = -2; gx <= 2; gx++) {
        addMesh(g, new THREE.BoxGeometry(0.12, bh, 0.12), frameMat, bx + gx * (bw * 0.18), h + 2.6, bz, false);
      }
      addMesh(g, new THREE.BoxGeometry(bw, 0.18, 0.18), frameMat, bx, h + 4.4, bz, false);
      addMesh(g, new THREE.BoxGeometry(bw, 0.18, 0.18), frameMat, bx, h + 2.6, bz, false);
      addMesh(g, new THREE.BoxGeometry(bw, 0.18, 0.18), frameMat, bx, h + 1.0, bz, false);
    }

    // Vent pipes & AC condensers on roof
    for (let i = 0; i < (seed % 4 + 1); i++) {
      const px = ((seed * 7 + i * 13) % Math.max(1, Math.floor(w * 2))) - w * 0.5;
      const pz = ((seed * 11 + i * 7) % Math.max(1, Math.floor(d * 2))) - d * 0.5;
      addMesh(g, new THREE.BoxGeometry(0.3, 1.5, 0.3), mat(0x5b6a7f), px, h + 1.2, pz, false);
    }

    // Neon signage trim on parapet
    if (seed % 2 === 0) {
      const neonMat = mat(0xff4fd8, { emissive: 0xff4fd8, emissiveIntensity: 0.15, roughness: 0.1 });
      addMesh(g, new THREE.BoxGeometry(w + 1, 0.15, 0.1), neonMat, 0, h + 1.1, 0, false);
    }
  }

  function addIndianCommercialDetails(g, w, h, d, accentHex, seed) {
    const chhajjaMat = mat(0xa89f91, { roughness: 0.85 });
    const railMat = mat(0x1f2937, { metalness: 0.65, roughness: 0.4 });
    const acMat = mat(0xe2e8f0, { roughness: 0.5 });
    const windowMat = mat(0x1e293b, { roughness: 0.7, metalness: 0.1 });
    const shutterMat = mat(0x2d3748, { metalness: 0.45, roughness: 0.5 });
    const bays = Math.max(2, Math.min(5, Math.round(w / 5)));
    const bayW = w * 0.88 / bays;
    const signTex = SIGNS[seed % SIGNS.length];
    const signMat = mat(0xffffff, { map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.28, roughness: 0.45 });
    const awningMat = mat(accentHex, { map: PBR.industrial.map, bumpMap: PBR.industrial.bumpMap, roughness: 0.6 });

    for (const side of [-1, 1]) {
      const faceZ = side * (d / 2 + 0.05);

      // Overhanging concrete chhajja sunshades & upper floor balconies with iron railings
      for (const fy of [5.2, 9.4]) {
        if (fy >= h - 1.2) continue;
        addMesh(g, new THREE.BoxGeometry(w * 0.92, 0.32, 1.9), chhajjaMat, 0, fy, faceZ + side * 0.85);
        addMesh(g, new THREE.BoxGeometry(w * 0.92, 0.1, 0.1), railMat, 0, fy + 1.05, faceZ + side * 1.72, false);
        for (let rx = -w * 0.44; rx <= w * 0.44; rx += 1.6) {
          addMesh(g, new THREE.BoxGeometry(0.08, 0.95, 0.08), railMat, rx, fy + 0.55, faceZ + side * 1.72, false);
        }
        addMesh(g, new THREE.BoxGeometry(1.1, 0.75, 0.55), acMat, -w * 0.32, fy + 1.2, faceZ + side * 0.3, false);
        addMesh(g, new THREE.BoxGeometry(1.1, 0.75, 0.55), acMat, w * 0.28, fy + 1.2, faceZ + side * 0.3, false);
      }

      // Recessed upper-floor window cavities with metal security grilles
      for (let floor = 1; floor <= 2; floor++) {
        const wy = floor * 4.2 + 2.0;
        if (wy >= h - 1.0) continue;
        for (let col = 0; col < bays; col++) {
          const wx = -w * 0.44 + bayW * (col + 0.5);
          addMesh(g, new THREE.BoxGeometry(bayW * 0.66, 2.2, 0.3), windowMat, wx, wy, faceZ + side * 0.08, false);
          for (let gx = -bayW * 0.25; gx <= bayW * 0.25; gx += 0.45) {
            addMesh(g, new THREE.BoxGeometry(0.07, 2.0, 0.08), railMat, wx + gx, wy, faceZ + side * 0.24, false);
          }
        }
      }

      // Ground-floor ribbed steel rolling shutters with articulated horizontal slats
      for (let col = 0; col < bays; col++) {
        const sx = -w * 0.44 + bayW * (col + 0.5);
        addMesh(g, new THREE.BoxGeometry(bayW * 0.84, 3.4, 0.25), shutterMat, sx, 1.75, faceZ + side * 0.12, false);
        for (let sy = 0.35; sy < 3.35; sy += 0.4) {
          addMesh(g, new THREE.BoxGeometry(bayW * 0.82, 0.06, 0.28), railMat, sx, sy, faceZ + side * 0.26, false);
        }
      }

      // Bilingual signboard & slanted corrugated tin awning
      addMesh(g, new THREE.BoxGeometry(w * 0.86, 1.25, 0.24), signMat, 0, 4.0, faceZ + side * 0.32, false);
      const awn = addMesh(g, new THREE.BoxGeometry(w * 0.94, 0.22, 2.6), awningMat, 0, 3.3, faceZ + side * 1.25);
      awn.rotation.x = side * 0.25;
    }
  }

  function buildBuilding3D(b, tileUnits, idx = 0) {
    const g = new THREE.Group();
    const w = b.tw * tileUnits * 0.88;
    const d = b.th * tileUnits * 0.88;
    const h = Math.max(10, b.height * 0.78);

    const roofMat = mat(b.roofColor, { map: PBR.sandstone.map, bumpMap: PBR.sandstone.bumpMap, roughness: 0.8 });
    const accentMat = mat(b.accent, { emissive: b.accent, emissiveIntensity: 0.55, roughness: 0.3 });
    const glassMat = mat(0x38bdf8, { roughness: 0.12, metalness: 0.85, emissive: 0x0284c7, emissiveIntensity: 0.22 });

    if (b.style === "clock_arch") {
      // Iconic Oslo Circle / Chawla Chowk Parabolic Steel & Concrete Arch with Clock (Reference Photo!)
      const span = w * 1.1;
      const archH = 19;
      const curvePts = [];
      for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * 2 - 1; // -1..1
        const px = t * (span * 0.5);
        const py = archH * (1 - t * t);
        curvePts.push(new THREE.Vector3(px, Math.max(0, py), 0));
      }
      const archCurve = new THREE.CatmullRomCurve3(curvePts);
      const archGeo = new THREE.TubeGeometry(archCurve, 32, 0.85, 10, false);
      const archMat = mat(0xdbe2ea, { map: PBR.sandstone.map, bumpMap: PBR.sandstone.bumpMap, roughness: 0.45, metalness: 0.3 });
      addMesh(g, archGeo, archMat, 0, 0, 0);

      // Concrete base piers
      addMesh(g, new THREE.BoxGeometry(2.4, 3.2, 2.4), mat(0x94a3b8), -span * 0.5, 1.6, 0);
      addMesh(g, new THREE.BoxGeometry(2.4, 3.2, 2.4), mat(0x94a3b8), span * 0.5, 1.6, 0);

      // Suspended illuminated clock ring & dial under apex
      const clockY = archH - 4.2;
      addMesh(g, new THREE.BoxGeometry(span * 0.45, 0.28, 0.28), mat(0x475569, { metalness: 0.7 }), 0, clockY, 0, false);
      const clockRim = addMesh(g, new THREE.CylinderGeometry(2.1, 2.1, 0.9, 24), mat(0x1e293b, { metalness: 0.6 }), 0, clockY, 0);
      clockRim.rotation.x = Math.PI / 2;
      const clockDial = addMesh(g, new THREE.CylinderGeometry(1.75, 1.75, 1.0, 24), mat(0xfef9c3, { emissive: 0xfef08a, emissiveIntensity: 0.9 }), 0, clockY, 0, false);
      clockDial.rotation.x = Math.PI / 2;
      // Clock hands
      addMesh(g, new THREE.BoxGeometry(0.18, 1.2, 1.1), mat(0x0f172a), 0, clockY + 0.45, 0, false);
      addMesh(g, new THREE.BoxGeometry(0.95, 0.16, 1.1), mat(0x0f172a), 0.35, clockY, 0, false);
    } else if (b.style === "indian_market") {
      // Photorealistic Weathered Indian Commercial Building (exact style of left/right buildings in reference photo!)
      const shopPBR = PBR.indianShop;
      const wallM = mat(b.wallColor, { map: shopPBR.map, bumpMap: shopPBR.bumpMap, roughnessMap: shopPBR.roughnessMap, roughness: 0.78 });
      addMesh(g, new THREE.BoxGeometry(w, h, d), wallM, 0, h / 2, 0);
      addIndianCommercialDetails(g, w, h, d, b.accent, idx);
      addRooftopClutter(g, w, h, d, idx);
    } else if (b.style === "indian_apartments" || b.style === "residential") {
      const crPBR = PBR.indianCream;
      addMesh(g, new THREE.BoxGeometry(w, h, d), mat(b.wallColor, { map: crPBR.map, bumpMap: crPBR.bumpMap, roughnessMap: crPBR.roughnessMap, roughness: 0.8 }), 0, h / 2, 0);
      const railM = mat(0x1f2937, { metalness: 0.6, roughness: 0.45 });
      const acM = mat(0xe2e8f0, { roughness: 0.5 });
      for (let fy = 4.5; fy < h - 1; fy += 4.2) {
        addMesh(g, new THREE.BoxGeometry(w + 1.3, 0.35, d + 1.3), mat(0xc7bdb0), 0, fy, 0);
        // Balcony railing + AC unit on upper floors
        addMesh(g, new THREE.BoxGeometry(w * 0.72, 0.12, 0.12), railM, 0, fy + 0.95, d / 2 + 0.55, false);
        addMesh(g, new THREE.BoxGeometry(1.0, 0.7, 0.5), acM, -w * 0.32, fy + 1.1, d / 2 + 0.25, false);
      }
      addRooftopClutter(g, w, h, d, idx + 1);
    } else if (b.style === "cinema") {
      // Historic Oslo Cinema — Rounded corner art-deco concrete tower + vertical fin ribs + glowing rooftop "OSLO" sign
      const crPBR = PBR.indianCream;
      const wallM = mat(0xe6dccb, { map: crPBR.map, bumpMap: crPBR.bumpMap, roughness: 0.72 });
      addMesh(g, new THREE.BoxGeometry(w, h, d), wallM, 0, h / 2, 0);
      // Curved art-deco front bay + vertical ribs
      addMesh(g, new THREE.CylinderGeometry(w * 0.28, w * 0.28, h * 0.95, 20), wallM, -w * 0.22, h * 0.475, d * 0.22);
      for (let rx = -w * 0.42; rx <= w * 0.42; rx += 1.9) {
        addMesh(g, new THREE.BoxGeometry(0.45, h * 0.78, 0.65), mat(0xbab0a0), rx, h * 0.56, d / 2 + 0.25);
      }
      // Entrance marquee & lower OSLO CINEMA sign
      addMesh(g, new THREE.BoxGeometry(w * 0.85, 0.8, 3.8), mat(0x312e81), 0, 4.4, d / 2 + 1.8);
      addMesh(g, new THREE.BoxGeometry(w * 0.78, 1.5, 0.35), mat(0xffffff, { map: SIGNS[0], emissive: 0xffb84d, emissiveIntensity: 0.35 }), 0, 5.4, d / 2 + 0.35, false);
      // Freestanding rooftop OSLO sign
      addMesh(g, new THREE.BoxGeometry(w * 0.58, 2.8, 0.45), mat(0xffffff, { map: OSLO_ROOF_SIGN, emissive: 0xffb84d, emissiveIntensity: 0.7 }), 0, h + 2.2, d * 0.2, false);
      addRooftopClutter(g, w, h, d, 1);
    } else if (b.style === "station") {
      const crPBR = PBR.indianCream;
      addMesh(g, new THREE.BoxGeometry(w, h * 0.65, d * 0.72), mat(0xf0e8d8, { map: crPBR.map, bumpMap: crPBR.bumpMap, roughness: 0.75 }), 0, h * 0.325, -d * 0.08);
      addMesh(g, new THREE.BoxGeometry(w * 0.5, 1.1, 4.8), mat(0xf8fafc), 0, 5.2, d * 0.38);
      for (const px of [-w * 0.2, -w * 0.07, w * 0.07, w * 0.2]) {
        addMesh(g, new THREE.CylinderGeometry(0.45, 0.5, 5.0, 12), mat(0xe2e8f0), px, 2.5, d * 0.54);
      }
      addMesh(g, new THREE.BoxGeometry(w * 0.58, 1.9, 0.4), mat(0xffffff, { map: STATION_SIGN, emissive: 0xf59e0b, emissiveIntensity: 0.3 }), 0, h * 0.65 + 1.2, d * 0.26, false);
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.38, d * 0.38, w * 1.05, 18, 1, false, 0, Math.PI), mat(0x7c2d12, { map: PBR.industrial.map, bumpMap: PBR.industrial.bumpMap }));
      arch.rotation.z = Math.PI / 2;
      arch.position.set(0, 5.5, -d * 0.55);
      arch.castShadow = true;
      g.add(arch);
    } else if (b.style === "samadhi") {
      const stoneM = mat(0xe7d3b0, { map: PBR.sandstone.map, bumpMap: PBR.sandstone.bumpMap, roughness: 0.75 });
      addMesh(g, new THREE.BoxGeometry(w, 1.0, d), mat(0x4d7c4f, { roughness: 0.9 }), 0, 0.5, 0);
      addMesh(g, new THREE.BoxGeometry(w * 0.72, 1.4, d * 0.72), stoneM, 0, 1.2, 0);
      for (let i = -2; i <= 2; i++) {
        addMesh(g, new THREE.BoxGeometry(1.0, 5.2, 1.0), mat(0xb45309), i * (w * 0.14), 4.2, d * 0.3);
        addMesh(g, new THREE.BoxGeometry(1.0, 5.2, 1.0), mat(0xb45309), i * (w * 0.14), 4.2, -d * 0.3);
      }
      addMesh(g, new THREE.BoxGeometry(w * 0.68, 0.7, 1.6), stoneM, 0, 7.0, d * 0.3);
      addMesh(g, new THREE.BoxGeometry(w * 0.68, 0.7, 1.6), stoneM, 0, 7.0, -d * 0.3);
      addMesh(g, new THREE.BoxGeometry(5.5, 2.2, 5.5), mat(0xf8fafc, { roughness: 0.25 }), 0, 3.0, 0);
      addMesh(g, new THREE.CylinderGeometry(0.6, 0.8, 1.8, 12), mat(0xf59e0b, { emissive: 0xf59e0b, emissiveIntensity: 0.8 }), 0, 4.9, 0, false);
    } else if (b.style === "glb_elysian") {
      // Custom User-Provided THE ELYSIAN GLB — rendered by elysian-3d.js
      g.userData.isElysianGLB = true;
    } else if (b.style === "glb_swaminarayan") {
      // Custom User-Provided Shree Swaminarayan Nutan Mandir (Anjar) GLB — 377 meshes, 45 materials
      const plinth = addMesh(g, new THREE.BoxGeometry(w, 0.8, d), mat(0xe7d3b0, { map: PBR.sandstone.map, bumpMap: PBR.sandstone.bumpMap, roughness: 0.78 }), 0, 0.4, 0);
      plinth.name = "swaminarayan_plinth";
      g.userData.isSwaminarayanGLB = true;
      g.userData.targetW = w;
      g.userData.targetD = d;
    } else if (b.style === "temple") {
      const stoneM = mat(0xf5e6cc, { map: PBR.sandstone.map, bumpMap: PBR.sandstone.bumpMap, roughness: 0.75 });
      const shikharaMat = mat(0xc2410c, { map: PBR.sandstone.map, bumpMap: PBR.sandstone.bumpMap, roughness: 0.65 });
      addMesh(g, new THREE.BoxGeometry(w, 2.2, d), stoneM, 0, 1.1, 0);
      addMesh(g, new THREE.BoxGeometry(w * 0.78, h * 0.45, d * 0.78), stoneM, 0, 2.2 + h * 0.225, 0);
      addMesh(g, new THREE.ConeGeometry(Math.min(w, d) * 0.26, h * 0.85, 8), shikharaMat, 0, 2.2 + h * 0.45 + h * 0.42, 0);
      addMesh(g, new THREE.ConeGeometry(Math.min(w, d) * 0.14, h * 0.5, 8), shikharaMat, -w * 0.24, 2.2 + h * 0.45 + h * 0.24, 0);
      addMesh(g, new THREE.ConeGeometry(Math.min(w, d) * 0.14, h * 0.5, 8), shikharaMat, w * 0.24, 2.2 + h * 0.45 + h * 0.24, 0);
      addMesh(g, new THREE.ConeGeometry(0.7, 2.5, 10), mat(0xfbbf24, { metalness: 0.85, roughness: 0.2 }), 0, 2.2 + h * 1.32, 0);
    } else if (b.style === "hospital") {
      const hPBR = PBR.hospital;
      addMesh(g, new THREE.BoxGeometry(w, h, d), mat(0xffffff, { map: hPBR.map, bumpMap: hPBR.bumpMap, roughnessMap: hPBR.roughnessMap, roughness: 0.45 }), 0, h / 2, 0);
      addMesh(g, new THREE.BoxGeometry(w + 0.6, 0.8, d + 0.6), mat(0xcbd5e1), 0, h + 0.4, 0);
      const redMat = mat(0xef4444, { emissive: 0xef4444, emissiveIntensity: 0.75 });
      addMesh(g, new THREE.BoxGeometry(4.8, 0.5, 1.5), redMat, -w * 0.22, h + 0.9, 0, false);
      addMesh(g, new THREE.BoxGeometry(1.5, 0.5, 4.8), redMat, -w * 0.22, h + 0.9, 0, false);
      const pad = new THREE.Mesh(new THREE.RingGeometry(3.5, 4.3, 24), mat(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 0.65 }));
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(w * 0.22, h + 0.85, 0);
      g.add(pad);
    } else if (b.style === "airport") {
      const gPBR = PBR.modernGlass;
      addMesh(g, new THREE.BoxGeometry(w * 0.82, h * 0.52, d * 0.72), mat(0xffffff, { map: gPBR.map, bumpMap: gPBR.bumpMap, roughnessMap: gPBR.roughnessMap }), -w * 0.1, h * 0.26, 0);
      const wingRoof = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.42, d * 0.42, w * 0.86, 16, 1, false, 0, Math.PI), mat(0x94a3b8, { metalness: 0.5, roughness: 0.35 }));
      wingRoof.rotation.z = Math.PI / 2;
      wingRoof.scale.set(1, 0.35, 1);
      wingRoof.position.set(-w * 0.1, h * 0.52, 0);
      g.add(wingRoof);
      addMesh(g, new THREE.CylinderGeometry(2.0, 2.8, h * 1.45, 14), mat(0xe2e8f0), w * 0.38, h * 0.72, 0);
      addMesh(g, new THREE.CylinderGeometry(4.0, 2.8, 3.0, 16), glassMat, w * 0.38, h * 1.48, 0);
      addMesh(g, new THREE.BoxGeometry(4.5, 0.4, 0.4), accentMat, w * 0.38, h * 1.72, 0, false);
    } else if (b.style === "port_crane") {
      // Tall Lattice-Framed Kandla Port Gantry Cranes + Containers (Silhouetted in Golden Sky!)
      const colors = [0xef4444, 0x3b82f6, 0x22c55e, 0xeab308];
      for (let i = 0; i < 4; i++) {
        addMesh(g, new THREE.BoxGeometry(6.2, 2.8, 2.8), mat(colors[i % colors.length], { map: PBR.industrial.map, bumpMap: PBR.industrial.bumpMap }), -w * 0.35 + i * 7.2, 1.4, 2.2);
        addMesh(g, new THREE.BoxGeometry(6.2, 2.8, 2.8), mat(colors[(i + 1) % colors.length], { map: PBR.industrial.map, bumpMap: PBR.industrial.bumpMap }), -w * 0.35 + i * 7.2, 4.2, 2.2);
      }
      const craneMat = mat(0xc2410c, { roughness: 0.45, metalness: 0.55 });
      const cH = h * 1.8;
      // 4 Lattice A-frame Legs
      for (const lx of [-w * 0.28, w * 0.28]) {
        for (const lz of [-d * 0.32, d * 0.1]) {
          addMesh(g, new THREE.BoxGeometry(1.1, cH, 1.1), craneMat, lx, cH / 2, lz);
        }
        addMesh(g, new THREE.BoxGeometry(1.2, 1.2, d * 0.5), craneMat, lx, cH * 0.65, -d * 0.11);
      }
      // Upper Crane Boom & Counterweight
      addMesh(g, new THREE.BoxGeometry(w * 0.68, 1.6, 2.2), craneMat, 0, cH, -d * 0.1);
      addMesh(g, new THREE.BoxGeometry(2.4, 1.4, d * 2.2), craneMat, 0, cH - 0.5, d * 0.25);
      addMesh(g, new THREE.BoxGeometry(3.2, 2.4, 3.0), mat(0xf8fafc), 0, cH - 2.4, d * 0.4, false); // operator cabin
    } else if (b.style === "tank") {
      const tankMat = mat(0xe2e8f0, { metalness: 0.55, roughness: 0.35 });
      for (let rz = -1; rz <= 1; rz++) {
        for (let rx = -0.5; rx <= 0.5; rx += 1) {
          addMesh(g, new THREE.CylinderGeometry(5.2, 5.2, h * 0.72, 20), tankMat, rx * 14, h * 0.36, rz * 14);
        }
      }
        } else if (b.style === "glb_elysian" || b.style === "glb_swaminarayan") {
      // GLB landmark placeholder footprint only (actual model is loaded in main.js).
      const plinth = addMesh(g, new THREE.BoxGeometry(w * 0.92, 0.5, d * 0.92), mat(0xd7d1c7, { map: PBR.sandstone.map, bumpMap: PBR.sandstone.bumpMap, roughness: 0.8 }), 0, 0.25, 0);
      plinth.receiveShadow = true;
      const plaque = addMesh(g, new THREE.BoxGeometry(Math.min(w * 0.55, 10), 0.9, 0.35), mat(0x374151, { roughness: 0.55, metalness: 0.25 }), 0, 0.95, -d * 0.45);
      plaque.castShadow = true;
} else if (b.style === "ship") {
      const hullShape = new THREE.Shape();
      hullShape.moveTo(-w * 0.48, -d * 0.36);
      hullShape.lineTo(w * 0.34, -d * 0.36);
      hullShape.lineTo(w * 0.52, 0);
      hullShape.lineTo(w * 0.34, d * 0.36);
      hullShape.lineTo(-w * 0.48, d * 0.36);
      hullShape.closePath();
      const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 4.5, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelSegments: 2 });
      hullGeo.rotateX(Math.PI / 2);
      addMesh(g, hullGeo, mat(b.wallColor, { roughness: 0.45 }), 0, 4.2, 0);
      addMesh(g, new THREE.BoxGeometry(w * 0.24, 9.0, d * 0.68), mat(0xf8fafc), -w * 0.3, 6.5, 0);
      addMesh(g, new THREE.BoxGeometry(w * 0.26, 1.8, d * 0.7), glassMat, -w * 0.3, 9.2, 0, false);
      addMesh(g, new THREE.CylinderGeometry(1.1, 1.4, 3.8, 12), mat(0xdc2626), -w * 0.32, 12.2, 0);
      addMesh(g, new THREE.BoxGeometry(w * 0.42, 3.0, d * 0.58), mat(0x2563eb, { map: PBR.industrial.map }), w * 0.12, 5.6, 0);
    } else if (b.style === "lighthouse") {
      addMesh(g, new THREE.CylinderGeometry(2.0, 3.8, h * 1.4, 16), mat(0xdc2626), 0, h * 0.7, 0);
      addMesh(g, new THREE.CylinderGeometry(2.6, 2.6, 3.0, 16), mat(0xfde047, { emissive: 0xfde047, emissiveIntensity: 1.2 }), 0, h * 1.45, 0, false);
      addMesh(g, new THREE.ConeGeometry(3.2, 2.8, 16), mat(0x1e293b), 0, h * 1.45 + 2.7, 0);
    } else if (b.style === "industrial") {
      addMesh(g, new THREE.BoxGeometry(w, h * 0.75, d), mat(b.wallColor, { map: PBR.industrial.map, bumpMap: PBR.industrial.bumpMap, roughness: 0.6 }), 0, h * 0.375, 0);
      addMesh(g, new THREE.BoxGeometry(w * 0.98, 0.9, d * 0.98), roofMat, 0, h * 0.75 + 0.45, 0);
      addMesh(g, new THREE.CylinderGeometry(0.9, 1.1, h * 0.65, 10), mat(0x64748b), w * 0.3, h * 0.92, -d * 0.25);
    } else {
      // Civic & Institutional buildings with shaded colonnades & rooftop water tanks
      const crPBR = PBR.indianCream;
      addMesh(g, new THREE.BoxGeometry(w, h, d), mat(b.wallColor, { map: crPBR.map, bumpMap: crPBR.bumpMap, roughnessMap: crPBR.roughnessMap, roughness: 0.72 }), 0, h / 2, 0);
      addRooftopClutter(g, w, h, d, idx);
      addMesh(g, new THREE.BoxGeometry(w + 0.5, 0.45, d + 0.5), accentMat, 0, h - 0.35, 0, false);
    }

    if (b.rotY) g.rotation.y = b.rotY;
    return g;
  }

  // --- Organic Foliage & Street Clutter Models ---
  function buildTree3D(kind) {
    if (window.KUTCH_FLORA) {
      if (kind === true || kind === "palm") return window.KUTCH_FLORA.buildPalm();
      if (kind === "banyan") return window.KUTCH_FLORA.buildBanyan();
      if (kind === "peepal") return window.KUTCH_FLORA.buildPeepal();
      return window.KUTCH_FLORA.buildNeem();
    }
    const g = new THREE.Group();
    const isPalm = kind === true || kind === "palm";
    if (isPalm) {
      addMesh(g, new THREE.CylinderGeometry(0.32, 0.58, 7.8, 8), mat(0x78350f, { roughness: 0.9 }), 0, 3.9, 0);
      const leafMat = mat(0x2d7a47, { roughness: 0.7 });
      for (let i = 0; i < 7; i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(1.0, 4.4, 5), leafMat);
        const a = (i / 7) * Math.PI * 2;
        leaf.position.set(Math.cos(a) * 1.7, 7.6, Math.sin(a) * 1.7);
        leaf.rotation.z = -Math.cos(a) * 1.15;
        leaf.rotation.x = Math.sin(a) * 1.15;
        leaf.castShadow = true;
        g.add(leaf);
      }
    } else if (kind === "acacia") {
      addMesh(g, new THREE.CylinderGeometry(0.25, 0.45, 3.2, 6), mat(0x5c4033, { roughness: 0.9 }), 0, 1.6, 0);
      const flatCrown = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.2, 1.4, 9), mat(0x4d7c4f, { roughness: 0.85 }));
      flatCrown.position.set(0, 3.5, 0);
      flatCrown.castShadow = true;
      g.add(flatCrown);
    } else {
      addMesh(g, new THREE.CylinderGeometry(0.36, 0.86, 4.4, 8), mat(0x523f32, { roughness: 0.94 }), 0, 2.2, 0);
      const cardMat = mat(0x466d34, { roughness: 0.84, side: THREE.DoubleSide });
      for (let i = 0; i < 4; i++) {
        const card = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.0), cardMat);
        card.position.set(0, 5.1, 0);
        card.rotation.y = (i * Math.PI) / 4;
        card.rotation.x = (i % 2 === 0 ? 0.16 : -0.16);
        card.castShadow = true;
        g.add(card);
      }
    }
    return g;
  }

  // --- High-Detail Weathered PBR Models ---
  // Consolidated single implementations (previously potentially duplicated)

  function buildRock3D(scale = 1) {
    const g = new THREE.Group();
    const rockMat = mat(0x9a7b5c, { map: PBR.sandstone.map, bumpMap: PBR.sandstone.bumpMap, roughness: 0.95, metalness: 0.02 });
    const main = addMesh(g, new THREE.DodecahedronGeometry(1.8 * scale, 1), rockMat, 0, 0.9 * scale, 0);
    main.scale.set(1.3, 0.75, 1.1);
    const side = addMesh(g, new THREE.DodecahedronGeometry(1.0 * scale, 0), rockMat, 1.4 * scale, 0.5 * scale, 0.6 * scale);
    side.scale.set(1.1, 0.65, 1.0);
    // Add realistic rock texture variation: moss patches and crack lines
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const off = 0.3 + Math.random() * 0.4;
      const mx = Math.cos(ang) * off;
      const mz = Math.sin(ang) * off;
      addMesh(g, new THREE.BoxGeometry(0.2 * scale, 0.15 * scale, 0.2 * scale), rockMat, mx, 1.05 * scale, mz, false);
    }
    return g;
  }

  function buildStreetLamp3D() {
    const g = new THREE.Group();
    const poleMat = mat(0x334155, { metalness: 0.75, roughness: 0.35 });
    const bulbMat = mat(0xfef08a, { emissive: 0xffc857, emissiveIntensity: 1.5 });
    // Double-arm median lamp with sagging utility wire span
    addMesh(g, new THREE.CylinderGeometry(0.2, 0.4, 11, 12), poleMat, 0, 5.5, 0);
    for (const s of [-1, 1]) {
      const arm = addMesh(g, new THREE.BoxGeometry(0.16, 0.16, 2.8), poleMat, 0, 10.5, s * 1.3, false);
      arm.rotation.x = -s * 0.22;
      // Sagging wire between arms
      const wireGeo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.8, 10.5, s * 1.3), new THREE.Vector3(0, 11.2, 0), new THREE.Vector3(0.8, 10.5, -s * 1.3)), 12, 0.05, 3, false);
      const wireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
      const wire = new THREE.Mesh(wireGeo, wireMat);
      wire.position.set(0, 11.2, 0);
      wire.rotation.x = -0.3 * s;
      g.add(wire);
      addMesh(g, new THREE.SphereGeometry(0.18, 8, 8), bulbMat, 0, 11.55, s * 2.5, false);
    }
    // Add telecom thin wire span to next pole
    addMesh(g, new THREE.BoxGeometry(0.04, 13, 0.04), poleMat, 0, 13, 0, false);
    return g;
  }

  // Double-Arm Highway Median Streetlight (matching center of reference photo!)
  function buildMedianLamp3D() {
    const g = new THREE.Group();
    const poleMat = mat(0x334155, { metalness: 0.75, roughness: 0.35 });
    const bulbMat = mat(0xfef08a, { emissive: 0xffc857, emissiveIntensity: 1.5 });
    addMesh(g, new THREE.CylinderGeometry(0.18, 0.3, 9.5, 8), poleMat, 0, 4.75, 0);
    for (const s of [-1, 1]) {
      const arm = addMesh(g, new THREE.BoxGeometry(0.14, 0.14, 2.4), poleMat, 0, 9.3, s * 1.1, false);
      arm.rotation.x = -s * 0.18;
      addMesh(g, new THREE.BoxGeometry(0.55, 0.18, 0.85), bulbMat, 0, 9.45, s * 2.2, false);
    }
    return g;
  }

  // Concrete Roadside Electric Pole + Crossarms (for sagging overhead utility wires!)
  function buildElectricPole3D() {
    const g = new THREE.Group();
    const conc = mat(0x9ca3af, { roughness: 0.85 });
    const metal = mat(0x334155, { metalness: 0.7 });
    addMesh(g, new THREE.BoxGeometry(0.32, 9.2, 0.32), conc, 0, 4.6, 0);
    addMesh(g, new THREE.BoxGeometry(0.14, 0.16, 2.4), metal, 0, 8.6, 0, false);
    addMesh(g, new THREE.BoxGeometry(0.14, 0.16, 2.0), metal, 0, 7.7, 0, false);
    return g;
  }

  function buildWireSpan3D(x1, y1, z1, x2, y2, z2) {
    const mid = new THREE.Vector3((x1 + x2) / 2, (y1 + y2) / 2 - 0.85, (z1 + z2) / 2);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x1, y1, z1), mid, new THREE.Vector3(x2, y2, z2));
    const geo = new THREE.TubeGeometry(curve, 8, 0.04, 4, false);
    return new THREE.Mesh(geo, mat(0x111827, { roughness: 0.9 }));
  }

  function buildTelecomTower3D() {
    const g = new THREE.Group();
    const m = mat(0x991b1b, { metalness: 0.5, roughness: 0.45 });
    const w = mat(0xe2e8f0, { metalness: 0.5, roughness: 0.45 });
    addMesh(g, new THREE.CylinderGeometry(0.5, 2.2, 26, 4, 1, true), m, 0, 13, 0);
    addMesh(g, new THREE.CylinderGeometry(0.3, 0.6, 8, 4), w, 0, 29, 0);
    addMesh(g, new THREE.SphereGeometry(0.4, 8, 8), mat(0xef4444, { emissive: 0xef4444, emissiveIntensity: 1.5 }), 0, 33.4, 0, false);
    return g;
  }

  function buildThelaCart3D(canopyColor = 0x0284c7) {
    const g = new THREE.Group();
    const wood = mat(0x78350f, { roughness: 0.9 });
    addMesh(g, new THREE.BoxGeometry(2.6, 0.35, 1.5), wood, 0, 0.9, 0);
    for (const wx of [-0.9, 0.9]) {
      for (const wz of [-0.75, 0.75]) {
        const wh = addMesh(g, new THREE.CylinderGeometry(0.42, 0.42, 0.14, 12), mat(0x1f2937), wx, 0.42, wz);
        wh.rotation.x = Math.PI / 2;
      }
    }
    addMesh(g, new THREE.BoxGeometry(0.1, 1.6, 0.1), wood, -1.1, 1.7, -0.65, false);
    addMesh(g, new THREE.BoxGeometry(0.1, 1.6, 0.1), wood, 1.1, 1.7, -0.65, false);
    addMesh(g, new THREE.BoxGeometry(0.1, 1.6, 0.1), wood, -1.1, 1.7, 0.65, false);
    addMesh(g, new THREE.BoxGeometry(0.1, 1.6, 0.1), wood, 1.1, 1.7, 0.65, false);
    addMesh(g, new THREE.BoxGeometry(2.7, 0.15, 1.6), mat(canopyColor), 0, 2.5, 0);
    // Goods crates
    addMesh(g, new THREE.BoxGeometry(0.8, 0.45, 0.7), mat(0x22c55e), -0.5, 1.3, 0, false);
    addMesh(g, new THREE.BoxGeometry(0.8, 0.45, 0.7), mat(0xf59e0b), 0.5, 1.3, 0, false);
    return g;
  }

  function buildPlane3D() {
    const g = new THREE.Group();
    const white = mat(0xf8fafc, { roughness: 0.25, metalness: 0.3 });
    const blue = mat(0x0284c7, { roughness: 0.35 });
    const body = addMesh(g, new THREE.CylinderGeometry(1.2, 1.2, 15, 16), white, 0, 2.2, 0);
    body.rotation.z = Math.PI / 2;
    const nose = addMesh(g, new THREE.ConeGeometry(1.2, 3.2, 16), white, 9.1, 2.2, 0);
    nose.rotation.z = -Math.PI / 2;
    addMesh(g, new THREE.BoxGeometry(3.2, 0.28, 18), white, 0, 2.0, 0);
    addMesh(g, new THREE.BoxGeometry(2.4, 3.8, 0.35), blue, -6.8, 4.0, 0);
    return g;
  }

  function buildPlayer3D(shirtColor = 0xff4fd8, pantsColor = 0x1e293b) {
    const g = new THREE.Group();
    const shirt = mat(shirtColor, { roughness: 0.55 });
    const pants = mat(pantsColor, { roughness: 0.72 });
    const skin = mat(0xc68642, { roughness: 0.65 });

    const leftLeg = addMesh(g, new THREE.CylinderGeometry(0.15, 0.13, 0.9, 8), pants, 0, 0.45, -0.18);
    const rightLeg = addMesh(g, new THREE.CylinderGeometry(0.15, 0.13, 0.9, 8), pants, 0, 0.45, 0.18);
    addMesh(g, new THREE.CylinderGeometry(0.26, 0.22, 0.95, 10), shirt, 0, 1.35, 0);
    addMesh(g, new THREE.SphereGeometry(0.28, 10, 10), skin, 0, 2.06, 0);

    return { group: g, leftLeg, rightLeg };
  }

  // --- Authentic Indian Vehicle Fleet ---
  function buildCar3D(colorOverride = null, type = "thar") {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);
    const wheels = [];

    const isThar = type === "thar";
    const isHarrier = type === "harrier";
    const isBaleno = type === "baleno";
    const isDzire = type === "dzire";
    const isAuto = type === "auto";
    const isBullet = type === "bullet";
    const isAce = type === "ace";

    // Color palette per type
    const typeColors = {
      thar: colorOverride || 0x181c24,
      harrier: colorOverride || 0x3b424c,
      baleno: colorOverride || 0x7c8594,
      dzire: colorOverride || 0xf1f5f9,
      auto: colorOverride || 0x14532d,
      bullet: colorOverride || 0x111827,
      ace: colorOverride || 0xeab308,
      pulsar: colorOverride || 0x1e293b,
      activa: colorOverride || 0xfff3e0,
      "tata-407": colorOverride || 0x1e293b,
      "mahindra-jeep": colorOverride || 0x526d82,
      helicopter: colorOverride || 0x8b5a2b,
      "c-17": colorOverride || 0x3b424c
    };
    const col = typeColors[type];
    const bodyM = new THREE.MeshPhysicalMaterial({
      color: col,
      metalness: isThar ? 0.55 : isHarrier ? 0.72 : isBaleno || isDzire ? 0.35 : isAuto ? 0.3 : isBullet ? 0.7 : 0.35,
      roughness: isThar ? 0.24 : isHarrier ? 0.2 : isBaleno || isDzire ? 0.2 : isAuto ? 0.32 : 0.25,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14
    });
    const trimM = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: isThar ? 0.78 : isHarrier ? 0.7 : isBaleno ? 0.25 : isDzire ? 0.22 : isAuto ? 0.4 : 0.3,
      metalness: isThar ? 0.0 : isHarrier ? 0.0 : isBaleno ? 0.0 : isDzire ? 0.0 : isAuto ? 0.0 : 0.0
    });
    addContactShadow(root, isThar ? 4.8 : isHarrier ? 4.9 : isBullet ? 2.2 : 4.4, isThar ? 2.5 : isHarrier ? 2.4 : isBullet ? 0.9 : 2.2);

    if (isThar) {
      // Lower chassis, flared wheel fenders & front/rear bumpers
      addBox(body, 4.3, 0.95, 2.05, 0, 0.95, 0, bodyM);
      addBox(body, 4.5, 0.28, 2.15, 0, 0.52, 0, trimM);
      // Hardtop cabin
      addBox(body, 2.55, 0.92, 1.92, -0.45, 1.85, 0, trimM);
      addBox(body, 2.2, 0.72, 1.96, -0.42, 1.82, 0, bodyM, false);
      // Flat hood & 7-slot vertical front grille + round LED headlamps
      addBox(body, 1.35, 0.14, 1.88, 1.48, 1.45, 0, bodyM);
      addBox(body, 0.15, 0.58, 1.2, 2.16, 1.08, 0, trimM);
      for (let s = -0.45; s <= 0.45; s += 0.18) {
        addBox(body, 0.18, 0.42, 0.08, 2.18, 1.08, s, new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.1 }), false);
      }
      for (const sz of [-0.75, 0.75]) {
        const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 14), new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }));
        hl.rotation.z = Math.PI / 2;
        hl.position.set(2.18, 1.08, sz);
        body.add(hl);
        addBox(body, 0.14, 0.34, 0.22, -2.18, 1.05, sz, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4 }), false);
      }
      // Tailgate-mounted Spare Wheel!
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.28, 16), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88, metalness: 0.05 }));
      spare.rotation.z = Math.PI / 2;
      spare.position.set(-2.32, 1.25, 0);
      body.add(spare);
      const spareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 10), new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.2 }));
      spareRim.rotation.z = Math.PI / 2;
      spareRim.position.set(-2.32, 1.25, 0);
      body.add(spareRim);
      addPlate(body, 2.28, 0.55, 0, Math.PI / 2, 0);
      addPlate(body, -2.28, 0.62, 0, -Math.PI / 2, 0);
      for (const [wx, wz] of [[1.38, 1.08], [1.38, -1.08], [-1.38, 1.08], [-1.38, -1.08]]) {
        wheels.push(addWheel(root, wx, 0.48, wz, 0.48, 0.36));
      }
    } else if (isHarrier) {
      // Tata Harrier / Creta-style Mid-Size SUV
      const col2 = col;
      const bodyM2 = new THREE.MeshPhysicalMaterial({ color: col2, metalness: 0.72, roughness: 0.2, clearcoat: 0.85, clearcoatRoughness: 0.14 });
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
      const mesh = new THREE.Mesh(geo, bodyM2);
      mesh.castShadow = true;
      body.add(mesh);
      addBox(body, 1.9, 0.56, 1.84, -0.45, 1.56, 0, bodyM, false);
      // Connected Front DRL bar & Rear LED strip
      addBox(body, 0.12, 0.12, 1.75, 2.42, 1.05, 0, new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }), false);
      addBox(body, 0.12, 0.14, 1.75, -2.36, 1.12, 0, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4 }), false);
      addPlate(body, 2.48, 0.62, 0, Math.PI / 2, 0);
      addPlate(body, -2.4, 0.68, 0, -Math.PI / 2, 0);
      for (const [wx, wz] of [[1.45, 1.05], [1.45, -1.05], [-1.45, 1.05], [-1.45, -1.05]]) {
        wheels.push(addWheel(root, wx, 0.46, wz, 0.46, 0.32));
      }
    } else if (isBaleno || isDzire) {
      const isSedan = type === "dzire";
      const c = colorOverride || (isSedan ? 0xf1f5f9 : 0x7c8594);
      const bodyM3 = new THREE.MeshPhysicalMaterial({ color: c, metalness: isSedan ? 0.35 : 0.72, roughness: 0.2, clearcoat: 0.85, clearcoatRoughness: 0.14 });
      addContactShadow(root, isSedan ? 4.4 : 4.4, isSedan ? 2.2 : 2.2);
      const shape = new THREE.Shape();
      shape.moveTo(-2.1, 0.35);
      shape.lineTo(2.15, 0.35);
      shape.lineTo(2.2, 0.8);
      shape.lineTo(1.05, 1.05);
      shape.lineTo(0.35, 1.62);
      if (isSedan) {
        shape.lineTo(-1.55, 1.08);
        shape.lineTo(-2.15, 1.02);
      } else {
        shape.lineTo(-1.95, 1.12);
      }
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: isSedan ? 1.84 : 1.84, bevelEnabled: true, bevelThickness: isSedan ? 0.12 : 0.12, bevelSize: isSedan ? 0.08 : 0.08, bevelSegments: isSedan ? 2 : 2 });
      geo.translate(0, 0, -0.92);
      const mesh = new THREE.Mesh(geo, bodyM3);
      mesh.castShadow = true;
      body.add(mesh);
      addBox(body, 1.55, 0.48, 1.72, -0.25, 1.36, 0, new THREE.MeshPhysicalMaterial({ color: 0x0b1320, metalness: 0.2, roughness: 0.08, clearcoat: 1.0, opacity: 0.92, transparent: true }), false);
      addBox(body, 0.12, 0.22, 0.42, 2.2, 0.78, -0.65, new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }), false);
      addBox(body, 0.12, 0.22, 0.42, 2.2, 0.78, 0.65, new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }), false);
      addBox(body, 0.12, 0.24, 0.45, -2.14, 0.92, -0.64, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4 }), false);
      addBox(body, 0.12, 0.24, 0.45, -2.14, 0.92, 0.64, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4 }), false);
      addPlate(body, 2.25, 0.52, 0, Math.PI / 2, 0);
      addPlate(body, -2.18, 0.58, 0, -Math.PI / 2, 0);
      for (const [wx, wz] of [[1.32, 0.96], [1.32, -0.96], [-1.32, 0.96], [-1.32, -0.96]]) {
        wheels.push(addWheel(root, wx, 0.4, wz, 0.4, 0.28));
      }
    } else if (isAuto) {
      // Iconic Green & Yellow Bajaj RE Auto-Rickshaw!
      addContactShadow(root, 3.0, 1.8);
      const greenM = new THREE.MeshPhysicalMaterial({ color: 0x14532d, metalness: 0.3, roughness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.14 });
      const yellowCanopy = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.1 });
      addBox(body, 2.5, 0.72, 1.48, -0.1, 0.72, 0, bodyM);
      addBox(body, 0.65, 1.1, 1.1, 1.05, 0.85, 0, bodyM);
      // Windshield + yellow canopy roof
      const ws = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.12, 12), new THREE.MeshPhysicalMaterial({ color: 0x0b1320, metalness: 0.2, roughness: 0.08, clearcoat: 1.0, opacity: 0.92, transparent: true }));
      ws.rotation.z = -0.25;
      ws.position.set(0.75, 1.5, 0);
      body.add(ws);
      addBox(body, 2.35, 0.22, 1.44, -0.18, 1.92, 0, yellowCanopy);
      addBox(body, 0.8, 0.65, 1.38, -0.95, 1.45, 0, yellowCanopy);
      // Single front round headlamp & rear taillights
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12), new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }));
      hl.rotation.z = Math.PI / 2;
      hl.position.set(1.4, 0.85, 0);
      body.add(hl);
      addBox(body, 0.1, 0.18, 0.25, -1.36, 0.78, -0.52, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4 }), false);
      addBox(body, 0.1, 0.18, 0.25, -1.36, 0.78, 0.52, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4 }), false);
      wheels.push(addWheel(root, 1.05, 0.32, 0, 0.32, 0.22));
      wheels.push(addWheel(root, -0.92, 0.32, 0.7, 0.32, 0.22));
      wheels.push(addWheel(root, -0.92, 0.32, -0.7, 0.32, 0.22));
    } else if (isBullet) {
      // Royal Enfield Classic / Bullet-style Motorcycle
      addContactShadow(root, 2.2, 0.9);
      const frameM = new THREE.MeshPhysicalMaterial({ color: 0x111827, metalness: 0.7, roughness: 0.2, clearcoat: 0.85, clearcoatRoughness: 0.1 });
      addBox(body, 1.5, 0.38, 0.26, 0, 0.62, 0, bodyM);
      // Teardrop fuel tank
      addBox(body, 0.62, 0.34, 0.36, 0.28, 0.95, 0, new THREE.MeshPhysicalMaterial({ color: 0x7f1d1d, metalness: 0.6, roughness: 0.2, clearcoat: 0.85, clearcoatRoughness: 0.1 }));
      // Chrome exhaust
      addBox(body, 0.08, 0.55, 0.08, 0.62, 1.05, 0, new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.92, roughness: 0.12 }), false);
      addBox(body, 0.08, 0.08, 0.72, 0.58, 1.28, 0, new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.92, roughness: 0.12 }), false);
      // Circular headlamp
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 12), new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }));
      hl.rotation.z = Math.PI / 2;
      hl.position.set(0.75, 1.08, 0);
      body.add(hl);
      // Rider silhouette + helmet
      addBox(body, 0.35, 0.72, 0.46, -0.18, 1.32, 0, new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }));
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25 }));
      helm.position.set(-0.12, 1.84, 0);
      body.add(helm);
      wheels.push(addWheel(root, 0.76, 0.34, 0, 0.34, 0.14));
      wheels.push(addWheel(root, -0.74, 0.34, 0, 0.34, 0.16));
    } else if (isAce) {
      // Tata Ace (Chhota Hathi) or Eicher Box Truck
      const isBox = type === "eicher";
      const len = isBox ? 5.8 : 4.1;
      addContactShadow(root, len, 2.2);
      const cabM = new THREE.MeshPhysicalMaterial({ color: isBox ? 0xf8fafc : 0xeab308, metalness: 0.35, roughness: 0.3, clearcoat: 0.85, clearcoatRoughness: 0.3 });
      addBox(body, isBox ? 1.65 : 1.35, isBox ? 2.1 : 1.65, isBox ? 2.05 : 1.68, len * 0.32, isBox ? 1.45 : 1.15, 0, bodyM);
      addBox(body, 0.15, 0.72, isBox ? 1.9 : 1.54, len * 0.32 + (isBox ? 0.78 : 0.62), isBox ? 1.85 : 1.42, 0, new THREE.MeshPhysicalMaterial({ color: 0x0b1320, metalness: 0.2, roughness: 0.08, clearcoat: 1.0, opacity: 0.92, transparent: true }));
      // Cargo box or canvas-covered pickup bed
      const cargoM = new THREE.MeshPhysicalMaterial({ color: isBox ? 0xe2e8f0 : 0x3f3f46, roughness: 0.75, metalness: 0.0, clearcoat: 0.85, clearcoatRoughness: 0.3 });
      addBox(body, len * 0.62, isBox ? 2.35 : 1.45, isBox ? 2.12 : 1.72, -len * 0.18, isBox ? 1.65 : 1.25, 0, cargoM);
      addBox(body, 0.12, 0.24, 0.36, len * 0.48, 0.75, -0.62, new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }), false);
      addBox(body, 0.12, 0.24, 0.36, len * 0.48, 0.75, 0.62, new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }), false);
      addBox(body, 0.12, 0.22, 0.4, -len * 0.5, 0.68, -0.65, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4 }), false);
      addBox(body, 0.12, 0.22, 0.4, -len * 0.5, 0.68, 0.65, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4 }), false);
      const ax = len * 0.32;
      for (const [wx, wz] of [[ax, 0.95], [ax, -0.95], [-ax, 0.95], [-ax, -0.95]]) {
        wheels.push(addWheel(root, wx, isBox ? 0.48 : 0.38, wz, isBox ? 0.48 : 0.38, 0.3));
      }
    } else if (type === "pulsar") {
      // Bajaj Pulsar / Yamaha FZ-style Street Motorcycle
      addContactShadow(root, 2.0, 0.8);
      const frameM = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3, clearcoat: 0.85, clearcoatRoughness: 0.1 });
      addBox(body, 1.4, 0.34, 0.28, 0, 0.32, 0, bodyM);
      // Fuel tank
      addBox(body, 0.58, 0.3, 0.34, 0.52, 0.88, 0, new THREE.MeshPhysicalMaterial({ color: 0x3d4350, metalness: 0.5, roughness: 0.2, clearcoat: 0.85, clearcoatRoughness: 0.1 }));
      // Rear seat cowl
      addBox(body, 0.4, 0.42, 0.24, -0.7, 1.22, 0, new THREE.MeshPhysicalMaterial({ color: 0x1e293b, roughness: 0.7 }));
      // Handlebar & controls
      addBox(body, 0.2, 0.6, 0.2, 1.28, 1.7, 0, new THREE.MeshPhysicalMaterial({ color: 0x3b4257, metalness: 0.4, roughness: 0.3 }));
      // Headlamp
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 12), new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }));
      hl.rotation.z = Math.PI / 2;
      hl.position.set(1.35, 1.05, 0);
      body.add(hl);
      // Rider silhouette
      addBox(body, 0.3, 0.7, 0.32, -0.5, 2.0, 0, new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 }));
      wheels.push(addWheel(root, 0.7, 0.32, 0, 0.32, 0.14));
      wheels.push(addWheel(root, -0.65, 0.32, 0, 0.32, 0.16));
    } else if (type === "activa") {
      // Honda Activa / TVS Jupiter-style Scooter
      addContactShadow(root, 1.8, 0.9);
      const scooterM = new THREE.MeshPhysicalMaterial({ color: 0xfff3e0, metalness: 0.4, roughness: 0.25, clearcoat: 0.85, clearcoatRoughness: 0.1 });
      // Floorboard
      addBox(body, 1.6, 0.2, 0.5, 0, 0.45, 0, scooterM);
      // Front apron
      addBox(body, 0.5, 0.3, 0.3, 0.7, 0.9, 0, scooterM);
      // Rear apron
      addBox(body, 0.5, 0.3, 0.3, -0.7, 0.9, 0, scooterM);
      // Shield/visor
      addBox(body, 0.6, 0.4, 0.2, 0, 1.55, 0, new THREE.MeshPhysicalMaterial({ color: 0x0b1320, metalness: 0.2, roughness: 0.1, clearcoat: 1.0, opacity: 0.92, transparent: true }));
      // Rearview mirror
      addBox(body, 0.1, 0.3, 0.15, 1.5, 1.35, 0, new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.3 }));
      // Headlamp
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 12), new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }));
      hl.rotation.z = Math.PI / 2;
      hl.position.set(0.8, 1.0, 0);
      body.add(hl);
      // Handlebar
      addBox(body, 0.3, 0.5, 0.2, 0, 1.65, 0, new THREE.MeshPhysicalMaterial({ color: 0x3b4257, metalness: 0.4, roughness: 0.3 }));
      // Seat
      addBox(body, 0.8, 0.25, 0.3, 0, 1.95, 0, new THREE.MeshPhysicalMaterial({ color: 0xfff3e0, roughness: 0.3 }));
      wheels.push(addWheel(root, 0.75, 0.28, 0.15, 0.28, 0.12));
      wheels.push(addWheel(root, -0.75, 0.28, 0.15, 0.28, 0.12));
    } else if (type === "tata-407") {
      // Tata 407 Medium Truck
      addContactShadow(root, 7.5, 2.6);
      const truckM = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.25, clearcoat: 0.85, clearcoatRoughness: 0.1 });
      const cabM = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, metalness: 0.35, roughness: 0.2, clearcoat: 0.85, clearcoatRoughness: 0.1 });
      // Cab
      addBox(body, 2.8, 2.2, 2.4, 0, 1.5, 0, truckM);
      // Cab roof
      addBox(body, 2.6, 0.8, 2.2, 0, 3.3, 0, cabM);
      // Front grille
      addBox(body, 0.5, 0.3, 1.8, 1.3, 1.65, 0, new THREE.MeshStandardMaterial({ color: 0x3b4257, metalness: 0.4, roughness: 0.4 }));
      // Headlamps (2)
      for (const sx of [-0.6, 0.6]) {
        const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.15, 10), new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }));
        hl.rotation.z = Math.PI / 2;
        hl.position.set(sx, 1.7, 1.1);
        body.add(hl);
      }
      // Side mirrors
      for (const mx of [-1.4, 1.4]) {
        addBox(body, 0.15, 0.45, 0.3, mx, 1.7, 1.2, new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.3 }));
      }
      // Rear cargo area separation line
      addBox(body, 0.08, 2.4, 2.4, 0, 1.5, 1.2, new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.6, roughness: 0.3 }));
      // Twin rear wheels (4 total)
      for (const [wx, wz] of [[1.4, 1.3], [1.4, -1.3], [-1.4, 1.3], [-1.4, -1.3]]) {
        wheels.push(addWheel(root, wx, 0.6, wz, 0.6, 0.35));
      }
      // Number plate
      addPlate(body, 0, 0.5, 2.55, 0, 0);
    } else if (type === "mahindra-jeep") {
      // Mahindra Thar / Scropio-style Open Jeep
      addContactShadow(root, 4.5, 2.8);
      const jeepM = new THREE.MeshPhysicalMaterial({ color: 0x526d82, metalness: 0.55, roughness: 0.3, clearcoat: 0.85, clearcoatRoughness: 0.1 });
      const softTopM = new THREE.MeshPhysicalMaterial({ color: 0x3b4257, metalness: 0.2, roughness: 0.5, clearcoat: 0.9, clearcoatRoughness: 0.2 });
      // Chassis
      addBox(body, 4.2, 0.9, 2.2, 0, 0.75, 0, jeepM);
      // Wheel arches
      for (const wx of [-1.3, 1.3]) {
        addBox(body, 0.6, 0.5, 0.6, wx, 0.75, 1.1, new THREE.MeshStandardMaterial({ color: 0x3b4257, metalness: 0.5, roughness: 0.4 }));
      }
      // Soft canvas top
      addBox(body, 3.0, 0.5, 2.0, 0, 1.6, 0, softTopM);
      // Front bumper
      addBox(body, 0.4, 0.3, 1.0, 0, 0.4, 1.15, new THREE.MeshStandardMaterial({ color: 0x526d82, metalness: 0.6, roughness: 0.3 }));
      // Rear bumper
      addBox(body, 0.4, 0.3, 1.0, 0, 0.4, -1.15, new THREE.MeshStandardMaterial({ color: 0x526d82, metalness: 0.6, roughness: 0.3 }));
      // Headlamps (2)
      for (const sx of [-0.9, 0.9]) {
        const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 10), new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 }));
        hl.rotation.z = Math.PI / 2;
        hl.position.set(sx, 1.1, 1.05);
        body.add(hl);
      }
      // Side vents
      addBox(body, 0.3, 0.6, 0.2, -1.8, 0.75, 0, new THREE.MeshStandardMaterial({ color: 0x3b4257, metalness: 0.3, roughness: 0.5 }));
      addBox(body, 0.3, 0.6, 0.2, 1.8, 0.75, 0, new THREE.MeshStandardMaterial({ color: 0x3b4257, metalness: 0.3, roughness: 0.5 }));
      // Roll bar
      addBox(body, 0.1, 1.2, 0.1, 0, 1.8, 0, new THREE.MeshStandardMaterial({ color: 0x3b4257, metalness: 0.5, roughness: 0.5 }));
      // Mirrors
      for (const mx of [-1.2, 1.2]) {
        addBox(body, 0.1, 0.3, 0.2, mx, 1.0, 0.8, new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.3 }));
      }
      for (const [wx, wz] of [[1.25, 0.44], [1.25, -0.44], [-1.25, 0.44], [-1.25, -0.44]]) {
        wheels.push(addWheel(root, wx, 0.44, wz, 0.44, 0.32));
      }
    } else if (type === "helicopter") {
      // Pawan Hans / Indian Civil Helicopter
      addContactShadow(root, 6.0, 5.2);
      const heliM = new THREE.MeshPhysicalMaterial({ color: 0x8b5a2b, metalness: 0.5, roughness: 0.25, clearcoat: 0.85, clearcoatRoughness: 0.1 });
      // Main body (fuselage)
      addBox(body, 1.2, 0.4, 8.0, 0, 0.3, 0, heliM);
      // Tail rotor
      addBox(body, 0.2, 0.2, 3.5, 0.55, 0.3, 0, heliM);
      // Main rotor mast
      addBox(body, 0.1, 2.5, 0.1, 0, 0.6, 0, new THREE.MeshStandardMaterial({ color: 0x526d82, metalness: 0.6, roughness: 0.3 }));
      // Main rotor disk (as flat mesh)
      const rotor = new THREE.Mesh(
        new THREE.PlaneGeometry(4.5, 4.5),
        new THREE.MeshStandardMaterial({ color: 0x8b5a2b, metalness: 0.8, roughness: 0.1, side: THREE.DoubleSide })
      );
      rotor.rotation.x = -Math.PI / 2;
      rotor.position.set(0, 2.8, 0);
      body.add(rotor);
      // Skid landing gears
      for (const sx of [-1.8, 1.8]) {
        addBox(body, 0.3, 0.2, 2.5, sx, 0.3, 1.3, new THREE.MeshStandardMaterial({ color: 0x526d82, metalness: 0.6, roughness: 0.4 }));
        const ski = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.15, 0.3), new THREE.MeshStandardMaterial({ color: 0x526d82, metalness: 0.6, roughness: 0.4 }));
        ski.position.set(sx, 0.25, 0);
        body.add(ski);
      }
      // Pilot cabin
      addBox(body, 0.7, 0.5, 0.8, 0, 0.85, 7.2, new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.2, roughness: 0.3, clearcoat: 1.0, opacity: 0.92, transparent: true }));
      // Tail fin
      addBox(body, 0.2, 0.5, 1.5, 0.5, 0.5, 5.0, new THREE.MeshStandardMaterial({ color: 0x526d82, metalness: 0.5, roughness: 0.3 }));
      wheels.push(addWheel(root, 0, 0.3, 0, 0.3, 0.08));
    } else if (type === "npc") {
      // Simple GTA-style pedestrian
      addContactShadow(root, 0.8, 0.5);
      const npcM = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, metalness: 0.3, roughness: 0.5 });
      // Legs
      addBox(body, 0.3, 1.0, 0.3, -0.2, 0.0, 0.0, npcM);
      addBox(body, 0.3, 1.0, 0.3, 0.2, 0.0, 0.0, npcM);
      // Torso
      addBox(body, 0.6, 1.2, 0.4, 0, 1.0, 0.0, npcM);
      // Arms
      addBox(body, 0.2, 0.8, 0.3, -0.5, 1.4, 0.0, npcM);
      addBox(body, 0.2, 0.8, 0.3, 0.5, 1.4, 0.0, npcM);
      // Head
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), npcM);
      head.position.set(0, 2.1, 0.0);
      body.add(head);
      // Simple walking animation will be driven from outside
      wheels.push(addWheel(root, 0.15, 0.2, 0.1, 0.2, 0.1));
    } else if (type === "c-17") {
      // Boeing C-17 Globemaster / Indian IAF Transport Aircraft
      addContactShadow(root, 12.0, 10.0);
      const cargoM = new THREE.MeshPhysicalMaterial({ color: 0x3b424c, metalness: 0.45, roughness: 0.3, clearcoat: 0.85, clearcoatRoughness: 0.1 });
      const trimM = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.2, roughness: 0.2 });
      // Fuselage main cylinder
      addBox(body, 14.0, 4.0, 4.5, 0, 2.0, 0, cargoM);
      // Vertical stabilizer / tail fin
      addBox(body, 1.5, 3.5, 2.0, 5.8, 3.5, 0, cargoM);
      addBox(body, 1.5, 3.5, 2.0, -5.8, 3.5, 0, cargoM);
      // Horizontal stabilizer / wings
      addBox(body, 18.0, 1.0, 3.0, 0, 1.8, 0, cargoM);
      // Cockpit nose
      addBox(body, 3.0, 2.5, 3.0, -5.5, 3.0, 0, cargoM);
      // Cargo door on side
      addBox(body, 0.8, 3.0, 3.5, 5.2, 1.5, 0, trimM);
      // Engine nacelles (2)
      for (const sx of [-6.5, 6.5]) {
        addBox(body, 1.2, 1.5, 2.0, sx, 2.5, 0, cargoM);
      }
      // Main landing gear (4 wheels)
      for (const [wx, wz] of [[3.5, 1.8], [3.5, -1.8], [-3.5, 1.8], [-3.5, -1.8]]) {
        wheels.push(addWheel(root, wx, 0.8, wz, 0.8, 0.4));
      }
      // Tail wheel
      wheels.push(addWheel(root, 0, 0.3, 6.5, 0.3, 0.2));
      // Rotating propellers (2)
      for (const px of [-7, 7]) {
        const prop = new THREE.Mesh(
          new THREE.CylinderGeometry(0.4, 0.4, 6, 12),
          new THREE.MeshStandardMaterial({ color: 0x526d82, metalness: 0.7, roughness: 0.2 })
        );
        prop.rotation.z = Math.PI / 2;
        prop.position.set(px, 2.2, 0);
        body.add(prop);
      }
    }

    return { group: root, bodyGroup: body, wheels, type };
  }

  // --- Pedestrian Builder ---
  function buildNPC3D() {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const skinM = new THREE.MeshPhysicalMaterial({ color: 0xb07a52, roughness: 0.55, sheen: 0.3 });
    const clothM = new THREE.MeshPhysicalMaterial({ color: 0x334155, roughness: 0.75 });

    // Legs
    addBox(body, 0.3, 1.0, 0.3, -0.2, 0.0, 0.0, clothM);
    addBox(body, 0.3, 1.0, 0.3, 0.2, 0.0, 0.0, clothM);
    // Torso
    addBox(body, 0.6, 1.2, 0.4, 0, 1.0, 0.0, clothM);
    // Arms
    addBox(body, 0.2, 0.8, 0.3, -0.5, 1.4, 0.0, clothM);
    addBox(body, 0.2, 0.8, 0.3, 0.5, 1.4, 0.0, clothM);
    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), skinM);
    head.position.set(0, 2.1, 0.0);
    body.add(head);

    return { group: root, bodyGroup: body, wheels: [], type: "npc" };
  }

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
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 16), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88, metalness: 0.05 }));
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.56, r * 0.56, w + 0.02, 10), new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.2 }));
    rim.rotation.x = Math.PI / 2;
    const cal = new THREE.Mesh(new THREE.BoxGeometry(r * 0.35, r * 0.35, w * 0.6), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
    cal.position.set(r * 0.25, 0, 0);
    wg.add(tire, rim, cal);
    parent.add(wg);
    return wg;
  }

  function addPlate(parent, x, y, z, rotY, idx = 0) {
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.22),
      new THREE.MeshBasicMaterial({ map: makePlateTex("GJ 12 CD 4512") })
    );
    p.position.set(x, y, z);
    p.rotation.y = rotY;
    parent.add(p);
  }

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

  function addContactShadow(parent, length, width) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(length * 1.15, width * 1.2),
      new THREE.MeshBasicMaterial({ map: CONTACT_SHADOW_TEX, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.03;
    parent.add(m);
  }

  const CONTACT_SHADOW_TEX = (() => {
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
  })();

  return {
    buildBuilding3D,
    buildTree3D,
    buildRock3D,
    buildStreetLamp3D,
    buildMedianLamp3D,
    buildElectricPole3D,
    buildWireSpan3D,
    buildTelecomTower3D,
    buildThelaCart3D,
    buildPlane3D,
    buildPlayer3D,
    buildCar3D,
    buildNPC3D
  };
})();
