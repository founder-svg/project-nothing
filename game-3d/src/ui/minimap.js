// Dynamic Vector Minimap & Fullscreen World Map renderer synced to worldData + roadGraph + POIs.
// Supports Vector (default, 100% accurate to 3D world) vs Artwork overlay, plus click-to-set GPS waypoint.
const MINI_COLORS = {
  0: "#c9a679", 1: "#4d7c4f", 2: "#16698a", 3: "#9e7b52",
  4: "#475569", 5: "#ffb84d", 6: "#94a3b8", 7: "#334155", 8: "#e6cfa3"
};

export function createMinimapRenderer({ world, roadGraph, trafficLights = null, miniCanvas, fullCanvas, mapImageUrl = "./island_map.jpg" }) {
  const miniCtx = miniCanvas ? miniCanvas.getContext("2d") : null;
  const fullCtx = fullCanvas ? fullCanvas.getContext("2d") : null;

  let mode = "vector"; // "vector" | "artwork"
  let waypoint = null; // { x, z } user-clicked waypoint
  let objective = null; // { x, z, label } active mission objective

  const islandMapImg = new Image();
  let islandMapReady = false;
  islandMapImg.onload = () => { islandMapReady = true; };
  islandMapImg.src = mapImageUrl;

  // Bake high-contrast static vector base map once (drawn directly from live tiles, roads, buildings, POIs)
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = 1280;
  baseCanvas.height = 720;
  const bctx = baseCanvas.getContext("2d");
  const bxScale = baseCanvas.width / world.WORLD_W;
  const bzScale = baseCanvas.height / world.WORLD_D;
  const tileW = baseCanvas.width / world.COLS;
  const tileH = baseCanvas.height / world.ROWS;

  for (let r = 0; r < world.ROWS; r++) {
    for (let c = 0; c < world.COLS; c++) {
      bctx.fillStyle = MINI_COLORS[world.tiles[r][c]] || "#c9a679";
      bctx.fillRect(c * tileW, r * tileH, tileW + 0.6, tileH + 0.6);
    }
  }

  // Vector railways
  if (roadGraph) {
    bctx.strokeStyle = "#cbd5e1";
    bctx.lineWidth = 2;
    bctx.setLineDash([6, 5]);
    for (const rl of roadGraph.railways) {
      bctx.beginPath();
      rl.points.forEach((p, i) => {
        if (i === 0) bctx.moveTo(p.x * bxScale, p.z * bzScale);
        else bctx.lineTo(p.x * bxScale, p.z * bzScale);
      });
      bctx.stroke();
    }
    bctx.setLineDash([]);

    // Vector highways
    for (const road of roadGraph.roads) {
      bctx.strokeStyle = road.kind === "arterial" ? "#ff4fd8" : "#ffb84d";
      bctx.lineWidth = road.kind === "arterial" ? 4.5 : 3.5;
      bctx.lineCap = "round";
      bctx.lineJoin = "round";
      bctx.beginPath();
      road.points.forEach((p, i) => {
        if (i === 0) bctx.moveTo(p.x * bxScale, p.z * bzScale);
        else bctx.lineTo(p.x * bxScale, p.z * bzScale);
      });
      bctx.stroke();
    }
  }

  // Building footprints
  bctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  bctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
  bctx.lineWidth = 0.7;
  for (const b of world.buildings) {
    if (b.passable) continue;
    bctx.save();
    bctx.translate(b.cx * bxScale, b.cz * bzScale);
    bctx.rotate(-b.rotY);
    const rw = b.w * bxScale;
    const rd = b.d * bzScale;
    bctx.fillRect(-rw * 0.5, -rd * 0.5, rw, rd);
    bctx.strokeRect(-rw * 0.5, -rd * 0.5, rw, rd);
    bctx.restore();
  }

  // District labels baked cleanly
  const districtLabels = [
    ["GANDHIDHAM", 145, 60], ["ADIPUR", 92, 61], ["ANJAR", 44, 34],
    ["GIDC", 78, 25], ["SHINAY LAKE", 62, 97], ["KANDLA AIRPORT", 142, 29],
    ["KANDLA PORT", 168, 95]
  ];
  bctx.font = "800 16px Inter, sans-serif";
  bctx.textAlign = "center";
  bctx.lineWidth = 4;
  bctx.strokeStyle = "rgba(8, 12, 20, 0.85)";
  bctx.fillStyle = "#ffffff";
  for (const [name, c, r] of districtLabels) {
    const lx = (c / world.COLS) * baseCanvas.width;
    const ly = (r / world.ROWS) * baseCanvas.height;
    bctx.strokeText(name, lx, ly);
    bctx.fillText(name, lx, ly);
  }

  // Click-to-set / right-click-to-clear GPS waypoint on fullscreen map
  if (fullCanvas) {
    fullCanvas.addEventListener("click", e => {
      const rect = fullCanvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const nz = (e.clientY - rect.top) / rect.height;
      waypoint = { x: nx * world.WORLD_W, z: nz * world.WORLD_D };
    });
    fullCanvas.addEventListener("contextmenu", e => {
      e.preventDefault();
      waypoint = null;
    });
  }

  let lastMiniDrawMs = 0;

  function drawPlayerArrow(ctx, x, y, angle, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = "#ff4fd8";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(9 * scale, 0);
    ctx.lineTo(-6 * scale, -6 * scale);
    ctx.lineTo(-3 * scale, 0);
    ctx.lineTo(-6 * scale, 6 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawPois(ctx, sx, sy, w, h, cropX, cropY, cropW, cropH, isFull) {
    if (!roadGraph) return;
    for (const poi of roadGraph.pois) {
      const px = poi.x * sx;
      const py = poi.z * sy;
      if (!isFull && (px < cropX - 10 || px > cropX + cropW + 10 || py < cropY - 10 || py > cropY + cropH + 10)) continue;
      const dx = isFull ? px : ((px - cropX) / cropW) * w;
      const dy = isFull ? py : ((py - cropY) / cropH) * h;
      const rad = isFull ? 10 : 6;
      ctx.fillStyle = "#0b0f17";
      ctx.strokeStyle = poi.style.color;
      ctx.lineWidth = isFull ? 2.4 : 1.8;
      ctx.beginPath();
      ctx.arc(dx, dy, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isFull) {
        ctx.fillStyle = poi.style.color;
        ctx.font = "800 10px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(poi.style.icon, dx, dy + 0.5);
      }
    }
  }

  function render(targetCtx, w, h, state, isFullMap, nowMs) {
    if (!targetCtx) return;
    const refEntity = state.player.inCar && state.activeCar ? state.activeCar : state.player;
    const pxNorm = refEntity.x / world.WORLD_W;
    const pzNorm = refEntity.z / world.WORLD_D;
    const pAngle = refEntity.angle;

    const useArtwork = mode === "artwork" && islandMapReady;
    const srcCanvas = useArtwork ? islandMapImg : baseCanvas;
    const sw = useArtwork ? islandMapImg.naturalWidth : baseCanvas.width;
    const sh = useArtwork ? islandMapImg.naturalHeight : baseCanvas.height;

    targetCtx.imageSmoothingEnabled = true;
    targetCtx.imageSmoothingQuality = "high";

    if (isFullMap) {
      targetCtx.drawImage(srcCanvas, 0, 0, w, h);
      drawPois(targetCtx, w / world.WORLD_W, h / world.WORLD_D, w, h, 0, 0, w, h, true);

      // Vehicle blips (unified fleet array)
      for (const c of state.vehicles) {
        if (c === state.activeCar && state.player.inCar) continue;
        const cx = (c.x / world.WORLD_W) * w;
        const cz = (c.z / world.WORLD_D) * h;
        targetCtx.fillStyle = c.isPolice
          ? (Math.sin(nowMs * 0.014) > 0 ? "#ef4444" : "#3b82f6")
          : (c.isNpcVehicle ? "#ffb84d" : "#32e6ff");
        targetCtx.strokeStyle = "#0f172a";
        targetCtx.lineWidth = 1.5;
        targetCtx.beginPath();
        targetCtx.arc(cx, cz, 4.5, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.stroke();
      }

      const px = pxNorm * w;
      const pz = pzNorm * h;
      const activeTarget = objective || waypoint;
      if (activeTarget) {
        const lineCol = objective ? "#fbbf24" : "#ff4fd8";
        const wx = (activeTarget.x / world.WORLD_W) * w;
        const wz = (activeTarget.z / world.WORLD_D) * h;
        targetCtx.strokeStyle = lineCol;
        targetCtx.lineWidth = 2.6;
        targetCtx.setLineDash([7, 6]);
        targetCtx.beginPath();
        targetCtx.moveTo(px, pz);
        targetCtx.lineTo(wx, wz);
        targetCtx.stroke();
        targetCtx.setLineDash([]);
        targetCtx.fillStyle = lineCol;
        targetCtx.beginPath();
        targetCtx.arc(wx, wz, 7.5, 0, Math.PI * 2);
        targetCtx.fill();
      }

      const pulse = 11 + Math.sin(nowMs * 0.006) * 4;
      targetCtx.strokeStyle = "rgba(50, 230, 255, 0.9)";
      targetCtx.lineWidth = 2.5;
      targetCtx.beginPath();
      targetCtx.arc(px, pz, pulse, 0, Math.PI * 2);
      targetCtx.stroke();
      drawPlayerArrow(targetCtx, px, pz, pAngle, 1.25);
    } else {
      const cropW = sw * 0.24;
      const cropH = sh * 0.24;
      const sx = Math.max(0, Math.min(sw - cropW, pxNorm * sw - cropW / 2));
      const sy = Math.max(0, Math.min(sh - cropH, pzNorm * sh - cropH / 2));
      targetCtx.drawImage(srcCanvas, sx, sy, cropW, cropH, 0, 0, w, h);
      drawPois(targetCtx, sw / world.WORLD_W, sh / world.WORLD_D, w, h, sx, sy, cropW, cropH, false);

      const miniTarget = objective || waypoint;
      if (miniTarget) {
        const lineCol = objective ? "#fbbf24" : "#ff4fd8";
        const wx = ((miniTarget.x / world.WORLD_W * sw - sx) / cropW) * w;
        const wz = ((miniTarget.z / world.WORLD_D * sh - sy) / cropH) * h;
        const bx = ((pxNorm * sw - sx) / cropW) * w;
        const by = ((pzNorm * sh - sy) / cropH) * h;
        targetCtx.strokeStyle = lineCol;
        targetCtx.lineWidth = 2.2;
        targetCtx.beginPath();
        targetCtx.moveTo(bx, by);
        targetCtx.lineTo(wx, wz);
        targetCtx.stroke();
      }

      // Live traffic signal state dots along Tagore Road intersections
      if (trafficLights) {
        for (const sig of trafficLights.getAllStates()) {
          const sxp = sig.x / world.WORLD_W * sw;
          const szp = sig.z / world.WORLD_D * sh;
          if (sxp < sx - 4 || sxp > sx + cropW + 4 || szp < sy - 4 || szp > sy + cropH + 4) continue;
          const dx = ((sxp - sx) / cropW) * w;
          const dy = ((szp - sy) / cropH) * h;
          targetCtx.fillStyle = sig.ew === "green" ? "#22c55e" : sig.ew === "yellow" ? "#f59e0b" : "#ef4444";
          targetCtx.strokeStyle = "#0b0f17";
          targetCtx.lineWidth = 1.2;
          targetCtx.beginPath();
          targetCtx.arc(dx, dy, 3.2, 0, Math.PI * 2);
          targetCtx.fill();
          targetCtx.stroke();
        }
      }

      // Show nearby traffic/vehicle blips on minimap too
      for (const c of state.vehicles) {
        if (c === state.activeCar && state.player.inCar) continue;
        if (c.model && c.model.group && !c.model.group.visible) continue;
        const vx = c.x / world.WORLD_W * sw;
        const vz = c.z / world.WORLD_D * sh;
        if (vx < sx - 4 || vx > sx + cropW + 4 || vz < sy - 4 || vz > sy + cropH + 4) continue;
        const dx = ((vx - sx) / cropW) * w;
        const dy = ((vz - sy) / cropH) * h;
        targetCtx.fillStyle = c.isPolice
          ? (Math.sin(nowMs * 0.014) > 0 ? "#ef4444" : "#3b82f6")
          : (c.aiManaged ? "#fbbf24" : (c.isNpcVehicle ? "#ffb84d" : "#32e6ff"));
        targetCtx.beginPath();
        targetCtx.arc(dx, dy, c.isPolice ? 3.8 : (c.aiManaged ? 2.4 : 3.2), 0, Math.PI * 2);
        targetCtx.fill();
      }

      const blipX = ((pxNorm * sw - sx) / cropW) * w;
      const blipY = ((pzNorm * sh - sy) / cropH) * h;
      drawPlayerArrow(targetCtx, blipX, blipY, pAngle, 0.9);
    }
  }

  function setMode(next) {
    mode = next === "artwork" ? "artwork" : "vector";
    return mode;
  }

  function toggleMode() {
    return setMode(mode === "vector" ? "artwork" : "vector");
  }

  function renderMinimap(state, nowMs, force = false) {
    if (!force && nowMs - lastMiniDrawMs < 33) return;
    lastMiniDrawMs = nowMs;
    render(miniCtx, miniCanvas.width, miniCanvas.height, state, false, nowMs);
  }

  function renderFullMap(state, nowMs) {
    render(fullCtx, fullCanvas.width, fullCanvas.height, state, true, nowMs);
  }

  return {
    renderMinimap,
    renderFullMap,
    setMode,
    toggleMode,
    getMode: () => mode,
    getWaypoint: () => waypoint,
    clearWaypoint: () => { waypoint = null; },
    setObjective: obj => { objective = obj; }
  };
}
