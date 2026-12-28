// WGS84 <-> local ENU (meters) <-> game tile projection for Gandhidham Metro 3D.
// Node.js equivalent of tools/geo_project.py (Python is optional; Unity runtime is C#).
// Usage: node tools/geo_project.mjs --to-tile 23.0725 70.1338 --scale 16
import fs from 'node:fs';

const R_EARTH = 6378137.0;
const ANCHOR = { lat: 23.0608323, lng: 70.131647, tx: 144, ty: 68 }; // Oslo Circle -> tile (144,68)

export function wgs84ToEnu(lat, lng) {
  const lat0 = ANCHOR.lat * Math.PI / 180;
  return [
    R_EARTH * Math.cos(lat0) * ((lng - ANCHOR.lng) * Math.PI / 180),
    R_EARTH * ((lat - ANCHOR.lat) * Math.PI / 180),
  ];
}
export function enuToWgs84(east, north) {
  const lat0 = ANCHOR.lat * Math.PI / 180;
  return [ANCHOR.lat + (north / R_EARTH) * 180 / Math.PI, ANCHOR.lng + (east / (R_EARTH * Math.cos(lat0))) * 180 / Math.PI];
}
export function geoToTile(lat, lng, scale = 16) {
  const [e, n] = wgs84ToEnu(lat, lng);
  return [ANCHOR.tx + e / scale, ANCHOR.ty - n / scale];
}
export function tileToGeo(tx, ty, scale = 16) {
  return enuToWgs84((tx - ANCHOR.tx) * scale, (ANCHOR.ty - ty) * scale);
}

const args = process.argv.slice(2);
if (args.length) {
  const scale = Number(args[args.indexOf('--scale') + 1] || 16);
  if (args[0] === '--to-tile') {
    const [tx, ty] = geoToTile(Number(args[1]), Number(args[2]), scale);
    console.log(`tile=(${tx.toFixed(2)}, ${ty.toFixed(2)}) at ${scale} m/tile`);
  } else if (args[0] === '--to-geo') {
    const [lat, lng] = tileToGeo(Number(args[1]), Number(args[2]), scale);
    console.log(`lat=${lat.toFixed(7)}, lng=${lng.toFixed(7)}`);
  } else if (args[0] === '--check-json') {
    const data = JSON.parse(fs.readFileSync(args[1], 'utf8').replace(/^\uFEFF/, ''));
    let n = 0;
    for (const b of data.buildings || []) {
      if (b.lat === undefined || b.lng === undefined) continue;
      n++;
      const [px, py] = geoToTile(b.lat, b.lng, scale);
      const err = Math.hypot(px - b.tx, py - b.ty) * scale;
      const flag = String(b.verification || '').includes('approximate') ? 'APPROXIMATE' : 'verified';
      console.log(`${b.id} [${flag}]: stored=(${b.tx},${b.ty}) projected=(${px.toFixed(1)},${py.toFixed(1)}) offset=${err.toFixed(0)} m`);
    }
    if (!n) console.log('No buildings with lat/lng metadata.');
  }
}
