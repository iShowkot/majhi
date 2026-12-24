// Times two or more versions of the game against each other in one real browser. Open https://ishowkot.github.io/majhi/release.json, load tools/gpu-boot.js as text into window.__bt, then this file:
//   await __open('a', shaA); await __open('b', shaB); await __ab(['a', 'b'], { rounds: 7, n: 30 })
// Each version lives in a frame of its own, starts at the same spot and is stepped by hand; they are timed in turn, so a machine that warms up does so for both. Nothing of the player's is read or written, no sound.
window.__F = window.__F || {}; window.__kept = window.__kept || {};
window.__tick = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
window.__rest = async ms => { const t = performance.now(); while (performance.now() - t < ms) await new Promise(r => setTimeout(r, 30)); };
window.__sync = W => W._gpu ? W._gpu.backend.device.queue.onSubmittedWorkDone() : (g => { g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); })(W._t.renderer.getContext());
window.__one = (W, ms = 16) => { if (W._gpu) W._gpu._nodes.nodeFrame.update(); W._t.run(1, true, ms); };
window.__open = async (name, sha, { page = 'gpu.html', time = 'noon', level = 'hd', qs = 'pace=0', w = 1536, h = 784, session = { 'majhi-autoplay': '1' }, store = {}, warm = 60 } = {}) => {
  if (__F[name]) { try { __F[name].contentWindow._gpu.backend.device.destroy(); } catch (e) {} __F[name].remove(); delete __F[name]; }
  const fr = document.createElement('iframe'); fr.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;border:0;z-index:9`; await new Promise(r => { fr.onload = r; fr.src = '/majhi/release.json?f=' + Math.random(); document.body.appendChild(fr); }); fr.onload = null; __F[name] = fr;
  const W = fr.contentWindow; W.__kept = window.__kept; W.eval(window.__bt); await W.__boot(sha, page, { store: { 'majhi-v2': JSON.stringify({ time, sound: false, music: false }), ...store }, session, qs, hold: true, still: true });
  const t0 = performance.now(); while (!(W._t && W._mi && W._Q && W.makeWalker)) { if (performance.now() - t0 > 60000) throw new Error('not ready: ' + (W.__err || []).slice(0, 3).join(' | ')); await __rest(100); }
  W.__bad = []; if (W._gpu) W._gpu.backend.device.addEventListener('uncapturederror', e => W.__bad.push(e.error.message.slice(0, 300))); W.majhiGfx(level);
  for (let i = 0; i < warm; i++) { __one(W, 33); if (W._mi.scn) W._mi.skipShot(); await __rest(40); } return { px: [W._t.renderer.domElement.width, W._t.renderer.domElement.height], err: [...new Set(W.__err)].slice(0, 4), bad: W.__bad.slice(0, 2) }; };
// a fixed view for both: p = eye, a = the point looked at
window.__view = async (names, p, a, settle = 40) => { for (const n of names) { const W = __F[n].contentWindow; W._cam = p ? { p, a, fov: 50 } : null; for (let i = 0; i < settle; i++) { __one(W); if (i % 5 === 0) await __rest(15); } } };
window.__ab = async (names, { rounds = 7, n = 30, before = {} } = {}) => { const o = Object.fromEntries(names.map(k => [k, []])), cpu = Object.fromEntries(names.map(k => [k, []]));
  for (let r = 0; r < rounds; r++) for (const k of r & 1 ? [...names].reverse() : names) { const W = __F[k.split(':')[0]].contentWindow; for (const f in __F) __F[f].style.zIndex = __F[f].contentWindow === W ? 10 : 9; if (before[k]) before[k](W); for (let i = 0; i < 6; i++) { __one(W); await __tick(); } await __sync(W);
    const t = performance.now(); let c = 0; for (let i = 0; i < n; i++) { const a = performance.now(); __one(W); c += performance.now() - a; await __tick(); } await __sync(W); o[k].push((performance.now() - t) / n); cpu[k].push(c / n); }
  const med = L => { const s = [...L].sort((a, b) => a - b); return +s[s.length >> 1].toFixed(2); }; return Object.fromEntries(names.map(k => [k, { ms: med(o[k]), cpu: med(cpu[k]), all: o[k].map(v => +v.toFixed(1)).join(' ') }])); };
// runs a job in the background, since a call from outside may only take so long: __job(() => ...), later read __jobOut
window.__job = f => { window.__jobOut = null; f().then(v => { window.__jobOut = { ok: v }; }, e => { window.__jobOut = { fail: e.message + ' ' + (e.stack || '').slice(0, 300) }; }); return 'started'; };
