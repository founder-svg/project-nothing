// Game World 2D Map Data — Gandhidham / Adipur / Anjar / Shinay / Kandla
// Coordinate System: 1600 x 1000 world units (approx. 16km x 10km scaled game world, North = -Y / Up)

window.GANDHIDHAM_MAP_DATA = {
  meta: {
    title: "GANDHIDHAM METRO & EAST KUTCH",
    subtitle: "GTA 6-Style 2D Game Map Prototype",
    worldWidth: 1600,
    worldHeight: 1000,
    scaleNote: "100 units = ~1 km | North is UP"
  },

  districts: [
    {
      id: "anjar",
      name: "ANJAR",
      tagline: "Historic Walled Core & GIDC Industrial Belt",
      color: "#ff9e44",
      center: { x: 320, y: 270 },
      bounds: { x: 160, y: 150, w: 320, h: 240 },
      gameplay: "Dense narrow old-town alleys ideal for close-quarters chases, surrounded by GIDC factories and smuggling yards.",
      dangerLevel: "Medium",
      landmarks: ["Anjar Old Town", "Anjar Railway Junction", "GIDC Industrial Estate"]
    },
    {
      id: "adipur",
      name: "ADIPUR",
      tagline: "Planned Twin City & Residential Sectors",
      color: "#32e6ff",
      center: { x: 640, y: 460 },
      bounds: { x: 470, y: 360, w: 310, h: 210 },
      gameplay: "Clean grid neighborhoods, college zones, and Tagore Road straightaways connecting directly into Gandhidham.",
      dangerLevel: "Low-Medium",
      landmarks: ["Rambagh Circle", "Maitri Ground", "Adipur Railway Station", "Tagore Road West"]
    },
    {
      id: "gandhidham",
      name: "GANDHIDHAM",
      tagline: "Commercial Hub, Timber Market & Oslo Circle",
      color: "#ff4fd8",
      center: { x: 980, y: 430 },
      bounds: { x: 780, y: 290, w: 390, h: 260 },
      gameplay: "The urban heart of the map: multi-lane Tagore Road, Oslo Circle, Sector 1–10 grids, and high-value commercial heists.",
      dangerLevel: "High",
      landmarks: ["Oslo Circle", "Gandhidham Railway Station", "Timber & Freight Market", "Sector 1–10 Grid"]
    },
    {
      id: "shinay",
      name: "SHINAY",
      tagline: "Shinay Lake, Rural Outskirts & Off-Road Trails",
      color: "#5ce67e",
      center: { x: 420, y: 740 },
      bounds: { x: 180, y: 600, w: 460, h: 280 },
      gameplay: "Open Kutch scrubland, Shinay Lake reservoir, dirt rally tracks, and escape routes heading southwest toward Mundra.",
      dangerLevel: "Low",
      landmarks: ["Shinay Lake & Dam", "Shinay Village", "Mundra Highway Dirt Shortcut"]
    },
    {
      id: "kandla_port",
      name: "KANDLA PORT",
      tagline: "Deendayal Port Authority, Container Docks & Creeks",
      color: "#ffd166",
      center: { x: 1290, y: 760 },
      bounds: { x: 1030, y: 590, w: 490, h: 350 },
      gameplay: "Restricted high-security docklands with shipping cranes, cargo warehouses, customs gates, and boat escapes into the Gulf of Kutch.",
      dangerLevel: "Very High (Restricted)",
      landmarks: ["Cargo Berths 1–12", "Oil Jetty", "Kandla Creek", "Customs Gate"]
    },
    {
      id: "kandla_airport",
      name: "KANDLA AIRPORT & GALPADAR",
      tagline: "Airfield Runway & NH-41 / NH-8A Interchange",
      color: "#a78bfa",
      center: { x: 1040, y: 155 },
      bounds: { x: 820, y: 70, w: 450, h: 170 },
      gameplay: "Regional airfield for plane/helicopter spawns plus the major NH-41/NH-8A highway interchange leading northeast toward Bhachau.",
      dangerLevel: "High",
      landmarks: ["IXY Runway", "Galpadar Highway Toll", "NH-41 / NH-8A Flyover"]
    }
  ],

  highways: [
    {
      id: "tagore_road",
      name: "Tagore Road (Gandhidham–Adipur Axis)",
      type: "arterial",
      points: [[480, 470], [640, 465], [785, 450], [960, 440], [1120, 425]]
    },
    {
      id: "nh_41_8a",
      name: "NH-41 / NH-8A Expressway",
      type: "highway",
      points: [[1180, 620], [1150, 440], [1190, 270], [1340, 140], [1560, 40]]
    },
    {
      id: "anjar_adipur_hwy",
      name: "Anjar–Adipur Highway (SH-42)",
      type: "highway",
      points: [[80, 210], [290, 270], [450, 370], [580, 455]]
    },
    {
      id: "anjar_gandhidham_bypass",
      name: "Anjar–Galpadar–Gandhidham Link",
      type: "highway",
      points: [[320, 270], [640, 230], [940, 210], [1190, 270]]
    },
    {
      id: "shinay_mundra_road",
      name: "Adipur–Shinay–Mundra Road",
      type: "highway",
      points: [[580, 465], [510, 600], [420, 720], [250, 840], [70, 950]]
    },
    {
      id: "port_freight_corridor",
      name: "Kandla Port Freight Corridor",
      type: "highway",
      points: [[960, 440], [1070, 560], [1180, 620], [1280, 720], [1340, 820]]
    },
    {
      id: "shinay_offroad_loop",
      name: "Shinay Lake Off-Road Rally Trail",
      type: "dirt",
      points: [[310, 670], [360, 760], [470, 790], [560, 710], [490, 640]]
    },
    {
      id: "shinay_kandla_coastal",
      name: "Shinay–Kidana–Port Backroad",
      type: "dirt",
      points: [[560, 710], [760, 690], [940, 640], [1120, 670]]
    }
  ],

  railways: [
    {
      id: "main_rail",
      name: "Kutch Broad-Gauge Line (Anjar–Adipur–Gandhidham–Port)",
      points: [[60, 255], [310, 295], [560, 420], [790, 405], [990, 390], [1220, 320], [1540, 110]]
    },
    {
      id: "port_rail_spur",
      name: "Kandla Port Cargo Rail Spur",
      points: [[990, 390], [1120, 530], [1240, 700], [1310, 790]]
    }
  ],

  pois: [
    { id: "sh_gandhidham", name: "Oslo Safehouse", type: "safehouse", district: "gandhidham", x: 890, y: 415, desc: "Penthouse apartment near Oslo Circle with 2-car garage." },
    { id: "sh_adipur", name: "Adipur Villa Safehouse", type: "safehouse", district: "adipur", x: 615, y: 495, desc: "Quiet suburban safehouse in Adipur Sector." },
    { id: "sh_anjar", name: "Anjar Courtyard Safehouse", type: "safehouse", district: "anjar", x: 300, y: 245, desc: "Historic haveli hideout in Old Anjar." },
    { id: "sh_shinay", name: "Shinay Lake Cabin", type: "safehouse", district: "shinay", x: 465, y: 695, desc: "Lakeside off-grid stash house." },

    { id: "ammu_gdm", name: "Ammu-Nation (Gandhidham)", type: "weapon", district: "gandhidham", x: 1030, y: 460, desc: "Primary weapons & armor dealer." },
    { id: "ammu_anjar", name: "Ammu-Nation (GIDC Anjar)", type: "weapon", district: "anjar", x: 395, y: 310, desc: "Industrial black-market arms shop." },

    { id: "gar_gdm", name: "Tagore Customs Garage", type: "garage", district: "gandhidham", x: 820, y: 455, desc: "Vehicle tuning, respray & wanted-level clear." },
    { id: "gar_adipur", name: "Adipur Mod Shop", type: "garage", district: "adipur", x: 560, y: 440, desc: "Street tuner & repair bay." },

    { id: "heist_port", name: "Kandla Container Heist", type: "heist", district: "kandla_port", x: 1320, y: 745, desc: "Major dockyard heist: intercept smuggled cargo at Berth 7." },
    { id: "heist_airport", name: "IXY Airfield Raid", type: "heist", district: "kandla_airport", x: 1035, y: 145, desc: "Steal a twin-prop aircraft from the Kandla runway." },

    { id: "race_shinay", name: "Shinay Dam Dirt Circuit", type: "race", district: "shinay", x: 410, y: 760, desc: "4x4 & dirtbike off-road time trial around Shinay Lake." },
    { id: "race_tagore", name: "Tagore Midnight Sprint", type: "race", district: "adipur", x: 710, y: 460, desc: "High-speed street race from Adipur to Oslo Circle." }
  ]
};
