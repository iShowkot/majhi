// Dec 23: the "shallow" engine on the stern, a one-cylinder diesel as bolted onto country boats all over the delta.
// Two meshes: everything that stands still, and the flywheel (wheel), which turns while it runs.
export function makeEngine(THREE) {
  let sd = 90211; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#e9e6e0'; x.fillRect(0, 0, 256, 256); // worn paint: oil streaks, chips, soot
    for (let k = 0; k < 260; k++) { x.fillStyle = `rgba(30,22,14,${0.03 + rn() * 0.12})`; const a = rn() * 256, b = rn() * 256; x.beginPath(); x.ellipse(a, b, 2 + rn() * 14, 1 + rn() * 9, rn() * 3, 0, 7); x.fill(); }
    for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(28,18,10,${0.1 + rn() * 0.2})`; x.fillRect(rn() * 256, rn() * 200, 1 + rn() * 2, 14 + rn() * 60); }
    for (let k = 0; k < 90; k++) { x.fillStyle = rn() < 0.6 ? 'rgba(96,58,34,.6)' : 'rgba(255,250,240,.35)'; x.fillRect(rn() * 256, rn() * 256, 1 + rn() * 4, 1 + rn() * 3); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; })();
  const mat = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.56, metalness: 0.35 });
  const kit = () => { const P = [], N = [], U = [], C = [], c = new THREE.Color(); return { add(geo, hex, x = 0, y = 0, z = 0) { const g = geo.index ? geo.toNonIndexed() : geo; g.translate(x, y, z); const p = g.attributes.position, n = g.attributes.normal; c.set(hex);
      for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)); P.push(X, Y, Z); N.push(n.getX(i), n.getY(i), n.getZ(i)); if (nx > 0.7) U.push(Z * 2.4, Y * 2.4); else if (ny > 0.7) U.push(X * 2.4, Z * 2.4); else U.push(X * 2.4, Y * 2.4); C.push(c.r, c.g, c.b); } },
    mesh() { const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); B.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); B.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); B.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const m = new THREE.Mesh(B, mat); m.castShadow = m.receiveShadow = true; return m; } }; };
  const rbox = (w, h, d, r = 0.018) => { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); return new THREE.ExtrudeGeometry(s, { depth: d - 0.016, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 4 }).translate(0, 0, -d / 2 + 0.008); };
  const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n), X = Math.PI / 2;
  const GREEN = '#3d7350', DARK = '#33363a', RED = '#a8322a', STEEL = '#9a9a94', RUST = '#8a5a3c', WOOD = '#7a6248', E = kit();
  for (const x of [-0.1, 0.1]) E.add(new THREE.BoxGeometry(0.05, 0.05, 0.52), WOOD, x, -0.015, 0); // bearers across the stern
  E.add(rbox(0.21, 0.19, 0.26), GREEN, 0, 0.12, 0.03); // crankcase
  E.add(rbox(0.16, 0.14, 0.12), GREEN, 0, 0.13, -0.15); // cylinder, lying forward
  for (let k = 0; k < 5; k++) E.add(rbox(0.185, 0.165, 0.009, 0.02), GREEN, 0, 0.13, -0.115 - k * 0.021); // cooling fins
  E.add(rbox(0.15, 0.13, 0.05), DARK, 0, 0.13, -0.235); // head
  for (const x of [-0.055, 0.055]) for (const y of [0.085, 0.175]) E.add(cyl(0.011, 0.011, 0.02, 6).rotateX(X), STEEL, x, y, -0.267);
  E.add(cyl(0.075, 0.075, 0.02, 20).rotateZ(X), DARK, 0.115, 0.12, 0.05); for (let k = 0; k < 6; k++) E.add(cyl(0.008, 0.008, 0.014, 6).rotateZ(X), STEEL, 0.128, 0.12 + Math.sin(k * 1.047) * 0.062, 0.05 + Math.cos(k * 1.047) * 0.062); // side cover and bolts
  E.add(rbox(0.13, 0.1, 0.25, 0.04), RED, -0.01, 0.285, 0.03); // fuel tank
  for (const z of [-0.05, 0.11]) E.add(rbox(0.138, 0.108, 0.014, 0.042), DARK, -0.01, 0.285, z); // straps
  E.add(cyl(0.022, 0.024, 0.025, 12), STEEL, -0.01, 0.35, 0.06);
  E.add(cyl(0.016, 0.016, 0.1, 10), RUST, 0.075, 0.27, -0.16); E.add(cyl(0.036, 0.036, 0.13, 16), RUST, 0.075, 0.385, -0.16); for (const y of [0.32, 0.45]) E.add(cyl(0.026, 0.037, 0.02, 16).rotateX(y > 0.4 ? 0 : Math.PI), RUST, 0.075, y, -0.16); // exhaust and its can
  E.add(cyl(0.013, 0.013, 0.1, 8), RUST, 0.075, 0.5, -0.16); E.add(cyl(0.013, 0.013, 0.06, 8).rotateX(0.9), RUST, 0.075, 0.56, -0.14);
  E.add(cyl(0.045, 0.045, 0.085, 18), DARK, -0.06, 0.27, -0.17); E.add(cyl(0.052, 0.052, 0.012, 18), STEEL, -0.06, 0.318, -0.17); // air filter
  const pipe = pts => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 14, 0.0055, 5); E.add(pipe([[0.05, 0.25, 0.1], [0.115, 0.23, 0.05], [0.12, 0.2, -0.08], [0.07, 0.17, -0.22]]), '#b98a4a'); // copper fuel line
  E.add(cyl(0.018, 0.018, 2.4, 8).rotateX(X + 0.33), STEEL, 0, -0.29, 1.3); E.add(cyl(0.032, 0.032, 0.1, 12).rotateX(X + 0.33), DARK, 0, 0.07, 0.21); // propeller shaft and coupling
  const g = new THREE.Group(); g.add(E.mesh());
  const W = kit(); W.add(new THREE.LatheGeometry([[0.1, -0.02], [0.128, -0.022], [0.132, -0.018], [0.132, -0.008], [0.12, 0], [0.132, 0.008], [0.132, 0.018], [0.128, 0.022], [0.1, 0.02], [0.1, -0.02]].map(p => new THREE.Vector2(...p)), 32).rotateZ(X), DARK); // rim with its belt groove
  W.add(cyl(0.03, 0.03, 0.06, 14).rotateZ(X), STEEL); for (let k = 0; k < 5; k++) W.add(new THREE.BoxGeometry(0.018, 0.085, 0.028).translate(0, 0.063, 0).rotateX(k * Math.PI * 0.4), DARK);
  W.add(cyl(0.009, 0.009, 0.05, 8).rotateZ(X), RED, -0.035, 0.072, 0); // starting handle
  const wheel = W.mesh(); wheel.position.set(-0.155, 0.135, 0.05); g.add(wheel); return { g, wheel };
}
