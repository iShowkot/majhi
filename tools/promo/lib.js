// Films the game for the promo, picture by picture, in a real browser with WebGPU. Load after tools/gpu-boot.js on https://ishowkot.github.io/majhi/release.json:
//   BOOT('cyclone', 1) -> READY() -> HOLD() -> REC('name', frames, { cam, tick, sub }) -> KEEP('name'); at the end PACK() and a click on its button saves everything in one file.
// Every picture is the mean of `sub` small steps of time across half a picture, the lens moved a little on a disc: true movement blur and depth of field.
window.ZZ = ms => new Promise(r => setTimeout(r, ms));
window.JOB = f => { window.__job = { run: 1 }; (async () => { try { __job.r = await f(); } catch (e) { __job.e = String(e && e.stack || e).slice(0, 600); } __job.run = 0; })(); };
window.BOOT = async (id, step = 0, o = {}) => {
  const j = (window.__J || {})[id], ses = {}, time = o.time || (j && j.time) || 'dawn';
  if (id || o.x !== undefined) ses['majhi-tile'] = JSON.stringify({ ox: 0, oz: 0, x: o.x ?? j.mx, z: o.z ?? j.mz, psi: o.psi ?? (j ? j.psi : 0), vx: 0, vz: 0, t: 0, snd: false, auto: false, time });
  if (id) ses['majhi-mission'] = JSON.stringify(o.state || { stage: 'quest', pots: 0, cracked: 0, t: 0, q: { id, step, t: 9, tg: 0, pay: 1000, hurt: 0, seen: 0, ...(o.q || {}) } });
  await __boot(window.SHA, 'gpu.html', { store: { 'majhi-q2': '0', 'majhi-gfx': 'ultra', 'majhi-v2': JSON.stringify({ time, sound: false, music: false }) }, session: ses, qs: 'pace=0' });
  let k = 0; while (!(window._t && window._mi && window.majhiDebug) && k++ < 100) await ZZ(300); return { ok: !!window._t, k };
};
window.STAT = () => ({ cast: window._castBusy, left: window._gpuLeft, step: window._q && _q.step, scn: _mi.scn && _mi.scn.i, B: [_t.B.x, _t.B.z, _t.B.psi].map(v => +v.toFixed(2)), y: +_t.boat.position.y.toFixed(2), cv: document.getElementById('c').width, err: __err.slice(0, 4) });
window.SIZE = (w = 1280, h = 640) => { const c = document.getElementById('c'); c.style.setProperty('width', w + 'px', 'important'); c.style.setProperty('height', h + 'px', 'important'); majhiGfx('ultra'); dispatchEvent(new Event('resize')); };
window.HOLD = () => { SIZE(...(window.WH || [1280, 640])); window.__hold = true; _t.renderer.setAnimationLoop(null); };
// lets the game go on under the held clock until nothing is waiting to be loaded
window.READY = async (ms = 30000, run = true) => { const t0 = performance.now(); let calm = 0; while (performance.now() - t0 < ms) { if (run) { HOLD_ || (HOLD(), HOLD_ = 1); for (let i = 0; i < 3; i++) { _t.run(1, true, 1); await ZZ(20); } } else await ZZ(200); if (window._castBusy === 0 && !window._gpuLeft) { if (++calm > 6) break; } else calm = 0; } return { ms: Math.round(performance.now() - t0), ...STAT() }; };
window.HOLD_ = 0; window.CLIPS = {};
window.REC = async (name, n, o) => {
  const V = _t.camera.position.constructor, W = o.w || 1920, H = o.h || 960, N = o.sub || 12, sh = o.shutter ?? 0.5, fps = 24, cv = document.getElementById('c'), cam = _t.camera, sp = o.speed || 1;
  const ac = document.createElement('canvas'); ac.width = W; ac.height = H; let cx; try { cx = ac.getContext('2d', { colorType: 'float16', alpha: false }); } catch (e) { cx = ac.getContext('2d', { alpha: false }); } cx.imageSmoothingQuality = 'high';
  const chunks = []; let bad = null; const enc = o.dry ? null : new VideoEncoder({ output: c => { const b = new Uint8Array(c.byteLength); c.copyTo(b); chunks.push(b); }, error: e => { bad = '' + e; } });
  if (enc) enc.configure({ codec: 'avc1.640033', width: W, height: H, bitrate: 50e6, framerate: fps, latencyMode: 'quality', avc: { format: 'annexb' } });
  const th = [], every = o.every || Math.max(1, Math.ceil(n / 9)), t0 = performance.now(), X = new V(), Y = new V(), Q = new V(); let J = [0, 0];
  majhiDebug.camOv = c => { const k = REC.k; if (!k) return; c.position.set(...k.p); const l = Q.set(...k.l), d = k.fd || c.position.distanceTo(l); c.up.set(0, 1, 0); c.lookAt(l); if (k.roll) c.rotateZ(k.roll);
    if (k.ap) { c.updateMatrixWorld(); X.setFromMatrixColumn(c.matrixWorld, 0); Y.setFromMatrixColumn(c.matrixWorld, 1); const f = Q.clone().sub(c.position).normalize().multiplyScalar(d).add(c.position); c.position.addScaledVector(X, J[0] * k.ap).addScaledVector(Y, J[1] * k.ap); c.lookAt(f); if (k.roll) c.rotateZ(k.roll); }
    if (c.fov !== k.fov) { c.fov = k.fov; c.updateProjectionMatrix(); } };
  // first pictures after a cut: the trees and shades of the new view must be there before the film runs
  REC.k = o.cam(0, 0, 0); for (let i = 0; i < (o.warm ?? 40); i++) { _t.run(1, true, 0.01); await ZZ(i % 4 ? 0 : 12); if (i > 12 && !window._gpuLeft) break; }
  for (let f = 0; f < n; f++) { const fr = 1 / fps; let gone = 0; if (o.tick) o.tick(f, f / fps);
    for (let i = 0; i < N; i++) { const tt = (f + sh * i / N); REC.k = o.cam(Math.min(1, tt / Math.max(1, n - 1)), f, tt / fps); const a = i * 2.39996, r = Math.sqrt((i + 0.5) / N); J = N > 1 ? [Math.cos(a) * r, Math.sin(a) * r] : [0, 0]; const d = (N > 1 ? sh / N : 1) * fr * sp;
      _t.run(1, true, d * 1000); gone += d; cx.globalAlpha = 1 / (i + 1); cx.drawImage(cv, 0, 0, W, H); if (i % 4 === 3) await new Promise(r => setTimeout(r, 0)); }
    const rest = fr * sp - gone; if (rest > 1e-4) _t.run(1, false, rest * 1000);
    if (enc) { const vf = new VideoFrame(ac, { timestamp: Math.round(f * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(vf, { keyFrame: f % 24 === 0 }); vf.close(); while (enc.encodeQueueSize > 3) await new Promise(r => setTimeout(r, 2)); }
    if (f % every === 0 || f === n - 1) { const c = document.createElement('canvas'); c.width = 640; c.height = Math.round(640 * H / W); c.getContext('2d').drawImage(ac, 0, 0, c.width, c.height); th.push([f, c]); } if (bad) break; }
  if (enc) { await enc.flush(); enc.close(); } majhiDebug.camOv = null; REC.k = null; CLIPS[name] = { blob: new Blob(chunks), th, last: ac };
  if (!o.dry) await KEEP(name); return { name, n, s: +((performance.now() - t0) / 1000).toFixed(1), mb: +(CLIPS[name].blob.size / 1e6).toFixed(1), bad, step: window._q && _q.step, err: __err.slice(0, 3) };
};
const DIR_ = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('mjp', { create: true });
window.KEEP = async name => { const d = await DIR_(), f = await d.getFileHandle(name + '.h264', { create: true }), w = await f.createWritable(); await w.write(CLIPS[name].blob); await w.close(); };
window.LS = async () => { const o = []; for await (const [n, h] of (await DIR_()).entries()) o.push(n.replace('.h264', '') + ':' + ((await h.getFile()).size / 1e6).toFixed(1)); return o.sort(); };
window.PACK = async (names, file = 'majhi-promo-clips.bin') => { const d = await DIR_(), L = [], B = []; for await (const [n, h] of d.entries()) { const k = n.replace('.h264', ''); if (names && !names.includes(k)) continue; const f = await h.getFile(); L.push([k, f.size]); B.push(f); } const head = new TextEncoder().encode(JSON.stringify(L) + '\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([head, ...B])); a.download = file; a.textContent = 'SAVE ' + L.length + ' CLIPS'; a.id = 'PACK'; a.style = 'position:fixed;left:0;top:0;width:400px;height:200px;background:#fc0;color:#000;font:30px sans-serif;z-index:2147483647'; document.documentElement.append(a); return L.length; };
window.SHOW = (name, full) => { let d = document.getElementById('SHOW'); if (!d) { d = document.createElement('div'); d.id = 'SHOW'; document.documentElement.append(d); } d.style = 'position:fixed;inset:0;z-index:2147483646;background:#111'; d.innerHTML = ''; const k = document.createElement('canvas'); k.width = 1920; k.height = 960; k.style = 'width:100%;height:auto'; d.append(k); const g = k.getContext('2d'), L = Array.isArray(name) ? name : null;
  if (!L && full) { g.drawImage(CLIPS[name].last, 0, 0, 1920, 960); return 1; } const T = L ? L.flatMap(n => { const t = CLIPS[n].th; return [t[0], t[t.length >> 1], t[t.length - 1]].map(x => [n + ' ' + x[0], x[1]]); }) : CLIPS[name].th, c = T.length > 9 ? 4 : T.length > 4 ? 3 : 2, w = 1920 / c, h = w / 2; T.forEach(([f, t], i) => { g.drawImage(t, (i % c) * w, Math.floor(i / c) * h, w - 3, h - 3); g.fillStyle = '#ff0'; g.font = '22px sans-serif'; g.fillText(f, (i % c) * w + 8, Math.floor(i / c) * h + 24); }); return T.length; };
window.HIDE = () => { const d = document.getElementById('SHOW'); if (d) d.remove(); };
// helpers for the camera
window.ease = u => u * u * (3 - 2 * u); window.mix = (a, b, u) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * u) : a + (b - a) * u;
window.LOC = (x, y, z) => { const V = _t.camera.position.constructor; return _t.boat.localToWorld(new V(x, y, z)).toArray(); }; // a point in the boat's own space
window.__J = { cyclone: { mx: -354.868, mz: 1052.653, psi: -1.0616, time: 'night' }, ekattor: { mx: 581.683, mz: 805.471, psi: 0.7762, time: 'noon' }, feast: { mx: 329.799, mz: 120.491, psi: -3.1275, time: 'night' }, nishi: { mx: 56.306, mz: 836.206, psi: -3.0652, time: 'night' }, race: { mx: 662.390, mz: -194.661, psi: -1.569, time: 'noon' }, tigervil: { mx: -727.487, mz: 141.108, psi: -1.644, time: 'fog' } };

// ---- added while filming version 1 (Jan 2) ----
// With the page's own loop held, three.js no longer counts its pictures, and what it brings up to date once a picture (above all the bones of every person) stays as it was:
// the majhi and everyone else were drawn where they stood at the first picture, or not at all. So every step counts one picture by hand.
window.FIXRUN = () => { if (_t.run0) return; let R = _t.renderer; const nf = R._nodes.nodeFrame; _t.run0 = _t.run; _t.run = (n, draw, ms) => { let r; for (let i = 0; i < n; i++) { nf.update(); r = _t.run0(1, draw, ms); } return r; }; window.V3 = _t.camera.position.constructor; };
window.SH = {}; // a shot: { n pictures, before(), tick(u, t), cam(u, t), warm, speed }
window.PV = async (names, k = 3) => { FIXRUN(); names = [].concat(names); const o = []; for (const m of names) { const s = SH[m]; if (s.before) await s.before(); const r = await REC(m, k, { dry: 1, sub: 1, every: 1, warm: s.warm, speed: s.n / k * (s.speed || 1), cam: (u, f) => s.cam(f / (k - 1), f / (k - 1) * s.n / 24), tick: f => s.tick && s.tick(f / (k - 1), f / (k - 1) * s.n / 24) }); o.push([m, r.s, r.step, r.err]); } SHOW(names); return o; };
window.FM = async (names, sub = 10) => { FIXRUN(); HIDE(); names = [].concat(names); const o = []; for (const m of names) { const s = SH[m]; if (s.before) await s.before(); const r = await REC(m, s.n, { sub: s.sub || sub, warm: s.warm, speed: s.speed, cam: (u, f, t) => s.cam(u, t), tick: (f, t) => s.tick && s.tick(f / (s.n - 1), t) }); o.push([m, r.s, r.mb, r.bad, r.step, r.err.length]); } return o; };
window.free = (x, z, psi) => { const b = _t.B; b.x = x; b.z = z; b.psi = psi; b.vx = b.vz = 0; b.r = 0; const m = _mi.moor && _mi.moor(); if (m) { m.release = true; m.rt = 9; } };
window.PUT = (x, z, psi, tick) => async () => { free(x, z, psi); for (let i = 0; i < 30; i++) { tick && tick(0, 0); _t.run(1, true, 16); } free(x, z, psi); };
window.FW = (d, s = 0, h = 0) => { const b = _t.B, f = [-Math.sin(b.psi), -Math.cos(b.psi)]; return [b.x + f[0] * d - f[1] * s, h, b.z + f[1] * d + f[0] * s]; }; // d ahead of the boat, s to its right, h over the river's zero
window.K = o => { for (const k of ['w', 'a', 's', 'd', 'e', 'shift']) _t.keys[k] = !!(o && o[k]); };
window.shake = (t, a = .03) => [Math.sin(t * 7.1) * a + Math.sin(t * 13.3) * a * .5, Math.sin(t * 9.7 + 1) * a, 0]; window.add = (a, b) => a.map((v, i) => v + b[i]);
window.WAVE = (ahead, a) => { const b = _t.B, f = [-Math.sin(b.psi), -Math.cos(b.psi)]; _sea.big = { x: b.x + f[0] * ahead, z: b.z + f[1] * ahead, dx: -f[0], dz: -f[1], a }; }; // the great wave of the cyclone night, met bow on
window.WHO = (d = 40) => { const o = []; _t.scene.traverse(m => { if (!m.isSkinnedMesh || m.parent.isSkinnedMesh) return; let p = m, v = true; while (p) { v = v && p.visible; p = p.parent; } const b = m.skeleton.bones.find(b => /Hips/.test(b.name)) || m, w = b.getWorldPosition(new V3()), dd = Math.hypot(w.x - _t.B.x, w.z - _t.B.z); if (v && dd < d) o.push([+w.x.toFixed(1), +w.y.toFixed(1), +w.z.toFixed(1), +dd.toFixed(0)]); }); return o; }; // where people stand, near the boat
window.GO = async (id, step, o) => { const a = await BOOT(id, step, o); const r = await READY(o && o.ms || 30000); FIXRUN(); return [a.ok, r.ms, r.step, r.scn, r.B, r.err]; };
