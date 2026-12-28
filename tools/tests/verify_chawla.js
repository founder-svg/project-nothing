// Chawla Chowk reconstruction — headless Edge CDP verification.
// Covers module load, manifest, geodesy, terrain grading, live IST clock, LOD,
// colliders, Splendor spawns, fastTravel, drive-under-arch, ramp gates and screenshots.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const GAME = 'file:///C:/Users/Professor/Desktop/wixfox/game%20development/gandhidham%20city/game-3d/index.html';
const TMP = 'C:\\Users\\Professor\\AppData\\Local\\Temp\\opencode';
const SHOTS = path.join(TMP, 'chawla-shots');
if (!fs.existsSync(SHOTS)) fs.mkdirSync(SHOTS);
const PROFILE = path.join(TMP, 'verify-profile-chawla-' + Date.now());
const PORT = 9243;
const proc = spawn(EDGE, ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + PROFILE,
  '--allow-file-access-from-files', '--no-first-run', '--window-size=1440,900', '--hide-scrollbars',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', GAME], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function target() {
  for (let i = 0; i < 60; i++) {
    try { const l = await (await fetch('http://127.0.0.1:' + PORT + '/json')).json();
      const p = l.find(t => t.type === 'page' && t.url.includes('index.html')); if (p) return p; } catch (e) {}
    await sleep(300);
  }
  throw new Error('no target');
}
(async () => {
  const t = await target();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  let id = 0; const pending = new Map(); const errors = []; const consoleErrs = [];
  ws.onmessage = ev => { const m = JSON.parse(ev.data);
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.text || '') + ' ' + (m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || ''));
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) consoleErrs.push(m.params.type + ': ' + m.params.args.map(a => a.value || a.description || '').join(' '));
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(m.error) : p.resolve(m.result); } };
  await new Promise(r => ws.onopen = r);
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await sleep(5000);
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) return 'EVAL_ERR: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description); return r.result && r.result.value; };
  const J = async expr => JSON.parse(await ev('JSON.stringify(' + expr + ')'));
  const keyHold = async (k, code, vk, ms) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk });
    await sleep(ms);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
    await sleep(150);
  };
  const driveUntil = async (cond, maxMs) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'w', code: 'KeyW', windowsVirtualKeyCode: 87 });
    const t0 = Date.now(); let ok = false;
    while (Date.now() - t0 < maxMs) { await sleep(160); if (await ev(cond)) { ok = true; break; } }
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'w', code: 'KeyW', windowsVirtualKeyCode: 87 });
    await sleep(200);
    return ok;
  };
  const shot = async (name) => {
    const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(s.data, 'base64'));
  };
  const results = [];
  const check = (name, ok, detail) => { results.push({ name, ok: !!ok, detail }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail !== undefined ? ' :: ' + JSON.stringify(detail) : '')); };

  // ---------- 1. Load / environment ----------
  const env = await J(`({ chawla: typeof window.CHAWLA_CHOWK, dbg: !!window.__GAME_DEBUG, errorDivs: document.querySelectorAll('.game-error-overlay').length, chawlaGlobalErrorDiv: !!document.querySelector('div[style*="ff0000"]') })`);
  check('module + debug object loaded, no error overlay', env.chawla === 'object' && env.dbg && env.errorDivs === 0 && !env.chawlaGlobalErrorDiv, env);

  // ---------- 2. Scene, colliders, manifest, NaN scan ----------
  const sceneInfo = await J(`(function(){
    const D = window.__GAME_DEBUG, C = window.CHAWLA_CHOWK, s = C.getState();
    let meshes = 0, nan = 0, badScale = 0, rootMeshes = 0, vis = 0;
    D.scene.traverse(o => { if (o.isMesh) { meshes++; if (!isFinite(o.position.x) || !isFinite(o.position.y) || !isFinite(o.position.z) || (o.scale && (!isFinite(o.scale.x) || !isFinite(o.scale.y) || !isFinite(o.scale.z) || o.scale.x === 0 || o.scale.y === 0 || o.scale.z === 0))) nan++; } });
    s.root.traverse(o => { if (o.isMesh) rootMeshes++; });
    const ch = D.buildings.filter(b => b.chawla);
    const ids = D.buildings.map(b => b.id); const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
    const existing = ['oslo_cinema','sector_7_hub','banking_circle','gmc_townhall','gandhi_market'].filter(id => ids.includes(id));
    const rem = ['chawla_chowk_arch','market_clock_arch'].filter(id => ids.includes(id));
    return { hasState: !!s, rootChildren: s.root.children.length, rootMeshes, meshes, nan, colliders: ch.length, totalBuildings: D.buildings.length, dup, existing, rem,
      keys: ch.map(b => b.id), detailGroups: s.detailGroups.length, clockPivots: s.arch.clockPivots.length, marksVisible: s.marksG.visible,
      stateDetails: s.detailGroups.every(d => d && d.visible === true), childrenNames: s.root.children.map(c => c.name) };
  })()`);
  check('Chawla root built (17 sub-groups, >2000 meshes, all detail visible)', sceneInfo.hasState && sceneInfo.rootChildren === 17 && sceneInfo.rootMeshes > 2000 && sceneInfo.stateDetails, { rootChildren: sceneInfo.rootChildren, rootMeshes: sceneInfo.rootMeshes, names: sceneInfo.childrenNames });
  check('scene NaN / zero-scale scan clean', sceneInfo.nan === 0 && sceneInfo.meshes > 5000, { meshes: sceneInfo.meshes, nan: sceneInfo.nan });
  check('18 Chawla colliders added, 81 total, no duplicate ids', sceneInfo.colliders === 18 && sceneInfo.totalBuildings === 81 && sceneInfo.dup.length === 0, { colliders: sceneInfo.colliders, total: sceneInfo.totalBuildings, dup: sceneInfo.dup });
  check('existing landmarks kept, old generic arch placeholders removed', sceneInfo.existing.length === 5 && sceneInfo.rem.length === 0, { existing: sceneInfo.existing, rem: sceneInfo.rem });
  check('collider keys match design', ['CHAWLA_B001','CHAWLA_B010','CHAWLA_B009','CHAWLA_ARCH_PILLAR_N','CHAWLA_ARCH_PILLAR_S','CHAWLA_ISLAND_CORE','CHAWLA_ISLAND_MID_N','CHAWLA_ISLAND_MID_S','CHAWLA_ISLAND_TIP_N','CHAWLA_ISLAND_TIP_S','CHAWLA_RAMP_GATE_N','CHAWLA_RAMP_GATE_S'].every(k => sceneInfo.keys.includes(k)), sceneInfo.keys);

  const man = await J(`(function(){
    const C = window.CHAWLA_CHOWK, m = C.getManifest(), s = C.getState();
    const b1 = m.assets.find(a => a.id === 'CHAWLA_B001');
    const noGeo = m.assets.filter(a => typeof a.latitude !== 'number' || typeof a.longitude !== 'number' || typeof a.local_x_cm !== 'number' || typeof a.local_y_cm !== 'number');
    const isRef = a => a.type === 'reference_poi' || a.type === 'reference_building';
    const noDims = m.assets.filter(a => !isRef(a) && (typeof a.width_m !== 'number' || typeof a.depth_m !== 'number' || typeof a.height_m !== 'number'));
    const missingRefRot = m.assets.filter(isRef).filter(a => !('rotation_z' in a));
    const noRot = m.assets.filter(a => !('rotation_z' in a));
    return { count: m.assets.length, colliders: m.colliders_2d.length, noGeo: noGeo.map(a => a.id), noDims: noDims.map(a => a.id), noRot: noRot.map(a => a.id), missingRefRot: missingRefRot.map(a => a.id),
      b1off: b1.placement_offset_m, b1raw: b1.supplied_record_local, b1lat: b1.latitude, b1lon: b1.longitude, b1wh: [b1.width_m, b1.depth_m, b1.rotation_z],
      arch: (function(){const a=m.assets.find(x=>x.id==='CHAWLA_ARCH_001'); return {w:a.width_m,d:a.depth_m,h:a.height_m,rot:a.rotation_z,span:a.span_m,clear:a.clear_span_m,lx:a.local_x_cm,ly:a.local_y_cm};})(),
      models: m.model_format.length > 50, noTreeHash: m.assets.filter(a => /#/.test(a.id)).length };
  })()`);
  check('manifest: 81 assets, 18 colliders, every asset has lat/lon/local x,y & dims/rotation', man.count === 81 && man.colliders === 18 && man.noGeo.length === 0 && man.noDims.length === 0 && man.noRot.length === 0 && man.missingRefRot.length === 0, { count: man.count, colliders: man.colliders, noGeo: man.noGeo, noDims: man.noDims, noRot: man.noRot, missingRefRot: man.missingRefRot });
  check('manifest B001: supplied 12x18x10 rot 90, placed 18x12, offset 48.08 m recorded', Math.abs(man.b1off - 48.08) < 0.05 && man.b1wh[0] === 18 && man.b1wh[1] === 12 && man.b1wh[2] === 90 && Math.abs(man.b1raw.raw_game_x - 2217.81) < 0.05, { off: man.b1off, wh: man.b1wh, raw: man.b1raw, lat: man.b1lat, lon: man.b1lon });
  check('manifest arch dims (span 39.75 m, clear 37.35 m, apex 18.94 m, depth 3.45 m, rot 90)', Math.abs(man.arch.span - 39.75) < 0.02 && Math.abs(man.arch.clear - 37.35) < 0.02 && Math.abs(man.arch.h - 18.94) < 0.03 && Math.abs(man.arch.d - 3.45) < 0.02 && man.arch.rot === 90 && Math.abs(man.arch.lx - 318) < 1, man.arch);

  const geo = await J(`(function(){ const C = window.CHAWLA_CHOWK;
    const p = C.gameToLatLon(2232, 1096); const e = C.latLonToEnu(p.lat, p.lon); const g = C.enuToGame(e.east_m, e.north_m);
    const o = C.gameToLatLon(C.GEO.anchor.x + (0 - 15.18) / 0.75, C.GEO.anchor.z - (0 + 2.65) / 0.75);
    return { p, e, g, originRoundTrip: o };
  })()`);
  check('geodesy round-trip (roundabout centre, origin)', Math.abs(geo.g.x - 2232) < 1e-6 && Math.abs(geo.g.z - 1096) < 1e-6 && Math.abs(geo.originRoundTrip.lat - 23.068487) < 2e-5 && Math.abs(geo.originRoundTrip.lon - 70.1447557) < 2e-5, { centreLL: geo.p, originRT: geo.originRoundTrip });

  // ---------- 3. Terrain grading ----------
  const terrain = await J(`(function(){ const D = window.__GAME_DEBUG, C = window.CHAWLA_CHOWK;
    const vals = {}; let min = 99, max = -99;
    for (let r = C.ZONE.groundRect.r0; r <= C.ZONE.groundRect.r1; r++) for (let c = C.ZONE.groundRect.c0; c <= C.ZONE.groundRect.c1; c++) { const h = D.getTerrainHeight(c, r); min = Math.min(min, h); max = Math.max(max, h); }
    const zoneMin = 99, zoneMax = -99; let zmin = 99, zmax = -99;
    for (let z = C.ZONE.bounds.zMin; z <= C.ZONE.bounds.zMax; z += 4) for (let x = C.ZONE.bounds.xMin; x <= C.ZONE.bounds.xMax; x += 4) { const h = D.groundY(x, z); zmin = Math.min(zmin, h); zmax = Math.max(zmax, h); }
    return { tilesMin: min, tilesMax: max, groundYMin: +zmin.toFixed(4), groundYMax: +zmax.toFixed(4), route53: D.getTerrainHeight(125, 68), tileOutside: D.getTerrainHeight(120, 65), gradedCount: (C.ZONE.groundRect.c1 - C.ZONE.groundRect.c0 + 1) * (C.ZONE.groundRect.r1 - C.ZONE.groundRect.r0 + 1) };
  })()`);
  check('graded tiles flattened to 0.48 across 16x14 tiles; groundY = 0.56 across zone', terrain.tilesMin === 0.48 && terrain.tilesMax === 0.48 && terrain.groundYMin === 0.56 && terrain.groundYMax === 0.56 && terrain.gradedCount === 224, terrain);

  // ---------- 4. Live IST clock + LOD ----------
  const clock = await J(`(function(){ const C = window.CHAWLA_CHOWK, s = C.getState();
    C.update({ x: 2232, y: 10, z: 1096 }, Date.UTC(2026, 0, 1, 0, 0, 0)); // 05:30 IST
    const a = s.arch.clockPivots.map(p => [p.hourP.rotation.z, p.minP.rotation.z]);
    C.update({ x: 2232, y: 10, z: 1096 }, Date.UTC(2026, 0, 1, 6, 30, 0)); // 12:00 IST
    const b = s.arch.clockPivots.map(p => [p.hourP.rotation.z, p.minP.rotation.z]);
    C.update({ x: 2232, y: 10, z: 1096 }, Date.UTC(2026, 0, 1, 12, 15, 0)); // 17:45 IST
    const c = s.arch.clockPivots.map(p => [p.hourP.rotation.z, p.minP.rotation.z]);
    return { a, b, c, expectA: [-(5.5 / 12) * Math.PI * 2, -Math.PI], expectC: [-(5.75 / 12) * Math.PI * 2, -(45 / 60) * Math.PI * 2], ist: s.clockState };
  })()`);
  const near = (a, b, eps) => Math.abs(a - b) < (eps || 1e-6);
  check('clock hands follow IST (05:30, 12:00, 17:45) on both faces', near(clock.a[0][0], clock.expectA[0]) && near(clock.a[0][1], clock.expectA[1]) && near(clock.a[1][0], clock.expectA[0]) && near(clock.a[1][1], clock.expectA[1]) && near(clock.b[0][0], 0) && near(clock.b[0][1], 0) && near(clock.b[1][0], 0) && near(clock.b[1][1], 0) && near(clock.c[0][0], clock.expectC[0]) && near(clock.c[0][1], clock.expectC[1]) && near(clock.c[1][0], clock.expectC[0]) && near(clock.c[1][1], clock.expectC[1]), { at0530: clock.a[0].map(v => +v.toFixed(4)), at1200: clock.b[0].map(v => +v.toFixed(4)), at1745: clock.c[0].map(v => +v.toFixed(4)) });

  const lod = await J(`(function(){ const C = window.CHAWLA_CHOWK, s = C.getState(); const t = Date.UTC(2026, 0, 1, 6, 30, 0);
    function snap(z){ C.update({ x: 2232, y: 10, z }, t); return { d: +s.lodState.distance.toFixed(2), detail: s.lodState.detail, marks: s.lodState.marks, detailVisible: s.detailGroups.every(g => g.visible === s.lodState.detail), marksVisible: s.marksG.visible }; }
    return { far: snap(1096 + 200), midEdge: snap(1096 + 160), d150_5: snap(1096 + 150.5), d150: snap(1096 + 150), d169_5: snap(1096 + 169.5), d170_5: snap(1096 + 170.5), near: snap(1096 + 20) };
  })()`);
  const lodOk = lod.far.detail === false && lod.far.marks === false && lod.far.detailVisible && !lod.far.marksVisible &&
    lod.midEdge.detail === false && lod.midEdge.marks === true && lod.midEdge.detailVisible && lod.midEdge.marksVisible &&
    lod.d150_5.detail === false && lod.d150_5.marks === true && lod.d150_5.detailVisible && lod.d150_5.marksVisible &&
    lod.d150.detail === true && lod.d150.marks === true &&
    lod.d169_5.detail === false && lod.d169_5.marks === true && lod.d169_5.detailVisible && lod.d169_5.marksVisible &&
    lod.d170_5.detail === false && lod.d170_5.marks === false && !lod.d170_5.marksVisible && lod.d170_5.detailVisible &&
    lod.near.detail === true && lod.near.marks === true;
  check('LOD thresholds: detail <=150 units, markings <=170 units (both toggle + stay in sync)', lodOk, lod);

  // ---------- 5. Resume, Splendor spawns, physics ----------
  await ev(`document.getElementById('resumeBtn').click()`);
  await sleep(450);
  const sp = await J(`(function(){ const D = window.__GAME_DEBUG; const ts = D.TILE_3D / D.SCALE_3D;
    const cols = D.buildings.filter(b => !b.passable);
    const r3 = 5.3334;
    const bad = [];
    D.splendorBikes.forEach(b => { // b.x / b.y are 2D units (tile * 48)
      for (const c of cols) { const x0 = c.tx * D.TILE_3D, z0 = c.ty * D.TILE_3D, x1 = x0 + c.tw * D.TILE_3D, z1 = z0 + c.th * D.TILE_3D; const bx = b.x / D.SCALE_3D, bz = b.y / D.SCALE_3D;
        if (bx + 3.2 > x0 && bx - 3.2 < x1 && bz + 3.2 > z0 && bz - 3.2 < z1) { bad.push({ bike: b.landmark, collider: c.id }); break; } } });
    return { count: D.splendorBikes.length, bad, bikes: D.splendorBikes.map(b => ({ landmark: b.landmark, tileC: +(b.x / 48).toFixed(2), tileR: +(b.y / 48).toFixed(2), x3: +(b.x / 3).toFixed(1), z3: +(b.y / 3).toFixed(1) })) };
  })()`);
  const startBike = sp.bikes.find(b => b.landmark === 'Tagore Road Start');
  const osloBike = sp.bikes.find(b => b.landmark === 'Oslo Circle');
  check('10 Splendor bikes spawn clear of all colliders', sp.count === 10 && sp.bad.length === 0, sp.bad);
  check('Tagore Road Start bike relocated to eastbound service lane (134.6, 67.6); Oslo Circle bike stays at (141.2, 66.4)', startBike && near(startBike.tileC, 134.6, 0.01) && near(startBike.tileR, 67.6, 0.01) && osloBike && near(osloBike.tileC, 141.2, 0.01) && near(osloBike.tileR, 66.4, 0.01), { startBike, osloBike });

  // 5a. fastTravel(139, 68) -> 3D (2224, 1088) is inside the island-core collider, so it must snap to a free neighbour
  const ft1 = await J(`(function(){ const D = window.__GAME_DEBUG; D.player.inCar = true; D.fastTravel(139, 68, 0); return { tileC: +(D.player.x / 48).toFixed(2), tileR: +(D.player.y / 48).toFixed(2), x3: +(D.player.x / 3).toFixed(2), z3: +(D.player.y / 3).toFixed(2) }; })()`);
  const ft1Blocked = await J(`(function(){ const D = window.__GAME_DEBUG; const cols = D.buildings.filter(b => !b.passable); const x = D.player.x, y = D.player.y;
    return cols.some(c => x + 16 > c.tx * 48 && x - 16 < (c.tx + c.tw) * 48 && y + 16 > c.ty * 48 && y - 16 < (c.ty + c.th) * 48); })()`);
  check('fastTravel(139,68) snaps to the free ring tile (139,67) = 3D (2224,1072), no collider overlap', ft1.tileC === 139 && ft1.tileR === 67 && ft1.x3 === 2224 && ft1.z3 === 1072 && ft1Blocked === false, ft1);

  // 5b. Drive east through the arch plane (x=2216) on the north service lane at z=1079.0.
  // Service lane is z 1072-1082.6; pillar collider needs z > 1071.4 + 5.33 = 1076.73; island core needs z < 1085.67.
  await ev(`window.__GAME_DEBUG.fastTravel(137.5, 67.4375, 0)`);
  await sleep(300);
  const archStart = await J(`(function(){ const D = window.__GAME_DEBUG; window.__tw = { maxX: -1e9 }; window.__tw.iv = setInterval(() => { const a = D.getActiveCar(); window.__tw.maxX = Math.max(window.__tw.maxX, a.x / 3); }, 25); return { x3: +(D.getActiveCar().x / 3).toFixed(2), z3: +(D.getActiveCar().y / 3).toFixed(2) }; })()`);
  const archReached = await driveUntil(`window.__tw.maxX > 2250`, 40000);
  const archEnd = await J(`(function(){ const D = window.__GAME_DEBUG; clearInterval(window.__tw.iv); const a = D.getActiveCar(); return { x3: +(a.x / 3).toFixed(2), z3: +(a.y / 3).toFixed(2), maxX: +window.__tw.maxX.toFixed(2), speed: +a.speed.toFixed(1) }; })()`);
  check('drive eastbound under the arch (x=2216) on the north service lane (z=1079): passes arch and roundabout to x>2250, z steady', archStart.x3 === 2200 && Math.abs(archStart.z3 - 1079) < 0.01 && archReached && archEnd.maxX > 2250 && Math.abs(archEnd.z3 - archStart.z3) < 0.05, { start: archStart, end: archEnd, reached: archReached, ms: Date.now() });

  // 5c. Drive straight east on the eastbound lane at z=1083.2 from x=2211.2 (4.8 units west of the arch plane).
  // A straight line at z=1083.2 is NOT a through lane: it heads for the island's NW quadrant. The stepped island
  // collider (mid strip x>=2220.8, z 1088-1091) stops the car centre at x <= 2220.8 - 5.33 = 2215.47. The test
  // derives that first-blocked centre from the live colliders and asserts the car rolls up to it and never passes.
  await ev(`window.__GAME_DEBUG.fastTravel(138.2, 67.7, 0)`);
  await sleep(300);
  const carStart = await J(`(function(){ const D = window.__GAME_DEBUG; window.__tw2 = { maxX: -1e9 }; window.__tw2.iv = setInterval(() => { const a = D.getActiveCar(); window.__tw2.maxX = Math.max(window.__tw2.maxX, a.x / 3); }, 25); return { x3: +(D.getActiveCar().x / 3).toFixed(2), z3: +(D.getActiveCar().y / 3).toFixed(2) }; })()`);
  const carHit = await driveUntil(`window.__tw2.maxX > 2218.6`, 25000);
  const carEnd = await J(`(function(){ const D = window.__GAME_DEBUG; clearInterval(window.__tw2.iv); return { maxX: +window.__tw2.maxX.toFixed(2), x3: +(D.getActiveCar().x / 3).toFixed(2), z3: +(D.getActiveCar().y / 3).toFixed(2), speed: +D.getActiveCar().speed.toFixed(1) }; })()`);
  const carBoundary = await J(`(function(){ const D = window.__GAME_DEBUG; const cols = D.buildings.filter(b => !b.passable && b.chawla); const hitAt = (x, z) => cols.find(c => x + 5.33 > c.tx * 16 && x - 5.33 < (c.tx + c.tw) * 16 && z + 5.33 > c.ty * 16 && z - 5.33 < (c.ty + c.th) * 16); let first = null; for (let x = 2212.0; x <= 2222.0; x += 0.05) { const h = hitAt(x, 1083.2); if (h) { first = { x: +x.toFixed(2), id: h.id }; break; } } const freeBefore = first ? !hitAt(first.x - 0.1, 1083.2) : false; return { first, freeBefore }; })()`);
  const fb = carBoundary.first ? carBoundary.first.x : -1e9;
  check('eastbound lane z=1083.2: car rolls ~4 units toward arch and is stopped by the island NW stepped corner at the first blocked centre x (never passes it)', carStart.x3 === 2211.2 && carStart.z3 === 1083.2 && carBoundary.freeBefore && fb > 2214.8 && fb < 2220.7 && carEnd.maxX > fb - 0.8 && carEnd.maxX < fb + 0.06 && carEnd.x3 < fb + 0.06, { start: carStart, end: carEnd, hitThreshold: carHit, boundary: carBoundary });

  // 5d. Roundabout ring drivability at r=22.5 (between island kerb r=15 and carriageway edge r=27.8).
  // The only colliders on this circle must be the two arch pillars, which stand on the kerb line west of the roundabout;
  // the carriageway lane under the arch (x=2212, z=1082.5 / 1109.5) and the island interior are checked separately.
  const ring = await J(`(function(){ const D = window.__GAME_DEBUG; const cols = D.buildings.filter(b => !b.passable && b.chawla); const hitAt = (x, z) => cols.find(c => x + 5.33 > c.tx * 16 && x - 5.33 < (c.tx + c.tw) * 16 && z + 5.33 > c.ty * 16 && z - 5.33 < (c.ty + c.th) * 16);
    const blocked = []; for (let a = 0; a < 360; a += 3) { const x = 2232 + Math.cos(a * Math.PI / 180) * 22.5, z = 1096 + Math.sin(a * Math.PI / 180) * 22.5; const h = hitAt(x, z); if (h) blocked.push({ a, id: h.id }); }
    const nonPillar = blocked.filter(b => !/ARCH_PILLAR/.test(b.id));
    const island = [[0, 14], [10, 0], [0, -14], [-10, 0], [0, 0]].map(([x, z]) => { const h = hitAt(2232 + x, 1096 + z); return { x, z, blocked: !!h, id: h ? h.id : null }; });
    const lanes = [[2212, 1082.5], [2212, 1109.5], [2232, 1074], [2232, 1118]].map(([x, z]) => { const h = hitAt(x, z); return { x, z, blocked: !!h, id: h ? h.id : null }; });
    return { blocked, nonPillar, pillarBlocked: blocked.filter(b => /ARCH_PILLAR/.test(b.id)).length, island, lanes };
  })()`);
  check('roundabout ring r=22.5 is clear of island/building colliders (only arch pillars clip the kerb line); island interior blocked; carriageway lanes under arch free', ring.nonPillar.length === 0 && ring.pillarBlocked > 0 && ring.island.every(s => s.blocked) && ring.lanes.every(s => !s.blocked), ring);

  // 5e. North ramp gate: approach from 3D (2232, 1052) heading north (-Z). Gate z0=1024.5, z1=1042, so the car must never get below z=1047.33.
  await ev(`window.__GAME_DEBUG.fastTravel(139.5, 65.75, -Math.PI/2)`);
  await sleep(300);
  const gnStart = await J(`(function(){ const D = window.__GAME_DEBUG; window.__tg = { minZ: 1e9, iv: setInterval(() => { const a = D.getActiveCar(); window.__tg.minZ = Math.min(window.__tg.minZ, a.y / 3); }, 25) }; return { x3: +(D.getActiveCar().x / 3).toFixed(2), z3: +(D.getActiveCar().y / 3).toFixed(2) }; })()`);
  const gnNear = await driveUntil(`window.__tg.minZ < 1050.6`, 25000);
  if (gnNear) await keyHold('w', 'KeyW', 87, 3500);
  const gnEnd = await J(`(function(){ const D = window.__GAME_DEBUG; clearInterval(window.__tg.iv); return { minZ: +window.__tg.minZ.toFixed(2), z3: +(D.getActiveCar().y / 3).toFixed(2), x3: +(D.getActiveCar().x / 3).toFixed(2) }; })()`);
  check('north flyover ramp gate stops N-S traffic at/just before z=1047.33 (never reaches gate z<=1042)', gnStart.z3 === 1052 && gnStart.x3 === 2232 && gnNear && gnEnd.minZ >= 1047.2 && gnEnd.minZ <= 1050.6, { start: gnStart, end: gnEnd });

  // 5f. South ramp gate: approach from 3D (2232, 1134) heading south (+Z). Gate z0=1148, so the car must never get beyond z=1142.67.
  await ev(`window.__GAME_DEBUG.fastTravel(139.5, 70.875, Math.PI/2)`);
  await sleep(300);
  const gsStart = await J(`(function(){ const D = window.__GAME_DEBUG; window.__tgs = { maxZ: -1e9, iv: setInterval(() => { const a = D.getActiveCar(); window.__tgs.maxZ = Math.max(window.__tgs.maxZ, a.y / 3); }, 25) }; return { x3: +(D.getActiveCar().x / 3).toFixed(2), z3: +(D.getActiveCar().y / 3).toFixed(2) }; })()`);
  const gsNear = await driveUntil(`window.__tgs.maxZ > 1141.4`, 25000);
  if (gsNear) await keyHold('w', 'KeyW', 87, 3500);
  const gsEnd = await J(`(function(){ const D = window.__GAME_DEBUG; clearInterval(window.__tgs.iv); return { maxZ: +window.__tgs.maxZ.toFixed(2), z3: +(D.getActiveCar().y / 3).toFixed(2), x3: +(D.getActiveCar().x / 3).toFixed(2) }; })()`);
  check('south flyover ramp gate stops N-S traffic at/just before z=1142.67 (never reaches gate z>=1148)', gsStart.z3 === 1134 && gsStart.x3 === 2232 && gsNear && gsEnd.maxZ <= 1142.7 && gsEnd.maxZ >= 1138, { start: gsStart, end: gsEnd });

  // 5g. Collider data sanity: no building overlaps the carriageway except intended island/arch pillars (footpath edges)
  const colCheck = await J(`(function(){ const D = window.__GAME_DEBUG; const ch = D.buildings.filter(b => b.chawla);
    const names = {}; ch.forEach(c => { names[c.id] = { tx: +c.tx.toFixed(3), ty: +c.ty.toFixed(3), tw: +c.tw.toFixed(3), th: +c.th.toFixed(3), district: c.district, hasInfo: !!c.info && !!c.name }; });
    const missingMeta = ch.filter(c => c.district !== 'Gandhidham' || !c.info || !c.name).map(c => c.id);
    return { names, missingMeta, insideBounds: ch.every(c => c.tx * 16 >= 2112 && (c.tx + c.tw) * 16 <= 2308 && c.ty * 16 >= 1014 && (c.ty + c.th) * 16 <= 1172) };
  })()`);
  check('Chawla colliders carry district/name/info metadata and lie inside zone bounds', colCheck.missingMeta.length === 0 && colCheck.insideBounds, { missingMeta: colCheck.missingMeta, bounds: colCheck.insideBounds });

  // 5h. HUD / pause sanity after tests
  const hud = await J(`({ district: document.getElementById('hudDistrict').textContent, mode: document.getElementById('hudMode').textContent, speed: document.getElementById('hudStats').textContent, toastTitle: document.getElementById('toastTitle').textContent, pauseOpen: document.getElementById('pauseOverlay').classList.contains('open') })`);
  check('HUD updated with district and speed; pause overlay stays closed', hud.district === 'Gandhidham' && /SPEED:/.test(hud.speed) && hud.pauseOpen === false, hud);

  // ---------- 6. Screenshots ----------
  await ev(`if (window.selectPreset) window.selectPreset(2)`); // daylight: RDR 2 GOLDEN NOON
  await sleep(500);
  const views = [
    ['01_approach_arch_day.jpg', 136.6, 68.0, 0, 1300],
    ['02_under_arch_day.jpg', 138.35, 67.35, 0.06, 1300],
    ['03_from_east_roundabout.jpg', 140.55, 66.95, Math.PI, 1500],
    ['04_forecourt_tea_stall.jpg', 142.3, 64.45, Math.PI / 2, 1400],
    ['05_south_row_westbound.jpg', 135.5, 68.9, 0.35, 1400],
    ['06_flyover_south_gate.jpg', 139.5, 71.0, Math.PI / 2, 1400]
  ];
  for (const v of views) {
    await ev(`(function(){ if (document.getElementById('pauseOverlay').classList.contains('open')) window.resumeGame(); window.__GAME_DEBUG.fastTravel(${v[1]}, ${v[2]}, ${v[3]}); })()`);
    await sleep(v[4]);
    const pos = await J(`({ c: +(window.__GAME_DEBUG.player.x / 48).toFixed(2), r: +(window.__GAME_DEBUG.player.y / 48).toFixed(2), x3: +(window.__GAME_DEBUG.player.x / 3).toFixed(1), z3: +(window.__GAME_DEBUG.player.y / 3).toFixed(1) })`);
    await shot(v[0]);
    console.log('SHOT', v[0], 'at', JSON.stringify(pos));
  }
  // Night preset shot (lamps + arch clock)
  await ev(`if (window.selectPreset) window.selectPreset(1)`); // night: VICE NEON NIGHT
  await sleep(700);
  await ev(`window.__GAME_DEBUG.fastTravel(136.2, 68.0, 0)`); await sleep(1500);
  await shot('07_approach_night.jpg');
  await ev(`if (window.selectPreset) window.selectPreset(0)`); await sleep(300);

  // ---------- 7. Final error counts ----------
  console.log('ERRORS:', errors.length, errors.slice(0, 6));
  console.log('CONSOLE ERR/WARN:', consoleErrs.length, consoleErrs.slice(0, 6));
  check('no runtime exceptions', errors.length === 0, errors.slice(0, 4));
  check('no console errors/warnings', consoleErrs.length === 0, consoleErrs.slice(0, 4));
  const failed = results.filter(r => !r.ok);
  console.log('SUMMARY:', results.length - failed.length, '/', results.length, 'checks passed; failed:', failed.map(f => f.name));
  ws.close(); proc.kill(); process.exit(failed.length ? 2 : 0);
})().catch(e => { console.error(e); try { proc.kill(); } catch (_) {} process.exit(1); });
