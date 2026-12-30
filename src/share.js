// Clips shared between Meshy humanoids whose skeletons rest differently (some models were rigged with the arms hanging, some in a T).
// The bones have the same names but not the same roll, so copying the rotations as they are twists the legs and puffs the shoulders.
// Both bodies carry the same library clip "Walking": comparing it bone by bone gives the fixed turn between the two skeletons,
// and every other clip goes through that turn.
export function turnedClips(THREE, G, from) {
  const pick = g => g.animations.find(a => /^walking/i.test(a.name)), wa = pick(G), wb = pick(from); if (!wa || !wb) return null;
  const list = o => { const L = []; o.updateMatrixWorld(true); o.traverse(b => { if (b.isBone) L.push(b); }); return L; }, A = list(G.scene), B = list(from.scene), byB = {}; B.forEach(b => byB[b.name] = b);
  const Q = THREE.Quaternion, sampler = (clip, bones) => { const S = {}; for (const t of clip.tracks) { const i = t.name.lastIndexOf('.'); if (t.name.slice(i + 1) === 'quaternion') S[t.name.slice(0, i)] = t.createInterpolant(); }
    return t => { const W = new Map(); for (const b of bones) { const s = S[b.name], q = s ? new Q().fromArray(s.evaluate(t)).normalize() : b.quaternion.clone(), p = W.get(b.parent); W.set(b, p ? p.clone().multiply(q) : q); } return W; }; };
  const sa = sampler(wa, A), sb = sampler(wb, B), T = Math.min(wa.duration, wb.duration), turn = new Map(), N = 12; let worst = 0;
  const all = []; for (let k = 0; k < N; k++) all.push([sa(k / N * T), sb(k / N * T)]);
  for (const a of A) { const b = byB[a.name]; if (!b) continue; const m = [0, 0, 0, 0]; let f = null; for (const [Wa, Wb] of all) { const r = Wb.get(b).clone().invert().multiply(Wa.get(a)); if (!f) f = r.clone(); const s = f.dot(r) < 0 ? -1 : 1; m[0] += r.x * s; m[1] += r.y * s; m[2] += r.z * s; m[3] += r.w * s; } const R = new Q(...m).normalize(); turn.set(a, R); for (const [Wa, Wb] of all) worst = Math.max(worst, Wb.get(b).clone().multiply(R).angleTo(Wa.get(a))); }
  const conv = clip => { const s = sampler(clip, B), times = []; for (let t = 0; t < clip.duration; t += 1 / 15) times.push(t); times.push(clip.duration); const out = new Map(A.map(a => [a, []]));
    for (const t of times) { const W = s(t), N = new Map(); for (const a of A) { const b = byB[a.name], p = N.get(a.parent), w = b ? W.get(b).clone().multiply(turn.get(a)) : (p ? p.clone().multiply(a.quaternion) : a.quaternion.clone()); N.set(a, w); const l = p ? p.clone().invert().multiply(w) : w, v = out.get(a), n = v.length; if (n && v[n - 4] * l.x + v[n - 3] * l.y + v[n - 2] * l.z + v[n - 1] * l.w < 0) l.set(-l.x, -l.y, -l.z, -l.w); v.push(l.x, l.y, l.z, l.w); } }
    return A.map(a => new THREE.QuaternionKeyframeTrack(a.name + '.quaternion', times, out.get(a))); };
  return { conv, worst };
}
// Dec 23 (Shawon: "The person's hand is distorted somehow"): the people made from face photos have no clip of their own to compare, and their
// arm bones are rolled up to 100 degrees away from crew1's, so his rotations wrung their fingers and thumbs round. Here the two resting bodies
// give the turn: both stand with the thumbs forward, only the arms hang at another angle, and that angle is taken out first. Only the arms,
// from the shoulder to the fingertips, go through it; the rest of the body keeps the rotations as they are.
export function turnedArms(THREE, G, from) {
  const Q = THREE.Quaternion, V = THREE.Vector3, ARM = /(Left|Right)(Shoulder|Arm|ForeArm|Hand.*)$/;
  const rest = o => { const L = [], W = new Map(), by = {}; o.updateMatrixWorld(true); o.traverse(b => { if (!b.isBone) return; const p = W.get(b.parent); W.set(b, p ? p.clone().multiply(b.quaternion) : b.quaternion.clone()); L.push(b); by[b.name] = b; }); return { L, W, by }; }, A = rest(G.scene), B = rest(from.scene);
  const next = { Shoulder: 'Arm', Arm: 'ForeArm', ForeArm: 'Hand', Hand: 'HandMiddle1' }, turn = new Map();
  const dir = (S, side, part) => { const c = S.by[side + next[part]], b = S.by[side + part]; return c && b ? new V().copy(c.position).normalize().applyQuaternion(S.W.get(b)) : null; };
  for (const a of A.L) { const m = ARM.exec(a.name), b = m && B.by[a.name]; if (!b) continue; const part = m[2].startsWith('Hand') ? 'Hand' : m[2], side = a.name.slice(0, a.name.length - m[2].length), da = dir(A, side, part), db = dir(B, side, part); if (!da || !db) continue;
    turn.set(a, B.W.get(b).clone().invert().multiply(new Q().setFromUnitVectors(da, db)).multiply(A.W.get(a))); }
  if (!turn.size) return null;
  return clip => { const S = {}; for (const t of clip.tracks) { const i = t.name.lastIndexOf('.'); if (t.name.slice(i + 1) === 'quaternion') S[t.name.slice(0, i)] = t.createInterpolant(); }
    const at = (L, t) => { const W = new Map(); for (const b of L) { const s = S[b.name], q = s ? new Q().fromArray(s.evaluate(t)).normalize() : b.quaternion, p = W.get(b.parent); W.set(b, p ? p.clone().multiply(q) : q.clone()); } return W; };
    const times = [], out = new Map([...turn.keys()].map(a => [a, []])); for (let t = 0; t < clip.duration; t += 1 / 15) times.push(t); times.push(clip.duration);
    for (const t of times) { const WA = at(A.L, t), WB = at(B.L, t); for (const a of A.L) { if (!turn.has(a)) continue; const w = WB.get(B.by[a.name]).clone().multiply(turn.get(a)); WA.set(a, w);
      const p = WA.get(a.parent), l = p ? p.clone().invert().multiply(w) : w.clone(), v = out.get(a), n = v.length; if (n && v[n - 4] * l.x + v[n - 3] * l.y + v[n - 2] * l.z + v[n - 1] * l.w < 0) l.set(-l.x, -l.y, -l.z, -l.w); v.push(l.x, l.y, l.z, l.w); } }
    // fingers: his curl on top of their own resting curl made a fist of every hand, so they keep their own loose hand. Only clips that grip something close it
    if (!/carry|chop|pick/i.test(clip.name)) for (const a of out.keys()) if (/Hand./.test(a.name.replace(/^.*?(Left|Right)/, ''))) { const v = out.get(a); for (let i = 0; i < v.length; i += 4) a.quaternion.toArray(v, i); }
    return new Map([...out].map(([a, v]) => [a.name + '.quaternion', new THREE.QuaternionKeyframeTrack(a.name + '.quaternion', times, v)])); };
}
// a kantha: the quilt of old saris stitched together with rows of running stitch. A soft shape laid over someone lying down
export function makeKantha(THREE, w = 0.24, h = 0.15, l = 0.42) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); let s = 7; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#b9a88c'; g.fillRect(0, 0, 256, 256); const col = ['#8f3d47', '#c9b58f', '#4f6a78', '#a86a3c', '#d3c6a8', '#6f4a5c', '#5f7350'];
  for (let y = 0; y < 256; y += 43) for (let x = 0; x < 256; x += 43) { g.fillStyle = col[Math.floor(rn() * col.length)]; g.fillRect(x + rn() * 2, y + rn() * 2, 42, 42); }
  g.strokeStyle = 'rgba(240,232,212,.75)'; g.lineWidth = 1.1; g.setLineDash([4, 3]); for (let y = 4; y < 256; y += 7) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 0.9); g.stroke(); }
  g.setLineDash([]); g.strokeStyle = '#7c2f38'; g.lineWidth = 9; g.strokeRect(4, 4, 248, 248); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const G = new THREE.PlaneGeometry(2, 2, 22, 30); G.rotateX(-Math.PI / 2); const P = G.attributes.position; // a flat cloth that falls over a body and spreads on the floor
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), ax = Math.abs(x), dome = Math.sqrt(Math.max(0, 1 - Math.pow(ax / 0.8, 2.4))), end = z > 0 ? 1 - 0.35 * z * z * z : 1; P.setXYZ(i, x * w * (1 + 0.05 * Math.sin(z * 9 + x * 3)), dome * h * end + Math.sin(x * 11 + z * 4) * 0.006 + Math.sin(z * 17 - x * 6) * 0.005, z * l); }
  G.computeVertexNormals(); const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}
