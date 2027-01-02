// The gestures of everybody (life.js decides who makes which, and when). Jan 2 2027: each one is a place the hand goes to, on that person's own body, with the fingers and the palm as
// a person would hold them; before, a gesture was two directions and the hand was left hanging wherever they ended.
// An arm = [wrist, elbow hangs toward, fingers along, palm looks along, shape of the fingers]. x is written for that arm's own side (+ = outward).
export function createGestures(THREE, arms) {
  const V3 = THREE.Vector3, s = Math.sin, v = (x, y, z) => new V3(x, y, z);
  const beat = t => { const a = s(t * 2.3) + 0.6 * s(t * 3.7 + 1.1); return a > 0 ? a / 1.6 : a / 4; }; // a hand keeps time with the words: unequal small strokes with a rest between them
  const soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  // what a gesture can ask for: P from the shoulder, in arm lengths; D a direction; places on the body
  const ctx = (R, sd) => { const C = R.armC, o = C[sd], x = o.x, L = o.l1 + o.l2, S = arms.place(R, o.U, v()), T = C.tall, hp = arms.place(R, R.bn.Hips, v()), mid = v(0, 0, 0), B = { x, L, T, S, sc: 1 / (R.g.scale.x || 1), D: (a, b, c) => v(a * x, b, c), P: (a, b, c) => v(S.x + a * x * L, S.y + b * L, S.z + c * L) };
    B.face = (k, a, b, c) => { const p = v(0, 0, 0); arms.inHead(R, k === 'chin' ? C.face.chin : C.face.brow, mid); if (k === 'temple') { arms.place(R, R.bn.Head, p); p.set(p.x + x * C.face.temple, mid.y, p.z + T * 0.07); } else p.copy(mid); return p.add(v(a * x * T, b * T, c * T)); };
    // on the front of the body at height h (0 hips, 1 the head's joint), a = how far to this arm's own side, in shoulder widths, c = off the cloth
    const chest = R.bn.Spine2 ? arms.place(R, R.bn.Spine2, v()) : hp; const off = (h) => (chest.z - C0.z) * Math.min(1, h * 1.4), C0 = R.armC.sp0 || (R.armC.sp0 = chest.clone()), ox = h => (chest.x - C0.x) * Math.min(1, h * 1.4);
    B.front = (h, a, c) => v(ox(h) + a * x * C.sh, hp.y + T * h, C.front(h) * (1 - 0.35 * Math.min(1, Math.abs(a))) + off(h) + c * T); B.back = (h, a, c) => v(ox(h) + a * x * C.sh, hp.y + T * h, C.back(h) + off(h) - c * T); B.waist = (h, a, c) => v(hp.x + x * (Math.min(C.wide(h), T * 0.36) + a * T), hp.y + T * h, hp.z + c * T);
    return B; };
  const OPEN = (B, t, q = 0) => [B.P(0.16, -0.5 + 0.05 * beat(t + q), 0.5), B.D(0.35, -1, -0.45), B.D(0.12, 0.12 + 0.12 * beat(t + q), 1), B.D(-0.62, 0.75, -0.1), 'open'];
  const HIP = B => [B.waist(0.16, 0.05, -0.08), B.D(1, -0.25, -0.35), B.D(-0.5, -0.5, 0.72), B.D(-0.72, 0.05, -0.55), 'cup'];
  const UPWAVE = (B, t, q, a) => [B.P(0.3 + a * s(t * 6 + q), 0.62, 0.3), B.D(1, -0.4, 0.1), B.D(0.1 + a * 2.4 * s(t * 6 + q - 0.5), 1, 0.05), B.D(0, 0, 1), 'open'];
  const ACTS = {
    hips: { R: HIP, L: HIP, hold: [4, 8] },
    hip: { R: HIP, hold: [3, 7] },
    fold: { R: B => [B.front(0.42, -0.42, 0.06), B.D(0.9, -0.9, -0.1), B.D(-1, 0.02, -0.18), B.D(0, 0.1, -1), 'flat'], L: B => [B.front(0.47, -0.3, 0.15), B.D(0.9, -0.9, 0), B.D(-0.95, 0.2, -0.35), B.D(-0.1, -0.25, -1), 'cup'], hold: [4, 8] },
    behind: { R: B => [B.back(0.02, 0.1, 0.1), B.D(0.9, -0.3, -0.6), B.D(-1, -0.25, 0.1), B.D(0, 0.1, -1), 'cup'], L: B => [B.back(0.0, -0.05, 0.16), B.D(0.9, -0.3, -0.6), B.D(-0.8, -0.6, 0), B.D(0, 0.15, -1), 'loose'], hold: [4, 8] },
    chin: { R: (B, t) => [B.face('chin', 0.06, -0.185, 0.1), B.D(0.35, -1, 0.1), B.D(-0.28, 0.86 + 0.03 * s(t * 1.7), -0.36), B.D(-0.4, -0.3, -0.85), 'hook'], L: B => [B.front(0.36, -0.28, 0.07), B.D(0.9, -0.9, 0), B.D(-1, 0.1, 0.05), B.D(0, 0.25, -1), 'cup'], hold: [3, 6], solo: 1 /* seated, the other hand stays on the knee */ },
    neck: { R: (B, t) => [B.face('temple', 0.16, -0.24, -0.16), B.D(1, 0.1, 0.25), B.D(-0.72, 0.3 + 0.1 * s(t * 4), -0.62), B.D(-0.55, 0, 0.8), 'cup'], hold: [1.6, 2.6] }, // the back of the neck
    brow: { R: B => [B.face('brow', 0.24, -0.02, 0.1), B.D(0.8, -1, 0.3), B.D(-0.95, 0.2, 0.05), B.D(0.05, -0.95, -0.25), 'flat'], hold: [2.5, 4.5] }, // shades the eyes and looks out over the water
    chest: { R: B => [B.front(0.52, 0.3, 0.1), B.D(0.8, -1, 0), B.D(-0.9, 0.42, -0.2), B.D(-0.15, -0.1, -1), 'flat'], hold: [1.4, 2.4] },
    open: { R: (B, t) => OPEN(B, t), hold: [1.6, 3] },
    both: { R: (B, t) => OPEN(B, t), L: (B, t) => { const A = OPEN(B, t, 0.25); A[0].y -= B.L * 0.05; A[0].z -= B.L * 0.05; return A; }, hold: [1.6, 3] },
    beat: { R: (B, t) => [B.P(0.02, -0.36 + 0.09 * beat(t * 1.5), 0.55), B.D(0.45, -1, -0.2), B.D(-0.15, 0.5 + 0.25 * beat(t * 1.5 - 0.15), 0.85), B.D(-0.95, 0.1, 0.1), 'cup'], hold: [1.4, 2.4] },
    shrug: { R: B => [B.P(0.42, -0.55, 0.38), B.D(0.5, -1, -0.5), B.D(0.55, 0.05, 0.8), B.D(0.05, 1, -0.05), 'open'], L: B => [B.P(0.42, -0.55, 0.38), B.D(0.5, -1, -0.5), B.D(0.55, 0.05, 0.8), B.D(0.05, 1, -0.05), 'open'], hold: [0.9, 1.4] },
    count: { R: (B, t) => [B.P(-0.02, -0.38 + 0.04 * beat(t), 0.52), B.D(0.5, -1, -0.2), B.D(-0.45, 0.55, 0.75), B.D(-0.6, 0.45, -0.6), 'hook'], hold: [1.6, 2.6] }, // a loose half-closed hand before him, as one weighs his words
    wave: { R: (B, t) => [B.P(0.36 + 0.05 * s(t * 6), 0.1, 0.42), B.D(0.9, -1, -0.1), B.D(0.05 + 0.32 * s(t * 6 - 0.5), 1, 0.08), B.D(-0.05, 0, 1), 'open'], hold: [1.8, 2.6] },
    beckon: { R: (B, t) => { const k = 0.5 + 0.5 * s(t * 5); return [B.P(0.1, 0.0, 0.72), B.D(0.6, -1, 0), B.D(-0.05, 0.3 - 0.75 * k, 1), B.D(-0.1, -1, 0.1 - 0.6 * k), k > 0.5 ? 'cup' : 'open']; }, hold: [2, 2.8] }, // palm down, the fingers call: come
    salaam: { R: B => [B.face('brow', 0.28, -0.2, 0.12), B.D(0.7, -1, 0.1), B.D(-0.5, 0.84, -0.12), B.D(-0.62, -0.2, -0.55), 'flat'], hold: [1.0, 1.4], nod: 1 },
    salute: { R: B => [B.face('temple', 0.2, -0.12, 0.08), B.D(1, -0.25, 0.15), B.D(-0.72, 0.68, -0.05), B.D(0.1, -0.55, 0.8), 'flat'], hold: [1.6, 2.2] },
pray: { R: B => [B.front(0.56, 0.0, 0.34).add(B.D(B.T * 0.045, 0, 0)), B.D(0.55, -1, 0), B.D(-0.02, 0.9, 0.42), B.D(-1, 0, 0), 'flat'], L: B => [B.front(0.56, 0.0, 0.34).add(B.D(B.T * 0.045, 0, 0)), B.D(0.55, -1, 0), B.D(-0.02, 0.9, 0.42), B.D(-1, 0, 0), 'flat'], hold: [4, 8] },
    plead: { R: (B, t) => [B.P(0.02, -0.36 + 0.03 * beat(t), 0.6), B.D(0.4, -1, -0.2), B.D(-0.15, 0.32, 1), B.D(-0.3, 0.9, -0.3), 'open'], L: (B, t) => [B.P(0.02, -0.38 + 0.03 * beat(t), 0.58), B.D(0.4, -1, -0.2), B.D(-0.15, 0.32, 1), B.D(-0.3, 0.9, -0.3), 'open'], hold: [2, 3.4] },
    calm: { R: (B, t) => [B.P(0.14, -0.3 + 0.07 * beat(t), 0.62), B.D(0.6, -1, -0.1), B.D(0.02, 0.28, 1), B.D(-0.1, -0.95, 0.3), 'open'], L: (B, t) => [B.P(0.14, -0.32 + 0.07 * beat(t), 0.6), B.D(0.6, -1, -0.1), B.D(0.02, 0.28, 1), B.D(-0.1, -0.95, 0.3), 'open'], hold: [2, 3.4] },
    help: { R: (B, t) => UPWAVE(B, t, 0, 0.16), L: (B, t) => UPWAVE(B, t, 0.5, -0.16), hold: [3, 5] },
    fist: { R: (B, t) => [B.P(0.3, 0.16 + 0.05 * s(t * 8), 0.46 + 0.07 * s(t * 8)), B.D(0.8, -1, 0), B.D(-0.05, 1, 0.2 + 0.25 * s(t * 8)), B.D(-0.6, -0.1, 0.75), 'fist'], hold: [1.6, 2.8] },
    shock: { R: B => [B.P(0.1, -0.14, 0.45), B.D(0.7, -1, -0.1), B.D(-0.12, 1, 0.1), B.D(-0.25, 0, 1), 'open'], L: B => [B.P(0.1, -0.18, 0.43), B.D(0.7, -1, -0.1), B.D(-0.12, 1, 0.1), B.D(-0.25, 0, 1), 'open'], hold: [1.4, 2.4] },
    tend: { R: (B, t) => [B.P(-0.05, -0.5 + 0.03 * s(t * 1.8), 0.66), B.D(0.5, -1, -0.1), B.D(-0.1, -0.25, 1), B.D(-0.15, -1, -0.2), 'loose'], hold: [3, 6] },
    hug: { R: B => [B.front(0.36, -0.42, 0.06), B.D(0.8, -1, 0.1), B.D(-1, 0.05, -0.25), B.D(0, 0.1, -1), 'cup'], L: B => [B.front(0.42, -0.4, 0.14), B.D(0.8, -1, 0.1), B.D(-1, 0.1, -0.3), B.D(0, 0, -1), 'cup'], hold: [4, 8] },
    give: { R: (B, t, a) => { const k = soft(a / 1.1); return [B.P(-0.05, -0.55 + 0.15 * k, 0.45 + 0.35 * k), B.D(0.4, -1, -0.2), B.D(-0.1, 0.1, 1), B.D(-0.35, 0.92, 0), 'cup']; }, L: (B, t, a) => { const k = soft(a / 1.1); return [B.P(-0.05, -0.55 + 0.15 * k, 0.45 + 0.35 * k), B.D(0.4, -1, -0.2), B.D(-0.1, 0.1, 1), B.D(-0.35, 0.92, 0), 'cup']; }, hold: [1.3, 1.5] }, // hands a pot over
    point: { point: 1, hold: [1.6, 2.8], R: (B, t, a, d) => { const p = v(d[0], d[1], d[2]).normalize(); return [B.S.clone().addScaledVector(p, B.L * 0.9).add(v(0, -B.L * 0.06, 0)), B.D(0.5, -1, -0.1), p, B.D(-0.75, -0.65, 0), 'point']; } },
    // small things people do while they wait
    wipe: { R: (B, t) => [B.face('brow', 0.12 + 0.05 * s(t * 3), 0.0, 0.12), B.D(0.9, -0.7, 0.3), B.D(-0.92, 0.25, 0.1), B.D(-0.1, 0.1, 1), 'loose'], hold: [1.6, 2.6] }, // sweat off the brow, with the back of the hand
    scratch: { R: (B, t) => [B.face('temple', 0.19, 0.02, -0.06), B.D(1, -0.2, 0.2), B.D(-0.75, 0.55 + 0.12 * s(t * 9), -0.35), B.D(-0.8, -0.4, 0), 'hook'], hold: [1.4, 2.4] }, // the head
    stretch: { R: HIP, L: HIP, hold: [2.2, 3], lean: -0.14 }, // hands to the waist, the back bent once
    rub: { R: (B, t) => [B.front(0.24, 0.4 + 0.05 * s(t * 2.4), 0.2), B.D(0.8, -1, -0.2), B.D(-0.85, -0.2, 0.35), B.D(-0.25, -0.35, -0.9), 'cup'], L: (B, t) => [B.front(0.22, 0.36 - 0.05 * s(t * 2.4), 0.12), B.D(0.8, -1, -0.2), B.D(-0.85, -0.25, 0.3), B.D(-0.1, 0.1, -1), 'loose'], hold: [2, 3.6] }, // one hand in the other, before the belly
    dust: { R: (B, t) => [B.P(0.02, -0.9, 0.3 + 0.07 * s(t * 5)), B.D(0.7, -0.4, -0.5), B.D(-0.05, -1, 0.2), B.D(-0.1, -0.2, -1), 'flat'], hold: [1.4, 2], lean: 0.24 }, // mud off the lungi
    peer: { R: B => [B.P(0.0, -0.93, 0.27), B.D(0.9, -0.3, -0.4), B.D(-0.1, -0.85, 0.5), B.D(-0.1, -0.5, -0.85), 'cup'], L: B => [B.P(0.0, -0.93, 0.27), B.D(0.9, -0.3, -0.4), B.D(-0.1, -0.85, 0.5), B.D(-0.1, -0.5, -0.85), 'cup'], hold: [2.4, 4], lean: 0.36 }, // bends to look at something, hands on the thighs
    shoulder: { R: (B, t) => [B.front(0.74, -0.42, 0.16 + 0.01 * s(t * 3)), B.D(0.5, -0.9, 0.6), B.D(-0.55, 0.62, -0.5), B.D(-0.1, -0.5, -0.85), 'hook'], hold: [1.4, 2.4] }, // sets the gamcha right
    // Mission 27, written as two directions (upper arm, forearm); arm() below turns them into places. Jan 1 2027: a baby on the arm, her hand over his mouth, the radio on the lap, the glass at the eyes, the bottle, and the band
    cradle: { side: 1, palm: [-0.2, 0.9, 0.2], R: t => [[0.2, -0.95, 0.24], [-0.6, 0.0 + 0.03 * s(t * 1.7), 0.7]], L: t => [[0.26, -0.94, 0.2], [-0.45, 0.06 + 0.03 * s(t * 1.7), 0.86]], hold: [6, 9] },
    hush: { side: 1, palm: [-0.07, -0.59, -1], R: t => [[-0.17, 0.08, 1.14], [-1.09, 0.1 + 0.012 * s(t * 6), 1.03]], L: t => [[0.26, -0.94, 0.2], [-0.45, 0.06, 0.86]], hold: [6, 9] }, // her palm over the baby's mouth
    holdbox: { palm: [-0.9, 0.3, 0], R: () => [[0.22, -0.95, 0.24], [-0.24, 0.1, 0.96]], L: () => [[0.22, -0.95, 0.24], [-0.24, 0.1, 0.96]], hold: [6, 9] },
    binoc: { palm: [-0.9, 0.2, -0.3], R: () => [[0.62, -0.1, 0.78], [-0.62, 0.72, -0.1]], L: () => [[0.62, -0.1, 0.78], [-0.62, 0.72, -0.1]], hold: [6, 9] },
    bottle: { palm: [-1, 0.05, 0.1], R: t => [[0.34, -0.76, 0.5], [-0.24, 0.4 + 0.03 * s(t * 1.1), 0.86]], hold: [7, 12] }, // a bottle held up before the belly
    drink: { palm: [-0.09, -0.71, 0.51], R: (t, a) => { const k = Math.min(1, a / 0.7), m = (p, q) => p + (q - p) * k; return [[m(0.34, 0.29), m(-0.76, -0.23), m(0.5, 0.79)], [m(-0.24, -0.32), m(0.4, 0.62), m(0.86, -0.04)]]; }, hold: [2.4, 2.8], lean: -0.1 }, // the mouth of the bottle at his lips
    dhol: { palm: [-0.8, -0.5, 0], R: t => [[0.42, -0.84, 0.34], [-0.05 - 0.24 * Math.abs(s(t * 5.96)), -0.18, 0.95]], L: t => [[0.42, -0.84, 0.34], [-0.05 - 0.24 * Math.abs(s(t * 5.96 + 1.2)), -0.18, 0.95]], hold: [6, 9] },
    harmo: { palm: [0, -1, 0.1], R: t => [[0.2, -0.9, 0.4], [-0.1 + 0.16 * s(t * 2.3), -0.26 + 0.04 * s(t * 12), 0.95]], L: t => [[0.3, -0.9, 0.3], [-0.1, -0.3, 0.9 + 0.2 * s(t * 3.1)]], hold: [6, 9] },
    mandira: { palm: [-1, 0, 0], R: t => [[0.26, -0.84, 0.48], [-0.34 - 0.2 * Math.abs(s(t * 5.96)), 0.32, 0.86]], L: t => [[0.26, -0.84, 0.48], [-0.34 - 0.2 * Math.abs(s(t * 5.96)), 0.32, 0.86]], hold: [6, 9] },
    cower: { palm: [-0.5, -0.2, -0.9], R: t => [[0.5, 0.3 + 0.015 * s(t * 21), 0.8], [-0.62, 0.66 + 0.02 * s(t * 23), -0.42]], L: t => [[0.5, 0.3 + 0.015 * s(t * 19), 0.8], [-0.62, 0.66 + 0.02 * s(t * 22), -0.42]], hold: [20, 30] }, // shots overhead: both hands over the head, trembling (Mission 27)
    mg: { shut: true, palm: [-0.55, 0.1, 0.1], R: () => [[0.34, -0.9, -0.12], [-0.34, 0.42, 0.85]], L: () => [[-0.18, -0.55, 0.82], [-0.5, 0.22, 0.84]], hold: [20, 30], lean: 0.1 },
    aim: { palm: [-0.8, 0.3, 0], R: () => [[0.5, -0.72, 0.3], [-0.5, 0.5, 0.75]], L: () => [[0.1, -0.35, 0.92], [-0.3, 0.3, 0.92]], hold: [20, 30], lean: 0.12 }
  };
  // one arm of a gesture, w = how far it is there. The hand follows a little after the arm. dir: for pointing
  function arm(R, sd, A, t, at, w, dir, left) { if (!R.armC || left && R.sitQ && A.solo) return; const B = ctx(R, sd), P = (left && A.L || A.R)(B, t, at, dir || [0.3, 0.05, 1]); if (!P) return;
    if (Array.isArray(P[0])) { const o = R.armC[sd], u = B.D(...P[0]).normalize(), f = B.D(...P[1]).normalize(), W = B.S.clone().addScaledVector(u, o.l1).addScaledVector(f, o.l2), e = w * w * (3 - 2 * w); arms.reach(R, sd, W, u, f, A.palm ? B.D(...A.palm) : v(-o.x, 0, 0), e, A.shut ? 'fist' : 'cup', soft(w * 1.3 - 0.3)); return; }
    if (R.sitQ && P[0].y < B.S.y) { const k = arms.place(R, R.bn[sd + 'Leg'], v()); if (P[0].z > k.z - B.T * 0.25) P[0].y = Math.max(P[0].y, k.y + B.T * 0.14); } // over the knees, not through them
    const e = w * w * (3 - 2 * w), h = soft(w * 1.3 - 0.3); arms.reach(R, sd, P[0], P[1], P[2], P[3], e, P[4], h); }
  return { ACTS, arm, ctx };
}
