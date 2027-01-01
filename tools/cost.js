// What costs the graphics card time at a place of a mission. After speed.js and play.js in the page:
//   await __cost(sha, 'signal', W => W._q.step === 1 && W._t.foot, { page: 'gpu.html' })
// Plays the mission with the bot until the moment asked for, then draws the still picture with every large part hidden in turn.
window.__cost = async (sha, id, at, { n = 14, rounds = 3, top = 26, hold = 3 } = {}) => {
  window.__plStop = W => { try { return at(W); } catch (e) { return false; } }; await __play(sha, [id], { max: 1100 }); window.__plStop = null;
  const W = __F.a.contentWindow, S = W._t.scene, med = L => [...L].sort((a, b) => a - b)[L.length >> 1]; for (let i = 0; i < 20; i++) { W._t.run(1, true, hold); await __tick(); }
  const tm = async () => { const L = []; for (let r = 0; r < rounds; r++) { await __sync(W); const t = performance.now(); for (let i = 0; i < n; i++) { __one(W, .01); await __tick(); } await __sync(W); L.push((performance.now() - t) / n); } return med(L); };
  const tri = o => { let t = 0, c = 0; o.traverseVisible(m => { if (m.isMesh && m.geometry) { const g = m.geometry, k = (g.index ? g.index.count : (g.attributes.position || { count: 0 }).count) / 3; t += Math.min(k, g.drawRange.count / 3) * (m.isInstancedMesh ? m.count : (g.isInstancedBufferGeometry ? Math.min(g.instanceCount, 1e5) : 1)); c++; } }); return [t, c]; };
  const out = { base: await tm(), info: JSON.stringify(W._t.renderer.info.render) }, L = [];
  for (const o of [...S.children]) { if (!o.visible) continue; const [t, c] = tri(o); if (c) L.push({ o, t, c }); } L.sort((a, b) => b.t - a.t); out.parts = [];
  for (const e of L.slice(0, top)) { const r0 = e.o.layers.mask, ch = []; e.o.traverse(m => { ch.push([m, m.layers.mask]); m.layers.mask = 0; }); const a = await tm(); ch.forEach(([m, k]) => { m.layers.mask = k; }); out.parts.push([(e.o.name || e.o.type) + '#' + S.children.indexOf(e.o) + ' ' + Object.keys(e.o.userData).slice(0, 3), Math.round(e.t / 1e3) + 'k', e.c, +(out.base - a).toFixed(1)]); }
  const sh = W._t.renderer.shadowMap.enabled; out.all = await tm(); return window.__COST = out;
};
