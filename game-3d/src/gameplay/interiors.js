// Enterable isolated hero interior rooms (tucked cleanly at y = 320m above exterior world fog).
export function createInteriorManager({ scene, state, eventBus }) {
  const INTERIOR_Y = 320;
  const ROOM_ORIGIN = { x: 1800, y: INTERIOR_Y, z: 1200 };
  let activeInterior = null; // { id, name, returnX, returnY, returnZ, returnAngle }
  let roomGroup = null;

  function buildSafehouseRoom() {
    if (typeof THREE === "undefined" || !scene || roomGroup) return;
    roomGroup = new THREE.Group();
    roomGroup.position.set(ROOM_ORIGIN.x, ROOM_ORIGIN.y, ROOM_ORIGIN.z);
    roomGroup.visible = false;

    const floorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1e8dc, roughness: 0.8 });
    const rugMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.9 });
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.72 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x32e6ff, emissive: 0x32e6ff, emissiveIntensity: 0.6 });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 14), floorMat);
    floor.position.set(0, -0.2, 0);
    roomGroup.add(floor);

    const ceil = new THREE.Mesh(new THREE.BoxGeometry(16, 0.3, 14), wallMat);
    ceil.position.set(0, 5.2, 0);
    roomGroup.add(ceil);

    // Walls
    const walls = [
      [16, 5.2, 0.4, 0, 2.6, -7],
      [16, 5.2, 0.4, 0, 2.6, 7],
      [0.4, 5.2, 14, -8, 2.6, 0],
      [0.4, 5.2, 14, 8, 2.6, 0]
    ];
    for (const [w, h, d, x, y, z] of walls) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, y, z);
      roomGroup.add(m);
    }

    // Lounge rug, sofa, coffee table, bed
    const rug = new THREE.Mesh(new THREE.BoxGeometry(6, 0.08, 4.5), rugMat);
    rug.position.set(-2, 0.04, 0);
    roomGroup.add(rug);
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.0, 1.6), sofaMat);
    sofa.position.set(-2, 0.5, -2.5);
    roomGroup.add(sofa);
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.2), woodMat);
    table.position.set(-2, 0.28, -0.5);
    roomGroup.add(table);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 4.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }));
    bed.position.set(4.5, 0.35, -3.5);
    roomGroup.add(bed);

    // Glowing exit doorway marker
    const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.8, 0.2), doorMat);
    exitDoor.position.set(0, 1.4, 6.7);
    roomGroup.add(exitDoor);

    const interiorLight = new THREE.PointLight(0xfff1d6, 1.8, 24);
    interiorLight.position.set(0, 4.4, 0);
    roomGroup.add(interiorLight);

    scene.add(roomGroup);
  }

  function enterSafehouse(poi) {
    if (activeInterior) return false;
    buildSafehouseRoom();
    activeInterior = {
      id: poi.id,
      name: poi.name,
      returnX: state.player.x,
      returnY: state.player.y,
      returnZ: state.player.z,
      returnAngle: state.player.angle
    };
    state.player.inCar = false;
    state.player.x = ROOM_ORIGIN.x;
    state.player.y = ROOM_ORIGIN.y;
    state.player.z = ROOM_ORIGIN.z + 4.2;
    state.player.angle = -Math.PI / 2;
    state.cam.yaw = -Math.PI / 2;
    if (roomGroup) roomGroup.visible = true;
    if (eventBus) eventBus.emit("interior:entered", { poi });
    return true;
  }

  function exitInterior() {
    if (!activeInterior) return false;
    const ret = activeInterior;
    activeInterior = null;
    if (roomGroup) roomGroup.visible = false;
    state.player.x = ret.returnX;
    state.player.y = ret.returnY;
    state.player.z = ret.returnZ;
    state.player.angle = ret.returnAngle;
    state.cam.yaw = ret.returnAngle;
    if (eventBus) eventBus.emit("interior:exited", { id: ret.id });
    return true;
  }

  function isNearExit() {
    if (!activeInterior) return false;
    return Math.hypot(state.player.x - ROOM_ORIGIN.x, state.player.z - (ROOM_ORIGIN.z + 6.4)) < 2.8;
  }

  function clampInside() {
    if (!activeInterior) return;
    state.player.x = Math.max(ROOM_ORIGIN.x - 7.1, Math.min(ROOM_ORIGIN.x + 7.1, state.player.x));
    state.player.z = Math.max(ROOM_ORIGIN.z - 6.1, Math.min(ROOM_ORIGIN.z + 6.2, state.player.z));
    state.player.y = INTERIOR_Y;
  }

  return {
    enterSafehouse,
    exitInterior,
    clampInside,
    isInside: () => Boolean(activeInterior),
    isNearExit,
    getActive: () => activeInterior
  };
}
