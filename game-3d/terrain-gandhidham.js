// Gandhidham Metro 3D — Phase 2: Gandhidham Terrain Details, NH-41 Gantries, Sector Gates & Parks
window.GANDHIDHAM_TERRAIN = (function () {
  function makeSignTex(title, sub, bg = "#065f46", fg = "#ffffff") {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 42px Inter, Arial, sans-serif";
    ctx.fillText(title, 256, sub ? 46 : 64);
    if (sub) {
      ctx.font = "bold 24px Inter, Arial, sans-serif";
      ctx.fillStyle = "#fde047";
      ctx.fillText(sub, 256, 92);
    }
    return new THREE.CanvasTexture(c);
  }

  function build(scene, ctx) {
    const { TILE_3D, groundY } = ctx;
    const root = new THREE.Group();
    root.name = "Gandhidham_Terrain_And_Highways";

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.35 });
    const concMat = new THREE.MeshStandardMaterial({ color: 0xb5bcc4, roughness: 0.85 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.8 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.9 });
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x9c6b3b, roughness: 0.88 });
    const paverMat = new THREE.MeshStandardMaterial({ color: 0x9d5c4a, roughness: 0.9 });

    function addBox(w, h, d, x, y, z, mat, shadow = true) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = shadow;
      m.receiveShadow = true;
      root.add(m);
      return m;
    }

    // 1. NH-41 / NH-8A Overhead Highway Gantries & Concrete Crash Barriers
    const gantries = [
      { tx: 178, tz: 54, rot: Math.PI / 2, title: "NH-41 / NH-8A", sub: "KANDLA PORT ->  |  <- BHUJ" },
      { tx: 152, tz: 68, rot: 0, title: "OSLO CIRCLE OVERBRIDGE", sub: "ADIPUR <-  |  -> KANDLA PORT" },
      { tx: 124, tz: 68, rot: 0, title: "TAGORE ROAD", sub: "WARD 12A / CHAWLA CHOWK ->" }
    ];
    for (const g of gantries) {
      const gx = g.tx * TILE_3D, gz = g.tz * TILE_3D;
      const gy = groundY(gx, gz);
      const grp = new THREE.Group();
      grp.position.set(gx, gy, gz);
      grp.rotation.y = g.rot;

      const span = 28;
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 11, 8), steelMat);
      p1.position.set(0, 5.5, -span * 0.5);
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 11, 8), steelMat);
      p2.position.set(0, 5.5, span * 0.5);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, span + 1.2), steelMat);
      beam.position.set(0, 10.6, 0);
      const tex = makeSignTex(g.title, g.sub, "#065f46", "#ffffff");
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 3.4, 15.5),
        new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.18 })
      );
      board.position.set(0, 9.6, 0);
      grp.add(p1, p2, beam, board);
      root.add(grp);
    }

    // NH-41 Concrete Crash Barriers along eastern corridor (c = 179, r = 46..84)
    const nhX = 179 * TILE_3D;
    for (let r = 48; r <= 82; r += 4) {
      if (Math.abs(r - 68) < 4) continue;
      const nz = r * TILE_3D;
      addBox(0.8, 1.1, TILE_3D * 3.6, nhX - 10, groundY(nhX - 10, nz) + 0.55, nz, concMat, false);
      addBox(0.8, 1.1, TILE_3D * 3.6, nhX + 10, groundY(nhX + 10, nz) + 0.55, nz, concMat, false);
    }

    // 2. Speed Breakers (Yellow-Black Rumble Strips) on Tagore Road Approaches
    for (const sc of [128, 148, 156]) {
      const sx = sc * TILE_3D, sz = 68 * TILE_3D;
      const sy = groundY(sx, sz);
      for (let i = -3; i <= 3; i++) {
        addBox(0.9, 0.14, 3.2, sx, sy + 0.16, sz + i * 3.4, (i % 2 === 0) ? yellowMat : blackMat, false);
      }
    }

    // 3. Gandhidham Sector Entry Gates (Sectors 1, 2, 4, 5, 7, 9, 10, 13, 15)
    const sectorGates = [
      ["SECTOR 1", 121, 61], ["SECTOR 2", 136, 56], ["SECTOR 13", 155, 56], ["SECTOR 4", 164, 61],
      ["SECTOR 5", 121, 75], ["SECTOR 7", 136, 75], ["SECTOR 9", 151, 75], ["SECTOR 10", 164, 75],
      ["SECTOR 15", 142, 83]
    ];
    for (const [label, sc, sr] of sectorGates) {
      const sx = sc * TILE_3D, sz = sr * TILE_3D;
      const sy = groundY(sx, sz);
      const gate = new THREE.Group();
      gate.position.set(sx, sy, sz);
      const col1 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.2, 0.6), concMat);
      col1.position.set(-4.8, 2.6, 0);
      const col2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.2, 0.6), concMat);
      col2.position.set(4.8, 2.6, 0);
      const sTex = makeSignTex("GANDHIDHAM", label, "#1e3a8a", "#fde047");
      const sBoard = new THREE.Mesh(
        new THREE.BoxGeometry(10.2, 1.8, 0.35),
        new THREE.MeshStandardMaterial({ map: sTex, emissive: 0xffffff, emissiveMap: sTex, emissiveIntensity: 0.16 })
      );
      sBoard.position.set(0, 5.4, 0);
      gate.add(col1, col2, sBoard);
      root.add(gate);
    }

    // 4. Shivaji Park & Sector 13 Garden Walkways + Benches
    for (const [pc, pr] of [[155, 51], [135, 75]]) {
      const px = pc * TILE_3D, pz = pr * TILE_3D;
      const py = groundY(px, pz);
      addBox(26, 0.16, 2.4, px, py + 0.08, pz, paverMat, false);
      addBox(2.4, 0.16, 22, px, py + 0.08, pz, paverMat, false);
      for (const bx of [-7, 7]) {
        addBox(2.4, 0.45, 0.8, px + bx, py + 0.45, pz + 2.2, woodMat, false);
        addBox(2.4, 0.45, 0.8, px + bx, py + 0.45, pz - 2.2, woodMat, false);
      }
    }

    // 5. Timber & Freight Market — Open Steel Truss Sheds, Cylindrical Log Piles & Compound Wall (Ref Image 5)
    const tx0 = 169 * TILE_3D, tz0 = 62 * TILE_3D;
    const ty0 = groundY(tx0, tz0);
    const logMat = new THREE.MeshStandardMaterial({ color: 0x7c5330, roughness: 0.9 });
    const shedMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.65, metalness: 0.35 });
    // Open corrugated steel shed roof + steel posts
    addBox(22, 0.4, 12, tx0 + 5, ty0 + 6.5, tz0 + 3, shedMat);
    for (const px of [-5, 5, 15]) {
      for (const pz of [-2.5, 8.5]) {
        addBox(0.45, 6.5, 0.45, tx0 + px, ty0 + 3.25, tz0 + pz, steelMat, false);
      }
    }
    // Stacked cylindrical timber logs + sawn plank stacks
    for (let s = 0; s < 3; s++) {
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3 - row; col++) {
          const log = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 6.8, 10), logMat);
          log.rotation.z = Math.PI / 2;
          log.position.set(tx0 + s * 9, ty0 + 0.55 + row * 0.95, tz0 + 11 + col * 1.15 + row * 0.55);
          log.castShadow = true;
          root.add(log);
        }
      }
    }
    addBox(7.5, 2.2, 3.2, tx0 + 12, ty0 + 1.1, tz0 + 2, timberMat);
    // Compound boundary wall around Timber Market
    addBox(28, 2.2, 0.5, tx0 + 6, ty0 + 1.1, tz0 + 16, concMat, false);

    // 6. Gandhidham Railway Station (GIMB) — Indian Railways Express Train on Tracks (Ref Image 3)
    const trainX = 136 * TILE_3D, trainZ = 40.5 * TILE_3D;
    const trainY = groundY(trainX, trainZ);
    const locoMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.35 });
    const coachMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.5 });
    const stripeCream = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 });
    // Locomotive + 4 LHB Coaches
    addBox(12, 3.6, 3.2, trainX - 18, trainY + 2.0, trainZ, locoMat);
    addBox(12.1, 0.6, 3.26, trainX - 18, trainY + 2.2, trainZ, yellowMat, false);
    for (let c = 0; c < 4; c++) {
      const cx = trainX - 2 + c * 15;
      addBox(13.5, 3.5, 3.1, cx, trainY + 1.95, trainZ, coachMat);
      addBox(13.6, 0.5, 3.16, cx, trainY + 2.2, trainZ, stripeCream, false);
    }

    // 7. Banking Circle Central Garden Island & Flowerbeds (Ref Image 6)
    const bcX = 152 * TILE_3D, bcZ = 65 * TILE_3D;
    const bcY = groundY(bcX, bcZ);
    const bcIsland = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.8, 24), paverMat);
    bcIsland.position.set(bcX, bcY + 0.4, bcZ);
    bcIsland.receiveShadow = true;
    root.add(bcIsland);
    const bcKerb = new THREE.Mesh(new THREE.TorusGeometry(7.4, 0.35, 8, 24), yellowMat);
    bcKerb.rotation.x = Math.PI / 2;
    bcKerb.position.set(bcX, bcY + 0.25, bcZ);
    root.add(bcKerb);
    const bcMast = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 14, 8), steelMat);
    bcMast.position.set(bcX, bcY + 7, bcZ);
    root.add(bcMast);

    // 8. Residential Sector Compound Walls & Pink Bougainvillea Bushes (Ref Image 4)
    const bougainMat = new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.78 });
    for (const [rc, rr] of [[120, 50], [126, 50], [120, 75], [126, 75], [140, 80]]) {
      const rx = (rc + 2) * TILE_3D, rz = (rr + 3.2) * TILE_3D;
      const ry = groundY(rx, rz);
      addBox(16, 1.8, 0.45, rx, ry + 0.9, rz, concMat, false);
      const boug = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 0), bougainMat);
      boug.position.set(rx + 6, ry + 2.0, rz);
      boug.scale.set(1.4, 0.9, 1.0);
      root.add(boug);
    }

    scene.add(root);
    return { root };
  }

  return { build };
})();
