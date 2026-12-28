// kutch-flora-3d.js — Authentic Kutch Trees, Cactus, Grass Fields & Flowers
// Compatible with Three.js r147+ | Designed for Gandhidham Metro 3D

window.KUTCH_FLORA = (function () {
  const M = {
    bark: new THREE.MeshStandardMaterial({ color: 0x543c2c, roughness: 0.94 }),
    barkLight: new THREE.MeshStandardMaterial({ color: 0x6b5344, roughness: 0.92 }),
    neemLeaf: new THREE.MeshStandardMaterial({ color: 0x3b6e3c, roughness: 0.85 }),
    peepalLeaf: new THREE.MeshStandardMaterial({ color: 0x4f8a42, roughness: 0.8 }),
    banyanLeaf: new THREE.MeshStandardMaterial({ color: 0x2f5e35, roughness: 0.86 }),
    palmLeaf: new THREE.MeshStandardMaterial({ color: 0x347843, roughness: 0.78 }),
    cactus: new THREE.MeshStandardMaterial({ color: 0x3d6e43, roughness: 0.88 }),
    gulmoharBloom: new THREE.MeshStandardMaterial({ color: 0xd9481e, roughness: 0.78 }),
    palashBloom: new THREE.MeshStandardMaterial({ color: 0xe66a17, roughness: 0.8 }),
    marigold: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.75 }),
    avalYellow: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.78 }),
    bougainvillea: new THREE.MeshStandardMaterial({ color: 0xd63384, roughness: 0.76 }),
    dryGrass: new THREE.MeshStandardMaterial({ color: 0xb89c5e, roughness: 0.95, side: THREE.DoubleSide }),
    greenGrass: new THREE.MeshStandardMaterial({ color: 0x4d7c43, roughness: 0.92, side: THREE.DoubleSide })
  };

  function add(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, cast = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function buildNeem() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.32, 0.56, 4.4, 8), M.bark, 0, 2.2, 0);
    const pts = [[0, 5.2, 0, 2.6], [1.4, 4.7, 0.9, 1.8], [-1.3, 4.9, -0.7, 1.9], [0.4, 5.9, -1.0, 1.7]];
    for (const [x, y, z, r] of pts) add(g, new THREE.IcosahedronGeometry(r, 1), M.neemLeaf, x, y, z);
    return g;
  }

  // Banyan ("Bargad / Vad") with signature hanging aerial roots
  function buildBanyan() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.65, 1.15, 4.8, 10), M.bark, 0, 2.4, 0);
    const canopy = [[0, 5.8, 0, 4.4], [2.6, 5.3, 1.2, 2.9], [-2.5, 5.2, -1.4, 3.0], [0.5, 5.4, -2.5, 2.8], [-0.4, 5.3, 2.4, 2.7]];
    for (const [x, y, z, r] of canopy) {
      const c = add(g, new THREE.IcosahedronGeometry(r, 1), M.banyanLeaf, x, y, z);
      c.scale.set(1.2, 0.65, 1.15);
    }
    // Hanging aerial prop roots
    const roots = [[2.2, 0.6], [-2.0, -0.8], [1.1, -2.1], [-1.2, 2.0], [2.8, -1.1]];
    for (const [rx, rz] of roots) {
      add(g, new THREE.CylinderGeometry(0.11, 0.16, 5.0, 6), M.barkLight, rx, 2.5, rz);
    }
    return g;
  }

  // Peepal ("Piplo") — wide bright green canopy
  function buildPeepal() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.45, 0.78, 5.2, 9), M.barkLight, 0, 2.6, 0);
    const pts = [[0, 6.2, 0, 3.3], [1.9, 5.7, -0.8, 2.2], [-1.8, 5.9, 1.0, 2.3], [0.3, 7.1, 0.5, 2.0]];
    for (const [x, y, z, r] of pts) add(g, new THREE.IcosahedronGeometry(r, 1), M.peepalLeaf, x, y, z);
    return g;
  }

  function buildPalm() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.26, 0.48, 8.2, 8), M.barkLight, 0, 4.1, 0, 0.04, 0, 0.05);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      add(g, new THREE.ConeGeometry(0.95, 4.6, 5), M.palmLeaf,
        Math.cos(a) * 1.8, 7.9, Math.sin(a) * 1.8, Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15);
    }
    return g;
  }

  // Kutch Cactus ("Thor")
  function buildCactus() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.26, 0.3, 2.8, 8), M.cactus, 0, 1.4, 0);
    // Side arms
    add(g, new THREE.CylinderGeometry(0.18, 0.2, 1.3, 7), M.cactus, 0.48, 1.85, 0, 0, 0, -0.6);
    add(g, new THREE.CylinderGeometry(0.18, 0.18, 1.0, 7), M.cactus, 0.85, 2.45, 0);
    add(g, new THREE.CylinderGeometry(0.18, 0.2, 1.1, 7), M.cactus, -0.45, 1.5, 0.1, 0, 0, 0.65);
    add(g, new THREE.CylinderGeometry(0.17, 0.17, 0.85, 7), M.cactus, -0.78, 2.0, 0.1);
    return g;
  }

  // Gulmohar / Palash Flowering Tree
  function buildFloweringTree(isPalash = false) {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.32, 0.52, 4.2, 8), M.bark, 0, 2.1, 0);
    const bloomMat = isPalash ? M.palashBloom : M.gulmoharBloom;
    const canopy = [[0, 4.9, 0, 3.0], [1.6, 4.5, 0.8, 1.9], [-1.5, 4.6, -0.9, 2.0]];
    for (const [x, y, z, r] of canopy) {
      const c = add(g, new THREE.IcosahedronGeometry(r, 1), bloomMat, x, y, z);
      c.scale.set(1.25, 0.58, 1.2);
    }
    return g;
  }

  // Crossed-plane grass tuft + wildflower cluster
  function buildGrassAndFlowers(dry = false, withFlowers = true) {
    const g = new THREE.Group();
    const gMat = dry ? M.dryGrass : M.greenGrass;
    const planeGeo = new THREE.PlaneGeometry(1.4, 0.85);
    add(g, planeGeo, gMat, 0, 0.42, 0, 0, 0, 0, false);
    add(g, planeGeo, gMat, 0, 0.42, 0, 0, Math.PI / 2, 0, false);
    if (withFlowers) {
      const fMat = dry ? M.avalYellow : (Math.random() > 0.5 ? M.marigold : M.bougainvillea);
      for (let i = 0; i < 4; i++) {
        add(g, new THREE.DodecahedronGeometry(0.16, 0), fMat,
          (Math.random() - 0.5) * 1.1, 0.45 + Math.random() * 0.25, (Math.random() - 0.5) * 1.1, 0, 0, 0, false);
      }
    }
    return g;
  }

  return { buildNeem, buildBanyan, buildPeepal, buildPalm, buildCactus, buildFloweringTree, buildGrassAndFlowers };
})();