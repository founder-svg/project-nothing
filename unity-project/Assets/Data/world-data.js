// Gandhidham Metro 3D — Extended 240x135 (16:9) Island Tilemap & Real-World Landmarks
// Exact 1-to-1 layout matching island_map.jpg across all districts

window.GAME_WORLD = (function () {
  const COLS = 240;
  const ROWS = 135;
  const TILE_SIZE = 48;

  // Tile IDs:
  // 0: Kutch Arid Sand/Earth, 1: Grass/Park, 2: Ocean/Lake/Creek Water, 3: Dirt Trail,
  // 4: City Road, 5: Highway, 6: Concrete/Tarmac/Dock, 7: Railway, 8: Coastal Beach Sand
  const tiles = Array.from({ length: ROWS }, () => new Uint8Array(COLS));

  function fillRect(c0, r0, w, h, type) {
    const c1 = Math.min(COLS, Math.round(c0 + w));
    const r1 = Math.min(ROWS, Math.round(r0 + h));
    for (let r = Math.max(0, Math.round(r0)); r < r1; r++) {
      for (let c = Math.max(0, Math.round(c0)); c < c1; c++) {
        tiles[r][c] = type;
      }
    }
  }

  function drawLine(c0, r0, c1, r1, type, width = 1) {
    const steps = Math.max(Math.abs(c1 - c0), Math.abs(r1 - r0)) * 2 + 1;
    const half = Math.floor(width / 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const c = Math.round(c0 + (c1 - c0) * t);
      const r = Math.round(r0 + (r1 - r0) * t);
      fillRect(c - half, r - half, width, width, type);
    }
  }

  function drawPolyline(pts, type, width = 1) {
    for (let i = 0; i < pts.length - 1; i++) {
      drawLine(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], type, width);
    }
  }

  // 1. Ocean Perimeter (Surrounded by Arabian Sea & Gulf of Kutch on ALL sides)
  fillRect(0, 0, COLS, ROWS, 2);

  // Sculpt the exact East Kutch Island Silhouette from island_map.jpg
  for (let r = 9; r < 126; r++) {
    for (let c = 18; c < 222; c++) {
      const nx = (c - 118) / 100;
      const ny = (r - 66) / 57;
      const coastNoise =
        Math.sin(c * 0.14) * 0.045 +
        Math.cos(r * 0.19) * 0.045 +
        Math.sin((c - r) * 0.09) * 0.03;

      // Carve Northern Bay west of Kandla Airport (c ~ 90..115, r < 22)
      const northBay = (c > 82 && c < 118 && r < 24) ? 0.18 * (1 - r / 24) : 0;
      // Carve West-Central Bay between Anjar & Shinay (c < 34, r 58..82)
      const westBay = (c < 34 && r > 56 && r < 82) ? 0.14 : 0;
      // Carve Southern Gulf Delta & Kandla Port Bay
      const southEastBay = (c > 142 && r > 94) ? 0.25 : 0;
      const eastInlet = (c > 186 && r > 66) ? 0.28 : 0;
      // Extend Northeast Headland (c 180..216, r 28..62)
      const neBonus = (c > 175 && c < 218 && r > 22 && r < 62) ? -0.18 : 0;
      // Extend Southwest Shinay Cape (c 26..66, r 90..120)
      const swBonus = (c > 24 && c < 68 && r > 86 && r < 122) ? -0.15 : 0;

      if (nx * nx * 0.92 + ny * ny * 1.02 + coastNoise + northBay + westBay + southEastBay + eastInlet + neBonus + swBonus <= 0.95) {
        tiles[r][c] = 0;
      }
    }
  }

  // Creeks & Estuaries matching island_map.jpg
  const creeks = [
    [[96, 15], [96, 26], [92, 37], [98, 48]],                         // North Creek between GIDC & Airport
    [[118, 123], [116, 108], [110, 94], [112, 74]],                   // Central Estuary South of Adipur/Gandhidham
    [[122, 108], [134, 114], [142, 121]],                             // Southern Delta Fork
    [[182, 76], [190, 68], [202, 58]],                                // East Creek above Kandla Port
    [[26, 62], [44, 60], [64, 58]]                                    // Western Creek between Anjar & Shinay
  ];
  for (const cr of creeks) drawPolyline(cr, 2, 2);

  // Carve Kandla Port Harbor Basin & 4 Concrete Pier Jetties (SE)
  fillRect(146, 84, 48, 30, 6); // Port industrial apron
  fillRect(156, 98, 28, 18, 2); // Deep-water harbor basin
  fillRect(178, 106, 20, 12, 2); // Harbor entrance channel to Gulf of Kutch
  // Protruding concrete container berths inside harbor
  drawLine(158, 97, 162, 105, 6, 3);
  drawLine(166, 96, 170, 104, 6, 3);
  drawLine(174, 96, 178, 104, 6, 3);
  drawLine(158, 113, 165, 110, 6, 3);
  drawLine(168, 115, 175, 112, 6, 3);

  // Shinay Lake (SW, centered at 62, 97)
  for (let r = 89; r <= 105; r++) {
    for (let c = 54; c <= 70; c++) {
      const dx = (c - 62) / 8;
      const dy = (r - 97) / 7;
      if (dx * dx + dy * dy <= 1.0 + Math.sin(c * 0.6) * 0.16) tiles[r][c] = 2;
    }
  }

  // Coastal Beach Sand (Tile 8) wherever land borders ocean
  const snap = tiles.map(row => new Uint8Array(row));
  for (let r = 1; r < ROWS - 1; r++) {
    for (let c = 1; c < COLS - 1; c++) {
      if (snap[r][c] === 0) {
        let nearWater = false;
        for (let dr = -1; dr <= 1 && !nearWater; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (snap[r + dr][c + dc] === 2) { nearWater = true; break; }
          }
        }
        if (nearWater) tiles[r][c] = 8;
      }
    }
  }

  // 2. Green Parks & Townships matching real-world layout
  fillRect(150, 47, 10, 8, 1);   // Sector 13 Park (Gandhidham NE)
  fillRect(111, 63, 7, 10, 1);   // Gandhi Samadhi Garden (Adipur-Gandhidham border)
  fillRect(82, 60, 8, 8, 1);     // Maitri Ground (Adipur)
  fillRect(50, 85, 26, 22, 1);   // Shinay greenery around lake
  // Re-carve Shinay Lake water inside the lakeside park greenery
  for (let r = 89; r <= 105; r++) {
    for (let c = 54; c <= 70; c++) {
      const dx = (c - 62) / 8;
      const dy = (r - 97) / 7;
      if (dx * dx + dy * dy <= 1.0 + Math.sin(c * 0.6) * 0.16) tiles[r][c] = 2;
    }
  }
  // Neem tree corridor along Tagore Road (Gandhidham commercial zone)
  for (let r = 60; r <= 78; r++) {
    for (let c = 72; c <= 88; c++) {
      tiles[r][c] = 1;
    }
  }
  // Grove cluster near Gandhi Samadhi
  for (let r = 62; r <= 70; r++) {
    for (let c = 110; c <= 120; c++) {
      tiles[r][c] = 1;
    }
  }
  fillRect(166, 78, 12, 6, 1);  // Gopalpuri Port Green Belt
  fillRect(42, 34, 6, 6, 1);    // Jesal Toral Park (Anjar)

  // 3. Concrete Zones: GIDC, Kandla Airport Angled Tarmac, Shinay Pier
  fillRect(67, 21, 22, 20, 6);  // Anjar GIDC Industrial Estate
  drawLine(116, 38, 164, 26, 6, 6); // Angled Kandla Airport (IXY) Runway & Apron
  drawLine(128, 41, 156, 34, 6, 4); // Airport Terminal & Taxiway Apron
  drawLine(64, 110, 56, 121, 6, 2); // Shinay Arabian Sea Pier

  // 4. Highways (Type 5) matching island_map.jpg & Google Maps satellite
  // Tagore Road (Adipur -> Gandhi Samadhi -> Gandhidham -> Oslo Circle -> NH-41)
  // Oslo Circle at tiled position 144,68 with 3-lane roundabout
  const tagoreRoad = [[72, 68], [144, 68], [178, 68]];
  // Oslo Circle roundabout (inner radius)
  const osloCircle = [[144, 68], [149, 65], [144, 62], [139, 65], [144, 68]];
  // NH-41 / NH-8A Expressway (Anjar -> GIDC -> North of Airport -> East Gandhidham -> Kandla Port)
  const nh41Highway = [
    [45, 38], [68, 42], [90, 42], [108, 28], [136, 17],
    [168, 16], [186, 26], [185, 50], [178, 68], [164, 88], [148, 102]
  ];
  // Anjar -> Adipur -> Shinay (skirting east shore of Shinay Lake) -> Coastal Road
  const anjarAdipurRoad = [[45, 38], [58, 52], [72, 68], [73, 84], [73, 98], [67, 109], [42, 112]];
  drawPolyline(tagoreRoad, 5, 3);
  drawPolyline(osloCircle, 5, 4, [8, 8]); // Oslo Circle roundabout with dashed pattern
  drawPolyline(nh41Highway, 5, 3);
  drawPolyline(anjarAdipurRoad, 5, 2);

  // 5. City Street Grids (Type 4)
  // Anjar Radial Ring Roads (centered at 45, 38)
  const anjarCenter = [45, 38];
  for (const rad of [6, 12, 18]) {
    for (let deg = 0; deg < 360; deg += 10) {
      const a1 = (deg * Math.PI) / 180;
      const a2 = ((deg + 10) * Math.PI) / 180;
      drawLine(
        anjarCenter[0] + Math.cos(a1) * rad, anjarCenter[1] + Math.sin(a1) * rad,
        anjarCenter[0] + Math.cos(a2) * rad, anjarCenter[1] + Math.sin(a2) * rad,
        4, 1
      );
    }
  }
  for (let spoke = 0; spoke < 10; spoke++) {
    const a = (spoke / 10) * Math.PI * 2;
    drawLine(anjarCenter[0], anjarCenter[1], anjarCenter[0] + Math.cos(a) * 19, anjarCenter[1] + Math.sin(a) * 19, 4, 1);
  }

  // GIDC Streets
  for (let c = 68; c <= 88; c += 5) drawLine(c, 22, c, 40, 4, 1);
  for (let r = 22; r <= 40; r += 5) drawLine(68, r, 88, r, 4, 1);

  // Adipur Grid (c = 70..106, r = 52..86)
  for (let c = 72; c <= 106; c += 6) drawLine(c, 52, c, 86, 4, 1);
  for (let r = 52; r <= 86; r += 6) drawLine(72, r, 106, r, 4, 1);

  // Gandhidham Sectors 1,2,13,4,5,7,9,10,15 (c = 118..176, r = 46..86)
  for (let c = 118; c <= 176; c += 7) drawLine(c, 46, c, 86, 4, 1);
  for (let r = 46; r <= 86; r += 7) drawLine(118, r, 176, r, 4, 1);

  // Shinay Village Streets
  for (let c = 70; c <= 84; c += 5) drawLine(c, 98, c, 112, 4, 1);
  for (let r = 98; r <= 112; r += 5) drawLine(70, r, 84, r, 4, 1);

  // 6. Dirt Off-Road Trails (Type 3)
  const dirtTrails = [
    [[24, 52], [38, 72], [46, 94], [42, 112]],
    [[86, 106], [104, 100], [122, 96], [142, 102]],
    [[188, 36], [204, 44], [206, 56]]
  ];
  for (const dt of dirtTrails) drawPolyline(dt, 3, 2);

  // 7. Railway Loop & Kandla Port Spur (Type 7) matching island_map.jpg
  const railLoop = [
    [54, 46], [76, 46], [110, 44], [168, 44], [178, 52],
    [178, 74], [164, 88], [136, 90], [88, 90], [68, 80], [64, 62], [54, 46]
  ];
  const portRailSpur = [[164, 88], [186, 92], [194, 102]];
  drawPolyline(railLoop, 7, 1);
  drawPolyline(portRailSpur, 7, 1);

  // 8. Real-World Redesigned 3D Buildings & Landmarks (Aligned to 240x135)
  const buildings = [
    // --- GANDHIDHAM ---
    {
      id: "oslo_cinema", name: "Oslo Cinema & Circle", district: "Gandhidham",
      tx: 161, ty: 61, tw: 5, th: 3, height: 24, style: "cinema",
      roofColor: "#f1f5f9", wallColor: "#e2e8f0", accent: "#ff4fd8",
      info: "Historic Gandhidham theater beside Oslo Circle & Oslo Overbridge."
    },
    {
      id: "the_elysian",
      name: "THE ELYSIAN",
      district: "Gandhidham",
      tx: 155, ty: 63, tw: 4, th: 3, height: 18, style: "glb_elysian",
      roofColor: "#1f2937", wallColor: "#6ea6d8", accent: "#d9c59a",
      lat: 23.0725, lng: 70.1338,
      verification: "approximate_near_oslo_bridge",
      info: "THE ELYSIAN � premium blue-glass commercial landmark near Oslo Circle/Overbridge. Distinctive reflective curtain-wall facade, charcoal framing, beige concrete bands, rooftop THE ELYSIAN signage. Placed near Oslo Bridge as requested; coordinates marked approximate pending field verification."
    },
    // (The former generic chawla_chowk_arch / market_clock_arch placeholders were removed; the detailed
    //  Chawla Chowk reconstruction, including its municipal clock arch, now lives in chawla-chowk.js.)
    {
      id: "banking_circle", name: "Banking Circle Plaza", district: "Gandhidham",
      tx: 149, ty: 61, tw: 5, th: 4, height: 24, style: "indian_market",
      roofColor: "#cbd5e1", wallColor: "#d8d0c1", accent: "#32e6ff",
      info: "3–4 story commercial concrete complex with recessed chhajja sunshades, iron balcony railings, AC outdoor units, ground-floor rolling shutters. Rain-streaked plaster, dark damp parapet staining, slate shutters. GANDHI MARKET ELECTRONICS, BANKING CIRCLE bilingual boards, rooftop billboards & Sintex tanks."
    },
    {
      id: "gdm_station", name: "Gandhidham Railway Station (GIMB)", district: "Gandhidham",
      tx: 134, ty: 42, tw: 8, th: 3, height: 20, style: "station",
      roofColor: "#7c2d12", wallColor: "#f3efe6", accent: "#ffb84d",
      info: "Mid-century linear RCC station with 4-pillar entrance portico (porte-cochère), ribbon windows, tall clock tower, curved corrugated broad-gauge platform canopy. GANDHIDHAM JN red/yellow Indian Railways tri-lingual board."
    },
    {
      id: "gmc_townhall", name: "Gandhidham Municipal Corp (GMC)", district: "Gandhidham",
      tx: 149, ty: 73, tw: 5, th: 4, height: 22, style: "civic",
      roofColor: "#1e3a8a", wallColor: "#f5e6cc", accent: "#60a5fa",
      info: "Multi-wing civic concrete administrative hall with shaded verandah, deep chhajja eaves, rooftop flag/parapet. GANDHIDHAM MUNICIPAL CORP civic fascia, courtyard trees."
    },
    {
      id: "sterling_hospital", name: "Sterling Hospital", district: "Gandhidham",
      tx: 162, ty: 49, tw: 5, th: 4, height: 24, style: "hospital",
      roofColor: "#e2e8f0", wallColor: "#f1f5f9", accent: "#ef4444",
      info: "Multi-specialty hospital with rooftop helipad."
    },
    {
      id: "swaminarayan_temple", name: "Swaminarayan Temple (Gandhidham)", district: "Gandhidham",
      tx: 120, ty: 54, tw: 5, th: 4, height: 22, style: "glb_swaminarayan",
      roofColor: "#fef3c7", wallColor: "#e7d3b0", accent: "#b45309",
      info: "Elevated sandstone plinth, pillared mandapa porch, carved multi-tiered shikhara spires & golden kalash finials. Warm carved Kutch sandstone, terracotta-amber spires, gold accent. Temple entrance toran & stone steps."
    },
    {
      id: "sector_2_market", name: "Sector 2 Commercial Plaza", district: "Gandhidham",
      tx: 133, ty: 48, tw: 5, th: 4, height: 18, style: "indian_market",
      roofColor: "#e2e8f0", wallColor: "#dfd5c2", accent: "#0ea5e9",
      info: "3-story commercial block with recessed balconies, iron grilles, AC compressors, and dense street-level retail bays. Weathered beige stucco, blue/orange corrugated awnings, dark shutter bays. SHREE CHAMUNDA, electronics & cloth banners, thela carts."
    },
    {
      id: "sector_7_hub", name: "Sector 7 Sindhu Bhavan", district: "Gandhidham",
      tx: 133, ty: 73, tw: 5, th: 4, height: 18, style: "civic",
      roofColor: "#d97706", wallColor: "#f5e6cc", accent: "#fbbf24",
      info: "Sindhi community & cultural auditorium with stepped portico, pillared facade, and shaded courtyard. Warm sandstone/cream, ochre trim. SINDHU BHAVAN signboard, compound trees."
    },
    {
      id: "sector_10_hub", name: "Sector 10 & 15 Complex", district: "Gandhidham",
      tx: 161, ty: 73, tw: 5, th: 4, height: 18, style: "indian_market",
      roofColor: "#cbd5e1", wallColor: "#d8d2c5", accent: "#22c55e",
      info: "Dense commercial-residential mixed block with ground-floor shutters, upper iron balconies, DTH dishes, Sintex tanks. Cream/grey weathered plaster, green awnings. Mixed Gujarati/English shop signs, rooftop billboard frame."
    },
    {
      id: "gandhi_market", name: "Gandhi Market & Arya Samaj", district: "Gandhidham",
      tx: 149, ty: 69, tw: 5, th: 3, height: 17, style: "indian_market",
      roofColor: "#e2e8f0", wallColor: "#e7dcc8", accent: "#ea580c",
      info: "Bustling textile & handicraft bazaar block with dense overhangs, cloth awnings, and handcarts outside. Warm aged cream, saffron/rust awnings. GANDHI MARKET ELECTRONICS / textile boards."
    },
    {
      id: "timber_market_1", name: "Timber & Freight Market", district: "Gandhidham",
      tx: 167, ty: 60, tw: 7, th: 4, height: 15, style: "industrial",
      roofColor: "#475569", wallColor: "#78350f", accent: "#f59e0b",
      info: "Long corrugated steel & brick timber sheds, loading bays, stacked timber yards, and exhaust vents. Weathered slate/rust corrugated tin, dusty concrete apron. Timber depot bays & freight trucks."
    },
    {
      id: "iffco_township", name: "IFFCO Udaynagar Township", district: "Gandhidham",
      tx: 167, ty: 49, tw: 6, th: 4, height: 18, style: "indian_apartments",
      roofColor: "#efe6d5", wallColor: "#84cc16", accent: "#059669",
      info: "Planned 3-story residential blocks with projecting chhajja slabs, green park buffers, and rooftop Sintex tanks. Warm cream plaster, emerald trim, shaded neem trees. Residential sector numbering & compound gates."
    },
    {
      id: "gopalpuri_colony", name: "Gopalpuri Port Colony", district: "Gandhidham",
      tx: 166, ty: 79, tw: 5, th: 3, height: 16, style: "indian_apartments",
      roofColor: "#e2e8f0", wallColor: "#475569", accent: "#38bdf8",
      info: "Port officers' quarters with balconies, boundary walls, and shaded neem avenues. Off-white plaster, slate parapets. Port colony gate & guardhouse."
    },

    // --- ADIPUR ---
    {
      id: "gandhi_samadhi", name: "Gandhi Samadhi Memorial", district: "Adipur",
      tx: 112, ty: 64, tw: 5, th: 4, height: 18, style: "samadhi",
      roofColor: "#f8fafc", wallColor: "#e7d3b0", accent: "#f59e0b",
      info: "Rajghat-style serene garden memorial with sandstone colonnade piers, open courtyard, raised white marble pedestal & eternal flame urn. Lawn green, Kutch sandstone, white marble, amber flame. Memorial plaque & symmetrical palm/neem avenues."
    },
    {
      id: "bhai_pratap_hall", name: "Bhai Pratap Memorial & SRC", district: "Adipur",
      tx: 89, ty: 62, tw: 5, th: 4, height: 18, style: "civic",
      roofColor: "#0f766e", wallColor: "#f3efe6", accent: "#5eead4",
      info: "Mid-century Sindhu Resettlement Corp institutional hall with deep verandah, columns, and shaded foyer. Cream stucco, teal accents. SRC / BHAI PRATAP HALL fascia."
    },
    {
      id: "tolani_college", name: "Tolani College & Polytechnic", district: "Adipur",
      tx: 74, ty: 54, tw: 6, th: 4, height: 20, style: "civic",
      roofColor: "#b45309", wallColor: "#f5e6cc", accent: "#fde68a",
      info: "Sprawling institutional campus wings with shaded corridors, brick piers, and academic quad. Terracotta/ochre brick & plaster. TOLANI VIDYA MANDIR campus sign."
    },
    {
      id: "maitri_school", name: "Maitri Maha Vidyalaya", district: "Adipur",
      tx: 83, ty: 73, tw: 5, th: 4, height: 16, style: "civic",
      roofColor: "#0369a1", wallColor: "#f1f5f9", accent: "#7dd3fc",
      info: "Two-story educational block with long classroom corridor windows and adjacent sports ground. Off-white & sky-blue trim. MAITRI SCHOOL entrance arch."
    },
    {
      id: "rambagh_hospital", name: "Rambagh Hospital", district: "Adipur",
      tx: 97, ty: 73, tw: 5, th: 4, height: 18, style: "hospital",
      roofColor: "#f1f5f9", wallColor: "#94a3b8", accent: "#ef4444",
      info: "Two-wing clinical hospital with portico, red cross, and emergency ambulance bay. White/grey concrete, red medical cross. RAMBAGH HOSPITAL sign."
    },
    {
      id: "adipur_station", name: "Adipur Railway Station (AI)", district: "Adipur",
      tx: 89, ty: 44, tw: 5, th: 3, height: 14, style: "station",
      roofColor: "#991b1b", wallColor: "#f3efe6", accent: "#fbbf24",
      info: "Compact RCC twin-city railway station with pillared portico and corrugated platform shed. Cream plaster, maroon roof. ADIPUR JN yellow/red railway board."
    },
    {
      id: "mundra_circle", name: "Mundra Circle & Cobben Club", district: "Adipur",
      tx: 90, ty: 81, tw: 5, th: 3, height: 16, style: "civic",
      roofColor: "#0f766e", wallColor: "#f5e6cc", accent: "#32e6ff",
      info: "Heritage SRC social club with pitched porch and roundabout junction. Warm beige plaster, teal trim. COBBEN CLUB / MUNDRA CIRCLE."
    },

    // --- ANJAR & GIDC ---
    {
      id: "jesal_toral", name: "Jesal Toral Samadhi", district: "Anjar",
      tx: 43, ty: 34, tw: 4, th: 4, height: 22, style: "temple",
      roofColor: "#fef3c7", wallColor: "#e7d3b0", accent: "#d97706",
      info: "Historic composite Hindu-Sufi shrine with carved sandstone walls, courtyard, and domed/spired sanctum. Aged sandstone, ochre/amber. Shrine courtyard & ceremonial flags."
    },
    {
      id: "swaminarayan_anjar", name: "Shree Swaminarayan Nutan Mandir (Anjar)", district: "Anjar",
      tx: 32, ty: 46, tw: 6, th: 5, height: 24, style: "glb_swaminarayan",
      roofColor: "#fef3c7", wallColor: "#e7d3b0", accent: "#f59e0b",
      info: "Savasar Naka, near Shree Swaminarayan Circle, Koteshwar Nagar, Anjar, Gujarat 370110 (23.1095° N, 70.0179° E) — Custom 377-mesh GLB model."
    },
    {
      id: "macmurdo_bungalow", name: "MacMurdo's Bungalow", district: "Anjar",
      tx: 36, ty: 41, tw: 4, th: 3, height: 16, style: "civic",
      roofColor: "#f5e6cc", wallColor: "#78350f", accent: "#fde68a",
      info: "1818 colonial-era Kutch Resident bungalow with verandah, pitched tiled/flat roof, and Kamangari mural character. Aged lime plaster, dark timber. Heritage monument plaque."
    },
    {
      id: "anjar_fort_gate", name: "Anjar Old Town Gate & Khatri Chowk", district: "Anjar",
      tx: 35, ty: 29, tw: 5, th: 3, height: 18, style: "indian_market",
      roofColor: "#92400e", wallColor: "#f5e6cc", accent: "#fcd34d",
      info: "Traditional walled-town pol architecture, ironware/nutcracker shops, awnings, narrow bazaar front. Sandstone & weathered cream, warm ochre. Anjar ironcraft & bazaar signs."
    },
    {
      id: "bhareshwar_temple", name: "Ajeypalji & Bhareshwar Mahadev", district: "Anjar",
      tx: 50, ty: 28, tw: 4, th: 4, height: 20, style: "temple",
      roofColor: "#ffedd5", wallColor: "#b45309", accent: "#f59e0b",
      info: "Ancient carved stone temples with multi-spired red/sandstone shikharas. Sandstone & terracotta. Stone toran & temple bells."
    },
    {
      id: "anjar_station", name: "Anjar Railway Junction (AJE)", district: "Anjar",
      tx: 52, ty: 44, tw: 5, th: 3, height: 14, style: "station",
      roofColor: "#7c2d12", wallColor: "#f3efe6", accent: "#fbbf24",
      info: "Heritage broad-gauge junction station with portico and platform canopy. Cream plaster, rust roof. ANJAR railway signboard."
    },
    {
      id: "gidc_factory_1", name: "Anjar GIDC Steel & Pipe Works", district: "Anjar",
      tx: 70, ty: 24, tw: 6, th: 4, height: 16, style: "industrial",
      roofColor: "#334155", wallColor: "#1e293b", accent: "#ff9e44",
      info: "Sawtooth industrial factory sheds, smokestack chimneys, loading bays. Corrugated steel, orange hazard trim. Industrial plant gates & pipe stacks."
    },
    {
      id: "gidc_factory_2", name: "Anjar GIDC Logistics Shed", district: "Anjar",
      tx: 80, ty: 29, tw: 6, th: 4, height: 16, style: "industrial",
      roofColor: "#475569", wallColor: "#1e293b", accent: "#ff9e44",
      info: "High-bay logistics warehouse with roll-up truck doors and yard lighting. Weathered slate tin. Freight bays & cargo trailers."
    },
    {
      id: "anjar_lighthouse", name: "West Kutch Coastal Watchtower", district: "Anjar",
      tx: 21, ty: 40, tw: 3, th: 3, height: 34, style: "lighthouse",
      roofColor: "#f8fafc", wallColor: "#dc2626", accent: "#fde047",
      info: "Tapered red-and-white coastal beacon tower overlooking the Arabian Sea. Red & white bands, golden beacon. Rotating coastal warning lamp."
    },

    // --- SHINAY ---
    {
      id: "shinay_temple", name: "Shinay Jakhar Temple", district: "Shinay",
      tx: 64, ty: 85, tw: 4, th: 3, height: 18, style: "temple",
      roofColor: "#ffedd5", wallColor: "#c2410c", accent: "#fb923c",
      info: "Rural Kutchi lakeside temple with stepped plinth and terracotta shikhara. Cream stone & terracotta. Lakeside steps & temple spire."
    },
    {
      id: "shinay_dam", name: "Shinay Dam Pump House", district: "Shinay",
      tx: 71, ty: 97, tw: 4, th: 3, height: 12, style: "industrial",
      roofColor: "#0e7490", wallColor: "#164e63", accent: "#32e6ff",
      info: "Concrete lakeside waterworks & sluice gate pump house. Teal/concrete. Waterworks gauge housing."
    },
    {
      id: "shinay_logistics", name: "Shinay Village & Market", district: "Shinay",
      tx: 76, ty: 104, tw: 5, th: 4, height: 14, style: "indian_apartments",
      roofColor: "#f5e6cc", wallColor: "#a3e1ff", accent: "#5ce67e",
      info: "Low-rise Kutchi village homes & lakeside shops with flat roofs and water tanks. Warm earth stucco. Village chowk signs."
    },

    // --- KANDLA AIRPORT (IXY) ---
    {
      id: "ixy_terminal", name: "Kandla Airport Terminal (IXY)", district: "Kandla Airport",
      tx: 138, ty: 34, tw: 9, th: 4, height: 20, style: "airport", rotY: 0.24,
      roofColor: "#334155", wallColor: "#0f172a", accent: "#a78bfa",
      info: "Curved composite metal roof terminal, glass concourse, tall ATC control tower with radar bar, angled runway apron. Dark glass, brushed aluminum, purple/cyan beacon. KANDLA AIRPORT (IXY) terminal sign & parked aircraft."
    },
    {
      id: "galpadar_toll", name: "Galpadar NH-41 Interchange", district: "Kandla Airport",
      tx: 182, ty: 24, tw: 4, th: 3, height: 12, style: "civic",
      roofColor: "#1e293b", wallColor: "#f1f5f9", accent: "#ffb84d",
      info: "Concrete highway toll canopy & NH-41 / NH-8A flyover ramps. Concrete grey, amber toll lights. NH-41 / NH-8A highway gantry sign."
    },

    // --- KANDLA PORT (DEENDAYAL PORT) ---
    {
      id: "dpa_hq", name: "Deendayal Port Authority HQ", district: "Kandla Port",
      tx: 162, ty: 88, tw: 6, th: 3, height: 24, style: "civic",
      roofColor: "#1e3a8a", wallColor: "#f1f5f9", accent: "#ffd166",
      info: "Multi-wing maritime administrative headquarters overlooking Kandla Creek berths. Off-white marine-grade concrete, navy trim. DEENDAYAL PORT AUTHORITY signage."
    },
    {
      id: "kandla_crane_1", name: "Kandla Cargo Berth 1 & Cranes", district: "Kandla Port",
      tx: 158, ty: 94, tw: 6, th: 3, height: 26, style: "port_crane",
      roofColor: "#dc2626", wallColor: "#7f1d1d", accent: "#ffd166",
      info: "Tall red lattice-framed rail-mounted quay gantry cranes, booms, and multi-color stacked ISO containers (visible in hazy skyline behind Gandhidham). Industrial red steel, multi-color containers. Port berth markers & floodlights."
    },
    {
      id: "kandla_crane_2", name: "Kandla Cargo Berth 2 & Cranes", district: "Kandla Port",
      tx: 170, ty: 94, tw: 6, th: 3, height: 26, style: "port_crane",
      roofColor: "#ea580c", wallColor: "#7c2d12", accent: "#ffd166",
      info: "Tall red lattice-framed rail-mounted quay gantry cranes, booms, and multi-color stacked ISO containers (visible in hazy skyline behind Gandhidham). Industrial red steel, multi-color containers. Port berth markers & floodlights."
    },
    {
      id: "kandla_oil_tanks_w", name: "Kandla West Oil Terminal Tanks", district: "Kandla Port",
      tx: 147, ty: 100, tw: 6, th: 8, height: 18, style: "tank",
      roofColor: "#e2e8f0", wallColor: "#94a3b8", accent: "#f59e0b",
      info: "Clusters of white/silver cylindrical petroleum & chemical tanks with rooftop walkways & stainless pipeline manifolds. Metallic silver/white, amber/blue hazard rings. Hazard rings & pipeline bridges."
    },
    {
      id: "kandla_oil_tanks_e", name: "Kandla East Chemical Tank Farm", district: "Kandla Port",
      tx: 180, ty: 88, tw: 6, th: 7, height: 18, style: "tank",
      roofColor: "#e2e8f0", wallColor: "#94a3b8", accent: "#38bdf8",
      info: "Clusters of white/silver cylindrical petroleum & chemical tanks with rooftop walkways & stainless pipeline manifolds. Metallic silver/white, amber/blue hazard rings. Hazard rings & pipeline bridges."
    },
    {
      id: "cargo_ship_1", name: "MV Kutch Trader (Container Ship)", district: "Kandla Port",
      tx: 162, ty: 106, tw: 7, th: 3, height: 16, style: "ship", rotY: -0.25,
      roofColor: "#991b1b", wallColor: "#1e293b", accent: "#38bdf8",
      info: "Tapered deep-draft container ship and oil tanker hulls, white multi-deck bridge superstructures, smokestacks, deck cargo. Dark marine hull, white bridge, red/teal funnel. Navigation lights & stacked containers."
    },
    {
      id: "cargo_ship_2", name: "MV Arabian Star (Oil Tanker)", district: "Kandla Port",
      tx: 176, ty: 101, tw: 7, th: 3, height: 16, style: "ship", rotY: -0.25,
      roofColor: "#0f766e", wallColor: "#1e293b", accent: "#fbbf24",
      info: "Tapered deep-draft container ship and oil tanker hulls, white multi-deck bridge superstructures, smokestacks, deck cargo. Dark marine hull, white bridge, red/teal funnel. Navigation lights & stacked containers."
    }
  ];

  // Dense real-world sector blocks inside Gandhidham, Adipur & Anjar
  const fillerCoords = [
    [120, 48], [126, 48], [126, 56], [120, 61], [120, 73], [126, 73],
    [133, 56], [140, 54], [149, 54], [156, 56], [156, 63], [140, 78], [133, 81],
    [74, 62], [81, 54], [91, 54], [98, 54], [98, 62], [74, 73], [91, 73],
    [39, 44], [52, 36]
  ];
  fillerCoords.forEach(([tx, ty], idx) => {
    buildings.push({
      id: `block_${idx}`,
      name: idx < 13 ? `Gandhidham Sector Block ${idx + 1}` : idx < 20 ? `Adipur Sector Block ${idx - 12}` : `Anjar Pol Block ${idx - 19}`,
      district: idx < 13 ? "Gandhidham" : idx < 20 ? "Adipur" : "Anjar",
      tx, ty, tw: 4, th: 3, height: 13 + (idx % 3) * 4, style: idx % 2 === 0 ? "indian_market" : "indian_apartments",
      roofColor: "#cbd5e1",
      wallColor: idx % 2 === 0 ? "#f8fafc" : "#f5e6cc",
      accent: idx % 3 === 0 ? "#0284c7" : idx % 3 === 1 ? "#16a34a" : "#ea580c",
      info: "Local Kutchi shops, apartments, and street-level businesses."
    });
  });

  function getDistrictAt(wx, wy) {
    const c = wx / TILE_SIZE;
    const r = wy / TILE_SIZE;
    if (c < 66 && r < 58) return "Anjar";
    if (c >= 66 && c < 104 && r < 46) return "GIDC";
    if (c >= 104 && c < 188 && r < 42) return "Kandla Airport";
    if (c >= 142 && r >= 86) return "Kandla Port";
    if (c >= 66 && c < 113 && r >= 46 && r < 92) return "Adipur";
    if (c >= 113 && c < 186 && r >= 42 && r < 86) return "Gandhidham";
    if (c < 113 && r >= 86) return "Shinay";
    return "East Kutch Island Coast";
  }

  const VECTOR_PATHS = {
    tagoreRoad,
    nh41Highway,
    anjarAdipurRoad,
    railLoop,
    portRailSpur,
    creeks,
    anjarCenter
  };

  return { COLS, ROWS, TILE_SIZE, tiles, buildings, getDistrictAt, VECTOR_PATHS };
})();
