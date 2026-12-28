// WGS84 <-> Local ENU <-> Gandhidham Metro 3D World Coordinate Projection
const DEG = Math.PI / 180;

export const GEO_ORIGIN = {
  lat: 23.068487,
  lon: 70.1447557,
  roundaboutEastM: 15.18,
  roundaboutNorthM: -2.65,
  anchorX: 2232,
  anchorZ: 1096,
  metersPerUnit: 0.75
};

const M_PER_DEG_LAT = 110574;
const M_PER_DEG_LON = 111320 * Math.cos(GEO_ORIGIN.lat * DEG);

export function latLonToGame(lat, lon) {
  const east_m = (lon - GEO_ORIGIN.lon) * M_PER_DEG_LON;
  const north_m = (lat - GEO_ORIGIN.lat) * M_PER_DEG_LAT;
  return {
    x: GEO_ORIGIN.anchorX + (east_m - GEO_ORIGIN.roundaboutEastM) / GEO_ORIGIN.metersPerUnit,
    z: GEO_ORIGIN.anchorZ - (north_m - GEO_ORIGIN.roundaboutNorthM) / GEO_ORIGIN.metersPerUnit
  };
}

export function gameToLatLon(x, z) {
  const east_m = GEO_ORIGIN.roundaboutEastM + (x - GEO_ORIGIN.anchorX) * GEO_ORIGIN.metersPerUnit;
  const north_m = GEO_ORIGIN.roundaboutNorthM - (z - GEO_ORIGIN.anchorZ) * GEO_ORIGIN.metersPerUnit;
  return {
    lat: GEO_ORIGIN.lat + north_m / M_PER_DEG_LAT,
    lon: GEO_ORIGIN.lon + east_m / M_PER_DEG_LON
  };
}

export function formatLatLon(x, z) {
  const { lat, lon } = gameToLatLon(x, z);
  return `${lat.toFixed(5)}°N, ${lon.toFixed(5)}°E`;
}
