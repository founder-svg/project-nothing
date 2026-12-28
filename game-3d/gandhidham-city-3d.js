// Gandhidham Metro 3D — Oslo Circle Flyover (Overbridge), Ambedkar Statue & City Parks
window.GANDHIDHAM_CITY = (function () {
  let flyoverBounds = null;

  function build(scene, ctx) {
    const { TILE_3D, groundY } = ctx;
    const root = new THREE.Group();
    root.name = "Gandhidham_Oslo_Flyover_And_Parks";

    // Oslo Circle is at (164, 68) — completely clear East of Chawla Chowk (c=132..144)
    const osloX = 164 * TILE_3D;
    const osloZ = 68 * TILE_3D;
    const baseY = groundY(osloX, osloZ);

    // Oslo Circle Overbridge Dimensions (game units; 16 units = 1 tile ≈ 12m)
    const deckY = baseY + 8.6;
    const deckW = 18;
    const halfW = deckW / 2;
    const deckHalfLen = 56;   // elevated flat span over Oslo Circle (x: 2568..2680)
    const rampLen = 84;       // smooth west & east approach ramps (x: 2484..2764, well clear of Chawla Chowk xMax=2308)

    flyoverBounds = {
      osloX, osloZ, baseY, deckY, halfW,
      flatX0: osloX - deckHalfLen,
      flatX1: osloX + deckHalfLen,
      rampX0: osloX - deckHalfLen - rampLen,
      rampX1: osloX + deckHalfLen + rampLen
    };

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xb7bec6, roughness: 0.85, metalness: 0.05 });
    const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.88, metalness: 0.04 });
    const whiteLineMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
    const kerbYellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.65 });
    const brickMat = new THREE.MeshStandardMaterial({ color: 0x8d4537, roughness: 0.9 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.65 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 });
    const graniteMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x6f4e2a, roughness: 0.32, metalness: 0.75 });
    const marigoldMat = new THREE.MeshStandardMaterial({ color: 0xffa500, roughness: 0.8 });

    function addBox(w, h, d, x, y, z, mat, shadow = true) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = shadow;
      m.receiveShadow = true;
      root.add(m);
      return m;
    }

    // -1. Seamless 3D Tagore Road Corridor Matching Chawla Chowk Style (West & East of Chawla Chowk)
    // Chawla Chowk spans x = 2112..2308, z = 1096; Tagore Road runs at z = 1088 (r = 68)
    function buildRoadCorridor(x0, x1) {
      const len = x1 - x0;
      const cx = (x0 + x1) * 0.5;
      // Dark asphalt 4-lane carriageway
      addBox(len, 0.14, 28, cx, baseY + 0.08, osloZ, asphaltMat, false);
      // Solid white edge lines
      addBox(len, 0.04, 0.35, cx, baseY + 0.17, osloZ - 12.6, whiteLineMat, false);
      addBox(len, 0.04, 0.35, cx, baseY + 0.17, osloZ + 12.6, whiteLineMat, false);
      // Brick central median + yellow kerbs
      addBox(len, 0.28, 2.4, cx, baseY + 0.22, osloZ, brickMat, false);
      addBox(len, 0.3, 0.28, cx, baseY + 0.23, osloZ - 1.25, kerbYellowMat, false);
      addBox(len, 0.3, 0.28, cx, baseY + 0.23, osloZ + 1.25, kerbYellowMat, false);
      // North & South brick footpaths
      addBox(len, 0.22, 4.4, cx, baseY + 0.18, osloZ - 16.4, brickMat, false);
      addBox(len, 0.22, 4.4, cx, baseY + 0.18, osloZ + 16.4, brickMat, false);
      // Dashed white lane dividers
      for (let lx = x0 + 6; lx < x1 - 6; lx += 14) {
        addBox(6.5, 0.04, 0.28, lx, baseY + 0.17, osloZ - 7.0, whiteLineMat, false);
        addBox(6.5, 0.04, 0.28, lx, baseY + 0.17, osloZ + 7.0, whiteLineMat, false);
      }
    }
    buildRoadCorridor(72 * TILE_3D, 2112);  // West Tagore Road (Adipur -> Chawla Chowk)
    buildRoadCorridor(2308, 178 * TILE_3D); // East Tagore Road (Chawla Chowk -> Oslo Circle -> NH-41)

    // 0. Oslo Circle Roundabout Asphalt Plaza & Central Garden Island (at 164, 68)
    const plazaMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 24, 0.35, 32),
      asphaltMat
    );
    plazaMesh.position.set(osloX, baseY + 0.14, osloZ);
    plazaMesh.receiveShadow = true;
    root.add(plazaMesh);
    const gardenMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 9.2, 0.85, 24),
      new THREE.MeshStandardMaterial({ color: 0x3f7842, roughness: 0.9 })
    );
    gardenMesh.position.set(osloX, baseY + 0.42, osloZ);
    gardenMesh.receiveShadow = true;
    root.add(gardenMesh);

    // 1. Elevated Flat Box-Girder Deck over Oslo Circle
    const flatLen = deckHalfLen * 2;
    addBox(flatLen, 1.4, deckW, osloX, deckY - 0.7, osloZ, concreteMat);
    addBox(flatLen, 0.14, deckW - 1.8, osloX, deckY + 0.07, osloZ, asphaltMat, false);
    // Dashed yellow center median line on deck
    for (let lx = -deckHalfLen + 6; lx < deckHalfLen - 4; lx += 12) {
      addBox(6, 0.06, 0.45, osloX + lx, deckY + 0.15, osloZ, stripeMat, false);
    }
    // Concrete side parapets & steel guardrails on elevated deck
    for (const s of [-1, 1]) {
      addBox(flatLen, 1.15, 0.7, osloX, deckY + 0.58, osloZ + s * (halfW - 0.35), concreteMat);
      addBox(flatLen, 0.16, 0.16, osloX, deckY + 1.42, osloZ + s * (halfW - 0.35), steelMat, false);
    }
    // Expansion joints across deck
    for (const ex of [-deckHalfLen, -32, 0, 32, deckHalfLen]) {
      addBox(0.35, 0.18, deckW - 0.6, osloX + ex, deckY + 0.12, osloZ, steelMat, false);
    }

    // 2. Dual Tapered Cylindrical Piers Positioned OUTSIDE Oslo Circle Traffic Ring
    const pierXs = [osloX - deckHalfLen + 6, osloX - 28, osloX + 28, osloX + deckHalfLen - 6];
    for (const px of pierXs) {
      // Pier cap beam
      addBox(3.4, 1.4, deckW + 1.2, px, deckY - 2.0, osloZ, concreteMat);
      for (const sz of [-halfW + 3.2, halfW - 3.2]) {
        const pier = new THREE.Mesh(
          new THREE.CylinderGeometry(1.15, 1.55, deckY - baseY - 2.2, 12),
          concreteMat
        );
        pier.position.set(px, baseY + (deckY - baseY - 2.2) / 2, osloZ + sz);
        pier.castShadow = true;
        pier.receiveShadow = true;
        root.add(pier);
      }
    }

    // 3. Smooth Sloped Approach Ramps (West & East)
    const slopeAng = Math.atan2(deckY - baseY, rampLen);
    const rampHyp = Math.hypot(rampLen, deckY - baseY);
    for (const side of [-1, 1]) {
      const rampGroup = new THREE.Group();
      const rx = osloX + side * (deckHalfLen + rampLen / 2);
      const ry = (baseY + deckY) / 2;
      rampGroup.position.set(rx, ry, osloZ);
      rampGroup.rotation.z = side === -1 ? slopeAng : -slopeAng;

      const slab = new THREE.Mesh(new THREE.BoxGeometry(rampHyp, 1.2, deckW), concreteMat);
      slab.position.y = -0.6;
      slab.receiveShadow = true;
      slab.castShadow = true;
      rampGroup.add(slab);

      const road = new THREE.Mesh(new THREE.BoxGeometry(rampHyp, 0.14, deckW - 1.8), asphaltMat);
      road.position.y = 0.07;
      road.receiveShadow = true;
      rampGroup.add(road);

      for (const s of [-1, 1]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(rampHyp, 1.05, 0.65), concreteMat);
        bar.position.set(0, 0.52, s * (halfW - 0.32));
        rampGroup.add(bar);
      }
      root.add(rampGroup);
    }

    // 4. Dr. Babasaheb Ambedkar Statue Inside Oslo Circle (under the flyover!)
    const ped = new THREE.Group();
    ped.position.set(osloX, baseY + 0.5, osloZ);
    const step1 = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 0.7, 8), graniteMat);
    step1.position.y = 0.35;
    const step2 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 2.2, 8), marbleMat);
    step2.position.y = 1.8;
    const plinthTop = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.35, 8), graniteMat);
    plinthTop.position.y = 3.0;
    // Bronze standing statue silhouette
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.9, 10), bronzeMat);
    torso.position.y = 4.1;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), bronzeMat);
    head.position.y = 5.35;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.1, 6), bronzeMat);
    arm.position.set(0.55, 4.5, 0.35);
    arm.rotation.z = -0.8;
    ped.add(step1, step2, plinthTop, torso, head, arm);
    // Marigold flowerbed ring around pedestal
    const flowerRing = new THREE.Mesh(new THREE.TorusGeometry(4.7, 0.48, 6, 16), marigoldMat);
    flowerRing.rotation.x = Math.PI / 2;
    flowerRing.position.y = 0.45;
    ped.add(flowerRing);
    root.add(ped);

    // 5. Zebra Crossings Around Oslo Circle Approaches
    const zebraMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75 });
    for (const [zx, zz, rot] of [
      [osloX - 24, osloZ, 0],
      [osloX + 24, osloZ, 0],
      [osloX, osloZ - 24, Math.PI / 2],
      [osloX, osloZ + 24, Math.PI / 2]
    ]) {
      for (let s = -4; s <= 4; s += 2) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.85), zebraMat);
        bar.rotation.y = rot;
        bar.position.set(
          zx + (rot === 0 ? 0 : s),
          baseY + 0.28,
          zz + (rot === 0 ? s : 0)
        );
        root.add(bar);
      }
    }

    scene.add(root);
    return { root };
  }

  // Smooth elevation helper: lets player drive BOTH over the ramps/deck AND underneath Oslo Circle!
  function getElevation(wx3, wz3, currentY = 0.5) {
    if (!flyoverBounds) return null;
    const f = flyoverBounds;
    if (Math.abs(wz3 - f.osloZ) > f.halfW - 0.6) return null;
    if (wx3 < f.rampX0 || wx3 > f.rampX1) return null;

    let targetY = f.baseY;
    if (wx3 >= f.flatX0 && wx3 <= f.flatX1) {
      targetY = f.deckY;
    } else if (wx3 < f.flatX0) {
      const t = (wx3 - f.rampX0) / (f.flatX0 - f.rampX0);
      targetY = f.baseY + (f.deckY - f.baseY) * t;
    } else {
      const t = 1 - (wx3 - f.flatX1) / (f.rampX1 - f.flatX1);
      targetY = f.baseY + (f.deckY - f.baseY) * t;
    }

    // Only snap player onto the flyover if they are near the ramp foot or already on/near the deck
    if (targetY < f.baseY + 2.2 || currentY >= targetY - 3.2) {
      return targetY;
    }
    return null; // Underneath the flyover!
  }

  return { build, getElevation };
})();
