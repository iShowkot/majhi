// Birds of the khals (Dec 20, Shawon: "the birds are still below average").
// Little egrets: in flight the neck folds into an S, the yellow-tipped bill points ahead and the black legs trail;
// two-part wings (arm + hand with separated primaries) beat deep and slow, then glide. Flocks cross the river in
// loose lines; others stand on the mud at the water's edge, pecking, and lift off when the boat comes close.
// At night the egrets roost and a few bats flit low over the water instead.
// createBirds({ THREE, scene, bankD, bankN, height, inTile }) -> { update(dt, t, B, night), list }
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mergeStatic } from './merge.js?v=350';
export function createBirds({ THREE, scene, bankD, bankN, height, inTile }) {
  const lam = o => new THREE.MeshLambertMaterial(o);
  const white = lam({ color: '#f3f0e8', side: THREE.DoubleSide }), whiteS = lam({ color: '#e4e0d4' }), bill = lam({ color: '#1e1c18' }), legM = lam({ color: '#191714' }), feet = lam({ color: '#c9b13a' }), eye = lam({ color: '#e8c840' });
  const batM = lam({ color: '#17130f', side: THREE.DoubleSide });
  const lathe = (pts, seg = 10) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  // body along -z (forward), spindle shaped
  const bodyGeo = lathe([[0.001, 0], [0.05, 0.04], [0.085, 0.14], [0.09, 0.24], [0.075, 0.34], [0.045, 0.42], [0.02, 0.46], [0.001, 0.47]]).rotateX(-Math.PI / 2).translate(0, 0, 0.22);
  const neckGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.02, -0.18), new THREE.Vector3(0, 0.09, -0.24), new THREE.Vector3(0, 0.06, -0.31), new THREE.Vector3(0, 0.09, -0.37)]), 10, 0.028, 6);
  const headGeo = new THREE.SphereGeometry(0.038, 10, 8).scale(0.9, 0.9, 1.25);
  const billGeo = new THREE.ConeGeometry(0.012, 0.13, 6).rotateX(-Math.PI / 2);
  const legGeo = new THREE.CylinderGeometry(0.008, 0.007, 0.34, 4).rotateX(Math.PI / 2).translate(0, 0, 0.17);
  const footGeo = new THREE.ConeGeometry(0.018, 0.06, 4).rotateX(Math.PI / 2);
  const tailGeo = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.05, 0), new THREE.Vector2(0.05, 0), new THREE.Vector2(0.06, 0.1), new THREE.Vector2(0, 0.08), new THREE.Vector2(-0.06, 0.1)])).rotateX(Math.PI / 2);
  // wing in the XZ plane, leading edge toward -z; arm from the shoulder (x 0) to the wrist (x 0.36)
  const armGeo = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, -0.08), new THREE.Vector2(0.36, -0.07), new THREE.Vector2(0.36, 0.13), new THREE.Vector2(0.18, 0.17), new THREE.Vector2(0, 0.15)])).rotateX(Math.PI / 2);
  const handPts = [[0, -0.07], [0.2, -0.06], [0.4, -0.01], [0.46, 0.03]]; // leading edge out to the tip, then the separated primaries back along the trailing edge
  for (let k = 0; k < 5; k++) { const x = 0.44 - k * 0.075, y = 0.06 + k * 0.014; handPts.push([x, y], [x - 0.04, y - 0.014]); }
  handPts.push([0, 0.13]);
  const handGeo = new THREE.ShapeGeometry(new THREE.Shape(handPts.map(([x, y]) => new THREE.Vector2(x, y)))).rotateX(Math.PI / 2);
  function wing(side) { const sh = new THREE.Group(), arm = new THREE.Mesh(armGeo, white), wr = new THREE.Group(), hand = new THREE.Mesh(handGeo, white);
    wr.position.x = 0.36; wr.add(hand); sh.add(arm, wr); sh.scale.set(side * 0.72, 1, 0.8); sh.position.set(0.05 * side, 0.03, -0.05); return { sh, wr }; }
  let eG = null; function egretBody() { const g = new THREE.Group(), body = new THREE.Mesh(bodyGeo, whiteS), neck = new THREE.Mesh(neckGeo, whiteS), head = new THREE.Mesh(headGeo, whiteS);
    head.position.set(0, 0.095, -0.4); const b = new THREE.Mesh(billGeo, bill); b.position.set(0, 0.09, -0.49); const e = new THREE.Mesh(new THREE.SphereGeometry(0.008, 5, 4), eye); e.position.set(0.025, 0.105, -0.41); const e2 = e.clone(); e2.position.x = -0.025;
    const tail = new THREE.Mesh(tailGeo, white); tail.position.set(0, 0.01, 0.17);
    const legs = new THREE.Group(); for (const s of [-1, 1]) { const l = new THREE.Mesh(legGeo, legM); l.position.set(0.018 * s, -0.03, 0.12); l.rotation.x = 0.06; const f = new THREE.Mesh(footGeo, feet); f.position.set(0.018 * s, -0.05, 0.48); legs.add(l, f); }
    g.add(body, neck, head, b, e, e2, tail, legs); mergeStatic(THREE, mergeGeometries, g); eG = g.children.filter(m => m.isMesh).map(m => { m.updateMatrix(); return [m.geometry.clone().applyMatrix4(m.matrix), m.material]; }); return eG; }
  function egret() { const g = new THREE.Group(); for (const [a, m] of eG || egretBody()) g.add(new THREE.Mesh(a, m)); // everything but the wings, joined once and shared by all of them
    const L = wing(1), R = wing(-1); g.add(L.sh, R.sh);
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });
    return { g, L, R, ph: Math.random() * 6.28, rate: 2.4 + Math.random() * 0.5, glide: 0, flapT: 2 + Math.random() * 3 }; }
  // a standing egret: tall S-neck, dagger bill, long black legs, wings folded along the back
  const sBody = lathe([[0.001, 0], [0.06, 0.05], [0.085, 0.15], [0.08, 0.26], [0.05, 0.34], [0.001, 0.36]]).rotateX(-Math.PI / 2 + 0.55).translate(0, 0.52, 0.05);
  const sNeck = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.62, -0.12), new THREE.Vector3(0, 0.76, -0.1), new THREE.Vector3(0, 0.84, -0.17), new THREE.Vector3(0, 0.93, -0.13)]), 12, 0.024, 6);
  function stander() { const g = new THREE.Group(), body = new THREE.Mesh(sBody, whiteS), neck = new THREE.Mesh(sNeck, whiteS), hg = new THREE.Group(), head = new THREE.Mesh(headGeo, whiteS), b = new THREE.Mesh(billGeo, bill);
    hg.position.set(0, 0.95, -0.14); b.position.set(0, -0.005, -0.09); hg.add(head, b); const e = new THREE.Mesh(new THREE.SphereGeometry(0.008, 5, 4), eye); e.position.set(0.025, 0.01, -0.01); hg.add(e);
    for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.007, 0.5, 4).translate(0, 0.25, 0), legM); l.position.set(0.03 * s, 0, 0.02); l.rotation.z = -0.04 * s; const f = new THREE.Mesh(footGeo, feet); f.position.set(0.03 * s, 0.01, -0.02); g.add(l, f); }
    g.add(body, neck, hg); return { g, hg, neck }; }
  function bat() { const g = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5).scale(0.8, 0.7, 1.6), batM);
    const wg = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, -0.04), new THREE.Vector2(0.12, -0.06), new THREE.Vector2(0.25, -0.02), new THREE.Vector2(0.21, 0.05), new THREE.Vector2(0.15, 0.03), new THREE.Vector2(0.1, 0.07), new THREE.Vector2(0.05, 0.04), new THREE.Vector2(0, 0.06)])).rotateX(Math.PI / 2);
    const L = new THREE.Mesh(wg, batM), R = new THREE.Mesh(wg, batM); R.scale.x = -1; g.add(body, L, R); return { g, L, R, ph: Math.random() * 6.28 }; }

  const flocks = [], standers = [], bats = [], list = [];
  const add = o => { scene.add(o); list.push(o); };
  let flockT = 4, standT = 0;
  // a flock enters ahead and to one side and crosses the river in a loose line or V, 8-22 m up, then leaves
  function spawnFlock(B) { const fx = -Math.sin(B.psi), fz = -Math.cos(B.psi), side = Math.random() < 0.5 ? 1 : -1;
    const sx = B.x + fx * (60 + Math.random() * 60) + fz * side * 110, sz = B.z + fz * (60 + Math.random() * 60) - fx * side * 110;
    const ang = Math.atan2(fz * side, -fx * side) + (Math.random() - 0.5) * 0.7; // heading across the river, roughly toward the far side
    const dx = Math.cos(ang), dz = Math.sin(ang), n = 2 + Math.floor(Math.random() * 5), v = Math.random() < 0.5, h = 8 + Math.random() * 14, sp = 7 + Math.random() * 3;
    const F = { birds: [], x: sx, z: sz, dx, dz, h, sp, t: 0 };
    for (let i = 0; i < n; i++) { const E = egret(); const k = Math.ceil(i / 2) * (i % 2 ? 1 : -1); E.ox = v ? k * 1.6 : (Math.random() - 0.5) * 3; E.oz = v ? Math.abs(k) * 1.9 : i * 2.4 + Math.random(); E.oy = (Math.random() - 0.5) * 1.2; E.ph = Math.random() * 6.28; E.g.scale.setScalar(1.15); add(E.g); F.birds.push(E); }
    flocks.push(F); }
  function flap(E, dt, t, speedUp = 0) { // deep downstroke, quicker recovery; arms lead, hands follow; glides between bouts
    E.flapT -= dt; if (E.flapT < 0) { E.glide = E.glide > 0.5 ? 0 : 1; E.flapT = E.glide ? 1.5 + Math.random() * 2.5 : 2.5 + Math.random() * 3.5; } if (speedUp) E.glide = 0;
    E.gk = (E.gk ?? 0) + ((E.glide ? 1 : 0) - (E.gk ?? 0)) * Math.min(1, dt * 2.5);
    E.ph += dt * E.rate * (1 + speedUp) * 6.283; const s = Math.sin(E.ph), w = s - 0.25 * Math.sin(2 * E.ph);
    const a = (0.12 + 0.62 * w) * (1 - E.gk) + 0.06 * E.gk, h = (0.1 + 0.5 * Math.sin(E.ph - 0.9)) * (1 - E.gk) - 0.04 * E.gk;
    for (const W of [E.L, E.R]) { W.sh.rotation.z = a; W.wr.rotation.z = h; W.sh.rotation.y = 0.1 * Math.cos(E.ph) * (1 - E.gk); }
    return -Math.cos(E.ph) * 0.06 * (1 - E.gk); } // body bob
  // standers: placed on the mud just above the water, ahead of the boat
  function placeStander(B) { const fx = -Math.sin(B.psi), fz = -Math.cos(B.psi);
    for (let k = 0; k < 30; k++) { const r = 45 + Math.random() * 90, a = (Math.random() - 0.5) * 1.6, x = B.x + (fx * Math.cos(a) - fz * Math.sin(a)) * r, z = B.z + (fz * Math.cos(a) + fx * Math.sin(a)) * r, d = bankD(x, z);
      if (d > 0.25 && d < 1.4 && inTile(x, z)) { const S = stander(), [nx, nz] = bankN(x, z); S.g.position.set(x, height(x, z), z); S.g.rotation.y = Math.atan2(nx, nz) + (Math.random() - 0.5) * 1.6; S.g.scale.setScalar(0.95 + Math.random() * 0.2); add(S.g); Object.assign(S, { x, z, ph: Math.random() * 20, peck: 0, nx, nz }); standers.push(S); return; } } }
  function takeOff(S, B) { scene.remove(S.g); const E = egret(); E.g.scale.setScalar(1.15); add(E.g);
    let ax = S.nx, az = S.nz; const bx = S.x - B.x, bz = S.z - B.z, bl = Math.hypot(bx, bz) || 1; ax += bx / bl * 0.6; az += bz / bl * 0.6; const l = Math.hypot(ax, az) || 1;
    flocks.push({ birds: [Object.assign(E, { ox: 0, oz: 0, oy: 0, flapT: 4, glide: 0 })], x: S.x, z: S.z, dx: ax / l, dz: az / l, h: height(S.x, S.z) + 0.4, climb: 3.2, sp: 2.5, accel: 3.5, maxSp: 8, t: 0, alarm: 2.5 });
    window.majhiSound && window.majhiSound.egret && window.majhiSound.egret(); }
  for (let k = 0; k < 7; k++) { const b = bat(); b.g.visible = false; add(b.g); bats.push(Object.assign(b, { a: Math.random() * 6.28, r: 8 + Math.random() * 18, h: 2 + Math.random() * 4, w: 0.5 + Math.random() * 0.6 })); }

  function update(dt, t, B, night, tide = 0) {
    // flying flocks (by day, dusk and dawn)
    if (!night && (flockT -= dt) < 0) { flockT = 14 + Math.random() * 22; if (flocks.length < 4) spawnFlock(B); }
    for (let i = flocks.length - 1; i >= 0; i--) { const F = flocks[i]; F.t += dt;
      if (F.accel) { F.sp = Math.min(F.maxSp, F.sp + F.accel * dt); F.h += (F.climb || 0) * dt; if (F.climb) F.climb *= 1 - dt * 0.25; }
      F.x += F.dx * F.sp * dt; F.z += F.dz * F.sp * dt; const yaw = Math.atan2(-F.dx, -F.dz), sway = Math.sin(F.t * 0.35) * 0.6;
      for (const E of F.birds) { const bob = flap(E, dt, t, F.alarm > 0 ? 0.6 : 0); const rx = Math.cos(yaw), rz = -Math.sin(yaw);
        E.g.position.set(F.x + rx * E.ox - Math.sin(yaw) * E.oz * 0 + F.dx * -E.oz, F.h + E.oy + bob + sway * 0.3, F.z + rz * E.ox + F.dz * -E.oz); E.g.rotation.set(F.climb ? -0.25 : 0, yaw, Math.sin(F.t * 0.5 + E.ph) * 0.12); }
      if (F.alarm) F.alarm -= dt;
      if (F.t > 45 || Math.hypot(F.x - B.x, F.z - B.z) > 260) { F.birds.forEach(E => { scene.remove(E.g); list.splice(list.indexOf(E.g), 1); }); flocks.splice(i, 1); } }
    // standers on the mud: keep about five ahead; they peck, look round, and lift off when the boat is close
    if (!night && (standT -= dt) < 0) { standT = 1.5; if (standers.length < 5) placeStander(B); }
    for (let i = standers.length - 1; i >= 0; i--) { const S = standers[i], d = Math.hypot(S.x - B.x, S.z - B.z); S.ph += dt;
      S.peck = Math.max(0, S.peck - dt); if (Math.random() < dt * 0.15) S.peck = 0.9; const pk = S.peck > 0 ? Math.sin((0.9 - S.peck) / 0.9 * Math.PI) : 0;
      S.hg.rotation.x = -pk * 1.1; S.hg.position.y = 0.95 - pk * 0.32; S.hg.position.z = -0.14 - pk * 0.16; S.neck.rotation.x = -pk * 0.35; S.hg.rotation.y = Math.sin(S.ph * 0.7) * 0.5 * (1 - pk);
      S.g.position.y = Math.max(height(S.x, S.z), tide + 0.02);
      if (d < 15 && !night) { standers.splice(i, 1); list.splice(list.indexOf(S.g), 1); takeOff(S, B); }
      else if (d > 200 || night) { scene.remove(S.g); list.splice(list.indexOf(S.g), 1); standers.splice(i, 1); } }
    // bats at night, low and erratic over the water near the boat
    // Dec 31: they keep 7 m from the lens (one that crossed it filled a corner of the picture with a black shape), and none is out in a storm
    const eye = window.majhiDebug && window.majhiDebug.camera.position, out = night && !window._gale;
    for (const b of bats) { b.g.visible = out; if (!out) continue; b.a += dt * b.w * (1 + 0.6 * Math.sin(t * 1.7 + b.ph)); const r = b.r + Math.sin(t * 0.9 + b.ph) * 4;
      b.g.position.set(B.x + Math.cos(b.a) * r, tide + b.h + Math.sin(t * 3.1 + b.ph) * 0.8, B.z + Math.sin(b.a) * r); if (eye) { const p = b.g.position, d = p.distanceTo(eye); if (d < 7) p.sub(eye).multiplyScalar(7 / Math.max(d, 0.01)).add(eye); } b.g.rotation.set(0, -b.a + Math.sin(t * 5 + b.ph) * 0.4, Math.sin(t * 4 + b.ph) * 0.3);
      const f = Math.sin(t * 22 + b.ph) * 0.9; b.L.rotation.z = f; b.R.rotation.z = -f; }
  }
  return { update, list };
}
