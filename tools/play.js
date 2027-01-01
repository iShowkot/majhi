// Plays whole missions in a real browser with the game's own keys and keeps pictures, times and pauses of every part. After tools/gpu-boot.js (as text in window.__bt), speed.js:
//   __BOTS = await (await fetch('.../tools/play-bots.json')).json(); __job(() => __play(sha, ['wood', ...], { page: 'gpu.html' }))   later: __PL.wood (log, times), __plShow('wood', 0) (sheet of pictures)
window.__PL = window.__PL || {};
window.__play = async (sha, ids, { page = 'gpu.html', level = 'hd', w = 1536, h = 784, max = 900, each = 15, drawEvery = 2, pre = '', seat = null } = {}) => {
  for (const id of ids) {
    const P = __PL[id] = { id, page, sha: sha.slice(0, 7), log: [], pics: [], slow: [], step: {}, err: [], t: 0 }, wall = performance.now();
    try {
      if (id !== 'honey' && !Object.keys(__F).length) await __open('a', sha, { page, level, w, h, warm: 2 });
      const j = __jump(id); if (seat) Object.assign(JSON.parse(j.session['majhi-mission'] || '{}'), seat); const had = window.__patch;
      window.__patch = (f, s) => { if (had) s = had(f, s); return f === 'src/quests.js' ? s.replace('function field(t) {', 'window._flood = t => MAP.flood(t); function field(t) {') : s; };
      try { await __open('a', sha, { page, time: j.time, session: j.session, level, w, h, warm: 0 }); } finally { window.__patch = had; }
      const W = __F.a.contentWindow, T = W._t, doc = W.document, el = i => doc.getElementById(i), txt = i => { const e = el(i); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }; doc.hasFocus = () => true; T.lift(); el('load') && el('load').remove(); el('fade').style.display = 'none';
      for (let i = 0; i < 25; i++) { __one(W, 33); await __rest(40); }
      for (let t = performance.now(); W._castBusy > 0 && performance.now() - t < 25000;) { __one(W, 33); await __rest(60); }
      for (let t = performance.now(); W.makeWalker && !W.makeWalker() && performance.now() - t < 20000;) { __one(W, 33); await __rest(100); } const run0 = T.run, now = performance.now.bind(performance); let n = 0, key = '', kt = 0, kn = 0, lastPic = -1e9, still = 0, sayT = 0;
      const pic = k => { const c = T.renderer.domElement, o = document.createElement('canvas'); o.width = 480; o.height = 245; o.getContext('2d').drawImage(c, 0, 0, 480, 245); P.pics.push([k, +(P.t).toFixed(0), (el('sub') && el('sub').classList.contains('on') ? '“' + txt('sub') : txt('obj')).slice(0, 110), o.toDataURL('image/jpeg', 0.8)]); lastPic = P.t; };
      T.run = (k, draw, ms = 33) => { for (let i = 0; i < k; i++) { n++; P.t += ms / 1000;
        const s = W._mi.scn, q = W._q, kk = (q && q.id === id ? 'step ' + q.step : 'stage ' + (W._mi.S && W._mi.S.stage)) + (s ? ' scene ' + s.i : '') + (T.foot ? ' foot' : '') + (W._mi.moor ? ' moor' : ''), dr = draw || n % drawEvery === 0 || kk !== key;
        if (W._gpu && dr) W._gpu._nodes.nodeFrame.update(); const a = now(); run0(1, dr, ms); const d = now() - a, st = P.step[kk] || (P.step[kk] = { s: 0, n: 0, ms: 0, max: 0 }); st.s += ms / 1000; if (dr) { st.n++; st.ms += d; } if (d > st.max) st.max = d; if (d > 60) P.slow.push([+P.t.toFixed(1), kk, Math.round(d), dr ? 1 : 0, W._gpu ? W._gpu.info && W._gpu.info.memory && W._gpu.info.memory.programs || 0 : T.renderer.info.programs.length, Math.round(performance.memory ? performance.memory.usedJSHeapSize / 1e6 : 0)]);
        if (kk !== key) { key = kk; kt = P.t; kn = 0; } const at = s ? 1.6 : 2.5; if (dr && (!kn && P.t - kt >= at || !s && kn && P.t - lastPic >= each)) { kn++; pic(kk); }
        const B = T.B, v = Math.hypot(B.vx, B.vz), any = Object.keys(T.keys).some(x => T.keys[x]); if (!s && !W._mi.moor && !any && !T.foot && v < 0.3) still += ms / 1000; else { if (still > 12) P.log.push(Math.round(P.t) + 's waited ' + Math.round(still) + ' s without a key in ' + kk); still = 0; } } };
      const bot = __BOTS[id] || __BOTS.core; W.eval(bot.src + ';' + pre); const call = W.eval('(async MS=>{' + bot.call + '})'), res = el('result'); let said = '', ob = '';
      while (P.t < max && performance.now() - wall < 900000) { let r; try { r = await call(45); } catch (e) { P.err.push('BOT ' + e.message.slice(0, 160)); if (P.err.length > 12) break; run1(); }
        if (r && r.log && r.log.length && bot === __BOTS.core) P.log.push(...r.log); const s = txt('sub'), o = txt('obj').replace(/[\d.]+ ?(k?m|%)/g, ''); if (bot !== __BOTS.core) { if (s && s !== said) { said = s; P.log.push(Math.round(P.t) + 's "' + s.slice(0, 140) + '"'); } if (o !== ob) { ob = o; P.log.push(Math.round(P.t) + 's ' + key + ' | ' + txt('obj').slice(0, 130)); } }
        if (!res.hidden) { for (let i = 0; i < 40; i++) T.run(1, true); pic('result'); P.res = txt('result').slice(0, 260); P.ok = (W.localStorage['majhi-done'] || '').includes(id); break; }
        await __rest(W._castBusy > 0 ? 120 : 4); }
      function run1() { T.run(1, true); } P.wall = Math.round((performance.now() - wall) / 1000); P.err.push(...new Set([...W.__err, ...W.__bad])); if (!P.res) P.log.push('NOT FINISHED at ' + key + ' ' + txt('obj').slice(0, 120));
    } catch (e) { P.fail = e.message + ' ' + (e.stack || '').slice(0, 200); }
  } return ids.map(i => __PL[i].id + ' ' + (__PL[i].res ? 'end' : 'open')).join(', '); };
window.__plSum = id => { const P = __PL[id]; return JSON.stringify({ ok: P.ok, res: P.res, t: Math.round(P.t), wall: P.wall, pics: P.pics.length, fail: P.fail, err: P.err.slice(0, 4), slow: P.slow.length, worst: [...P.slow].sort((a, b) => b[2] - a[2]).slice(0, 6) }); };
window.__plSteps = id => Object.entries(__PL[id].step).map(([k, s]) => k + ': ' + Math.round(s.s) + 's ' + (s.ms / Math.max(1, s.n)).toFixed(0) + '/' + Math.round(s.max)).join('; ');
// a sheet of 20 pictures over the page, for one screenshot
window.__plShow = (id, p = 0, cols = 5, rows = 4) => { let d = document.getElementById('pl'); if (!d) { d = document.createElement('div'); d.id = 'pl'; document.body.appendChild(d); } d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#111;color:#fff;font:11px/1.2 sans-serif;display:grid;gap:2px;grid-template-columns:repeat(' + cols + ',1fr);grid-template-rows:repeat(' + rows + ',1fr)'; d.textContent = ''; const L = __PL[id].pics.slice(p * cols * rows, (p + 1) * cols * rows); for (const [k, t, s, u] of L) { const b = document.createElement('div'); b.style.cssText = 'position:relative;overflow:hidden;background:#000 url(' + u + ') center/contain no-repeat'; const c = document.createElement('div'); c.textContent = t + 's ' + k + ' · ' + s; c.style.cssText = 'position:absolute;left:0;right:0;bottom:0;background:#000a;padding:1px 3px;max-height:28px;overflow:hidden'; b.appendChild(c); d.appendChild(b); } return __PL[id].pics.length + ' pictures'; };
window.__plHide = () => { const d = document.getElementById('pl'); if (d) d.remove(); };
