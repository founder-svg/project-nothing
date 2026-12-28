// Versioned 3-Slot Save/Load Manager (localStorage + safe corruption fallback + JSON export).
export const SAVE_SCHEMA_VERSION = 1;
const STORAGE_PREFIX = "gandhidham_metro_save_v1_slot_";

function defaultStorage() {
  if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  const mem = new Map();
  return {
    getItem: k => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: k => mem.delete(k)
  };
}

export function createSaveManager({ state, combat, economy, missions, envCtrl, world, storage = null }) {
  const store = storage || defaultStorage();

  function key(slot) {
    return `${STORAGE_PREFIX}${slot}`;
  }

  function buildSnapshot() {
    return {
      schemaVersion: SAVE_SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      district: world ? world.getDistrictAt(state.player.x, state.player.z) : "Gandhidham",
      player: {
        x: Math.round(state.player.x * 10) / 10,
        z: Math.round(state.player.z * 10) / 10,
        angle: state.player.angle,
        health: Math.round(state.player.health),
        armor: Math.round(state.player.armor)
      },
      economy: economy ? economy.serialize() : { cash: state.player.cash },
      inventory: combat ? combat.inventory.serialize() : null,
      missions: missions ? missions.serialize() : { completedIds: [] },
      env: envCtrl ? { hour: envCtrl.getState().hour, weatherKey: envCtrl.getState().weatherKey } : null,
      quality: state.quality
    };
  }

  function save(slot = 1) {
    try {
      const snap = buildSnapshot();
      store.setItem(key(slot), JSON.stringify(snap));
      return { ok: true, msg: `Saved Slot ${slot} (${snap.district})`, data: snap };
    } catch (err) {
      return { ok: false, msg: `Save failed: ${err.message}` };
    }
  }

  function readSlotMeta(slot = 1) {
    try {
      const raw = store.getItem(key(slot));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.schemaVersion !== SAVE_SCHEMA_VERSION) return null;
      return {
        slot,
        savedAt: parsed.savedAt,
        district: parsed.district || "Gandhidham",
        cash: parsed.economy?.cash ?? 0,
        completed: parsed.missions?.completedIds?.length ?? 0
      };
    } catch (_) {
      return null;
    }
  }

  function load(slot = 1, { onLoaded } = {}) {
    try {
      const raw = store.getItem(key(slot));
      if (!raw) return { ok: false, msg: `Slot ${slot} is empty` };
      const data = JSON.parse(raw);
      if (!data || data.schemaVersion !== SAVE_SCHEMA_VERSION) {
        return { ok: false, msg: `Slot ${slot} save version mismatch` };
      }

      if (data.player) {
        state.player.inCar = false;
        state.player.x = Number(data.player.x) || state.player.x;
        state.player.z = Number(data.player.z) || state.player.z;
        state.player.y = world ? world.groundY(state.player.x, state.player.z) : 0.5;
        state.player.angle = Number(data.player.angle) || 0;
        state.cam.yaw = state.player.angle;
        state.player.health = Math.max(10, Math.min(state.player.maxHealth, Number(data.player.health) || 100));
        state.player.armor = Math.max(0, Math.min(100, Number(data.player.armor) || 0));
      }
      if (economy && data.economy) economy.hydrate(data.economy);
      if (combat && data.inventory) combat.inventory.hydrate(data.inventory);
      if (missions && data.missions) missions.hydrate(data.missions);
      if (envCtrl && data.env) {
        if (typeof data.env.hour === "number") envCtrl.setHour(data.env.hour);
        if (data.env.weatherKey) envCtrl.setWeather(data.env.weatherKey);
      }
      if (onLoaded) onLoaded(data);
      return { ok: true, msg: `Loaded Slot ${slot} (${data.district || "Gandhidham"})`, data };
    } catch (_) {
      return { ok: false, msg: `Slot ${slot} is corrupted` };
    }
  }

  function exportJson() {
    return JSON.stringify(buildSnapshot(), null, 2);
  }

  return { save, load, readSlotMeta, exportJson, buildSnapshot };
}
