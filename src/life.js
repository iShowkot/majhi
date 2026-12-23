// People who behave like people (Dec 23, Shawon: "the characters stay stand still and don't interact with each other. Feels robotic").
// One layer over the clips of every cast member, in every mission. It gives each person
//   - somewhere to look: whoever is speaking, the one they are chatting with, the majhi coming in, or the river
//   - a chat: people who stand or sit near each other form a group, take turns talking, nod, laugh and use their hands
//   - small habits: breathing, shifting weight, hands on hips, folded arms, rubbing the chin, a salaam or a wave for the majhi
// Missions still say which clip plays and where a person stands. A mission can add f.userData.life = { role, focus, blind, still, act, body: false } on the figure:
//   role   'guard' salutes, 'mother' tends to `focus`, 'sick' is weak, 'bound' cannot use the hands, 'sleep' dozes, 'help' waves both arms, 'mob' is angry, 'pray' folds the hands
//   focus  () => Vector3 | null, what they mostly look at     blind  true: does not notice the player     act  a gesture to keep (a name from ACTS)
// All sums are done in the model's own space (it faces +z, its left is +x), so no world matrices have to be refreshed.
export function createLife({ THREE, boat, camera, cast }) {
  const V3 = THREE.Vector3, Q4 = THREE.Quaternion, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const _a = new V3(), _b = new V3(), _q = new Q4(), _r = new Q4(), _p = new Q4(), _w = new Q4(), UP = new V3(0, 1, 0), RIGHT = new V3(1, 0, 0), FWD = new V3(0, 0, 1);
  // a bone's rotation in the model's space
  const qOf = (b, g, out) => { out.copy(b.quaternion); for (let p = b.parent; p && p !== g; p = p.parent) out.premultiply(p.quaternion); return out; };
  const spin = (b, g, axis, ang) => { if (!b || Math.abs(ang) < 1e-4) return; qOf(b.parent, g, _p); if (b.parent === g) _p.identity(); _r.setFromAxisAngle(axis, ang); b.quaternion.premultiply(_p).premultiply(_r).premultiply(_p.invert()); };
  // turn a limb so that it points along dir, by weight w
  const aim = (b, child, g, dir, w) => { if (!b || !child) return; qOf(b, g, _w); _a.copy(child.position).normalize().applyQuaternion(_w); _b.set(dir[0], dir[1], dir[2]).normalize(); _r.setFromUnitVectors(_a, _b); _w.premultiply(_r); if (b.parent === g) _p.identity(); else qOf(b.parent, g, _p); _w.premultiply(_p.invert()); b.quaternion.slerp(_w, w); };

  // ---------- gestures. Each gives the right arm [upper, fore] and the left arm [upper, fore]; x is written for that arm's own side (+ = outward)
  const s = Math.sin;
  const ACTS = {
    hips: { R: () => [[0.72, -0.66, -0.12], [-0.72, -0.55, 0.3]], L: () => [[0.72, -0.66, -0.12], [-0.72, -0.55, 0.3]], hold: [6, 14] },
    hip: { R: () => [[0.72, -0.66, -0.12], [-0.72, -0.55, 0.3]], hold: [5, 12] },
    fold: { R: () => [[0.24, -0.88, 0.36], [-0.88, 0.1, 0.42]], L: () => [[0.24, -0.88, 0.3], [-0.86, 0.26, 0.5]], hold: [6, 14] },
    behind: { R: () => [[0.3, -0.9, -0.34], [-0.62, -0.62, -0.46]], L: () => [[0.3, -0.9, -0.34], [-0.62, -0.62, -0.42]], hold: [6, 14] },
    chin: { R: t => [[0.02, -0.8, 0.6], [-0.66, 0.74, 0.12 + 0.05 * s(t * 5)]], L: () => [[0.2, -0.86, 0.4], [-0.86, 0.12, 0.45]], hold: [3, 6] },
    neck: { R: t => [[0.8, 0.02, 0.3], [-0.8, 0.5 + 0.08 * s(t * 9), -0.5]], hold: [1.6, 2.6] }, // rubs the back of the neck
    brow: { R: () => [[0.74, 0.12, 0.6], [-0.72, 0.6, 0.12]], hold: [2.5, 4.5] }, // shades the eyes and looks out over the water
    chest: { R: () => [[0.3, -0.84, 0.42], [-0.74, 0.5, 0.42]], hold: [1.4, 2.4] },
    open: { R: t => [[0.34, -0.8, 0.46], [0.2 + 0.18 * s(t * 3.1), 0.1 + 0.16 * s(t * 4.3), 0.95]], hold: [1.6, 3] },
    both: { R: t => [[0.34, -0.78, 0.44], [0.16 + 0.2 * s(t * 2.7), 0.14 + 0.16 * s(t * 3.9), 0.92]], L: t => [[0.34, -0.78, 0.44], [0.16 + 0.2 * s(t * 2.7), 0.14 + 0.16 * s(t * 3.9 + 0.5), 0.92]], hold: [1.6, 3] },
    beat: { R: t => [[0.28, -0.74, 0.56], [-0.1, 0.42 + 0.36 * s(t * 6.5), 0.86]], hold: [1.4, 2.4] },
    shrug: { R: () => [[0.42, -0.86, 0.2], [0.5, 0.42, 0.72]], L: () => [[0.42, -0.86, 0.2], [0.5, 0.42, 0.72]], hold: [0.9, 1.4] },
    count: { R: t => [[0.2, -0.76, 0.58], [-0.5, 0.36, 0.72]], L: t => [[0.2, -0.78, 0.56], [-0.42 + 0.1 * s(t * 5), 0.28 + 0.14 * s(t * 5), 0.8]], hold: [1.6, 2.6] },
    wave: { R: t => [[0.62, 0.5, 0.42], [0.1 + 0.45 * s(t * 7), 0.95, 0.12]], hold: [1.8, 2.6] },
    beckon: { R: t => [[0.3, 0.05, 0.92], [-0.05, 0.5 + 0.5 * s(t * 5.5), 0.72]], hold: [2, 2.8] },
    salaam: { R: () => [[0.5, -0.12, 0.72], [-0.52, 0.84, -0.06]], hold: [1.0, 1.4], nod: 1 },
    salute: { R: () => [[0.86, 0.06, 0.42], [-0.8, 0.6, 0.02]], hold: [1.6, 2.2] },
    pray: { R: () => [[0.26, -0.8, 0.46], [-0.52, 0.62, 0.56]], L: () => [[0.26, -0.8, 0.46], [-0.52, 0.62, 0.56]], hold: [4, 8] },
    plead: { R: t => [[0.26, -0.55, 0.74], [-0.12, 0.3 + 0.12 * s(t * 4), 0.92]], L: t => [[0.26, -0.55, 0.74], [-0.12, 0.3 + 0.12 * s(t * 4), 0.92]], hold: [2, 3.4] },
    calm: { R: t => [[0.34, -0.5, 0.78], [0.05, 0.12 + 0.3 * s(t * 4), 0.95]], L: t => [[0.34, -0.5, 0.78], [0.05, 0.12 + 0.3 * s(t * 4), 0.95]], hold: [2, 3.4] },
    help: { R: t => [[0.5, 0.8, 0.2], [0.05 + 0.5 * s(t * 6), 0.95, 0.1]], L: t => [[0.5, 0.8, 0.2], [0.05 - 0.5 * s(t * 6), 0.95, 0.1]], hold: [3, 5] },
    fist: { R: t => [[0.6, 0.35, 0.55], [-0.05, 0.92, 0.12 + 0.4 * s(t * 8)]], hold: [1.6, 2.8] },
    shock: { R: () => [[0.5, -0.62, 0.55], [-0.4, 0.9, 0.0]], L: () => [[0.5, -0.62, 0.55], [-0.4, 0.9, 0.0]], hold: [1.4, 2.4] },
    tend: { R: t => [[0.16, -0.62, 0.72], [-0.2, -0.34 + 0.1 * s(t * 1.8), 0.9]], hold: [3, 6] },
    hug: { R: () => [[0.18, -0.92, 0.3], [-0.92, 0.12, 0.34]], L: () => [[0.18, -0.92, 0.3], [-0.92, 0.02, 0.38]], hold: [6, 12] },
    give: { R: (t, a) => { const k = Math.min(1, a / 1.1); return [[0.16, -0.95 + 0.4 * k, 0.4 + 0.5 * k], [-0.16, -0.5 + 0.55 * k, 0.8]]; }, L: (t, a) => { const k = Math.min(1, a / 1.1); return [[0.16, -0.95 + 0.4 * k, 0.4 + 0.5 * k], [-0.16, -0.5 + 0.55 * k, 0.8]]; }, hold: [1.3, 1.5] }, // hands a pot over
    point: { point: 1, hold: [1.6, 2.8] },
  };
  const HABIT = ['hips', 'hip', 'fold', 'behind', 'chin', 'neck', 'brow'], HABIT_W = ['fold', 'hip', 'chin', 'hug'], HABIT_SIT = ['chin', 'neck', 'brow', 'point'], TALK = ['open', 'both', 'beat', 'count', 'chest', 'shrug', 'open', 'both'], SPEAK = ['open', 'chest', 'both', 'open', 'count'];
  const FOE = ['point', 'fist', 'open', 'hip'], WOMEN = new Set(['mom', 'sareew', 'nani', 'bride', 'dancer', 'bonbibi']);

  const state = R => R.life || (R.life = { yaw: 0, pit: 0, body: 0, want: 0, lookT: 0, tgt: null, sy: 0, sp: 0, act: null, aw: 0, at: 0, ae: 0, next: rnd(1, 6), nod: 0, nk: 0, ph: rnd(0, 20), px: 0, pz: 0, py: 0, still: 0, saved: [], met: 0, laugh: 0, hx: 0, hy: 0, hz: 0, on: false, step: 0, grp: null, mouth: 0 });
  const start = (R, name, o = {}) => { const L = state(R), A = ACTS[name]; if (!A || L.locked) return; L.act = A; L.name = name; L.at = 0; L.ae = o.t || rnd(...A.hold); L.dir = o.dir || [rnd(-0.6, 0.6), rnd(0, 0.15), 1]; L.side = o.side || (Math.random() < 0.82 ? 1 : -1); if (A.L) L.side = 1; if (A.nod) L.nod = 0.9; };
  const headAt = (R, out) => { const L = R.life; return out.set(L.hx, L.hy, L.hz); };
  const laden = R => R.g.parent.children.some(c => c !== R.g && c.visible && !c.isLight && !c.isSprite);
  const toLocal = (R, x, y, z) => { const e = R.g.matrixWorld.elements, L = R.life, dx = x - L.hx, dy = y - L.hy, dz = z - L.hz, k = 1 / (e[0] * e[0] + e[1] * e[1] + e[2] * e[2] || 1); return _a.set((dx * e[0] + dy * e[1] + dz * e[2]) * k, (dx * e[4] + dy * e[5] + dz * e[6]) * k, (dx * e[8] + dy * e[9] + dz * e[10]) * k); };

  // ---------- the pose, run inside the person's own mixer update: first take off what was added last time, then add it again over the new clip pose
  const undo = R => { const S = R.life && R.life.saved; if (S) while (S.length) { const o = S.pop(); o[0].quaternion.copy(o[1]); } };
  const keep = (L, b) => { if (b) L.saved.push([b, b.quaternion.clone()]); };
  const pose = (R, dt) => { const L = R.life; if (!L || !L.on) return; const b = R.bn, g = R.g, t = L.t;
    for (const n of ['Spine', 'Spine1', 'Spine2', 'Neck', 'Head']) keep(L, b[n]);
    // breathing and the weight going from one leg to the other
    const br = s(t * 1.5 + L.ph) * 0.014, sw = s(t * 0.31 + L.ph) * 0.022 + s(t * 0.83 + L.ph * 2) * 0.008;
    spin(b.Spine, g, FWD, L.quiet ? 0 : sw); spin(b.Spine1, g, RIGHT, br + L.lean); spin(b.Spine2, g, FWD, L.quiet ? 0 : -sw * 0.8);
    // laughing: the shoulders shake and the head goes back a little
    if (L.laugh > 0) { const k = Math.min(1, L.laugh * 2); spin(b.Spine2, g, RIGHT, (s(t * 17) * 0.03 - 0.05) * k); spin(b.Head, g, RIGHT, -0.12 * k); }
    spin(b.Spine2, g, UP, L.yaw * 0.2); spin(b.Neck, g, UP, L.yaw * 0.3); spin(b.Head, g, UP, L.yaw * 0.5);
    if (Math.abs(L.pit) > 1e-3 || L.nod > 0 || L.no > 0) { _b.set(Math.cos(L.yaw), 0, -s(L.yaw)); const ax = _b.clone(); spin(b.Neck, g, ax, -L.pit * 0.4); spin(b.Head, g, ax, -L.pit * 0.6 + (L.nod > 0 ? Math.max(0, s((0.9 - L.nod) * 12)) * 0.16 * Math.min(1, L.nod * 4) : 0)); if (L.no > 0) spin(b.Head, g, UP, s(L.no * 9) * 0.17 * Math.min(1, L.no * 2)); }
    spin(b.Head, g, FWD, L.tilt);
    // small steps while the body turns
    if (L.step > 0.05 && !R.sitQ) { const u = s(L.sph) * 0.3 * L.step; for (const [U, D, k] of [[b.LeftUpLeg, b.LeftLeg, Math.max(0, u)], [b.RightUpLeg, b.RightLeg, Math.max(0, -u)]]) { keep(L, U); keep(L, D); spin(U, g, RIGHT, -k); spin(D, g, RIGHT, k * 1.7); } }
    if (L.act && L.aw > 0.002 && !R.arms) { const w = L.aw * L.aw * (3 - 2 * L.aw), A = L.act, arm = (sd, a) => { const x = sd === 'Right' ? -1 : 1, U = b[sd + 'Arm'], F = b[sd + 'ForeArm'], H = b[sd + 'Hand']; if (!U || !F || !H) return; keep(L, U); keep(L, F); aim(U, F, g, [a[0][0] * x, a[0][1], a[0][2]], w); aim(F, H, g, [a[1][0] * x, a[1][1], a[1][2]], w); };
      if (A.point) { const d = L.dir || [0.3, 0.05, 1], sd = d[0] > 0 ? 'Left' : 'Right', x = sd === 'Right' ? -1 : 1; arm(sd, [[d[0] * x + 0.08, d[1] - 0.1, d[2]], [d[0] * x, d[1] + 0.05 * s(t * 5), d[2]]]); }
      else if (L.side > 0) { arm('Right', A.R(t, L.at)); A.L && arm('Left', A.L(t, L.at)); } else arm('Left', A.R(t, L.at)); } };

  // ---------- who is with whom. Looked at again twice a second
  let groups = [], gt = 0, near = [], time = 0; const maj = { maj: true, p: new V3(), on: false, look: null, talk: 0 };
  const together = () => { const F = near.filter(R => R.life.free), seen = new Set(), out = []; for (const R of F) { if (seen.has(R)) continue; const m = [R], q = [R]; seen.add(R); while (q.length && m.length < 5) { const A = q.pop(); for (const B of F) { if (seen.has(B) || m.length >= 5) continue; const d = Math.hypot(A.life.hx - B.life.hx, A.life.hz - B.life.hz); if (d < 2.3 && Math.abs(A.life.hy - B.life.hy) < 1.2 && A.life.blind === B.life.blind) { seen.add(B); m.push(B); q.push(B); } } }
      const L = R.life, aboard = maj.on && m.some(X => X.life.aboard); if (m.length > 1 || aboard) out.push(aboard ? [...m, maj] : m); }
    groups = out.map(m => { const o = groups.find(G => m.some(R => !R.maj && G.m.includes(R))); const G = o && !o.used ? o : { t: rnd(0, 2), who: null }; G.used = true; G.m = m; if (G.who && !m.includes(G.who)) { G.who = null; G.t = rnd(0.3, 1.5); } return G; });
    for (const R of near) R.life.grp = null; for (const G of groups) { G.used = false; for (const R of G.m) if (!R.maj) R.life.grp = G; } };
  const chat = (dt, scene) => { for (const G of groups) { G.t -= dt; if (scene || G.t > 0) continue; const able = G.m.filter(R => R.maj ? maj.free : !R.life.mute); if (!able.length) { G.t = 2; continue; }
      if (G.who) { const w = G.who; G.last = w; G.who = null; G.t = rnd(0.5, able.length > 1 ? 2.6 : 9); if (Math.random() < 0.3) for (const R of G.m) if (!R.maj && Math.random() < 0.7) R.life.laugh = rnd(0.8, 1.6); }
      else { const c = able.filter(R => R !== G.last), l = c.length ? c : able; let n = pick(l); if (n.maj && Math.random() < 0.6) n = pick(l); G.who = n; G.t = n.maj ? rnd(1.6, 3) : rnd(2.4, 6.5); if (!n.maj) n.life.next = 0; } } };

  // ---------- one frame. env = { speaker (a figure, 'majhi' or null), scene (a scene is playing), majhi (Vector3 of the player's head), foot (on foot?), resting (the oar is still), spd }
  function tick(dt, env) { time += dt; const cp = camera.position; near = []; maj.p.copy(env.majhi); maj.on = !env.foot; maj.free = env.resting && !env.foot; maj.look = null;
    const spR = env.speaker && env.speaker !== 'majhi' && env.speaker.userData ? env.speaker.userData.real : null;
    for (const R of cast) { const L = state(R), f = R.g.parent, U = (f && f.userData.life) || {}, e = R.g.matrixWorld.elements, x = e[12], y = e[13], z = e[14], d = Math.hypot(x - cp.x, z - cp.z); L.t = (L.t || 0) + dt;
      L.on = !R.far && !!f && !!R.bn.Head && !!R.bn.Spine2 && !U.still && d < 48 && e[5] / (Math.hypot(e[4], e[5], e[6]) || 1) > 0.9; if (L.on) for (let q = f; q; q = q.parent) if (!q.visible) { L.on = false; break; }
      if (!L.on) { if (R.chat) { R.chat = false; R.redo(); } if (L.mouth) { L.mouth = 0; window.setMouth && window.setMouth(R.g, 0); } L.body = 0; L.act = null; L.aw = 0; L.yaw = L.pit = 0; L.laugh = L.nod = L.no = L.step = 0; L.lean = L.tilt = 0; L.grp = null; if (!U.still) R.g.rotation.y = 0; continue; }
      if (!L.inited) { L.inited = true; for (let q = f; q; q = q.parent) { if (q === boat) L.aboard = true; if (q.userData.blind) L.bl = true; if (q.userData.foe) L.foe = true; } L.lean = L.tilt = 0; }
      L.d = d; { const h = R.bn.Head.matrixWorld.elements; L.hx = h[12]; L.hy = h[13] + 0.1; L.hz = h[14]; } // the eyes, as last drawn
      const mv = Math.hypot(f.position.x - L.px, f.position.z - L.pz) / Math.max(dt, 1e-3); L.px = f.position.x; L.pz = f.position.z; L.still = mv > 0.12 && mv < 30 ? 0 : L.still + dt;
      L.U = U; L.blind = !!(U.blind || L.bl); const idle = !R.asked || R.asked === 'idle'; L.busy = !idle && R.asked !== 'talk'; L.dance = L.busy && !/^(walking|running|carry|sneaky)/.test(R.asked); L.free = idle && L.still > 0.5 && U.role !== 'sleep' && !U.alone && R !== spR; L.mute = U.role === 'sick' || U.role === 'sleep' || U.role === 'mob' || !!U.mute; L.locked = L.busy || !!R.arms || !!U.locked || U.role === 'bound' || U.role === 'sleep' || (L.laden = laden(R)); near.push(R); }
    if ((gt -= dt) < 0) { gt = 0.5; together(); } chat(dt, env.scene);
    const P = env.majhi; let bestMaj = 1e9;
    for (const R of near) { const L = R.life, U = L.U, G = L.grp, role = U.role, dp = Math.hypot(P.x - L.hx, P.z - L.hz), sp = R === spR, inBoat = L.aboard; let T = null, turn = !L.locked && !R.sitQ && L.free && U.body !== false, talking = false;
      const look = (v) => { T = v; };
      if (L.dance || role === 'sleep') { L.yaw *= Math.max(0, 1 - dt * 4); L.pit += ((role === 'sleep' ? -0.42 + s(L.t * 0.9) * 0.05 : 0) - L.pit) * Math.min(1, dt * 2); T = null; }
      else if (sp) { look(P); turn = false; if (L.was !== 1) { L.body = 0; L.act = null; L.aw = 0; L.next = rnd(0.3, 0.8); } }
      else if (env.scene && env.speaker && (env.speaker === 'majhi' ? dp : spR ? Math.hypot(spR.life.hx - L.hx, spR.life.hz - L.hz) : 99) < 11 && !L.blindS) { // everyone near turns to whoever has the word, with a glance at a neighbour now and then
        if ((L.lookT -= dt) < 0) { L.gl = !L.gl && Math.random() < 0.3; L.lookT = L.gl ? rnd(0.7, 1.3) : rnd(1.8, 4); } const o = L.gl && G && G.m.find(X => X !== R && X !== spR && !X.maj); look(o ? headAt(o, new V3()) : env.speaker === 'majhi' ? P : headAt(spR, new V3()));
        if ((L.nt = (L.nt || rnd(0.6, 2.5)) - dt) < 0) { L.nt = rnd(1.6, 4.5); L.nod = 0.9; } }
      else { const foc = U.focus && U.focus();
        if (foc && (!G || s(L.t * 0.4 + L.ph) < 0.7)) { look(foc); if ((L.nt = (L.nt || 3) - dt) < 0) L.nt = rnd(3, 7); }
        else if (G && G.who && !L.busy) { if (G.who === R) { talking = true; if ((L.lookT -= dt) < 0 || !L.to || !G.m.includes(L.to)) { L.lookT = rnd(1.1, 2.6); L.to = pick(G.m.filter(X => X !== R)); } if (L.to) look(L.to.maj ? P : headAt(L.to, new V3())); if (L.to && L.to.maj) maj.look = headAt(R, new V3()); }
          else { look(G.who.maj ? P : headAt(G.who, new V3())); if ((L.nt = (L.nt || rnd(0.6, 2.5)) - dt) < 0) { L.nt = rnd(1.4, 4); if (Math.random() < 0.85) L.nod = 0.9; else L.no = 0.8; } } }
        else if (!L.blind && !inBoat && dp < (env.foot ? 6.5 : 26) && (L.away = (L.away || 0) - dt) < 0) { look(P); if ((L.lookT -= dt) < 0) { L.lookT = rnd(2.5, 6); if (L.lk) L.away = rnd(0.8, 2.2); L.lk = !L.lk; } }
        if (!L.blind && !inBoat && dp < (env.foot ? 4.6 : 20) && !L.busy && time - L.met > 45 && !(G && G.greet > time)) { L.met = time; if (G) G.greet = time + 1.1; // one after another, not all at once
          if (!L.locked) start(R, L.foe ? pick(['point', 'fist']) : U.greet || (role === 'guard' ? 'salute' : env.foot ? pick(['salaam', 'salaam', 'wave']) : pick(['wave', 'beckon', 'wave', 'salaam']))); else L.nod = 0.9; }
        else if (dp > 40) L.met = Math.min(L.met, time - 30); }
      if (!T && !L.dance && role !== 'sleep') { if ((L.lookT -= dt) < 0) { L.lookT = rnd(1.4, 5); L.sy = Math.random() < 0.35 ? 0 : rnd(-0.85, 0.85); L.sp = rnd(-0.16, 0.1); } } // nobody to look at: the eyes wander over the river
      // the head follows, the body after it when the head alone would strain
      let y = L.sy, p = L.sp; if (T) { const v = toLocal(R, T.x, T.y, T.z); y = Math.atan2(v.x, v.z); p = Math.atan2(v.y, Math.hypot(v.x, v.z)); if (sp && env.wide) { y = clamp(y, -0.95, 0.95); p = clamp(p, -0.35, 0.2); } else if (sp) { const c = toLocal(R, cp.x, cp.y, cp.z), yc = Math.atan2(c.x, c.z); y = clamp(clamp(y, yc - 0.2, yc + 0.2), -0.7, 0.7); p = 0.12; } /* close-up: chin up, eyes to the camera's side */ }
      if (role === 'sick') { p = Math.min(p, 0) - 0.3; L.tilt = 0.2; }
      if (T || !(L.dance || role === 'sleep')) { const full = L.body + y, wr = Math.atan2(Math.sin(full), Math.cos(full)); if (turn && T && Math.abs(y) > 0.55) L.want = clamp(wr - Math.sign(wr) * 0.25, -2.3, 2.3); else if (!turn || (!T && Math.abs(L.body) > 0.01 && L.lookT < 0.1)) L.want = 0;
        if (Math.abs(y) > 2.0 && !turn) y = L.sy; const ym = clamp(y, -1.1, 1.1), k = Math.min(1, dt * (sp ? 6 : 4.2)); L.yaw += clamp((ym - L.yaw) * k, -2.6 * dt, 2.6 * dt); L.pit += clamp((clamp(p, -0.5, 0.35) - L.pit) * k, -1.6 * dt, 1.6 * dt); }
      if (sp || !turn) L.want = 0; { const db = L.want - L.body, r = L.busy ? 4 : 1.9, m = clamp(db * 3.5, -r, r) * dt; L.body += m; L.step += ((Math.abs(m) > 0.25 * dt ? 1 : 0) - L.step) * Math.min(1, dt * 7); L.sph = (L.sph || 0) + dt * 9.5; L.yaw = clamp(L.yaw - m, -1.2, 1.2); } R.g.rotation.y = L.body;
      // hands: gestures while talking, habits while listening or waiting
      if (L.act) { L.at += dt; const end = L.at > L.ae || L.locked && L.name !== 'salute' || L.busy; L.aw = clamp(L.aw + (end ? -dt / 0.5 : dt / 0.42), 0, 1); if (end && L.aw <= 0) { L.act = null; L.next = talking || sp ? rnd(0.1, 0.9) : rnd(2, 9); } }
      else if (!L.locked && (L.next -= dt) < 0) { L.next = 1; if (U.act) { const n = typeof U.act === 'function' ? U.act() : U.act; n && start(R, n); } else if (role === 'help') { if (dp < 70) start(R, 'help'); } else if (role === 'mother' && !talking && !sp) start(R, 'tend'); else if (role === 'sick') start(R, 'hug'); else if (sp) start(R, pick(U.speak || (L.foe ? FOE : SPEAK))); else if (talking) { const o = G.m.length && Math.random() < 0.16; start(R, o ? 'point' : pick(TALK), o ? { dir: [rnd(-0.8, 0.8), rnd(0, 0.15), 1] } : {}); }
        else if (Math.random() < 0.6) { const n = pick(role === 'guard' ? ['behind', 'behind', 'hips', 'brow'] : R.sitQ ? HABIT_SIT : WOMEN.has(R.n) ? HABIT_W : HABIT); start(R, n, n === 'point' ? { dir: [rnd(-0.9, 0.9), rnd(0.02, 0.2), 1] } : {}); } else L.next = rnd(2, 6); }
      if ((talking || sp) && L.act && L.at < L.ae - 0.4 && HABIT.includes(L.name) && L.name !== 'chin') L.ae = L.at; // a talker lets go of the folded arms
      // the talking clip under it, for people who stand
      const c = talking && !R.sitQ && !L.laden && !R.arms; if (c !== !!R.chat) { R.chat = c; R.redo(); }
      const m = talking && L.d < 9 && !env.scene ? Math.max(0, s(L.t * 15.7) * s(L.t * 6.1 + 1)) * 0.55 : 0; if (m !== L.mouth) { L.mouth = m; window.setMouth && !env.scene && window.setMouth(R.g, m); }
      if (inBoat && talking && L.to && L.to.maj && dp < bestMaj) bestMaj = dp;
      L.nod = Math.max(0, L.nod - dt); L.no = Math.max(0, (L.no || 0) - dt); L.laugh = Math.max(0, L.laugh - dt); L.quiet = L.busy; const ln = role === 'mother' && !sp ? 0.16 : sp || talking ? 0.04 + 0.03 * s(L.t * 1.1) : role === 'sick' ? 0.14 : 0; L.lean += (ln - L.lean) * Math.min(1, dt * 2); if (role !== 'sick') L.tilt += ((G && G.who && G.who !== R ? s(L.ph) * 0.07 : 0) - L.tilt) * Math.min(1, dt * 1.5); L.was = sp ? 1 : 0; }
    // the majhi himself: whoever speaks to him, or whoever is nearest on the bank as he comes in
    let mt = null; if (env.scene) { if (spR && spR.life) { mt = headAt(spR, new V3()); api.last = spR; } else if (api.last && near.includes(api.last) && Math.hypot(P.x - api.last.life.hx, P.z - api.last.life.hz) < 11) mt = headAt(api.last, new V3()); /* he answers the one who just spoke */ else { let b = 9; for (const R of near) { const d = Math.hypot(P.x - R.life.hx, P.z - R.life.hz); if (d < b && !R.life.blind) { b = d; mt = headAt(R, new V3()); } } } }
    else if (maj.look) mt = maj.look; else { let b = env.foot ? 4.5 : 11; for (const R of near) { if (R.life.blind || R.life.aboard) continue; const d = Math.hypot(P.x - R.life.hx, P.z - R.life.hz); if (d < b) { b = d; mt = headAt(R, new V3()); } } }
    api.majhiLook = mt; api.majhiTalks = env.scene ? env.speaker === 'majhi' : groups.some(G => G.who === maj); }
  // called for every new person: the pose runs inside mixer updates, and 'idle' becomes 'talk' while they have the word
  function adopt(R, n) { R.n = n; state(R); }
  // the majhi on foot: his head turns to whoever is near (his model looks along -z, turning left is the same way round)
  function walker(W, dt) { const T = api.majhiLook; W.bn = W.bn || (() => { const o = {}; W.g.traverse(b => { if (b.isBone) o[b.name.replace(/^mixamorig:?/, '')] = b; }); return o; })(); const L = state(W); let y = 0; if (T) { const a = Math.atan2(-(T.x - W.x), -(T.z - W.z)) - W.yaw; y = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(y) > 2) y = 0; } L.yaw += (clamp(y, -1.05, 1.05) - L.yaw) * Math.min(1, dt * 4); L.t = (L.t || 0) + dt;
    for (const n of ['Spine1', 'Spine2', 'Neck', 'Head']) keep(L, W.bn[n]); const g = W.g; spin(W.bn.Spine2, g, UP, L.yaw * 0.2); spin(W.bn.Neck, g, UP, L.yaw * 0.3); spin(W.bn.Head, g, UP, L.yaw * 0.5); }
  const api = { tick, adopt, walker, start, pose, undo, ACTS, get groups() { return groups; }, get near() { return near; }, majhiLook: null, majhiTalks: false };
  return api;
}
