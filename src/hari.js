// Dec 31 (Shawon: "1st mission the way they load the Modhu is fake. Fake hand movements"): the honey goes into the boat by hand. One man squats at the stack, takes a hari
// between both palms, stands up with it, carries it to the edge of the jetty, bends and holds it out; the other stands on the floor boards, takes it from his hands, turns and
// sets it down under the chhoi. A hari is always on the planks, on the boards or between somebody's hands: it never flies. The feet stay where they stand while a body bends.
import { createHands } from './hilsa.js?v=347';
export function createHari({ THREE, boat, steps, sfx }) {
  const V3 = THREE.Vector3, Q4 = THREE.Quaternion, HN = createHands(THREE), UP = new V3(0, 1, 0), FLOOR = -0.38, ANK = 0.09, GRIP = 0.17; // GRIP: how high up the hari's side the palms lie
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), seg = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), v1 = new V3(), v2 = new V3();
  const spin = (b, ax, a) => { if (!b) return; b.getWorldQuaternion(q1); b.parent.getWorldQuaternion(q2); b.quaternion.copy(q2.invert().multiply(q3.setFromAxisAngle(ax, a)).multiply(q1)); b.updateWorldMatrix(false, true); };
  const legs = (bn, s) => ({ [s + 'Arm']: bn[s + 'UpLeg'], [s + 'ForeArm']: bn[s + 'Leg'], [s + 'Hand']: bn[s + 'Foot'] });

  // ---------- one man at work. The scene sets where he stands and these: drop (knees), lean (back), hands (0..1 on the hari), feet (0..1 planted); w.pot = the hari he holds or reaches for
  function worker(f) { const R = f.userData.real, bn = R.bn, w = { f, R, drop: 0, lean: 0, hands: 0, feet: 0, wide: 0.13, pot: null, r: 0.19, low: 0, look: null, oy: 0 }, was = { par: f.parent, p: f.position.clone(), r: f.rotation.clone(), life: f.userData.life, step: f.userData.stepping };
    const L = R.life; if (L) { if (L.ox || L.oz) { R.g.position.x -= L.ox || 0; R.g.position.z -= L.oz || 0; L.ox = L.oz = 0; L.go = null; } L.body = 0; } R.g.rotation.y = 0;
    f.userData.life = { still: true, mute: true }; f.userData.stepping = true; R.arms = null; R.play('idle', 0); const B = { Left: legs(bn, 'Left'), Right: legs(bn, 'Right') }; let sole = null, pin = null; const left = new Map(), touch = [...['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'], ...['Left', 'Right'].flatMap(s => ['UpLeg', 'Leg', 'Foot', 'Arm', 'ForeArm', 'Hand'].map(n => s + n))].map(n => bn[n]).filter(Boolean);
    w.plant = () => { pin = null; }; // he has walked: the feet are put down anew
    w.walk = v => { R.play(v > 0.05 ? 'walking' : 'idle', 0.22); if (R.A.walking) R.A.walking.timeScale = v > 0.05 ? v * 0.95 : 1; };
    // the mixer writes a bone only when its clip moves it: one that still stands as this left it gets its own pose back first, or the bending would pile up
    R.tail = () => { for (const b of touch) { const o = left.get(b); if (o && b.quaternion.equals(o[1])) b.quaternion.copy(o[0]); left.set(b, [b.quaternion.clone(), null]); } pose(); for (const b of touch) left.get(b)[1] = b.quaternion.clone(); };
    const pose = () => { const g = R.g; g.position.y += -w.drop - w.oy; w.oy = -w.drop; g.updateWorldMatrix(true, true); const fq = f.getWorldQuaternion(new Q4()), side = new V3(1, 0, 0).applyQuaternion(fq), fwd = new V3(0, 0, 1).applyQuaternion(fq);
      if (!sole) { sole = {}; const inv = fq.clone().invert(); for (const s of ['Left', 'Right']) sole[s] = inv.clone().multiply(bn[s + 'Foot'].getWorldQuaternion(new Q4())); }
      if (w.lean > 0.004) { spin(bn.Hips, side, w.lean * 0.42); spin(bn.Spine, side, w.lean * 0.24); spin(bn.Spine1, side, w.lean * 0.2); spin(bn.Spine2, side, w.lean * 0.14); spin(bn.Neck, side, -w.lean * 0.22); spin(bn.Head, side, -w.lean * 0.16); }
      if (w.lean * (1 - w.hands) > 0.01) for (const n of ['LeftArm', 'RightArm']) spin(bn[n], side, -w.lean * 0.85 * (1 - w.hands)); // free arms hang straight down from a bent back
      if (w.feet > 0.01) { if (!pin) pin = { q: f.quaternion.clone(), p: f.position.clone() }; // in his parent's space, so the boat may rock under him
        for (const s of ['Left', 'Right']) { const F = bn[s + 'Foot'], x = s === 'Left' ? 1 : -1, P = f.parent.localToWorld(new V3(x * w.wide, ANK, x * 0.05).applyQuaternion(pin.q).add(pin.p)); HN.reach(B[s], s, P, fwd.clone().addScaledVector(side, x * 0.42).setY(0.2), fwd, UP, w.feet); F.parent.getWorldQuaternion(q2); const to = q2.invert().multiply(fq.clone().multiply(q1.setFromAxisAngle(UP, x * 0.16)).multiply(sole[s])); F.quaternion.slerp(to, w.feet); F.updateWorldMatrix(false, true); } } else pin = null;
      if (w.look && bn.Head) { const hd = bn.Head; hd.getWorldQuaternion(q1); v1.set(0, 0, 1).applyQuaternion(q1); v2.copy(w.look).sub(new V3().setFromMatrixPosition(hd.matrixWorld)).normalize(); q3.setFromUnitVectors(v1, v2); q2.identity().slerp(q3, 0.55); hd.parent.getWorldQuaternion(q3); hd.quaternion.copy(q3.invert().multiply(q2).multiply(q1)); hd.updateWorldMatrix(false, true); }
      if (w.pot && w.hands > 0.01) { const p = w.pot.getWorldPosition(new V3()), d = p.clone().sub(f.getWorldPosition(new V3())).setY(0); if (d.lengthSq() < 0.01) d.copy(fwd); d.normalize(); const l = new V3().crossVectors(UP, d).normalize();
        for (const [s, x] of [['Left', 1], ['Right', -1]]) { const T = p.clone().addScaledVector(l, x * (w.r + 0.012)).addScaledVector(d, -0.075); T.y += GRIP - 0.035 - w.low; HN.reach(bn, s, T, l.clone().multiplyScalar(x * 0.75).addScaledVector(d, -0.3).addScaledVector(UP, -1), d.clone().multiplyScalar(0.9).addScaledVector(l, -x * 0.3).addScaledVector(UP, -0.12).normalize(), l.clone().multiplyScalar(-x).addScaledVector(UP, 0.35).normalize(), w.hands); } } };
    // where a hari hangs before his belly while he stands or walks: in his own space
    w.belly = (out, y = 0.86) => f.localToWorld(out.set(0, y - w.drop, 0.37));
    w.end = () => { for (const b of touch) { const o = left.get(b); if (o && b.quaternion.equals(o[1])) b.quaternion.copy(o[0]); } R.g.position.y -= w.oy; w.oy = 0; R.tail = null; if (R.A.walking) R.A.walking.timeScale = 1; f.userData.life = was.life; f.userData.stepping = was.step; if (f.parent !== was.par) was.par.add(f); f.position.copy(was.p); f.rotation.copy(was.r); R.play('idle', 0); };
    return w; }

  // ---------- the loading. st: the stack's props (g, j, stack, crew1 on the planks, crew2 in the boat), slots: the haris in the boat, side: which side the jetty is on (boat's x)
  // returns the shots' work: lift(t) one hari from the stack into the other's hands, down(t, k) setting it on the boards
  function job(st, slots, makePot, onSet) { const J = st.g; boat.updateMatrixWorld(true); J.updateWorldMatrix(true, true); const jb = boat.worldToLocal(J.getWorldPosition(new V3())), sd = Math.sign(jb.x) || 1, G = steps.gate(sd); if (!G || !st.crew1.userData.real || !st.crew2.userData.real || !st.crew1.userData.real.A.walking) return null;
    const A = worker(st.crew1), C = worker(st.crew2), pot = makePot(); let top = boat; while (top.parent) top = top.parent; top.add(pot); pot.userData.keep = true; A.pot = C.pot = pot;
    const zh = 1.2, inJ = p => J.worldToLocal(p.clone()), edge = inJ(boat.localToWorld(new V3(sd * (G.x + 0.1), 0, zh))), toBoat = (() => { const p = inJ(boat.localToWorld(new V3(0, 0, zh))); return Math.atan2(p.x - edge.x, p.z - edge.z); })();
    boat.attach(C.f); const a = new V3(), b = new V3(), c = new V3(), hand = new V3(); let last = -1, set = false, put = -1;
    const yawPot = y => { pot.rotation.set(0, y, 0); }, again = () => { for (const w of [A, C]) w.R.tail && w.R.tail(); }; // the bones were set before the men moved: the first picture after a cut gets its own pose
    // from: 0 the whole way, or the moment (s) at which this picture begins
    function lift(t, k) { const cut = last !== k; A.pot = C.pot = pot; /* down() ties his hands to the hari on the boards: without this he reached back for that one, one arm through his body (Shawon, Jan 1) */ if (last !== k) { last = k; A.plant(); C.plant(); pot.visible = true; st.stack.children.forEach((p, i) => { p.visible = i > k; }); } const S = st.stack.children[k].position, x0 = S.x * 0.8, z0 = S.z - 0.47, dir = Math.atan2(edge.x - x0, edge.z - z0);
      const sq = seg(t, 0.1, 0.95) * (1 - seg(t, 1.3, 2.2)), go = clamp((t - 2.3) / 1.5, 0, 1), gone = go < 0.2 ? go * go * 2.5 : go > 0.8 ? 1 - (1 - go) * (1 - go) * 2.5 : 0.1 + (go - 0.2) / 0.6 * 0.8, ben = seg(t, 3.95, 4.75) * (1 - seg(t, 5.35, 6.2));
      A.f.position.set(x0 + (edge.x - x0) * gone, 0, z0 + (edge.z - z0) * gone); A.f.rotation.set(0, wrap(dir) * seg(t, 2.05, 2.75) + wrap(toBoat - dir) * seg(t, 3.35, 3.9), 0);
      A.drop = 0.47 * sq + 0.24 * ben; A.lean = 0.95 * sq + 0.95 * ben + 0.04; A.walk(go > 0.02 && go < 0.97 ? 1 : 0); A.feet = t < 3 ? 1 - seg(t, 2.02, 2.2) : seg(t, 3.75, 3.95); A.hands = t < 3 ? seg(t, 0.45, 1.02) : 1 - seg(t, 5.2, 5.5); A.wide = 0.13 + 0.05 * sq; A.f.updateWorldMatrix(true, false);
      C.f.position.set(-sd * 0.06, FLOOR, zh); C.f.rotation.set(0, sd * Math.PI / 2, 0); C.feet = 1; C.hands = seg(t, 4.15, 4.8); C.lean = 0.12 * seg(t, 4.1, 4.7) * (1 - seg(t, 5.3, 5.8)) + 0.03; C.drop = 0.03 + 0.03 * seg(t, 5.0, 5.4); C.f.updateWorldMatrix(true, false);
      // the hari: on the planks, at his belly, out over the water, at the other one's chest
      st.stack.localToWorld(a.copy(S)); A.belly(b, 0.9 + (go > 0 && go < 1 ? 0.012 * Math.sin(t * 9) : 0)); boat.localToWorld(hand.set(sd * 0.56, 0.84, zh)); C.belly(c, 1.0);
      const p = pot.position; p.copy(a).lerp(b, seg(t, 1.2, 2.15)); p.lerp(hand, seg(t, 4.0, 4.85)); p.lerp(c, seg(t, 5.3, 6.1)); yawPot(0.4); A.look = t > 3.6 ? (t < 5.5 ? pot.position.clone() : null) : t < 2.1 ? pot.position.clone() : null; C.look = t > 3.9 ? pot.position.clone().setY(pot.position.y + 0.2) : A.f.localToWorld(new V3(0, 1.5, 0)); if (cut) again(); }
    function down(t, k) { const cut = put !== k; if (put !== k) { put = k; C.plant(); set = false; pot.visible = true; } const s = slots[k].position, sq = seg(t, 0.45, 1.55) * (1 - seg(t, 2.25, 3.2)), z1 = s.z + 0.62;
      C.f.position.set(s.x * 0.35, FLOOR, z1); C.f.rotation.set(0, Math.PI - sd * (1 - seg(t, -0.3, 0.5)) * 0.7, 0); C.feet = 1; C.wide = 0.15; C.drop = 0.04 + 0.5 * sq; C.lean = 0.05 + 1.0 * sq; C.hands = 1 - seg(t, 1.85, 2.2); C.f.updateWorldMatrix(true, false); C.belly(c, 1.0); slots[k].getWorldPosition(a); pot.position.copy(c).lerp(a, seg(t, 0.5, 1.6)); yawPot(0.4 * (1 - seg(t, 0.5, 1.6)) + boat.rotation.y * seg(t, 0.5, 1.6)); C.look = t < 2.4 ? pot.position.clone() : null;
      if (!set && t > 1.6) { set = true; sfx.plop && sfx.plop(0.15); } if (t > 1.62) { onSet(k); pot.visible = false; C.pot = slots[k]; } else C.pot = pot;
      A.hands = 0; A.drop = A.lean = 0; A.feet = 0; A.walk(0); A.look = null; if (cut) again(); }
    const end = () => { A.end(); C.end(); pot.parent && pot.parent.remove(pot); };
    return { lift, down, end, sd, zh, A, C, pot }; }
  // ---------- from hand to hand out of the boat (Dec 31): the majhi gives the haris up to the bepari at the bazar, and the pirates carry them off.
  // o: giver, taker (figures; giver 'majhi' = the player's own man on his feet), slots: the haris in the boat, sd: the side they go to (boat's x), zh, gx, hx: where along the boat they
  // are passed, where the giver stands and where the hari changes hands (boat's x), hy: its height there; edge: where the taker stands, spots: where the haris end, both in the taker's parent's space;
  // face: the way he looks while he sets one down. take(t, k), give(t, k), put(t, n): one hari off the boards, over the side, onto its place. Each may be played alone, with a cut between
  const majhi = () => { const W = window.makeWalker && window.makeWalker(); if (!W || !W.A.idle) return null; const f = new THREE.Group(), g = new THREE.Group(); f.add(g); g.add(W.g); W.g.rotation.y = Math.PI; /* he is built looking the other way */ let cur = 'idle'; f.userData.real = { g, bn: HN.bones(W.g), A: W.A, arms: null, play: k => { if (!W.A[k] || k === cur) return; W.A[cur].setEffectiveWeight(0); W.A[k].setEffectiveWeight(1); cur = k; } }; f.userData.own = W; return f; };
  function pass(o) { const own = o.giver === 'majhi', f = own ? majhi() : o.giver, T = o.taker, seat = boat.userData.majhi; if (!f || !f.userData.real || !T.userData.real || !o.slots.length) return null; const { sd, zh, spots } = o, gx = o.gx ?? -0.06, hx = o.hx ?? 0.56, hy = o.hy ?? 0.84;
    let top = boat; while (top.parent) top = top.parent; if (own) boat.add(f); const A = worker(T), C = worker(f), pot = makePotIn(o, top), set = spots.map(() => null), TP = T.parent; if (!own) boat.attach(f); A.pot = C.pot = pot; if (own) f.visible = false;
    const a = new V3(), b = new V3(), c = new V3(), hand = new V3(), p = pot.position, inT = v => TP.worldToLocal(v.clone()); let shot = '';
    const enter = (n, k) => { if (shot === n + k) return; shot = n + k; A.plant(); C.plant(); pot.visible = true; if (own) { f.visible = true; seat.visible = false; } };
    const quiet = w => { w.hands = w.drop = 0; w.lean = 0.03; w.feet = 1; w.wide = 0.13; };
    const stand = (w, x, y, z, r) => { w.f.position.set(x, y, z); w.f.rotation.set(0, r, 0); w.f.updateWorldMatrix(true, false); };
    // u: 0 he holds it before his belly, 1.6 it stands on its place, 3.2 he is up again without it. Played backwards he picks it up
    const lower = (w, at, u) => { const sq = seg(u, 0.45, 1.55) * (1 - seg(u, 2.25, 3.2)); w.feet = 1; w.wide = 0.15; w.drop = 0.04 + 0.5 * sq; w.lean = 0.05 + 1.0 * sq; w.hands = 1 - seg(u, 1.85, 2.2); w.belly(c, 1.0); p.copy(c).lerp(at, seg(u, 0.5, 1.6)); w.look = u < 2.5 ? p.clone() : null; };
    const wait = () => stand(A, o.edge.x, o.edge.y, o.edge.z, yaw());
    const yaw = () => { const q = inT(boat.localToWorld(new V3(sd * gx, 0, zh))); return Math.atan2(q.x - o.edge.x, q.z - o.edge.z); };
    function take(t, k) { enter('take', k); const s = o.slots[k].position; stand(C, s.x * 0.35, FLOOR, s.z + 0.62, Math.PI - sd * 0.7 * seg(t, 2.7, 3.4)); lower(C, boat.localToWorld(a.copy(s)), clamp(3.3 - t, 0, 3.2)); pot.rotation.set(0, boat.rotation.y, 0); quiet(A); wait(); A.look = p.clone(); }
    function give(t, k) { enter('give', k); stand(C, sd * gx, FLOOR, zh, sd * Math.PI / 2); wait(); const ben = seg(t, 0.5, 1.35) * (1 - seg(t, 1.95, 2.85)), w = o.bend ?? 1;
      C.feet = A.feet = 1; C.hands = 1 - seg(t, 1.75, 2.1); C.lean = 0.03 + 0.12 * seg(t, 0.4, 1.2) * (1 - seg(t, 1.9, 2.5)); C.drop = 0.03; A.hands = seg(t, 0.75, 1.4); A.drop = 0.24 * ben * w; A.lean = 0.04 + 0.95 * ben * w; A.f.updateWorldMatrix(true, false);
      C.belly(c, 1.0); boat.localToWorld(hand.set(sd * hx, hy, zh)); A.belly(b, 0.92); p.copy(c).lerp(hand, seg(t, 0.4, 1.4)).lerp(b, seg(t, 1.8, 2.75)); pot.rotation.set(0, 0.4, 0); A.look = p.clone(); C.look = p.clone().setY(p.y + 0.25 * seg(t, 1.6, 2.4)); }
    function put(t, n) { enter('put', n); const s = spots[n], r = o.face; stand(A, s.x - Math.sin(r) * 0.6, o.edge.y, s.z - Math.cos(r) * 0.6, r); lower(A, TP.localToWorld(a.copy(s)), t); pot.rotation.set(0, 0.4, 0); quiet(C); stand(C, sd * gx, FLOOR, zh, sd * Math.PI / 2); C.look = p.clone(); }
    // the haris that already stand there
    const there = n => spots.forEach((s, i) => { if (i < n && !set[i]) { set[i] = o.makePot(); set[i].position.copy(s); TP.add(set[i]); } if (set[i]) set[i].visible = i < n; });
    const end = () => { A.end(); C.end(); if (own) { f.removeFromParent(); seat.visible = true; } pot.removeFromParent(); };
    const tick = dt => { if (own) { f.userData.own.mix.update(dt); const R = f.userData.real; R.tail && R.tail(); } };
    return { take, give, put, there, end, tick, set, pot, A, C }; }
  const makePotIn = (o, top) => { const pot = o.makePot(); top.add(pot); pot.userData.keep = true; return pot; };
  return { job, pass };
}
