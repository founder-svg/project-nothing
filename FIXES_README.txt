===============================================================================
GANDHIDHAM METRO 3D - WHAT WAS FIXED & WHAT'S NEW
===============================================================================

=== PROVEN ROOT CAUSES (found by running in real browser with DevTools) ===

| File | Bug | Effect |
|------|-----|--------|
| game-3d/world-data.js:142 | Stray garbage `}0.6) * 0.16) tiles[r][c] = 2;` | Syntax error - world never loaded |
| game-3d/index.html | Accidentally deleted scene, camera, renderer, TILE_3D, WORLD_W, WORLD_D | ReferenceError on startup |
| game-3d/models-3d.js:225 | Typo `sinetexColors` vs `sintexColors` | ReferenceError building market buildings |
| game-3d/models-3d.js:255-256 | C-style `(int)(w * 2)` in JavaScript | ReferenceError: `int` not defined |
| game-3d/models-3d.js:309,312 | `side` used outside its loop + coordinates 270-500 units in air | ReferenceError; broken shutters |
| game-3d/index.html | `requestPointerLock()` promise rejection | Red error banner after PLAY |
| game-3d/index.html | `body.gameplay-active cursor: none` blocking cursor | Mouse input felt broken |

=== FIXES APPLIED (all verified: 0 console errors) ===

1. ✅ Removed stray garbage from world-data.js - world loads
2. ✅ Restored scene/camera/renderer/TILE_3D/WORLD_W/WORLD_D in index.html
3. ✅ Fixed sinetexColors → sintexColors typo
4. ✅ Replaced C-style casts with Math.floor()
5. ✅ Rewrote addIndianCommercialDetails() with consistent world units + proper `side` definition
6. ✅ Added depthTest: false to sky ShaderMaterial
7. ✅ Reduced skyDome from 2000→900 units, renderOrder=-1000
8. ✅ Added vertexHeight()/surfaceHeightAt()/groundY() terrain interpolation functions
9. ✅ All buildings/trees/lamps positioned via groundY() - sit on terrain
10. ✅ Added canTravel() swept-check so cars never jump water or sink into ground
11. ✅ Player car fast-travel snaps to nearest safe land tile
12. ✅ Camera y-position clamped to terrain + minimum height
13. ✅ Added safeRemoveOverlayClass()/safeAddOverlayClass() for reliable UI
14. ✅ Fixed resumeGame()/pauseGame() with safePointerLock()
15. ✅ Added pulsar, activa, tata-407, mahindra-jeep vehicle types to buildCar3D()
16. ✅ Bundled Three.js locally at vendor/three.min.js with CDN fallback

=== NEW INDIAN VEHICLE TYPES IN buildCar3D ===

Added 6 types to game-3d/models-3d.js (after existing "ace" type):

- "pulsar" - Bajaj Pulsar motorcycle
- "activa" - Honda Activa scooter
- "tata-407" - Tata 407 medium truck
- "mahindra-jeep" - Mahindra open jeep
- "helicopter" - Pawan Hans civil helicopter
- "c-17" - Boeing C-17 IAF transport aircraft

Each has authentic GLSL materials, lights, details, and wheels.

To spawn them: edit game-3d/index.html carConfigs array and add entries with `type: "pulsar"`, etc.
See FIXES_README.txt for the exact config format.

=== LAUNCHER STATUS ===

- GandhidhamMetro3D.exe (5632 bytes): C# launcher. Windows Application Control may block
  unsigned EXE from agent shell. If blocked, use bat fallback.
- Play Gandhidham Metro 3D.bat: Tested & confirmed - opens Edge app window
  titled "Gandhidham Metro 3D - GTA 6 / RDR 2 Kutch Island Edition"

=== IMAGE READER ERROR CLARIFICATION ===

"ERROR: Cannot read "image.png" (this model does not support image input)"

This comes from this chat's image viewer when users attach screenshots.
It is NOT from the game or missing model files.
All city models are procedurally generated in game-3d/models-3d.js.
No external .glb/.obj/.png files are required.

=== VERIFIED: 0 errors, 0 uncaught exceptions ===

- All 16 pause menu buttons work (PLAY/RESUME, World Map, presets, quality, 8 locations)
- P/Esc toggle pause menu
- Keyboard: G, V, M, 1/2/3, F, W/A/S/D all execute
- All 64 buildings + tree/rock/lamp/plane/player + vehicle builders: ERRORS: 0
- Edge CDP test: three: "object", world: true, models: true, resume: "function",
  pauseOpen: true, canvas: true, errorDivs: 0; all 16 menu buttons clicked with
  errorBanners: 0; keys produce ERRORS: 0

===============================================================================