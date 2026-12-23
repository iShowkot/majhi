/* Majhi's offline storage (Dec 23, Shawon: "can be installed on my phone").
   Every file is kept under the hash of its content, listed in release.json (written by tools/release.mjs at each release).
   So a release only downloads what really changed, and ?v= numbers never matter here.
   Rules: 1. opening the game asks the network first; 2. index.html and src/ only ever come as one complete, checked set;
   3. if release.json does not match index.html (the release step was forgotten), step aside and let the network serve everything.
   To switch it all off: publish release.json as {"off":true}. This file itself should rarely need a change. */
const FILES = 'majhi-files', META = 'majhi-meta', EXT = 'majhi-ext', BASE = self.registration.scope;
const NET_WAIT = 3000, NEW_WAIT = 6000, MEDIA_WAIT = 4000;
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', txt: 'text/plain; charset=utf-8', mp3: 'audio/mpeg', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', glb: 'model/gltf-binary' };
const key = h => BASE + '__f/' + h, metaKey = BASE + '__state';
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
const sha = async b => hex(await crypto.subtle.digest('SHA-256', b));
const after = (ms, v) => new Promise(r => setTimeout(r, ms, v));

let st = null; // { rel, net }: the release this phone plays, and whether to step aside
const state = async () => { if (st) return st; let s = null; try { const r = await (await caches.open(META)).match(metaKey); if (r) s = await r.json(); } catch (e) {} return st || (st = s || { rel: null, net: true }); };
const setState = async s => { st = s; try { await (await caches.open(META)).put(metaKey, new Response(JSON.stringify(s))); } catch (e) {} };

const wrap = (path, buf) => new Response(buf, { headers: { 'Content-Type': TYPES[path.split('.').pop()] || 'application/octet-stream', 'Content-Length': buf.byteLength, 'Accept-Ranges': 'bytes' } });
const isCore = path => path === 'index.html' || path.startsWith('src/');

// fetch one listed file, check it is the right one, keep it. Returns { buf, good } or { res } when the server says no.
const busy = new Map();
function store(rel, path, url) {
  const h = rel.files[path][0]; if (busy.has(h)) return busy.get(h);
  const p = (async () => {
    const r = await fetch(url || BASE + path + '?v=' + rel.v); if (!r.ok) return { res: r };
    let buf = await r.arrayBuffer(), good = await sha(buf) === h;
    if (!good) { const r2 = await fetch(BASE + path + '?h=' + h, { cache: 'reload' }); if (r2.ok) { const b2 = await r2.arrayBuffer(); if (await sha(b2) === h) { buf = b2; good = true; } } } // an old copy somewhere on the way: ask past it
    let kept = false; if (good) try { await (await caches.open(FILES)).put(key(h), wrap(path, buf)); kept = true; } catch (e) {} // storage full: still play
    return { buf, good, kept };
  })().finally(() => busy.delete(h));
  busy.set(h, p); return p;
}
const haveSet = async () => new Set((await (await caches.open(FILES)).keys()).map(r => r.url.slice(r.url.lastIndexOf('/') + 1)));
async function missing(rel, only) { const have = await haveSet(); return Object.keys(rel.files).filter(p => (!only || only(p)) && !have.has(rel.files[p][0])); }
async function coreReady(rel) {
  const need = await missing(rel, isCore), ext = await caches.open(EXT);
  const got = await Promise.all([...need.map(p => store(rel, p).then(x => !!x.kept)), ...rel.ext.map(async u => { if (await ext.match(u)) return true; const r = await fetch(u, { mode: 'cors', credentials: 'omit' }); if (!r.ok) return false; await ext.put(u, r); return true; })]);
  if (!got.every(Boolean)) throw new Error('incomplete'); return true;
}
async function tidy(rel) { const keep = new Set(Object.values(rel.files).map(f => f[0])), c = await caches.open(FILES); for (const r of await c.keys()) if (!keep.has(r.url.slice(r.url.lastIndexOf('/') + 1))) await c.delete(r); }

const fresh = p => fetch(BASE + p + '?n=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r; });
const latest = async () => { const [rel, html] = await Promise.all([fresh('release.json').then(r => r.json()), fresh('index.html').then(r => r.arrayBuffer())]);
  return { rel, html, match: !rel.off && !!rel.files && await sha(html) === rel.files['index.html'][0] }; };

self.addEventListener('install', e => e.waitUntil((async () => { const { rel, match } = await latest(); if (!match) throw new Error('release.json does not match index.html');
  await coreReady(rel); await setState({ rel, net: false }); await self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function openGame(e) {
  const s = await state(), cur = s.rel, ready = cur && !(await missing(cur, isCore)).length;
  const page = async rel => { const r = await (await caches.open(FILES)).match(key(rel.files['index.html'][0])); if (!r) throw new Error('no page'); return r; };
  const plain = html => new Response(html, { headers: { 'Content-Type': TYPES.html } });
  const ask = latest(); ask.catch(() => {});
  let now = null; try { now = ready ? await Promise.race([ask, after(NET_WAIT, null)]) : await ask; } catch (x) {}
  const later = p => e.waitUntil(p.then(async good => { if (good) for (const c of await self.clients.matchAll()) c.postMessage({ majhi: 'new-version' }); }, () => {})); // finish getting the new version while this one plays
  if (!now) { if (!ready) return fetch(e.request); if (s.net) await setState({ rel: cur, net: false }); // no signal, or a very weak one: play what is stored
    later(ask.then(n => n.match && n.rel.id !== cur.id && coreReady(n.rel))); return page(cur); }
  if (now.rel.off) { st = { rel: null, net: true }; e.waitUntil((async () => { for (const n of [FILES, META, EXT]) await caches.delete(n); await self.registration.unregister(); })()); return plain(now.html); }
  if (!now.match) { await setState({ rel: cur, net: true }); return plain(now.html); }
  if (ready && now.rel.id === cur.id) { if (s.net) await setState({ rel: cur, net: false }); return page(cur); }
  // a new version: switch only when all of its code is here
  const all = coreReady(now.rel).then(() => true, () => false);
  const ok = ready ? await Promise.race([all, after(NEW_WAIT, null)]) : await all;
  if (ok) { await setState({ rel: now.rel, net: false }); e.waitUntil(tidy(now.rel)); return page(now.rel); }
  if (!ready) { await setState({ rel: cur, net: true }); return plain(now.html); }
  if (s.net) await setState({ rel: cur, net: false });
  later(all);
  return page(cur);
}

// phones ask for sound in pieces, and iPhones play nothing unless they get exactly the piece they asked for
async function piece(req, res) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || ''); if (!m || (!m[1] && !m[2])) return res;
  const buf = await res.arrayBuffer(), n = buf.byteLength, a = m[1] ? +m[1] : Math.max(0, n - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (a >= n || a > b) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(buf.slice(a, b + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type'), 'Content-Range': `bytes ${a}-${b}/${n}`, 'Content-Length': b - a + 1, 'Accept-Ranges': 'bytes' } });
}
async function gameFile(e, path) {
  const req = e.request, s = await state(), f = !s.net && s.rel && s.rel.files[path]; if (!f) return fetch(req);
  let hit = null; try { hit = await (await caches.open(FILES)).match(key(f[0])); } catch (x) {}
  if (hit) return piece(req, hit);
  const job = store(s.rel, path, req.url); e.waitUntil(job.catch(() => {}));
  const x = req.headers.has('range') ? await Promise.race([job, after(MEDIA_WAIT, null)]) : await job;
  if (!x) return fetch(req); // a slow line: let the sound stream while the copy is being kept
  if (x.res) return x.res.clone();
  if (!x.good && isCore(path)) return Response.error(); // never mix the code of two versions: the page reloads itself and gets a whole one
  return piece(req, wrap(path, x.buf));
}
async function outside(e, url) { // three.js and the lettering
  const c = await caches.open(EXT), hit = await c.match(url.href), get = () => fetch(url.href, { mode: 'cors', credentials: 'omit' }).then(async r => { if (r.ok) try { await c.put(url.href, r.clone()); } catch (x) {} return r; });
  if (!hit) return get().catch(() => fetch(e.request));
  if (url.hostname === 'fonts.googleapis.com') e.waitUntil(get().catch(() => {}));
  return hit;
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return; const url = new URL(req.url);
  if (url.href.startsWith(BASE)) { const path = decodeURIComponent(url.pathname.slice(new URL(BASE).pathname.length));
    if (path === 'sw.js' || path === 'release.json') return;
    if (req.mode === 'navigate') { if (path === '' || path === 'index.html' || path === 'play.html') e.respondWith(openGame(e).catch(() => fetch(req))); return; }
    e.respondWith(gameFile(e, path)); return; }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' || (st && st.rel ? st.rel.ext.includes(url.href) : url.hostname === 'cdn.jsdelivr.net')) e.respondWith(outside(e, url));
});

// the page asks: what is stored, and please keep this one file (one message per file, so the phone does not stop a long job)
self.addEventListener('message', e => { const m = e.data || {}, port = e.ports[0]; if (!port) return;
  e.waitUntil((async () => { const s = await state(), rel = s.rel; if (!rel || s.net) return port.postMessage({ ok: false });
    if (m.ask === 'status') { const miss = await missing(rel), size = l => l.reduce((n, p) => n + rel.files[p][1], 0); return port.postMessage({ ok: true, v: rel.v, missing: miss, sizes: miss.map(p => rel.files[p][1]), left: size(miss), total: size(Object.keys(rel.files)) }); }
    if (m.ask === 'keep') { const f = rel.files[m.path]; if (!f) return port.postMessage({ ok: false }); if (await (await caches.open(FILES)).match(key(f[0]))) return port.postMessage({ ok: true });
      const x = await store(rel, m.path, m.url); return port.postMessage({ ok: !!x.kept }); }
    port.postMessage({ ok: false }); })().catch(() => port.postMessage({ ok: false }))); });
