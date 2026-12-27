// Replace Tagore Road median & flyover with high-texture HQ models
const tagoreHQ = window.CITY_HQ.buildRoadSegmentHQ(360, 22);
tagoreHQ.rotation.y = Math.PI / 2;
tagoreHQ.position.set(88 * TILE_3D, 0.45, 44.5 * TILE_3D);
scene.add(tagoreHQ);

const osloArchHQ = window.CITY_HQ.buildOsloArchHQ(26, 22);
osloArchHQ.position.set(91.5 * TILE_3D, 0.45, 43.5 * TILE_3D);
scene.add(osloArchHQ);

const nh41BridgeHQ = window.CITY_HQ.buildFlyoverBridgeHQ(72, 14, 8.5);
nh41BridgeHQ.position.set(116 * TILE_3D, 0.45, 43 * TILE_3D);
scene.add(nh41BridgeHQ);

// Example: Place high-detail Gandhi Market shop blocks along Tagore Road
const marketL = window.CITY_HQ.buildMarketBuildingHQ(26, 13, 15, "OSLO CINEMA", "GANDHIDHAM // TAGORE RD", "#7c2d12");
marketL.position.set(84 * TILE_3D, 0.45, 40.5 * TILE_3D);
scene.add(marketL);

const marketR = window.CITY_HQ.buildMarketBuildingHQ(26, 13, 15, "GANDHI MARKET", "ELECTRONICS & HARDWARE", "#1e3a8a");
marketR.position.set(97 * TILE_3D, 0.45, 48.2 * TILE_3D);
marketR.rotation.y = Math.PI;
scene.add(marketR);