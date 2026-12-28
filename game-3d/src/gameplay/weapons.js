// Data-driven weapon catalog & player inventory (ready for M9 Ammu-Nation purchases).
export const WEAPON_CATALOG = {
  unarmed: {
    id: "unarmed",
    name: "Fists",
    kind: "melee",
    damage: 18,
    range: 3.2,
    fireRate: 2.2,
    magSize: 0,
    reloadTime: 0,
    pellets: 1,
    spread: 0,
    price: 0,
    color: 0xf8fafc
  },
  pistol: {
    id: "pistol",
    name: "9mm Pistol",
    kind: "gun",
    damage: 28,
    range: 65,
    fireRate: 4.5,
    magSize: 12,
    reloadTime: 1.1,
    pellets: 1,
    spread: 0.015,
    price: 1500,
    color: 0x334155
  },
  smg: {
    id: "smg",
    name: "Micro SMG",
    kind: "gun",
    damage: 17,
    range: 55,
    fireRate: 11,
    magSize: 30,
    reloadTime: 1.45,
    pellets: 1,
    spread: 0.045,
    price: 4500,
    color: 0x1e293b
  },
  shotgun: {
    id: "shotgun",
    name: "Pump Shotgun",
    kind: "gun",
    damage: 16,
    range: 28,
    fireRate: 1.25,
    magSize: 8,
    reloadTime: 1.85,
    pellets: 6,
    spread: 0.09,
    price: 6500,
    color: 0x475569
  },
  rifle: {
    id: "rifle",
    name: "AK Carbine",
    kind: "gun",
    damage: 34,
    range: 95,
    fireRate: 7.2,
    magSize: 30,
    reloadTime: 1.75,
    pellets: 1,
    spread: 0.024,
    price: 12000,
    color: 0x78350f
  }
};

export const WEAPON_ORDER = ["unarmed", "pistol", "smg", "shotgun", "rifle"];

export function createWeaponInventory() {
  const owned = new Set(["unarmed", "pistol"]);
  const mag = { unarmed: 0, pistol: 12, smg: 0, shotgun: 0, rifle: 0 };
  const reserve = { unarmed: 0, pistol: 60, smg: 0, shotgun: 0, rifle: 0 };
  let activeId = "pistol";

  function grantWeapon(id, bonusAmmo = 0) {
    const spec = WEAPON_CATALOG[id];
    if (!spec) return false;
    const isNew = !owned.has(id);
    owned.add(id);
    if (spec.kind === "gun") {
      if (isNew) mag[id] = spec.magSize;
      reserve[id] = Math.min(999, (reserve[id] || 0) + (bonusAmmo || spec.magSize * 3));
    }
    return true;
  }

  function addAmmo(id, amount) {
    const spec = WEAPON_CATALOG[id];
    if (!spec || spec.kind !== "gun" || !owned.has(id)) return false;
    reserve[id] = Math.min(999, (reserve[id] || 0) + amount);
    return true;
  }

  function equip(id) {
    if (!owned.has(id)) return false;
    activeId = id;
    return true;
  }

  function cycleNext() {
    const list = WEAPON_ORDER.filter(id => owned.has(id));
    if (list.length <= 1) return activeId;
    const idx = list.indexOf(activeId);
    activeId = list[(idx + 1) % list.length];
    return activeId;
  }

  function getActive() {
    const spec = WEAPON_CATALOG[activeId] || WEAPON_CATALOG.unarmed;
    return {
      spec,
      id: spec.id,
      mag: mag[spec.id] || 0,
      reserve: reserve[spec.id] || 0
    };
  }

  function consumeRound() {
    const spec = WEAPON_CATALOG[activeId];
    if (!spec || spec.kind !== "gun") return true;
    if ((mag[activeId] || 0) <= 0) return false;
    mag[activeId] -= 1;
    return true;
  }

  function finishReload() {
    const spec = WEAPON_CATALOG[activeId];
    if (!spec || spec.kind !== "gun") return false;
    const needed = spec.magSize - (mag[activeId] || 0);
    if (needed <= 0 || (reserve[activeId] || 0) <= 0) return false;
    const taken = Math.min(needed, reserve[activeId]);
    mag[activeId] += taken;
    reserve[activeId] -= taken;
    return true;
  }

  function serialize() {
    return { owned: [...owned], mag: { ...mag }, reserve: { ...reserve }, activeId };
  }

  function hydrate(data) {
    if (!data) return;
    if (Array.isArray(data.owned)) {
      owned.clear();
      owned.add("unarmed");
      for (const id of data.owned) if (WEAPON_CATALOG[id]) owned.add(id);
    }
    if (data.mag) Object.assign(mag, data.mag);
    if (data.reserve) Object.assign(reserve, data.reserve);
    if (data.activeId && owned.has(data.activeId)) activeId = data.activeId;
  }

  return { grantWeapon, addAmmo, equip, cycleNext, getActive, consumeRound, finishReload, isOwned: id => owned.has(id), serialize, hydrate };
}
