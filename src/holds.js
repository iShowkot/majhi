// What people hold (Jan 2 2027, Shawon: "every character, how they hold things ... how they hold the guns, how they shoot"). Before, a gun or a stick was hung on the right hand while both
// arms were turned to fixed directions, so the left hand closed on air and the gun went through the chest. Here it is the other way round, as in life: the thing has its place on the body
// (the butt in the shoulder, a staff on the ground, a load before the belly), and each hand goes to its own place on the thing and closes round it.
// hands(f, spec): f = the figure, spec = { o: the object, at home in f (or anywhere), pose: a name below or a function (B, t, spec) => { at, to, f, u }, grips: { Right, Left } }, null = lets go.
//   at: a point of the object, to: where it is on the body, f, u: where the object's +z and +y look. grip: { p point, a thumb looks along it } or { p, f fingers, n palm }, c shape, e elbow, r thickness
export function createHolds(THREE, arms, ctx) {
  const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, UP = new V3(0, 1, 0), v = (x = 0, y = 0, z = 0) => new V3(x, y, z), flat = (a, n) => a.addScaledVector(n, -a.dot(n)), vec = a => Array.isArray(a) ? v(...a) : a.clone();
  const m = new M4(), m1 = new M4(), q = new Q4(), q1 = new Q4(), q2 = new Q4(), X = v(), Y = v(), Z = v(), s = Math.sin;
  const turn = (R, b, ax, a) => { if (!b || Math.abs(a) < 1e-4) return; arms.state(R).saved.push(b, b.quaternion.clone()); q1.identity(); for (let p = b.parent; p && p !== R.g; p = p.parent) q1.premultiply(p.quaternion); q2.setFromAxisAngle(ax, a); b.quaternion.premultiply(q1.clone().invert().multiply(q2).multiply(q1)); };
  const RIGHT = v(1, 0, 0), FWD = v(0, 0, 1);

  // ---------- where the things are. Right-handed people; the body faces +z, its left is +x
  const POSE = {
    // the butt in the hollow of the shoulder, the left side turned ahead, the cheek down to the sights
    aim: { body(R, k, o) { const b = R.bn; turn(R, b.Spine1, UP, -0.24 * k); turn(R, b.Spine2, UP, -0.26 * k); turn(R, b.Spine1, RIGHT, 0.07 * k); turn(R, b.Neck, UP, 0.2 * k); turn(R, b.Head, UP, 0.26 * k); turn(R, b.Head, RIGHT, 0.14 * k); turn(R, b.Neck, FWD, 0.1 * k); turn(R, b.Head, FWD, 0.18 * k); },
      at: (B, t, o) => { const d = vec(o.dir || [0, 0, 1]).normalize(); return { at: o.butt, to: v(B.S.x + B.T * 0.1, B.S.y + B.T * 0.05 + s(t * 1.3) * B.T * 0.004, B.S.z + B.T * 0.13).addScaledVector(d, -B.T * 0.07 * (o.kick || 0)), f: d.add(v(s(t * 0.9) * 0.008, 0.06 * (o.kick || 0) + s(t * 1.3) * 0.006, 0)), u: UP }; } },
    // waits with the gun: butt by the ribs, the muzzle down to the left
    ready: { body(R, k) { turn(R, R.bn.Spine2, UP, -0.12 * k); turn(R, R.bn.Head, UP, 0.1 * k); }, at: (B, t, o) => ({ at: o.butt, to: v(B.S.x + B.T * 0.03, B.S.y - B.T * 0.3, B.S.z + B.T * 0.14), f: v(0.62, -0.38, 0.72), u: v(0.1, 1, 0.2) }) },
    // walks with the gun across the chest, the muzzle up to the left
    port: { at: (B, t, o) => { const g = B.front(0.2, 0.55, 0.16); return { at: o.grips.Right.p, to: g, f: v(0.72, 0.6, 0.2), u: v(-0.55, 0.75, 0.25) }; } },
    // a stick shaken over the head by one hand; sh 0..1 the stroke
    shake: { at: (B, t, o) => { const k = o.sh || 0; return { at: [0, 0, 0], to: B.P(0.22, 0.34 + 0.16 * k, 0.3 + 0.14 * k), f: v(0, 0.7 - 1.6 * k, 0.8), u: v(0.3, 0.8, -0.7 + 1.6 * k) }; } },
    // a staff on the ground beside him, low: where its lower end is on the object
    staff: { at: (B, t, o) => { const to = B.P(0.3, o.high ?? -0.42, 0.5), y = to.y / B.sc; return { at: [0, (o.low || 0) + y, 0], to, f: v(0, 0, 1), u: v(0.0, 1, -0.03) }; } },
    // a torch or a lamp on a stick, upright in the right hand, ahead of the shoulder. grips.Right.p = where he holds it
    torch: { at: (B, t, o) => ({ at: o.grips.Right.p, to: B.P(0.24, -0.44 + 0.01 * s(t * 1.6), 0.56), f: v(0, 0, 1), u: v(-0.1, 1, 0.1 + 0.02 * s(t * 1.1)) }) },
    // a hand horn: wide end along -z, mouthpiece at its +z end. Before the mouth, and hanging ready
    horn: { at: (B, t, o) => ({ at: o.mouth || [0, 0, 0.07], to: B.face('chin', 0, 0.1, 0.05), f: v(0, 0.02, -1), u: UP }) },
    hornlow: { at: (B, t, o) => ({ at: o.grips.Right.p, to: B.P(0.26, -0.78, 0.3), f: v(0.2, 0.55, -1), u: UP }) },
    // a microphone before the mouth
    mic: { at: (B, t, o) => ({ at: o.grips.Right.p, to: B.face('chin', 0.12, -0.17, 0.2), f: v(0.45, 0.55, -0.75), u: v(0, 0.8, 0.55) }) },
    // a load in both arms before the belly; h height on the body, c how far off it
    // a long stick carried at the side while he walks, its middle in the hanging hand
    trail: { at: (B, t, o) => ({ at: [0, (o.low || 0) * 0.2, 0], to: B.P(0.16, -0.94, 0.14), f: v(0, 1, -0.2), u: v(0.04, 0.22, 1) }) },
    front: { at: (B, t, o) => ({ at: [0, 0, 0], to: B.front(o.h ?? 0.3, 0, o.c ?? 0.12).setX(0), f: FWD, u: UP }) }
  };
  const STD = { // the long gun of the guards (tiger13.js, pugs11.js): butt at z -0.33, trigger at 0, barrel to 0.78
    rifle: { butt: [0, -0.06, -0.33], grips: { Right: { p: [0, -0.03, -0.08], f: [0.12, 0.05, 0.98], n: [1, 0.15, 0], c: 'trigger', e: [-0.8, -1, -0.15], r: 0.02 }, Left: { p: [0, -0.03, 0.25], f: [-0.8, 0.3, 0.52], n: [0.25, 0.95, 0.1], c: 'cup', e: [0.25, -1, 0.1], r: 0.005 } } }
  };

  // ---------- one hand round a place G (model space) of a thing
  function grasp(R, sd, G, g, Q, k) { const o = R.armC[sd], x = o.x, B = ctx(R, sd), e = vec(g.e || [x * 0.5, -1, -0.15]), sc = B.sc; let fd, n;
    if (g.f) { fd = vec(g.f).applyQuaternion(Q).normalize(); n = flat(vec(g.n).applyQuaternion(Q), fd).normalize(); }
    else { // a round thing can be taken from any side: the one that leaves the wrist straight
      const a = vec(g.a || [0, 1, 0]).applyQuaternion(Q).normalize(), S = B.S, d = G.clone().sub(S), D = Math.min(d.length(), B.L * 0.98); d.normalize(); const co = Math.max(-1, Math.min(1, (o.l1 * o.l1 + D * D - o.l2 * o.l2) / (2 * o.l1 * D))), h = flat(e.clone(), d).normalize(), E = S.clone().addScaledVector(d, o.l1 * co).addScaledVector(h, o.l1 * Math.sqrt(1 - co * co)); fd = G.clone().sub(E).normalize(); const f0 = fd.clone(); flat(fd, a); if (fd.lengthSq() < 0.02) fd.set(0, 0, 1), flat(fd, a); fd.normalize();
      n = v().crossVectors(a, fd).multiplyScalar(-x); fd.addScaledVector(a, Math.max(-0.35, Math.min(0.35, f0.dot(a) * 0.6))).normalize(); flat(n, fd).normalize(); }
    const a1 = o.hand * 0.85, a2 = ((g.r ?? 0.015) + 0.018) * sc, T = G.clone().addScaledVector(fd, -a1).addScaledVector(n, -a2), T0 = T.clone(), L = arms.last; arms.reach(R, sd, T, e, fd, n, k, null, k);
    // where the wrist could not turn that far the palm misses the thing: the arm goes after it
    for (let i = 0; i < 2; i++) { T.copy(T0).add(fd.clone().sub(L.fd).multiplyScalar(a1)).add(n.clone().sub(L.n).multiplyScalar(a2)); arms.reach(R, sd, T, e, fd, n, k, i ? g.c || 'grip' : null, k, true); } }
  // called after every movement of the body (main.js)
  // hands on something that lies or moves by itself: the poles of a stretcher, a rope, a drum. spec = { on: the object, grips, k }, the points are the object's own
  // the arms at work with nothing in them: spec = { arm: (B, t, side) => [wrist, elbow, fingers, palm, shape], k } as the gestures are written (gestures.js)
  const work = (R, H, t) => { R.held = null; for (const sd of ['Right', 'Left']) { const a = H.arm(ctx(R, sd), t, sd); if (a) arms.reach(R, sd, a[0], a[1], a[2], a[3], H.k ?? 1, a[4] || null, H.k ?? 1); } };
  const touch = (R, H, t) => { if (H.tick) H.tick(t); R.held = null; R.g.updateWorldMatrix(true, false); H.on.updateWorldMatrix(true, false); m.copy(R.g.matrixWorld).invert().multiply(H.on.matrixWorld); m.decompose(X, q, Y); for (const sd of ['Right', 'Left']) { const g = H.grips[sd]; if (g) grasp(R, sd, vec(g.p).applyMatrix4(m), g, q.clone(), H.k ?? 1); } };
  const ease = k => k * k * (3 - 2 * k);
  function carry(R, dt = 0) { const H = R.hands; if (!H) { R.held = null; return; } if (!R.armC) return; const t = R.life && R.life.t || performance.now() / 1000; if (H.arm) return work(R, H, t); if (H.on) return touch(R, H, t); const k = H.k ?? 1, P = typeof H.pose === 'function' ? H.own && H.own.at === H.pose ? H.own : H.own = { at: H.pose, body: H.body } : POSE[H.pose], Gp = R.g.parent, sc = 1 / (R.g.scale.x || 1); if (!P) return;
    // from one way of holding to the next the thing travels, the hands stay on it
    let D = R.held; if (!D || D.o !== H.o) D = R.held = { o: H.o, P, w: 1, O: v(), q: new Q4(), O0: v(), q0: new Q4(), B: new Map() }; if (D.P !== P) { D.P = P; D.w = 0; D.O0.copy(D.O); D.q0.copy(D.q); } D.w = Math.min(1, D.w + dt * (H.speed || 2.6)); D.B.set(P, 1);
    for (const [Q, a] of D.B) { const now = Q === P ? Math.min(1, D.w) : 1 - D.w; if (now <= 0 && Q !== P) { D.B.delete(Q); continue; } if (Q.body) Q.body(R, k * ease(now), H); } const B = ctx(R, 'Right'); B.sc = sc; const A = P.at(B, t, H); if (!A) return;
    Z.copy(vec(A.f)).normalize(); Y.copy(vec(A.u)); flat(Y, Z).normalize(); X.crossVectors(Y, Z); m.makeBasis(X, Y, Z); q.setFromRotationMatrix(m); const at = vec(A.at).multiplyScalar(sc).applyQuaternion(q), O = A.to.clone().sub(at); if (D.w < 1) { const e = ease(D.w); O.lerpVectors(D.O0, O.clone(), e); q.copy(D.q0.clone().slerp(q, e)); } D.O.copy(O); D.q.copy(q);
    for (const sd of ['Right', 'Left']) { const g = H.grips && H.grips[sd]; if (!g) continue; const p = vec(g.p || A.at).multiplyScalar(sc).applyQuaternion(q).add(O); grasp(R, sd, p, g, q, k); }
    if (H.o) { m.compose(O, q, X.setScalar(sc)); R.g.updateMatrix(); m.premultiply(R.g.matrix); if (H.o.parent !== Gp && H.o.parent) { Gp.updateWorldMatrix(true, false); H.o.parent.updateWorldMatrix(true, false); m.premultiply(Gp.matrixWorld).premultiply(m1.copy(H.o.parent.matrixWorld).invert()); } m.decompose(H.o.position, H.o.quaternion, X); H.o.visible = true; } }
  const hands = (f, spec) => { const R = f && (f.userData.real || f.userData.armR); if (!R) return false; R.hands = spec || null; return !!R.armC; };
  // a dhol hung before the belly, its two skins to the sides: the palms fall on them in turn. half = half its length, rate = blows a second, long = the axis of the barrel in its own space, 'x' or 'y' (lying on its side)
  const drum = (o, { half = 0.3, rate = 3, long = 'x', ph = 0 } = {}) => { const w = long === 'y' ? (x, y, z) => [y, -x, z] : (x, y, z) => [x, y, z], G = { Right: {}, Left: {} }; return { on: o, grips: G, tick(t) { for (const [sd, x, d] of [['Right', -1, 0], ['Left', 1, 1.3]]) { const k = Math.pow(Math.abs(s(t * rate * 3.14 + ph + d)), 0.6) * (0.75 + 0.25 * s(t * 1.7 + d)); G[sd] = { p: w(x * (half + 0.01 + k * 0.1), 0.02 + k * 0.03, 0.03), f: w(x * (k * 0.3 - 0.12), -0.18, 0.95), n: w(-x, -0.1, 0.1), c: 'flat', e: [x * 0.9, -0.9, -0.4], r: 0 }; } } }; };
  // claps before the chest, twice a second and with the whole forearm
  const clap = (rate = 2) => ({ arm: (B, t) => { const w = Math.pow(0.5 - 0.5 * Math.cos(t * rate * 6.283), 0.8), y = s(t * rate * 3.14) * 0.01; return [B.front(0.44 + y, 0, 0.36).setX(B.x * B.T * (0.035 + 0.2 * w)), B.D(1, -0.9, -0.1), B.D(0.02 + 0.15 * w, 0.55, 0.84), B.D(-1, 0.05, 0.05 + 0.2 * w), 'flat']; } });
  // a bottle or a cup in the right hand before the belly, and now and then a mouthful. h = from its middle to its mouth
  const drink = (o, { h = 0.12, r = 0.035, ph = 0, every = 9 } = {}) => { const e = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }; return { o, grips: { Right: { p: [0, -h * 0.2, 0], a: [0, 1, 0], r } }, pose: (B, t) => { const c = (t + ph) % every, k = e(c / 0.9) * e((3.1 - c) / 0.9), u = v(0.05, 1, 0.08).lerp(v(0.28, -0.3, -0.9), k).normalize(), lo = B.P(0.02, -0.6, 0.5), to = lo.lerp(B.face('chin', 0, 0.075, 0.07), k); return { at: [0, h * k, 0], to, u, f: v(1, 0, 0).cross(u).lengthSq() > 0.05 ? v(1, 0, 0).cross(u) : v(0, 0, 1) }; } }; };
  // a cutting knife (da): its handle at the origin, the blade along +y. H.u = where the stroke stands, 0..1, or null = it hangs in his hand while he walks. The back goes with the blow
  const chop = o => { const up = u => { if (u == null || u > 0.73) return 0; const k = u < 0.55 ? 1 - Math.pow(1 - u / 0.55, 2) : 1 - Math.pow((u - 0.55) / 0.18, 2); return Math.max(0, Math.min(1, k)); }, a = v(), b = v(); return { o, u: null, speed: 6, grips: { Right: { p: [0, 0, 0], a: [0, 1, 0], r: 0.014, e: [-0.8, -0.8, -0.3] } },
    body(R, k, H) { H.grips.Right.e = H.u == null ? [-0.25, -0.5, -1] : [-0.8, -0.8, -0.3]; if (H.u == null) return; const e = up(H.u), B = R.bn; turn(R, B.Spine, RIGHT, (0.3 - 0.26 * e) * k); turn(R, B.Spine2, UP, (0.16 - 0.34 * e) * k); },
    pose: (B, t, H) => { if (H.u == null) return { at: [0, 0, 0], to: B.P(0.1, -0.98, 0.2), f: [1, 0, 0], u: [0, -0.35, 1] }; const e = up(H.u); a.set(-0.18, -0.28, 0.95).lerp(b.set(0.1, 0.75, -0.65), e); if (e > 0.2 && e < 0.8) a.y += 0.5; return { at: [0, 0, 0], to: B.P(-0.04 + 0.34 * e, -0.55 + 0.85 * e, 0.74 - 0.56 * e + 0.5 * e * (1 - e)), f: [1, 0, 0.05], u: a.normalize().clone() }; } }; };
  const POLE = { a: [0, 0, -1], r: 0.03 }; // a pole along z on the shoulder, held from outside
  const at = (R, sd, G, g) => grasp(R, sd, G, g, new Q4(), 1); // one hand round a point of his own space (crowd.js)
  return { hands, at, reach: arms.reach, POLE, carry, POSE, STD, drum, clap, drink, chop };
}
