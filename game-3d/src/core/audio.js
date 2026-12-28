// Procedural Web Audio API Engine (zero external copyrighted audio files required).
// Provides RPM-pitched vehicle engine, tire drift screech, Indian dual-tone horn, rain bed, thunder & impact SFX.
export function createAudioEngine({ eventBus } = {}) {
  let ctx = null;
  let master = null;
  let engineOsc = null;
  let engineGain = null;
  let engineFilter = null;
  let screechGain = null;
  let rainGain = null;
  let sirenOsc = null;
  let sirenGain = null;
  let sirenLfo = null;
  let noiseBuf = null;
  let muted = false;
  let unlocked = false;

  function makeNoiseBuffer(audioCtx) {
    const len = audioCtx.sampleRate * 2;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function unlock() {
    if (unlocked || typeof window === "undefined") return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.35;
      master.connect(ctx.destination);

      noiseBuf = makeNoiseBuffer(ctx);

      // Continuous RPM-pitched engine
      engineOsc = ctx.createOscillator();
      engineOsc.type = "sawtooth";
      engineOsc.frequency.value = 55;
      engineFilter = ctx.createBiquadFilter();
      engineFilter.type = "lowpass";
      engineFilter.frequency.value = 240;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0;
      engineOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(master);
      engineOsc.start();

      // Drift tire screech loop
      const screechSrc = ctx.createBufferSource();
      screechSrc.buffer = noiseBuf;
      screechSrc.loop = true;
      const screechBand = ctx.createBiquadFilter();
      screechBand.type = "bandpass";
      screechBand.frequency.value = 1450;
      screechBand.Q.value = 5.5;
      screechGain = ctx.createGain();
      screechGain.gain.value = 0;
      screechSrc.connect(screechBand);
      screechBand.connect(screechGain);
      screechGain.connect(master);
      screechSrc.start();

      // Rain ambience loop
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = noiseBuf;
      rainSrc.loop = true;
      const rainBand = ctx.createBiquadFilter();
      rainBand.type = "bandpass";
      rainBand.frequency.value = 950;
      rainBand.Q.value = 0.6;
      rainGain = ctx.createGain();
      rainGain.gain.value = 0;
      rainSrc.connect(rainBand);
      rainBand.connect(rainGain);
      rainGain.connect(master);
      rainSrc.start();

      // Police siren loop (auto-fades in when wanted >= 2)
      sirenOsc = ctx.createOscillator();
      sirenOsc.type = "triangle";
      sirenOsc.frequency.value = 720;
      sirenLfo = ctx.createOscillator();
      sirenLfo.type = "sine";
      sirenLfo.frequency.value = 1.6;
      const sirenDepth = ctx.createGain();
      sirenDepth.gain.value = 180;
      sirenLfo.connect(sirenDepth);
      sirenDepth.connect(sirenOsc.frequency);
      sirenGain = ctx.createGain();
      sirenGain.gain.value = 0;
      sirenOsc.connect(sirenGain);
      sirenGain.connect(master);
      sirenOsc.start();
      sirenLfo.start();

      unlocked = true;
      return true;
    } catch (_) {
      return false;
    }
  }

  function playHorn(gainScale = 1.0) {
    if (!unlocked || muted || !ctx || !master) return;
    const now = ctx.currentTime;
    const peak = Math.max(0.015, 0.16 * gainScale);
    const hold = Math.max(0.01, 0.14 * gainScale);
    for (const freq of [440, 554.37]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(peak, now + 0.02);
      g.gain.setValueAtTime(hold, now + 0.24);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.36);
    }
  }

  function playImpact(intensity = 0.5) {
    if (!unlocked || muted || !ctx || !master || !noiseBuf) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 180;
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.45, intensity * 0.4), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(lp);
    lp.connect(g);
    g.connect(master);
    src.start(now);
    src.stop(now + 0.24);
  }

  function playThunder() {
    if (!unlocked || muted || !ctx || !master || !noiseBuf) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 110;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
    src.connect(lp);
    lp.connect(g);
    g.connect(master);
    src.start(now);
    src.stop(now + 2.7);
  }

  function playDoorClick() {
    if (!unlocked || muted || !ctx || !master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.08);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  function playGunshot(weaponId = "pistol") {
    if (!unlocked || muted || !ctx || !master || !noiseBuf) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = weaponId === "shotgun" ? 520 : weaponId === "rifle" ? 880 : 1250;
    bp.Q.value = 0.85;
    const g = ctx.createGain();
    g.gain.setValueAtTime(weaponId === "shotgun" ? 0.36 : 0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (weaponId === "shotgun" ? 0.24 : 0.12));
    src.connect(bp);
    bp.connect(g);
    g.connect(master);
    src.start(now);
    src.stop(now + 0.26);
  }

  function playExplosion() {
    if (!unlocked || muted || !ctx || !master || !noiseBuf) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 160;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    src.connect(lp);
    lp.connect(g);
    g.connect(master);
    src.start(now);
    src.stop(now + 0.95);
  }

  function playReload() {
    if (!unlocked || muted || !ctx || !master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.setValueAtTime(760, now + 0.08);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  if (eventBus) {
    eventBus.on("vehicle:impact", ({ speed }) => playImpact(Math.min(1, (speed || 10) / 30)));
    eventBus.on("vehicle:entered", playDoorClick);
    eventBus.on("vehicle:exited", playDoorClick);
    eventBus.on("weather:thunder", playThunder);
    eventBus.on("combat:shot", ({ weaponId, kind }) => {
      if (kind === "gun") playGunshot(weaponId);
      else playImpact(0.4);
    });
    eventBus.on("combat:explosion", playExplosion);
    eventBus.on("combat:reload", playReload);
    eventBus.on("traffic:horn", ({ distToPlayer = 40 }) => {
      const scale = Math.max(0.08, Math.min(0.45, 1 - distToPlayer / 110));
      playHorn(scale);
    });
  }

  function update({ inCar, vehicle, paused, rainAmount = 0, wantedLevel = 0 }) {
    if (!unlocked || !ctx) return;
    const now = ctx.currentTime;
    if (paused || muted) {
      engineGain.gain.setTargetAtTime(0, now, 0.08);
      screechGain.gain.setTargetAtTime(0, now, 0.06);
      rainGain.gain.setTargetAtTime(0, now, 0.12);
      if (sirenGain) sirenGain.gain.setTargetAtTime(0, now, 0.12);
      return;
    }

    if (inCar && vehicle && vehicle.spec) {
      const ratio = Math.min(1.2, Math.abs(vehicle.speed) / Math.max(10, vehicle.spec.maxSpeed));
      const baseHz = vehicle.spec.category === "bike" || vehicle.spec.category === "scooter"
        ? 78
        : vehicle.spec.category === "truck"
          ? 42
          : vehicle.spec.category === "three_wheeler"
            ? 70
            : 54;
      engineOsc.frequency.setTargetAtTime(baseHz + ratio * 125, now, 0.06);
      engineFilter.frequency.setTargetAtTime(210 + ratio * 520, now, 0.06);
      engineGain.gain.setTargetAtTime(0.07 + ratio * 0.1, now, 0.06);
      screechGain.gain.setTargetAtTime(vehicle.drifting ? 0.12 : 0, now, 0.05);
    } else {
      engineGain.gain.setTargetAtTime(0, now, 0.08);
      screechGain.gain.setTargetAtTime(0, now, 0.05);
    }

    rainGain.gain.setTargetAtTime(rainAmount * 0.14, now, 0.2);
    if (sirenGain) sirenGain.gain.setTargetAtTime(wantedLevel >= 2 ? 0.055 : 0, now, 0.25);
  }

  function setMuted(val) {
    muted = Boolean(val);
    if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.35, ctx.currentTime, 0.05);
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  return { unlock, update, playHorn, playImpact, playThunder, setMuted, toggleMute, isMuted: () => muted, isUnlocked: () => unlocked };
}
