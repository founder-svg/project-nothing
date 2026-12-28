// INR (₹) Economy, Ammu-Nation Shop, Mod Garage & Safehouse Ownership Logic.
import { WEAPON_CATALOG } from "./weapons.js";

export const PAINT_COLORS = [
  { name: "Vice Pink", hex: 0xff4fd8 },
  { name: "Cyan Pulse", hex: 0x32e6ff },
  { name: "Kutch Gold", hex: 0xffb84d },
  { name: "Stealth Black", hex: 0x181c24 },
  { name: "Arctic White", hex: 0xf1f5f9 },
  { name: "Crimson Red", hex: 0xdc2626 },
  { name: "Emerald", hex: 0x10b981 },
  { name: "Royal Blue", hex: 0x2563eb }
];

export const GARAGE_PRICES = {
  repair: 500,
  respray: 750,
  clearWanted: 1200,
  engineTune: 2000
};

export const ARMOR_PRICE = 1200;
export const AMMO_PRICE = 400;

export function formatINR(amount) {
  return `₹${Math.max(0, Math.round(amount)).toLocaleString("en-IN")}`;
}

export function applyVehiclePaint(vehicle, hexColor) {
  if (!vehicle || !vehicle.model || !vehicle.model.bodyGroup) return false;
  let updated = false;
  vehicle.model.bodyGroup.traverse(obj => {
    if (!obj.isMesh || !obj.material) return;
    // Clone shared physical paint material once per vehicle so we don't repaint every other car of that class
    if (obj.material.isMeshPhysicalMaterial && obj.material.transparent !== true) {
      if (!obj.userData._uniquePaint) {
        obj.material = obj.material.clone();
        obj.userData._uniquePaint = true;
      }
      obj.material.color.setHex(hexColor);
      updated = true;
    }
  });
  return updated;
}

export function createEconomySystem({ state, combat, policeAI, eventBus }) {
  const ownedSafehouses = new Set(["sh_gandhidham"]);
  const tunedVehicles = new Set();

  if (state.player.cash === undefined || state.player.cash === 0) {
    state.player.cash = 25000;
  }

  function addCash(amount, reason = "") {
    const val = Math.max(0, Math.round(amount));
    state.player.cash += val;
    if (eventBus) eventBus.emit("economy:cashChanged", { cash: state.player.cash, delta: val, reason });
    return state.player.cash;
  }

  function spendCash(amount, reason = "") {
    const cost = Math.max(0, Math.round(amount));
    if (state.player.cash < cost) return false;
    state.player.cash -= cost;
    if (eventBus) eventBus.emit("economy:cashChanged", { cash: state.player.cash, delta: -cost, reason });
    return true;
  }

  function buyWeapon(weaponId) {
    const spec = WEAPON_CATALOG[weaponId];
    if (!spec || spec.kind !== "gun") return { ok: false, msg: "Invalid weapon" };
    if (combat.inventory.isOwned(weaponId)) {
      if (!spendCash(AMMO_PRICE, `ammo_${weaponId}`)) return { ok: false, msg: "Insufficient cash" };
      combat.inventory.addAmmo(weaponId, spec.magSize * 2);
      combat.inventory.equip(weaponId);
      return { ok: true, msg: `Bought ${spec.magSize * 2} rounds for ${spec.name}` };
    }
    if (!spendCash(spec.price, `weapon_${weaponId}`)) return { ok: false, msg: "Insufficient cash" };
    combat.inventory.grantWeapon(weaponId, spec.magSize * 3);
    combat.inventory.equip(weaponId);
    return { ok: true, msg: `Purchased ${spec.name}` };
  }

  function buyArmor() {
    if (state.player.armor >= 100) return { ok: false, msg: "Armor already full" };
    if (!spendCash(ARMOR_PRICE, "armor")) return { ok: false, msg: "Insufficient cash" };
    state.player.armor = 100;
    return { ok: true, msg: "Body Armor equipped (100%)" };
  }

  function repairVehicle(vehicle = state.activeCar) {
    if (!vehicle) return { ok: false, msg: "No active vehicle" };
    if (vehicle.health >= vehicle.maxHealth) return { ok: false, msg: "Vehicle already pristine" };
    if (!spendCash(GARAGE_PRICES.repair, "repair")) return { ok: false, msg: "Insufficient cash" };
    vehicle.health = vehicle.maxHealth;
    return { ok: true, msg: `${vehicle.spec.label} repaired!` };
  }

  function resprayVehicle(hexColor, colorName = "Custom", vehicle = state.activeCar) {
    if (!vehicle) return { ok: false, msg: "No active vehicle" };
    if (!spendCash(GARAGE_PRICES.respray, "respray")) return { ok: false, msg: "Insufficient cash" };
    applyVehiclePaint(vehicle, hexColor);
    vehicle.paintHex = hexColor;
    return { ok: true, msg: `Resprayed ${colorName}` };
  }

  function clearWantedAtGarage() {
    if ((state.player.wantedLevel || 0) <= 0) return { ok: false, msg: "No active wanted level" };
    if (!spendCash(GARAGE_PRICES.clearWanted, "clearWanted")) return { ok: false, msg: "Insufficient cash" };
    if (policeAI) policeAI.clearWanted();
    return { ok: true, msg: "Plates swapped — Wanted cleared!" };
  }

  function tuneEngine(vehicle = state.activeCar) {
    if (!vehicle) return { ok: false, msg: "No active vehicle" };
    if (tunedVehicles.has(vehicle.id)) return { ok: false, msg: "Engine already tuned" };
    if (!spendCash(GARAGE_PRICES.engineTune, "engineTune")) return { ok: false, msg: "Insufficient cash" };
    tunedVehicles.add(vehicle.id);
    vehicle.spec = {
      ...vehicle.spec,
      accel: vehicle.spec.accel * 1.18,
      maxSpeed: vehicle.spec.maxSpeed * 1.14
    };
    vehicle.tuned = true;
    return { ok: true, msg: `${vehicle.spec.label} Stage-1 Tune installed!` };
  }

  function buySafehouse(poiId, price = 10000) {
    if (ownedSafehouses.has(poiId)) return { ok: true, msg: "Already owned" };
    if (!spendCash(price, `safehouse_${poiId}`)) return { ok: false, msg: "Insufficient cash" };
    ownedSafehouses.add(poiId);
    return { ok: true, msg: "Safehouse purchased!" };
  }

  function serialize() {
    return {
      cash: state.player.cash,
      ownedSafehouses: [...ownedSafehouses],
      tunedVehicles: [...tunedVehicles]
    };
  }

  function hydrate(data) {
    if (!data) return;
    if (typeof data.cash === "number") state.player.cash = Math.max(0, Math.round(data.cash));
    if (Array.isArray(data.ownedSafehouses)) {
      ownedSafehouses.clear();
      ownedSafehouses.add("sh_gandhidham");
      for (const id of data.ownedSafehouses) ownedSafehouses.add(id);
    }
    if (Array.isArray(data.tunedVehicles)) {
      tunedVehicles.clear();
      for (const id of data.tunedVehicles) tunedVehicles.add(id);
    }
  }

  return {
    addCash,
    spendCash,
    buyWeapon,
    buyArmor,
    repairVehicle,
    resprayVehicle,
    clearWantedAtGarage,
    tuneEngine,
    buySafehouse,
    isSafehouseOwned: id => ownedSafehouses.has(id),
    serialize,
    hydrate
  };
}
