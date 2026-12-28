// Daylight screenshot tour of Chawla Chowk (preset 2 = RDR 2 GOLDEN NOON).
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const GAME = 'file:///C:/Users/Professor/Desktop/wixfox/game%20development/gandhidham%20city/game-3d/index.html';
const TMP = 'C:\\Users\\Professor\\AppData\\Local\\Temp\\opencode';
const SHOTS = path.join(TMP, 'chawla-day-shots');
if (!fs.existsSync(SHOTS)) fs.mkdirSync(SHOTS);
const PORT = 9249;
const proc = spawn(EDGE, ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + path.join(TMP, 'shots-profile-' + Date.now()),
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
  let id = 0; const pending = new Map(); const errors = [];
  ws.onmessage = ev => { const m = JSON.parse(ev.data);
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.text || '') + ' ' + (m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || ''));
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(m.error) : p.resolve(m.result); } };
  await new Promise(r => ws.onopen = r);
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await sleep(6000);
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true }); if (r.exceptionDetails) return 'EVAL_ERR: ' + JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description); return r.result && r.result.value; };
  const shot = async name => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 }); fs.writeFileSync(path.join(SHOTS, name), Buffer.from(s.data, 'base64')); };
  const preset = process.argv[2] !== undefined ? +process.argv[2] : 2;
  await ev(`document.getElementById('resumeBtn').click()`);
  await sleep(300);
  await ev(`window.selectPreset(${preset})`);
  await sleep(400);
  // hide HUD overlays for clean screenshots (restored at the end)
  await ev(`(function(){ ['hud','minimapContainer','controlsHint','landmarkCard','toast'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = 'none'; }); })()`);
  // views: [name, tileC, tileR, angle, waitMs]
  const views = [
    ['01_approach_west.jpg', 135.2, 68.0, 0, 1600],
    ['02_approach_arch_west.jpg', 136.3, 68.0, 0, 1600],
    ['03_under_arch_east.jpg', 137.4, 67.7, 0, 1500],
    ['04_roundabout_from_east.jpg', 142.8, 67.55, Math.PI, 1600],
    ['05_south_row_eastbound.jpg', 135.6, 69.0, 0, 1600],
    ['06_roundabout_south_north.jpg', 140.6, 70.85, -Math.PI / 2, 1600],
    ['07_forecourt_tea_stall.jpg', 143.6, 65.2, 2.82, 1600],
    ['08_north_row_from_plaza.jpg', 142.6, 64.9, Math.PI * 0.82, 1600],
    ['09_roundabout_center.jpg', 140.4, 66.3, 1.96, 1600],
    ['10_east_arm_south.jpg', 141.4, 69.1, 0.35, 1600],
    ['11_west_mouth_zebra.jpg', 136.6, 68.9, -0.785, 1600],
    ['12_ne_corner_footway.jpg', 141.8, 65.0, 2.49, 1600]
  ];
  for (const v of views) {
    await ev(`(function(){ const D = window.__GAME_DEBUG; if (document.getElementById('pauseOverlay').classList.contains('open')) window.resumeGame(); D.fastTravel(${v[1]}, ${v[2]}, ${v[3]}); })()`);
    await sleep(v[4]);
    const pos = await ev(`JSON.stringify({ c: +(window.__GAME_DEBUG.player.x / 48).toFixed(2), r: +(window.__GAME_DEBUG.player.y / 48).toFixed(2), x3: +(window.__GAME_DEBUG.player.x / 3).toFixed(1), z3: +(window.__GAME_DEBUG.player.y / 3).toFixed(1) })`);
    await shot(v[0]);
    console.log('SHOT', v[0], pos);
  }
  console.log('ERRORS:', errors.length, errors.slice(0, 4));
  ws.close(); proc.kill(); process.exit(0);
})().catch(e => { console.error(e); try { proc.kill(); } catch (_) {} process.exit(1); });
