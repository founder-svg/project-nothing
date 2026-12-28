// Dynamic 24-Hour Day/Night Clock, Weather State Machine & Dusk Lighting Controller.
// Lightweight for iGPUs: uses shared emissive materials, 1 pooled headlight SpotLight, and 1 LineSegments rain buffer.

const KEYFRAMES = [
  { hour: 0, zenith: 0x050817, horizon: 0x1c1438, sunCol: 0x818cf8, fog: 0x0b1024, fogD: 0.0012, sunInt: 0.65, hemiSky: 0x4338ca, hemiGnd: 0x0f172a, hemiInt: 0.58, night: 1.0 },
  { hour: 5.5, zenith: 0x161b47, horizon: 0x8f4f6b, sunCol: 0xffb38a, fog: 0x5c3e59, fogD: 0.00105, sunInt: 0.95, hemiSky: 0x81689d, hemiGnd: 0x241d2e, hemiInt: 0.68, night: 0.65 },
  { hour: 7.0, zenith: 0x2563eb, horizon: 0xfdc689, sunCol: 0xffe4b5, fog: 0xd9c7b8, fogD: 0.0008, sunInt: 1.65, hemiSky: 0x93c5fd, hemiGnd: 0x7c5e42, hemiInt: 0.85, night: 0.1 },
  { hour: 12.5, zenith: 0x1d4ed8, horizon: 0xfde68a, sunCol: 0xfffbeb, fog: 0xd6e6f2, fogD: 0.00062, sunInt: 2.05, hemiSky: 0x93c5fd, hemiGnd: 0x85623d, hemiInt: 0.95, night: 0.0 },
  { hour: 17.75, zenith: 0x261d4a, horizon: 0xf4845f, sunCol: 0xffd180, fog: 0xd9736a, fogD: 0.00095, sunInt: 2.1, hemiSky: 0xffa67a, hemiGnd: 0x2e213d, hemiInt: 0.9, night: 0.2 },
  { hour: 19.5, zenith: 0x0f1030, horizon: 0x5c2c52, sunCol: 0xc084fc, fog: 0x1e1836, fogD: 0.00118, sunInt: 0.9, hemiSky: 0x4f46e5, hemiGnd: 0x111827, hemiInt: 0.65, night: 0.82 },
  { hour: 21.5, zenith: 0x050817, horizon: 0x241642, sunCol: 0x818cf8, fog: 0x0c1026, fogD: 0.00125, sunInt: 0.75, hemiSky: 0x4338ca, hemiGnd: 0x0f172a, hemiInt: 0.6, night: 1.0 },
  { hour: 24, zenith: 0x050817, horizon: 0x1c1438, sunCol: 0x818cf8, fog: 0x0b1024, fogD: 0.0012, sunInt: 0.65, hemiSky: 0x4338ca, hemiGnd: 0x0f172a, hemiInt: 0.58, night: 1.0 }
];

export const WEATHER_MODES = {
  clear: { label: "CLEAR", fogMul: 1.0, rainAmount: 0, dustAmount: 0, asphaltRough: 0.86, lightDim: 1.0, skyTint: 0xffffff, lightning: false },
  dust: { label: "KUTCH DUST", fogMul: 1.65, rainAmount: 0, dustAmount: 1.0, asphaltRough: 0.92, lightDim: 0.88, skyTint: 0xe6b87d, lightning: false },
  monsoon: { label: "MONSOON", fogMul: 1.45, rainAmount: 0.45, dustAmount: 0, asphaltRough: 0.34, lightDim: 0.72, skyTint: 0x7c8ea6, lightning: false },
  rain: { label: "HEAVY RAIN", fogMul: 1.9, rainAmount: 1.0, dustAmount: 0, asphaltRough: 0.22, lightDim: 0.58, skyTint: 0x5c6d87, lightning: true }
};

export const WEATHER_ORDER = ["clear", "dust", "monsoon", "rain"];

export const TIME_PRESETS = [
  { name: "GTA 6 SUNSET", hour: 17.75 },
  { name: "VICE NEON NIGHT", hour: 21.5 },
  { name: "RDR 2 GOLDEN NOON", hour: 12.5 },
  { name: "KUTCH DAWN", hour: 6.2 }
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpHex(c1, c2, t) {
  const r1 = (c1 >> 16) & 255;
  const g1 = (c1 >> 8) & 255;
  const b1 = c1 & 255;
  const r2 = (c2 >> 16) & 255;
  const g2 = (c2 >> 8) & 255;
  const b2 = c2 & 255;
  const r = Math.round(lerp(r1, r2, t));
  const g = Math.round(lerp(g1, g2, t));
  const b = Math.round(lerp(b1, b2, t));
  return (r << 16) | (g << 8) | b;
}

export function sampleTimeOfDay(hour) {
  const h = ((hour % 24) + 24) % 24;
  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[KEYFRAMES.length - 1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (h >= KEYFRAMES[i].hour && h <= KEYFRAMES[i + 1].hour) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.001, k1.hour - k0.hour);
  const t = (h - k0.hour) / span;
  // Compute sun direction arc across sky (East at 6h -> Overhead at 12h -> West at 18h)
  const dayRad = ((h - 6) / 12) * Math.PI;
  const sunX = -Math.cos(dayRad) * 0.78;
  const sunY = h >= 5.5 && h <= 18.8 ? Math.max(0.14, Math.sin(dayRad) * 0.85) : 0.48;
  const sunZ = -0.45;
  const len = Math.hypot(sunX, sunY, sunZ) || 1;

  return {
    zenith: lerpHex(k0.zenith, k1.zenith, t),
    horizon: lerpHex(k0.horizon, k1.horizon, t),
    sunCol: lerpHex(k0.sunCol, k1.sunCol, t),
    fog: lerpHex(k0.fog, k1.fog, t),
    fogDensity: lerp(k0.fogD, k1.fogD, t),
    sunInt: lerp(k0.sunInt, k1.sunInt, t),
    hemiSky: lerpHex(k0.hemiSky, k1.hemiSky, t),
    hemiGnd: lerpHex(k0.hemiGnd, k1.hemiGnd, t),
    hemiInt: lerp(k0.hemiInt, k1.hemiInt, t),
    nightFactor: lerp(k0.night, k1.night, t),
    sunDir: [sunX / len, sunY / len, sunZ / len]
  };
}

export function formatClock(hour) {
  const h = ((hour % 24) + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function createEnvironmentController({ scene, sunLight, hemiLight, skyUniforms, cloudUniforms = null, waterUniforms, matLib, eventBus }) {
  let hour = 17.75; // Starts at iconic GTA 6 sunset
  let hoursPerSec = 0.04; // 1 full 24h cycle ≈ 10 real-time minutes (smooth ambient drift)
  let timePaused = false;
  let weatherKey = "clear";
  let nightFactor = 0.2;
  let lightningTimer = 6.5;
  let flashIntensity = 0;

  // One pooled headlight SpotLight strictly for the player's active vehicle (iGPU-friendly)
  const headlight = typeof THREE !== "undefined" ? new THREE.SpotLight(0xfff4cc, 0, 58, Math.PI / 5.2, 0.55, 1.3) : null;
  if (headlight) {
    headlight.castShadow = false;
    scene.add(headlight);
    scene.add(headlight.target);
  }

  // Pooled rain streak LineSegments around camera (single draw call!)
  let rainLines = null;
  const RAIN_COUNT = 520;
  const rainOffsets = new Float32Array(RAIN_COUNT * 3);
  if (typeof THREE !== "undefined") {
    const pos = new Float32Array(RAIN_COUNT * 2 * 3);
    for (let i = 0; i < RAIN_COUNT; i++) {
      rainOffsets[i * 3] = ((i * 73.1) % 100) - 50;
      rainOffsets[i * 3 + 1] = ((i * 41.7) % 44);
      rainOffsets[i * 3 + 2] = ((i * 91.3) % 100) - 50;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.42, depthWrite: false });
    rainLines = new THREE.LineSegments(geo, mat);
    rainLines.visible = false;
    rainLines.frustumCulled = false;
    scene.add(rainLines);
  }

  function setHour(nextHour) {
    hour = ((nextHour % 24) + 24) % 24;
  }

  function setWeather(key) {
    if (!WEATHER_MODES[key]) return;
    weatherKey = key;
    if (eventBus) eventBus.emit("weather:changed", { weather: key, info: WEATHER_MODES[key] });
  }

  function cycleWeather() {
    const idx = WEATHER_ORDER.indexOf(weatherKey);
    const next = WEATHER_ORDER[(idx + 1) % WEATHER_ORDER.length];
    setWeather(next);
    return next;
  }

  function step(dt, state, cameraPos) {
    if (!timePaused && !state.isPaused && !state.mapOpen) {
      hour = (hour + hoursPerSec * dt) % 24;
    }

    const tod = sampleTimeOfDay(hour);
    const w = WEATHER_MODES[weatherKey];
    nightFactor = tod.nightFactor;

    // Lightning flash during heavy rain
    if (w.lightning && !state.isPaused && !state.mapOpen) {
      lightningTimer -= dt;
      if (lightningTimer <= 0) {
        flashIntensity = 1.6;
        lightningTimer = 7 + ((Math.floor(hour * 100) * 17) % 11);
        if (eventBus) eventBus.emit("weather:thunder", { intensity: 0.85 });
      }
    }
    flashIntensity *= Math.exp(-8 * dt);

    const fogCol = w.skyTint === 0xffffff ? tod.fog : lerpHex(tod.fog, w.skyTint, 0.45);
    const fogD = tod.fogDensity * w.fogMul;
    if (!scene.fog) scene.fog = new THREE.FogExp2(fogCol, fogD);
    else {
      scene.fog.color.setHex(fogCol);
      scene.fog.density = fogD;
    }

    sunLight.color.setHex(tod.sunCol);
    sunLight.intensity = tod.sunInt * w.lightDim + flashIntensity * 1.4;
    hemiLight.color.setHex(tod.hemiSky);
    hemiLight.groundColor.setHex(tod.hemiGnd);
    hemiLight.intensity = tod.hemiInt * Math.max(0.7, w.lightDim) + flashIntensity * 0.6;

    skyUniforms.uZenith.value.setHex(lerpHex(tod.zenith, w.skyTint, w.skyTint === 0xffffff ? 0 : 0.35));
    skyUniforms.uHorizon.value.setHex(lerpHex(tod.horizon, w.skyTint, w.skyTint === 0xffffff ? 0 : 0.4));
    skyUniforms.uSunCol.value.setHex(tod.sunCol);
    skyUniforms.uSunDir.value.set(...tod.sunDir).normalize();
    if (skyUniforms.uTurbidity) skyUniforms.uTurbidity.value = w.dustAmount > 0 ? 1.85 : w.rainAmount > 0 ? 1.45 : 1.0;
    if (skyUniforms.uNightFactor) skyUniforms.uNightFactor.value = nightFactor;

    if (cloudUniforms) {
      cloudUniforms.uTime.value += dt;
      cloudUniforms.uSunDir.value.set(...tod.sunDir).normalize();
      cloudUniforms.uSunCol.value.setHex(tod.sunCol);
      cloudUniforms.uSkyCol.value.setHex(lerpHex(tod.horizon, w.skyTint, w.skyTint === 0xffffff ? 0 : 0.4));
      cloudUniforms.uNightFactor.value = nightFactor;
      cloudUniforms.uCoverage.value = w.rainAmount > 0 ? 0.68 : w.dustAmount > 0 ? 0.36 : 0.44;
    }

    waterUniforms.uSunDir.value.set(...tod.sunDir).normalize();
    waterUniforms.uSunCol.value.setHex(tod.sunCol);
    waterUniforms.uSkyCol.value.setHex(lerpHex(tod.horizon, w.skyTint, w.skyTint === 0xffffff ? 0 : 0.4));
    if (waterUniforms.uWaveScale) waterUniforms.uWaveScale.value = w.rainAmount > 0 ? 1.45 : w.dustAmount > 0 ? 1.1 : 0.95;

    // Update road wetness & automatic dusk streetlamp emissives
    if (matLib && matLib.MAT) {
      if (matLib.MAT.asphalt) matLib.MAT.asphalt.roughness = w.asphaltRough;
      if (matLib.MAT.lampGlow) matLib.MAT.lampGlow.emissiveIntensity = 0.25 + nightFactor * 1.9 + (w.rainAmount > 0 ? 0.5 : 0);
      if (matLib.MAT.clockFace) matLib.MAT.clockFace.emissiveIntensity = 0.45 + nightFactor * 1.1;
    }

    // Active player vehicle headlight beam
    if (headlight) {
      const active = state.player.inCar && state.activeCar;
      const beamOn = active && (nightFactor > 0.32 || w.rainAmount > 0.3);
      headlight.intensity = beamOn ? Math.min(2.6, 1.2 + nightFactor * 1.4) : 0;
      if (beamOn) {
        const car = state.activeCar;
        const cos = Math.cos(car.angle);
        const sin = Math.sin(car.angle);
        headlight.position.set(car.x + cos * 1.9, car.y + 1.15, car.z + sin * 1.9);
        headlight.target.position.set(car.x + cos * 26, car.y + 0.1, car.z + sin * 26);
      }
    }

    // Rain particle update
    if (rainLines && cameraPos) {
      const activeRain = w.rainAmount > 0;
      rainLines.visible = activeRain;
      if (activeRain) {
        const attr = rainLines.geometry.attributes.position;
        const arr = attr.array;
        const fallSpeed = 38 * (0.6 + w.rainAmount * 0.6);
        const streakLen = 1.6 + w.rainAmount * 1.1;
        const drawCount = Math.floor(RAIN_COUNT * w.rainAmount);
        for (let i = 0; i < RAIN_COUNT; i++) {
          if (i >= drawCount) {
            arr[i * 6 + 1] = -999;
            arr[i * 6 + 4] = -999;
            continue;
          }
          rainOffsets[i * 3 + 1] -= fallSpeed * dt;
          if (rainOffsets[i * 3 + 1] < -4) rainOffsets[i * 3 + 1] += 44;
          const rx = cameraPos.x + rainOffsets[i * 3];
          const ry = cameraPos.y + rainOffsets[i * 3 + 1] - 12;
          const rz = cameraPos.z + rainOffsets[i * 3 + 2];
          arr[i * 6] = rx;
          arr[i * 6 + 1] = ry;
          arr[i * 6 + 2] = rz;
          arr[i * 6 + 3] = rx - 0.18;
          arr[i * 6 + 4] = ry - streakLen;
          arr[i * 6 + 5] = rz;
        }
        attr.needsUpdate = true;
      }
    }

    return { hour, clockLabel: formatClock(hour), weatherKey, weatherLabel: w.label, nightFactor, sunDir: tod.sunDir };
  }

  return {
    setHour,
    setWeather,
    cycleWeather,
    setTimePaused: v => { timePaused = Boolean(v); },
    step,
    getState: () => ({ hour, clockLabel: formatClock(hour), weatherKey, weatherLabel: WEATHER_MODES[weatherKey].label, nightFactor })
  };
}
