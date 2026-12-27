# Gandhidham Metro — GTA 6–Style 2D Game Map Design

## 1. What Was Fixed From the Early Kutch Map
In the earlier Kutch District map, the East Kutch cluster was compressed and reversed (for example, placing **Adipur** east of **Gandhidham** and pushing **Anjar** and **Kandla Port** out of alignment).

This 2D map redesign focuses tightly on the **Gandhidham–Adipur–Anjar–Shinay–Kandla** corridor with accurate relative geography (**North is UP**, `1600 × 1000` world units ≈ `16 km × 10 km`):

| Zone | Position Relative to Gandhidham | Key Gameplay Role |
| :--- | :--- | :--- |
| **Gandhidham** | **Center-East** | Urban & commercial core (Oslo Circle, Tagore Road, Sector 1–10 grids, Timber Market, Railway Station). |
| **Adipur** | **Directly West** | Twin planned city connected seamlessly via Tagore Road & broad-gauge rail; residential sectors, Rambagh, Maitri. |
| **Anjar** | **Northwest** | Historic walled-town alleys + GIDC industrial belt; tight close-quarters chases and smuggling yards. |
| **Shinay** | **Southwest of Adipur** | **Shinay Lake & Dam**, rural scrubland, dirt rally trails, and highway escape route toward Mundra. |
| **Kandla Port** | **Southeast** | Restricted Deendayal Port docks, container berths, cranes, Kandla Creek, and Gulf of Kutch boat escapes. |
| **Kandla Airport (IXY)** | **North** | Airfield runway + Galpadar **NH-41 / NH-8A** highway interchange heading northeast toward Bhachau. |

---

## 2. Interactive 2D Map Prototype (`map-2d/`)
- **[map-2d/index.html](file:///c:/Users/Professor/Desktop/wixfox/game%20development/gandhidham%20city/map-2d/index.html)**: Interactive GTA 6-style 2D map viewer with pan/zoom, live world `(X, Y)` coordinates, layer toggles (Districts, City Grids, Highways/Trails, Railway, POIs), and a clickable District/POI inspector.
- **[map-2d/map-data.js](file:///c:/Users/Professor/Desktop/wixfox/game%20development/gandhidham%20city/map-2d/map-data.js)**: Clean structured world data (`districts`, `highways`, `railways`, `pois`) that you can edit or export directly as `gandhidham_map_2d.json` for Unity, Godot, Unreal, or Phaser.
