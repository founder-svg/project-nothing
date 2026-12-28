// Shared cached PBR material & CanvasTexture library (sRGB-aware, disposable).
// Incorporates weathered asphalt, concrete, and road/bridge materials from city-hq.js.
export function createMaterialLibrary() {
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
