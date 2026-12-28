// World 3D Geometry Builder:
// - Sky dome, animated ocean shader, heightmapped terrain with tiled bump detail
// - 3D kerbed asphalt roads, raised brick footpaths & medians (ported from city-hq.js)
// - NH-41 concrete flyover bridge with drivable sloped ramps (registered as surface layer)
// - Oslo Circle plaza, monument, neon ring & parabolic steel clock arch
// - Wired props: thela carts, telecom towers, electric poles, sagging wires, POI beacons
// - InstancedMesh foliage & rocks (cuts hundreds of draw calls down to ~7)
import { ATMOSPHERE_PRESETS, TILE_M } from "../core/config.js";
import { createVolumetricClouds } from "./cloudShader.js";
import { createAtmosphericSky } from "./skyShader.js";
import { batchObjectInPlace, batchStaticGroups } from "./staticBatcher.js";
import { sampleTerrainField } from "./terrainNoise.js";
import { createOceanWater } from "./waterShader.js";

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

export function buildWorld3D({ scene, world, collision, roadGraph, models, matLib, trafficLights = null }) {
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
