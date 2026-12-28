// Gandhidham Metro 3D — Unified World Configuration (1 world unit = 1 meter)
export const TILE_M = 16; // 240 x 135 tiles => 3840m x 2160m island
export const FIXED_DT = 1 / 60;
export const MAX_FRAME_DT = 0.05;
export const MAX_SUBSTEPS = 5;

// Spatial hash cell size in meters
export const COLLISION_CELL_M = 32;

// Gameplay radii in meters
export const PLAYER_RADIUS_M = 0.85;
export const VEHICLE_RADIUS_M = 2.6;
export const NPC_RADIUS_M = 0.75;
export const ENTER_VEHICLE_RADIUS_M = 10.5;
export const EXIT_VEHICLE_OFFSET_M = 3.2;

// Physics constants in meters/sec (1 unit = 1m; 45 m/s ≈ 162 km/h)
export const VEHICLE_ACCEL_MPS2 = 30;
export const VEHICLE_MAX_SPEED_MPS = 45;
export const VEHICLE_REVERSE_MAX_MPS = -18;
export const PLAYER_WALK_SPEED_MPS = 8.5;
export const PLAYER_SPRINT_SPEED_MPS = 15.0;
export const NPC_WALK_SPEED_MPS = 2.2;

// Camera presets
export const CAM_MODES = [
  { dist: 24, pitch: 0.36, lookAhead: 10 },
  { dist: 15, pitch: 0.22, lookAhead: 14 },
  { dist: 50, pitch: 0.62, lookAhead: 8 }
];

// Atmosphere presets (lighting, fog, sky uniforms)
export const ATMOSPHERE_PRESETS = [
  {
    name: "GTA 6 SUNSET",
    zenith: 0x261d4a,
    horizon: 0xf4845f,
    sunCol: 0xffd180,
    fog: 0xd9736a,
    fogDensity: 0.00095,
    sunDir: [-0.7, 0.28, -0.5],
    sunInt: 2.1,
    hemiSky: 0xffa67a,
    hemiGround: 0x2e213d,
    hemiInt: 0.9,
    bloomIntensity: 0.8,
    bloomThreshold: 0.6,
    bloomStrength: 1.2
  },
  {
    name: "VICE NEON NIGHT",
    zenith: 0x050817,
    horizon: 0x241642,
    sunCol: 0x818cf8,
    fog: 0x0c1026,
    fogDensity: 0.00125,
    sunDir: [0.5, 0.55, 0.4],
    sunInt: 0.75,
    hemiSky: 0x4338ca,
    hemiGround: 0x0f172a,
    hemiInt: 0.6,
    bloomIntensity: 1.2,
    bloomThreshold: 0.5,
    bloomStrength: 1.5
  },
  {
    name: "RDR 2 GOLDEN NOON",
    zenith: 0x2563eb,
    horizon: 0xfde68a,
    sunCol: 0xfffbeb,
    fog: 0xd6e6f2,
    fogDensity: 0.00065,
    sunDir: [0.45, 0.75, 0.35],
    sunInt: 2.0,
    hemiSky: 0x93c5fd,
    hemiGround: 0x85623d,
    hemiInt: 0.95,
    bloomIntensity: 0.5,
    bloomThreshold: 0.7,
    bloomStrength: 0.8
  }
];

export const QUALITY_LEVELS = {
  low: { pixelRatioMax: 1.0, shadows: false, shadowMapSize: 1024, cameraFar: 1400, bloom: false, cloudSteps: 0, motionBlur: false, colorGrading: false, blurSamples: 0, bloomStrength: 0.0, waterWaveScale: 0.45, maxTraffic: 10, maxPeds: 20 },
  med: { pixelRatioMax: 1.4, shadows: true, shadowMapSize: 1024, cameraFar: 2000, bloom: true, cloudSteps: 6, motionBlur: false, colorGrading: true, blurSamples: 3, bloomStrength: 0.18, waterWaveScale: 0.85, maxTraffic: 18, maxPeds: 38 },
  high: { pixelRatioMax: 1.8, shadows: true, shadowMapSize: 2048, cameraFar: 2600, bloom: true, cloudSteps: 12, motionBlur: true, colorGrading: true, blurSamples: 5, bloomStrength: 0.24, waterWaveScale: 1.0, maxTraffic: 26, maxPeds: 52 },
  ultra: { pixelRatioMax: 2.0, shadows: true, shadowMapSize: 4096, cameraFar: 3000, bloom: true, cloudSteps: 20, motionBlur: true, colorGrading: true, blurSamples: 7, bloomStrength: 0.28, waterWaveScale: 1.2, maxTraffic: 30, maxPeds: 60 }
};

export const INITIAL_PLAYER_TILE = { c: 136, r: 68, angle: 0 };

export const PLAYER_CAR_CONFIGS = [
  { c: 136, r: 68, angle: 0, color: 0xc8102e, type: "thar" },
  { c: 92, r: 68, angle: 0, color: 0x32e6ff, type: "harrier" },
  { c: 49, r: 39, angle: 0.4, color: 0xffb84d, type: "baleno" },
  { c: 70, r: 102, angle: -0.7, color: 0x5ce67e, type: "dzire" },
  { c: 158, r: 91, angle: 1.5, color: 0xf8fafc, type: "auto" }
];

export const NPC_VEHICLE_CONFIGS = [
  { c: 100, r: 68, angle: 0, color: 0x181c24, type: "thar" },
  { c: 110, r: 68, angle: 0, color: 0x3b424c, type: "harrier" },
  { c: 120, r: 68, angle: 0.2, color: 0x7c8594, type: "baleno" }
];

export const NPC_SPAWN_SEEDS = [
  [130, 66], [138, 66], [142, 66], [146, 66], [126, 70],
  [96, 66], [104, 66], [116, 66], [132, 70], [148, 70]
];
