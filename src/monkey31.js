// The manager of the Sundarban Bank (Dec 24): a rhesus macaque in round glasses, a tie and a bank cap. Model: project files, blender-bank-monkey.
// Every bone of the model rests unturned, so a pose is a short list of plain angles; go(name) glides from one pose to the next.
export function makeMonkey(THREE, gltf) {
  const g = new THREE.Group(), body = gltf.scene, B = {}, rest = {}; g.add(body); body.scale.setScalar(1.18);
  body.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.material.metalness = 0; o.material.roughness = 0.86; o.material.envMapIntensity = 0.6; } else if (o.name) { B[o.name] = o; rest[o.name] = o.position.clone(); } });
  const std = o => new THREE.MeshStandardMaterial(o), add = (b, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m), r = AT[b]; o.position.set(x - r[0], y - r[1], z - r[2]); o.rotation.set(rx, ry, rz); o.castShadow = true; B[b].add(o); return o; };
  const AT = { head: [0, 0.645, 0.025], chest: [0, 0.54, 0.01] };
  // eyes: brown, with a wet shine; lids that blink
  const lids = []; { const wh = std({ color: '#2a1408', roughness: 0.1 }), ir = std({ color: '#a5601c', roughness: 0.12, emissive: '#3a1c04' }), pu = std({ color: '#050302', roughness: 0.05 }), lid = std({ color: '#a8654f', roughness: 0.8 }), sh = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    for (const s of [-1, 1]) { const x = s * 0.0305, y = 0.7135; add('head', new THREE.SphereGeometry(0.0148, 18, 14), wh, x, y, 0.097); add('head', new THREE.SphereGeometry(0.0098, 16, 12), ir, x - s * 0.0008, y, 0.1035); add('head', new THREE.SphereGeometry(0.0056, 12, 10), pu, x - s * 0.001, y, 0.1084); add('head', new THREE.SphereGeometry(0.0015, 8, 6), sh, x + 0.003, y + 0.0036, 0.1128);
      const l = add('head', new THREE.SphereGeometry(0.0162, 18, 10, 0, 6.283, 0, 1.5), lid, x, y, 0.097, -0.35); lids.push(l); } }
  // round gold glasses, too big for him
  const specs = new THREE.Group(); { const gold = std({ color: '#d9ab45', metalness: 0.85, roughness: 0.28 }), gl = std({ color: '#dfeaf2', transparent: true, opacity: 0.16, roughness: 0.03, depthWrite: false }), r = AT.head; specs.position.set(-r[0], 0.712 - r[1], 0.139 - r[2]); specs.rotation.x = 0.08; B.head.add(specs);
    for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.0285, 0.0024, 8, 32), gold); t.position.set(s * 0.034, 0, 0); t.rotation.y = s * 0.16; const c = new THREE.Mesh(new THREE.CircleGeometry(0.028, 28), gl); c.position.copy(t.position); c.rotation.copy(t.rotation); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.0017, 0.0017, 0.082, 6).rotateX(Math.PI / 2), gold); a.position.set(s * 0.068, 0.004, -0.044); a.rotation.y = s * 0.18; specs.add(t, c, a); }
    const b = new THREE.Mesh(new THREE.TorusGeometry(0.0075, 0.002, 6, 12, Math.PI), gold); specs.add(b); }
  // the tie and the cap of the bank
  { const red = std({ color: '#b3201f', roughness: 0.6, side: THREE.DoubleSide }); { const G = new THREE.PlaneGeometry(1, 1, 2, 10), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const v = 0.5 - a.getY(i), w = v < 0.85 ? 0.009 + v * 0.017 : 0.0235 * (1 - v) / 0.15; a.setXYZ(i, a.getX(i) * 2 * w, -v * 0.17, Math.sin(Math.min(1, v * 1.25) * 1.57) * 0.05 - Math.abs(a.getX(i)) * 0.008); } G.computeVertexNormals(); add('chest', G, red, 0, 0.592, 0.099); } add('chest', new THREE.CylinderGeometry(0.016, 0.01, 0.02, 4, 1).rotateY(Math.PI / 4), red, 0, 0.6, 0.099); { const c = add('chest', new THREE.TorusGeometry(0.063, 0.011, 8, 28).rotateX(Math.PI / 2), std({ color: '#efeade', roughness: 0.8 }), 0, 0.612, 0.022, 0.28); c.scale.z = 1.18; }
    const navy = std({ color: '#1f3358', roughness: 0.75 }), br = std({ color: '#d8a93e', metalness: 0.7, roughness: 0.35 }); add('head', new THREE.CylinderGeometry(0.08, 0.072, 0.075, 26), navy, 0, 0.796, 0.02, -0.1); add('head', new THREE.CylinderGeometry(0.0765, 0.0765, 0.012, 26), br, 0, 0.785, 0.021, -0.1); const v = add('head', new THREE.CylinderGeometry(0.066, 0.066, 0.005, 26, 1, false, -1.25, 2.5), std({ color: '#10141c', roughness: 0.3 }), 0, 0.778, 0.05, 0.2); v.scale.z = 1.12; add('head', new THREE.SphereGeometry(0.011, 10, 8), br, 0, 0.812, 0.098); }
  // poses: bone -> [x, y, z]; L is his left (+x). Not named = straight. y / tip move the whole body
  const P = {
    stand: { armL: [-0.2, 0, -0.1], armR: [-0.2, 0, 0.1], foreL: [-0.5, 0, 0], foreR: [-0.5, 0, 0], legL: [-0.25, 0, 0], legR: [-0.25, 0, 0], shinL: [0.4, 0, 0], shinR: [0.4, 0, 0], footL: [-0.15, 0, 0], footR: [-0.15, 0, 0], tail2: [0.3, 0, 0] },
    sit: { y: -0.235, legL: [-1.75, 0.3, 0], legR: [-1.75, -0.3, 0], shinL: [2.0, 0, 0], shinR: [2.0, 0, 0], footL: [-0.25, 0, 0], footR: [-0.25, 0, 0], armL: [-0.75, 0, -0.25], armR: [-0.75, 0, 0.25], foreL: [-0.85, 0, -0.5], foreR: [-0.85, 0, 0.5], spine: [0.08, 0, 0] },
    ask: { y: -0.235, legL: [-1.75, 0.3, 0], legR: [-1.75, -0.3, 0], shinL: [2.0, 0, 0], shinR: [2.0, 0, 0], footL: [-0.25, 0, 0], footR: [-0.25, 0, 0], armL: [-0.75, 0, -0.25], armR: [-1.5, 0, 0.1], foreL: [-0.85, 0, -0.5], foreR: [-0.75, 0, 0.2], spine: [0.22, 0, 0], head: [-0.12, 0, 0.12] },
    snatch: { spine: [0.35, 0, 0], armL: [-1.4, 0, -0.35], armR: [-1.4, 0, 0.35], foreL: [-0.5, 0, 0], foreR: [-0.5, 0, 0], legL: [-0.5, 0, 0], legR: [-0.5, 0, 0], shinL: [0.8, 0, 0], shinR: [0.8, 0, 0], head: [-0.2, 0, 0] },
    run: { spine: [0.3, 0, 0], armL: [-2.5, 0, 0.2], armR: [-2.5, 0, -0.2], foreL: [-0.9, 0, 0], foreR: [-0.9, 0, 0], head: [-0.25, 0, 0], tail1: [0.5, 0, 0], tail2: [0.4, 0, 0] },
    climb: { spine: [0.1, 0, 0], armL: [-2.3, 0, -0.2], armR: [-2.3, 0, 0.2], foreL: [-0.6, 0, -0.5], foreR: [-0.6, 0, 0.5], legL: [-1.3, 0.5, 0], legR: [-1.3, -0.5, 0], shinL: [1.6, 0, 0], shinR: [1.6, 0, 0], head: [-0.3, 0, 0], tail2: [0.4, 0, 0] },
    faint: { y: 0.1, tip: -1.5, armL: [-0.4, 0, 1.2], armR: [-0.4, 0, -1.2], foreL: [-0.3, 0, 0], foreR: [-0.3, 0, 0], legL: [-1.0, 0.3, 0], legR: [-0.6, -0.3, 0], shinL: [0.7, 0, 0], shinR: [0.4, 0, 0], head: [-0.2, 0.3, 0], jaw: [0.35, 0, 0] },
    eat: { y: -0.235, legL: [-1.75, 0.4, 0], legR: [-1.75, -0.4, 0], shinL: [2.0, 0, 0], shinR: [2.0, 0, 0], footL: [-0.25, 0, 0], footR: [-0.25, 0, 0], armL: [-0.7, 0, 0.1], armR: [-0.95, 0, 0.1], foreL: [-0.7, 0, -0.2], foreR: [-1.75, 0, 0.5], spine: [0.12, 0, 0] }
  }, NOW = {}, keys = Object.keys(rest), cur = { y: 0, tip: 0 }; for (const k of keys) NOW[k] = [0, 0, 0];
  const M = { g, B, specs, pose: 'sit', look: [0, 0], talk: 0, t: 0, phase: 0, stamp: 0, blink: 2 };
  M.set = n => { M.pose = n; const p = P[n]; cur.y = p.y || 0; cur.tip = p.tip || 0; for (const k of keys) NOW[k] = [...(p[k] || [0, 0, 0])]; };
  M.go = n => { M.pose = n; };
  M.update = dt => { const p = P[M.pose], t = M.t += dt, k = 1 - Math.exp(-dt * (M.pose === 'faint' ? 7 : 9)); cur.y += ((p.y || 0) - cur.y) * k; cur.tip += ((p.tip || 0) - cur.tip) * k; const s = Math.sin;
    M.phase += dt * (M.pose === 'run' ? 15 : M.pose === 'climb' ? 12 : 0); const ph = M.phase; M.lk = M.lk || [0, 0]; for (const i of [0, 1]) M.lk[i] += (M.look[i] - M.lk[i]) * (1 - Math.exp(-dt * 11));
    for (const n of keys) { const w = p[n] || [0, 0, 0], N = NOW[n]; for (let i = 0; i < 3; i++) N[i] += (w[i] - N[i]) * k; let [x, y, z] = N;
      if (n === 'head') { x += M.lk[1] + s(t * 1.3) * 0.02; y += M.lk[0]; z += s(t * 0.9) * 0.03; } if (n === 'neck') y += M.lk[0] * 0.35; if (n === 'chest') x += s(t * 2.6) * 0.02;
      if (n === 'jaw') x += (M.talk > 0 ? Math.max(0, s(t * 21)) * 0.3 : 0) + (M.pose === 'eat' ? Math.max(0, s(t * 8)) * 0.22 : 0);
      if (n[0] === 't') { const i = +n[4]; y += s(t * 1.7 - i * 0.7) * 0.14; x += s(t * 1.1 - i * 0.6) * 0.08; }
      if (M.pose === 'run') { if (n === 'legL') x += s(ph) * 0.95 - 0.35; if (n === 'legR') x -= s(ph) * 0.95 + 0.35; if (n === 'shinL') x += 0.5 + Math.max(0, s(ph + 1.2)) * 1.1; if (n === 'shinR') x += 0.5 + Math.max(0, -s(ph + 1.2)) * 1.1; if (n === 'spine') z += s(ph) * 0.1; }
      if (M.pose === 'climb') { const q = s(ph) * 0.4; if (n === 'armL' || n === 'legR') x += q; if (n === 'armR' || n === 'legL') x -= q; }
      if (M.stamp > 0 && (n === 'armR' || n === 'foreR')) { const u = 1 - M.stamp, d = u < 0.45 ? -s(u / 0.45 * 1.57) : u < 0.6 ? -1 + (u - 0.45) / 0.15 * 1.5 : 0.5 * (1 - (u - 0.6) / 0.4); if (n === 'armR') x += d * 1.1; else x += d * 0.3; }
      B[n].rotation.set(x, y, z); }
    if (M.talk > 0) M.talk -= dt; if (M.stamp > 0) M.stamp = Math.max(0, M.stamp - dt / 0.75);
    if ((M.blink -= dt) < -0.14) M.blink = 1.5 + Math.random() * 3; const shut = M.pose === 'faint' ? 1 : M.blink < 0 ? 1 : 0; for (const l of lids) l.rotation.x += ((shut ? 1.05 : -0.35) - l.rotation.x) * Math.min(1, dt * 30);
    body.position.y = cur.y * 1.18 + (M.pose === 'run' ? Math.abs(s(ph)) * 0.05 : 0); body.rotation.x = cur.tip; };
  M.set('sit'); return M;
}
