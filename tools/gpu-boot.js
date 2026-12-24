// Runs the whole game from any branch commit in a real browser, for tests: open https://ishowkot.github.io/majhi/release.json, load this file there, then
//   __boot(sha, 'gpu.html' | 'index.html', { store: {...}, qs: 'pace=0', hold: true })
// The player's own save is never read or written: both storages are replaced by ones that live in memory. hold: the page's draw loop waits for __pump(n).
window.__boot = async (sha, page = 'gpu.html', { store = {}, session = {}, qs = 'pace=0', hold = false } = {}) => {
  const base = 'https://raw.githubusercontent.com/ishowkot/majhi/' + sha + '/', text = {};
  const get = async f => { const r = await fetch(base + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.text(); };
  const IMP = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(['"])(\.\.?\/[^'"]+)\2/g, name = (p, from) => new URL(p, 'http://x/' + from).pathname.slice(1);
  let html = await get(page); const map = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
  const need = new Set(['src/main.js', ...[...html.matchAll(/<script type="module" src="([^"?]+)/g)].map(m => m[1]), ...Object.values(map).filter(v => v.startsWith('./')).map(v => name(v, page))]);
  for (let todo = [...need]; todo.length;) {
    const next = []; await Promise.all(todo.map(async f => { text[f] = await get(f); if (f === 'src/main.js') text[f] = text[f].replace('window.majhiDebug = {', 'window._x = { TIMES, applyTime, state, scene, camera, renderer, composer, WU, skyU, sun, hemi, B, setQuality, water, canvas, OX, OZ, get foot() { return foot; } }; window.majhiDebug = {'); for (const m of text[f].matchAll(IMP)) { const n = name(m[3], f); if (!need.has(n)) { need.add(n); next.push(n); } } })); todo = next;
  }
  const url = {}; for (const f in text) url[f] = URL.createObjectURL(new Blob([text[f].replace(IMP, (m, a, q, p) => a + q + 'm/' + name(p, f) + q) + '\n//# sourceURL=' + f], { type: 'text/javascript' }));
  for (const k in map) if (map[k].startsWith('./')) map[k] = url[name(map[k], page)]; for (const f in url) map['m/' + f] = url[f];
  const shim = `<script>(() => { const mk = o => { const m = new Map(Object.entries(o)); return new Proxy({ getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null }, { get: (t, k) => k === 'length' ? m.size : k in t ? t[k] : m.get(k), set: (t, k, v) => { m.set(k, String(v)); return true; }, ownKeys: () => [...m.keys()], getOwnPropertyDescriptor: (t, k) => m.has(k) ? { value: m.get(k), enumerable: true, configurable: true, writable: true } : undefined, deleteProperty: (t, k) => { m.delete(k); return true; } }); };
    for (const [n, o] of [['localStorage', ${JSON.stringify(store)}], ['sessionStorage', ${JSON.stringify(session)}]]) { Object.defineProperty(window, n, { value: mk(o), configurable: true }); if (window[n].getItem('__none') !== null) throw new Error('storage'); }
    if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => {});
    // no sound at all: every sound goes through a closed tap, and every <audio> is muted
    const con = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...r) { if (d instanceof AudioDestinationNode) { const c = this.context; if (!c.__tap) { c.__tap = c.createGain(); c.__tap.gain.value = 0; con.call(c.__tap, c.destination); } d = c.__tap; } return con.call(this, d, ...r); };
    const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { this.muted = true; this.volume = 0; return play.call(this); };
    window.__err = []; addEventListener('error', e => __err.push(String(e.message || e.target && e.target.src).slice(0, 300)), true); addEventListener('unhandledrejection', e => __err.push('P ' + String(e.reason && e.reason.message || e.reason).slice(0, 300)));
    const ce = console.error; console.error = (...a) => { __err.push('C ' + a.map(String).join(' ').slice(0, 400)); ce(...a); };
    let q = [], id = 0; const ch = new MessageChannel(); window.__hold = ${hold}; const run = () => { const l = q; q = []; const t = performance.now(); for (const e of l) try { e.f(t); } catch (x) { __err.push('F ' + x.message); } };
    window.requestAnimationFrame = f => { q.push({ f, i: ++id }); if (!__hold) ch.port2.postMessage(0); return id; }; window.cancelAnimationFrame = i => { q = q.filter(e => e.i !== i); }; ch.port1.onmessage = () => { if (!__hold && q.length) run(); };
    window.__pump = async n => { __hold = true; for (let i = 0; i < n; i++) run(); }; window.__free = () => { __hold = false; ch.port2.postMessage(0); }; })();</script>`;
  html = html.replace(/<script type="importmap">.*?<\/script>/s, () => '<script type="importmap">' + JSON.stringify({ imports: map }) + '</script>').replace(/(<script type="module" src=")([^"?]+)[^"]*"/g, (m, a, f) => a + url[f] + '"').replace(/<head>/, () => '<head>' + shim);
  if (!html.includes('__pump')) throw new Error('no shim');
  history.replaceState(null, '', '/majhi/release.json?' + qs); document.open(); document.write(html); document.close(); return Object.keys(url).length;
};
