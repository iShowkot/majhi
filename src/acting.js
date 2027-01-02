// Dec 31 (Shawon: "The way Jolodoshu and his members move hand and body looks weird and unnatural"): the pirates' hands came from life.js by chance, so Monir held out a friendly
// open palm or waved while he shouted "Stop!". Here a line is acted: a short list of moves, each on the word it belongs to, and stillness in between.
// Nothing runs on a sine: arms, wrists, fingers and back each follow their target like a weight on a spring, the back first, then the arm, then the wrist and the fingers.
// act.play(f, score): score = [{ t: seconds, R, L: a pose of HANDS or 0 (hangs down), lean, twist, roll, chin, turn (radians), w: quickness }]. Only what a key names changes.
import { createHands } from './hilsa.js?v=358';
// p: the wrist, seen from the shoulder in arm lengths; f: where the fingers point; n: where the palm looks; e: where the elbow hangs; c: how far [index, other fingers, thumb] are closed.
// x is written for that arm's own side (+ = outward), y up, z ahead
export const HANDS = {
  halt: { p: [0.34, 0.06, 0.62], f: [0.06, 1, 0.12], n: [-0.08, -0.1, 1], e: [0.7, -1, -0.1], c: [-0.6, -0.6, 0] }, // the flat hand held up: stand still
  point: { p: [0.16, -0.06, 0.74], f: [-0.12, 0.5, 0.85], n: [-0.7, -0.3, 0.45], e: [0.6, -1, 0], c: [-0.7, 1.15, 0.5] },
  jab: { p: [0.1, -0.05, 0.88], f: [-0.12, 0.2, 1], n: [-0.75, -0.6, 0.2], e: [0.6, -1, 0], c: [-0.7, 1.15, 0.5] },
  want: { p: [0.2, -0.2, 0.66], f: [-0.15, 0.32, 1], n: [-0.1, 1, -0.15], e: [0.3, -1, -0.1], c: [-0.4, -0.3, 0] }, // palm up: hand it over
  come: { p: [0.18, -0.14, 0.58], f: [-0.12, 0.3, 1], n: [-0.1, 1, -0.3], e: [0.3, -1, -0.1], c: [1.0, 1.0, 0.2] }, // the fingers close: here with it
  chest: { p: [-0.27, -0.27, 0.39], f: [-0.9, 0.35, -0.25], n: [-0.3, -0.1, -1], e: [0.9, -0.7, 0.1], c: [0.05, 0.1, 0] }, // his own name
  there: { p: [0.42, -0.12, 0.76], f: [0.42, -0.14, 0.9], n: [-0.5, -0.85, 0.1], e: [0.5, -1, 0], c: [-0.7, 0.95, 0.4] }, // that over there, all of it
  flickA: { p: [-0.02, -0.2, 0.5], f: [-0.75, 0.05, 0.5], n: [-0.3, -0.35, -0.9], e: [0.8, -0.8, 0], c: [0.1, 0.1, 0] },
  flickB: { p: [0.26, -0.1, 0.66], f: [0.5, 0.3, 0.8], n: [0.2, -0.9, -0.1], e: [0.8, -0.8, 0], c: [-0.6, -0.6, 0] }, // off with you
  windup: { p: [0.62, 0.2, 0.12], f: [0.35, 0.95, -0.1], n: [-0.5, 0.1, 0.9], e: [0.9, -0.4, -0.6], c: [-0.3, -0.2, 0] },
  strike: { p: [-0.32, 0.02, 0.86], f: [-0.75, 0.12, 0.65], n: [-0.65, -0.1, -0.7], e: [0.9, -0.3, 0], c: [-0.3, -0.2, 0] },
  hip: { p: [0.3, -0.72, 0.1], f: [-0.75, -0.55, 0.35], n: [-0.7, 0.5, -0.4], e: [1, -0.1, -0.5], c: [0, 0.1, 0] }
};
export function createActing(THREE) {
  const V3 = THREE.Vector3, Q4 = THREE.Quaternion, HN = createHands(THREE), q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), a = new V3(), b = new V3(), on = new Set();
  const spin = (o, ax, an) => { if (!o || Math.abs(an) < 1e-4) return; o.getWorldQuaternion(q1); o.parent.getWorldQuaternion(q2); o.quaternion.copy(q2.invert().multiply(q3.setFromAxisAngle(ax, an)).multiply(q1)); o.updateWorldMatrix(false, true); };
  const BODY = ['lean', 'twist', 'roll', 'chin', 'turn'], FING = ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'], KEYS = ['p', 'f', 'n', 'e', 'c'];
  // one number that follows its target: x, v, to. z below 1 lets it swing a hair past the target and come back
  const step = (s, w, z, dt) => { s.v += (w * w * (s.to - s.x) - 2 * z * w * s.v) * dt; s.x += s.v * dt; }, S = (x = 0) => ({ x, v: 0, to: x });
  function actor(f) { const R = f.userData.real; if (!R || !R.bn || !R.bn.RightHand) return null; if (R.actor) return R.actor;
    const B = R.bn, A = { R, t: 0, i: 0, score: [], w: 9, body: Object.fromEntries(BODY.map(k => [k, S()])), arm: { Right: null, Left: null }, len: {} }, left = new Map(), touch = Object.keys(B).filter(k => /^(Spine\d?|Neck|Head)$|^(Left|Right)(Arm|ForeArm|Hand)/.test(k)).map(k => B[k]);
    for (const s of ['Right', 'Left']) A.arm[s] = { k: S(), w: 9, on: false, ...Object.fromEntries(KEYS.map(k => [k, [S(), S(), S()]])) };
    const aimAt = (s, name, w) => { const M = A.arm[s], P = name && HANDS[name]; M.w = w; M.on = !!P; M.k.to = P ? 1 : 0; if (!P) return; const fresh = M.k.x < 0.04; for (const k of KEYS) M[k].forEach((q, i) => { q.to = P[k][i]; if (fresh) { q.x = q.to; q.v = 0; } }); }; // from hanging arms he goes straight to the pose, not through the last one
    A.key = K => { A.w = K.w || 8; for (const k of BODY) if (k in K) A.body[k].to = K[k]; if ('R' in K) aimAt('Right', K.R, K.w || 9); if ('L' in K) aimAt('Left', K.L, K.w || 9); };
    A.snap = () => { while (A.i < A.score.length && A.score[A.i].t <= A.t) A.key(A.score[A.i++]); for (const k of BODY) { A.body[k].x = A.body[k].to; A.body[k].v = 0; } for (const M of Object.values(A.arm)) for (const q of [M.k, ...KEYS.flatMap(k => M[k])]) { q.x = q.to; q.v = 0; } };
    const run = dt => { A.t += dt; while (A.i < A.score.length && A.score[A.i].t <= A.t) A.key(A.score[A.i++]); const n = Math.max(1, Math.ceil(dt / 0.008)), h = Math.min(dt, 0.1) / n;
      for (let i = 0; i < n; i++) { for (const k of BODY) step(A.body[k], A.w * (k === 'chin' || k === 'turn' ? 1 : 0.85), 0.95, h); for (const M of Object.values(A.arm)) { step(M.k, M.w, 1, h); for (const k of KEYS) for (const q of M[k]) step(q, M.w * (k === 'p' || k === 'e' ? 1 : 0.85), 0.82, h); } } };
    A.tail = dt => { // the mixer writes a bone only when its clip moves it: one that still stands as it was left here gets its own pose back first
      for (const o of touch) { const l = left.get(o); if (l && o.quaternion.equals(l[1])) o.quaternion.copy(l[0]); left.set(o, [o.quaternion.clone(), null]); }
      if (dt > 0) run(dt); const g = R.g, F = f.getWorldQuaternion(new Q4()).multiply(q3.setFromAxisAngle(a.set(0, 1, 0), g.rotation.y)), X = new V3(1, 0, 0).applyQuaternion(F), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1).applyQuaternion(F), D = A.body; g.updateWorldMatrix(true, true);
      const sp = (n, k) => { spin(B[n], X, D.lean.x * k); spin(B[n], Y, D.twist.x * k); spin(B[n], Z, D.roll.x * k); }; sp('Spine', 0.4); sp('Spine1', 0.35); sp('Spine2', 0.25);
      for (const [n, k] of [['Neck', 0.4], ['Head', 0.6]]) { spin(B[n], X, (D.chin.x - D.lean.x * 0.85) * k); spin(B[n], Y, (D.turn.x - D.twist.x * 0.9) * k); } // the eyes stay on the majhi while the back moves
      const V = (v, x) => new V3().addScaledVector(X, v[0].x * x).addScaledVector(Y, v[1].x).addScaledVector(Z, v[2].x);
      for (const [s, x] of [['Right', -1], ['Left', 1]]) { const M = A.arm[s], k = Math.max(0, Math.min(1, M.k.x)); if (k < 0.002) continue; const U = B[s + 'Arm'], L = A.len[s] || (A.len[s] = a.setFromMatrixPosition(U.matrixWorld).distanceTo(b.setFromMatrixPosition(B[s + 'ForeArm'].matrixWorld)) + b.distanceTo(new V3().setFromMatrixPosition(B[s + 'Hand'].matrixWorld)));
        const fd = V(M.f, x).normalize(), pd = V(M.n, x); pd.addScaledVector(fd, -pd.dot(fd)).normalize(); HN.reach(B, s, V(M.p, x).multiplyScalar(L).add(new V3().setFromMatrixPosition(U.matrixWorld)), V(M.e, x), fd, pd, k);
        // the fingers: 0 as they hang by themselves, below 0 straight, above 0 closed toward the palm
        const H = B[s + 'Hand'], hq = H.getWorldQuaternion(new Q4()), m = B[s + 'HandMiddle1'], th = B[s + 'HandThumb1']; if (!m || !th) continue; const fw = m.position.clone().normalize().applyQuaternion(hq), tw = th.position.clone().normalize().applyQuaternion(hq), pl = (s === 'Right' ? new V3().crossVectors(tw, fw) : new V3().crossVectors(fw, tw)).normalize(), ax = new V3().crossVectors(fw, pl).normalize();
        FING.forEach((n, i) => { const c = M.c[i === 0 ? 0 : i === 4 ? 2 : 1].x * k; for (const j of [1, 2, 3]) { const o = B[s + 'Hand' + n + j]; if (!o || !o.children[0]) continue; if (c < 0) { a.copy(o.children[0].position).normalize().applyQuaternion(o.quaternion); b.copy(o.position).normalize(); if (j > 1) o.quaternion.premultiply(q1.identity().slerp(q2.setFromUnitVectors(a, b), Math.min(1, -c))); o.updateWorldMatrix(false, true); } else if (i === 4) { if (j > 1) spin(o, pl, (s === 'Right' ? 1 : -1) * c * 0.7); } else spin(o, ax, c * [0, 1.15, 1.35, 0.8][j]); } }); }
      for (const o of touch) left.get(o)[1] = o.quaternion.clone(); };
    A.off = () => { for (const o of touch) { const l = left.get(o); if (l && l[1] && o.quaternion.equals(l[1])) o.quaternion.copy(l[0]); } left.clear(); if (R.tail === A.tail) R.tail = null; on.delete(A); R.actor = null; };
    return R.actor = A; }
  return {
    // cut: true = he is found already in the first pose when the picture opens
    play(f, score, cut) { const A = actor(f); if (!A) return; A.score = score; A.t = 0; A.i = 0; A.R.tail = A.tail; on.add(A); if (cut) A.snap(); },
    // his bones go to someone else for a while (hari.js), or the scene is over
    drop(f) { const R = f.userData.real; if (R && R.actor) R.actor.off(); }, clear() { for (const A of [...on]) A.off(); }
  };
}
