// Gandhidham Metro 3D — THE ELYSIAN Landmark Integration (Sector 8, Plot 115)
// Verified Reference Coordinate: 23.06583749 N, 70.13266904 E
window.THE_ELYSIAN = (function () {
  const ELYSIAN_LAT = 23.06583749;
  const ELYSIAN_LON = 70.13266904;

  // Projected game world coordinates from WGS84 (matches geoProjection.js)
  const DEG = Math.PI / 180;
  const ORIGIN_LAT = 23.068487;
  const ORIGIN_LON = 70.1447557;
  const east_m = (ELYSIAN_LON - ORIGIN_LON) * 111320 * Math.cos(ORIGIN_LAT * DEG);
  const north_m = (ELYSIAN_LAT - ORIGIN_LAT) * 110574;
  const RAW_X = 2232 + (east_m - 15.18) / 0.75;
  const RAW_Z = 1096 - (north_m - (-2.65)) / 0.75;

  function build(scene, ctx) {
    const { groundY, collision } = ctx;
    const x = RAW_X;
    const z = RAW_Z;
    const gy = groundY(x, z);

    const group = new THREE.Group();
    group.name = "Landmark_The_Elysian";
    group.position.set(x, gy, z);

    // Paved commercial forecourt plinth so entrance steps sit cleanly above ground
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(44, 0.4, 30),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.82, metalness: 0.05 })
    );
    plinth.position.set(0, 0.16, 0);
    plinth.receiveShadow = true;
    group.add(plinth);
    scene.add(group);

    if (collision && collision.addBox) {
      collision.addBox({
        id: "the_elysian_sector8",
        cx: x,
        cz: z,
        halfW: 19.5,
        halfD: 12.5,
        rotY: 0,
        tag: "building"
      });
    }

    function attachGLB(gltf) {
      const raw = gltf.scene;
      // Convert Z-up Blender/architectural export to Y-up Three.js
      raw.rotation.x = -Math.PI / 2;
      raw.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(raw);
      const ctr = box.getCenter(new THREE.Vector3());
      raw.position.set(-ctr.x, -box.min.y + 0.34, -ctr.z);
      raw.traverse((ch) => {
        if (ch.isMesh) {
          ch.castShadow = true;
          ch.receiveShadow = true;
          if (ch.material && /glazing|glass/i.test(ch.name)) {
            ch.material.metalness = 0.72;
            ch.material.roughness = 0.12;
          }
        }
      });
      group.add(raw);
    }

    if (typeof THREE !== "undefined" && THREE.GLTFLoader) {
      const loader = new THREE.GLTFLoader();
      if (window.THE_ELYSIAN_GLB_B64) {
        try {
          const bin = atob(window.THE_ELYSIAN_GLB_B64);
          const buf = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
          loader.parse(buf.buffer, "", attachGLB, (err) => console.warn("Elysian parse failed:", err));
        } catch (err) {
          console.warn("Elysian base64 decode failed:", err);
        }
      } else if (typeof window !== "undefined" && window.location.protocol !== "file:") {
        loader.load("./assets/structures/the_elysian_building.glb", attachGLB, undefined, (err) => console.warn("Elysian GLB load failed:", err));
      }
    }

    return { group, x, z, lat: ELYSIAN_LAT, lon: ELYSIAN_LON };
  }

  return { build, coords: { lat: ELYSIAN_LAT, lon: ELYSIAN_LON, x: RAW_X, z: RAW_Z } };
})();
