// Dirty-checked HUD, landmark toast, and error/context-lost banner controller.
export function createHudController() {
  const hudDistrictEl = document.getElementById("hudDistrict");
  const hudStatsEl = document.getElementById("hudStats");
  const hudModeEl = document.getElementById("hudMode");
  const toastTitleEl = document.getElementById("toastTitle");
  const toastDescEl = document.getElementById("toastDesc");
  const hpFillEl = document.getElementById("hpFill");
  const armorFillEl = document.getElementById("armorFill");
  const staminaFillEl = document.getElementById("staminaFill");
  const damageVignetteEl = document.getElementById("damageVignette");
  const hudWeaponEl = document.getElementById("hudWeapon");
  const hudCashEl = document.getElementById("hudCash");
  const hudWantedEl = document.getElementById("hudWanted");
  const missionBannerEl = document.getElementById("missionBanner");
  const missionTitleEl = document.getElementById("missionTitle");
  const missionDetailEl = document.getElementById("missionDetail");
  const reticleEl = document.getElementById("aimReticle");
  const wastedOverlayEl = document.getElementById("wastedOverlay");
  const statusTitleEl = document.getElementById("statusTitle");
  const statusSubEl = document.getElementById("statusSub");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const fullmapOverlay = document.getElementById("fullmapOverlay");

  const cache = {
    dist: "",
    stats: "",
    mode: "",
    weapon: "",
    cash: -1,
    wanted: -1,
    hp: -1,
    armor: -1,
    stamina: -1,
    exhausted: false,
    missionKey: "",
    landmarkId: "",
    lastLandmarkScan: 0
  };

  function setTextIfChanged(el, key, value) {
    if (el && cache[key] !== value) {
      el.textContent = value;
      cache[key] = value;
    }
  }

  function update({ state, world, presetName, nowMs, combatInfo = null, aiming = false, policeInfo = null, missionInfo = null }) {
    const distName = world.getDistrictAt(state.player.x, state.player.z);
    setTextIfChanged(hudDistrictEl, "dist", distName);

    const kmh = state.player.inCar && state.activeCar
      ? Math.round(Math.abs(state.activeCar.speed) * 3.6)
      : 0;
    const driftTag = state.player.inCar && state.activeCar && state.activeCar.drifting ? "  •  DRIFT" : "";
    setTextIfChanged(hudStatsEl, "stats", `SPEED: ${kmh} km/h${driftTag}  |  ${presetName}`);

    const vehLabel = state.player.inCar && state.activeCar && state.activeCar.spec
      ? `${state.activeCar.spec.label} (${Math.round((state.activeCar.health / state.activeCar.maxHealth) * 100)}%)`
      : null;
    const modeStr = state.player.inCar
      ? `${vehLabel || "IN VEHICLE"} — F Exit | Space Drift`
      : "ON FOOT — F near vehicle | Shift Sprint | Space Jump";
    setTextIfChanged(hudModeEl, "mode", modeStr);

    const stamVal = Math.round(state.player.stamina !== undefined ? state.player.stamina : 100);
    if (staminaFillEl) {
      if (cache.stamina !== stamVal) {
        cache.stamina = stamVal;
        const maxS = state.player.maxStamina || 100;
        staminaFillEl.style.width = `${Math.max(0, Math.min(100, (stamVal / maxS) * 100))}%`;
      }
      const ex = Boolean(state.player.exhausted);
      if (cache.exhausted !== ex) {
        cache.exhausted = ex;
        staminaFillEl.classList.toggle("exhausted", ex);
      }
    }

    if (combatInfo) {
      if (hpFillEl && cache.hp !== combatInfo.health) {
        cache.hp = combatInfo.health;
        hpFillEl.style.width = `${Math.max(0, Math.min(100, (combatInfo.health / combatInfo.maxHealth) * 100))}%`;
      }
      if (armorFillEl && cache.armor !== combatInfo.armor) {
        cache.armor = combatInfo.armor;
        armorFillEl.style.width = `${Math.max(0, Math.min(100, combatInfo.armor))}%`;
      }
      const wLabel = combatInfo.kind === "gun"
        ? `${combatInfo.weaponName.toUpperCase()} • ${combatInfo.reloading ? "RELOADING..." : `${combatInfo.mag} / ${combatInfo.reserve}`}`
        : combatInfo.weaponName.toUpperCase();
      setTextIfChanged(hudWeaponEl, "weapon", wLabel);
    }

    const cashVal = Math.max(0, Math.round(state.player.cash || 0));
    if (hudCashEl && cache.cash !== cashVal) {
      cache.cash = cashVal;
      hudCashEl.textContent = `₹${cashVal.toLocaleString("en-IN")}`;
    }

    const stars = state.player.wantedLevel || 0;
    if (hudWantedEl) {
      hudWantedEl.classList.toggle("cooling", Boolean(policeInfo && policeInfo.cooling));
      if (cache.wanted !== stars) {
        cache.wanted = stars;
        hudWantedEl.classList.toggle("active", stars > 0);
        hudWantedEl.textContent = stars > 0 ? "★".repeat(stars) + "☆".repeat(Math.max(0, 5 - stars)) : "";
      }
    }

    if (reticleEl) {
      const showReticle = !state.isPaused && !state.mapOpen && !state.player.inCar && (aiming || (combatInfo && combatInfo.kind === "gun"));
      reticleEl.classList.toggle("visible", Boolean(showReticle));
    }

    if (missionBannerEl) {
      const vis = Boolean(missionInfo && missionInfo.visible && !state.isPaused && !state.mapOpen);
      missionBannerEl.classList.toggle("visible", vis);
      if (vis) {
        const key = `${missionInfo.title}|${missionInfo.detail}`;
        if (cache.missionKey !== key) {
          cache.missionKey = key;
          if (missionTitleEl) missionTitleEl.textContent = missionInfo.title;
          if (missionDetailEl) missionDetailEl.textContent = missionInfo.detail;
        }
      }
    }

    if (nowMs - cache.lastLandmarkScan > 250) {
      cache.lastLandmarkScan = nowMs;
      const nearest = world.findNearestBuilding(state.player.x, state.player.z);
      if (nearest && cache.landmarkId !== nearest.id) {
        cache.landmarkId = nearest.id;
        if (toastTitleEl) toastTitleEl.textContent = nearest.name;
        if (toastDescEl) toastDescEl.textContent = `${nearest.district} — ${nearest.info}`;
      }
    }
  }

  function syncOverlays({ isPaused, mapOpen, pointerLocked }) {
    if (pauseOverlay) pauseOverlay.classList.toggle("open", isPaused);
    if (fullmapOverlay) fullmapOverlay.classList.toggle("open", mapOpen);
    const playing = !isPaused && !mapOpen;
    document.body.classList.toggle("gameplay-active", playing);
    document.body.classList.toggle("pointer-locked", playing && pointerLocked);
  }

  function syncPresetButtons(idx) {
    document.querySelectorAll("[data-preset]").forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.preset) === idx);
    });
  }

  function syncWeatherButtons(key) {
    document.querySelectorAll("[data-weather]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.weather === key);
    });
  }

  function syncMuteButton(muted) {
    const btn = document.getElementById("audioToggleBtn");
    if (btn) {
      btn.textContent = muted ? "Audio: Muted (N)" : "Audio: On (N)";
      btn.classList.toggle("active", !muted);
    }
  }

  function showBanner(title, detail, withRetry = true) {
    const div = document.createElement("div");
    div.className = "game-error-overlay";
    const strong = document.createElement("b");
    strong.textContent = title;
    div.appendChild(strong);
    div.appendChild(document.createElement("br"));
    const span = document.createElement("span");
    span.textContent = detail;
    div.appendChild(span);
    if (withRetry) {
      div.appendChild(document.createElement("br"));
      const btn = document.createElement("button");
      btn.textContent = "Reload";
      btn.onclick = () => location.reload();
      div.appendChild(btn);
    }
    document.body.appendChild(div);
    return div;
  }

  function syncQualityButtons(level) {
    document.querySelectorAll("[data-q]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.q === level);
    });
  }

  function setStatusOverlay(open, title = "WASTED", sub = "Transporting to nearest hospital...") {
    if (!wastedOverlayEl) return;
    wastedOverlayEl.classList.toggle("open", open);
    if (statusTitleEl) statusTitleEl.textContent = title;
    if (statusSubEl) statusSubEl.textContent = sub;
  }

  let flashTimer = null;
  function flashDamage() {
    if (!damageVignetteEl) return;
    damageVignetteEl.classList.add("flash");
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      damageVignetteEl.classList.remove("flash");
      flashTimer = null;
    }, 180);
  }

  return { update, syncOverlays, syncPresetButtons, syncQualityButtons, syncWeatherButtons, syncMuteButton, setStatusOverlay, showBanner, flashDamage, pauseOverlay, fullmapOverlay };
}
