// Mission 7: the majhi and Rafiq hung by the wrists from Monir's frame (Shawon, Dec 23: "The hang is not proper. The hands dont feel right").
// Before, the arms were turned from hanging down to straight up the shortest way, which twisted the wrists at random, and the men swung from their feet.
// Now: arms go up the way a body does it (forward, then overhead), the wrists meet in one rope, the shoulders are pulled up, the head hangs, the legs and toes hang loose, and everything swings from the bar.
// The majhi's bag and its strap hang beside his arms, and parts of them were bound to the arm: with the arms up they stretch into long rags.
// Triangles pulled to several times their real length are left out, with the scraps they leave behind on the arm (on a copy, only for the hanging man).
function trim(THREE, o, K = 2.7) { const G = o.geometry, P = G.attributes.position, n = P.count, V = THREE.Vector3, ix = G.index, m = ix ? ix.count : n, at = k => ix ? ix.getX(k) : k; o.skeleton.update();
  const rest = new Float32Array(n * 3), pose = new Float32Array(n * 3), v = new V(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.bindMatrix); v.toArray(rest, i * 3); o.getVertexPosition(i, v).applyMatrix4(o.bindMatrix); v.toArray(pose, i * 3); }
  const d = (A, a, b) => Math.hypot(A[a * 3] - A[b * 3], A[a * 3 + 1] - A[b * 3 + 1], A[a * 3 + 2] - A[b * 3 + 2]), size = new THREE.Box3().setFromArray(rest).getSize(v).y, eps = size * 0.004, bad = [], key = new Map(), id = new Int32Array(n), par = [];
  for (let i = 0; i < n; i++) { const k = Math.round(rest[i * 3] / size * 4000) + ',' + Math.round(rest[i * 3 + 1] / size * 4000) + ',' + Math.round(rest[i * 3 + 2] / size * 4000); let q = key.get(k); if (q === undefined) { key.set(k, q = par.length); par.push(q); } id[i] = q; } // seams share a place
  const root = a => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }; let cut = 0;
  for (let k = 0; k < m; k += 3) { const a = at(k), b = at(k + 1), c = at(k + 2); let far = false; for (const [x, y] of [[a, b], [b, c], [c, a]]) { const r = d(rest, x, y), q = d(pose, x, y); if (q > eps * 2 && q > (r + eps * 0.4) * K) far = true; } bad.push(far); if (far) cut++; else { const x = root(id[a]); par[root(id[b])] = x; par[root(id[c])] = x; } }
  const cnt = new Map(); for (let k = 0; k < m; k += 3) if (!bad[k / 3]) { const r = root(id[at(k)]); cnt.set(r, (cnt.get(r) || 0) + 1); }
  const out = []; let scraps = 0; for (let k = 0; k < m; k += 3) { if (bad[k / 3]) continue; if (cnt.get(root(id[at(k)])) < m / 3 * 0.012) { scraps++; continue; } out.push(at(k), at(k + 1), at(k + 2)); }
  o.userData.trim = [cut, scraps, m / 3, [...cnt.values()].sort((a, b) => b - a).slice(0, 8)]; if (!cut) return; const g2 = G.clone(); g2.setIndex(out); o.geometry = g2; o.material = o.material.clone(); o.material.side = THREE.DoubleSide; }

export function hangMan(THREE, g, { turn = 0, ropeM, wristY = 2.34, barY = 2.8, head = [0.42, 0.18, 0.1], seed = 0, cut = false, ank = [0.04, 0.05] }) {
  const V = THREE.Vector3, Q = THREE.Quaternion, pivot = new THREE.Group(), body = new THREE.Group(); // pivot: at the bar; body: in it, feet hanging free; +z = where he looks
  body.add(g); g.rotation.y = turn; pivot.add(body); pivot.updateMatrixWorld(true);
  const bn = {}; g.traverse(o => { if (o.isBone) bn[o.name.replace(/^mixamorig:?/, '')] = o; }); const nk = bn.neck || bn.Neck;
  const P = b => body.worldToLocal(b.getWorldPosition(new V())), inv = () => body.getWorldQuaternion(new Q()).invert();
  // turn bone b by the body-space rotation r
  const spin = (b, r) => { const i = inv(), w = i.clone().multiply(b.getWorldQuaternion(new Q())), p = i.multiply(b.parent.getWorldQuaternion(new Q())); b.quaternion.copy(p.invert().multiply(r).multiply(w)); b.updateMatrixWorld(true); };
  const aim = (b, c, dir) => { if (!b || !c) return; const f = P(c).sub(P(b)).normalize(); spin(b, new Q().setFromUnitVectors(f, dir.clone().normalize())); };
  const rot = (b, x, y, z) => b && spin(b, new Q().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')));
  // the chest is pulled up and a little forward by the arms
  rot(bn.Spine, -0.05, 0, 0); rot(bn.Spine02 || bn.Spine2, 0.06, 0, 0);
  const sides = [['Left', 1], ['Right', -1]].map(([n]) => { const A = bn[n + 'Arm'], F = bn[n + 'ForeArm'], H = bn[n + 'Hand']; return { n, S: bn[n + 'Shoulder'], A, F, H, x: Math.sign(P(A).x) || 1 }; });
  for (const s of sides) aim(s.S, s.A, new V(s.x * 0.8, 0.62, 0.05));
  for (const s of sides) { aim(s.F, s.H, P(s.F).sub(P(s.A))); aim(s.A, s.F, new V(s.x * 0.12, 0, 1)); } // straight arms, first reaching forward: the palms keep facing each other
  const L1 = P(sides[0].A).distanceTo(P(sides[0].F)), L2 = P(sides[0].F).distanceTo(P(sides[0].H)), mid = P(sides[0].A).add(P(sides[1].A)).multiplyScalar(0.5), half = Math.abs(P(sides[0].A).x - mid.x), rw = 0.034;
  const reach = (L1 + L2) * 0.965, up = Math.sqrt(reach * reach - (half - rw) ** 2), W = new V(mid.x, mid.y + up, mid.z + 0.05); // where the wrists are tied together
  for (const s of sides) { const a = P(s.A), w = new V(W.x + s.x * rw, W.y, W.z), d = w.clone().sub(a), l = Math.min(d.length(), (L1 + L2) * 0.999), u = d.clone().normalize(), ca = (L1 * L1 + l * l - L2 * L2) / (2 * L1 * l);
    const pole = new V(s.x, 0, 0.55).addScaledVector(u, -u.dot(new V(s.x, 0, 0.55))).normalize(), e = a.clone().addScaledVector(u, L1 * ca).addScaledVector(pole, L1 * Math.sqrt(Math.max(0, 1 - ca * ca)));
    aim(s.A, s.F, e.sub(a)); aim(s.F, s.H, w.sub(P(s.F)));
    // the hand: tip = the way it pointed before, carried along; loose above the rope, leaning over the other one
    const tip = s.H.children.find(o => o.isBone) || null; if (tip) aim(s.H, tip, new V(-s.x * 0.16, 1, 0.3)); }
  // the head has sunk between the arms
  rot(nk, head[0] * 0.45, head[1] * 0.4, 0); rot(bn.Head, head[0] * 0.55, head[1] * 0.6, head[2]);
  // the legs hang: a little back, one knee more bent, toes to the ground
  for (const [n, k] of [['Left', 0], ['Right', 1]]) { const U = bn[n + 'UpLeg'], K = bn[n + 'Leg'], F = bn[n + 'Foot'], T = bn[n + 'ToeBase'], x = Math.sign(P(U).x - P(bn.Hips).x) || 1, cx = P(bn.Hips).x, tie = 0.05; // the ankles are tied side by side
    const u = P(U), l1 = u.distanceTo(P(K)), l2 = P(K).distanceTo(P(F)), L = l1 + l2; aim(U, K, new V((cx + x * tie - u.x) / L, -1, 0.06)); aim(K, F, new V((cx + x * tie - P(K).x) / l2, -1, -0.2 - k * 0.03)); aim(F, T, new V(x * 0.05, -0.86, 0.5)); }
  pivot.updateMatrixWorld(true); if (cut) g.traverse(o => { if (o.isSkinnedMesh) trim(THREE, o); });
  const WW = P(sides[0].H).add(P(sides[1].H)).multiplyScalar(0.5), dy = barY - wristY; body.position.set(-WW.x, -dy - WW.y, -WW.z);
  // one rope: twice round the bar, down in two strands, five turns round both wrists, a loose end; and a turn round the ankles
  const tube = (pts, r, n = 40) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 6), ropeM); m.castShadow = true; return m; };
  const coil = (cx, cy, cz, ax, az, turns, step, r) => { const p = []; for (let i = 0; i <= turns * 14; i++) { const a = i / 14 * Math.PI * 2; p.push(new V(cx + Math.cos(a) * ax, cy + (i / 14 - turns / 2) * step, cz + Math.sin(a) * az)); } return tube(p, r, turns * 22); };
  { const p = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 5; p.push(new V((i / 40 - 0.5) * 0.09, Math.cos(a) * 0.078, Math.sin(a) * 0.078)); } pivot.add(tube(p, 0.012, 70)); }
  pivot.add(tube([new V(-0.02, -0.06, 0.03), new V(-0.012, -dy * 0.5, 0.012), new V(-0.02, -dy + 0.02, 0.02)], 0.011), tube([new V(0.03, -0.06, -0.03), new V(0.012, -dy * 0.45, -0.008), new V(0.018, -dy + 0.02, -0.02)], 0.011), coil(0, -dy - 0.015, 0, 0.074, 0.05, 5, 0.019, 0.0105));
  pivot.add(tube([new V(0.05, -dy - 0.05, 0.045), new V(0.085, -dy - 0.13, 0.06), new V(0.075, -dy - 0.26, 0.055)], 0.009, 14));
  pivot.updateMatrixWorld(true); { const l = bn.LeftFoot && pivot.worldToLocal(bn.LeftFoot.getWorldPosition(new V())), r = bn.RightFoot && pivot.worldToLocal(bn.RightFoot.getWorldPosition(new V())); if (l && r) { const h = Math.hypot(l.x - r.x, l.z - r.z) / 2, c = coil(0, 0, 0, h + ank[0], ank[1], 4, 0.016, 0.01), w = new THREE.Group(); w.add(c); w.position.set((l.x + r.x) / 2, (l.y + r.y) / 2 + 0.035, (l.z + r.z) / 2 + 0.004); w.rotation.y = -Math.atan2(l.z - r.z, l.x - r.x); pivot.add(w); } /* the loop lies along the line between the two ankles */ }
  // still alive: breathing, a slow swing from the bar, a slight turn on the rope, the head lifting now and then, the legs following late
  const keep = [bn.Spine01 || bn.Spine1, bn.Head, bn.LeftUpLeg, bn.RightUpLeg, nk].map(b => b && [b, b.quaternion.clone()]); let t = seed * 3.7;
  const tick = dt => { t += dt; pivot.rotation.set(Math.sin(t * 1.35 + seed) * 0.022, Math.sin(t * 0.43 + seed * 2) * 0.1, Math.sin(t * 1.1 + seed * 1.7) * 0.03); for (const k of keep) if (k) k[0].quaternion.copy(k[1]); pivot.updateMatrixWorld(true);
    const lift = Math.max(0, Math.sin(t * 0.55 + seed * 2.4)) ** 3; rot(keep[0] && keep[0][0], Math.sin(t * 1.9) * 0.012, 0, 0); rot(bn.Head, -lift * 0.26, 0, 0); for (const [i, s] of [[2, 1], [3, -1]]) rot(keep[i] && keep[i][0], Math.sin(t * 1.35 + seed - 0.9) * 0.05, 0, s * Math.sin(t * 0.8) * 0.008); };
  tick(0); return { pivot, body, bones: bn, tick, head: bn.Head };
}

// a sitting captive's two wrists, tied together: the rope mesh becomes four turns round both of them
export function tieWrists(THREE, rope, R, f) { const V = THREE.Vector3, bn = R.bn; if (!bn.LeftHand || !bn.RightHand) return; 
  // his back and arms hold still from here on (only the head moves), so the hands stay inside the rope while he talks
  if (R.sitQ) for (const n in bn) if (/^(Hips|Spine|Left(Shoulder|Hand)|Right(Shoulder|Hand))/.test(n) && !R.sitQ.some(q => q[0] === bn[n])) R.sitQ.push([bn[n], bn[n].quaternion.clone()]);
  f.updateMatrixWorld(true);
  // one rope: four turns round the left wrist, across, four turns round the right. Each cuff follows its own forearm, so it stays on the skin however the arms cross
  const P = b => f.worldToLocal(b.getWorldPosition(new V())), p = [], T = 4, st = 0.013, l = P(bn.LeftHand), r = P(bn.RightHand);
  const cuff = (hand, arm, to, back) => { const ax = hand.clone().sub(arm).normalize(), x = to.clone().sub(hand); x.addScaledVector(ax, -x.dot(ax)).normalize(); const z = new V().crossVectors(ax, x), q = [];
    for (let i = 0; i <= T * 12; i++) { const a = i / 12 * Math.PI * 2; q.push(hand.clone().addScaledVector(ax, (i / 12 - T / 2) * st - 0.034).addScaledVector(x, Math.cos(a) * 0.04).addScaledVector(z, Math.sin(a) * 0.034)); }
    p.push(...(back ? q.reverse() : q)); };
  cuff(l, P(bn.LeftForeArm), r, false); cuff(r, P(bn.RightForeArm), l, true);
  rope.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), p.length * 2, 0.007, 5); rope.position.set(0, 0, 0); rope.quaternion.identity(); rope.scale.setScalar(1); }
