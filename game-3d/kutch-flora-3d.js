// Gandhidham Metro 3D — Instanced Authentic Kutch Flora & Flowers (HP Victus / iGPU Optimized)
// Uses THREE.InstancedMesh so hundreds of trees, cacti, grass tufts & flowers cost only ~14 draw calls!
window.KUTCH_FLORA = (function () {
  function rand(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function makeLeafCardTexture(baseHex, highlightHex, berryHex = null) {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);

    // Central woody branchlet
    ctx.strokeStyle = "#4d3828";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 248);
    ctx.quadraticCurveTo(124, 130, 130, 18);
    ctx.stroke();

    // Multi-tiered pinnate leaf sprays so sunlight filters through naturally
    for (let i = 0; i < 42; i++) {
      const s = i * 17.3;
      const t = (i % 14) / 13;
      const cy = 228 - t * 195 + (rand(s) - 0.5) * 18;
      const spread = Math.sin(t * Math.PI) * 92 + 22;
      const side = i % 2 === 0 ? 1 : -1;
      const cx = 128 + side * (16 + rand(s + 3) * spread);
      const ang = side * (0.35 + rand(s + 7) * 0.7);
      const rx = 20 + rand(s + 11) * 14;
      const ry = 9 + rand(s + 13) * 6;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = i % 3 === 0 ? highlightHex : baseHex;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (berryHex) {
      ctx.fillStyle = berryHex;
      for (let b = 0; b < 10; b++) {
        const bx = 70 + rand(b * 31) * 116;
        const by = 48 + rand(b * 43) * 150;
        ctx.beginPath();
        ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeBarkTexture() {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#523f32";
    ctx.fillRect(0, 0, 128, 256);
    for (let x = 0; x < 128; x += 4) {
      ctx.fillStyle = (x % 8 === 0) ? "#36271d" : "#675344";
      ctx.fillRect(x, 0, 2, 256);
    }
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(35,24,18,0.45)" : "rgba(135,120,100,0.22)";
      ctx.fillRect((i * 29) % 120, (i * 53) % 230, 3, 22 + (i % 18));
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeFoliageClusterGeo(radius) {
    const planes = [
      { ry: 0, rx: 0.18 },
      { ry: Math.PI * 0.25, rx: -0.22 },
      { ry: Math.PI * 0.5, rx: 0.2 },
      { ry: Math.PI * 0.75, rx: -0.16 }
    ];
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    const m = new THREE.Matrix4();
    const e = new THREE.Euler();
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();

    planes.forEach((p, idx) => {
      const base = idx * 4;
      e.set(p.rx, p.ry, 0);
      q.setFromEuler(e);
      m.makeRotationFromQuaternion(q);
      const pts = [
        [-radius, -radius * 0.75, 0, 0, 0],
        [radius, -radius * 0.75, 0, 1, 0],
        [radius, radius * 0.75, 0, 1, 1],
        [-radius, radius * 0.75, 0, 0, 1]
      ];
      n.set(0, 0, 1).applyQuaternion(q);
      for (const [px, py, pz, u, uv] of pts) {
        v.set(px, py, pz).applyMatrix4(m);
        positions.push(v.x, v.y, v.z);
        normals.push(n.x, n.y, n.z);
        uvs.push(u, uv);
      }
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  function addInstanced(parent, geo, mat, matrices, castShadow = false) {
    if (!matrices.length) return null;
    const im = new THREE.InstancedMesh(geo, mat, matrices.length);
    for (let i = 0; i < matrices.length; i++) im.setMatrixAt(i, matrices[i]);
    im.instanceMatrix.needsUpdate = true;
    im.castShadow = castShadow;
    im.receiveShadow = true;
    parent.add(im);
    return im;
  }

  function build(scene, ctx) {
    const { TILE_3D, groundY, tiles, COLS, ROWS } = ctx;
    const root = new THREE.Group();
    root.name = "Kutch_Flora_Instanced";

    // Materials (alpha-cutout branch cards + fissured bark matching Tagore Road / Neem spec)
    const barkTex = makeBarkTexture();
    const neemTex = makeLeafCardTexture("#466d34", "#668f45", "#a3b859");
    const banyanTex = makeLeafCardTexture("#2c5b2f", "#457a44");
    const peepalTex = makeLeafCardTexture("#4b8b3b", "#71ad54");
    const gulmoharTex = makeLeafCardTexture("#dc361c", "#f97316", "#3b6e35");
    const baboolTex = makeLeafCardTexture("#55703d", "#748d52");

    const barkMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: barkTex, roughness: 0.94 });
    const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x765038, map: barkTex, roughness: 0.92 });
    const neemLeafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: neemTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.84 });
    const guardMat = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.55, metalness: 0.55 });
    const banyanLeafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: banyanTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.86 });
    const peepalLeafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: peepalTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.78 });
    const palmFrondMat = new THREE.MeshStandardMaterial({ color: 0x2d7a47, roughness: 0.75 });
    const gulmoharMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: gulmoharTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 });
    const palashMat = new THREE.MeshStandardMaterial({ color: 0xf46b1a, map: gulmoharTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 });
    const avalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.78 });     // Yellow wildflower
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x3d7d44, roughness: 0.82 });
    const baboolMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: baboolTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 });
    const lushGrassMat = new THREE.MeshStandardMaterial({ color: 0x3f7f38, roughness: 0.95, side: THREE.DoubleSide });
    const dryGrassMat = new THREE.MeshStandardMaterial({ color: 0xc2a55c, roughness: 0.95, side: THREE.DoubleSide });
    const marigoldMat = new THREE.MeshStandardMaterial({ color: 0xffa500, roughness: 0.8 });
    const bougainMat = new THREE.MeshStandardMaterial({ color: 0xe11d74, roughness: 0.8 });

    // Matrix collectors
    const neemTrunks = [], neemCrowns = [], treeGuards = [];
    const banyanTrunks = [], banyanCrowns = [], banyanRoots = [];
    const peepalTrunks = [], peepalCrowns = [];
    const gulmoharTrunks = [], gulmoharCrowns = [];
    const palmTrunks = [], palmFronds = [];
    const cactusParts = [];
    const baboolTrunks = [], baboolCrowns = [];
    const lushGrass = [], dryGrass = [];
    const marigoldBeds = [], bougainBeds = [];
    const palashBlooms = [], avalBushes = [];

    const m4 = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    const euler = new THREE.Euler();

    function push(arr, x, y, z, rx, ry, rz, sx, sy, sz) {
      euler.set(rx, ry, rz);
      quat.setFromEuler(euler);
      pos.set(x, y, z);
      scl.set(sx, sy, sz);
      m4.compose(pos, quat, scl);
      arr.push(m4.clone());
    }

    // Helper: spawn a Banyan tree with sprawling canopy + aerial roots
    function placeBanyan(wx, wz, sc = 1) {
      const gy = groundY(wx, wz);
      push(banyanTrunks, wx, gy + 3.0 * sc, wz, 0, 0, 0, 1.5 * sc, 1.2 * sc, 1.5 * sc);
      push(banyanCrowns, wx, gy + 7.2 * sc, wz, 0, 0.4, 0, 2.5 * sc, 1.25 * sc, 2.5 * sc);
      push(banyanCrowns, wx + 4.0 * sc, gy + 6.4 * sc, wz + 2.0 * sc, 0, 1.1, 0, 1.6 * sc, 0.9 * sc, 1.6 * sc);
      push(banyanCrowns, wx - 3.6 * sc, gy + 6.2 * sc, wz - 2.4 * sc, 0, 2.0, 0, 1.5 * sc, 0.9 * sc, 1.5 * sc);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const rx = wx + Math.cos(a) * 4.4 * sc;
        const rz = wz + Math.sin(a) * 4.4 * sc;
        push(banyanRoots, rx, gy + 3.0 * sc, rz, 0, 0, 0, 0.25 * sc, 1.2 * sc, 0.25 * sc);
      }
    }

    // 1. Place iconic Banyan & Peepal trees in Gandhidham parks (Shivaji Park, Sector 13, Gandhi Samadhi)
    const banyanSpots = [
      [154, 51, 1.15], [157, 50, 0.95], // Sector 13 Park
      [135, 76, 1.1],  [147, 77, 1.0],  // Shivaji Park / Rotary Garden near Sector 7/9
      [114, 68, 1.1],  [117, 65, 0.9],  // Gandhi Samadhi Garden
      [85, 64, 1.1],   [44, 36, 1.05]   // Maitri Ground (Adipur) & Jesal Toral (Anjar)
    ];
    banyanSpots.forEach(([tc, tr, sc]) => placeBanyan(tc * TILE_3D, tr * TILE_3D, sc));

    // 1b. Tagore Road median young Neem saplings in protective steel tree guards + marigold/bougainvillea beds
    for (let tc = 75; tc <= 176; tc += 3.5) {
      if ((tc >= 131.5 && tc <= 145) || (tc >= 155 && tc <= 173.5)) continue;
      const mx = tc * TILE_3D;
      const mz = 68 * TILE_3D;
      const mgy = groundY(mx, mz) + 0.25;
      push(neemTrunks, mx, mgy + 1.5, mz, 0, tc, 0, 0.55, 0.72, 0.55);
      push(neemCrowns, mx, mgy + 3.6, mz, 0.1, tc * 0.7, 0.1, 0.72, 0.62, 0.72);
      push(neemCrowns, mx + 0.7, mgy + 3.2, mz + 0.4, 0.2, tc, 0.2, 0.48, 0.45, 0.48);
      push(treeGuards, mx, mgy + 0.95, mz, 0, 0, 0, 1, 1, 1);
      push((Math.floor(tc) % 2 === 0) ? bougainBeds : marigoldBeds, mx + 1.2 * TILE_3D * 0.4, mgy + 0.2, mz, 0, tc, 0, 0.65, 0.45, 0.65);
    }

    // 2. Scatter Flora Across the Island (Avoid Roads, Concrete, Water)
    for (let r = 8; r < ROWS - 8; r += 3) {
      for (let c = 16; c < COLS - 16; c += 3) {
        const t = tiles[r][c];
        const s = r * 240 + c;
        const jx = (rand(s) - 0.5) * TILE_3D * 1.4;
        const jz = (rand(s + 17) - 0.5) * TILE_3D * 1.4;
        const wx = (c + 0.5) * TILE_3D + jx;
        const wz = (r + 0.5) * TILE_3D + jz;
        const gy = groundY(wx, wz);

        // Skip Oslo Circle / Tagore Road / Chawla Chowk direct road footprint
        if (Math.abs(r - 68) < 2 && c >= 72 && c <= 182) continue;
        if (c >= 131 && c <= 146 && r >= 63 && r <= 73) continue;

        if (t === 1) {
          // Green Parks & Gardens — Multi-lobe Neem, Peepal, Gulmohar, Lush Grass & Flowerbeds
          const pick = rand(s + 31);
          if (pick < 0.28) {
            const sc = 0.85 + rand(s + 3) * 0.45;
            push(neemTrunks, wx, gy + 2.2 * sc, wz, 0, pick * 6, 0, sc, sc, sc);
            push(neemCrowns, wx, gy + 5.8 * sc, wz, 0.2, pick * 4, 0.1, 1.15 * sc, 0.85 * sc, 1.15 * sc);
            push(neemCrowns, wx + 1.6 * sc, gy + 5.1 * sc, wz + 0.9 * sc, 0.1, pick * 2, 0.3, 0.85 * sc, 0.72 * sc, 0.85 * sc);
            push(neemCrowns, wx - 1.5 * sc, gy + 5.2 * sc, wz - 0.8 * sc, -0.2, pick * 3, -0.2, 0.88 * sc, 0.72 * sc, 0.88 * sc);
          } else if (pick < 0.46) {
            const sc = 0.9 + rand(s + 5) * 0.4;
            push(peepalTrunks, wx, gy + 2.8 * sc, wz, 0, 0, 0, sc, 1.2 * sc, sc);
            push(peepalCrowns, wx, gy + 6.9 * sc, wz, 0.1, pick * 5, 0.2, 1.25 * sc, 0.95 * sc, 1.25 * sc);
            push(peepalCrowns, wx + 1.8 * sc, gy + 6.1 * sc, wz - 1.0 * sc, 0.2, pick * 2, -0.1, 0.9 * sc, 0.8 * sc, 0.9 * sc);
          } else if (pick < 0.62) {
            const sc = 0.8 + rand(s + 7) * 0.35;
            push(gulmoharTrunks, wx, gy + 2.1 * sc, wz, 0, 0, 0, 0.85 * sc, sc, 0.85 * sc);
            push(gulmoharCrowns, wx, gy + 5.2 * sc, wz, 0, pick * 5, 0, 1.45 * sc, 0.68 * sc, 1.45 * sc);
          }
          // Lush park grass tufts + marigold/bougainvillea flowerbeds
          for (let g = 0; g < 3; g++) {
            const gx = wx + (rand(s + g * 11) - 0.5) * 14;
            const gz = wz + (rand(s + g * 13) - 0.5) * 14;
            push(lushGrass, gx, groundY(gx, gz) + 0.55, gz, 0, rand(s + g) * Math.PI, 0, 1.0, 0.9, 1.0);
          }
          if (rand(s + 41) > 0.55) {
            push(marigoldBeds, wx + 3.5, gy + 0.35, wz - 2.5, 0, rand(s) * 3, 0, 1.3, 0.45, 0.9);
          } else if (rand(s + 43) > 0.5) {
            push(bougainBeds, wx - 3.2, gy + 0.6, wz + 2.5, 0, rand(s) * 3, 0, 1.1, 0.7, 0.9);
          }
        } else if (t === 8 && rand(s + 9) < 0.28) {
          // Coastal Palm Trees (Khajur & Coconut)
          const sc = 0.9 + rand(s + 19) * 0.5;
          push(palmTrunks, wx, gy + 4.0 * sc, wz, 0.08, rand(s) * 6, 0.06, 0.85 * sc, sc, 0.85 * sc);
          for (let f = 0; f < 5; f++) {
            const a = (f / 5) * Math.PI * 2;
            push(palmFronds, wx + Math.cos(a) * 1.8 * sc, gy + 8.0 * sc, wz + Math.sin(a) * 1.8 * sc, 0.9, a, 0.4, 0.8 * sc, sc, 0.8 * sc);
          }
        } else if (t === 0) {
          // Open Kutch Fields & Sector 15 Outskirts — Babool, Cactus (Thor), Dry Banni Grass, Palash & Aval
          const roll = rand(s + 53);
          if (roll < 0.08) {
            // Kutch Cactus (Thor / Wild Euphorbia) cluster
            push(cactusParts, wx, gy + 1.4, wz, 0, 0, 0, 0.45, 1.3, 0.45);
            push(cactusParts, wx + 0.7, gy + 1.8, wz, 0, 0, -0.5, 0.3, 0.85, 0.3);
            push(cactusParts, wx - 0.65, gy + 1.5, wz + 0.2, 0, 0, 0.48, 0.3, 0.75, 0.3);
          } else if (roll < 0.20) {
            // Desert Babool (Gando Bawal / Khejri)
            const sc = 0.8 + rand(s + 61) * 0.5;
            push(baboolTrunks, wx, gy + 1.6 * sc, wz, 0, 0, 0, 0.7 * sc, sc, 0.7 * sc);
            push(baboolCrowns, wx, gy + 3.4 * sc, wz, 0, roll * 6, 0, 1.3 * sc, 0.65 * sc, 1.3 * sc);
          } else if (roll < 0.24) {
            // Palash (Flame of the Forest) orange bloom tree
            push(gulmoharTrunks, wx, gy + 2.0, wz, 0, 0, 0, 0.8, 0.95, 0.8);
            push(palashBlooms, wx, gy + 4.8, wz, 0, roll * 5, 0, 1.25, 0.85, 1.25);
          } else if (roll < 0.32) {
            // Aval yellow wildflower bush
            push(avalBushes, wx, gy + 0.85, wz, 0, roll * 4, 0, 1.1, 0.75, 1.1);
          }
          // Dry golden Banni grass tufts in open fields
          if (rand(s + 71) < 0.45) {
            push(dryGrass, wx, gy + 0.5, wz, 0, rand(s + 73) * Math.PI, 0, 1.15, 0.85, 1.15);
          }
        }
      }
    }

    // Flared root-buttress trunk + crossed alpha-cutout branch cards (ZERO spheres/cones!)
    const trunkGeo = new THREE.CylinderGeometry(0.36, 0.88, 4.8, 8);
    const rootGeo = new THREE.CylinderGeometry(0.18, 0.26, 6.2, 5);
    const roundCrownGeo = makeFoliageClusterGeo(3.2);
    const flatCrownGeo = makeFoliageClusterGeo(3.4);
    const palmTrunkGeo = new THREE.CylinderGeometry(0.32, 0.55, 8.2, 7);
    const palmFrondGeo = new THREE.ConeGeometry(1.0, 4.2, 4);
    const cactusGeo = new THREE.CylinderGeometry(0.65, 0.72, 2.4, 7);
    const grassGeo = new THREE.PlaneGeometry(2.6, 1.4);
    const flowerGeo = new THREE.DodecahedronGeometry(1.2, 0);
    const guardGeo = new THREE.CylinderGeometry(0.62, 0.68, 1.9, 8, 1, true);

    addInstanced(root, trunkGeo, barkMat, neemTrunks, false);
    addInstanced(root, roundCrownGeo, neemLeafMat, neemCrowns, false);
    addInstanced(root, guardGeo, guardMat, treeGuards, false);
    addInstanced(root, trunkGeo, barkMat, banyanTrunks, false);
    addInstanced(root, rootGeo, barkMat, banyanRoots, false);
    addInstanced(root, roundCrownGeo, banyanLeafMat, banyanCrowns, false);
    addInstanced(root, trunkGeo, barkMat, peepalTrunks, false);
    addInstanced(root, roundCrownGeo, peepalLeafMat, peepalCrowns, false);
    addInstanced(root, trunkGeo, barkMat, gulmoharTrunks, false);
    addInstanced(root, flatCrownGeo, gulmoharMat, gulmoharCrowns, false);
    addInstanced(root, flatCrownGeo, palashMat, palashBlooms, false);
    addInstanced(root, palmTrunkGeo, palmTrunkMat, palmTrunks, false);
    addInstanced(root, palmFrondGeo, palmFrondMat, palmFronds, false);
    addInstanced(root, cactusGeo, cactusMat, cactusParts, false);
    addInstanced(root, trunkGeo, barkMat, baboolTrunks, false);
    addInstanced(root, flatCrownGeo, baboolMat, baboolCrowns, false);
    addInstanced(root, grassGeo, lushGrassMat, lushGrass, false);
    addInstanced(root, grassGeo, dryGrassMat, dryGrass, false);
    addInstanced(root, flowerGeo, marigoldMat, marigoldBeds, false);
    addInstanced(root, flowerGeo, bougainMat, bougainBeds, false);
    addInstanced(root, flowerGeo, avalMat, avalBushes, false);

    scene.add(root);
    return { root, totalInstances: neemCrowns.length + banyanCrowns.length + peepalCrowns.length + gulmoharCrowns.length + palmTrunks.length + cactusParts.length + lushGrass.length + dryGrass.length };
  }

  // Individual mesh group builders (compatible with standalone flora placement)
  function addPart(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, cast = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  let _sharedTex = null;
  function getSharedFloraAssets() {
    if (_sharedTex) return _sharedTex;
    const barkTex = makeBarkTexture();
    _sharedTex = {
      bark: new THREE.MeshStandardMaterial({ color: 0xffffff, map: barkTex, roughness: 0.94 }),
      neem: new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeLeafCardTexture("#466d34", "#668f45", "#a3b859"), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.84 }),
      banyan: new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeLeafCardTexture("#2c5b2f", "#457a44"), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.86 }),
      peepal: new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeLeafCardTexture("#4b8b3b", "#71ad54"), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.78 }),
      clusterSm: makeFoliageClusterGeo(2.3),
      clusterMd: makeFoliageClusterGeo(3.2),
      clusterLg: makeFoliageClusterGeo(4.4)
    };
    return _sharedTex;
  }

  function buildNeem() {
    const g = new THREE.Group();
    const { bark, neem, clusterSm, clusterMd } = getSharedFloraAssets();
    addPart(g, new THREE.CylinderGeometry(0.32, 0.78, 4.6, 8), bark, 0, 2.3, 0);
    addPart(g, clusterMd, neem, 0, 5.4, 0);
    addPart(g, clusterSm, neem, 1.5, 4.8, 0.9, 0.1, 0.8, 0);
    addPart(g, clusterSm, neem, -1.4, 5.0, -0.8, -0.1, 1.9, 0);
    return g;
  }

  function buildBanyan() {
    const g = new THREE.Group();
    const { bark, banyan, clusterMd, clusterLg } = getSharedFloraAssets();
    addPart(g, new THREE.CylinderGeometry(0.65, 1.25, 4.8, 10), bark, 0, 2.4, 0);
    addPart(g, clusterLg, banyan, 0, 6.0, 0);
    addPart(g, clusterMd, banyan, 2.8, 5.4, 1.2, 0, 0.9, 0);
    addPart(g, clusterMd, banyan, -2.6, 5.3, -1.4, 0, 2.1, 0);
    for (const [rx, rz] of [[2.2, 0.6], [-2.0, -0.8], [1.1, -2.1], [-1.2, 2.0]])
      addPart(g, new THREE.CylinderGeometry(0.11, 0.16, 5.0, 6), bark, rx, 2.5, rz);
    return g;
  }

  function buildPeepal() {
    const g = new THREE.Group();
    const { bark, peepal, clusterSm, clusterMd } = getSharedFloraAssets();
    addPart(g, new THREE.CylinderGeometry(0.42, 0.88, 5.2, 9), bark, 0, 2.6, 0);
    addPart(g, clusterMd, peepal, 0, 6.3, 0);
    addPart(g, clusterSm, peepal, 1.9, 5.7, -0.8, 0, 1.2, 0);
    addPart(g, clusterSm, peepal, -1.8, 5.9, 1.0, 0, 2.4, 0);
    return g;
  }

  function buildPalm() {
    const g = new THREE.Group();
    const bark = new THREE.MeshStandardMaterial({ color: 0x6b5344, roughness: 0.92 });
    const leaf = new THREE.MeshStandardMaterial({ color: 0x347843, roughness: 0.78 });
    addPart(g, new THREE.CylinderGeometry(0.26, 0.48, 8.2, 8), bark, 0, 4.1, 0, 0.04, 0, 0.05);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addPart(g, new THREE.ConeGeometry(0.95, 4.6, 5), leaf, Math.cos(a) * 1.8, 7.9, Math.sin(a) * 1.8, Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15);
    }
    return g;
  }

  function buildCactus() {
    const g = new THREE.Group();
    const cac = new THREE.MeshStandardMaterial({ color: 0x3d6e43, roughness: 0.88 });
    addPart(g, new THREE.CylinderGeometry(0.26, 0.3, 2.8, 8), cac, 0, 1.4, 0);
    addPart(g, new THREE.CylinderGeometry(0.18, 0.2, 1.3, 7), cac, 0.48, 1.85, 0, 0, 0, -0.6);
    addPart(g, new THREE.CylinderGeometry(0.18, 0.18, 1.0, 7), cac, 0.85, 2.45, 0);
    addPart(g, new THREE.CylinderGeometry(0.18, 0.2, 1.1, 7), cac, -0.45, 1.5, 0.1, 0, 0, 0.65);
    return g;
  }

  function buildFloweringTree(isPalash = false) {
    const g = new THREE.Group();
    const bark = new THREE.MeshStandardMaterial({ color: 0x543c2c, roughness: 0.94 });
    const bloom = new THREE.MeshStandardMaterial({ color: isPalash ? 0xe66a17 : 0xd9481e, roughness: 0.78 });
    addPart(g, new THREE.CylinderGeometry(0.32, 0.52, 4.2, 8), bark, 0, 2.1, 0);
    for (const [x, y, z, r] of [[0, 4.9, 0, 3.0], [1.6, 4.5, 0.8, 1.9], [-1.5, 4.6, -0.9, 2.0]]) {
      const c = addPart(g, new THREE.IcosahedronGeometry(r, 1), bloom, x, y, z);
      c.scale.set(1.25, 0.58, 1.2);
    }
    return g;
  }

  function buildGrassAndFlowers(dry = false, withFlowers = true) {
    const g = new THREE.Group();
    const gMat = new THREE.MeshStandardMaterial({ color: dry ? 0xb89c5e : 0x4d7c43, roughness: 0.94, side: THREE.DoubleSide });
    const planeGeo = new THREE.PlaneGeometry(1.4, 0.85);
    addPart(g, planeGeo, gMat, 0, 0.42, 0, 0, 0, 0, false);
    addPart(g, planeGeo, gMat, 0, 0.42, 0, 0, Math.PI / 2, 0, false);
    if (withFlowers) {
      const fMat = new THREE.MeshStandardMaterial({ color: dry ? 0xeab308 : 0xf59e0b, roughness: 0.76 });
      for (let i = 0; i < 4; i++) {
        addPart(g, new THREE.DodecahedronGeometry(0.16, 0), fMat, (Math.random() - 0.5) * 1.1, 0.5, (Math.random() - 0.5) * 1.1, 0, 0, 0, false);
      }
    }
    return g;
  }

  return { build, buildNeem, buildBanyan, buildPeepal, buildPalm, buildCactus, buildFloweringTree, buildGrassAndFlowers };
})();
