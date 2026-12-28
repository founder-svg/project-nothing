// Gandhidham Metro 3D — Chawla Chowk Real-World Reconstruction Module
// -----------------------------------------------------------------------------
// Reconstructs the real Chawla Chowk junction (Gandhidham, Gujarat) inside the
// procedural Three.js world, grounded on OpenStreetMap geometry and the
// supplied Street View panorama reference point.
//
// Source data (all recorded in chawla-chowk-manifest.json):
//   * Street View pano 8fxkb1BBB_N3rlFLG85LSw — origin 23.068487, 70.1447557
//     (heading 58.64 deg, pitch 5.82 deg, captured June 2023).
//   * OSM way 727462692 — Chawla Chowk roundabout (highway=tertiary, junction=roundabout).
//   * OSM ways 416108954 / 727462683 (NH-141 Port Road Northbound, bridge=yes, layer=1)
//     and 140771724 / 727462688 (NH-141 Port Road Southbound, bridge=yes, layer=1).
//   * OSM ways 892989303 / 893000295 — residential side streets (source=maxar).
//   * OSM way 1226065905 — building (13.0 x 45.2 m, maps onto existing Banking Circle block).
//   * OSM node 10253757760 — Seema Electronics, Shop D-18, Chawla Chowk (real shop name).
//   * User supplied building record CHAWLA_B001 (12 x 18 x 10 m, rotation_z 90).
//
// Local metric frame: WGS84 -> tangent-plane ENU at the panorama origin.
//   local X = East (m), local Y = North (m), local Z = Up (m).
// Game frame: 1 game unit = 0.75 m (1 tile = 16 units = 12 m).
//   The real roundabout centre (15.18 E, -2.65 N) is anchored on the in-game
//   junction centre (game 3D x = 2232, z = 1096).  Game +X = East, game +Z = South.
// -----------------------------------------------------------------------------
window.CHAWLA_CHOWK = (function () {
  "use strict";

  const DEG = Math.PI / 180;

  // ---- 1. Geodesy ------------------------------------------------------------
  const GEO = {
    origin: { lat: 23.068487, lon: 70.1447557 },
    pano: { id: "8fxkb1BBB_N3rlFLG85LSw", headingDeg: 58.64, pitchDeg: 5.82, captured: "2023-06 (per supplied reference)" },
    metersPerDegLat: 110574,
    metersPerDegLon: 111320 * Math.cos(23.068487 * DEG),
    roundabout: { east_m: 15.18, north_m: -2.65, centerlineRadius_m: 16.3, osmWay: 727462692 },
    metersPerUnit: 0.75,
    unitsPerTile: 16,
    anchor: { x: 2232, z: 1096 } // roundabout centre in game 3D units (= tile 139.5, 68.5)
  };
  GEO.metersPerTile = GEO.metersPerUnit * GEO.unitsPerTile;

  function latLonToEnu(lat, lon) {
    return {
      east_m: (lon - GEO.origin.lon) * GEO.metersPerDegLon,
      north_m: (lat - GEO.origin.lat) * GEO.metersPerDegLat
    };
  }
  function enuToLatLon(east_m, north_m) {
    return {
      lat: GEO.origin.lat + north_m / GEO.metersPerDegLat,
      lon: GEO.origin.lon + east_m / GEO.metersPerDegLon
    };
  }
  function enuToGame(east_m, north_m) {
    return {
      x: GEO.anchor.x + (east_m - GEO.roundabout.east_m) / GEO.metersPerUnit,
      z: GEO.anchor.z - (north_m - GEO.roundabout.north_m) / GEO.metersPerUnit
    };
  }
  function gameToEnu(x, z) {
    return {
      east_m: GEO.roundabout.east_m + (x - GEO.anchor.x) * GEO.metersPerUnit,
      north_m: GEO.roundabout.north_m - (z - GEO.anchor.z) * GEO.metersPerUnit
    };
  }
  function gameToLatLon(x, z) {
    const e = gameToEnu(x, z);
    return enuToLatLon(e.east_m, e.north_m);
  }
  function round(v, d = 6) { const p = Math.pow(10, d); return Math.round(v * p) / p; }

  // ---- 2. Site layout (game 3D units) ----------------------------------------
  // Real OSM polylines were projected to ENU then through enuToGame() at build time;
  // the constants below are the pre-computed results of that transform.
  const ZONE = {
    groundRect: { c0: 131, r0: 62, c1: 146, r1: 75 }, // graded tiles (inclusive, flattened to road height)
    bounds: { xMin: 2112, xMax: 2308, zMin: 1014, zMax: 1172 },
    road: {
      cx: 2232, cz: 1096,
      zFootN0: 1065, zFootN1: 1072, zServN1: 1082.6,
      zEB0: 1082.6, zEB1: 1094.2, zMed0: 1094.2, zMed1: 1097.8, zWB0: 1097.8, zWB1: 1109.4,
      zServS0: 1109.4, zFootS0: 1120, zFootS1: 1127,
      rIsland: 15.0, rKerb: 16.3, rOut: 27.2, rApron: 28.4,
      xWestFootEnd: 2112, xEastFootEnd: 2308
    },
    arch: { x: 2216.0, z: 1096.0, span: 53.0, pillar: 3.2, plinth: 4.4, pillarTop: 10.25, rise: 15.0 },
    divider: { west: [2112, 2197], east: [2262, 2282], halfW: 1.8, centerZ: 1096, height: 0.55 },
    sideStreet: { x0: 2124, x1: 2134, z0: 1008, z1: 1072, branchX0: 2112, branchZ0: 1024, branchZ1: 1032 },
    flyover: {
      // Deck top at 13.2 world units (9.9 m above road). Underside = 13.2 - 1.5 = 11.7, which is above the
      // default chase camera (y ~ 10.8) so the camera passes cleanly beneath the decks when driving under them.
      deckHalfW: 4.5, deckTopY: 13.2, deckThk: 1.5, groundY: 0.56,
      // NH-141 Port Road (OSM bridge=yes, layer=1): transformed node coordinates. Decks span z = 1046 .. 1148.
      nbDeck: [[2232.29, 1046.0], [2230.69, 1079.8], [2228.03, 1124.47], [2226.63, 1148.0]],
      sbDeck: [[2244.29, 1045.67], [2243.49, 1071.13], [2239.63, 1144.73], [2239.46, 1148.0]],
      // Ramps spring from the deck ends at z = 1046 (north) / z = 1148 (south) and reach grade at
      // z = 1026 / z = 1170, ending short of the existing Oslo Cinema wall (z = 1024) to the north and
      // clear of the existing Sector 7 hub block (z >= 1168) to the south (~31 deg slopes, game compromise).
      nbRampN: [[2232.29, 1046.0], [2227.0, 1026.0]],
      sbRampN: [[2244.29, 1046.0], [2236.4, 1026.0]],
      nbRampS: [[2226.63, 1148.0], [2229.4, 1170.0]],
      sbRampS: [[2239.46, 1148.0], [2238.6, 1170.0]],
      pierZ: 1096.0
    }
  };

  // OSM source records kept verbatim so the manifest is self-describing.
  const OSM_REFS = {
    roundabout: { way: 727462692, tags: "highway=tertiary; junction=roundabout; lanes=2; surface=asphalt", lastEdited: "2021-01-18", user: "VLD139" },
    bridgeNB: { ways: [416108954, 727462683], tags: "highway=trunk; bridge=yes; layer=1; lanes=2; oneway=yes; ref=NH141; name=Port Road Northbound Gandhidham", lastEdited: "2021-01-18", user: "VLD139" },
    bridgeSB: { ways: [140771724, 727462688], tags: "highway=trunk; bridge=yes; layer=1; lanes=2; oneway=yes; ref=NH141; name=Port Road Southbound Kandla", lastEdited: "2021-01-18", user: "VLD139" },
    sideStreets: { ways: [892989303, 893000295], tags: "highway=residential; source=maxar", note: "west residential side street + branch" },
    refBuilding: { way: 1226065905, tags: "building=yes", size_m: [13.0, 45.2], lastEdited: "2023-11-23", user: "jaimemd" },
    refShop: { node: 10253757760, name: "Seema Electronics", tags: "shop=electronics; addr:housenumber=Shop no. d-18; addr:street=Chawla Chowk; addr:city=Gandhidham; addr:postcode=370201" }
  };

  // ---- 3. Building specifications -------------------------------------------
  // x0..x1 = west/east, z0..z1 = north/south (game 3D units).  Facade `front`
  // is expressed in the building's local frame: the generator lays the facade
  // on local +Z unless `front` is "local-X" (used by CHAWLA_B001, which is
  // modelled at 12 m x 18 m and rotated 90 deg exactly like the supplied JSON).
  const B001_SUPPLIED = {
    building_id: "CHAWLA_B001", name: "Building 001",
    latitude: 23.068500, longitude: 70.144800, elevation: 0,
    width_m: 12, depth_m: 18, height_m: 10, rotation_z: 90, model: "CHAWLA_B001.glb"
  };

  const BUILDINGS = [
    {
      id: "CHAWLA_B001", name: "CHAWLA B001 — Cloth House & Chemist", short: "Chawla B001 (supplied record)",
      x0: 2252, x1: 2276, z0: 1127, z1: 1143, height_m: 10, floors: 3, rotation_z: 90,
      local: { width: 16, depth: 24, front: "local+X" }, // 12 m x 18 m footprint, rotated 90 deg
      wall: "#e8c7b6", trim: "#9f5f4b", bays: [
        { gu: "ચાવલા ચોક વસ્ત્રાલય", en: "CHAWLA CHOWK CLOTH HOUSE", bg: "#1e3a8a", fg: "#f8fafc", shop: "open" },
        { gu: "કૃષ્ણા મેડિકલ સ્ટોર", en: "KRISHNA MEDICAL STORE", bg: "#166534", fg: "#fefce8", shop: "shutter" }
      ],
      balconies: [{ floor: 2, from: 0, to: 2 }], supplied: B001_SUPPLIED,
      confidence: "measured-input + estimated placement", source: "User supplied JSON record; its WGS84 point (game 2217.81, 1090.55) lies inside the roundabout footprint, so the building is placed on the nearest buildable corner lot (SE), 48.1 m away (34.6 m east, 33.4 m south). Centroid offset recorded in placement_offset_m."
    },
    {
      id: "CHAWLA_B002", name: "CHAWLA B002 — Seema Electronics & Sweets", short: "Chawla B002",
      x0: 2137, x1: 2159, z0: 1038, z1: 1065, height_m: 18, floors: 5,
      wall: "#e6d5b8", trim: "#b45309", bays: [
        { gu: "સીમા ઇલેક્ટ્રોનિક્સ", en: "SEEMA ELECTRONICS", bg: "#0f766e", fg: "#f0fdfa", shop: "open" },
        { gu: "શ્રી કૃષ્ણા સ્વીટ્સ એન્ડ ફરસાણ", en: "SHRI KRISHNA SWEETS & FARSAN", bg: "#b91c1c", fg: "#fef08a", shop: "shutter" }
      ],
      balconies: [{ floor: 2, from: 0, to: 2 }, { floor: 4, from: 0, to: 2 }],
      confidence: "estimated", source: "Procedural reconstruction from street-level description (left/north side, beige weathered commercial block). Shop name from OSM node 10253757760."
    },
    {
      id: "CHAWLA_B003", name: "CHAWLA B003 — Jay Ambe Medical", short: "Chawla B003",
      x0: 2159, x1: 2188, z0: 1036, z1: 1065, height_m: 14.6, floors: 4,
      wall: "#efe3c8", trim: "#3f6212", bays: [
        { gu: "જય અંબે મેડિકલ સ્ટોર", en: "JAY AMBE MEDICAL STORE", bg: "#15803d", fg: "#ffffff", shop: "open" },
        { gu: "કચ્છ ટેલર્સ", en: "KUTCH TAILORS", bg: "#1e3a8a", fg: "#fef3c7", shop: "open" },
        { gu: "ન્યૂ સ્ટાર ફેમિલી સલૂન", en: "NEW STAR FAMILY SALOON", bg: "#9d174d", fg: "#ffe4e6", shop: "shutter" }
      ],
      balconies: [{ floor: 3, from: 1, to: 2 }],
      vSign: { gu: "મેડિકલ", en: "MEDICAL", bg: "#15803d", fg: "#ffffff", bay: 0 },
      confidence: "estimated", source: "Procedural reconstruction (left/north side, cream facade with green trim)."
    },
    {
      id: "CHAWLA_B004", name: "CHAWLA B004 — Gandhidham Jewellers", short: "Chawla B004",
      x0: 2188, x1: 2218, z0: 1034, z1: 1065, height_m: 20.25, floors: 5,
      wall: "#e9d3a2", trim: "#1d4ed8", bays: [
        { gu: "ગાંધીધામ જ્વેલર્સ", en: "GANDHIDHAM JEWELLERS", bg: "#92400e", fg: "#fde68a", shop: "open" },
        { gu: "કુબેર એજન્સી", en: "KUBER AGENCY", bg: "#1d4ed8", fg: "#ffffff", shop: "shutter" },
        { gu: "ચાવલા ચોક ફાર્મસી", en: "CHAWLA CHOWK PHARMACY", bg: "#047857", fg: "#ffffff", shop: "open" }
      ],
      balconies: [{ floor: 2, from: 0, to: 3 }, { floor: 4, from: 0, to: 3 }],
      vSign: { gu: "ફાર્મસી", en: "PHARMACY", bg: "#047857", fg: "#ffffff", bay: 2 },
      confidence: "estimated", source: "Procedural reconstruction (NW corner block facing the vertical road)."
    },
    {
      id: "CHAWLA_B005", name: "CHAWLA B005 — Kutch Fashion House (pink block)", short: "Chawla B005",
      x0: 2112, x1: 2160, z0: 1127, z1: 1164, height_m: 22.5, floors: 5,
      wall: "#e8b4b8", trim: "#9d174d", bays: [
        { gu: "કચ્છ ફેશન હાઉસ", en: "KUTCH FASHION HOUSE", bg: "#9d174d", fg: "#ffe4e6", shop: "open" },
        { gu: "મા ભગવતી એજન્સી", en: "MAA BHAGWATI AGENCY", bg: "#b45309", fg: "#fff7ed", shop: "open" },
        { gu: "શ્રી રામ હોટલ", en: "SHRI RAM HOTEL", bg: "#166534", fg: "#fef08a", shop: "open" },
        { gu: "સોનલ સાડીઝ", en: "SONAL SAREES", bg: "#a21caf", fg: "#fdf4ff", shop: "shutter" }
      ],
      balconies: [{ floor: 3, from: 0, to: 4 }, { floor: 5, from: 0, to: 4 }],
      confidence: "estimated", source: "Procedural reconstruction (right/south side pink multi-storey commercial block, 4 shop bays)."
    },
    {
      id: "CHAWLA_B006", name: "CHAWLA B006 — Amrut Electronics", short: "Chawla B006",
      x0: 2160, x1: 2189, z0: 1127, z1: 1162, height_m: 16.5, floors: 4,
      wall: "#ecd9b0", trim: "#b91c1c", bays: [
        { gu: "અમૃત ઇલેક્ટ્રોનિક્સ", en: "AMRUT ELECTRONICS", bg: "#0e7490", fg: "#ecfeff", shop: "open" },
        { gu: "જય હનુમાન ટી સ્ટોલ", en: "JAI HANUMAN TEA STALL", bg: "#dc2626", fg: "#fff7ed", shop: "open" },
        { gu: "ગાંધીધામ બુક ડેપો", en: "GANDHIDHAM BOOK DEPOT", bg: "#1e40af", fg: "#ffffff", shop: "shutter" }
      ],
      balconies: [{ floor: 3, from: 0, to: 3 }],
      confidence: "estimated", source: "Procedural reconstruction (right/south side beige 4-storey block)."
    },
    {
      id: "CHAWLA_B007", name: "CHAWLA B007 — Shivam Stationery (rose corner block)", short: "Chawla B007",
      x0: 2189, x1: 2218, z0: 1127, z1: 1159, height_m: 19.5, floors: 5,
      wall: "#e9b7a0", trim: "#0f766e", bays: [
        { gu: "શિવમ સ્ટેશનરી", en: "SHIVAM STATIONERY", bg: "#4338ca", fg: "#eef2ff", shop: "open" },
        { gu: "રાધે સ્વીટ્સ", en: "RADHE SWEETS", bg: "#b91c1c", fg: "#fef3c7", shop: "open" },
        { gu: "સિદ્ધિ કોમ્યુનિકેશન્સ", en: "SIDDHI COMMUNICATIONS", bg: "#0f766e", fg: "#f0fdfa", shop: "shutter" }
      ],
      balconies: [{ floor: 2, from: 0, to: 3 }, { floor: 4, from: 0, to: 3 }],
      vSign: { gu: "સ્વીટ્સ", en: "SWEETS", bg: "#b91c1c", fg: "#fef3c7", bay: 1 },
      confidence: "estimated", source: "Procedural reconstruction (SW corner block facing the roundabout)."
    },
    {
      id: "CHAWLA_B009", name: "CHAWLA B009 — Kutch Motors Spares", short: "Chawla B009",
      x0: 2278, x1: 2304, z0: 1127, z1: 1161, height_m: 15.75, floors: 4,
      wall: "#e6c3b0", trim: "#334155", bays: [
        { gu: "કચ્છ મોટર્સ સ્પેરપાર્ટ્સ", en: "KUTCH MOTORS SPARES", bg: "#334155", fg: "#f8fafc", shop: "open" },
        { gu: "આનંદ મિઠાઈ ભંડાર", en: "ANAND MITHAI BHANDAR", bg: "#9a3412", fg: "#fef3c7", shop: "open" },
        { gu: "શ્રી ગણેશ કરિયાણા", en: "SHREE GANESH KIRANA", bg: "#0f766e", fg: "#f0fdfa", shop: "shutter" }
      ],
      balconies: [{ floor: 3, from: 0, to: 3 }],
      confidence: "estimated", source: "Procedural reconstruction (SE block, east of CHAWLA_B001)."
    },
    {
      id: "CHAWLA_B010", name: "CHAWLA B010 — Jay Khodiyar General Store", short: "Chawla B010",
      x0: 2112, x1: 2123, z0: 1036, z1: 1062, height_m: 12, floors: 3,
      wall: "#dcc9a6", trim: "#c2410c", bays: [
        { gu: "જય ખોડિયાર જનરલ સ્ટોર", en: "JAY KHODIYAR GENERAL STORE", bg: "#c2410c", fg: "#fff7ed", shop: "open" }
      ],
      balconies: [{ floor: 2, from: 0, to: 1 }],
      confidence: "estimated", source: "Procedural reconstruction (narrow infill building west of the OSM residential side street)."
    }
  ];

  const BUILDING_FOOTPRINT_NOTE = "width_m = east-west extent, depth_m = north-south extent of the placed footprint (after rotation), height_m = parapet top.";

  // ---- 4. Manifest builder (pure data; usable from Node for JSON generation) --
  function tileRectFromGame(x0, z0, x1, z1, extra) {
    return Object.assign({
      tx: round(x0 / GEO.unitsPerTile, 4), ty: round(z0 / GEO.unitsPerTile, 4),
      tw: round((x1 - x0) / GEO.unitsPerTile, 4), th: round((z1 - z0) / GEO.unitsPerTile, 4)
    }, extra);
  }

  function assetRect(id, type, name, x0, z0, x1, z1, height_m, extra) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const e = gameToEnu(cx, cz);
    const ll = enuToLatLon(e.east_m, e.north_m);
    const width_m = (x1 - x0) * GEO.metersPerUnit, depth_m = (z1 - z0) * GEO.metersPerUnit;
    return Object.assign({
      id, type, name,
      latitude: round(ll.lat, 6), longitude: round(ll.lon, 6),
      local_x_cm: Math.round(e.east_m * 100), local_y_cm: Math.round(e.north_m * 100), local_z_cm: 0,
      rotation_z: 0,
      width_m: round(width_m, 2), depth_m: round(depth_m, 2), height_m: round(height_m || 0, 2),
      game: { x: round(cx, 2), z: round(cz, 2), x0, z0, x1, z1, units_per_m: round(1 / GEO.metersPerUnit, 5) }
    }, extra);
  }

  // Point / prop record: x,z and w,d,h are game units; rotation is degrees CCW in the ENU frame.
  function pointAsset(id, type, name, x, z, rotDeg, w, d, h, confidence, source, extra) {
    const e = gameToEnu(x, z), ll = enuToLatLon(e.east_m, e.north_m);
    const ex = extra || {};
    return Object.assign({
      id, type, name,
      latitude: round(ll.lat, 6), longitude: round(ll.lon, 6),
      local_x_cm: Math.round(e.east_m * 100), local_y_cm: Math.round(e.north_m * 100), local_z_cm: Math.round((ex.base_y_m || 0) * 100),
      rotation_z: round(rotDeg || 0, 2),
      width_m: round(w * GEO.metersPerUnit, 2), depth_m: round(d * GEO.metersPerUnit, 2), height_m: round(h * GEO.metersPerUnit, 2),
      confidence, source,
      game: { x: round(x, 2), z: round(z, 2), units_per_m: round(1 / GEO.metersPerUnit, 5) }
    }, ex);
  }

  function getManifest() {
    const assets = [];
    // Buildings
    for (const b of BUILDINGS) {
      const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      const e = gameToEnu(cx, cz);
      const ll = enuToLatLon(e.east_m, e.north_m);
      const rec = {
        id: b.id, type: "commercial_building", name: b.name,
        latitude: round(ll.lat, 6), longitude: round(ll.lon, 6),
        local_x_cm: Math.round(e.east_m * 100), local_y_cm: Math.round(e.north_m * 100), local_z_cm: 0,
        rotation_z: b.rotation_z !== undefined ? b.rotation_z : 0,
        width_m: round((b.x1 - b.x0) * GEO.metersPerUnit, 2),
        depth_m: round((b.z1 - b.z0) * GEO.metersPerUnit, 2),
        height_m: b.height_m,
        floors: b.floors,
        model: "ChawlaChowk/" + b.id,
        confidence: b.confidence, source: b.source, footprint_note: BUILDING_FOOTPRINT_NOTE,
        game: { x: round(cx, 2), z: round(cz, 2), x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, facade: b.local ? "north (after 90 deg rotation)" : (b.z1 <= 1070 ? "south (faces Tagore Road)" : "north (faces Tagore Road)") }
      };
      if (b.supplied) rec.footprint_note = "Supplied record is 12 m (width_m, local X) x 18 m (depth_m, local Z) x 10 m; rotation_z = 90 deg turns it to an 18 m east-west x 12 m north-south placed footprint (width_m/depth_m here report the placed footprint; supplied_record keeps the original values). height_m = parapet top; the roof hoarding adds ~1.7 m.";
      if (b.supplied) {
        const se = latLonToEnu(b.supplied.latitude, b.supplied.longitude);
        const sg = enuToGame(se.east_m, se.north_m);
        rec.supplied_record = b.supplied;
        rec.supplied_record_local = { east_m: round(se.east_m, 2), north_m: round(se.north_m, 2), raw_game_x: round(sg.x, 2), raw_game_z: round(sg.z, 2) };
        rec.placement_offset_m = round(Math.hypot(e.east_m - se.east_m, e.north_m - se.north_m), 2);
        rec.placement_note = b.source;
      }
      assets.push(rec);
    }
    // Municipal arch
    {
      const a = ZONE.arch, e = gameToEnu(a.x, a.z), ll = enuToLatLon(e.east_m, e.north_m);
      const apexM = (a.pillarTop + a.rise) * GEO.metersPerUnit;
      assets.push({
        id: "CHAWLA_ARCH_001", type: "municipal_arch", name: "Chawla Chowk Municipal Clock Arch",
        latitude: round(ll.lat, 6), longitude: round(ll.lon, 6),
        local_x_cm: Math.round(e.east_m * 100), local_y_cm: Math.round(e.north_m * 100), local_z_cm: 0,
        rotation_z: 90,
        width_m: round(a.span * GEO.metersPerUnit, 2), depth_m: round(4.6 * GEO.metersPerUnit, 2), height_m: round(apexM, 2),
        span_m: round(a.span * GEO.metersPerUnit, 2), clear_span_m: round((a.span - a.pillar) * GEO.metersPerUnit, 2),
        apex_height_m: round(apexM, 2), finial_top_m: round(apexM + 6.8 * GEO.metersPerUnit, 2),
        board_center_height_m: round((a.pillarTop + a.rise - 3.55 - 5.15) * GEO.metersPerUnit, 2),
        clock_center_height_m: round((a.pillarTop + a.rise - 3.55) * GEO.metersPerUnit, 2),
        model: "ChawlaChowk/CHAWLA_ARCH_001",
        confidence: "estimated", source: "Curved dark-grey stone/concrete municipal entrance arch with clock, plaque and bilingual (Gujarati/English) lettering, placed just in front of the supplied Street View panorama point (origin + 3.2 m east) spanning Tagore Road at the western mouth of the roundabout. Span, height and ornament are estimates from the text description, not measured."
      });
    }
    // Roundabout
    {
      const r = ZONE.road, e = gameToEnu(r.cx, r.cz), ll = enuToLatLon(e.east_m, e.north_m);
      assets.push({
        id: "CHAWLA_ROUNDABOUT_001", type: "roundabout", name: "Chawla Chowk Roundabout (OSM way 727462692)",
        latitude: round(ll.lat, 6), longitude: round(ll.lon, 6),
        local_x_cm: Math.round(e.east_m * 100), local_y_cm: Math.round(e.north_m * 100), local_z_cm: 0,
        rotation_z: 0,
        width_m: round(r.rOut * 2 * GEO.metersPerUnit, 2), depth_m: round(r.rOut * 2 * GEO.metersPerUnit, 2), height_m: round(0.4 * GEO.metersPerUnit, 2),
        island_radius_m: round(r.rIsland * GEO.metersPerUnit, 2), kerb_radius_m: round(r.rKerb * GEO.metersPerUnit, 2),
        carriageway_outer_radius_m: round(r.rOut * GEO.metersPerUnit, 2),
        corner_footways: "Square 90-degree corner footways at the four arm junctions; the ring road merges into the arm carriageways and no raised kerb ring or paved annulus crosses the carriageways.",
        osm_centerline_radius_m: GEO.roundabout.centerlineRadius_m, model: "ChawlaChowk/CHAWLA_ROADWORKS + ChawlaChowk/CHAWLA_ISLAND_DRESSING",
        confidence: "osm centreline + estimated radii", source: "OSM way 727462692 (" + OSM_REFS.roundabout.tags + "). Centre and 16.3 m centreline radius derived from the OSM way geometry (diameter/2); island, kerb and outer carriageway radii are design estimates. Island has no tall trees, only low planting, name stone and ornamental lamps."
      });
    }
    // Flyover
    {
      const f = ZONE.flyover;
      for (const [id, key, name] of [["CHAWLA_FLYOVER_NB", "nbDeck", "NH-141 Port Road Flyover — Northbound deck"], ["CHAWLA_FLYOVER_SB", "sbDeck", "NH-141 Port Road Flyover — Southbound deck"]]) {
        const pts = f[key]; const mid = pts[Math.floor(pts.length / 2)]; const e = gameToEnu(mid[0], mid[1]); const ll = enuToLatLon(e.east_m, e.north_m);
        let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        const rotDeg = Math.atan2(-(pts[pts.length - 1][1] - pts[0][1]), pts[pts.length - 1][0] - pts[0][0]) * 180 / Math.PI; // CCW from East in ENU
        assets.push({
          id, type: "flyover_deck", name, latitude: round(ll.lat, 6), longitude: round(ll.lon, 6),
          local_x_cm: Math.round(e.east_m * 100), local_y_cm: Math.round(e.north_m * 100), local_z_cm: 0,
          rotation_z: round(rotDeg, 2),
          width_m: round(f.deckHalfW * 2 * GEO.metersPerUnit, 2), depth_m: round(len * GEO.metersPerUnit, 1), height_m: round(f.deckTopY * GEO.metersPerUnit, 2),
          length_m: round(len * GEO.metersPerUnit, 1), deck_width_m: round(f.deckHalfW * 2 * GEO.metersPerUnit, 2), deck_top_height_m: round(f.deckTopY * GEO.metersPerUnit, 2),
          polyline_game: pts.map(p => [round(p[0], 2), round(p[1], 2)]),
          model: "ChawlaChowk/CHAWLA_FLYOVER/" + (key === "nbDeck" ? "NH141_Northbound" : "NH141_Southbound"), confidence: "osm alignment + estimated structure", source: "OSM bridge=yes layer=1 ways " + (key === "nbDeck" ? OSM_REFS.bridgeNB.ways.join(", ") : OSM_REFS.bridgeSB.ways.join(", ")) + " (" + (key === "nbDeck" ? OSM_REFS.bridgeNB.tags : OSM_REFS.bridgeSB.tags) + "); polyline nodes transformed one-by-one to game units. Deck width, thickness and top elevation are estimates."
        });
      }
      const ramp = pointAsset("CHAWLA_FLYOVER_RAMPS", "flyover_ramps", "NH-141 approach ramps (descend from deck ends z=1046 / z=1148 to grade at z=1026 / z=1170)", 2234.6, 1098, 0, 21.5, 144, 13.2,
        "estimated", "Ramps are not present in OSM (the NH-141 bridge continues roughly 750 m through the area); short approach ramps were added so the elevated structure terminates inside the playable zone and does not overlap Oslo Cinema (z<=1024) or Sector 7 hub (z>=1168).");
      ramp.model = "ChawlaChowk/CHAWLA_FLYOVER (Ramp_NB_North, Ramp_SB_North, Ramp_NB_South, Ramp_SB_South)"; assets.push(ramp);
    }
    // Divider
    {
      const d = ZONE.divider;
      const wx0 = d.west[0], wx1 = d.west[1], ex0 = d.east[0], ex1 = d.east[1];
      assets.push(assetRect("CHAWLA_DIVIDER_WEST", "raised_median", "West approach raised divider (red/grey paving)", wx0, 1096 - d.halfW, wx1, 1096 + d.halfW, round(d.height * GEO.metersPerUnit, 2), { confidence: "estimated", source: "Described in supplied Street View notes: raised central divider with red and grey paving." }));
      assets.push(assetRect("CHAWLA_DIVIDER_EAST", "raised_median", "East link raised divider stub", ex0, 1096 - d.halfW, ex1, 1096 + d.halfW, round(d.height * GEO.metersPerUnit, 2), { confidence: "estimated", source: "Short median stub between the roundabout and the existing Oslo Circle plaza." }));
    }
    // ---- Ground works, markings, street furniture and vendor assets ------------
    const SRC_SV = "Supplied Street View text description (pano 8fxkb1BBB_N3rlFLG85LSw, heading 58.64 deg, pitch 5.82 deg, June 2023) — positions/dimensions are design estimates.";
    const SRC_OSM = "OpenStreetMap via Overpass API (ODbL); geometry projected WGS84 -> local ENU -> game units.";
    assets.push(pointAsset("CHAWLA_ROAD_TAGORE", "road_carriageway", "Tagore Road — Chawla Chowk corridor (two-way, service lanes, central divider, arch, roundabout)", 2209, 1096, 0, 206, 48, 0, "estimated", SRC_SV));
    assets.push(pointAsset("CHAWLA_ROAD_NH141_N", "road_carriageway", "NH-141 (Port Road) north approach at grade beneath the flyover", 2232, 1043, 0, 16, 58, 0, "osm alignment + estimated width", SRC_OSM + " Bridge ways " + OSM_REFS.bridgeNB.ways.join("/") + "; at-grade service carriageway width estimated."));
    assets.push(pointAsset("CHAWLA_ROAD_NH141_S", "road_carriageway", "NH-141 (Port Road) south approach at grade beneath the flyover", 2232, 1147, 0, 16, 54, 0, "osm alignment + estimated width", SRC_OSM + " Bridge ways " + OSM_REFS.bridgeSB.ways.join("/") + "; at-grade service carriageway width estimated."));
    assets.push(pointAsset("CHAWLA_SIDE_STREET_NS", "road_side_street", "Residential side street north from Tagore Road (OSM way 892989303)", 2129, 1040, 0, 10, 64, 0, "osm", SRC_OSM + " " + OSM_REFS.sideStreets.tags + "; width estimated."));
    assets.push(pointAsset("CHAWLA_SIDE_STREET_BRANCH", "road_side_street", "Residential side-street branch heading west (OSM way 893000295)", 2118, 1028, 0, 12, 8, 0, "osm", SRC_OSM + " " + OSM_REFS.sideStreets.tags + "; width estimated."));
    assets.push(pointAsset("CHAWLA_FOOTPATH_NW", "footpath", "North footpath, west section (kerbed paver walk)", 2161.5, 1068.5, 0, 103, 7, 0.16, "estimated", SRC_SV));
    assets.push(pointAsset("CHAWLA_FOOTPATH_NE", "footpath", "North footpath, east section", 2279.5, 1068.5, 0, 57, 7, 0.16, "estimated", SRC_SV));
    assets.push(pointAsset("CHAWLA_FOOTPATH_SW", "footpath", "South footpath, west section", 2161.5, 1123.5, 0, 103, 7, 0.16, "estimated", SRC_SV));
    assets.push(pointAsset("CHAWLA_FOOTPATH_SE", "footpath", "South footpath, east section", 2279.5, 1123.5, 0, 57, 7, 0.16, "estimated", SRC_SV));
    assets.push(pointAsset("CHAWLA_FORECOURT_PLAZA", "forecourt_plaza", "Oslo Cinema forecourt plaza with tea stall and tree pits (NE corner)", 2276, 1046, 0, 64, 38, 0, "estimated", SRC_SV + " Keeps the existing Oslo Circle Splendor spawn clear."));
    assets.push(pointAsset("CHAWLA_ROAD_MARKINGS", "road_markings", "Road markings: lane dashes, edge lines, give-way/stop lines, zebra crossings, yellow box junction, rumble bars, bilingual CHAWLA CHOWK lettering and arrows", 2196.5, 1096, 0, 181, 48, 0.5, "estimated", "Designed to Indian traffic conventions from the brief (bilingual road lettering, zebra crossings, give-way lines, yellow box hatch)."));

    // Traffic signals (3), street-name boards (4)
    const propList = [
      ["CHAWLA_SIGNAL_W", "traffic_signal", "Traffic signal — west approach (north-west footpath, green)", 2204.2, 1071.5, -90, 6.6, 1.0, 7.4],
      ["CHAWLA_SIGNAL_E", "traffic_signal", "Traffic signal — east approach (south-east footpath, green)", 2259.0, 1121.4, 90, 6.6, 1.0, 7.4],
      ["CHAWLA_SIGNAL_N", "traffic_signal", "Traffic signal — north approach (NE corner, red)", 2242.6, 1057.0, 180, 6.6, 1.0, 6.2],
      ["CHAWLA_STREET_BOARD_NW", "street_name_board", "Street-name board — Chawla Chowk / Tagore Road (NW corner)", 2207.6, 1068.2, -90, 2.3, 0.3, 4.6],
      ["CHAWLA_STREET_BOARD_NE", "street_name_board", "Street-name board — Tagore Road / Chawla Chowk (NE corner)", 2263.5, 1069.0, -90, 2.3, 0.3, 4.6],
      ["CHAWLA_STREET_BOARD_SW", "street_name_board", "Street-name board — Chawla Chowk / Tagore Road (SW corner)", 2205.5, 1123.9, 90, 2.3, 0.3, 4.6],
      ["CHAWLA_STREET_BOARD_SE", "street_name_board", "Street-name board — Tagore Road / Chawla Chowk (SE corner)", 2266.8, 1123.6, 90, 2.3, 0.3, 4.6]
    ];
    for (const p of propList) assets.push(pointAsset(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], "estimated", SRC_SV));

    // Streetlights (12 footpath; none inside the NH-141 flyover deck/ramp footprint)
    const lampList = [[2146, 1066.3, -90], [2170, 1066.3, -90], [2194, 1066.3, -90], [2252, 1066.3, -90], [2286, 1066.3, -90],
      [2144, 1125.7, 90], [2168, 1125.7, 90], [2192, 1125.7, 90], [2254, 1125.7, 90], [2288, 1125.7, 90], [2209.8, 1066.2, -90], [2209.8, 1125.8, 90]];
    lampList.forEach((l, i) => assets.push(pointAsset("CHAWLA_STREETLIGHT_" + String(i + 1).padStart(2, "0"), "streetlight", "Streetlight with curved arm" + (i === 0 || i === 2 || i === 5 || i === 9 ? " and municipal welcome banner" : ""), l[0], l[1], l[2], 3.2, 0.7, 9.3, "estimated", SRC_SV)));

    // Trees in paved, guarded tree pits (the roundabout island deliberately has no tall trees)
    const treeList = [[2159.6, 1068.7, 0.86, 22.9], [2188.6, 1068.7, 0.9, 74.5], [2156.5, 1123.0, 0.84, 120.3], [2190.5, 1123.0, 0.88, 45.8], [2277.5, 1123.4, 0.82, 97.4], [2254.5, 1032.6, 1.05, 11.5], [2274.0, 1031.8, 1.1, 63.0], [2293.5, 1032.6, 1.0, 137.5], [2301.0, 1052.5, 0.92, 34.4]];
    treeList.forEach((t, i) => {
      const rec = pointAsset("CHAWLA_TREE_" + String(i + 1).padStart(2, "0"), "tree", "Neem tree in paved tree pit with iron guard" + (i >= 5 ? " (NE forecourt)" : ""), t[0], t[1], t[3], 3.0 * t[2], 3.0 * t[2], 7.0 * t[2], "estimated", SRC_SV, { scale: t[2] });
      assets.push(rec);
    });

    // Vendors, stalls, electrical equipment, benches, bins, utility poles
    const siteList = [
      ["CHAWLA_TEA_STALL", "vendor_stall", "Jai Hanuman tea stall on the Oslo Cinema forecourt (tin roof, counter, jars, vendor)", 2284.5, 1047.5, 0, 4.9, 2.7, 3.5],
      ["CHAWLA_FRUIT_CART", "vendor_cart", "Fruit & vegetable thela with orange tarp awning on the north footpath", 2173.8, 1069.7, 0, 4.7, 2.1, 3.7],
      ["CHAWLA_UMBRELLA_CART", "vendor_cart", "Ice-cream / gola cart with red-and-white umbrella at the SE corner", 2247.2, 1121.4, 0, 4.2, 2.4, 5.0],
      ["CHAWLA_FLOWER_BASKETS", "vendor_goods", "Marigold flower baskets on the SW footpath", 2137.5, 1121.7, 0, 2.2, 1.5, 0.95],
      ["CHAWLA_MATKA_SELLER", "vendor_goods", "Clay pot (matka) seller display on the NE footpath", 2280.5, 1069.5, 0, 2.2, 1.2, 0.9],
      ["CHAWLA_TRANSFORMER", "electrical_equipment", "33 kV distribution transformer on concrete plinth with warning boards (NE corner)", 2247.8, 1069.3, 0, 3.0, 2.1, 3.2],
      ["CHAWLA_FEEDER_PILLAR", "electrical_equipment", "LV feeder pillar (SW footpath)", 2202.6, 1125.6, 0, 1.7, 0.8, 1.8],
      ["CHAWLA_BENCH_01", "bench", "Concrete & wood-slat bench (NE forecourt)", 2264.0, 1036.5, 0, 2.6, 0.7, 1.2],
      ["CHAWLA_BENCH_02", "bench", "Concrete & wood-slat bench (NE forecourt)", 2286.0, 1036.5, 0, 2.6, 0.7, 1.2],
      ["CHAWLA_BENCH_03", "bench", "Concrete & wood-slat bench (NE forecourt, facing west)", 2299.0, 1059.0, -90, 2.6, 0.7, 1.2],
      ["CHAWLA_BENCH_04", "bench", "Concrete & wood-slat bench (SW footpath)", 2177.2, 1121.3, 180, 2.6, 0.7, 1.2],
      ["CHAWLA_BENCH_05", "bench", "Concrete & wood-slat bench (SW corner footway, facing the roundabout)", 2220.6, 1121.3, 180, 2.6, 0.7, 1.2],
      ["CHAWLA_BINS_01", "twin_bins", "Twin dry/wet litter bins (north footpath)", 2153.6, 1066.1, 0, 1.8, 0.8, 1.03],
      ["CHAWLA_BINS_02", "twin_bins", "Twin dry/wet litter bins (SE footpath)", 2283.6, 1125.4, 0, 1.8, 0.8, 1.03],
      ["CHAWLA_BINS_03", "twin_bins", "Twin dry/wet litter bins (NE footpath)", 2256.6, 1069.7, 0, 1.8, 0.8, 1.03]
    ];
    for (const p of siteList) assets.push(pointAsset(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], "estimated", SRC_SV));
    const poleList = [[2136.8, 1069.0, "N footpath, west"], [2180.0, 1068.8, "N footpath, mid"], [2199.0, 1068.9, "N footpath, near arch"], [2150.5, 1123.6, "S footpath, west"], [2184.5, 1123.7, "S footpath, mid"], [2199.0, 1123.2, "S footpath, near arch"], [2266.5, 1067.7, "NE footpath"], [2296.0, 1067.7, "NE footpath, east"], [2266.5, 1123.3, "SE footpath"]];
    poleList.forEach((p, i) => assets.push(pointAsset("CHAWLA_UTILITY_POLE_" + String(i + 1).padStart(2, "0"), "utility_pole", "Concrete utility pole with cross-arms, insulators and catenary overhead cables (" + p[2] + ")", p[0], p[1], 0, 0.5, 0.5, 9.8, "estimated", SRC_SV + " Overhead cables explicitly mentioned in the brief.")));

    // Reference-only real features (outside the built footprint)
    {
      const rp = OSM_REFS.refShop;
      const rll = enuToLatLon(157.1, 67.0); const rgame = enuToGame(157.1, 67.0); // centroid estimated from OSM bbox centre (E 157.1, N 67.0)
      assets.push({
        id: "CHAWLA_REF_OSM_BUILDING_1226065905", type: "reference_building", name: "OSM building way 1226065905 (13.0 x 45.2 m)",
        latitude: round(rll.lat, 6), longitude: round(rll.lon, 6), local_x_cm: 15710, local_y_cm: 6700, local_z_cm: 0,
        width_m: 13.0, depth_m: 45.2, height_m: null, rotation_z: null, model: null,
        in_game: false, game_reference: { x: round(rgame.x, 1), z: round(rgame.z, 1) },
        confidence: "osm", source: "OSM way 1226065905 (mapped 2023-11-23). Falls on the existing Banking Circle block (tx 149-154, ty 61-65); not duplicated in-game."
      });
      const sgame = enuToGame(-135.6, -16.2);
      assets.push({
        id: "CHAWLA_REF_OSM_SHOP_10253757760", type: "reference_poi", name: "Seema Electronics (Shop D-18, Chawla Chowk)",
        latitude: round(enuToLatLon(-135.6, -16.2).lat, 6), longitude: round(enuToLatLon(-135.6, -16.2).lon, 6),
        local_x_cm: -13560, local_y_cm: -1620, local_z_cm: 0, width_m: null, depth_m: null, height_m: null, rotation_z: null, model: null, in_game: false,
        game_reference: { x: round(sgame.x, 1), z: round(sgame.z, 1) },
        confidence: "osm", source: "OSM node 10253757760 — " + rp.tags + ". Name reused for CHAWLA_B002 bay 0."
      });
    }
    return {
      project: "Chawla_Chowk_Gandhidham",
      version: "1.0.0",
      coordinate_system: "WGS84 (EPSG:4326)",
      local_frame: {
        type: "local ENU tangent plane at origin (metres east, north, up); WGS84 heights are treated as 0 (no DEM used)",
        units: "centimetres (X = East, Y = North, Z = Up)",
        origin: { latitude: GEO.origin.lat, longitude: GEO.origin.lon },
        roundabout_center: { east_m: GEO.roundabout.east_m, north_m: GEO.roundabout.north_m },
        meters_per_degree_lat: round(GEO.metersPerDegLat, 2), meters_per_degree_lon: round(GEO.metersPerDegLon, 2),
        rotation_convention: "rotation_z is degrees counter-clockwise in the ENU frame (from +X/East towards +Y/North) about +Z/Up. Unreal Engine is left-handed; with the importer mapping UE +X = East, +Y = South (= -North), +Z = Up, a manifest ENU position (x_cm, y_cm, z_cm) becomes UE location (origin_x + x_cm, origin_y - y_cm, origin_z + z_cm) and yaw = -rotation_z.",
        forward: "enuToGame: x = 2232 + (east_m - 15.18)/0.75 ; z = 1096 - (north_m + 2.65)/0.75 ; y_up = game vertical (groundY = 0.56 on the graded pad)"
      },
      game_scale: { meters_per_game_unit: GEO.metersPerUnit, units_per_tile: GEO.unitsPerTile, meters_per_tile: GEO.metersPerTile, graded_tiles: ZONE.groundRect, graded_height_units: 0.48, ground_y_units: 0.56, zone_bounds_game: ZONE.bounds, note: "Scale assumption: 1 game unit = 0.75 m (1 tile = 16 units = 12 m), chosen to match the game's existing vehicle proportions and the OSM roundabout radius (32.6 m centreline diameter -> 43.5 units). The surrounding game map is schematic and not to this scale." },
      model_format: "Procedural Three.js groups inside game-3d/chawla-chowk.js. `model` is the real scene-graph path for the 12 assets that have a dedicated group: the 9 buildings (ChawlaChowk/CHAWLA_B00x, pivot at footprint centre, base at game ground), the arch (ChawlaChowk/CHAWLA_ARCH_001, pivot at arch centre, base at road) and the 2 flyover decks (ChawlaChowk/CHAWLA_FLYOVER/NH141_Northbound and /NH141_Southbound; their geometry is authored in absolute zone coordinates under an un-transformed parent). For the roundabout and the ramps `model` is descriptive only (their meshes live in composite builder groups such as CHAWLA_ROADWORKS, CHAWLA_ISLAND_DRESSING and CHAWLA_FLYOVER), and the other 67 records (roads, footpaths, props, vendors, poles, reference records) have no individual group. No external .glb files were supplied (CHAWLA_B001.glb was referenced but absent) and none are exported by this module. Before Unreal import, each exported group must be baked to ENU axes (X East, Y North, Z Up) around its manifest anchor with no residual rotation: building groups carry their own Y rotation for the south row, the arch group is rotated 90 deg, and flyover decks use zone-absolute coordinates. Geometry authored in game units needs x0.75 to metres; geometry baked to metres needs the importer's --mesh-unit m option.",
      panorama_reference: GEO.pano,
      osm_sources: OSM_REFS,
      assets,
      colliders_2d: colliderSpecs().map(function (s) {
        return { id: s.key, name: s.name, tx: round(s.x0 / GEO.unitsPerTile, 4), ty: round(s.z0 / GEO.unitsPerTile, 4), tw: round((s.x1 - s.x0) / GEO.unitsPerTile, 4), th: round((s.z1 - s.z0) / GEO.unitsPerTile, 4), game: { x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1 } };
      }),
      materials: {
        procedural_canvas_textures: ["asphalt (512x256, worn aggregate/cracks/patches)", "paverRedGrey (256x256, red/grey brick paving)", "paverFoot (256x256, grey concrete pavers)", "stoneAshlar (256x256, dark-grey arch stone courses)", "concrete (256x256, formwork/weathering)", "earth", "hazard (yellow/black chevrons)", "garden (island planting/marigold)", "engraved name stone (640x320)", "arch welcome board (1024x288, Gujarati/English)", "municipal plaque (640x192, ગાંધીધામ નગરપાલિકા / GANDHIDHAM MUNICIPALITY)", "clock face (256x256, numerals + CHAWLA CHOWK)", "per-shop signboards (640x128, Gujarati + English)", "per-shop interior/shutter fronts (256x256)", "window variants (128x160: dark/lit/grille/curtain/shutterWin)", "per-building plaster variants (256x256, streaks/damp/cracks)", "road lettering (512x128, CHAWLA CHOWK / ચાવલા ચોક, worn)", "vertical signs (128x448)", "street-name boards (512x240)", "municipal lamp banner (160x470)", "NH-141 green route boards (640x128)", "transformer DANGER board (128x160)"],
        shared_materials: ["asphaltDeck", "kerb", "concrete", "concreteDark", "steelDark", "darkMetal", "steel", "stone (arch)", "stoneSolid", "gold", "lampWarm", "flagWhite/flagGreen/saffron", "leaf/leafLight/leafDark", "soil", "awningBlue/Red/Green/Yellow", "roofDark", "tankBlack"],
        caching: "All textures and materials are created once inside makeKit() and reused by key; unit-box geometry is shared by every box() mesh."
      },
      lod: {
        strategy: "Per-building detail group (rooftop tank, stair head, hoarding, drums, AC units) hidden beyond 150 game units (112.5 m) horizontal distance from the camera to the chowk centre; all road-marking meshes (one group) hidden beyond 170 units (127.5 m). Groundworks, buildings, arch, flyover, island and large props always remain visible. Static geometry shares cached materials and a single unit-box geometry.",
        detail_distance_units: 150, marking_distance_units: 170
      },
      physics_notes: "2D physics is height-less tile AABB collision (vehicle radius 16 = 5.33 units; on foot radius 10 = 3.33 units). The roundabout island uses 5 stepped AABBs so vehicles clear the visual kerb; flyover ramp gates block the under-deck approach at the ramp foot; the elevated decks themselves carry no traffic collision.",
      uncertainties: [
        "Individual building footprints, heights, storeys and facade details on Chawla Chowk are NOT present in OpenStreetMap; CHAWLA_B002-B010 are procedurally reconstructed estimates inspired by the supplied Street View description, not surveyed measurements.",
        "Shop names are fictional Gujarati/English signage except 'Seema Electronics', which is a real OSM-mapped shop (OSM node 10253757760, Shop D-18, Chawla Chowk) reused as signage on CHAWLA_B002.",
        "The arch position (about 3.2 m east of the panorama point), span (~40 m), clear span (~37 m) and apex (~19 m) are estimates; the actual arch could not be measured because the reference screenshot could not be viewed by this toolchain.",
        "CHAWLA_B001's supplied WGS84 point (23.068500, 70.144800) projects to game (2217.81, 1090.55), inside the roundabout footprint; the building is placed on the nearest buildable corner lot (SE) 48.1 m away (34.6 m east, 33.4 m south) and the offset is recorded in placement_offset_m. No surveyed coordinate for the actual building was available.",
        "NH-141 is mapped in OSM as an elevated bridge (bridge=yes, layer=1) continuing roughly 750 m through this area; in-game the flyover spans only the chowk with short approach ramps because the playable zone is about 150 m across. Whether the real flyover is visible from the Chawla Chowk panorama at this date could not be confirmed visually.",
        "The 0.75 m per game unit scale and the local ENU anchor are assumptions chosen for consistency with the game's existing world; outside this 150 m zone the surrounding map is schematic and not to scale.",
        "OpenStreetMap building way 1226065905 (13.0 x 45.2 m) and residential side streets 892989303 / 893000295 come from community mapping (not a survey); the building overlaps the pre-existing Banking Circle block and is reference-only, not duplicated in-game.",
        "Building uses (cloth house, chemist, electronics, etc.) are illustrative; only the junction location, roundabout, flyover alignment, side streets, one shop name and one reference building are sourced from real data.",
        "The Unreal Engine import script (tools/unreal/import_chawla_chowk.py) was not executed because no Unreal project/editor exists on this machine and no .glb/.fbx files were exported."
      ]
    };
  }

  // ---- 5. Three.js construction kit (textures, materials, mesh helpers) -------
  let _kit = null;
  function makeKit(THREE, env) {
    if (_kit) return _kit;
    const GY = env.groundY(ZONE.road.cx, ZONE.road.cz); // graded ground height (~0.56)
    const texCache = {}, matCache = {};
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const GU_FONT = '"Nirmala UI","Shruti","Noto Sans Gujarati","Gujarati Sangam MN","Vijaya",sans-serif';
    const EN_FONT = '"Segoe UI","Arial Narrow",Arial,Helvetica,sans-serif';

    function rnd(seed) { const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
    function shade(hex, f) {
      const c = parseInt(hex.replace("#", ""), 16);
      let r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
      r = Math.max(0, Math.min(255, Math.round(r * f))); g = Math.max(0, Math.min(255, Math.round(g * f))); b = Math.max(0, Math.min(255, Math.round(b * f)));
      return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
    function tex(key, w, h, draw, opts) {
      if (texCache[key]) return texCache[key];
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      const g = cv.getContext("2d"); draw(g, w, h);
      const t = new THREE.CanvasTexture(cv);
      t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
      if (opts && opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(opts.repeat[0], opts.repeat[1]); }
      texCache[key] = t; return t;
    }
    function texRep(t, rx, ry) { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c; }
    function fitText(g, text, maxW, px, weight, family) {
      let size = px;
      do { g.font = (weight || "bold") + " " + size + "px " + (family || EN_FONT); if (g.measureText(text).width <= maxW) break; size -= 2; } while (size > 9);
      return size;
    }
    function std(key, params) { if (!matCache[key]) matCache[key] = new THREE.MeshStandardMaterial(params); return matCache[key]; }
    function basic(key, params) { if (!matCache[key]) matCache[key] = new THREE.MeshBasicMaterial(params); return matCache[key]; }

    // ---- procedural textures ------------------------------------------------
    function plaster(color, seed) {
      return tex("plaster_" + color + "_" + seed, 256, 256, (g, w, h) => {
        g.fillStyle = color; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          const x = rnd(i * 1.7 + seed) * w, y = rnd(i * 2.9 + seed) * h, ww = 4 + rnd(i * 3.1 + seed) * 22, hh = 3 + rnd(i * 4.3 + seed) * 16;
          g.fillStyle = i % 2 ? "rgba(70,55,40,0.06)" : "rgba(255,250,240,0.06)";
          g.fillRect(x, y, ww, hh);
        }
        // monsoon streaks
        for (let i = 0; i < 46; i++) {
          const sx = rnd(i * 7.3 + seed) * w, sy = i % 3 === 0 ? 0 : rnd(i * 5.1 + seed) * h * 0.5, len = 30 + rnd(i * 9.7 + seed) * 110;
          const gr = g.createLinearGradient(sx, sy, sx, sy + len);
          gr.addColorStop(0, "rgba(45,38,30,0.22)"); gr.addColorStop(1, "rgba(45,38,30,0)");
          g.fillStyle = gr; g.fillRect(sx, sy, 2 + rnd(i + seed) * 5, len);
        }
        // damp patches near the bottom
        for (let i = 0; i < 8; i++) {
          const x = rnd(i * 3.3 + seed) * w, y = h - 20 - rnd(i * 6.1 + seed) * 40;
          const gr = g.createRadialGradient(x, y, 2, x, y, 34);
          gr.addColorStop(0, "rgba(60,52,40,0.18)"); gr.addColorStop(1, "rgba(60,52,40,0)");
          g.fillStyle = gr; g.fillRect(x - 36, y - 36, 72, 72);
        }
        // hairline cracks
        g.strokeStyle = "rgba(40,32,25,0.35)"; g.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
          let x = rnd(i * 11.1 + seed) * w, y = rnd(i * 13.7 + seed) * h * 0.7; g.beginPath(); g.moveTo(x, y);
          for (let k = 0; k < 6; k++) { x += (rnd(i * 17 + k + seed) - 0.5) * 26; y += 8 + rnd(i * 19 + k + seed) * 18; g.lineTo(x, y); }
          g.stroke();
        }
        // horizontal floor bands
        g.fillStyle = "rgba(40,35,28,0.10)"; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 4, w, 4);
      }, { repeat: [1, 1] });
    }
    const asphalt = () => tex("asphalt", 512, 256, (g, w, h) => {
      g.fillStyle = "#2c3037"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const x = rnd(i * 1.13) * w, y = rnd(i * 2.71) * h, s = 1 + rnd(i * 3.3) * 2.4; g.fillStyle = i % 3 === 0 ? "rgba(190,195,205,0.07)" : "rgba(8,10,14,0.12)"; g.fillRect(x, y, s, s); }
      for (let i = 0; i < 9; i++) { const x = rnd(i * 5.1) * w, y = rnd(i * 7.7) * h, ww = 40 + rnd(i * 2.3) * 110, hh = 18 + rnd(i * 4.9) * 40; g.fillStyle = i % 2 ? "rgba(18,20,25,0.33)" : "rgba(72,76,84,0.22)"; g.fillRect(x, y, ww, hh); }
      g.strokeStyle = "rgba(12,12,14,0.5)"; g.lineWidth = 1.4;
      for (let i = 0; i < 7; i++) { let x = rnd(i * 9.1) * w, y = rnd(i * 8.3) * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += 10 + rnd(i * 3 + k) * 28; y += (rnd(i * 7 + k) - 0.5) * 30; g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 5; i++) { const x = rnd(i * 3.7 + 1) * w, y = rnd(i * 4.1 + 2) * h; const gr = g.createRadialGradient(x, y, 2, x, y, 26); gr.addColorStop(0, "rgba(10,10,12,0.35)"); gr.addColorStop(1, "rgba(10,10,12,0)"); g.fillStyle = gr; g.fillRect(x - 28, y - 28, 56, 56); }
    }, { repeat: [1, 1] });

    const paverRedGrey = () => tex("paverRedGrey", 256, 256, (g, w, h) => {
      g.fillStyle = "#3a3d42"; g.fillRect(0, 0, w, h);
      const cols = ["#a6462f", "#8f3a28", "#7d8288", "#6b7076", "#565b61", "#9b3f2b", "#737980", "#a64b34"];
      const bw = 32, bh = 16;
      for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) {
        const off = (r % 2) * bw / 2; const x = c * bw + off, y = r * bh;
        const pick = (r + c) % 2 === 0 ? cols[(Math.floor(rnd(r * 3.1 + c * 7.7) * 3))] : cols[2 + Math.floor(rnd(r * 5.3 + c * 2.9) * 4)];
        g.fillStyle = pick; g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
        g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(x + 1.5, y + 1.5, bw - 3, 2);
      }
      for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(30,26,22,0.12)"; g.fillRect(rnd(i * 3.3) * w, rnd(i * 5.9) * h, 10 + rnd(i) * 30, 4 + rnd(i * 2) * 10); }
    }, { repeat: [1, 1] });

    const paverFoot = () => tex("paverFoot", 256, 256, (g, w, h) => {
      g.fillStyle = "#5a5d61"; g.fillRect(0, 0, w, h);
      const cols = ["#8d9195", "#7f8489", "#999da1", "#858a8f", "#a08d7c", "#8f8f8a", "#7a7f85", "#9a8672"];
      const s = 16;
      for (let r = 0; r < h / s; r++) for (let c = 0; c < w / s; c++) {
        g.fillStyle = cols[Math.floor(rnd(r * 9.1 + c * 3.7) * cols.length)];
        g.fillRect(c * s + 1, r * s + 1, s - 2, s - 2);
      }
      for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(35,30,25,0.16)"; g.beginPath(); g.arc(rnd(i * 2.3) * w, rnd(i * 4.7) * h, 2 + rnd(i * 6.1) * 9, 0, 7); g.fill(); }
    }, { repeat: [1, 1] });

    const stoneAshlar = () => tex("stoneAshlar", 256, 256, (g, w, h) => {
      g.fillStyle = "#3d444d"; g.fillRect(0, 0, w, h);
      const rows = 6, rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const bw = 64, off = (r % 2) * 32;
        for (let c = -1; c < w / bw + 1; c++) {
          const x = c * bw + off, y = r * rh, f = 0.82 + rnd(r * 3.7 + c * 9.1) * 0.36;
          g.fillStyle = shade("#5d6672", f); g.fillRect(x + 2, y + 2, bw - 4, rh - 4);
          g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(x + 2, y + 2, bw - 4, 3);
          g.fillStyle = "rgba(0,0,0,0.14)"; g.fillRect(x + 2, y + rh - 6, bw - 4, 4);
        }
      }
      for (let i = 0; i < 22; i++) { const x = rnd(i * 6.1) * w, y = rnd(i * 8.3) * h * 0.4; const gr = g.createLinearGradient(x, y, x, y + 70); gr.addColorStop(0, "rgba(20,22,26,0.4)"); gr.addColorStop(1, "rgba(20,22,26,0)"); g.fillStyle = gr; g.fillRect(x, y, 3 + rnd(i) * 6, 70); }
    }, { repeat: [1, 1] });

    const concrete = () => tex("concrete", 256, 256, (g, w, h) => {
      g.fillStyle = "#a7adb5"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? "rgba(70,74,80,0.07)" : "rgba(240,242,245,0.07)"; g.fillRect(rnd(i * 1.3) * w, rnd(i * 2.9) * h, 2 + rnd(i) * 5, 2 + rnd(i * 3) * 4); }
      for (let i = 0; i < 14; i++) { const x = rnd(i * 4.1) * w, y = rnd(i * 5.7) * h * 0.3; const gr = g.createLinearGradient(x, y, x, y + 90); gr.addColorStop(0, "rgba(50,52,58,0.28)"); gr.addColorStop(1, "rgba(50,52,58,0)"); g.fillStyle = gr; g.fillRect(x, y, 3 + rnd(i) * 5, 90); }
      g.strokeStyle = "rgba(60,64,70,0.35)"; g.lineWidth = 1.5; g.strokeRect(1, 1, w - 2, h - 2);
    }, { repeat: [1, 1] });

    const earth = () => tex("earth", 256, 256, (g, w, h) => {
      g.fillStyle = "#8a7e6c"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) { g.fillStyle = i % 2 ? "rgba(60,50,38,0.10)" : "rgba(220,205,180,0.08)"; g.fillRect(rnd(i * 1.7) * w, rnd(i * 3.1) * h, 2 + rnd(i) * 6, 2 + rnd(i * 2) * 4); }
      for (let i = 0; i < 16; i++) { g.fillStyle = "rgba(70,60,46,0.12)"; g.beginPath(); g.ellipse(rnd(i * 2.3) * w, rnd(i * 4.7) * h, 14 + rnd(i) * 26, 6 + rnd(i * 3) * 12, rnd(i) * 3, 0, 7); g.fill(); }
    }, { repeat: [1, 1] });

    const hazard = () => tex("hazard", 128, 64, (g, w, h) => {
      g.fillStyle = "#facc15"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#111827";
      for (let x = -h; x < w + h; x += 32) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, h); g.lineTo(x + 16 + h, 0); g.lineTo(x + h, 0); g.closePath(); g.fill(); }
    }, { repeat: [1, 1] });

    // ---- sign & lettering textures -----------------------------------------
    function signTex(gu, en, bg, fg, sub) {
      const key = "sign|" + gu + "|" + en + "|" + bg + "|" + fg;
      return tex(key, 640, 128, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, shade(bg, 1.22)); gr.addColorStop(0.5, bg); gr.addColorStop(1, shade(bg, 0.78));
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.strokeStyle = fg; g.globalAlpha = 0.85; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.globalAlpha = 1;
        g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
        const s1 = fitText(g, gu, w - 56, 50, "bold", GU_FONT); g.fillText(gu, w / 2, 43, w - 50);
        const s2 = fitText(g, en, w - 70, 26, "bold", EN_FONT); g.fillText(en, w / 2, 96, w - 60);
        // subtle weather wear
        for (let i = 0; i < 10; i++) { g.fillStyle = "rgba(200,190,170,0.10)"; g.fillRect(rnd(i * 3.1) * w, 0, 3 + rnd(i) * 8, h); }
        return [s1, s2];
      });
    }
    function roadTextTex(text, gu) {
      return tex("roadText|" + text + (gu ? "|g" : ""), 512, 128, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = "rgba(236,236,228,0.92)"; g.textAlign = "center"; g.textBaseline = "middle";
        fitText(g, text, w - 24, 104, "bold", gu ? GU_FONT : EN_FONT); g.fillText(text, w / 2, h / 2 + 4, w - 20);
        // wear holes
        g.globalCompositeOperation = "destination-out";
        for (let i = 0; i < 70; i++) { g.fillStyle = "rgba(0,0,0," + (0.35 + rnd(i * 2.1) * 0.5) + ")"; g.beginPath(); g.arc(rnd(i * 3.3) * w, rnd(i * 5.7) * h, 2 + rnd(i * 7) * 7, 0, 7); g.fill(); }
        g.globalCompositeOperation = "source-over";
      });
    }
    const archBoard = () => tex("archBoard", 1024, 288, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#173a7a"); gr.addColorStop(0.55, "#102a5c"); gr.addColorStop(1, "#0a1c40");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#e8c15a"; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
      g.strokeStyle = "rgba(232,193,90,0.55)"; g.lineWidth = 2; g.strokeRect(22, 22, w - 44, h - 44);
      g.fillStyle = "#f8e7b0"; g.textAlign = "center"; g.textBaseline = "middle";
      fitText(g, "ચાવલા ચોક", 900, 118, "bold", GU_FONT); g.fillText("ચાવલા ચોક", w / 2, 104, 900);
      g.fillStyle = "#ffffff"; fitText(g, "CHAWLA CHOWK", 880, 62, "bold", EN_FONT); g.fillText("CHAWLA CHOWK", w / 2, 204, 880);
      g.fillStyle = "#e8c15a"; fitText(g, "ગાંધીધામ નગરપાલિકા  •  GANDHIDHAM MUNICIPALITY", 840, 27, "600", GU_FONT); g.fillText("ગાંધીધામ નગરપાલિકા  •  GANDHIDHAM MUNICIPALITY", w / 2, 256, 840);
      for (let i = 0; i < 18; i++) { g.fillStyle = "rgba(255,255,255,0.04)"; g.fillRect(rnd(i * 3.7) * w, 0, 6 + rnd(i) * 14, h); }
    });
    const municipalTex = () => tex("municipalPlaque", 640, 192, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#39424e"); gr.addColorStop(0.5, "#262e38"); gr.addColorStop(1, "#1a2028");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#d9b45a"; g.lineWidth = 7; g.strokeRect(9, 9, w - 18, h - 18);
      g.strokeStyle = "rgba(217,180,90,0.5)"; g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40);
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = "#f5dfa0"; fitText(g, "ગાંધીધામ નગરપાલિકા", w - 70, 62, "bold", GU_FONT); g.fillText("ગાંધીધામ નગરપાલિકા", w / 2, 72, w - 60);
      g.fillStyle = "#ffffff"; fitText(g, "GANDHIDHAM MUNICIPALITY", w - 110, 34, "bold", EN_FONT); g.fillText("GANDHIDHAM MUNICIPALITY", w / 2, 134, w - 100);
      g.fillStyle = "#d9b45a"; fitText(g, "સ્થાપના ૧૯૪૮  •  EST. 1948  •  KUTCH, GUJARAT", w - 120, 18, "600", GU_FONT); g.fillText("સ્થાપના ૧૯૪૮  •  EST. 1948  •  KUTCH, GUJARAT", w / 2, 168, w - 110);
      for (const sx of [44, w - 44]) { g.fillStyle = "#d9b45a"; g.beginPath(); g.arc(sx, h / 2, 12, 0, 7); g.fill(); g.fillStyle = "#262e38"; g.beginPath(); g.arc(sx, h / 2, 5, 0, 7); g.fill(); }
    });
    const clockTex = () => tex("clockFace", 256, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h); const cx = 128, cy = 128;
      g.fillStyle = "#1b2430"; g.beginPath(); g.arc(cx, cy, 128, 0, 7); g.fill();
      g.fillStyle = "#2f3b4a"; g.beginPath(); g.arc(cx, cy, 120, 0, 7); g.fill();
      const gr = g.createRadialGradient(cx - 20, cy - 24, 10, cx, cy, 112); gr.addColorStop(0, "#fffdf0"); gr.addColorStop(0.7, "#f1e9cf"); gr.addColorStop(1, "#d9cfae");
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 108, 0, 7); g.fill();
      g.strokeStyle = "#1f2937"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 100, 0, 7); g.stroke();
      for (let i = 0; i < 60; i++) {
        const a = i * 6 * DEG, big = i % 5 === 0; const r0 = big ? 82 : 91, r1 = 99;
        g.strokeStyle = "#111827"; g.lineWidth = big ? 5 : 2; g.beginPath();
        g.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0); g.lineTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1); g.stroke();
      }
      g.fillStyle = "#111827"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 30px " + EN_FONT;
      g.fillText("12", cx, cy - 62); g.fillText("3", cx + 64, cy + 2); g.fillText("6", cx, cy + 66); g.fillText("9", cx - 64, cy + 2);
      g.fillStyle = "#374151"; g.font = "bold 15px " + EN_FONT; g.fillText("CHAWLA CHOWK", cx, cy + 34);
      g.fillStyle = "#b91c1c"; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
    });

    // ---- shop bay fronts, windows -------------------------------------------
    function shopTex(kind, seed, accent) {
      return tex("shop|" + kind + "|" + seed + "|" + accent, 256, 256, (g, w, h) => {
        if (kind === "shutter") {
          const base = ["#7b8794", "#6b7a8c", "#8a8f96", "#5f7d8c", "#7d7466"][seed % 5];
          g.fillStyle = base; g.fillRect(0, 0, w, h);
          for (let y = 0; y < h; y += 13) { g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(0, y, w, 3); g.fillStyle = "rgba(0,0,0,0.30)"; g.fillRect(0, y + 9, w, 4); }
          for (let i = 0; i < 26; i++) { const x = rnd(i * 3.3 + seed) * w, y = rnd(i * 5.1 + seed) * h; const gr = g.createLinearGradient(x, y, x, y + 60); gr.addColorStop(0, "rgba(120,60,25,0.35)"); gr.addColorStop(1, "rgba(120,60,25,0)"); g.fillStyle = gr; g.fillRect(x, y, 3 + rnd(i) * 7, 60); }
          g.fillStyle = "#2b2f36"; g.fillRect(0, h - 26, w, 26); g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h);
        } else {
          // open shop: warm interior with shelves, goods and hanging bulbs
          const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1a1612"); gr.addColorStop(0.45, "#3b2a17"); gr.addColorStop(1, "#6b4a22");
          g.fillStyle = gr; g.fillRect(0, 0, w, h);
          const glow = g.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.45, 170); glow.addColorStop(0, "rgba(255,214,140,0.55)"); glow.addColorStop(1, "rgba(255,214,140,0)");
          g.fillStyle = glow; g.fillRect(0, 0, w, h);
          // shelves & goods
          for (let row = 0; row < 4; row++) {
            const y = 42 + row * 44; g.fillStyle = "#2a1d10"; g.fillRect(14, y + 30, w - 28, 6);
            let x = 18;
            while (x < w - 26) {
              const sw = 9 + rnd(seed * 7 + row * 13 + x) * 15, sh = 14 + rnd(seed * 3 + row * 5 + x) * 16;
              const palette = ["#dc2626", "#f59e0b", "#16a34a", "#2563eb", "#f8fafc", "#eab308", "#db2777", "#0d9488", accent, accent];
              g.fillStyle = palette[Math.floor(rnd(seed + row * 17 + x * 1.3) * palette.length)];
              g.fillRect(x, y + 30 - sh, sw, sh); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x + sw - 2, y + 30 - sh, 2, sh);
              x += sw + 2;
            }
          }
          // counter & shopkeeper silhouette
          g.fillStyle = "#211710"; g.fillRect(w * 0.12, h - 70, w * 0.76, 52); g.fillStyle = "#3b2a17"; g.fillRect(w * 0.12, h - 70, w * 0.76, 7);
          g.fillStyle = "#17120e"; g.beginPath(); g.arc(w * 0.3, h - 92, 13, 0, 7); g.fill(); g.fillRect(w * 0.3 - 17, h - 84, 34, 44);
          // hanging bulbs
          for (let i = 0; i < 3; i++) { const bx = 52 + i * 76; const bg = g.createRadialGradient(bx, 24, 1, bx, 24, 20); bg.addColorStop(0, "rgba(255,240,190,1)"); bg.addColorStop(1, "rgba(255,220,140,0)"); g.fillStyle = bg; g.fillRect(bx - 22, 2, 44, 44); }
          // dark frame posts
          g.fillStyle = "#1f1a15"; g.fillRect(0, 0, 7, h); g.fillRect(w - 7, 0, 7, h);
        }
        // dirt at the bottom
        const dg = g.createLinearGradient(0, h - 30, 0, h); dg.addColorStop(0, "rgba(30,24,18,0)"); dg.addColorStop(1, "rgba(30,24,18,0.55)"); g.fillStyle = dg; g.fillRect(0, h - 30, w, 30);
      });
    }
    function windowTex(variant, seed) {
      return tex("win|" + variant + "|" + (seed % 4), 128, 160, (g, w, h) => {
        g.fillStyle = "#2b2f36"; g.fillRect(0, 0, w, h); // outer frame
        g.fillStyle = "#c9c4b8"; g.fillRect(3, 3, w - 6, h - 6);
        g.fillStyle = "#1c2530"; g.fillRect(10, 10, w - 20, h - 20);
        if (variant === "lit") {
          const gr = g.createLinearGradient(0, 10, 0, h - 10); gr.addColorStop(0, "#ffe9a8"); gr.addColorStop(1, "#e8a94b");
          g.fillStyle = gr; g.fillRect(12, 12, w - 24, h - 24);
          g.fillStyle = "rgba(120,70,20,0.35)"; g.fillRect(12, 12, 26, h - 24); g.fillRect(w - 44, 12, 32, h - 24);
        } else if (variant === "curtain") {
          g.fillStyle = "#6b7f8f"; g.fillRect(12, 12, w - 24, h - 24);
          const gr = g.createLinearGradient(12, 0, w / 2, 0); gr.addColorStop(0, "#c7b299"); gr.addColorStop(1, "#8f7a62");
          g.fillStyle = gr; g.fillRect(12, 12, w / 2 - 18, h - 24);
          g.fillStyle = "#a5917a"; g.fillRect(w / 2 + 6, 12, w / 2 - 18, h - 24);
          g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(w / 2 - 4, 12, 8, h - 24);
        } else {
          const gr = g.createLinearGradient(0, 10, 0, h - 10); gr.addColorStop(0, "#31465c"); gr.addColorStop(0.55, "#18222e"); gr.addColorStop(1, "#0d141c");
          g.fillStyle = gr; g.fillRect(12, 12, w - 24, h - 24);
          g.fillStyle = "rgba(160,190,220,0.14)"; g.beginPath(); g.moveTo(20, 12); g.lineTo(56, 12); g.lineTo(24, h - 12); g.lineTo(12, h - 12); g.closePath(); g.fill();
        }
        // mullions
        g.fillStyle = "#cfd4d9"; g.fillRect(w / 2 - 3, 10, 6, h - 20); g.fillRect(10, h * 0.42, w - 20, 5);
        if (variant === "grille") {
          g.fillStyle = "rgba(15,20,26,0.85)"; for (let x = 16; x < w - 12; x += 13) g.fillRect(x, 12, 3, h - 24); g.fillRect(12, h * 0.66, w - 24, 4);
        }
        if (variant === "shutterWin") {
          g.fillStyle = "#4b6b58"; g.fillRect(10, 10, w - 20, h - 20);
          for (let y = 12; y < h - 10; y += 9) { g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(10, y, w - 20, 2); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(10, y + 6, w - 20, 3); }
        }
        g.fillStyle = "rgba(25,20,15,0.35)"; g.fillRect(0, h - 10, w, 10);
      });
    }

    // ---- shared materials -----------------------------------------------------
    function M(name) {
      switch (name) {
        case "white": return std("white", { color: 0xe9e9e2, roughness: 0.82, metalness: 0.0 });
        case "yellow": return std("yellow", { color: 0xf2c230, roughness: 0.8 });
        case "kerb": return std("kerb", { color: 0xd4d4cf, roughness: 0.9 });
        case "kerbYellow": return std("kerbYellow", { color: 0xe0b52e, roughness: 0.85 });
        case "darkMetal": return std("darkMetal", { color: 0x1f2933, roughness: 0.55, metalness: 0.65 });
        case "steel": return std("steel", { color: 0x7c8794, roughness: 0.45, metalness: 0.7 });
        case "steelDark": return std("steelDark", { color: 0x4b5563, roughness: 0.55, metalness: 0.55 });
        case "concrete": return std("concrete", { color: 0xffffff, map: concrete(), roughness: 0.9, metalness: 0.02 });
        case "concreteDark": return std("concreteDark", { color: 0x8b9199, roughness: 0.92 });
        case "asphaltDeck": return std("asphaltDeck", { color: 0x34383f, roughness: 0.95 });
        case "stone": return std("stone", { color: 0xffffff, map: stoneAshlar(), roughness: 0.86, metalness: 0.06 });
        case "stoneSolid": return std("stoneSolid", { color: 0x4c545f, roughness: 0.88, metalness: 0.05 });
        case "paverRedGrey": return std("paverRedGrey", { color: 0xffffff, map: paverRedGrey(), roughness: 0.9 });
        case "paverFoot": return std("paverFoot", { color: 0xffffff, map: paverFoot(), roughness: 0.92 });
        case "earth": return std("earth", { color: 0xffffff, map: earth(), roughness: 0.96 });
        case "hazard": return std("hazard", { color: 0xffffff, map: hazard(), roughness: 0.7 });
        case "glassDark": return std("glassDark", { color: 0x0f1b2a, roughness: 0.12, metalness: 0.6 });
        case "gold": return std("gold", { color: 0xd9a441, roughness: 0.35, metalness: 0.8 });
        case "clockGlow": return std("clockGlow", { color: 0xfff3c4, emissive: 0xffd98a, emissiveIntensity: 0.85, roughness: 0.5 });
        case "lampWarm": return std("lampWarm", { color: 0xfff7e0, emissive: 0xffdf9a, emissiveIntensity: 1.6, roughness: 0.3 });
        case "lampGreen": return std("lampGreen", { color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.5, roughness: 0.3 });
        case "lampRed": return std("lampRed", { color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.2, roughness: 0.3 });
        case "lampOff": return std("lampOff", { color: 0x1f2937, roughness: 0.5 });
        case "saffron": return std("saffron", { color: 0xff9933, roughness: 0.9 });
        case "flagWhite": return std("flagWhite", { color: 0xf8fafc, roughness: 0.9 });
        case "flagGreen": return std("flagGreen", { color: 0x138808, roughness: 0.9 });
        case "tyre": return std("tyre", { color: 0x14171c, roughness: 0.9 });
        case "awningBlue": return std("awningBlue", { color: 0x1d4ed8, roughness: 0.75, side: THREE.DoubleSide });
        case "awningRed": return std("awningRed", { color: 0xb91c1c, roughness: 0.75, side: THREE.DoubleSide });
        case "awningGreen": return std("awningGreen", { color: 0x15803d, roughness: 0.75, side: THREE.DoubleSide });
        case "awningYellow": return std("awningYellow", { color: 0xeab308, roughness: 0.75, side: THREE.DoubleSide });
        case "wood": return std("wood", { color: 0x8b5a2b, roughness: 0.85 });
        case "tankBlack": return std("tankBlack", { color: 0x1c1f24, roughness: 0.6 });
        case "roofDark": return std("roofDark", { color: 0x5b6068, roughness: 0.95 });
        case "flowerOrange": return std("flowerOrange", { color: 0xf97316, roughness: 0.85 });
        case "flowerYellow": return std("flowerYellow", { color: 0xfacc15, roughness: 0.85 });
        case "flowerPink": return std("flowerPink", { color: 0xdb2777, roughness: 0.85, emissive: 0x9d174d, emissiveIntensity: 0.12 });
        case "leaf": return std("leaf", { color: 0x2f6b35, roughness: 0.9 });
        case "leafLight": return std("leafLight", { color: 0x4d8f47, roughness: 0.9 });
        case "leafDark": return std("leafDark", { color: 0x1f4d2a, roughness: 0.9 });
        case "soil": return std("soil", { color: 0x5b4636, roughness: 1.0 });
        case "brass": return std("brass", { color: 0xb8860b, roughness: 0.35, metalness: 0.85 });
        default: return std("fallback", { color: 0x888888, roughness: 0.8 });
      }
    }

    // ---- mesh helpers -----------------------------------------------------------
    function box(parent, material, w, h, d, x, y, z, opts) {
      const m = new THREE.Mesh(unitBox, material);
      m.scale.set(w, h, d); m.position.set(x, y, z);
      if (opts) { if (opts.rx) m.rotation.x = opts.rx; if (opts.ry) m.rotation.y = opts.ry; if (opts.rz) m.rotation.z = opts.rz; if (opts.cast) m.castShadow = true; if (opts.order) m.rotation.order = opts.order; }
      m.receiveShadow = true;
      parent.add(m); return m;
    }
    function cyl(parent, material, rTop, rBot, h, x, y, z, seg, opts) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg || 12), material);
      m.position.set(x, y, z);
      if (opts) { if (opts.rx) m.rotation.x = opts.rx; if (opts.ry) m.rotation.y = opts.ry; if (opts.rz) m.rotation.z = opts.rz; if (opts.cast) m.castShadow = true; }
      m.receiveShadow = true; parent.add(m); return m;
    }
    function plane(parent, material, w, h, x, y, z, opts) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
      m.position.set(x, y, z);
      if (opts) { if (opts.rx) m.rotation.x = opts.rx; if (opts.ry) m.rotation.y = opts.ry; if (opts.rz) m.rotation.z = opts.rz; if (opts.order) m.rotation.order = opts.order; }
      m.receiveShadow = true; parent.add(m); return m;
    }
    // flat ground quad (lying in XZ), centred at (x, z) with size w (X) by d (Z)
    function groundQuad(parent, material, w, d, x, y, z, ry) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
      m.rotation.x = -Math.PI / 2; if (ry) m.rotation.z = ry;
      m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m;
    }
    // oriented flat quad on the ground: width across local X, length along local Z, rotated about Y
    function groundQuadRot(parent, material, w, d, x, y, z, yaw) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
      m.rotation.order = "YXZ"; m.rotation.y = yaw; m.rotation.x = -Math.PI / 2;
      m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m;
    }
    function markMat(key, params) { return basic("mark_" + key, Object.assign({ polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }, params)); }
    function markStd(key, params) { return std("markstd_" + key, Object.assign({ polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }, params)); }

    return { THREE, env, GY, tex, texRep, std, basic, M, box, cyl, plane, groundQuad, groundQuadRot, rnd, shade, signTex, roadTextTex, archBoard, municipalTex, clockTex, shopTex, windowTex, plaster, asphalt, paverRedGrey, paverFoot, stoneAshlar, concrete, earth, hazard, markMat, markStd, fitText, GU_FONT, EN_FONT, texCache };
  }
  // ---- 6. Landmark builders ---------------------------------------------------
  // 6a. Municipal clock arch. Local frame: X = span (-halfSpan..+halfSpan), Y = up,
  //     Z = thickness (front = +Z).  The group is rotated +90 deg about Y so the
  //     span lies across Tagore Road (north-south) and the front faces east.
  function buildArch(kit, parent) {
    const { THREE, M, box, cyl, plane, std, GY } = kit;
    const a = ZONE.arch, H = a.span / 2, yTop = 10.3, rise = a.rise, apexY = yTop + rise;
    const g = new THREE.Group(); g.name = "CHAWLA_ARCH_001";
    g.position.set(a.x, GY, a.z); g.rotation.y = Math.PI / 2;
    parent.add(g);
    const stoneMat = M("stone"), solid = M("stoneSolid"), conc = M("concrete"), dark = M("steelDark");
    const ribMat = std("archRib", { color: 0x8d97a3, map: kit.stoneAshlar(), roughness: 0.62, metalness: 0.22 });

    function curveY(x) { const s = Math.max(-1, Math.min(1, x / H)); return yTop + rise * Math.pow(Math.cos(Math.abs(s) * Math.PI / 2), 1.3); }
    const pts = [];
    for (let i = 0; i <= 28; i++) { const x = -H + (2 * H) * (i / 28); pts.push(new THREE.Vector3(x, curveY(x), 0)); }
    const curve = new THREE.CatmullRomCurve3(pts);

    // Twin crescent ribs + solid stone voussoir band between them
    for (const z of [-1.02, 1.02]) {
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.4, 10, false), ribMat);
      tube.position.z = z; tube.castShadow = true; g.add(tube);
    }
    const SEG = 24;
    for (let i = 0; i < SEG; i++) {
      const p0 = curve.getPoint(i / SEG), p1 = curve.getPoint((i + 1) / SEG);
      const len = p0.distanceTo(p1) + 0.08, ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      box(g, stoneMat, len, 1.5, 2.3, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2 + 0.08, 0, { rz: ang, cast: i % 4 === 0 });
      // radial accent blocks (voussoir keys)
      if (i % 3 === 1) { const nx = -Math.sin(ang), ny = Math.cos(ang); box(g, solid, 0.34, 0.32, 2.62, (p0.x + p1.x) / 2 + nx * 0.86, (p0.y + p1.y) / 2 + 0.08 + ny * 0.86, 0, { rz: ang }); box(g, solid, 0.34, 0.32, 2.62, (p0.x + p1.x) / 2 - nx * 0.86, (p0.y + p1.y) / 2 + 0.08 - ny * 0.86, 0, { rz: ang }); }
    }
    for (let i = 1; i <= 12; i++) { const p = curve.getPoint(i / 13); cyl(g, dark, 0.13, 0.13, 2.3, p.x, p.y + 0.08, 0, 8, { rx: Math.PI / 2 }); }

    // Supporting pillars
    const plaqueMat = std("archPlaque", { map: kit.municipalTex(), roughness: 0.5, metalness: 0.3, emissive: 0xffffff, emissiveMap: kit.municipalTex(), emissiveIntensity: 0.08 });
    for (const sx of [-H, H]) {
      box(g, solid, 4.6, 0.5, 4.6, sx, 0.25, 0, { cast: true });
      box(g, stoneMat, 4.0, 0.55, 4.0, sx, 0.775, 0, { cast: false });
      box(g, solid, 3.5, 0.3, 3.5, sx, 1.2, 0, {});
      box(g, stoneMat, 3.0, 8.4, 3.0, sx, 1.35 + 4.2, 0, { cast: true });
      for (const cxo of [-1.36, 1.36]) for (const czo of [-1.36, 1.36]) box(g, solid, 0.5, 8.4, 0.5, sx + cxo, 1.35 + 4.2, czo, {});
      for (const by of [3.3, 6.6]) box(g, dark, 3.3, 0.26, 3.3, sx, by, 0, {});
      box(g, conc, 3.75, 0.42, 3.75, sx, 9.96, 0, { cast: true });
      box(g, solid, 4.25, 0.38, 4.25, sx, 10.36, 0, { cast: true });
      // Municipal plaque (both faces; 640x192 texture on 2.8 x 0.84 planes keeps 10:3 aspect)
      plane(g, plaqueMat, 2.8, 0.84, sx, 2.45, 1.56, {});
      plane(g, plaqueMat, 2.8, 0.84, sx, 2.45, -1.56, { ry: Math.PI });
      // Lantern on an outrigger bracket
      const ox = sx > 0 ? 1 : -1;
      box(g, dark, 1.5, 0.16, 0.16, sx + ox * 2.25, 10.7, 0, {});
      box(g, dark, 0.14, 0.9, 0.14, sx + ox * 2.9, 10.3, 0, {});
      cyl(g, dark, 0.42, 0.3, 0.25, sx + ox * 2.9, 9.78, 0, 10);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), M("lampWarm")); bulb.position.set(sx + ox * 2.9, 9.5, 0); g.add(bulb);
    }

    // Illuminated clock in a stone medallion under the apex
    const clockY = apexY - 3.55;
    for (const hx of [-1.15, 1.15]) box(g, dark, 0.24, 1.25, 0.3, hx, clockY + 2.92, 0, {});
    cyl(g, solid, 2.68, 2.68, 3.0, 0, clockY, 0, 36, { rx: Math.PI / 2, cast: true });
    const clockFace = std("clockFace", { map: kit.clockTex(), roughness: 0.45, metalness: 0.1, emissive: 0xffffff, emissiveMap: kit.clockTex(), emissiveIntensity: 0.28 });
    const goldMat = M("gold");
    for (const s of [1, -1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.15, 10, 40), goldMat); ring.position.set(0, clockY, s * 1.52); g.add(ring);
      const glow = new THREE.Mesh(new THREE.TorusGeometry(2.28, 0.06, 8, 40), M("clockGlow")); glow.position.set(0, clockY, s * 1.57); g.add(glow);
      const face = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), clockFace); face.position.set(0, clockY, s * 1.55); if (s < 0) face.rotation.y = Math.PI; g.add(face);
    }
    const clockPivots = [];
    for (const s of [1, -1]) {
      const piv = new THREE.Group(); piv.position.set(0, clockY, s * 1.66); if (s < 0) piv.rotation.y = Math.PI; g.add(piv);
      const hourP = new THREE.Group(), minP = new THREE.Group(); piv.add(hourP); piv.add(minP);
      box(hourP, M("darkMetal"), 0.24, 1.12, 0.07, 0, 0.46, 0, {});
      box(minP, M("darkMetal"), 0.16, 1.72, 0.07, 0, 0.72, 0, {});
      cyl(piv, goldMat, 0.2, 0.2, 0.12, 0, 0, 0.02, 12, { rx: Math.PI / 2 });
      clockPivots.push({ hourP, minP });
    }

    // Welcome board hung below the clock
    const boardY = clockY - 5.15;
    const boardMat = std("archWelcomeBoard", { map: kit.archBoard(), roughness: 0.42, metalness: 0.2, emissive: 0xffffff, emissiveMap: kit.archBoard(), emissiveIntensity: 0.22 });
    box(g, dark, 17.7, 3.6, 0.5, 0, boardY, 0, { cast: true });
    box(g, goldMat, 17.8, 0.14, 0.6, 0, boardY + 1.82, 0, {});
    box(g, goldMat, 17.8, 0.14, 0.6, 0, boardY - 1.82, 0, {});
    plane(g, boardMat, 17.2, 3.1, 0, boardY, 0.27, {});
    plane(g, boardMat, 17.2, 3.1, 0, boardY, -0.27, { ry: Math.PI });
    for (const rx of [-8.3, -4.4, 4.4, 8.3]) {
      const topY = curveY(rx) - 0.6, h = topY - (boardY + 1.8);
      box(g, dark, 0.14, h, 0.16, rx, boardY + 1.8 + h / 2, 0, {});
    }
    // Floodlight fixtures on the band
    for (const fx of [-6.2, -3, 3, 6.2]) {
      box(g, M("darkMetal"), 0.55, 0.26, 0.5, fx, curveY(fx) - 1.1, 1.3, { rx: 0.6 });
      box(g, M("lampWarm"), 0.42, 0.06, 0.36, fx, curveY(fx) - 1.26, 1.42, { rx: 0.6 });
    }

    // Finial + tricolour pennant on the apex
    cyl(g, goldMat, 0.5, 0.72, 0.55, 0, apexY + 1.28, 0, 12);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), goldMat); orb.position.set(0, apexY + 1.85, 0); orb.castShadow = true; g.add(orb);
    cyl(g, goldMat, 0.02, 0.26, 1.0, 0, apexY + 2.5, 0, 10);
    cyl(g, dark, 0.055, 0.07, 4.2, 0, apexY + 4.7, 0, 8);
    box(g, M("saffron"), 1.7, 0.34, 0.05, 0.9, apexY + 6.35, 0, {});
    box(g, M("flagWhite"), 1.7, 0.34, 0.05, 0.9, apexY + 6.0, 0, {});
    box(g, M("flagGreen"), 1.7, 0.34, 0.05, 0.9, apexY + 5.65, 0, {});

    return { group: g, clockPivots, clockY, apexY, topY: GY + apexY + 6.8 };
  }

  // 6b. Oriented slab / ramp strip helpers for the flyover.
  function orientedSlab(kit, parent, material, x1, z1, y1, x2, z2, y2, width, thick, lift, offsetX, cast) {
    const { THREE } = kit;
    const dx = x2 - x1, dz = z2 - z1, drop = y1 - y2, hrun = Math.hypot(dx, dz), L = Math.hypot(hrun, drop);
    if (hrun < 0.001) return null;
    const phi = Math.atan2(drop, hrun), cosP = Math.cos(phi), sinP = Math.sin(phi);
    const g = new THREE.Group(); g.position.set(x1, y1, z1); g.rotation.y = Math.atan2(dx, dz); parent.add(g);
    const m = new THREE.Mesh(new THREE.BoxGeometry(width, thick, L + 0.06), material);
    const off = lift - thick / 2;
    m.position.set(offsetX || 0, -drop / 2 + cosP * off, hrun / 2 + sinP * off);
    m.rotation.x = phi; m.castShadow = !!cast; m.receiveShadow = true; g.add(m);
    return g;
  }

  function buildFlyover(kit, parent) {
    const { THREE, M, box, cyl, plane, std, GY, texRep } = kit;
    const f = ZONE.flyover, g = new THREE.Group(); g.name = "CHAWLA_FLYOVER"; parent.add(g);
    const concMat = std("flyConcrete", { color: 0xffffff, map: kit.texRep(kit.concrete(), 4, 1), roughness: 0.88, metalness: 0.03 });
    const paraMat = std("flyParapet", { color: 0xcfd5dc, map: kit.texRep(kit.concrete(), 3, 1), roughness: 0.85 });
    const deckMat = M("asphaltDeck"), white = M("white"), yellow = M("yellow"), hazard = std("hazardMat", { map: kit.hazard(), roughness: 0.6 });
    const yD = f.deckTopY, halfW = f.deckHalfW;

    // continuous asphalt texture on deck surfaces
    const deckSurfMat = std("flyDeckSurf", { color: 0x9aa0a8, map: kit.texRep(kit.asphalt(), 1, 3), roughness: 0.94 });

    function buildDeck(pts, name) {
      const dg = new THREE.Group(); dg.name = name; g.add(dg);
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
        orientedSlab(kit, dg, concMat, x1, z1, yD, x2, z2, yD, halfW * 2, f.deckThk, 0, 0, true);
        orientedSlab(kit, dg, deckSurfMat, x1, z1, yD, x2, z2, yD, halfW * 2 - 0.9, 0.1, 0.05, 0, false);
        orientedSlab(kit, dg, paraMat, x1, z1, yD, x2, z2, yD, 0.42, 1.35, 0.675, -(halfW - 0.21), false);
        orientedSlab(kit, dg, paraMat, x1, z1, yD, x2, z2, yD, 0.42, 1.35, 0.675, halfW - 0.21, false);
        // centre dashed lane line & solid edge lines
        const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
        for (let s = 1.2; s < len - 1; s += 5) {
          const t0 = s / len, t1 = Math.min(1, (s + 2.4) / len);
          orientedSlab(kit, dg, white, x1 + dx * t0, z1 + dz * t0, yD, x1 + dx * t1, z1 + dz * t1, yD, 0.18, 0.04, 0.115, 0, false);
        }
        for (const ex of [-1, 1]) {
          orientedSlab(kit, dg, ex < 0 ? white : yellow, x1, z1, yD, x2, z2, yD, 0.15, 0.04, 0.115, ex * (halfW - 0.55), 0, false);
        }
      }
      return dg;
    }
    const nbG = buildDeck(f.nbDeck, "NH141_Northbound"), sbG = buildDeck(f.sbDeck, "NH141_Southbound");

    // Approach ramps (descend from deck level to grade)
    function buildRamp(pts, name) {
      const rg = new THREE.Group(); rg.name = name; g.add(rg);
      const [x1, z1] = pts[0], [x2, z2] = pts[1];
      orientedSlab(kit, rg, concMat, x1, z1, yD, x2, z2, f.groundY, halfW * 2, 1.15, 0, 0, true);
      orientedSlab(kit, rg, deckSurfMat, x1, z1, yD, x2, z2, f.groundY, halfW * 2 - 0.9, 0.1, 0.05, 0, false);
      orientedSlab(kit, rg, paraMat, x1, z1, yD, x2, z2, f.groundY, 0.42, 1.3, 0.65, -(halfW - 0.21), false);
      orientedSlab(kit, rg, paraMat, x1, z1, yD, x2, z2, f.groundY, 0.42, 1.3, 0.65, halfW - 0.21, false);
      // centre dashes along the slope
      for (let s = 0.08; s < 0.92; s += 0.2) {
        const t0 = s, t1 = Math.min(0.98, s + 0.09);
        orientedSlab(kit, rg, white, x1 + (x2 - x1) * t0, z1 + (z2 - z1) * t0, yD + (f.groundY - yD) * t0, x1 + (x2 - x1) * t1, z1 + (z2 - z1) * t1, yD + (f.groundY - yD) * t1, 0.18, 0.04, 0.11, 0, false);
      }
      // hazard board at the ramp foot (north z = 1026.35, south z = 1170.35)
      const fx = x2, fz = z2 + 0.35;
      box(rg, hazard, halfW * 2, 1.25, 0.3, fx, f.groundY + 0.85, fz, { cast: true });
      box(rg, M("darkMetal"), halfW * 2 + 0.2, 0.12, 0.42, fx, f.groundY + 1.54, fz, {});
      return rg;
    }
    buildRamp(f.nbRampN, "Ramp_NB_North"); buildRamp(f.sbRampN, "Ramp_SB_North");
    buildRamp(f.nbRampS, "Ramp_NB_South"); buildRamp(f.sbRampS, "Ramp_SB_South");

    // Abutment wall under the south deck end (the north deck end flows straight onto the approach ramps)
    const underY = yD - f.deckThk * Math.cos(Math.atan2(yD - f.groundY, 25)); // slab underside at the deck end
    const abutH = underY - f.groundY;
    box(g, concMat, 25.5, abutH, 1.5, 2234.4, f.groundY + abutH / 2, 1148.3, { cast: true });

    // Central hammerhead pier on the roundabout island (beam spans the two decks; all four columns, including
    // their pedestals, stay inside the 15-unit island kerb so no pier stands in the carriageway).
    // Beam top sits just under the deck soffit (yD - deckThk = 11.7).
    const beamY = underY - 0.66, colH = beamY - 0.625 - 1.0;
    box(g, concMat, 25, 1.25, 3.3, 2235.3, beamY, f.pierZ, { cast: true });
    box(g, M("concreteDark"), 25.4, 0.3, 3.7, 2235.3, beamY + 0.5, f.pierZ, {});
    for (const cx of [2226.2, 2231.2, 2238.8, 2244.4]) {
      cyl(g, concMat, 0.9, 1.06, colH, cx, 1.0 + colH / 2, f.pierZ, 14, { cast: true });
      cyl(g, M("concreteDark"), 1.15, 1.25, 0.35, cx, 1.16, f.pierZ, 14);
    }
    // Ramp bents: one hammerhead bent per ramp at z = 1036 (north) and z = 1160 (south), sized from the
    // actual ramp profile so each cap beam sits just under the sloping slab soffit.
    function rampBent(xa, za, xb, zb, zAt) {
      const t = (zAt - za) / (zb - za), xc = xa + (xb - xa) * t, ySurf = yD + (f.groundY - yD) * t;
      const ySoffit = ySurf - 1.15 * Math.cos(Math.atan2(yD - f.groundY, Math.hypot(xb - xa, zb - za)));
      const capH = 0.6, capY = ySoffit - capH / 2 - 0.12, cH = capY - capH / 2 - f.groundY;
      box(g, concMat, 9.8, capH, 1.4, xc, capY, zAt, { cast: true });
      for (const ox of [-3.4, 3.4]) cyl(g, concMat, 0.5, 0.62, cH, xc + ox, f.groundY + cH / 2, zAt, 12, { cast: true });
    }
    rampBent(f.nbRampN[0][0], f.nbRampN[0][1], f.nbRampN[1][0], f.nbRampN[1][1], 1036);
    rampBent(f.sbRampN[0][0], f.sbRampN[0][1], f.sbRampN[1][0], f.sbRampN[1][1], 1036);
    rampBent(f.nbRampS[0][0], f.nbRampS[0][1], f.nbRampS[1][0], f.nbRampS[1][1], 1160);
    rampBent(f.sbRampS[0][0], f.sbRampS[0][1], f.sbRampS[1][0], f.sbRampS[1][1], 1160);

    // Street lights standing on the flyover parapets (positions computed from each deck's centreline at the
    // lamp's z, offset onto the outer parapet so no post floats beside or stands inside the carriageway).
    function deckXAt(pts, z) {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
        if (z >= Math.min(z1, z2) && z <= Math.max(z1, z2)) return x1 + (x2 - x1) * (z - z1) / (z2 - z1);
      }
      return pts[pts.length - 1][0];
    }
    const paraTop = yD + 1.35;
    for (const [pts, lz, side] of [[f.nbDeck, 1058, -1], [f.nbDeck, 1096, -1], [f.nbDeck, 1134, -1], [f.sbDeck, 1060, 1], [f.sbDeck, 1132, 1]]) {
      const lx = deckXAt(pts, lz) + side * (halfW - 0.21);
      cyl(g, M("steelDark"), 0.09, 0.12, 2.7, lx, paraTop + 1.35, lz, 8, { cast: true });
      box(g, M("steelDark"), 0.12, 0.12, 1.7, lx, paraTop + 2.7, lz + side * 0.8, {});
      box(g, M("lampWarm"), 0.34, 0.12, 0.7, lx, paraTop + 2.6, lz + side * 1.45, {});
    }
    // Green route boards on the parapets: "KANDLA PORT" (southbound) / "GANDHIDHAM" (northbound)
    const boardMatA = std("flyBoardA", { map: kit.signTex("કંડલા પોર્ટ ↑", "KANDLA PORT (DPA)  —  NH-141 SOUTH", "#14532d", "#f0fdf4"), roughness: 0.55 });
    const boardMatB = std("flyBoardB", { map: kit.signTex("ગાંધીધામ ↑", "GANDHIDHAM CITY  —  NH-141 NORTH", "#14532d", "#f0fdf4"), roughness: 0.55 });
    // southbound traffic travels toward +x? southbound deck (east deck) carries traffic toward south (+Z)
    const b1 = plane(g, boardMatA, 8.4, 1.7, 2241.3 + 4.4, yD + 2.15, 1112, { ry: Math.PI / 2, rz: 0 });
    b1.rotation.set(0, Math.PI / 2, 0);
    const b2 = plane(g, boardMatB, 8.4, 1.7, 2227.3 - 4.4, yD + 2.15, 1112, { ry: -Math.PI / 2 });
    b2.rotation.set(0, -Math.PI / 2, 0);
    box(g, M("steelDark"), 0.12, 2.4, 0.12, 2241.3 + 4.35, yD + 1.2, 1108.0, {}); box(g, M("steelDark"), 0.12, 2.4, 0.12, 2241.3 + 4.35, yD + 1.2, 1116.0, {});
    box(g, M("steelDark"), 0.12, 2.4, 0.12, 2227.3 - 4.35, yD + 1.2, 1108.0, {}); box(g, M("steelDark"), 0.12, 2.4, 0.12, 2227.3 - 4.35, yD + 1.2, 1116.0, {});

    return { group: g, nbG, sbG };
  }

  // 6c. Detailed commercial building with a parameterised facade.
  function buildBuilding(kit, b, index) {
    const { THREE, M, box, cyl, plane, std, GY, rnd, GU_FONT, EN_FONT } = kit;
    const g = new THREE.Group(); g.name = b.id;
    const seed = index * 17 + 3;
    const isLocal = !!b.local;
    const W = isLocal ? b.local.width : (b.x1 - b.x0);
    const D = isLocal ? b.local.depth : (b.z1 - b.z0);
    const H = b.height_m / GEO.metersPerUnit; // game units
    const Hs = H - 1.1; // roof slab height
    const GH = 4.6; // ground floor height
    const floors = b.floors;
    const uH = floors > 1 ? (Hs - GH) / (floors - 1) : 2;
    const wallMat = std("wall_" + b.id, { color: 0xffffff, map: kit.plaster(b.wall, seed), roughness: 0.87 });
    const trimMat = std("trim_" + b.id, { color: b.trim, roughness: 0.72, metalness: 0.08 });
    const conc = M("concrete"), concDark = M("concreteDark"), dark = M("steelDark");

    // Body, plinth and roof slab
    box(g, wallMat, W, Hs, D, 0, Hs / 2, 0, { cast: true });
    box(g, concDark, W + 0.16, 0.55, D + 0.16, 0, 0.275, 0, {});
    box(g, conc, W + 0.3, 0.3, D + 0.3, 0, 4.35, 0, {});
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.5, D - 0.5), M("roofDark")); roof.rotation.x = -Math.PI / 2; roof.position.y = Hs + 0.015; g.add(roof);

    // Parapet
    const paraMat = std("para_" + b.id, { color: 0xffffff, map: kit.plaster(kit.shade(b.wall, 0.94), seed + 5), roughness: 0.9 });
    box(g, paraMat, W + 0.2, 1.1, 0.45, 0, Hs + 0.55, D / 2 - 0.225, { cast: true });
    box(g, paraMat, W + 0.2, 1.1, 0.45, 0, Hs + 0.55, -D / 2 + 0.225, {});
    box(g, paraMat, 0.45, 1.1, D, W / 2 - 0.225, Hs + 0.55, 0, {});
    box(g, paraMat, 0.45, 1.1, D, -W / 2 + 0.225, Hs + 0.55, 0, {});
    box(g, conc, W + 0.42, 0.14, 0.6, 0, H + 0.07, D / 2 - 0.225, {});
    box(g, conc, W + 0.42, 0.14, 0.6, 0, H + 0.07, -D / 2 + 0.225, {});

    // Facade sub-group (its local +Z points to the street)
    const fg = new THREE.Group();
    let fw;
    if (isLocal) { fw = D; fg.position.set(W / 2, 0, 0); fg.rotation.y = Math.PI / 2; g.rotation.y = Math.PI / 2; }
    else if (b.z1 <= 1070) { fw = W; fg.position.set(0, 0, D / 2); }
    else { fw = W; fg.position.set(0, 0, -D / 2); fg.rotation.y = Math.PI; }
    g.add(fg);
    const bays = b.bays, n = bays.length, bayW = fw / n;

    // Cornice band above the shops & corner pilasters
    box(fg, conc, fw + 0.25, 0.32, 0.62, 0, GH + 0.02, 0.31, { cast: true });
    for (let i = 0; i <= n; i++) box(fg, trimMat, 0.5, GH, 0.34, -fw / 2 + i * bayW, GH / 2, 0.17, {});

    // Ground-floor shops
    const signMats = {};
    bays.forEach((bay, i) => {
      const cx = -fw / 2 + (i + 0.5) * bayW;
      const innerW = bayW - 0.62;
      const kind = bay.shop || "open";
      const st = kit.shopTex(kind, (seed + i * 7) % 97, bay.bg);
      const shopMat = std("shop_" + b.id + "_" + i, { map: st, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: kind === "open" ? 0.42 : 0.05, roughness: 0.72 });
      plane(fg, shopMat, innerW, 3.2, cx, 0.28 + 1.6, 0.06, {});
      box(fg, concDark, innerW + 0.2, 0.28, 0.95, cx, 0.14, 0.47, {});
      // signboard
      const sMat = std("sign_" + b.id + "_" + i, { map: kit.signTex(bay.gu, bay.en, bay.bg, bay.fg), emissive: 0xffffff, emissiveMap: kit.signTex(bay.gu, bay.en, bay.bg, bay.fg), emissiveIntensity: 0.16, roughness: 0.5, metalness: 0.1 });
      box(fg, dark, bayW * 0.9 + 0.14, 1.36, 0.2, cx, 4.32, 0.2, {});
      plane(fg, sMat, bayW * 0.9, 1.2, cx, 4.32, 0.305, {});
      // awning on wider bays
      if (bayW >= 7.2) {
        const awnMat = [M("awningRed"), M("awningBlue"), M("awningGreen"), M("awningYellow")][(i + seed) % 4];
        const awn = box(fg, awnMat, innerW * 0.86, 0.09, 1.65, cx, 3.58, 0.86, { rx: 0.42, cast: true });
        box(fg, dark, 0.06, 0.06, 1.5, cx - innerW * 0.38, 3.42, 0.8, { rx: 0.42 });
        box(fg, dark, 0.06, 0.06, 1.5, cx + innerW * 0.38, 3.42, 0.8, { rx: 0.42 });
      }
      // perpendicular vertical sign
      if (b.vSign && b.vSign.bay === i) {
        const vs = b.vSign, vx = cx + bayW * 0.36;
        const vtexA = kit.tex("vsign+_" + vs.gu, 128, 448, (c, w, h) => drawVSign(c, w, h, vs, 1), {});
        const vtexB = kit.tex("vsign-_" + vs.gu, 128, 448, (c, w, h) => drawVSign(c, w, h, vs, -1), {});
        box(fg, dark, 0.16, 4.6, 1.62, vx, 7.5, 0.95, { cast: true });
        const mA = std("vsignA_" + b.id, { map: vtexA, roughness: 0.5, emissive: 0xffffff, emissiveMap: vtexA, emissiveIntensity: 0.14 });
        const mB = std("vsignB_" + b.id, { map: vtexB, roughness: 0.5, emissive: 0xffffff, emissiveMap: vtexB, emissiveIntensity: 0.14 });
        plane(fg, mA, 1.5, 4.45, vx + 0.09, 7.5, 0.95, { ry: Math.PI / 2 });
        plane(fg, mB, 1.5, 4.45, vx - 0.09, 7.5, 0.95, { ry: -Math.PI / 2 });
      }
    });

    // Upper-floor windows
    const winMats = {};
    function winMat(variant) {
      if (!winMats[variant]) {
        const t = kit.windowTex(variant, 1);
        winMats[variant] = std("win_" + variant, { map: t, roughness: variant === "lit" ? 0.6 : 0.35, metalness: variant === "lit" ? 0.0 : 0.3, emissive: variant === "lit" ? 0xffffff : 0x000000, emissiveMap: variant === "lit" ? t : null, emissiveIntensity: variant === "lit" ? 0.55 : 0 });
      }
      return winMats[variant];
    }
    const balcFloors = {};
    (b.balconies || []).forEach(bc => { balcFloors[bc.floor] = bc; });
    for (let f = 2; f <= floors; f++) {
      const y0 = GH + (f - 2) * uH;
      bays.forEach((bay, i) => {
        const cx = -fw / 2 + (i + 0.5) * bayW;
        const nWin = bayW >= 13 ? 3 : (bayW >= 6.2 ? 2 : 1);
        const ww = Math.min(2.7, bayW * (nWin === 1 ? 0.42 : 0.3));
        const wh = Math.min(2.65, uH * 0.56);
        const wy = y0 + Math.max(1.9, uH * 0.55);
        const isBalc = balcFloors[f] && i >= balcFloors[f].from && i < balcFloors[f].to;
        for (let k = 0; k < nWin; k++) {
          const off = nWin === 1 ? 0 : (nWin === 2 ? (k - 0.5) * bayW * 0.42 : (k - 1) * bayW * 0.29);
          const wx = cx + off;
          if (isBalc && k === Math.floor(nWin / 2)) continue; // balcony door replaces the centre window
          if (isBalc) continue; // keep balcony bays clean: door only
          const h = rnd(seed * 3.1 + f * 7.7 + k * 13.3 + i * 5.9);
          const variant = h < 0.16 ? "lit" : h < 0.50 ? "dark" : h < 0.71 ? "grille" : h < 0.88 ? "curtain" : "shutterWin";
          plane(fg, winMat(variant), ww, wh, wx, wy, 0.05, {});
          box(fg, conc, ww + 0.45, 0.13, 0.34, wx, wy - wh / 2 - 0.065, 0.11, {});
          if (h > 0.3) box(fg, concDark, ww + 0.75, 0.11, 0.6, wx, wy + wh / 2 + 0.36, 0.3, { rx: 0.14 });
          if (rnd(seed + f * 5.3 + k * 2.7 + i) < 0.2) {
            box(fg, conc, 1.0, 0.52, 0.5, wx + (k === nWin - 1 ? -0.1 : 0.1), wy - wh / 2 - 0.5, 0.3, {});
            box(fg, dark, 0.7, 0.3, 0.04, wx + (k === nWin - 1 ? -0.1 : 0.1), wy - wh / 2 - 0.5, 0.56, {});
          }
        }
        if (isBalc) {
          const doorX = cx, dw = 1.5, dh = Math.min(2.35, uH * 0.6);
          plane(fg, winMat("dark"), dw, dh, doorX, y0 + dh / 2 + 0.3, 0.05, {});
          box(fg, conc, dw + 0.4, 0.13, 0.34, doorX, y0 + 0.25, 0.11, {});
        }
      });
      // Balcony slab + parapet for this floor
      const bc = balcFloors[f];
      if (bc) {
        const xa = -fw / 2 + bc.from * bayW + 0.22, xb = -fw / 2 + bc.to * bayW - 0.22;
        const bcx = (xa + xb) / 2, bw = xb - xa, yb = y0 + 0.28;
        box(fg, conc, bw, 0.24, 1.2, bcx, yb, 0.6, { cast: true });
        box(fg, paraMat, bw, 0.95, 0.15, bcx, yb + 0.6, 1.16, {});
        box(fg, M("concreteDark"), bw + 0.08, 0.1, 0.26, bcx, yb + 1.12, 1.16, {});
        box(fg, conc, 0.15, 0.95, 1.16, xa + 0.075, yb + 0.6, 0.58, {});
        box(fg, conc, 0.15, 0.95, 1.16, xb - 0.075, yb + 0.6, 0.58, {});
        // protruding chajja above the balcony on the next level
        if (yb + uH < Hs) box(fg, concDark, bw + 0.3, 0.13, 1.35, bcx, yb + uH - 0.15, 0.67, { rx: 0.1 });
      }
    }

    // Rooftop clutter (LOD detail)
    const detail = new THREE.Group(); detail.name = "detail"; g.add(detail);
    const rx0 = W * 0.24, rz0 = -D * 0.2;
    cyl(detail, M("tankBlack"), 0.95, 0.95, 1.85, rx0, Hs + 2.0, rz0, 14, { cast: true });
    cyl(detail, M("steelDark"), 0.2, 0.2, 0.22, rx0, Hs + 3.02, rz0, 10);
    for (const lx of [-0.6, 0.6]) for (const lz of [-0.6, 0.6]) box(detail, dark, 0.12, 1.1, 0.12, rx0 + lx, Hs + 0.55, rz0 + lz, {});
    box(detail, wallMat, 3.1, 2.7, 3.3, -W * 0.2, Hs + 1.35, -D * 0.16, { cast: true });
    box(detail, conc, 3.4, 0.18, 3.6, -W * 0.2, Hs + 2.78, -D * 0.16, {});
    plane(detail, std("door_" + b.id, { color: 0x334155, roughness: 0.6, metalness: 0.4 }), 0.95, 1.95, -W * 0.2, Hs + 1.0, -D * 0.16 + 1.66, {});
    cyl(detail, dark, 0.045, 0.045, 3.6, -W * 0.04, Hs + 1.8, D * 0.12, 6);
    box(detail, dark, 1.2, 0.05, 0.05, -W * 0.04, Hs + 3.2, D * 0.12, {}); box(detail, dark, 0.9, 0.05, 0.05, -W * 0.04, Hs + 2.85, D * 0.12, {});
    cyl(detail, std("drumBlue", { color: 0x1d4ed8, roughness: 0.6 }), 0.4, 0.4, 0.62, W * 0.05, Hs + 0.31, D * 0.22, 10);
    cyl(detail, std("drumRed", { color: 0xb91c1c, roughness: 0.6 }), 0.4, 0.4, 0.62, W * 0.05 + 0.95, Hs + 0.31, D * 0.24, 10);
    if (b.id === "CHAWLA_B004" || b.id === "CHAWLA_B007" || b.id === "CHAWLA_B005") {
      const wm = std("roofHoard", { map: kit.signTex("સ્વાગતમ્", "WELCOME TO CHAWLA CHOWK", "#0f2a5f", "#fde68a"), roughness: 0.55, emissive: 0xffffff, emissiveMap: kit.signTex("સ્વાગતમ્", "WELCOME TO CHAWLA CHOWK", "#0f2a5f", "#fde68a"), emissiveIntensity: 0.2 });
      const fz = (b.z1 <= 1070) ? D * 0.3 : -D * 0.3;
      for (const px of [-3.2, 3.2]) box(detail, dark, 0.16, 2.8, 0.16, px, Hs + 1.4, fz, {});
      box(detail, dark, 8.6, 2.3, 0.22, 0, Hs + 3.0, fz, { cast: true });
      const pl = plane(detail, wm, 8.4, 2.1, 0, Hs + 3.0, fz + (fz > 0 ? 0.13 : -0.13), {}); if (fz < 0) pl.rotation.y = Math.PI;
    }
    box(detail, concDark, 1.6, 0.9, 1.2, W * 0.3, Hs + 0.45, D * 0.22, {});
    return { group: g, detail, facade: fg, width: W, depth: D, height: H };
  }

  function drawVSign(g, w, h, vs, dir) {
    g.fillStyle = vs.bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = vs.fg; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.save(); g.translate(w / 2, h / 2); g.rotate(dir * Math.PI / 2); g.fillStyle = vs.fg; g.textAlign = "center"; g.textBaseline = "middle";
    let size = 44; const gu = vs.gu, en = vs.en;
    do { g.font = "bold " + size + "px " + '"Nirmala UI","Shruti","Noto Sans Gujarati",sans-serif'; if (g.measureText(gu).width <= 420) break; size -= 2; } while (size > 14);
    g.fillText(gu, 0, -22, 420);
    size = 26; do { g.font = "bold " + size + "px Arial,sans-serif"; if (g.measureText(en).width <= 400) break; size -= 2; } while (size > 10);
    g.fillText(en, 0, 40, 400);
    g.restore();
  }
  // ---- 7. Ground works: carriageways, roundabout, footpaths, markings --------
  function buildGroundworks(kit, parent) {
    const { THREE, M, box, cyl, std, basic, GY } = kit;
    const R = ZONE.road, cx = R.cx, cz = R.cz;
    const g = new THREE.Group(); g.name = "CHAWLA_ROADWORKS"; parent.add(g);
    const marksG = new THREE.Group(); marksG.name = "markings"; g.add(marksG);
    const yRoad = GY + 0.018, yRing = GY + 0.03, yWear = GY + 0.036, yMark = GY + 0.05, yPave = GY + 0.06;
    const asphaltCache = {}, paveCache = {};
    function asphaltMat(rx, ry) { const k = rx + "_" + ry; if (!asphaltCache[k]) asphaltCache[k] = std("czAsph_" + k, { color: 0xa9afb8, map: kit.texRep(kit.asphalt(), rx, ry), roughness: 0.94, metalness: 0.02 }); return asphaltCache[k]; }
    function paveMat(base, rx, ry) { const k = base + "_" + rx + "_" + ry; if (!paveCache[k]) paveCache[k] = std("czPave_" + k, { color: 0xffffff, map: kit.texRep(base === "red" ? kit.paverRedGrey() : kit.paverFoot(), rx, ry), roughness: 0.93 }); return paveCache[k]; }
    function asph(x0, z0, x1, z1, y) {
      const w = x1 - x0, d = z1 - z0;
      return kit.groundQuad(g, asphaltMat(Math.max(1, Math.round(w / 26)), Math.max(1, Math.round(d / 24))), w, d, (x0 + x1) / 2, y === undefined ? yRoad : y, (z0 + z1) / 2);
    }
    function pave(x0, z0, x1, z1, y, base) {
      const w = x1 - x0, d = z1 - z0;
      return kit.groundQuad(g, paveMat(base || "foot", Math.max(1, Math.round(w / 9)), Math.max(1, Math.round(d / 9))), w, d, (x0 + x1) / 2, y === undefined ? yPave : y, (z0 + z1) / 2);
    }
    function kerbX(x0, x1, z) { box(g, M("kerb"), x1 - x0, 0.16, 0.45, (x0 + x1) / 2, GY + 0.09, z, {}); }
    function kerbZ(z0, z1, x) { box(g, M("kerb"), 0.45, 0.16, z1 - z0, x, GY + 0.09, (z0 + z1) / 2, {}); }

    // --- Carriageways -----------------------------------------------------------
    asph(2106, 1072, 2312, 1120);          // Tagore Road corridor (approach + service lanes)
    asph(2224, 1014, 2240, 1072);          // NH-141 north approach (at grade, under flyover)
    asph(2224, 1120, 2240, 1174);          // NH-141 south approach
    asph(2124, 1008, 2134, 1065);          // OSM residential side street (N-S)
    asph(2112, 1024, 2124, 1032);          // OSM branch heading west
    kerbZ(1010, 1065, 2123.78); kerbZ(1010, 1065, 2134.22);
    kerbX(2112, 2124, 1023.78); kerbX(2112, 2124, 1032.22);

    // --- Footpaths & forecourt plaza ---------------------------------------------
    pave(2110, 1065, 2124, 1072); pave(2134, 1065, 2213, 1072); pave(2251, 1065, 2308, 1072);
    pave(2110, 1120, 2213, 1127); pave(2251, 1120, 2308, 1127);
    pave(2240, 1027, 2308, 1065);          // Oslo Cinema forecourt (NE corner), flush with the NH-141 north-arm kerb
    pave(2218, 1034, 2224, 1065);          // narrow footway between B004's east wall and the NH-141 north arm
    // Corner footways where the roundabout meets the four arm kerbs (straight 90-degree corners). Nothing paved
    // crosses a carriageway: the ring road (r <= 27.8) simply merges into the arms at these corners.
    pave(2213, 1065, 2224, 1072); pave(2240, 1065, 2251, 1072);
    pave(2213, 1120, 2224, 1127); pave(2240, 1120, 2251, 1127);
    kerbX(2110, 2124, 1072.22); kerbX(2134, 2213, 1072.22); kerbX(2251, 2308, 1072.22);
    kerbX(2213, 2224, 1072.22); kerbX(2240, 2251, 1072.22);
    kerbX(2110, 2213, 1119.78); kerbX(2251, 2308, 1119.78);
    kerbX(2213, 2224, 1119.78); kerbX(2240, 2251, 1119.78);
    kerbZ(1065, 1072, 2224.22); kerbZ(1065, 1072, 2239.78);   // NH-141 north arm kerbs at the corner footways
    kerbZ(1120, 1127, 2224.22); kerbZ(1120, 1127, 2239.78);   // NH-141 south arm kerbs at the corner footways

    // --- Roundabout carriageway ring (OSM way 727462692, radius 16.3 m centreline) ----
    // No raised kerb ring or paved annulus is laid around the full circle: both would cut across the four
    // carriageway arms (the west/east arms sit inside r = 31 at their mouths). The ring road is plain asphalt
    // meeting the arm carriageways; the corner footways above define the outer edge.
    const ring = new THREE.Mesh(new THREE.RingGeometry(R.rKerb, R.rOut + 0.6, 80, 1), asphaltMat(7, 7));
    ring.rotation.x = -Math.PI / 2; ring.position.set(cx, yRing, cz); ring.receiveShadow = true; g.add(ring);
    const wear = new THREE.Mesh(new THREE.RingGeometry(18.6, 24.8, 64, 1), basic("czTyreWear", { color: 0x0b0d11, transparent: true, opacity: 0.16, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    wear.rotation.x = -Math.PI / 2; wear.position.set(cx, yWear, cz); wear.renderOrder = 1; g.add(wear);

    // --- Roundabout island ---------------------------------------------------------
    cyl(g, M("kerb"), 16.3, 16.5, 0.3, cx, GY + 0.15, cz, 56);
    const islandMat = std("czIslandTop", { color: 0xffffff, map: kit.texRep(kit.paverRedGrey(), 4, 4), roughness: 0.9 });
    cyl(g, islandMat, 15.0, 15.08, 0.4, cx, GY + 0.22, cz, 56);
    const topY = GY + 0.42;
    cyl(g, M("soil"), 10.5, 10.7, 0.3, cx, topY + 0.15, cz, 44);
    const gardenT = kit.tex("czGarden", 256, 256, (c, w, h) => {
      c.fillStyle = "#3f6b34"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1500; i++) { c.fillStyle = i % 2 ? "rgba(28,64,28,0.42)" : "rgba(122,160,80,0.32)"; c.fillRect(kit.rnd(i * 1.7) * w, kit.rnd(i * 2.9) * h, 2 + kit.rnd(i * 3.3) * 3, 2 + kit.rnd(i * 4.1) * 3); }
      for (let ringN = 0; ringN < 3; ringN++) { const rad = 42 + ringN * 30, n = 26 + ringN * 14; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + ringN * 0.3; c.fillStyle = ["#f59e0b", "#facc15", "#ea580c", "#fde047"][k % 4]; c.beginPath(); c.arc(128 + Math.cos(a) * rad, 128 + Math.sin(a) * rad, 2.6 + ringN * 0.5, 0, 7); c.fill(); } }
    });
    const garden = new THREE.Mesh(new THREE.CircleGeometry(10.3, 44), std("czGardenMat", { map: gardenT, roughness: 0.95 }));
    garden.rotation.x = -Math.PI / 2; garden.position.set(cx, topY + 0.305, cz); garden.receiveShadow = true; g.add(garden);
    return { group: g, marksG, yRoad, yRing, yWear, yMark, yPave, islandTopY: topY, asphaltMat, paveMat, asph, pave, kerbX, kerbZ };
  }
  // ---- 8. Island dressing: shrubs, name stone, ornamental lamps ----------------
  function buildIslandDressing(kit, parent, gw) {
    const { THREE, M, box, cyl, plane, std, GY, rnd } = kit;
    const R = ZONE.road, cx = R.cx, cz = R.cz, topY = gw.islandTopY, gardenY = topY + 0.31;
    const g = new THREE.Group(); g.name = "CHAWLA_ISLAND_DRESSING"; parent.add(g);
    const shrubGeo = new THREE.SphereGeometry(1, 9, 7);
    const leafMats = [M("leaf"), M("leafLight"), M("leafDark")];
    const shrubPts = [[-8.4, 8.2], [-4.2, 10.8], [3.4, 11.2], [8.6, 8.4], [11.2, 3.2], [-11.0, 3.6], [-10.8, -3.8], [10.8, -4.2], [6.0, -9.6], [-5.2, -10.2], [0.4, -11.4], [12.6, -1.2], [-12.8, -0.6]];
    shrubPts.forEach((p, i) => {
      const sx = 0.85 + rnd(i * 3.1 + 2) * 0.55, sy = 0.62 + rnd(i * 5.3 + 1) * 0.35;
      const m = new THREE.Mesh(shrubGeo, leafMats[i % 3]);
      m.position.set(cx + p[0], gardenY + sy * 0.62, cz + p[1]); m.scale.set(sx * 1.25, sy, sx * 1.25); m.castShadow = i % 3 === 0; g.add(m);
      if (i % 2 === 0) for (let k = 0; k < 3; k++) {
        const f = new THREE.Mesh(shrubGeo, k % 2 ? M("flowerOrange") : M("flowerYellow"));
        f.scale.setScalar(0.16 + rnd(i * 7 + k) * 0.08);
        f.position.set(cx + p[0] + (rnd(i + k * 3.3) - 0.5) * sx * 1.9, gardenY + sy * 0.95 + rnd(i + k) * 0.25, cz + p[1] + (rnd(i * 2 + k * 5.1) - 0.5) * sx * 1.9); g.add(f);
      }
    });
    // Engraved sandstone name stone (both faces), visible from the arch approach
    const engrT = kit.tex("czEngraved", 640, 320, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#d3bf95"); gr.addColorStop(0.5, "#c2aa7d"); gr.addColorStop(1, "#a88f66");
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? "rgba(90,70,40,0.08)" : "rgba(255,246,220,0.08)"; c.fillRect(rnd(i * 1.7) * w, rnd(i * 2.9) * h, 3 + rnd(i) * 8, 2 + rnd(i * 3) * 5); }
      c.strokeStyle = "#6b5636"; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, h - 24); c.lineWidth = 2; c.strokeRect(26, 26, w - 52, h - 52);
      c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#3a2c17";
      kit.fitText(c, "ચાવલા ચોક", 540, 104, "bold", kit.GU_FONT); c.fillText("ચાવલા ચોક", w / 2, 112, 540);
      kit.fitText(c, "CHAWLA CHOWK", 520, 56, "bold", kit.EN_FONT); c.fillText("CHAWLA CHOWK", w / 2, 206, 520);
      c.fillStyle = "#5a4526"; kit.fitText(c, "ગાંધીધામ નગરપાલિકા  •  GANDHIDHAM MUNICIPALITY", 560, 24, "600", kit.GU_FONT); c.fillText("ગાંધીધામ નગરપાલિકા  •  GANDHIDHAM MUNICIPALITY", w / 2, 272, 560);
    });
    const engrMat = std("czEngravedMat", { map: engrT, roughness: 0.78, metalness: 0.02 });
    const stoneMat = std("czSandstone", { color: 0xc9b287, roughness: 0.82 });
    const sx0 = cx - 9.4, sz0 = cz - 8.8;
    box(g, M("stoneSolid"), 4.9, 0.5, 1.7, sx0, topY + 0.25, sz0, {});
    box(g, M("stoneSolid"), 4.3, 0.22, 1.1, sx0, topY + 0.61, sz0, {});
    box(g, stoneMat, 0.6, 2.5, 4.7, sx0, topY + 0.72 + 1.25, sz0, { cast: true });
    box(g, stoneMat, 0.78, 0.22, 4.95, sx0, topY + 0.72 + 2.56, sz0, {});
    plane(g, engrMat, 4.3, 2.15, sx0 - 0.31, topY + 0.72 + 1.25, sz0, { ry: -Math.PI / 2 });
    plane(g, engrMat, 4.3, 2.15, sx0 + 0.31, topY + 0.72 + 1.25, sz0, { ry: Math.PI / 2 });
    // Ornamental lamp posts (4)
    for (const [ox, oz] of [[8.91, -8.91], [-8.91, -8.91], [-8.91, 8.91], [8.91, 8.91]]) {
      const lx = cx + ox, lz = cz + oz;
      cyl(g, M("darkMetal"), 0.36, 0.46, 0.42, lx, topY + 0.21, lz, 12);
      cyl(g, M("darkMetal"), 0.08, 0.13, 2.7, lx, topY + 0.42 + 1.35, lz, 10);
      cyl(g, M("darkMetal"), 0.26, 0.16, 0.2, lx, topY + 3.18, lz, 12);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), M("lampWarm")); globe.position.set(lx, topY + 3.52, lz); g.add(globe);
      cyl(g, M("darkMetal"), 0.06, 0.2, 0.22, lx, topY + 3.92, lz, 10);
    }
    return g;
  }

  // ---- 9. Raised central dividers (red/grey paving, planters, bollards) ---------
  function buildDividers(kit, parent, gw) {
    const { THREE, M, box, cyl, std, GY, rnd } = kit;
    const g = new THREE.Group(); g.name = "CHAWLA_DIVIDERS"; parent.add(g);
    const topY = GY + 0.562, H = 0.55;
    function median(x0, x1, z0, z1, paverRx) {
      const len = x1 - x0, w = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      box(g, M("concreteDark"), len, H, w, mx, GY + H / 2, mz, {});
      cyl(g, M("concreteDark"), w / 2, w / 2, H, x0, GY + H / 2, mz, 22);
      cyl(g, M("concreteDark"), w / 2, w / 2, H, x1, GY + H / 2, mz, 22);
      const topMat = std("czMedianTop_" + paverRx, { color: 0xffffff, map: kit.texRep(kit.paverRedGrey(), paverRx, 1), roughness: 0.88 });
      kit.groundQuad(g, topMat, len, w - 0.56, mx, topY + 0.012, mz);
      const capMat = std("czMedianCap", { color: 0x9aa0a6, roughness: 0.85 });
      for (const nx of [x0, x1]) { const c = new THREE.Mesh(new THREE.CircleGeometry(w / 2 - 0.28, 22), capMat); c.rotation.x = -Math.PI / 2; c.position.set(nx, topY + 0.014, mz); g.add(c); }
      // yellow painted kerb edges
      const edge = std("czMedianEdge", { color: 0xe6b422, roughness: 0.75 });
      box(g, edge, len, 0.2, 0.24, mx, GY + H + 0.05, z0 + 0.16, {});
      box(g, edge, len, 0.2, 0.24, mx, GY + H + 0.05, z1 - 0.16, {});
    }
    median(2112, 2196, 1094.2, 1097.8, 14);
    median(2263, 2281, 1094.2, 1097.8, 3);
    // Planters with low shrubs & marigold dots
    const shrubGeo = new THREE.SphereGeometry(1, 8, 6), leafMats = [M("leaf"), M("leafLight"), M("leafDark")];
    function planter(px, len, seed) {
      const mz = 1096;
      box(g, M("concrete"), len, 0.44, 2.3, px, topY + 0.22, mz, { cast: true });
      box(g, M("soil"), len - 0.5, 0.1, 1.9, px, topY + 0.45, mz, {});
      const n = Math.round(len / 1.9);
      for (let k = 0; k < n; k++) {
        const ox = (k - (n - 1) / 2) * (len - 1.2) / Math.max(1, n - 1), s = 0.55 + rnd(seed + k * 3.1) * 0.3;
        const m = new THREE.Mesh(shrubGeo, leafMats[(seed + k) % 3]); m.position.set(px + ox, topY + 0.48 + s * 0.55, mz + (rnd(seed + k * 7.7) - 0.5) * 0.7);
        m.scale.set(s * 1.35, s, s * 1.2); g.add(m);
        for (let f = 0; f < 3; f++) { const fl = new THREE.Mesh(shrubGeo, (f + k) % 2 ? M("flowerOrange") : M("flowerYellow")); fl.scale.setScalar(0.12 + rnd(seed + k * 5 + f) * 0.06); fl.position.set(px + ox + (rnd(seed + k + f * 2.2) - 0.5) * 1.5, topY + 0.92 + rnd(seed + f + k) * 0.12, mz + (rnd(seed + k * 2 + f * 4.4) - 0.5) * 1.5); g.add(fl); }
      }
    }
    [2120, 2134, 2148, 2162, 2176, 2189].forEach((px, i) => planter(px, 5.4, i * 11 + 3));
    planter(2272, 4.6, 77);
    // Bollards
    const bollardMat = std("czBollard", { color: 0xf2c230, roughness: 0.7 });
    function bollard(bx) {
      cyl(g, bollardMat, 0.15, 0.19, 0.86, bx, topY + 0.43, 1096, 10);
      cyl(g, M("darkMetal"), 0.2, 0.2, 0.12, bx, topY + 0.88, 1096, 10);
      cyl(g, M("flagWhite"), 0.165, 0.175, 0.14, bx, topY + 0.5, 1096, 10);
    }
    [2127, 2141, 2169, 2183, 2194.5, 2266.5, 2278].forEach(bollard);
    // Twin-arm median lights
    function twinLamp(lx) {
      cyl(g, M("steelDark"), 0.13, 0.18, 8.3, lx, topY + 4.15, 1096, 10, { cast: true });
      for (const s of [-1, 1]) {
        box(g, M("steelDark"), 0.12, 0.12, 2.7, lx, topY + 8.2, 1096 + s * 1.25, {});
        box(g, M("steelDark"), 0.46, 0.16, 1.0, lx, topY + 8.18, 1096 + s * 2.55, {});
        box(g, M("lampWarm"), 0.36, 0.07, 0.8, lx, topY + 8.08, 1096 + s * 2.55, {});
      }
    }
    [2155, 2170].forEach(twinLamp);
    return { group: g, topY };
  }
  // ---- 10. Road markings ---------------------------------------------------------
  function buildMarkings(kit, parent, gw) {
    const { THREE, M, std, basic, GY, texRep } = kit;
    const R = ZONE.road, cx = R.cx, cz = R.cz, y = gw.yMark;
    const g = gw.marksG;
    const white = kit.markMat("white", { color: 0xe6e6dc });
    const yellow = kit.markMat("yellow", { color: 0xe0ac1a });
    const boxY = kit.markMat("boxYellow", { color: 0xe3b01f, transparent: true, opacity: 0.86, depthWrite: false });
    function bar(x0, z0, x1, z1, mat) { return kit.groundQuad(g, mat || white, Math.abs(x1 - x0), Math.abs(z1 - z0), (x0 + x1) / 2, y, (z0 + z1) / 2); }
    function dashX(z, x0, x1, dash, gap, w, mat) { for (let x = x0; x < x1 - 0.15; x += dash + gap) bar(x, z - w / 2, Math.min(x + dash, x1), z + w / 2, mat); }
    function dashZ(x, z0, z1, dash, gap, w, mat) { for (let z = z0; z < z1 - 0.15; z += dash + gap) bar(x - w / 2, z, x + w / 2, Math.min(z + dash, z1), mat); }

    // Solid edge lines (service lane / carriageway separation)
    bar(2110, 1082.51, 2196, 1082.69); bar(2110, 1109.31, 2196, 1109.49);
    bar(2256, 1082.51, 2287, 1082.69); bar(2256, 1109.31, 2287, 1109.49);
    // Lane centre dashes
    dashX(1088.4, 2114, 2192, 3.2, 4.2, 0.18); dashX(1103.6, 2114, 2192, 3.2, 4.2, 0.18);
    dashX(1088.4, 2262, 2287, 3.2, 4.2, 0.18); dashX(1103.6, 2262, 2287, 3.2, 4.2, 0.18);
    dashZ(2232, 1046, 1066, 2.6, 3.0, 0.18); dashZ(2232, 1128, 1168, 2.6, 3.0, 0.18);
    // Stop lines
    bar(2199.7, 1083.0, 2200.5, 1094.0); bar(2259.4, 1098.0, 2260.2, 1109.0);
    // Zebra crossings (stripes run curb-to-curb, broken across the raised divider)
    for (let k = 0; k < 6; k++) {
      const xw = 2203.85 + k * 1.3, xe = 2250.15 + k * 1.3;
      bar(xw - 0.36, 1073.0, xw + 0.36, 1094.1); bar(xw - 0.36, 1097.9, xw + 0.36, 1119.6);
      bar(xe - 0.36, 1073.0, xe + 0.36, 1094.1); bar(xe - 0.36, 1097.9, xe + 0.36, 1119.6);
    }
    for (let k = 0; k < 12; k++) { const xv = 2224.35 + k * 1.35; bar(xv - 0.36, 1056.0, xv + 0.36, 1060.4); }
    // Roundabout outer edge line, drawn only across the west and east mouths (the arcs of r = 26.78 that lie
    // inside the Tagore Road corridor, z 1072..1120) so the paint never runs across the corner footways.
    const edgeA = Math.asin(24 / 26.78);
    for (const th0 of [-edgeA, -Math.PI - edgeA]) {
      const edge = new THREE.Mesh(new THREE.RingGeometry(26.66, 26.9, 40, 1, th0, 2 * edgeA), white);
      edge.rotation.x = -Math.PI / 2; edge.position.set(cx, y, cz); g.add(edge);
    }
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2 + 0.06; kit.groundQuadRot(g, white, 0.18, 3.8, cx + Math.cos(a) * 21.75, y, cz + Math.sin(a) * 21.75, -a); }
    // Yellow box junction on the east mouth (between roundabout and Oslo link)
    (function boxJunction(x0, z0, x1, z1, sp) {
      const t = 0.3;
      bar(x0, z0, x1, z0 + t, boxY); bar(x0, z1 - t, x1, z1, boxY); bar(x0, z0, x0 + t, z1, boxY); bar(x1 - t, z0, x1, z1, boxY);
      for (let sgn = 1; sgn >= -1; sgn -= 2) {
        const c0 = sgn === 1 ? z0 - x1 : z0 + x0, c1 = sgn === 1 ? z1 - x0 : z1 + x1;
        for (let c = c0 + ((sp - ((c0 % sp) + sp)) % sp); c <= c1; c += sp) {
          let xa, xb;
          if (sgn === 1) { xa = Math.max(x0 + t, z0 + t - c); xb = Math.min(x1 - t, z1 - t - c); }
          else { xa = Math.max(x0 + t, c - z1 + t); xb = Math.min(x1 - t, c - z0 - t); }
          if (xb - xa < 1.2) continue;
          const L = (xb - xa) * Math.SQRT2, mx = (xa + xb) / 2, mz = sgn * mx + c;
          kit.groundQuadRot(g, boxY, 0.24, L, mx, y, mz, sgn === 1 ? Math.PI / 4 : -Math.PI / 4);
        }
      }
    })(2262.5, 1077.0, 2278.5, 1115.0, 3.4);
    // Painted road lettering (bilingual) & directional arrows
    function roadText(text, gu, x, z, w, d, yaw) {
      const t = kit.roadTextTex(text, gu);
      const m = std("czRoadTx|" + text, { map: t, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
      return kit.groundQuadRot(g, m, w, d, x, y + 0.012, z, yaw);
    }
    roadText("CHAWLA CHOWK", false, 2149, 1088.4, 10.6, 3.5, -Math.PI / 2);
    roadText("ચાવલા ચોક", true, 2149, 1103.6, 10.6, 3.7, Math.PI / 2);
    roadText("CHAWLA CHOWK", false, 2268, 1088.4, 9.6, 3.1, -Math.PI / 2);
    roadText("ચાવલા ચોક", true, 2268, 1103.6, 9.6, 3.35, Math.PI / 2);
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(-0.2, -1.5); arrowShape.lineTo(0.2, -1.5); arrowShape.lineTo(0.2, 0.5); arrowShape.lineTo(0.66, 0.5); arrowShape.lineTo(0, 1.55); arrowShape.lineTo(-0.66, 0.5); arrowShape.lineTo(-0.2, 0.5); arrowShape.closePath();
    const arrowGeo = new THREE.ShapeGeometry(arrowShape);
    function arrow(x, z, yaw) { const m = new THREE.Mesh(arrowGeo, white); m.rotation.order = "YXZ"; m.rotation.y = yaw; m.rotation.x = -Math.PI / 2; m.scale.set(1.6, 1.6, 1); m.position.set(x, y + 0.004, z); g.add(m); return m; }
    arrow(2132, 1088.4, -Math.PI / 2); arrow(2171, 1088.4, -Math.PI / 2); arrow(2276.5, 1088.4, -Math.PI / 2);
    arrow(2132, 1103.6, Math.PI / 2); arrow(2171, 1103.6, Math.PI / 2); arrow(2276.5, 1103.6, Math.PI / 2);
    // Transverse rumble bars ahead of the west zebra crossing
    for (const rx of [2190.2, 2192.0, 2193.8]) { bar(rx, 1073.2, rx + 0.6, 1094.0, white); bar(rx, 1098.0, rx + 0.6, 1119.4, white); }
    return g;
  }
  // ---- 11. Street furniture & props --------------------------------------------
  function buildProps(kit, parent, gw) {
    const { THREE, M, box, cyl, plane, std, basic, GY, rnd, texRep } = kit;
    const g = new THREE.Group(); g.name = "CHAWLA_PROPS"; parent.add(g);
    const yP = gw.yPave;
    const redOn = std("czSigRedOn", { color: 0xff3b3b, emissive: 0xff1f1f, emissiveIntensity: 2.4, roughness: 0.3 });
    const grnOn = std("czSigGrnOn", { color: 0x35ff7a, emissive: 0x16e055, emissiveIntensity: 2.2, roughness: 0.3 });
    const ambOn = std("czSigAmbOn", { color: 0xffc233, emissive: 0xffa500, emissiveIntensity: 1.2, roughness: 0.3 });

    // --- Traffic signals (3) ---------------------------------------------------------
    function signal(x, z, yaw, lit, poleH) {
      const sg = new THREE.Group(); sg.position.set(x, yP, z); sg.rotation.y = yaw; g.add(sg);
      const H = poleH || 7.4;
      cyl(sg, M("darkMetal"), 0.42, 0.55, 0.24, 0, 0.12, 0, 12);
      cyl(sg, M("darkMetal"), 0.13, 0.2, H, 0, H / 2, 0, 10, { cast: true });
      const armY = H - 0.12, armLen = 6.3;
      box(sg, M("darkMetal"), armLen, 0.15, 0.15, armLen / 2, armY, 0, {});
      box(sg, M("darkMetal"), 1.95, 0.09, 0.09, 1.02, armY - 0.36, 0, { rz: -0.4 });
      function head(hx, hy) {
        box(sg, M("tankBlack"), 0.56, 1.52, 0.36, hx, hy, 0, { cast: true });
        box(sg, M("tankBlack"), 0.78, 0.1, 0.56, hx, hy + 0.82, 0.04, {});
        const lampGeo = new THREE.CircleGeometry(0.17, 14);
        const states = ["red", "amber", "green"];
        for (let k = 0; k < 3; k++) {
          const on = states[k] === lit;
          const mat = on ? (lit === "red" ? redOn : lit === "amber" ? ambOn : grnOn) : (k === 1 ? ambOn : M("lampOff"));
          const matUse = on ? mat : std("czSigOff" + k, { color: k === 0 ? 0x4a1515 : k === 1 ? 0x4a3a10 : 0x11401f, roughness: 0.4 });
          const lp = new THREE.Mesh(lampGeo, matUse); lp.position.set(hx, hy + (1 - k) * 0.46, 0.185); sg.add(lp);
          box(sg, M("tankBlack"), 0.42, 0.05, 0.22, hx, hy + (1 - k) * 0.46 + 0.2, 0.26, {});
        }
      }
      const hangY = armY - 0.1 - 0.78;
      box(sg, M("darkMetal"), 0.1, 0.16, 0.1, armLen - 0.65, armY - 0.1, 0, {});
      head(armLen - 0.65, hangY); head(0.7, 4.75);
      // small pedestrian countdown box on the pole
      box(sg, M("tankBlack"), 0.36, 0.5, 0.26, 0, 2.55, 0.2, {});
      box(sg, std("czPedGreen", { color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.3 }), 0.22, 0.3, 0.03, 0, 2.55, 0.34, {});
    }
    signal(2204.2, 1071.5, -Math.PI / 2, "green", 7.4);
    signal(2259.0, 1121.4, Math.PI / 2, "green", 7.4);
    signal(2242.6, 1057.0, Math.PI, "red", 6.2);

    // --- Street-name boards (4 corners) ------------------------------------------------
    function boardTex(l1gu, l1en, l2gu, l2en) {
      return kit.tex("czStreetBoard|" + l1en + "|" + l2en, 512, 240, (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1d4f9c"); gr.addColorStop(1, "#12356e");
        c.fillStyle = gr; c.fillRect(0, 0, w, h);
        c.strokeStyle = "#f1f5f9"; c.lineWidth = 8; c.strokeRect(9, 9, w - 18, h - 18);
        c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffffff";
        kit.fitText(c, l1gu, w - 50, 54, "bold", kit.GU_FONT); c.fillText(l1gu, w / 2, 62, w - 46);
        kit.fitText(c, l1en, w - 70, 28, "bold", kit.EN_FONT); c.fillText(l1en, w / 2, 112, w - 60);
        c.fillStyle = "#fde68a"; c.fillRect(40, 136, w - 80, 3);
        c.fillStyle = "#ffffff"; kit.fitText(c, l2gu, w - 50, 42, "bold", kit.GU_FONT); c.fillText(l2gu, w / 2, 168, w - 46);
        kit.fitText(c, l2en, w - 74, 24, "600", kit.EN_FONT); c.fillText(l2en, w / 2, 208, w - 64);
      });
    }
    const chowkMat = std("czBoardChowk", { map: boardTex("ચાવલા ચોક", "CHAWLA CHOWK", "ટાગોર રોડ", "TAGORE ROAD"), roughness: 0.45, metalness: 0.15 });
    const roadMat = std("czBoardRoad", { map: boardTex("ટાગોર રોડ", "TAGORE ROAD", "ચાવલા ચોક", "CHAWLA CHOWK"), roughness: 0.45, metalness: 0.15 });
    function signPost(x, z, yaw, mat) {
      const sg = new THREE.Group(); sg.position.set(x, yP, z); sg.rotation.y = yaw; g.add(sg);
      cyl(sg, M("steelDark"), 0.055, 0.075, 4.5, 0, 2.25, 0, 8);
      cyl(sg, M("steelDark"), 0.16, 0.2, 0.16, 0, 0.08, 0, 8);
      box(sg, M("steelDark"), 2.26, 0.99, 0.07, 0, 3.9, 0, { cast: true });
      plane(sg, mat, 2.2, 0.93, 0, 3.9, 0.04, {}); plane(sg, mat, 2.2, 0.93, 0, 3.9, -0.04, { ry: Math.PI });
      box(sg, std("czArrowBoard", { color: 0x1d4f9c, roughness: 0.5 }), 1.5, 0.34, 0.06, 0.2, 3.12, 0, {});
    }
    signPost(2207.6, 1068.2, -Math.PI / 2, chowkMat);
    signPost(2263.5, 1069.0, -Math.PI / 2, roadMat);
    signPost(2205.5, 1123.9, Math.PI / 2, chowkMat);
    signPost(2266.8, 1123.6, Math.PI / 2, roadMat);

    // --- Streetlights (with optional municipal banner) ---------------------------------
    const bannerT = kit.tex("czBanner", 160, 470, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0f2a5f"); gr.addColorStop(0.7, "#16408a"); gr.addColorStop(1, "#0f2a5f");
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#f2c230"; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = "#fde68a"; c.textAlign = "center"; c.textBaseline = "middle";
      c.save(); c.translate(w / 2, 150); c.rotate(-Math.PI / 2); kit.fitText(c, "સ્વાગતમ્", 210, 58, "bold", kit.GU_FONT); c.fillText("સ્વાગતમ્", 0, 0, 210); c.restore();
      c.fillStyle = "#ffffff"; kit.fitText(c, "WELCOME", 130, 24, "bold", kit.EN_FONT); c.fillText("WELCOME", w / 2, 278, 130);
      c.fillStyle = "#ff9933"; c.fillRect(18, 322, w - 36, 22); c.fillStyle = "#ffffff"; c.fillRect(18, 344, w - 36, 22); c.fillStyle = "#138808"; c.fillRect(18, 366, w - 36, 22);
      c.fillStyle = "#1e3a8a"; c.beginPath(); c.arc(w / 2, 355, 8, 0, 7); c.fill();
      c.fillStyle = "#fde68a"; kit.fitText(c, "ચાવલા ચોક", 130, 26, "bold", kit.GU_FONT); c.fillText("ચાવલા ચોક", w / 2, 420, 130);
    });
    const bannerMat = std("czBannerMat", { map: bannerT, roughness: 0.8, side: THREE.DoubleSide });
    function lamp(x, z, dx, dz, banner) {
      const lg = new THREE.Group(); lg.position.set(x, yP, z); lg.rotation.y = Math.atan2(-dz, dx); g.add(lg);
      cyl(lg, M("darkMetal"), 0.36, 0.5, 0.3, 0, 0.15, 0, 12);
      cyl(lg, M("darkMetal"), 0.1, 0.19, 8.5, 0, 0.3 + 4.25, 0, 10, { cast: true });
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 8.72, 0), new THREE.Vector3(1.15, 9.35, 0), new THREE.Vector3(2.75, 9.02, 0));
      const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.085, 6, false), M("darkMetal")); lg.add(arm);
      box(lg, M("darkMetal"), 1.0, 0.2, 0.46, 3.0, 8.97, 0, {});
      box(lg, M("lampWarm"), 0.82, 0.07, 0.36, 3.0, 8.85, 0, {});
      if (banner) {
        box(lg, M("steelDark"), 0.9, 0.06, 0.06, -0.5, 6.9, 0, {}); box(lg, M("steelDark"), 0.9, 0.06, 0.06, -0.5, 4.55, 0, {});
        const b = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 2.3), bannerMat); b.rotation.y = Math.PI / 2; b.position.set(-0.62, 5.72, 0); lg.add(b);
      }
    }
    lamp(2146, 1066.3, 0, 1, true); lamp(2170, 1066.3, 0, 1, false); lamp(2194, 1066.3, 0, 1, true);
    lamp(2252, 1066.3, 0, 1, false); lamp(2286, 1066.3, 0, 1, false);
    lamp(2144, 1125.7, 0, -1, false); lamp(2168, 1125.7, 0, -1, true); lamp(2192, 1125.7, 0, -1, false);
    lamp(2254, 1125.7, 0, -1, false); lamp(2288, 1125.7, 0, -1, true);
    lamp(2209.8, 1066.2, 0, 1, false); lamp(2209.8, 1125.8, 0, -1, false);   // flanking the arch approach (clear of flyover decks)
    return { group: g, yP, redOn, grnOn, bannerMat, chowkMat, roadMat };
  }

  // ---- 12. Utilities, trees, vendors & site furniture ----------------------------
  function buildSiteProps(kit, parent, gw) {
    const { THREE, M, box, cyl, plane, std, GY, rnd, texRep } = kit;
    const g = new THREE.Group(); g.name = "CHAWLA_SITE_PROPS"; parent.add(g);
    const yP = gw.yPave;

    // --- Utility poles & catenary overhead cables --------------------------------------
    const wireMat = std("czWire", { color: 0x0e1116, roughness: 0.85 });
    function uPole(x, z, h) {
      cyl(g, M("concrete"), 0.15, 0.22, h, x, yP + h / 2, z, 10, { cast: true });
      for (const cy of [h - 0.5, h - 1.15]) box(g, M("steelDark"), 0.08, 0.08, 1.9, x, yP + cy, z, {});
      for (const iz of [-0.8, 0, 0.8]) for (const cy of [h - 0.4, h - 1.05]) cyl(g, M("flagWhite"), 0.055, 0.075, 0.2, x, yP + cy, z + iz, 6);
      return { x, y: yP + h, z };
    }
    function wires(a, b, sag, axis, n, spread, oy) {
      for (let i = 0; i < n; i++) {
        const o = n === 1 ? 0 : (i - (n - 1) / 2) * spread;
        const p0 = new THREE.Vector3(a.x + (axis === "x" ? o : 0), a.y + (oy || 0), a.z + (axis === "z" ? o : 0));
        const p1 = new THREE.Vector3(b.x + (axis === "x" ? o : 0), b.y + (oy || 0), b.z + (axis === "z" ? o : 0));
        const mid = p0.clone().add(p1).multiplyScalar(0.5); mid.y -= sag;
        const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0, mid, p1), 12, 0.032, 4, false), wireMat); g.add(m);
      }
    }
    const uA = uPole(2136.8, 1069.0, 9.8), uB = uPole(2180.0, 1068.8, 9.8), uC = uPole(2199.0, 1068.9, 9.8);
    const uSa = uPole(2150.5, 1123.6, 9.8), uSb = uPole(2184.5, 1123.7, 9.8), uSc = uPole(2199.0, 1123.2, 9.8);
    const uE = uPole(2266.5, 1067.7, 9.6), uE2 = uPole(2296.0, 1067.7, 9.6), uEs = uPole(2266.5, 1123.3, 9.6);
    for (const [a, b, sag] of [[uA, uB, 1.05], [uB, uC, 0.8], [uSa, uSb, 1.0], [uSb, uSc, 0.75], [uE, uE2, 0.9]]) {
      wires(a, b, sag, "z", 3, 0.8, -0.4); wires(a, b, sag + 0.18, "z", 2, 1.2, -1.05);
    }
    for (const [a, b] of [[uC, uSc], [uE, uEs]]) { wires(a, b, 1.0, "x", 2, 0.9, -0.4); wires(a, b, 1.25, "x", 1, 0.4, -1.05); }
    // Service drops from poles to shop facades
    (function drop(p, tx, ty, tz) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(p.x, p.y - 1.05, p.z), new THREE.Vector3((p.x + tx) / 2, (p.y + ty) / 2 - 0.5, (p.z + tz) / 2), new THREE.Vector3(tx, ty, tz)), 8, 0.028, 4, false), wireMat); g.add(m); })(uA, 2146, 6.4, 1065.15);
    (function drop(p, tx, ty, tz) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(p.x, p.y - 1.05, p.z), new THREE.Vector3((p.x + tx) / 2, (p.y + ty) / 2 - 0.5, (p.z + tz) / 2), new THREE.Vector3(tx, ty, tz)), 8, 0.028, 4, false), wireMat); g.add(m); })(uB, 2172, 6.1, 1065.15);
    (function drop(p, tx, ty, tz) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(p.x, p.y - 1.05, p.z), new THREE.Vector3((p.x + tx) / 2, (p.y + ty) / 2 - 0.5, (p.z + tz) / 2), new THREE.Vector3(tx, ty, tz)), 8, 0.028, 4, false), wireMat); g.add(m); })(uSc, 2196, 6.8, 1126.85);

    // --- Trees in paved tree pits with iron guards ---------------------------------------
    const guardMat = std("czGuard", { color: 0x24313d, roughness: 0.6, metalness: 0.5 });
    function tree(x, z, scale, yaw) {
      const tg = new THREE.Group(); tg.position.set(x, yP, z); tg.rotation.y = yaw || 0; g.add(tg);
      box(tg, M("soil"), 1.9, 0.07, 1.9, 0, 0.035, 0, {});
      if (kit.env && typeof kit.env.buildTree3D === "function") {
        const tm = kit.env.buildTree3D("neem"); tm.scale.setScalar(scale || 1); tg.add(tm);
      } else {
        cyl(tg, M("wood"), 0.16, 0.24, 3.4, 0, 1.7, 0, 8);
        for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1.25, 9, 7), M(k % 2 ? "leaf" : "leafLight")); s.position.set((k - 1.5) * 0.7, 4.4 + (k % 2) * 0.6, (k % 2 ? 0.6 : -0.5) * 1.1); tg.add(s); }
      }
      for (const [px, pz] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) cyl(tg, guardMat, 0.055, 0.065, 1.7, px, 0.85, pz, 6);
      for (const ry of [0.6, 1.35]) { box(tg, guardMat, 1.8, 0.06, 0.06, 0, ry, -0.9, {}); box(tg, guardMat, 1.8, 0.06, 0.06, 0, ry, 0.9, {}); box(tg, guardMat, 0.06, 0.06, 1.8, -0.9, ry, 0, {}); box(tg, guardMat, 0.06, 0.06, 1.8, 0.9, ry, 0, {}); }
    }
    tree(2159.6, 1068.7, 0.86, 0.4); tree(2188.6, 1068.7, 0.9, 1.3);
    tree(2156.5, 1123.0, 0.84, 2.1); tree(2190.5, 1123.0, 0.88, 0.8);
    tree(2277.5, 1123.4, 0.82, 1.7);
    tree(2254.5, 1032.6, 1.05, 0.2); tree(2274.0, 1031.8, 1.1, 1.1); tree(2293.5, 1032.6, 1.0, 2.4); tree(2301.0, 1052.5, 0.92, 0.6);
    return { group: g, yP, tree, uPole, wires };
  }
  // ---- 13. Vendors, stalls, electrical equipment & small site furniture -----------
  function buildVendors(kit, parent, gw) {
    const { THREE, M, box, cyl, plane, std, GY, rnd } = kit;
    const g = new THREE.Group(); g.name = "CHAWLA_VENDORS"; parent.add(g);
    const yP = gw.yPave, topY = GY + 0.562;
    const skin = std("czSkin", { color: 0xa9744c, roughness: 0.82 });
    function vendor(group, x, y, z, shirt, yaw) {
      const vg = new THREE.Group(); vg.position.set(x, y, z); vg.rotation.y = yaw || 0; group.add(vg);
      box(vg, std("czDhoti", { color: 0xf1ede2, roughness: 0.9 }), 0.62, 0.85, 0.42, 0, 0.43, 0, {});
      box(vg, std("czShirt|" + shirt, { color: shirt, roughness: 0.85 }), 0.7, 0.78, 0.42, 0, 1.22, 0, { cast: true });
      box(vg, skin, 0.2, 0.62, 0.2, -0.45, 1.18, 0.08, { rz: 0.28 }); box(vg, skin, 0.2, 0.62, 0.2, 0.45, 1.18, 0.08, { rz: -0.28 });
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), skin); hd.position.set(0, 1.82, 0); vg.add(hd);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.235, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), std("czCap", { color: 0xe2e8f0, roughness: 0.85 })); cap.position.set(0, 1.86, 0); vg.add(cap);
      box(vg, std("czMous", { color: 0x1f2937, roughness: 0.9 }), 0.34, 0.08, 0.1, 0, 1.73, 0.2, {});
    }

    // --- Tea stall on the Oslo Cinema forecourt (NE) -------------------------------------
    (function teaStall(x, z) {
      const tg = new THREE.Group(); tg.position.set(x, yP, z); g.add(tg);
      const wood = std("czStallWood", { color: 0x8a5a2e, roughness: 0.85 }), steel = M("steel");
      box(tg, std("czStallBlue", { color: 0x1e40af, roughness: 0.75 }), 4.3, 0.95, 1.3, 0, 0.475, 0, { cast: true });
      box(tg, steel, 4.45, 0.07, 1.42, 0, 0.985, 0, {});
      for (const px of [-2.0, 2.0]) for (const pz of [-0.55, 0.6]) cyl(tg, wood, 0.055, 0.065, 2.85, px, 1.425, pz, 6);
      box(tg, std("czTin", { color: 0x8b959f, roughness: 0.55, metalness: 0.45 }), 4.9, 0.08, 2.6, 0, 2.95, 0.1, { rx: 0.16, cast: true });
      box(tg, std("czTinDark", { color: 0x5f6a74, roughness: 0.6, metalness: 0.4 }), 4.94, 0.1, 0.16, 0, 2.74, 1.32, {});
      // back shelf with jars & snack packets
      box(tg, wood, 4.0, 1.9, 1.0, 0, 0.95, -0.1, {});
      for (let k = 0; k < 12; k++) { const jx = -1.65 + (k % 6) * 0.66, jy = 1.22 + Math.floor(k / 6) * 0.52; cyl(tg, std("czJar|" + (k % 4), { color: [0xd9c7a0, 0xb45309, 0xc2410c, 0xca8a04][k % 4], roughness: 0.4 }), 0.13, 0.13, 0.36, jx, jy, 0.46, 8); box(tg, M("darkMetal"), 0.28, 0.06, 0.28, jx, jy + 0.21, 0.46, {}); }
      // counter items: kettle, glasses, stove & patila
      cyl(tg, std("czAlu", { color: 0xd4d9de, roughness: 0.28, metalness: 0.85 }), 0.2, 0.24, 0.3, -1.3, 1.17, 0.15, 12);
      cyl(tg, M("darkMetal"), 0.1, 0.14, 0.12, -1.3, 1.36, 0.15, 8);
      for (let k = 0; k < 5; k++) cyl(tg, std("czGlass", { color: 0xe8f1f5, roughness: 0.15, metalness: 0.1 }), 0.07, 0.055, 0.2, -0.7 + k * 0.19, 1.12, 0.42, 8);
      box(tg, M("darkMetal"), 0.62, 0.16, 0.52, 0.8, 1.1, 0.1, {});
      cyl(tg, std("czAlu", { color: 0xd4d9de, roughness: 0.28, metalness: 0.85 }), 0.32, 0.28, 0.34, 0.8, 1.35, 0.1, 14);
      box(tg, M("flagWhite"), 2.2, 0.42, 0.14, 1.2, 2.05, -0.34, {});
      box(tg, std("czParle", { color: 0xfacc15, roughness: 0.6 }), 0.8, 0.3, 0.05, 1.2, 2.05, 0.36, {});
      const sm = std("czStallSign", { map: kit.signTex("જય હનુમાન ટી સ્ટોલ", "JAI HANUMAN TEA STALL", "#b91c1c", "#fff7ed"), roughness: 0.5, emissive: 0xffffff, emissiveMap: kit.signTex("જય હનુમાન ટી સ્ટોલ", "JAI HANUMAN TEA STALL", "#b91c1c", "#fff7ed"), emissiveIntensity: 0.14 });
      box(tg, M("steelDark"), 3.5, 0.78, 0.12, 0, 3.02, 1.45, { cast: true });
      plane(tg, sm, 3.4, 0.68, 0, 3.02, 1.52, {});
      vendor(tg, 1.55, 0, -0.95, 0xe2e8f0, 0);
    })(2284.5, 1047.5);

    // --- Fruit & vegetable cart (thela) on the north footpath ----------------------------
    (function fruitCart(x, z) {
      const tg = new THREE.Group(); tg.position.set(x, yP, z); g.add(tg);
      const wood = std("czStallWood", { color: 0x8a5a2e, roughness: 0.85 }), tyre = M("tyre");
      box(tg, wood, 3.7, 0.22, 1.42, 0, 0.92, 0, { cast: true });
      box(tg, wood, 3.5, 0.5, 0.08, 0, 1.28, 0.68, {}); box(tg, wood, 3.5, 0.5, 0.08, 0, 1.28, -0.68, {});
      for (const wx of [-1.15, 1.15]) { const wh = cyl(tg, tyre, 0.52, 0.52, 0.14, wx, 0.52, 0.78, 16, { rx: Math.PI / 2 }); wh.castShadow = true; const w2 = cyl(tg, tyre, 0.52, 0.52, 0.14, wx, 0.52, -0.78, 16, { rx: Math.PI / 2 }); w2.castShadow = true; cyl(tg, M("steel"), 0.24, 0.24, 0.16, wx, 0.52, 0.79, 12, { rx: Math.PI / 2 }); }
      box(tg, M("steelDark"), 1.1, 0.07, 0.07, 2.35, 1.18, 0.55, { rz: 0.28 }); box(tg, M("steelDark"), 1.1, 0.07, 0.07, 2.35, 1.18, -0.55, { rz: 0.28 });
      const crate = std("czCrate", { color: 0x9a7b4f, roughness: 0.9 });
      const fruitMats = { o: M("flowerOrange"), y: std("czFruitY", { color: 0xfacc15, roughness: 0.6 }), g: std("czFruitG", { color: 0x65a30d, roughness: 0.6 }), r: std("czFruitR", { color: 0xdc2626, roughness: 0.5, emissive: 0x7f1d1d, emissiveIntensity: 0.08 }) };
      const kinds = "oygr";
      const fg = new THREE.SphereGeometry(0.125, 7, 5);
      for (let c = 0; c < 4; c++) {
        const cx = -1.35 + c * 0.9;
        box(tg, crate, 0.84, 0.24, 1.24, cx, 1.15, 0, {});
        const fm = fruitMats[kinds[c]];
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const f = new THREE.Mesh(fg, fm); f.position.set(cx - 0.28 + i * 0.185, 1.34 + Math.sin(i * 1.7 + j) * 0.025, -0.3 + j * 0.6 + Math.sin(i * 2.1) * 0.03); tg.add(f); }
      }
      for (const [px, pz] of [[-1.75, -0.62], [1.75, -0.62], [1.75, 0.62], [-1.75, 0.62]]) cyl(tg, std("czBamboo", { color: 0xb08d57, roughness: 0.8 }), 0.045, 0.05, 2.55, px, 2.3, pz, 6);
      box(tg, std("czTarpOrange", { color: 0xea580c, roughness: 0.85, side: THREE.DoubleSide }), 4.0, 0.05, 1.85, 0, 3.58, 0, { rx: 0.07, cast: true });
      box(tg, std("czTarpCream", { color: 0xf5e6c8, roughness: 0.85, side: THREE.DoubleSide }), 0.62, 0.05, 1.86, 0, 3.585, 0, { rx: 0.07 });
      cyl(tg, std("czScale", { color: 0x9ca3af, roughness: 0.35, metalness: 0.7 }), 0.2, 0.22, 0.08, -1.0, 1.08, 0.55, 12);
    })(2173.8, 1069.7);

    // --- Ice-cream / gola umbrella cart at the SE corner of the roundabout ----------------
    (function umbrellaCart(x, z) {
      const tg = new THREE.Group(); tg.position.set(x, yP, z); g.add(tg);
      box(tg, std("czCartBlue", { color: 0x0369a1, roughness: 0.6 }), 2.2, 0.9, 1.15, 0, 0.82, 0, { cast: true });
      box(tg, M("steel"), 2.3, 0.07, 1.25, 0, 1.3, 0, {});
      box(tg, M("flagWhite"), 1.9, 0.34, 0.06, 0, 0.86, 0.6, {});
      for (const wx of [-0.75, 0.75]) cyl(tg, M("tyre"), 0.42, 0.42, 0.13, wx, 0.42, 0.62, 14, { rx: Math.PI / 2 });
      cyl(tg, M("steelDark"), 0.045, 0.055, 3.5, 0, 3.05, -0.35, 8);
      const um = new THREE.Mesh(new THREE.ConeGeometry(1.95, 0.62, 16, 1, true), std("czUmbrella", { color: 0xdc2626, roughness: 0.8, side: THREE.DoubleSide }));
      um.position.set(0, 4.75, -0.35); um.castShadow = true; tg.add(um);
      const um2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.3, 16, 1, true), std("czUmbrellaW", { color: 0xf8fafc, roughness: 0.8, side: THREE.DoubleSide }));
      um2.position.set(0, 4.98, -0.35); tg.add(um2);
      const uSign = std("czUmbrellaSign", { map: kit.signTex("આઇસ્ક્રીમ", "ICE CREAM • GOLA", "#0369a1", "#fef9c3"), roughness: 0.6 });
      plane(tg, uSign, 2.0, 0.4, 0, 0.86, 0.64, {});
      for (let k = 0; k < 3; k++) cyl(tg, std("czJar|" + k, { color: [0xf472b6, 0xfde047, 0x86efac][k], roughness: 0.4 }), 0.15, 0.15, 0.34, -0.6 + k * 0.6, 1.5, 0.1, 10);
      vendor(tg, 1.65, 0, -0.2, 0xf8fafc, -0.6);
    })(2247.2, 1121.4);

    // --- Marigold flower baskets on the SW footpath ---------------------------------------
    (function flowers(x, z) {
      const wick = std("czWicker", { color: 0xa9803f, roughness: 0.9 });
      for (const ox of [-0.5, 0.5]) {
        cyl(g, wick, 0.46, 0.34, 0.38, x + ox, yP + 0.19, z, 12);
        for (let k = 0; k < 14; k++) { const a = k * 2.4, r = k === 0 ? 0 : 0.12 + (k % 3) * 0.09; const f = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 5), k % 2 ? M("flowerOrange") : M("flowerYellow")); f.position.set(x + ox + Math.cos(a) * r, yP + 0.44 + (k === 0 ? 0.1 : 0.03), z + Math.sin(a) * r); g.add(f); }
      }
      for (let k = 0; k < 2; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.075, 8, 18), M("flowerOrange")); t.rotation.x = Math.PI / 2 - 0.25; t.position.set(x + 0.1 + k * 0.32, yP + 0.1, z + 0.52); g.add(t); }
    })(2137.5, 1121.7);

    // --- Clay pot (matka) seller on the NE footpath ----------------------------------------
    (function matkas(x, z) {
      const clay = std("czClay", { color: 0xa8552c, roughness: 0.85 });
      const pts = [[-0.5, -0.3], [0, -0.32], [0.5, -0.3], [-0.5, 0.28], [0, 0.3], [0.5, 0.28]];
      pts.forEach((p, i) => { const rr = i === 4 ? 0.33 : 0.27; cyl(g, clay, rr - 0.06, rr, 0.4, x + p[0], yP + 0.2, z + p[1], 12); const rim = new THREE.Mesh(new THREE.TorusGeometry(rr - 0.04, 0.045, 6, 14), clay); rim.rotation.x = Math.PI / 2; rim.position.set(x + p[0], yP + 0.4, z + p[1]); g.add(rim); });
      cyl(g, clay, 0.2, 0.26, 0.36, x + 0.05, yP + 0.58, z - 0.05, 12);
      box(g, M("wood"), 0.5, 0.05, 0.4, x + 0.85, yP + 0.24, z, {});
      for (const [lx, lz] of [[-0.18, -0.15], [0.18, -0.15], [-0.18, 0.15], [0.18, 0.15]]) box(g, M("wood"), 0.05, 0.22, 0.05, x + 0.85 + lx, yP + 0.11, z + lz, {});
    })(2280.5, 1069.5);

    // --- Distribution transformer & feeder pillar -------------------------------------------
    (function transformer(x, z) {
      const body = std("czTransformer", { color: 0x5f6f63, roughness: 0.58, metalness: 0.35 });
      box(g, M("concrete"), 3.0, 0.26, 2.1, x, yP + 0.13, z, {});
      box(g, body, 2.3, 2.2, 1.5, x, yP + 0.26 + 1.1, z, { cast: true });
      for (let k = -4; k <= 4; k++) box(g, body, 0.08, 1.6, 0.3, x + k * 0.24, yP + 1.35, z + 0.88, {});
      box(g, M("steelDark"), 2.52, 0.14, 1.72, x, yP + 2.53, z, {});
      for (const ix of [-0.78, 0, 0.78]) { cyl(g, M("flagWhite"), 0.1, 0.17, 0.42, x + ix, yP + 2.81, z, 8); cyl(g, M("flagWhite"), 0.13, 0.13, 0.07, x + ix, yP + 2.94, z, 8); }
      const warnT = kit.tex("czWarn", 128, 160, (c, w, h) => {
        c.fillStyle = "#facc15"; c.fillRect(0, 0, w, h); c.strokeStyle = "#111827"; c.lineWidth = 7; c.strokeRect(4, 4, w - 8, h - 8);
        c.fillStyle = "#111827"; c.beginPath(); c.moveTo(64, 16); c.lineTo(114, 92); c.lineTo(14, 92); c.closePath(); c.fill();
        c.fillStyle = "#facc15"; c.beginPath(); c.moveTo(60, 38); c.lineTo(72, 70); c.lineTo(62, 70); c.lineTo(68, 86); c.lineTo(52, 58); c.lineTo(62, 58); c.closePath(); c.fill();
        c.fillStyle = "#111827"; c.textAlign = "center"; c.font = "bold 16px Arial"; c.fillText("DANGER", 64, 112); c.font = "bold 11px Arial"; c.fillText("HIGH VOLTAGE", 64, 130); c.fillText("33000 VOLTS", 64, 146);
      });
      plane(g, std("czWarnMat", { map: warnT, roughness: 0.6 }), 0.64, 0.8, x, yP + 1.6, z + 1.03, {});
      plane(g, std("czWarnMat2", { map: warnT, roughness: 0.6 }), 0.64, 0.8, x, yP + 1.6, z - 1.03, { ry: Math.PI });
      cyl(g, M("steelDark"), 0.05, 0.05, 1.5, x + 1.05, yP + 0.9, z + 0.82, 6);
    })(2247.8, 1069.3);
    (function feeder(x, z) {
      const ms = std("czFeeder", { color: 0x7d8a82, roughness: 0.6, metalness: 0.3 });
      box(g, M("concrete"), 1.7, 0.14, 0.8, x, yP + 0.07, z, {});
      box(g, ms, 1.5, 1.55, 0.62, x, yP + 0.14 + 0.775, z, { cast: true });
      box(g, M("steelDark"), 1.6, 0.08, 0.72, x, yP + 1.76, z, {});
      box(g, std("czFeederDoor", { color: 0x8a9990, roughness: 0.55, metalness: 0.35 }), 1.24, 1.25, 0.04, x, yP + 0.95, z + 0.32, {});
      cyl(g, M("kerbYellow"), 0.05, 0.05, 0.2, x + 0.45, yP + 0.95, z + 0.36, 6, { rx: Math.PI / 2 });
    })(2202.6, 1125.6);

    // --- Benches, twin bins, potted plants & crate stacks -----------------------------------
    const slat = std("czBenchSlats", { color: 0x8b5a2b, roughness: 0.8 });
    function bench(x, z, yaw) {
      const bg = new THREE.Group(); bg.position.set(x, yP, z); bg.rotation.y = yaw || 0; g.add(bg);
      box(bg, M("concrete"), 2.6, 0.14, 0.62, 0, 0.52, 0, { cast: true });
      box(bg, M("concrete"), 2.6, 0.55, 0.14, 0, 0.88, -0.3, { rx: -0.14 });
      for (const lx of [-0.95, 0.95]) box(bg, M("concrete"), 0.22, 0.5, 0.56, lx, 0.25, 0, {});
      for (let k = 0; k < 4; k++) box(bg, slat, 2.5, 0.05, 0.115, 0, 0.62, -0.235 + k * 0.155, {});
    }
    bench(2264, 1036.5, 0); bench(2286, 1036.5, 0); bench(2299, 1059, -Math.PI / 2); bench(2177.2, 1121.3, Math.PI); bench(2220.6, 1121.3, Math.PI);
    function bins(x, z) {
      [["czBinG", 0x15803d, -0.48], ["czBinB", 0x1d4ed8, 0.48]].forEach(([nm, col, ox]) => {
        box(g, std(nm, { color: col, roughness: 0.6 }), 0.82, 0.95, 0.72, x + ox, yP + 0.475, z, { cast: true });
        box(g, M("darkMetal"), 0.9, 0.1, 0.8, x + ox, yP + 0.98, z, {});
        box(g, M("tankBlack"), 0.5, 0.12, 0.04, x + ox, yP + 0.72, z + 0.37, {});
      });
    }
    bins(2153.6, 1066.1); bins(2283.6, 1125.4); bins(2256.6, 1069.7);
    function pot(x, z, s) { cyl(g, std("czPot", { color: 0xa14a2a, roughness: 0.85 }), 0.3 * s, 0.22 * s, 0.45 * s, x, yP + 0.225 * s, z, 10); const b = new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 8, 6), M("leafLight")); b.position.set(x, yP + 0.66 * s, z); g.add(b); }
    pot(2141.5, 1065.85, 1.0); pot(2156.6, 1065.85, 0.9); pot(2196.5, 1065.85, 1.0); pot(2185.5, 1126.25, 1.0); pot(2212.5, 1125.9, 0.95); pot(2163.5, 1126.25, 1.0); pot(2281.5, 1126.25, 0.95);
    const crateCols = [0x1d4ed8, 0xb91c1c, 0x15803d, 0xca8a04];
    function crates(x, z, seed) { for (let k = 0; k < 3; k++) box(g, std("czCrateP" + crateCols[(seed + k) % 4], { color: crateCols[(seed + k) % 4], roughness: 0.7 }), 0.92, 0.4, 0.62, x + (k === 1 ? 0.06 : -0.03), yP + 0.2 + k * 0.41, z + (k === 2 ? -0.05 : 0.02), { cast: k === 0 }); }
    crates(2142.8, 1066.0, 0); crates(2150.2, 1066.0, 2); crates(2198.5, 1126.35, 1);
    return g;
  }
  // ---- 14. Collision footprints (2D tile units, pushed into env.buildings) ----
  function colliderSpecs() {
    const specs = [];
    for (const b of BUILDINGS) {
      specs.push({
        key: b.id, name: b.short || b.name, district: "Gandhidham",
        info: b.bays.map(x => x.en).join(" / ") + " — " + (b.supplied ? "supplied record, estimated placement" : "estimated reconstruction"),
        x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1
      });
    }
    // Municipal arch pillars (west side of the roundabout, standing on the footpath / annulus edge)
    for (const pz of [1069.5, 1122.5]) {
      specs.push({
        key: "CHAWLA_ARCH_PILLAR_" + (pz < 1096 ? "N" : "S"), name: "Chawla Chowk Municipal Arch — Pillar", district: "Gandhidham",
        info: "Municipal entrance clock arch pillar (estimated placement)",
        x0: 2214.2, x1: 2217.8, z0: pz - 1.9, z1: pz + 1.9
      });
    }
    // Roundabout island: stepped AABB approximation of a radius-15 circle so a vehicle
    // (collision half-width 5.33 units) clears the visual island kerb on every side.
    const cx = ZONE.road.cx, cz = ZONE.road.cz;
    specs.push({ key: "CHAWLA_ISLAND_CORE", name: "Chawla Chowk Roundabout Island", district: "Gandhidham", info: "Central island — name stone, landscaping and flyover pier. Keep clear.", x0: cx - 14, x1: cx + 14, z0: cz - 5, z1: cz + 5 });
    for (const s of [-1, 1]) {
      const z0 = s > 0 ? cz + 5 : cz - 8, z1 = s > 0 ? cz + 8 : cz - 5;
      specs.push({ key: "CHAWLA_ISLAND_MID_" + (s > 0 ? "S" : "N"), name: "Chawla Chowk Roundabout Island", district: "Gandhidham", info: "Central island — keep clear.", x0: cx - 11.2, x1: cx + 11.2, z0, z1 });
    }
    for (const s of [-1, 1]) {
      const z0 = s > 0 ? cz + 8 : cz - 10.2, z1 = s > 0 ? cz + 10.2 : cz - 8;
      specs.push({ key: "CHAWLA_ISLAND_TIP_" + (s > 0 ? "S" : "N"), name: "Chawla Chowk Roundabout Island", district: "Gandhidham", info: "Central island — keep clear.", x0: cx - 6.4, x1: cx + 6.4, z0, z1 });
    }
    // Chawla Chowk is open at-grade in real life (no flyover bridge over Chawla Chowk)
    return specs;
  }

  function toTileCollider(s, U) {
    return {
      id: s.key, key: s.key, name: s.name, district: s.district, info: s.info,
      tx: s.x0 / U, ty: s.z0 / U, tw: (s.x1 - s.x0) / U, th: (s.z1 - s.z0) / U,
      chawla: true
    };
  }

  // ---- 15. Public build / update ------------------------------------------------
  const DETAIL_DIST = 150, MARKING_DIST = 170;
  let _state = null;

  function build(scene, env) {
    if (_state) return _state;
    const THREE = window.THREE || (scene && scene.constructor && window.THREE);
    if (!THREE) throw new Error("CHAWLA_CHOWK.build: THREE is not available");
    const e = env || {};
    const groundY = e.groundY || function () { return 0.56; };
    const U = e.TILE_3D || 16;
    const kit = makeKit(THREE, { TILE_3D: U, groundY, buildTree3D: e.buildTree3D || (window.GAME_3D_MODELS && window.GAME_3D_MODELS.buildTree3D) || null });
    const root = new THREE.Group(); root.name = "CHAWLA_CHOWK";
    scene.add(root);

    const gw = buildGroundworks(kit, root);
    const island = buildIslandDressing(kit, root, gw);
    const dividers = buildDividers(kit, root, gw);
    const markings = buildMarkings(kit, root, gw);
    const arch = buildArch(kit, root);
    const props = buildProps(kit, root, gw);
    const site = buildSiteProps(kit, root, gw);
    const vendors = buildVendors(kit, root, gw);
    const flyover = null; // Removed: no flyover bridge at Chawla Chowk in real life

    const detailGroups = [], buildingRoots = [];
    BUILDINGS.forEach((b, i) => {
      const built = buildBuilding(kit, b, i);
      const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      built.group.position.set(cx, kit.GY, cz);
      root.add(built.group);
      buildingRoots.push(built.group);
      detailGroups.push(built.detail);
      built.detail.userData.chawlaDetail = true;
    });

    // Colliders: push into the live world array used by index.html physics / HUD.
    const colliders = [];
    if (Array.isArray(e.buildings)) {
      const specs = colliderSpecs();
      const existing = {};
      for (const c of e.buildings) existing[c.id] = true;
      for (const s of specs) {
        if (existing[s.key]) continue;
        const col = toTileCollider(s, U);
        e.buildings.push(col); colliders.push(col);
      }
    }

    // Snapshot for update/statistics
    const s = {
      root, kit, env: { TILE_3D: U, groundY },
      groundworks: gw, island, dividers, markings, arch, props, site, vendors, flyover,
      buildingRoots, detailGroups, marksG: gw.marksG,
      colliders, detailDistance: DETAIL_DIST, markingDistance: MARKING_DIST,
      clockState: { hour12: -1, minute: -1 }, lodState: { detail: null, marks: null },
      _visDetail: null, _visMarks: null
    };
    _state = s;
    // Initial placement + clock + LOD (camera unknown yet; full detail until first update)
    update(null, 0);
    return s;
  }

  // IST clock hands (UTC + 05:30) and distance-based LOD toggles. Safe to call every frame.
  function update(camPos, timeMs) {
    const s = _state; if (!s) return;
    // --- live clock (both faces) ---
    const t = typeof timeMs === "number" ? timeMs : Date.now();
    const ist = new Date(t + 19800000); // +5h30m
    const sec = ist.getUTCSeconds() + ist.getUTCMilliseconds() / 1000;
    const min = ist.getUTCMinutes() + sec / 60;
    const hr = (ist.getUTCHours() % 12) + min / 60;
    const hourAngle = -hr / 12 * Math.PI * 2, minAngle = -min / 60 * Math.PI * 2;
    for (const cp of s.arch.clockPivots) {
      cp.hourP.rotation.z = hourAngle;
      cp.minP.rotation.z = minAngle;
    }
    s.clockState.istHour = ist.getUTCHours(); s.clockState.istMinute = ist.getUTCMinutes();
    // --- LOD from horizontal camera distance to the chowk centre ---
    if (camPos) {
      const dx = camPos.x - ZONE.road.cx, dz = camPos.z - ZONE.road.cz;
      const dist = Math.sqrt(dx * dx + dz * dz);
      const showDetail = dist <= DETAIL_DIST, showMarks = dist <= MARKING_DIST;
      if (showDetail !== s._visDetail) {
        s._visDetail = showDetail;
        for (const d of s.detailGroups) if (d) d.visible = showDetail;
        s.lodState.detail = showDetail;
      }
      if (showMarks !== s._visMarks) {
        s._visMarks = showMarks;
        s.marksG.visible = showMarks;
        s.lodState.marks = showMarks;
      }
      s.lodState.distance = dist;
    }
  }

  function getState() { return _state; }

  function worldPosition(assetId) {
    // Convenience for tooling/tests: current root-space position of a named group.
    const s = _state; if (!s) return null;
    const g = s.root.getObjectByName(assetId);
    if (!g) return null;
    const v = { x: 0, y: 0, z: 0 };
    if (g.getWorldPosition) { const p = g.getWorldPosition(new s.kit.THREE.Vector3()); v.x = p.x; v.y = p.y; v.z = p.z; }
    else { v.x = g.position.x; v.y = g.position.y; v.z = g.position.z; }
    return v;
  }

  return {
    GEO, ZONE, BUILDINGS, OSM_REFS, B001_SUPPLIED, colliderSpecs,
    latLonToEnu, enuToLatLon, enuToGame, gameToEnu, gameToLatLon,
    isGradedTile: function (c, r) { const g = ZONE.groundRect; return c >= g.c0 && c <= g.c1 && r >= g.r0 && r <= g.r1; },
    getManifest,
    build, update, getState, worldPosition,
    LOD: { detailDistanceUnits: DETAIL_DIST, markingDistanceUnits: MARKING_DIST }
  };
})();
