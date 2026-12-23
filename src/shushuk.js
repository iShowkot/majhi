// Dec 24 (Shawon: "Go"): the shushuk, the blind Ganges river dolphin of these rivers. Modelled in Blender, 4,300 triangles, one draw, 97 KB.
// Nobody sees much of a shushuk: the long beak breaks the water, the forehead and a short breath ("shu-shuk", hence the name), the back rolls over
// and it is gone, all in about two seconds. The body follows one curve through the water, each joint a little later than the one before it.
// The model has its nose along +x and is 2.45 m long. createShushuk(...) -> { ready, show(x, z, dx, dz, o), tick(dt, B), update(dt, tide) }
const TAU = Math.PI * 2, V = 2.3, PEAK = 0.13, DEEP = 1.15, WIDE = 1.2, S0 = -4.2, S1 = 4.4; // speed (m/s), height of the spine at the top, depth of the swim, width of the hump
const hump = s => -DEEP + (PEAK + DEEP) * Math.exp(-(s / WIDE) * (s / WIDE)); // height of the spine over the water, s metres along the way
const SPINE = [['tail1', 0.12, -0.12], ['tail2', -0.12, -0.36], ['tail3', -0.36, -0.58], ['tail4', -0.58, -0.78], ['tail5', -0.78, -0.98], ['tail6', -0.98, -1.22]], NECK = [['chest', 0.12, 0.38], ['neck', 0.38, 0.6], ['head', 0.6, 1.26]];

export function createShushuk({ THREE, scene, bankD, clone, load, sfx }) {
  const Z = new THREE.Vector3(0, 0, 1), q = new THREE.Quaternion(), pool = [], up = m => { m.userData.noGround = true; m.frustumCulled = false; return m; };
  let src = null, wait = 30 + Math.random() * 40;
  load(g => { src = g; src.scene.traverse(o => { if (o.isMesh) { o.material.color.setRGB(1.62, 1.44, 1.2); o.material.roughness = 0.34; } }); for (let i = 0; i < 2; i++) pool.push(make()); window.warmObj && window.warmObj(clone(src.scene)); });
  const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), r = x.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 0, 64, 64, 64); // three soft ripples, the outer one brightest
    for (const [p, a] of [[0, 0], [0.42, 0], [0.5, 0.22], [0.57, 0], [0.66, 0], [0.75, 0.5], [0.82, 0.05], [0.9, 0.9], [0.95, 0.25], [1, 0]]) r.addColorStop(p, `rgba(255,255,255,${a})`); x.fillStyle = r; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const ringG = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const cloud = (n, size, op) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const m = up(new THREE.Points(g, new THREE.PointsMaterial({ color: '#dfe8ea', map: puffTex, size, transparent: true, opacity: 0, depthWrite: false }))); m.visible = false; scene.add(m); return { m, n, op, v: new Float32Array(n * 3), t: 9 }; };
  function make() { const g = new THREE.Group(), inner = clone(src.scene), J = {}; g.add(inner); inner.updateMatrixWorld(true);
    inner.traverse(o => { if (o.isMesh) up(o); });
    for (const [n] of [...SPINE, ...NECK, ['flipper.L'], ['flipper.R']]) { const b = inner.getObjectByName(n) || inner.getObjectByName(n.replace('.', '')); if (!b) continue; b.parent.getWorldQuaternion(q); J[n] = { b, bind: b.quaternion.clone(), z: Z.clone().applyQuaternion(q.invert()).normalize() }; }
    g.visible = false; scene.add(g);
    const rings = [0, 1, 2, 3].map(() => { const m = up(new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: '#dfe6ea', map: ringTex, transparent: true, opacity: 0, depthWrite: false }))); m.visible = false; scene.add(m); return { m, t: 9 }; });
    return { g, J, rings, ri: 0, drops: cloud(34, 0.075, 0.8), mist: cloud(22, 0.34, 0.2), on: false }; }
  const bend = (D, n, a) => { const j = D.J[n]; if (!j) return; q.setFromAxisAngle(j.z, a); j.b.quaternion.copy(j.bind).premultiply(q); };
  const ring = (D, x, z, k) => { const r = D.rings[D.ri++ % 4]; r.t = 0; r.k = k; r.m.position.set(x, 0, z); r.m.visible = true; };
  function burst(C, x, y, z, side, rise, dx, dz) { const P = C.m.geometry.attributes.position; for (let i = 0; i < C.n; i++) { const a = Math.random() * TAU, r = Math.random() * side; P.setXYZ(i, x + Math.cos(a) * 0.07, y, z + Math.sin(a) * 0.07); C.v[i * 3] = Math.cos(a) * r + dx; C.v[i * 3 + 1] = rise * (0.35 + Math.random() * 0.65); C.v[i * 3 + 2] = Math.sin(a) * r + dz; } P.needsUpdate = true; C.t = 0; C.m.visible = true; }

  // one dolphin comes up at (x, z) heading (dx, dz): o.times rolls, o.delay seconds from now, o.size
  function show(x, z, dx, dz, { times = 1, delay = 0, size = 1 } = {}) { const D = pool.find(p => !p.on); if (!D) return false; const l = Math.hypot(dx, dz) || 1;
    Object.assign(D, { on: true, x, z, dx: dx / l, dz: dz / l, t: -delay, left: times, size, blown: false, broke: false, shut: false, turn: (Math.random() - 0.5) * 0.25 }); D.g.scale.setScalar(size); return true; }

  // now and then, on open water, a pair or a single one crosses ahead of the boat
  function tick(dt, B) { if (!src || (wait -= dt) > 0) return; const f = [-Math.sin(B.psi), -Math.cos(B.psi)];
    for (let k = 0; k < 8; k++) { const sd = Math.random() < 0.5 ? 1 : -1, r = 6 + Math.random() * 7, off = sd * (4.5 + Math.random() * 3), x = B.x + f[0] * r - f[1] * off, z = B.z + f[1] * r + f[0] * off, a = B.psi + sd * (0.5 + Math.random() * 0.9), dx = -Math.sin(a), dz = -Math.cos(a);
      let ok = true; for (let s = -5; s <= 18 && ok; s += 2) ok = bankD(x + dx * s, z + dz * s) < -4.5; if (!ok) continue;
      const two = Math.random() < 0.45; show(x, z, dx, dz, { times: 2 }); if (two) show(x - dz * 1.7 - dx * 1.2, z + dx * 1.7 - dz * 1.2, dx, dz, { times: 2, delay: 0.7, size: 0.72 }); // a mother and her young one
      wait = 80 + Math.random() * 100; return; }
    wait = 6; } // narrow water here: look again soon

  function update(dt, tide) { for (const D of pool) {
      for (const r of D.rings) if (r.m.visible) { r.t += dt; const k = r.t / 2.6; r.m.scale.setScalar(D.size * (0.25 + k * 2.3) * r.k); r.m.material.opacity = 0.42 * (1 - k) * (1 - k); r.m.position.y = tide + 0.03; if (k >= 1) r.m.visible = false; }
      for (const C of [D.drops, D.mist]) if (C.m.visible) { C.t += dt; const wet = C === D.drops, P = C.m.geometry.attributes.position, drag = Math.exp(-dt * 2.6); for (let i = 0; i < C.n; i++) { if (wet) C.v[i * 3 + 1] -= 9.8 * dt; else { C.v[i * 3] *= drag; C.v[i * 3 + 1] *= drag; C.v[i * 3 + 2] *= drag; } P.setXYZ(i, P.getX(i) + C.v[i * 3] * dt, Math.max(tide, P.getY(i) + C.v[i * 3 + 1] * dt), P.getZ(i) + C.v[i * 3 + 2] * dt); } P.needsUpdate = true; const k = C.t / (wet ? 0.75 : 1.3); C.m.material.opacity = C.op * Math.max(0, 1 - k); if (k >= 1) C.m.visible = false; }
      if (!D.on) continue; D.t += dt; if (D.t < 0) continue;
      const s = S0 + V * D.t, k = D.size, H = d => hump(s + d); D.g.visible = s > -3.6 && s < 3.4;
      if (D.g.visible) { const wx = D.x + D.dx * s * k, wz = D.z + D.dz * s * k; D.g.position.set(wx, tide + H(0) * k, wz);
        const slope = (a, b) => Math.atan2(H(Math.max(a, b)) - H(Math.min(a, b)), Math.abs(a - b)), p0 = slope(-0.12, 0.38); D.g.rotation.set(0, Math.atan2(-D.dz, D.dx), 0); D.g.rotateX(D.turn); D.g.rotateZ(p0);
        let p = p0; SPINE.forEach(([n, a, b], i) => { const w = slope(a, b) + Math.sin(D.t * 6.5 - i * 0.55) * 0.05 * i, c = Math.max(-0.42, Math.min(0.42, w - p)); bend(D, n, c); p += c; });
        const lift = Math.exp(-(s + 1.0) * (s + 1.0) / 0.5) * 0.2; p = p0; for (const [n, a, b] of NECK) { const c = Math.max(-0.28, Math.min(0.28, (slope(a, b) - p) * 0.8)) + lift; bend(D, n, c); p += c; }
        const fl = Math.sin(D.t * 3) * 0.12; bend(D, 'flipper.L', fl); bend(D, 'flipper.R', fl);
        const at = d => [wx + D.dx * d * k, wz + D.dz * d * k];
        if (!D.broke && H(1.1) > -0.02) { D.broke = true; const [x, z] = at(1.1); ring(D, x, z, 0.8); burst(D.drops, x, tide + 0.04, z, 0.5, 1.5, D.dx * 0.8, D.dz * 0.8); sfx.splash && sfx.splash(0.12); }
        if (!D.blown && H(0.66) > -0.02) { D.blown = true; const [x, z] = at(0.66); burst(D.mist, x, tide + 0.28 * k, z, 0.35, 1.7, D.dx * 0.6, D.dz * 0.6); sfx.blow && sfx.blow(k); ring(D, x, z, 1); }
        if (!D.shut && s > 0.9) { D.shut = true; const [x, z] = at(-0.6); ring(D, x, z, 1.25); } }
      if (s > S1) { D.g.visible = false; if (--D.left > 0) { D.x += D.dx * (S1 - S0 + 0.6) * k * 0.8; D.z += D.dz * (S1 - S0 + 0.6) * k * 0.8; D.t = -1.6 - Math.random() * 1.2; D.blown = D.broke = D.shut = false; if (bankD(D.x + D.dx * 3, D.z + D.dz * 3) > -3) D.on = false; } else D.on = false; } } }

  return { get ready() { return !!src; }, show, tick, update, pool, soon() { wait = 0; } };
}
