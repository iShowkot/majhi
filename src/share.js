// Clips shared between Meshy humanoids whose skeletons rest differently (some models were rigged with the arms hanging, some in a T).
// The bones have the same names but not the same roll, so copying the rotations as they are twists the legs and puffs the shoulders.
// Both bodies carry the same library clip "Walking": comparing it bone by bone gives the fixed turn between the two skeletons,
// and every other clip goes through that turn.
export function turnedClips(THREE, G, from) {
  const pick = g => (g.raw || g.animations).find(a => /^walking/i.test(a.name)), wa = pick(G), wb = pick(from); if (!wa || !wb) return null;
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
export function turnedArms(THREE, G, from, hands) { // hands (arms.js handOf): which way the palm looks on each of the two bodies. Some rest with the palms ahead, and their hands hung turned outward (Jan 2)
  const Q = THREE.Quaternion, V = THREE.Vector3, ARM = /(Left|Right)(Shoulder|Arm|ForeArm|Hand.*)$/;
  const rest = o => { const L = [], W = new Map(), by = {}; o.updateMatrixWorld(true); o.traverse(b => { if (!b.isBone) return; const p = W.get(b.parent); W.set(b, p ? p.clone().multiply(b.quaternion) : b.quaternion.clone()); L.push(b); by[b.name] = b; }); return { L, W, by }; }, A = rest(G.scene), B = rest(from.scene);
  const next = { Shoulder: 'Arm', Arm: 'ForeArm', ForeArm: 'Hand', Hand: 'HandMiddle1' }, turn = new Map();
  const dir = (S, side, part) => { const c = S.by[side + next[part]], b = S.by[side + part]; return c && b ? new V().copy(c.position).normalize().applyQuaternion(S.W.get(b)) : null; };
  for (const a of A.L) { const m = ARM.exec(a.name), b = m && B.by[a.name]; if (!b) continue; const part = m[2].startsWith('Hand') ? 'Hand' : m[2], side = a.name.slice(0, a.name.length - m[2].length), da = dir(A, side, part), db = dir(B, side, part); if (!da || !db) continue;
    const s = /Left$/.test(side) ? 'Left' : /Right$/.test(side) ? 'Right' : m[1], ha = part === 'Hand' && hands && hands(G.scene, s), hb = ha && hands(from.scene, s), k = ha && hb ? hb.multiply(ha.invert()) : new Q().setFromUnitVectors(da, db);
    turn.set(a, B.W.get(b).clone().invert().multiply(k).multiply(A.W.get(a))); }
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
// Dec 30 (Shawon: "The bodys are implemented ridiculously"): the library's standing clips are a fighter's: knees bent, belly pushed out, back round, neck forward.
// The bodies themselves are right as they rest, so each person now stands as his own body rests. Only the small movements of the clip are kept (breath, a sway of the
// hips), the feet stay where they are with the legs worked out to them, and the arms keep their own way. Walking keeps its legs and gets the straight back.
// pause: with it the work is done clip by clip, with a rest between them, so that the game goes on while a new person is made ready; it then gives back a promise
export function upright(THREE, G, pause) {
  const Q = THREE.Quaternion, V = THREE.Vector3, L = [], by = {}, rest = new Map(), rp = new Map(); G.scene.updateMatrixWorld(true);
  G.scene.traverse(b => { if (!b.isBone) return; const n = b.name.replace(/^mixamorig:?/, ''), P = rest.get(b.parent), p = rp.get(b.parent); L.push(b); by[n] = b; rest.set(b, P ? P.clone().multiply(b.quaternion) : b.quaternion.clone()); rp.set(b, P ? b.position.clone().applyQuaternion(P).add(p) : b.position.clone()); });
  const B = n => by[n], SP = ['Spine', 'Spine1', 'Spine2', 'Neck', 'Head'], LEG = ['Left', 'Right'].map(s => [B(s + 'UpLeg'), B(s + 'Leg'), B(s + 'Foot'), B(s + 'ToeBase')]); if (!B('Hips') || !B('Spine2') || !B('Head') || LEG.some(l => l.some(b => !b))) return;
  const hips = B('Hips'), up = rp.get(hips).clone().sub(rp.get(LEG[0][2]).clone().add(rp.get(LEG[1][2])).multiplyScalar(0.5)), tall = up.length(); up.normalize();
  const mean = (l, f) => { const m = [0, 0, 0, 0]; let a = null; for (const q of l) { const s = a && a.dot(q) < 0 ? -1 : 1; a = a || q; m[0] += q.x * s; m[1] += q.y * s; m[2] += q.z * s; m[3] += q.w * s; } return new Q(...m).normalize(); };
  const turn = (q, from, to) => new Q().setFromUnitVectors(from.clone().normalize(), to.clone().normalize()).multiply(q);
  const one = clip => { const stand = /^(idle|talk)/i.test(clip.name), walk = /^walking/i.test(clip.name); if (!stand && !walk) return clip;
    const S = {}; let hp = null; for (const t of clip.tracks) { const i = t.name.lastIndexOf('.'), n = t.name.slice(0, i), k = t.name.slice(i + 1); if (k === 'quaternion') S[n] = t.createInterpolant(); else if (k === 'position' && n === hips.name) hp = t.createInterpolant(); }
    const times = []; for (let t = 0; t < clip.duration - 1e-3; t += 1 / 20) times.push(t); times.push(clip.duration);
    const F = times.map(t => { const l = new Map(), W = new Map(), P = new Map(); for (const b of L) { const s = S[b.name], q = s ? new Q().fromArray(s.evaluate(t)).normalize() : b.quaternion.clone(), pw = W.get(b.parent), at = b === hips && hp ? new V().fromArray(hp.evaluate(t)) : b.position.clone(); l.set(b, q); W.set(b, pw ? pw.clone().multiply(q) : q.clone()); P.set(b, pw ? at.applyQuaternion(pw).add(P.get(b.parent)) : at); } return { l, W, P }; });
    const M = new Map(), back = stand ? ['Hips', ...SP, 'LeftShoulder', 'RightShoulder'] : SP; for (const n of back) if (B(n)) M.set(B(n), mean(F.map(f => f.l.get(B(n))), n).invert());
    const drop = stand ? LEG.reduce((a, l) => a + F.reduce((c, f) => c + f.P.get(l[2]).clone().sub(rp.get(l[2])).dot(up), 0) / F.length / 2, 0) : 0, hm = new V(); for (const f of F) hm.addScaledVector(f.P.get(hips), 1 / F.length);
    const arm = {}; if (/^idle/i.test(clip.name)) for (const s of ['Left', 'Right']) { const U = B(s + 'Arm'), E = B(s + 'ForeArm'); if (!U || !E) continue; const o = rp.get(B(s + 'UpLeg')).clone().sub(rp.get(B((s === 'Left' ? 'Right' : 'Left') + 'UpLeg'))); o.addScaledVector(up, -o.dot(up)).normalize(); // the arms hang, instead of standing off like a wrestler's
      const m = new V(); for (const f of F) m.add(E.position.clone().normalize().applyQuaternion(f.W.get(U))); const an = Math.atan2(m.dot(o), -m.dot(up)) - 0.2; if (an > 0) arm[U.name] = new Q().setFromAxisAngle(o.clone().cross(up).normalize(), -an); }
    const out = new Map(L.map(b => [b, []])), hv = []; F.forEach((f, k) => { const N = new Map(), set = (b, w) => { N.set(b, w); const p = N.get(b.parent), l = p ? p.clone().invert().multiply(w) : w.clone(), v = out.get(b), n = v.length; if (n && v[n - 4] * l.x + v[n - 3] * l.y + v[n - 2] * l.z + v[n - 1] * l.w < 0) l.set(-l.x, -l.y, -l.z, -l.w); v.push(l.x, l.y, l.z, l.w); };
      let H = f.P.get(hips); if (stand) { const d = H.clone().sub(hm).multiplyScalar(0.5); d.addScaledVector(up, -d.dot(up)); H = rp.get(hips).clone().add(d).addScaledVector(up, drop - tall * 0.004); hv.push(H.x, H.y, H.z); }
      for (const b of L) { const p = N.get(b.parent); if (M.has(b)) { const l = b.quaternion.clone().multiply(M.get(b)).multiply(f.l.get(b)), w = b.quaternion.clone().slerp(l, 0.7); set(b, p ? p.clone().multiply(w) : w); continue; }
        if (/(Left|Right)Arm$/.test(b.name)) { set(b, arm[b.name] ? arm[b.name].clone().multiply(f.W.get(b)) : f.W.get(b).clone()); continue; }
        const g = stand && LEG.find(l => l[0] === b || l[1] === b || l[2] === b || l[3] === b); if (!g) { const w = f.l.get(b); set(b, p ? p.clone().multiply(w) : w.clone()); continue; }
        if (b !== g[0]) continue; const [U, D, A, T] = g, r = x => rp.get(x), a = U.position.clone().applyQuaternion(p).add(H), z = r(A).clone().addScaledVector(up, drop), l1 = D.position.length(), l2 = A.position.length(), ax = z.clone().sub(a), d = Math.min(ax.length(), (l1 + l2) * 0.9995); ax.normalize(); // hip, ankle; the knee goes the way the toes point
        const fw = r(T).clone().sub(r(A)); fw.addScaledVector(ax, -fw.dot(ax)).normalize(); const c = (l1 * l1 + d * d - l2 * l2) / (2 * d), kn = a.clone().addScaledVector(ax, c).addScaledVector(fw, Math.sqrt(Math.max(0, l1 * l1 - c * c)));
        set(U, turn(rest.get(U), r(D).clone().sub(r(U)), kn.clone().sub(a))); set(D, turn(rest.get(D), r(A).clone().sub(r(D)), z.clone().sub(kn))); set(A, rest.get(A).clone()); set(T, rest.get(T).clone()); } });
    const tr = clip.tracks.filter(t => !/\.quaternion$/.test(t.name) && !(stand && t.name === hips.name + '.position')); if (stand) tr.push(new THREE.VectorKeyframeTrack(hips.name + '.position', times, hv));
    for (const b of L) if (S[b.name] || M.has(b)) tr.push(new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', times, out.get(b))); return new THREE.AnimationClip(clip.name, clip.duration, tr); };
  // Jan 2: the library's talk clip stands with both arms held out like a man at a market stall. What the hands say now comes from gestures.js; under it the arms hang and only stir
  const tame = A => { const idle = A.find(c => /^idle/i.test(c.name)), talk = A.find(c => /^talk/i.test(c.name)); if (!idle || !talk) return; const a = new Q(), c = new Q(); for (const t of talk.tracks) { if (!/(Left|Right)(Shoulder|Arm|ForeArm|Hand)\.quaternion$/.test(t.name)) continue; const i = idle.tracks.find(x => x.name === t.name); if (!i) continue; c.fromArray(i.values, 0); for (let k = 0; k < t.values.length; k += 4) a.fromArray(t.values, k).slerp(c, 0.72).toArray(t.values, k); } };
  if (!pause) { G.raw = G.animations; G.animations = G.animations.map(one); tame(G.animations); return; }
  return (async () => { const A = G.animations, L2 = []; for (const c of A) { await pause(); L2.push(one(c)); } tame(L2); G.raw = A; G.animations = L2; })();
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
