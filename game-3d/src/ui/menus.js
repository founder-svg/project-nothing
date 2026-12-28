// Interactive Shop (Ammu-Nation), Mod Garage & Safehouse Modal UI.
import { ARMOR_PRICE, formatINR, GARAGE_PRICES, PAINT_COLORS } from "../gameplay/economy.js";
import { WEAPON_CATALOG } from "../gameplay/weapons.js";

export function createShopModal({ state, economy, combat, interiors, onClose }) {
  const overlay = document.getElementById("shopOverlay");
  const titleEl = document.getElementById("shopTitle");
  const subEl = document.getElementById("shopSub");
  const cashEl = document.getElementById("shopCash");
  const bodyEl = document.getElementById("shopBody");
  const msgEl = document.getElementById("shopMsg");
  const closeBtn = document.getElementById("shopCloseBtn");

  let isOpen = false;
  let currentPoi = null;

  function setMessage(text, ok = true) {
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.style.color = ok ? "#4ade80" : "#f87171";
  }

  function refreshCash() {
    if (cashEl) cashEl.textContent = formatINR(state.player.cash);
  }

  function addActionBtn(label, subLabel, handler) {
    const btn = document.createElement("button");
    btn.className = "shop-item-btn";
    const left = document.createElement("span");
    left.textContent = label;
    const right = document.createElement("span");
    right.className = "shop-price";
    right.textContent = subLabel;
    btn.append(left, right);
    btn.onclick = () => {
      const res = handler();
      if (res && res.msg) setMessage(res.msg, res.ok);
      refreshCash();
      renderBody();
    };
    bodyEl.appendChild(btn);
  }

  function renderBody() {
    if (!bodyEl || !currentPoi) return;
    bodyEl.innerHTML = "";
    refreshCash();

    if (currentPoi.type === "weapon") {
      if (subEl) subEl.textContent = "Ammu-Nation — Weapons, Ammo & Body Armor";
      for (const id of ["pistol", "smg", "shotgun", "rifle"]) {
        const w = WEAPON_CATALOG[id];
        const owned = combat.inventory.isOwned(id);
        addActionBtn(
          owned ? `${w.name} — Ammo (+${w.magSize * 2})` : w.name,
          owned ? formatINR(400) : formatINR(w.price),
          () => economy.buyWeapon(id)
        );
      }
      addActionBtn("Kevlar Body Armor (100%)", formatINR(ARMOR_PRICE), () => economy.buyArmor());
    } else if (currentPoi.type === "garage") {
      if (subEl) subEl.textContent = "Mod Shop — Repair, Respray, Tune & Clear Heat";
      if (!state.activeCar) {
        setMessage("Drive or own a vehicle to customize!", false);
        return;
      }
      addActionBtn(`Repair ${state.activeCar.spec.label}`, formatINR(GARAGE_PRICES.repair), () => economy.repairVehicle());
      addActionBtn("Stage-1 Engine Tune (+14% Speed)", state.activeCar.tuned ? "INSTALLED" : formatINR(GARAGE_PRICES.engineTune), () => economy.tuneEngine());
      addActionBtn("Swap Plates (Clear Wanted)", (state.player.wantedLevel || 0) > 0 ? formatINR(GARAGE_PRICES.clearWanted) : "CLEAN", () => economy.clearWantedAtGarage());

      const paintLabel = document.createElement("div");
      paintLabel.className = "section-label";
      paintLabel.textContent = `Respray Paint (${formatINR(GARAGE_PRICES.respray)})`;
      bodyEl.appendChild(paintLabel);

      const grid = document.createElement("div");
      grid.className = "paint-grid";
      for (const pc of PAINT_COLORS) {
        const sw = document.createElement("button");
        sw.className = "paint-swatch";
        sw.style.background = `#${pc.hex.toString(16).padStart(6, "0")}`;
        sw.title = pc.name;
        sw.onclick = () => {
          const res = economy.resprayVehicle(pc.hex, pc.name);
          setMessage(res.msg, res.ok);
          refreshCash();
        };
        grid.appendChild(sw);
      }
      bodyEl.appendChild(grid);
    } else if (currentPoi.type === "safehouse") {
      const owned = economy.isSafehouseOwned(currentPoi.id);
      if (subEl) subEl.textContent = owned ? "Owned Safehouse — Rest, Heal & Enter" : "Property for Sale";
      if (!owned) {
        addActionBtn(`Buy ${currentPoi.name}`, formatINR(10000), () => economy.buySafehouse(currentPoi.id, 10000));
      } else {
        addActionBtn("Enter Interior Room", "FREE", () => {
          interiors.enterSafehouse(currentPoi);
          close();
          return { ok: true, msg: "Entered safehouse" };
        });
        addActionBtn("Rest & Restore Full Health", "FREE", () => {
          combat.healPlayer(100, 0);
          return { ok: true, msg: "Health restored to 100%!" };
        });
      }
    }
  }

  function open(poi) {
    if (!overlay || !poi) return;
    currentPoi = poi;
    isOpen = true;
    if (titleEl) titleEl.textContent = poi.name;
    setMessage("Select an option below", true);
    renderBody();
    overlay.classList.add("open");
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    currentPoi = null;
    if (overlay) overlay.classList.remove("open");
    if (onClose) onClose();
  }

  if (closeBtn) closeBtn.onclick = close;

  return { open, close, isOpen: () => isOpen };
}
