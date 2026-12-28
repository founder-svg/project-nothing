import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const osmPath = path.join(rootDir, "assets", "data", "osm_gandhidham_places.json");
const outJson = path.join(rootDir, "assets", "data", "gandhidham_city_db.json");
const outJs = path.join(rootDir, "src", "data", "cityDatabase.js");

const DEG = Math.PI / 180;
const ORIGIN = { lat: 23.068487, lon: 70.1447557 };
const M_PER_DEG_LAT = 110574;
const M_PER_DEG_LON = 111320 * Math.cos(ORIGIN.lat * DEG);
const ROUNDABOUT_ENU = { east_m: 15.18, north_m: -2.65 };
const ANCHOR = { x: 2232, z: 1096 };
const M_PER_UNIT = 0.75;

function latLonToGame(lat, lon) {
  const east_m = (lon - ORIGIN.lon) * M_PER_DEG_LON;
  const north_m = (lat - ORIGIN.lat) * M_PER_DEG_LAT;
  const x = ANCHOR.x + (east_m - ROUNDABOUT_ENU.east_m) / M_PER_UNIT;
  const z = ANCHOR.z - (north_m - ROUNDABOUT_ENU.north_m) / M_PER_UNIT;
  return { x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 };
}

function classifyCategory(tags = {}) {
  const a = (tags.amenity || "").toLowerCase();
  const s = (tags.shop || "").toLowerCase();
  const b = (tags.building || "").toLowerCase();
  const l = (tags.leisure || "").toLowerCase();
  const t = (tags.tourism || "").toLowerCase();
  const m = (tags.man_made || "").toLowerCase();

  if (a === "hospital" || a === "clinic" || a === "doctors" || a === "pharmacy") return "hospital";
  if (a === "school" || a === "college" || a === "university") return "school_college";
  if (a === "place_of_worship" || b === "temple" || b === "mosque") return "religious";
  if (a === "fuel") return "petrol_pump";
  if (a === "bank" || a === "atm" || tags.office) return "bank_office";
  if (a === "restaurant" || a === "cafe" || a === "fast_food" || t === "hotel") return "restaurant_hotel";
  if (a === "townhall" || a === "police" || a === "post_office" || a === "courthouse" || b === "government") return "government";
  if (l === "park" || l === "garden" || l === "playground") return "park";
  if (tags.railway || a === "bus_station" || tags.aeroway) return "transport";
  if (s === "mall" || s === "department_store" || s === "supermarket") return "shopping";
  if (s || b === "commercial" || b === "retail") return "commercial";
  if (b === "warehouse" || m === "storage_tank") return "warehouse";
  if (b === "industrial" || tags.landuse === "industrial") return "industrial";
  return "residential";
}

function estimateHeight(tags = {}, category) {
  if (tags.height && !Number.isNaN(parseFloat(tags.height))) {
    const h = parseFloat(tags.height);
    return { heightM: h, floors: Math.max(1, Math.round(h / 3.4)), approx: false };
  }
  if (tags["building:levels"] && !Number.isNaN(parseInt(tags["building:levels"], 10))) {
    const fl = parseInt(tags["building:levels"], 10);
    return { heightM: Math.round(fl * 3.4 * 10) / 10, floors: fl, approx: false };
  }
  const defaults = {
    commercial: [10.5, 3], shopping: [12.0, 3], bank_office: [13.5, 4],
    hospital: [14.0, 4], school_college: [10.5, 3], restaurant_hotel: [10.0, 3],
    government: [11.0, 3], religious: [14.5, 2], petrol_pump: [5.5, 1],
    transport: [9.5, 2], industrial: [9.0, 2], warehouse: [8.5, 1],
    park: [1.0, 0], residential: [7.5, 2]
  };
  const [h, fl] = defaults[category] || [8.0, 2];
  return { heightM: h, floors: fl, approx: true };
}

const raw = fs.existsSync(osmPath) ? JSON.parse(fs.readFileSync(osmPath, "utf8").replace(/^\uFEFF/, "")) : { elements: [] };
const entries = [];
const seenNames = new Set();

// Verified Hero Landmarks (including THE ELYSIAN at Google Earth reference coordinate)
const heroEntries = [
  {
    id: "the_elysian",
    name: "The Elysian (Sector 8)",
    lat: 23.06583749,
    lon: 70.13266904,
    category: "bank_office",
    estimatedHeightM: 17.5,
    floors: 4,
    assetPath: "./assets/structures/the_elysian_building.glb",
    verificationStatus: "verified",
    source: "User GLB + Google Earth Ref (Sector 8, Plot 115)",
    confidence: "high"
  },
  {
    id: "chawla_chowk_verified",
    name: "Chawla Chowk",
    lat: 23.068487,
    lon: 70.1447557,
    category: "commercial",
    estimatedHeightM: 15.0,
    floors: 2,
    assetPath: "./chawla-chowk.js",
    verificationStatus: "verified",
    source: "OSM Way 727462692 + Street View Pano",
    confidence: "high"
  }
];

for (const h of heroEntries) {
  const g = latLonToGame(h.lat, h.lon);
  entries.push({
    ...h,
    gameX: g.x,
    gameZ: g.z,
    tileC: Math.round((g.x / 16) * 10) / 10,
    tileR: Math.round((g.z / 16) * 10) / 10
  });
  seenNames.add(h.name.toLowerCase());
}

for (const el of raw.elements || []) {
  const tags = el.tags || {};
  const name = (tags.name || "").trim();
  if (!name || seenNames.has(name.toLowerCase())) continue;
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (typeof lat !== "number" || typeof lon !== "number") continue;

  seenNames.add(name.toLowerCase());
  const category = classifyCategory(tags);
  const { heightM, floors, approx } = estimateHeight(tags, category);
  const g = latLonToGame(lat, lon);

  entries.push({
    id: `osm_${el.type}_${el.id}`,
    name,
    lat: Math.round(lat * 1e6) / 1e6,
    lon: Math.round(lon * 1e6) / 1e6,
    gameX: g.x,
    gameZ: g.z,
    tileC: Math.round((g.x / 16) * 10) / 10,
    tileR: Math.round((g.z / 16) * 10) / 10,
    category,
    estimatedHeightM: heightM,
    floors,
    assetPath: "procedural_pbr",
    verificationStatus: approx ? "approximated" : "verified",
    source: `OpenStreetMap ${el.type}/${el.id}`,
    confidence: approx ? "medium" : "high"
  });
}

fs.writeFileSync(outJson, JSON.stringify({ generatedAt: new Date().toISOString(), origin: ORIGIN, count: entries.length, locations: entries }, null, 2));
fs.writeFileSync(outJs, `// Auto-generated from OSM Overpass & verified Google Earth anchors (node tools/build-city-db.mjs)\nexport const GANDHIDHAM_CITY_DB = ${JSON.stringify(entries, null, 2)};\n`);
console.log(`Built city database: ${entries.length} locations -> ${path.relative(rootDir, outJson)}`);
