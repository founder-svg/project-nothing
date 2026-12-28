// Distance-based visibility LOD culling manager with hysteresis (prevents popping during high-speed driving).
const QUALITY_LOD_DIST = {
  low: 290,
  med: 480,
  high: 780
};

export function createLODManager({ targets = [], hysteresis = 35 } = {}) {
  let maxDist = QUALITY_LOD_DIST.med;
  let timer = 0;
  let visibleCount = targets.length;

  function setQuality(level) {
    maxDist = QUALITY_LOD_DIST[level] || QUALITY_LOD_DIST.med;
    timer = 0; // Apply on next update
  }

  function update(dt, px, pz, force = false) {
    timer -= dt;
    if (!force && timer > 0) return;
    timer = 0.25; // Lightweight 4 Hz check

    const hideDist = maxDist + hysteresis;
    const showDist = Math.max(40, maxDist - hysteresis);
    const hideSq = hideDist * hideDist;
    const showSq = showDist * showDist;
    let vis = 0;

    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      const dx = t.x - px;
      const dz = t.z - pz;
      const dSq = dx * dx + dz * dz;
      const obj = t.object;
      if (!obj) continue;
      if (obj.visible && dSq > hideSq) {
        obj.visible = false;
      } else if (!obj.visible && dSq < showSq) {
        obj.visible = true;
      }
      if (obj.visible) vis++;
    }
    visibleCount = vis;
  }

  return {
    setQuality,
    update,
    getStats: () => ({ visible: visibleCount, total: targets.length, maxDist })
  };
}
