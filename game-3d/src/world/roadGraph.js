// Authoritative road network graph (meters) & unified POI catalog aligned with map-2d/map-data.js.
import { TILE_M } from "../core/config.js";

export const POI_STYLE = {
  safehouse: { color: "#5ce67e", hex: 0x5ce67e, icon: "H", label: "Safehouse" },
  weapon: { color: "#ff5c7a", hex: 0xff5c7a, icon: "W", label: "Ammu-Nation" },
  garage: { color: "#32e6ff", hex: 0x32e6ff, icon: "G", label: "Mod Garage" },
  heist: { color: "#ffb84d", hex: 0xffb84d, icon: "$", label: "Heist / Raid" },
  race: { color: "#ff4fd8", hex: 0xff4fd8, icon: "R", label: "Street / Dirt Race" }
};

// All 12 POIs from map-2d/map-data.js calibrated to the 240x135 tilemap (dry, accessible coordinates).
const RAW_POIS = [
  { id: "sh_gandhidham", name: "Oslo Safehouse", type: "safehouse", district: "Gandhidham", c: 138, r: 62, desc: "Penthouse apartment near Oslo Circle with 2-car garage." },
  { id: "sh_adipur", name: "Adipur Villa Safehouse", type: "safehouse", district: "Adipur", c: 96, r: 78, desc: "Quiet suburban safehouse in Adipur Sector." },
  { id: "sh_anjar", name: "Anjar Courtyard Safehouse", type: "safehouse", district: "Anjar", c: 42, r: 42, desc: "Historic haveli hideout in Old Anjar." },
  { id: "sh_shinay", name: "Shinay Lake Cabin", type: "safehouse", district: "Shinay", c: 73, r: 94, desc: "Lakeside off-grid stash house overlooking Shinay Lake." },

  { id: "ammu_gdm", name: "Ammu-Nation (Gandhidham)", type: "weapon", district: "Gandhidham", c: 154, r: 66, desc: "Primary weapons & armor dealer." },
  { id: "ammu_anjar", name: "Ammu-Nation (GIDC Anjar)", type: "weapon", district: "GIDC", c: 75, r: 34, desc: "Industrial black-market arms shop." },

  { id: "gar_gdm", name: "Tagore Customs Garage", type: "garage", district: "Gandhidham", c: 126, r: 66, desc: "Vehicle tuning, respray & wanted-level clear." },
  { id: "gar_adipur", name: "Adipur Mod Shop", type: "garage", district: "Adipur", c: 84, r: 66, desc: "Street tuner & repair bay." },

  { id: "heist_port", name: "Kandla Container Heist", type: "heist", district: "Kandla Port", c: 164, r: 92, desc: "Major dockyard heist: intercept smuggled cargo at Berth 7." },
  { id: "heist_airport", name: "IXY Airfield Raid", type: "heist", district: "Kandla Airport", c: 132, r: 37, desc: "Steal a twin-prop aircraft from the Kandla runway." },

  { id: "race_shinay", name: "Shinay Dam Dirt Circuit", type: "race", district: "Shinay", c: 72, r: 105, desc: "4x4 & dirtbike off-road time trial around Shinay Lake." },
  { id: "race_tagore", name: "Tagore Midnight Sprint", type: "race", district: "Adipur", c: 104, r: 68, desc: "High-speed street race from Adipur to Oslo Circle." }
];

function tilesToMeters(pts) {
  return pts.map(([c, r]) => ({ x: c * TILE_M, z: r * TILE_M, c, r }));
}

export function createRoadGraph(world, collision = null) {
  const vp = world.VECTOR_PATHS;

  const roads = [
    { id: "tagore_road", name: "Tagore Road", kind: "arterial", width: 22, points: tilesToMeters(vp.tagoreRoad) },
    { id: "nh41_highway", name: "NH-41 / NH-8A Expressway", kind: "highway", width: 18, points: tilesToMeters(vp.nh41Highway) },
    { id: "anjar_adipur_road", name: "Anjar–Adipur–Shinay Hwy", kind: "highway", width: 14, points: tilesToMeters(vp.anjarAdipurRoad) }
  ];

  const railways = [
    { id: "rail_loop", name: "Kutch Broad-Gauge Line", points: tilesToMeters(vp.railLoop) },
    { id: "port_rail_spur", name: "Kandla Port Cargo Spur", points: tilesToMeters(vp.portRailSpur) }
  ];

  // Build straight navigable graph segments (ready for M5 Traffic AI & M10 A* GPS routing)
  const nodes = [];
  const edges = [];
  for (const road of roads) {
    let prevNodeId = null;
    for (let i = 0; i < road.points.length; i++) {
      const p = road.points[i];
      const nodeId = `${road.id}_${i}`;
      nodes.push({ id: nodeId, roadId: road.id, x: p.x, z: p.z });
      if (prevNodeId !== null) {
        const prev = nodes[nodes.length - 2];
        const length = Math.hypot(p.x - prev.x, p.z - prev.z);
        edges.push({ from: prevNodeId, to: nodeId, roadId: road.id, kind: road.kind, width: road.width, length });
      }
      prevNodeId = nodeId;
    }
  }

  // Convert POIs to unified meter coords and snap onto nearest dry land outside buildings
  const pois = RAW_POIS.map(p => {
    let x = p.c * TILE_M;
    let z = p.r * TILE_M;
    if (collision) {
      [x, z] = collision.findSafeLandNear(x, z, 2.2, 8);
    }
    return { ...p, x, z, style: POI_STYLE[p.type] };
  });

  function nearestRoadPoint(wx, wz) {
    let best = null;
    let bestDistSq = Infinity;
    for (const road of roads) {
      for (let i = 0; i < road.points.length - 1; i++) {
        const a = road.points[i];
        const b = road.points[i + 1];
        const vx = b.x - a.x;
        const vz = b.z - a.z;
        const lenSq = vx * vx + vz * vz;
        const t = lenSq > 0 ? Math.max(0, Math.min(1, ((wx - a.x) * vx + (wz - a.z) * vz) / lenSq)) : 0;
        const px = a.x + vx * t;
        const pz = a.z + vz * t;
        const dSq = (wx - px) * (wx - px) + (wz - pz) * (wz - pz);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          best = { roadId: road.id, roadName: road.name, x: px, z: pz, dist: Math.sqrt(dSq) };
        }
      }
    }
    return best;
  }

  function snapPt(x, z, radius = 2.6) {
    if (!collision) return { x, z };
    if (!collision.isBlocked(x, z, radius)) return { x, z };
    const [sx, sz] = collision.findSafeLandNear(x, z, radius, 6);
    return { x: sx, z: sz };
  }

  function buildCircularLoop(cx, cz, radius, segments = 12, clockwise = true) {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const t = clockwise ? i / segments : -i / segments;
      const a = t * Math.PI * 2;
      const p = snapPt(cx + Math.cos(a) * radius, cz + Math.sin(a) * radius, 2.8);
      pts.push(p);
    }
    return pts;
  }

  function buildRectLoop(c0, r0, c1, r1, laneOffM = 4.2) {
    // Clockwise perimeter (+X right, +Z down => inner block stays on driver's RIGHT = Indian left-hand traffic!)
    const x0 = c0 * TILE_M - laneOffM;
    const x1 = c1 * TILE_M + laneOffM;
    const z0 = r0 * TILE_M - laneOffM;
    const z1 = r1 * TILE_M + laneOffM;
    return [
      { x: x0, z: z0 },
      { x: (x0 + x1) * 0.5, z: z0 },
      { x: x1, z: z0 },
      { x: x1, z: (z0 + z1) * 0.5 },
      { x: x1, z: z1 },
      { x: (x0 + x1) * 0.5, z: z1 },
      { x: x0, z: z1 },
      { x: x0, z: (z0 + z1) * 0.5 }
    ].map(p => snapPt(p.x, p.z, 2.6));
  }

  function buildOsloRoundaboutWaypoints(radius = 15.5, segments = 16) {
    const cx = 144 * TILE_M;
    const cz = 68 * TILE_M;
    const pts = [];
    // Clockwise looking from above = true Indian left-hand roundabout circulation (central island stays on driver's RIGHT)
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push({ x: cx + Math.cos(a) * radius, z: cz + Math.sin(a) * radius });
    }
    return pts;
  }

  // Authoritative Tagore Road geometry & Indian left-hand traffic loops
  const tagoreZ = 68 * TILE_M;
  const laneOff = 5.8;
  const osloX = 144 * TILE_M;
  const anjarCx = vp.anjarCenter[0] * TILE_M;
  const anjarCz = vp.anjarCenter[1] * TILE_M;

  // Signalized intersections along Tagore Road (EW traffic stops cleanly before stopLineDist on Red/Yellow)
  const intersections = [
    {
      id: "adipur_tagore_jct",
      name: "Adipur Gandhi Samadhi Jn",
      x: 104 * TILE_M,
      z: tagoreZ,
      boxHalfX: 11.5,
      boxHalfZ: 13.0,
      stopLineDist: 16.5,
      crosswalkOffset: 14.5,
      cycleOffset: 0,
      greenEW: 12,
      yellowEW: 2.5,
      allRed: 1.5,
      greenNS: 8,
      yellowNS: 2.0
    },
    {
      id: "sector_market_jct",
      name: "Sector Market / Tagore Jn",
      x: 132 * TILE_M,
      z: tagoreZ,
      boxHalfX: 11.5,
      boxHalfZ: 13.0,
      stopLineDist: 16.5,
      crosswalkOffset: 14.5,
      cycleOffset: 11,
      greenEW: 11,
      yellowEW: 2.5,
      allRed: 1.5,
      greenNS: 8.5,
      yellowNS: 2.0
    },
    {
      id: "banking_circle_jct",
      name: "Banking Circle / Market Jn",
      x: 152 * TILE_M,
      z: tagoreZ,
      boxHalfX: 11.5,
      boxHalfZ: 13.0,
      stopLineDist: 16.5,
      crosswalkOffset: 14.5,
      cycleOffset: 6,
      greenEW: 11.5,
      yellowEW: 2.5,
      allRed: 1.5,
      greenNS: 8,
      yellowNS: 2.0
    }
  ];

  // Oslo Circle roundabout yield-to-circulating zone
  const roundaboutZone = {
    id: "oslo_roundabout",
    x: osloX,
    z: tagoreZ,
    innerR: 9.2,
    outerR: 22.0,
    entryR: 30.0
  };

  // Multi-district traffic loops across Gandhidham, Adipur, Anjar, GIDC & Shinay
  const trafficLoops = [
    {
      id: "oslo_roundabout",
      district: "Gandhidham",
      speedLimit: 11,
      points: buildOsloRoundaboutWaypoints(15.5, 16)
    },
    {
      id: "tagore_corridor",
      district: "Gandhidham",
      speedLimit: 18,
      // Eastbound north lane -> Oslo north curve -> Eastbound to flyover underpass -> U-turn loop -> Westbound south lane -> Adipur return
      points: [
        { x: 76 * TILE_M, z: tagoreZ - laneOff },
        { x: 104 * TILE_M, z: tagoreZ - laneOff },
        { x: 112 * TILE_M, z: tagoreZ - laneOff },
        { x: 132 * TILE_M, z: tagoreZ - laneOff },
        { x: 138 * TILE_M, z: tagoreZ - laneOff },
        { x: 142.4 * TILE_M, z: tagoreZ - 14.2 },
        { x: 144 * TILE_M, z: tagoreZ - 15.5 },
        { x: 145.6 * TILE_M, z: tagoreZ - 14.2 },
        { x: 148 * TILE_M, z: tagoreZ - laneOff },
        { x: 152 * TILE_M, z: tagoreZ - laneOff },
        { x: 173 * TILE_M, z: tagoreZ - laneOff },
        { x: 174.5 * TILE_M, z: tagoreZ },
        { x: 173 * TILE_M, z: tagoreZ + laneOff },
        { x: 152 * TILE_M, z: tagoreZ + laneOff },
        { x: 148 * TILE_M, z: tagoreZ + laneOff },
        { x: 145.6 * TILE_M, z: tagoreZ + 14.2 },
        { x: 144 * TILE_M, z: tagoreZ + 15.5 },
        { x: 142.4 * TILE_M, z: tagoreZ + 14.2 },
        { x: 138 * TILE_M, z: tagoreZ + laneOff },
        { x: 132 * TILE_M, z: tagoreZ + laneOff },
        { x: 112 * TILE_M, z: tagoreZ + laneOff },
        { x: 104 * TILE_M, z: tagoreZ + laneOff },
        { x: 76 * TILE_M, z: tagoreZ + laneOff },
        { x: 75 * TILE_M, z: tagoreZ }
      ]
    },
    {
      id: "adipur_sector_loop",
      district: "Adipur",
      speedLimit: 14,
      points: buildRectLoop(78, 56, 102, 74, 4.0)
    },
    {
      id: "anjar_ring_loop",
      district: "Anjar",
      speedLimit: 12,
      points: buildCircularLoop(anjarCx, anjarCz, 12 * TILE_M, 14, true)
    },
    {
      id: "gidc_industrial_loop",
      district: "GIDC",
      speedLimit: 15,
      points: buildRectLoop(71, 25, 85, 37, 3.8)
    },
    {
      id: "shinay_dam_loop",
      district: "Shinay",
      speedLimit: 14,
      points: buildRectLoop(73, 98, 82, 110, 3.2)
    }
  ];

  // Brick footpath sidewalk lanes flanking Tagore Road (outside kerbs, ±14.2m)
  const sidewalkPaths = [
    { id: "tagore_north_walk", district: "Gandhidham", z: tagoreZ - 14.2, minX: 77 * TILE_M, maxX: 140 * TILE_M },
    { id: "tagore_south_walk", district: "Gandhidham", z: tagoreZ + 14.2, minX: 77 * TILE_M, maxX: 140 * TILE_M },
    { id: "tagore_east_north_walk", district: "Gandhidham", z: tagoreZ - 14.2, minX: 147 * TILE_M, maxX: 174 * TILE_M },
    { id: "tagore_east_south_walk", district: "Gandhidham", z: tagoreZ + 14.2, minX: 147 * TILE_M, maxX: 174 * TILE_M }
  ];

  // Signal-controlled north-south crosswalks across Tagore Road at each signalized intersection
  const crosswalks = intersections.map(jct => ({
    id: `${jct.id}_xwalk`,
    intersectionId: jct.id,
    x: jct.x,
    northZ: tagoreZ - 14.2,
    southZ: tagoreZ + 14.2,
    halfWidth: 2.2
  }));

  // Multi-district pedestrian patrol zones (used to populate & recycle pedestrians around the player)
  const pedZones = [
    { id: "oslo_plaza", district: "Gandhidham", kind: "ring", cx: osloX, cz: tagoreZ, r: 21.0, spread: 1.5, weight: 3 },
    { id: "gdm_market_north", district: "Gandhidham", kind: "box", cx: 149 * TILE_M, cz: 62 * TILE_M, rx: 14 * TILE_M, rz: 4 * TILE_M, weight: 2 },
    { id: "gdm_sector_south", district: "Gandhidham", kind: "box", cx: 132 * TILE_M, cz: 74 * TILE_M, rx: 14 * TILE_M, rz: 4 * TILE_M, weight: 2 },
    { id: "adipur_center", district: "Adipur", kind: "box", cx: 92 * TILE_M, cz: 64 * TILE_M, rx: 14 * TILE_M, rz: 10 * TILE_M, weight: 2 },
    { id: "anjar_old_town", district: "Anjar", kind: "ring", cx: anjarCx, cz: anjarCz, r: 9.5 * TILE_M, spread: 14, weight: 2 },
    { id: "gidc_frontage", district: "GIDC", kind: "box", cx: 77 * TILE_M, cz: 34 * TILE_M, rx: 9 * TILE_M, rz: 5 * TILE_M, weight: 1 },
    { id: "shinay_promenade", district: "Shinay", kind: "box", cx: 74 * TILE_M, cz: 100 * TILE_M, rx: 6 * TILE_M, rz: 9 * TILE_M, weight: 1 },
    { id: "kandla_port_apron", district: "Kandla Port", kind: "box", cx: 164 * TILE_M, cz: 92 * TILE_M, rx: 9 * TILE_M, rz: 5 * TILE_M, weight: 1 }
  ];

  return {
    roads,
    railways,
    nodes,
    edges,
    pois,
    intersections,
    roundaboutZone,
    trafficLoops,
    sidewalkPaths,
    crosswalks,
    pedZones,
    anjarCenter: { x: anjarCx, z: anjarCz },
    nearestRoadPoint
  };
}
