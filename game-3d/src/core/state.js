// Canonical mutable game state shared across core modules (coordinates in meters).
import { CAM_MODES, INITIAL_PLAYER_TILE, TILE_M } from "./config.js";

export function createGameState() {
  const startX = INITIAL_PLAYER_TILE.c * TILE_M;
  const startZ = INITIAL_PLAYER_TILE.r * TILE_M;

  return {
    isPaused: true,
    mapOpen: false,
    presetIdx: 0,
    quality: "med",
    bloomEnabled: true,
    mouseSensitivity: 1.0,
    timePaused: false,

    player: {
      x: startX,
      z: startZ,
      y: 0,
      angle: INITIAL_PLAYER_TILE.angle,
      inCar: true,
      walkPhase: 0,
      health: 100,
      maxHealth: 100,
      armor: 0,
      stamina: 100,
      maxStamina: 100,
      exhausted: false,
      cash: 25000,
      wantedLevel: 0
    },

    vehicles: [],
    npcs: [],
    activeCar: null,

    cam: {
      modeIdx: 0,
      yaw: INITIAL_PLAYER_TILE.angle,
      pitch: CAM_MODES[0].pitch,
      dist: CAM_MODES[0].dist,
      lastMouseX: null,
      lastMouseY: null,
      lastLookTime: 0,
      needsSnap: true
    }
  };
}
