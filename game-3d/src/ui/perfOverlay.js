// F3 real-time performance profiler overlay (FPS, frame time, draw calls, triangles, entities, LOD).
export function createPerfOverlay() {
  const el = document.getElementById("perfOverlay");
  let visible = false;
  let accumMs = 0;
  let frames = 0;
  let fps = 60;
  let frameMs = 16.7;

  function toggle() {
    visible = !visible;
    if (el) el.classList.toggle("open", visible);
    return visible;
  }

  function update({ rawDt, renderer, trafficStats, pedStats, policeStats, lodStats, quality }) {
    accumMs += rawDt * 1000;
    frames += 1;
    if (accumMs >= 400) {
      fps = Math.round((frames * 1000) / accumMs);
      frameMs = Math.round((accumMs / frames) * 10) / 10;
      accumMs = 0;
      frames = 0;
      if (visible && el) {
        const info = renderer && renderer.info ? renderer.info.render : { calls: 0, triangles: 0 };
        const tTier = trafficStats.full !== undefined ? ` (${trafficStats.full}f/${trafficStats.throttled}t/${trafficStats.sleeping}s, red:${trafficStats.stoppedAtRed || 0})` : "";
        const pTier = pedStats.full !== undefined ? ` (${pedStats.full}f/${pedStats.throttled}t/${pedStats.sleeping}s)` : "";
        el.textContent = [
          `FPS: ${fps} (${frameMs} ms)  |  QUALITY: ${String(quality).toUpperCase()}`,
          `DRAW CALLS: ${info.calls}  |  TRIS: ${Math.round(info.triangles / 1000)}k`,
          `TRAFFIC: ${trafficStats.active}/${trafficStats.total}${tTier}  |  POLICE: ${policeStats.officers}o/${policeStats.jeeps}j`,
          `PEDS: ${pedStats.active}/${pedStats.total}${pTier}  |  LOD: ${lodStats.visible}/${lodStats.total} (${lodStats.maxDist}m)`
        ].join("\n");
      }
    }
  }

  return { toggle, update, isVisible: () => visible };
}
