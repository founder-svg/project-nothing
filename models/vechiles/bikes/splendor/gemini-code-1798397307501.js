// Inside index.html vehicle setup, after cars array is created:
const splendorCfg = { x: 85.4 * TILE_SIZE, y: 45.2 * TILE_SIZE, angle: 0 };
const splendorModel = window.SPLENDOR_3D.buildSplendor3D({
  color: "#111827",       // Classic Black
  stripeColor: "#dc2626", // Red & Silver Decal
  plate: "GJ-12\nK 4521"  // Kutch / Gandhidham Registration
});
scene.add(splendorModel.group);
cars.push({ ...splendorCfg, speed: 0, model: splendorModel, isBike: true });