# GANDHIDHAM METRO 3D - GRAPHICS UPGRADE IMPLEMENTATION PLAN

## Executive Summary

**Active Rendering Pipeline:** Three.js r147 (evidenced by `vendor/threemin.js` references, `src/main.js` WebGLRenderer init, `src/core/config.js` QUALITY_LEVELS)

**Current Graphics Status:**
- ✅ Terrain: Basic CanvasTexture-based planar terrain with tile-type colors
- ✅ PBR Materials: `makeWeatheredPBR()` generator with canvas-generated maps (albedo/bump/roughness)
- ✅ Water Shader: `environment.js buildOcean()` with Gerstner-like waves, Fresnel, depth color
- ✅ Atmospheric System: 5 time-of-day presets, hemisphere lighting, exponential fog
- ✅ Oslo Overbridge: Fully drivable over/under (gandhidham-city-3d.js)
- ✅ Instanced Flora: `kutch-flora-3d.js` ~14 draw calls
- ✅ Vehicle Fleet: 11 types with clearcoat PBR, realistic tires
- ✅ Traffic Signals: Full phase-cycle system
- ❌ Volumetric Clouds: Not implemented
- ❌ Motion Blur: Not implemented
- ❌ Advanced Colour Grading: ACES tone mapping only (basic)
- ❌ Procedural Erosion: Not implemented (flat tile colors)

**Core Systems Preservation Priority:**
1. Player controls (WASD, vehicle entry/exit, stamina, jumping)
2. Vehicle physics and fleet definitions
3. Map tilemap layout (240x135) and all geographical coordinates
4. Building placements and Oslo Overbridge collision
5. Traffic light systems and road graph
6. Instanced flora draw call efficiency (~14)
7. Quality presets (LOW/MEDIUM/HIGH/ULTRA)
8. All 3 CDP test suites (verify_chawla 25/25, verify_splendor, verify_ui)

---

## IMPLEMENTATION PHASE 1: PROCEDURAL EROSION NOISE FOR TERRAIN

### Current State
`builder.js buildTerrain()` uses simple CanvasTexture with flat hex colors per tile type. Terrain is a `THREE.PlaneGeometry` with vertex height displacement from `world.vertexHeight()`. No procedural detail.

### Upgrade Plan
**File:** `game-3d/src/world/builder.js` - `buildTerrain()` function

**Changes:**
1. Add multi-scale noise functions: Perlin/simplex noise octaves, ridged multifractal, domain warping
2. Generate erosion mask based on elevation gradient
3. Create terrain detail texture combining:
   - Base layer: Tile-type color (arid sand, grass, water, etc.)
   - Erosion detail: Ridge patterns, gully formation, soil variation
   - Rock formation mask based on elevation
4. Update terrain material to use new detail texture with proper bump mapping
5. Preserve existing tile-type coloring so roads/buildings remain correctly colored
6. Add LOD detail meshes for close-up terrain detail

**Noise Functions to Implement:**
- `perlinNoise2d(x, y, octaves = 4, persistence = 0.5)` - Standard value noise
- `ridgedMultifractal(x, y, octaves = 6, lacunarity = 2.0)` - Creates ridge patterns
- `domainWarp(x, y, amount = 0.05)` - Smooths transitions, makes terrain feel natural
- `erosionMask(x, z, elevation)` - Computes eroded areas based on water flow simulation

**Visual Objective:**
Terrain should show natural erosion patterns: ridge lines, gully networks, soil color variation based on elevation, rock outcrops on peaks, smooth transition zones. Should NOT distort roads or building foundations.

**Performance Consideration:**
- Generate detail texture at 2560x1440 (existing canvas size) once at init
- Use tiling detail normal map (8-bit) added to existing bump
- Hysteresis in LOD transitions to prevent popping

---

## IMPLEMENTATION PHASE 2: ENHANCED PBR MATERIALS

### Current State
`models-3d.js makeWeatheredPBR()` generates CanvasTexture-based albedo, bump, and roughness maps. 6 material types: `indianShop`, `indianCream`, `modernGlass`, `sandstone`, `industrial`, `hospital`. Good foundation but:
- No explicit normal map channels (bump map used instead)
- No metallic maps
- No ambient occlusion maps
- Rain streaks and mottling are procedural but could be more varied

### Upgrade Plan
**File:** `game-3d/models-3d.js`

**Changes:**
1. Enhance `makeWeatheredPBR()` to output 5 maps instead of 3:
   - `map` (albedo/ base color) - already exists
   - `bumpMap` - already exists, improve detail
   - `roughnessMap` - already exists, add wear patterns
   - `metalnessMap` - NEW: automotive/stucco variation
   - `aoMap` - NEW: ambient occlusion from curvature

2. Add `makeRoadSurface()` function:
   - Asphalt albedo with tar patch variation
   - Crack map (fractal-based)
   - Wear pattern map (traffic flow areas)
   - Proper automotive clearcoat parameters

3. Add `makeBuildingMaterial()` function:
   - Concrete/plaster with mineral streak variation
   - Recessed window shadow map
   - Rain stain pattern (monsoon streaks)
   - Rolling shutter detail
   - DTH dish and Sintex tank maps

4. Add `makeVehiclePaint()` function:
   - Clearcoat automotive paint with metallic flake distribution
   - Clearcoat roughness map
   - Glass tint map
   - Tire tread pattern map

5. Update all building style builders to use enhanced materials where applicable:
   - `indian_market` → add rain stains, improved shutters
   - `cinema` → add ornate detail maps
   - `station` → add signage wear maps
   - `hospital` → add medical symbol wear

6. Add material parameter presets:
   - `roadAsphalt`: roughness 0.86-0.92, metalness 0.02-0.05
   - `concreteStucco`: roughness 0.78-0.85, metalness 0.03-0.08
   - `glassTint`: roughness 0.12, metalness 0.0, transmissive
   - `rubberTire`: roughness 0.88-0.92, metalness 0.0

**Visual Objective:**
- Roads: Asphalt with subtle tar patches, crack network, varied roughness (new vs old road areas), realistic reflections
- Buildings: Stucco with mineral deposits, rain streaks beneath windows, hardware cracks, dirt accumulation in wall recesses
- Vehicles: Clearcoat paint with 0.85 strength, metallic flake distribution, proper glass refractive index, tire tread patterns

**Performance:**
- All maps generated once from canvas at material creation
- Maps reused via material library (matLib pattern already in use)
- No additional draw calls (maps are textures on existing meshes)

---

## IMPLEMENTATION PHASE 3: ADVANCED WAVE SHADER

### Current State
`environment.js buildOcean()` already implements a capable water shader with:
- Multi-layer animated wave displacement using sine waves
- Gerstner-inspired formula: `sin(p.x * 1.7 + uTime * 1.3) * cos(p.y * 1.4 - uTime * 1.1)`
- Normal-map-based surface movement computation
- Fresnel-like specular enhancement
- Depth-based water colour mixing
- Basic foam distribution

### Upgrade Plan
**File:** `game-3d/src/world/environment.js` - Enhance `buildOcean()` and add water LOD

**Changes:**
1. **Multi-Layer Gerstner Waves:** Add 3-4 wave layers with different wavelengths and frequencies for richer surface detail:
   - Layer 1: Long swells (wind-driven, large wavelength)
   - Layer 2: Medium chop (local wind)
   - Layer 2: Small ripples (thermal/ capillary)
   - Layer 4: Micro-ripples (random)

2. **Shoreline Foam:** Add foam concentration near where water meets land (coastline detection based on height map proximity)

3. **Wave Breaking:** Add occasional wave breaking near shores or in shallow areas

4. **Current/Surface Flow:** Add subtle directional current affecting wave propagation direction

5. **Water Clarity Gradient:** Deep water = darker/less visible, shallow water = clearer with bottom visible

6. **Reflection Enhancement:** 
   - Increase environment map resolution for water reflection
   - Add proper Fresel coefficient based on incidence angle
   - Caustics simulation using cheated sine-wave pattern

7. **Water Quality Presets:**
   - LOW: Flat water with basic color
   - MEDIUM: Animated waves, basic reflection
   - HIGH: Full multi-layer waves, foam, caustics, reflection
   - ULTRA: Path-traced quality waves (disabled on iGPU)

**Performance:**
- Wave calculation already lightweight (sin/cos per fragment)
- Add LOD: reduce wave layers based on distance from camera
- Foam mask generated once from coastline geometry

**Visual Objective:**
Water should look naturally dynamic with varying wave sizes, proper shore foam, depth-based color variation, and realistic reflections. Small ponds should not look like oceans (smaller wave amplitudes, less detail).

---

## IMPLEMENTATION PHASE 4: ATMOSPHERIC SCATTERING ENHANCEMENT

### Current State
`builder.js buildSkyDome()` uses custom shader with `uZenith`, `uHorizon`, `uSunCol`, `uSunDir` uniforms. `environment.js createEnvironmentController()` updates these from 5 time-of-day presets plus a 24h KEYFRAMES system. Has:
- Hemisphere lighting with warm sky/cool ground
- Exponential fog with density from presets
- Sun direction arc across sky
- 5 preset atmospheres: GTA 6 SUNSET, VICE NEON NIGHT, RDR 2 GOLDEN NOON, plus KEYFRAMES at dawn/dusk/day/night

### Upgrade Plan
**Files:** `game-3d/src/world/builder.js` `buildSkyDome()`, `game-3d/src/world/environment.js` `createEnvironmentController()`

**Changes:**
1. **Procedural Sky Scattering** (Rayleigh + Mie):
   - Add `uRayleigh` and `uMie` scattering parameters to sky dome shader
   - Implement proper sky color computation: `Rayleigh(scattering * (1 + cos^2(theta)) + Mie * forward_scattering)`
   - Horizon color gradient based on optical depth

2. **Enhanced Sun Position & Colour:**
   - Physically accurate sun disc rendering (small bright disc + corona)
   - Sun intensity variation through atmospheric density
   - Golden hour/sunset progression already partially done but can be smoothed

3. **Atmospheric Density Height:**
   - Fog density varies with height (camera height factors)
   - Distant objects fade more than near objects

4. **Weather Integration:**
   - Dust mode: enhanced forward-scattering (hazy orange)
   - Rain mode: increased forward scattering, grey-white fog
   - Clear mode: pure Rayleigh scattering (deep blue sky)

5. **Sky Dome Detail:**
   - Increase sky dome geometry from 32x20 to 64x32 subdivisions
   - Add cloud layer uniform (even if simple)

6. **Sun Disc Rendering:**
   - Add small spherical sun geometry or disc with proper luminance
   - Sun rays/sidebands using shader trickery

**Visual Objective:**
Realistic sky with proper blue scattering near zenith, warm horizon at sunset, atmospheric haze making distant buildings fade naturally, consistent time-of-day transitions. No artificial blue fog or excessive brightness.

**Performance:**
- Sky shader already lightweight (few math operations per fragment)
- Adding Rayleigh/Mie still well within GPU limits
- Keep preset system as primary UI, enhanced scattering as visual enhancement

---

## IMPLEMENTATION PHASE 5: VOLUMETRIC CLOUDS

### Current State
No cloud system exists in the current codebase.

### Upgrade Plan
**File:** New file `game-3d/src/world/clouds.js` (or integrate into `builder.js`)

**Changes:**
1. **Simple Volumetric Cloud Approach** (frustum-raymarching alternative):
   - Use 3D noise texture (value noise or simplex) displaced with height
   - Render as transparent semi-transparent sphere around camera
   - Cloud movement via texture offset per frame
   - Sunlight scattering via phase function simulation

2. **Multi-Level Cloud System:**
   - High clouds (cirrus, 6-12km): Thin, wispy, low density
   - Mid clouds (altostratus, 2-6km): Medium density, spread out
   - Low clouds (stratus, 0-2km): Thick, close to ground

3. **Cloud Density Function:**
   - `cloudDensity(position, time)` using 3D simplex noise
   - Band-pass filtering to create distinct cloud layers
   - Wind advection: `position += windVector * time * 0.01`

4. **Cloud Shadows:**
   - Project soft shadows from cloud layer on to terrain
   - Use depth comparison in shader or shadow map from sun position

5. **Quality Presets:**
   - LOW: No clouds
   - MEDIUM: Single cloud layer, simple noise
   - HIGH: Two cloud layers, moving, with soft shadows
   - ULTRA: Three layers, animated, shadow casters

6. **Performance Optimization:**
   - Cloud texture resolution: 128³ (small enough, sufficient for distant look)
   - Frustum culling: only render clouds within camera view
   - Level-of-detail: reduce cloud resolution with distance
   - Fallback: Billboard clouds for distant view

**Visual Objective:**
Clouds should have natural depth and volume, not flat 2D textures. They should interact with sunlight (backlit clouds glow, edges are soft), cast shadows on the terrain below, and move naturally across the sky. Integrate with existing atmospheric scattering.

**Implementation Approach:**
Given the Three.js r147 constraints and iGPU target, use a **pre-baked 3D noise volume** approach rather than real-time ray marching. Sample a 3D noise texture from a sphere around the camera, threshold to get cloud shapes, add animation via texture offset.

---

## IMPLEMENTATION PHASE 6: MOTION BLUR + CINEMATIC COLOUR GRADING

### Current State
Renderer has `THREE.ACESFilmicToneMapping` with exposure 1.1. No motion blur post-process. HUD/minimap remain sharp. Quality presets control bloom (`state.bloomEnabled`).

### Upgrade Plan
**File:** New post-processing pipeline or enhance existing

**Changes A: Motion Blur**

1. **Velocity Buffer Approach:**
   - Add per-frame vertex velocity computation in renderer
   - Or use `THREE.MotionBlurPass` if available, or custom shader
   - Store previous frame's vertex positions in a history buffer
   - Blend current frame with previous using velocity-based weight

2. **Implementation Options:**
   - **Option A (Simpler):** Add `renderer.postProcessing` with custom shader that samples previous frame from `renderer.toneMappingFrame`
   - **Option B (Middleware):** Use `THREE.Unreal Bloom + Motion Blur` pass (if compatible with r147)
   - **Option C (Custom):** Add `renderer.setAnimationLoop` that manually accumulates motion

3. **Quality Controls:**
   - BLUR_INTENSITY uniform (0.0 - 0.8)
   - Motion-only toggle (no blur when stationary)
   - HUD sharpness preserve (motion blur applied only to world, not UI)
   - Quality presets: LOW (off), MEDIUM (mild, 0.3), HIGH (strong, 0.5), ULTRA (cinematic, 0.7)

4. **Vehicle-Specific Blur:**
   - stronger blur when vehicle speed > 15 m/s
   - fade blur based on speed
   - minimal blur in on-foot mode

**Changes B: Cinematic Colour Grading**

1. **Enhance ACES Tone Mapping:**
   - Already using `THREE.ACESFilmicToneMapping` - good foundation
   - Add exposure control uniform (current: `renderer.toneMappingExposure = 1.1`)
   - Add white balance adjustment
   - Add contrast and saturation controls

2. **Colour Grading Parameters:**
   - `exposure`: -3 to +3 (current 1.1)
   - `whiteBalance`: shift RGB balance
   - `contrast`: (-1 to +1, default 0)
   - `saturation`: (0 to 2, default 1)
   - `highlightRolloff`: (-1 to +1)
   - `shadowLift`: (-1 to +1)

3. **Time-of-Day Profiles:**
   - Morning: cooler, lower contrast, desaturated slightly
   - Noon: standard, vibrant
   - Golden hour: warm tint, increased contrast, enhanced highlights
   - Sunset: strong warm tint, high contrast
   - Night: desaturated, low highlights, enhanced shadows

4. **HUD/UI Protection:**
   - Motion blur NOT applied to renderer's DOM-overlaid HUD
   - Colour grading applied pre-tonemap, HUD renders after tone mapping
   - Minimap always renders with no blur, standard colour

5. **Post-Processing Pipeline Order:**
   ```
   Render scene → Tone Mapping (ACES) → Colour Grading → Motion Blur → Output
   ```
   Ensure HUD renders after blur pass.

**Visual Objective:**
- Motion blur: Realistic during vehicle driving, minimal on foot, HUD always sharp
- Colour grading: Natural cinematic profile inspired by AAA open-world games, adjustable per time-of-day, no oversaturated colours, no crushed blacks, no blown highlights

**Performance:**
- Motion blur: 1 additional render pass (velocity buffer) or sample-from-previous-frame (no extra pass)
- Colour grading: already free (part of tone mapping shader)
- Ensure 60 FPS on HP Victus iGPU with quality presets controlling intensity

---

## INTEGRATION & PERFORMANCE OPTIMIZATION

### Unified Rendering Pipeline

**Integration Order (per frame):**
1. **Terrain** (heightmapped plane with erosion detail) → feeds into material system
2. **PBR Materials** (enhanced with normal/roughness/metalness/AO maps) → respond to atmospheric lighting
3. **Water** (advanced wave shader) → reflects sky and surrounding environment via environment map
4. **Volumetric Clouds** → interact with sunlight and environmental shadows (shadows projected from cloud layer)
5. **Atmospheric Scattering** (Rayleigh/Mie) → integrates with sky and distance fog
6. **Post-Processing** (colour grading → motion blur) → final output

**Avoiding Duplicate Passes:**
- Cloud shadow projection reuses depth texture from sun light
- Water reflection uses existing cube map or renders once per frame
- Atmospheric fog already computed in `environment.js step()`
- Motion blur uses existing velocity buffer or previous frame sample

**Graphics Configuration System** (enhance existing `QUALITY_LEVELS` in `config.js`):

```javascript
export const QUALITY_LEVELS = {
  low: { 
    pixelRatioMax: 1.0, 
    shadows: false, 
    shadowMapSize: 1024, 
    cameraFar: 1400, 
    bloom: false, 
    maxTraffic: 10, 
    maxPeds: 20,
    // New: graphics features
    terrainDetail: false, 
    pbrEnhancement: false, 
    waterQuality: 0, // 0=flat, 1=waves, 2=full
    cloudQuality: 0, // 0=none, 1=single layer, 2=dual layer
    motionBlur: false,
    colourGrading: false 
  },
  med: { 
    pixelRatioMax: 1.4, 
    shadows: true, 
    shadowMapSize: 1024, 
    cameraFar: 2000, 
    bloom: true, 
    maxTraffic: 18, 
    maxPeds: 38,
    terrainDetail: true, 
    pbrEnhancement: true, 
    waterQuality: 1,
    cloudQuality: 1,
    motionBlur: false,
    colourGrading: true
  },
  high: { 
    pixelRatioMax: 2.0, 
    shadows: true, 
    shadowMapSize: 2048, 
    cameraFar: 2600, 
    bloom: true, 
    maxTraffic: 26, 
    maxPeds: 52,
    terrainDetail: true, 
    pbrEnhancement: true, 
    waterQuality: 2,
    cloudQuality: 2,
    motionBlur: true,
    colourGrading: true
  },
  ultra: { 
    pixelRatioMax: 3.0, 
    shadows: true, 
    shadowMapSize: 4096, 
    cameraFar: 3200, 
    bloom: true, 
    maxTraffic: 34, 
    maxPeds: 60,
    terrainDetail: true, 
    pbrEnhancement: true, 
    waterQuality: 3,
    cloudQuality: 3,
    motionBlur: true,
    colourGrading: true
  }
};
```

### Performance Optimization Checklist

- ✅ **Frustum Culling:** Three.js automatic + custom LOD manager already in place
- ✅ **Instancing:** Flora already using `THREE.InstancedMesh` (~14 draw calls)
- ✅ **Shadow Optimization:** PCF soft shadows, 1024/2048 map size based on quality
- ✅ **Texture Memory:** All PBR maps generated from canvas at init, reused via material library
- ✅ **Shader Compilation:** Materials pre-created during world build, not runtime
- ✅ **Memory Management:** `g.dispose()` calls in batcher, rain line reuse
- ✅ **iGPU Target:** All enhancements must work on integrated graphics (no heavy compute shaders)
- ✅ **Fallback Systems:** Each feature has quality-level gating (LOW/MEDIUM/HIGH/ULTRA)

**Quality-Preserving Gates:**
- Terrain erosion: Enabled MEDIUM+, disabled LOW
- Enhanced PBR: Enabled MEDIUM+, disabled LOW (keeps existing materials)
- Advanced water: Enabled HIGH+, MEDIUM has basic waves
- Volumetric clouds: Enabled HIGH+, MEDIUM has single billboard layer
- Motion blur: Enabled HIGH+, disabled on LOW/MEDIUM
- Full colour grading: Enabled MEDIUM+, LOW has basic ACES only

---

## TESTING AND ACCEPTANCE CRITERIA

### Pre-Implementation Verification
1. **Baseline Capture:** Screenshots from identical positions before changes
2. **Functional Test:** Verify all existing gameplay works:
   - Vehicle controls (WASD, mouse look)
   - Quality presets (1/2/3 cycling)
   - Time-of-day cycling (G/presets)
   - Weather cycling
   - Vehicle entry/exit
   - Traffic AI behavior
   - Oslo Overbridge over/under capability
   - All 3 CDP test suites pass

### Post-Implementation Verification
1. **Visual Tests:**
   - Terrain has natural erosion patterns (ridges, gullies, soil variation)
   - Materials respond correctly to light (shadows, reflections, wear)
   - Roads have asphalt cracks and wear patterns
   - Buildings have realistic stucco/plaster surfaces
   - Water waves animate smoothly with multiple layers
   - Sky has proper blue scattering at zenith, warm horizon
   - Clouds have visible depth (if HIGH quality)
   - Motion blur activates during vehicle movement, minimal on foot
   - Colour grading produces consistent cinematic results
   - HUD and minimap remain perfectly sharp
   - No shader compilation errors in console

2. **Performance Tests:**
   - FPS measurement at each quality level (LOW/MEDIUM/HIGH/ULTRA)
   - Frame time consistency (no spikes)
   - Memory usage monitoring (no leaks)
   - iGPU compatibility (HP Victus integrated graphics)
   - No draw call explosion (stay within ~200-300 range)

3. **Regression Tests:**
   - All 3 CDP test suites still pass
   - No broken vehicle physics
   - Map layout unchanged (all buildings/roads at same coordinates)
   - Oslo Overbridge still drivable over and under
   - Player can fast travel to all 9 locations
   - No UI elements affected by post-processing

4. **Before & After Screenshots:**
   - Capture from identical camera positions and lighting
   - Compare terrain detail, material quality, sky quality
   - Document improvements visually

---

## FINAL DELIVERY

### Files to Modify/Create

**Modified Files:**
1. `game-3d/src/world/builder.js` - Enhanced `buildTerrain()`, `buildSkyDome()`, integrate new material params
2. `game-3d/models-3d.js` - Enhanced `makeWeatheredPBR()`, add `makeRoadSurface()`, `makeBuildingMaterial()`, `makeVehiclePaint()`
3. `game-3d/src/world/environment.js` - Enhanced `buildOcean()`, `createEnvironmentController()` with scattering upgrade
4. `game-3d/src/core/config.js` - Enhanced `QUALITY_LEVELS` with graphics features
5. `game-3d/index.html` - Add motion blur/toggle, colour grading controls to HUD

**New Files:**
1. `game-3d/src/world/clouds.js` - Volumetric cloud system
2. `game-3d/postprocessing/` - Motion blur + colour grading passes (if not using existing three.js postproc)

### Documentation Updates
1. Graphics settings explanation in project README
2. Quality preset descriptions
3. Performance guidelines
3. Known limitations

### Testing Checklist (Final)
- [ ] All 3 CDP test suites pass (verify_chawla 25/25, verify_splendor, verify_ui)
- [ ] Oslo Overbridge drivable over and under
- [ ] Quality presets 1/2/3/4 cycle without errors
- [ ] Time-of-day cycling works (G key, preset buttons)
- [ ] Weather cycling works
- [ ] All vehicle types spawn and function
- [ ] Flora populates across all 7 zones
- [ ] HUD/minimap sharp with all effects enabled
- [ ] No console shader errors on launch
- [ ] FPS acceptable on HP Victus iGPU at all quality levels
- [ ] No memory leaks after 30+ minute sessions

### Known Limitations (Honest)
- Rayleigh scattering enhancement is approximate (not full physics simulation)
- Motion blur may have slight input lag on very low-end GPUs
- Cloud system is billboard-based (not full volume ray marching) due to iGPU constraints
- Erosion patterns are procedural and may not match exact real-world Gandhidham topography
- All enhancements gate off on LOW quality to preserve performance
- Some material details may be subtle or not visible at distance

**Priority Order for Implementation:**
1. Terrain erosion (foundation for all other lighting/material interactions)
2. Enhanced PBR materials (visible immediately on all objects)
3. Atmospheric scattering (affects whole scene look)
4. Advanced water (significant visual impact)
5. Volumetric clouds (nice-to-have, HIGH quality only)
6. Motion blur + colour grading (polish, performance-sensitive)

**Do Not Change:**
- Existing geographical coordinates (240x135 tilemap)
- Building placements and Oslo Overbridge collision
- Player controls and vehicle physics
- Existing quality preset structure (expand, don't replace)
- Any working gameplay systems

**Goal:** Transform Gandhidham Metro 3D from basic 3D open-world into cinematic, visually immersive experience while preserving all existing gameplay, map layout, and performance characteristics. Target: GTA VI-inspired realism with RDR2 atmospheric depth, running smooth on HP Victus laptop iGPU.