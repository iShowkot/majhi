import { makeHurricane } from './lantern.js?v=334';
// The nouka: a Sundarbans plank boat as seen in the khals. Tarred black outside with a painted band and
// bow eyes, raw plank inside, flat-ish bottom and flared sides with lapped strakes, a tall bow post (golui),
// a woven bamboo chhoi with a blue tarp, a shaped haal (stern oar) lashed to a post, a hurricane lantern
// and the everyday gear: handi, kolshi, clay chula, firewood, grapnel anchor, rope, net, bamboo pole.
// Forward is -z (bow at z = -L). The haal group hangs along -y from its pivot; its blade sits near y = -2.9.
export function buildNouka(THREE, { canvasTex, rng, vnoise }) {
  const boat = new THREE.Group();
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const lam = o => new THREE.MeshLambertMaterial(Object.assign({ color: 0xffffff }, o));
  const NS = 64, NR = 28, L = 3.6, W = 0.86, STRAKES = 5;
  const sheerAt = s => 0.3 + 0.8 * Math.pow(Math.abs(s), 3.2) * (s < 0 ? 1.25 : 0.85);
  const keelAt = s => -0.42 + 0.5 * Math.pow(Math.abs(s), 2.6);
  const wAt = s => W * Math.pow(Math.max(0, 1 - s * s), 0.55) + 0.02;
  // half-section: a = 0 at the keel, 1 at the sheer. Flat bottom amidships, deeper V toward the ends,
  // flared sides with a small outward step at each strake (the lapped planks catch the light).
  const section = (s, a, inset = 0) => {
    const flat = 1 - s * s, ab = 0.34;
    let X, Y;
    if (a < ab) { const q = a / ab; X = q * (0.3 + 0.28 * flat); Y = (0.05 + 0.2 * (1 - flat)) * q * q; }
    else { const b = (a - ab) / (1 - ab); X = (0.3 + 0.28 * flat) + (0.7 - 0.28 * flat) * (1 - Math.pow(1 - b, 1.7)); Y = (0.05 + 0.2 * (1 - flat)) + (0.95 - 0.2 * (1 - flat)) * Math.pow(b, 0.95);
      const k = b * STRAKES, f = k - Math.floor(k); X += 0.018 * f * (1 - b * 0.3); }
    const w = wAt(s) - inset, sh = sheerAt(s), kl = keelAt(s) + inset;
    return [w * X, kl + (sh - kl) * Y];
  };
  // the stem and stern sweep up and outward: toward the ends the keel draws back under the sheer (it used to stop in a flat upright edge)
  const stemZ = (s, y) => { const e = Math.min(1, Math.max(0, (Math.abs(s) - 0.7) / 0.3)), k = 1 - Math.min(1, Math.max(0, (y - keelAt(s)) / (sheerAt(s) - keelAt(s)))); return s * L - Math.sign(s) * (s < 0 ? 0.75 : 0.5) * e * e * (3 - 2 * e) * Math.pow(k, 1.5); };
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= NS; i++) {
    const s = -1 + 2 * i / NS;
    for (let j = 0; j <= NR * 2; j++) { const u = j / NR - 1, [x, y] = section(s, Math.abs(u)); pos.push(Math.sign(u) * x, y, stemZ(s, y)); uv.push(j / (NR * 2), i / NS); }
  }
  const R = NR * 2 + 1;
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR * 2; j++) { const a = i * R + j, b = a + R; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  for (const i of [0, NS]) for (let j = 0; j < NR; j++) { const a = i * R + j, b = i * R + NR * 2 - j; if (i) idx.push(a, b, a + 1, b, b - 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b - 1); } // Dec 23: the two sides meet at bow and stern (light came through a 4 cm seam)
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); hg.setIndex(idx); hg.computeVertexNormals();

  // outside: black tar with brush streaks, a painted band under the gunwale, white bow eyes
  const tarTex = canvasTex(1024, (g, S) => {
    g.fillStyle = '#43352a'; g.fillRect(0, 0, S, S);
    for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${rng() < 0.5 ? '14,9,6' : '142,116,88'},${rng() * 0.2})`; g.fillRect(rng() * S, rng() * S, 2 + rng() * 5, 30 + rng() * 140); }
    for (let p = 1; p < STRAKES * 2; p++) { const x = S * (0.5 + (p < STRAKES ? -1 : 1) * (0.17 + 0.33 * ((p % STRAKES) / STRAKES))); g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(x - 2, 0, 4, S); g.fillStyle = 'rgba(190,164,130,.2)'; g.fillRect(x + (p < STRAKES ? 2 : -5), 0, 3, S); }
    for (const side of [0, 1]) { const x0 = side ? S - 72 : 0, d = side ? -1 : 1, edge = side ? S : 0;
      const band = (off, w, col) => { g.fillStyle = col; g.fillRect(side ? edge - off - w : edge + off, 0, w, S); };
      band(0, 18, '#6b2a1d'); band(18, 9, '#e6c35a'); band(27, 34, '#b8322a'); band(61, 9, '#f0e8d4'); band(70, 20, '#2f7a4f');
      for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(20,15,10,${rng() * 0.35})`; g.fillRect(x0 + rng() * 92 - side * 20, rng() * S, 1 + rng() * 4, 2 + rng() * 10); } void d; }
    for (const ex of [S * 0.13, S * 0.87]) { const ey = S * 0.915; /* the bow */ g.fillStyle = '#f1e7cf'; g.beginPath(); g.ellipse(ex, ey, 40, 20, 0, 0, 6.28); g.fill(); g.lineWidth = 5; g.strokeStyle = '#b8322a'; g.stroke(); g.fillStyle = '#16110c'; g.beginPath(); g.arc(ex, ey, 12, 0, 6.28); g.fill(); }
    for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(150,140,120,${rng() * 0.1})`; g.fillRect(rng() * S, S * (0.85 + rng() * 0.15) * (rng() < 0.5 ? 1 : 0.1), 2 + rng() * 8, 1 + rng() * 3); }
  });
  tarTex.anisotropy = 4;
  const outer = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ map: tarTex, roughness: 0.42, metalness: 0, side: THREE.BackSide }));
  // inside: raw, worn planks, darker and wet in the bilge
  const woodTex = canvasTex(512, (g, S) => {
    const n = STRAKES * 2 + 2, pw = S / n;
    for (let p = 0; p < n; p++) { g.fillStyle = `hsl(${24 + rng() * 10},${26 + rng() * 12}%,${35 + rng() * 12}%)`; g.fillRect(p * pw, 0, pw, S); for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(${rng() < 0.6 ? '0,0,0' : '200,170,120'},${rng() * 0.14})`; g.fillRect(p * pw + rng() * pw, rng() * S, 1 + rng() * 2, 20 + rng() * 90); } g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(p * pw, 0, 2, S); }
    const gr = g.createLinearGradient(0, 0, S, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.38, 'rgba(10,8,5,.25)'); gr.addColorStop(0.5, 'rgba(10,8,5,.55)'); gr.addColorStop(0.62, 'rgba(10,8,5,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
  });
  const inner = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8, side: THREE.FrontSide }));
  boat.add(outer, inner);

  const paintRed = lam({ color: '#7a2c20' }), woodL = lam({ color: '#8a6440' }), darkW = lam({ color: '#2e2218' }), bambooM = lam({ color: '#c4a668' }), ropeM = lam({ color: '#a8916a' });
  // gunwale and a rubbing strake below it
  for (const sd of [-1, 1]) for (const [dy, r, m, inset] of [[0.025, 0.045, paintRed, 0], [-0.07, 0.028, darkW, -0.012]]) {
    const pts = []; for (let i = 0; i <= 40; i++) { const s = -0.985 + 1.97 * i / 40; pts.push(new THREE.Vector3(sd * (wAt(s) - inset + 0.012), sheerAt(s) + dy, s * L)); }
    boat.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, r, 6), m));
  }
  // tall bow post (golui) curling up and forward, a shorter stern post
  const post = (s, pts, r0) => { const c = new THREE.CatmullRomCurve3(pts.map(([y, z]) => new THREE.Vector3(0, sheerAt(s) + y, s * L + z))); const g = new THREE.TubeGeometry(c, 24, r0, 7); const p = g.attributes.position, ctr = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= 24; i++) { c.getPointAt(i / 24, ctr); const k = 1 - 0.55 * i / 24; for (let j = 0; j <= 7; j++) { const q = i * 8 + j; v.fromBufferAttribute(p, q).sub(ctr).multiplyScalar(k).add(ctr); p.setXYZ(q, v.x, v.y, v.z); } } g.computeVertexNormals(); return new THREE.Mesh(g, darkW); };
  boat.add(post(-0.99, [[-0.05, 0.04], [0.22, -0.07], [0.5, -0.13], [0.76, -0.16], [0.95, -0.14]], 0.06));
  boat.add(post(0.99, [[-0.05, -0.04], [0.1, 0.07], [0.22, 0.12], [0.3, 0.15]], 0.05));
  // thwarts, loose floorboards, ribs that follow the section
  for (const s of [-0.62, -0.05, 0.42]) { const th = new THREE.Mesh(new THREE.BoxGeometry(wAt(s) * 1.95, 0.05, 0.2), woodL); th.position.set(0, sheerAt(s) - 0.1, s * L); boat.add(th); }
  const plankM = lam({ color: '#7a5a3a' });
  for (let k = 0; k < 7; k++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 1.1 + rng() * 0.6), plankM); pl.position.set(-0.36 + k * 0.12 + (rng() - 0.5) * 0.03, -0.24 + rng() * 0.02, -1.4 + (k % 3) * 1.4 + rng() * 0.3); pl.rotation.y = (rng() - 0.5) * 0.06; boat.add(pl); }
  for (let k = 0; k < 11; k++) { const s = -0.8 + k * 0.16, pts = []; for (let j = -10; j <= 10; j++) { const [x, y] = section(s, Math.abs(j / 10), 0.03); pts.push(new THREE.Vector3(Math.sign(j) * x, y + 0.01, stemZ(s, y))); } boat.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.026, 5), darkW)); }

  // chhoi: a woven bamboo arch, open at both ends, battens along it and a blue tarp over the back half
  const weave = canvasTex(256, (g, S) => { g.fillStyle = '#4e3a1e'; g.fillRect(0, 0, S, S); const n = 16, c = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = `hsl(${34 + rng() * 8},${40 + rng() * 14}%,${44 + rng() * 16}%)`; if ((i + j) % 2) g.fillRect(i * c + 1, j * c + 3, c - 2, c - 6); else g.fillRect(i * c + 3, j * c + 1, c - 6, c - 2); } for (let k = 0; k < 200; k++) { g.fillStyle = `rgba(30,22,10,${rng() * 0.25})`; g.fillRect(rng() * S, rng() * S, 3 + rng() * 12, 2 + rng() * 6); } });
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping; weave.repeat.set(4, 3);
  const cs = -0.22, cz = cs * L, cl = L * 0.6, cr = wAt(cs) + 0.05, cb = sheerAt(cs) - 0.03, ch = 0.95;
  const arch = (t, grow = 0) => { const a = Math.PI * t, x = -Math.cos(a) * (cr + grow), y = Math.pow(Math.sin(a), 0.8) * (ch + grow) + Math.pow(Math.sin(a), 6) * 0.06; return [x, cb + y]; };
  const archGeo = (len, grow, segs = 28, wrinkle = 0, t0 = 0, t1 = 1) => { const p = [], u = [], id = [];
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= segs; j++) { const [x, y] = arch(t0 + (t1 - t0) * j / segs, grow), z = (i / 6 - 0.5) * len, k = wrinkle ? 1 + (vnoise(x * 5 + z * 3, y * 5) - 0.5) * wrinkle : 1; p.push(x * k, cb + (y - cb) * k, z); u.push(j / segs, i / 6); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < segs; j++) { const a = i * (segs + 1) + j, b = a + segs + 1; id.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(id); g.computeVertexNormals(); return g; };
  const chhoi = new THREE.Mesh(archGeo(cl, 0), lam({ map: weave, side: THREE.DoubleSide })); chhoi.position.z = cz; boat.add(chhoi);
  for (const t of [0.12, 0.3, 0.5, 0.7, 0.88]) { const [x, y] = arch(t, 0.035); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, cl + 0.12, 6).rotateX(Math.PI / 2), bambooM); b.position.set(x, y, cz); boat.add(b); }
  for (const dz of [-0.5, -0.17, 0.17, 0.5]) { const pts = []; for (let j = 0; j <= 16; j++) { const [x, y] = arch(j / 16, 0.025); pts.push(new THREE.Vector3(x, y, cz + dz * cl)); } boat.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.022, 5), lam({ color: '#3e2f1c' }))); }
  const tarp = new THREE.Mesh(archGeo(cl * 0.55, 0.06, 28, 0.1), new THREE.MeshStandardMaterial({ color: '#2c5aa6', roughness: 0.42, side: THREE.DoubleSide })); tarp.position.z = cz + cl * 0.24; tarp.name = 'tarp'; boat.add(tarp); // named, so that Mission 28 can turn it into an old mat
  for (const dz of [-0.2, 0.2]) { const pts = []; for (let j = 0; j <= 16; j++) { const [x, y] = arch(j / 16, 0.075); pts.push(new THREE.Vector3(x, y, cz + cl * 0.24 + dz * cl * 0.55)); } boat.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 4), ropeM)); }
  // a red-white check gamchha drying over the chhoi
  const gamTex = canvasTex(64, (g, S) => { g.fillStyle = '#efe6d6'; g.fillRect(0, 0, S, S); g.fillStyle = 'rgba(190,40,40,.85)'; for (let i = 0; i < S; i += 16) { g.fillRect(i, 0, 7, S); g.fillRect(0, i, S, 7); } });
  { const gm = new THREE.Mesh(archGeo(0.34, 0.085, 16, 0.15, 0.22, 0.62), lam({ map: gamTex, side: THREE.DoubleSide })); gm.position.z = cz - cl * 0.3; boat.add(gm); }

  // hurricane lantern hanging at the front of the chhoi
  const HL = makeHurricane(THREE, { tone: 'green', rust: 0.7, own: true }), lantern = HL.g, glass = HL.glass; lantern.scale.setScalar(0.8);
  lantern.position.set(0.12, cb + ch - 0.42, cz - cl * 0.5 - 0.05); boat.add(lantern);
  const lamp = new THREE.PointLight('#ffb35c', 0, 15, 1.5); lamp.userData.own = true; lamp.position.set(0.12, cb + ch - 0.3, cz - cl * 0.5 - 0.05); boat.add(lamp);
  { const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 4), new THREE.MeshStandardMaterial({ color: '#3a3833', metalness: 0.7, roughness: 0.5 })); hook.position.set(0.12, cb + ch - 0.1, cz - cl * 0.5 - 0.05); boat.add(hook); }

  // gear: aluminium handi and lid, clay kolshi, clay chula with firewood, blue drum, grapnel anchor, rope, net, bamboo lagi
  const metal = new THREE.MeshStandardMaterial({ color: '#c8c8c4', metalness: 0.85, roughness: 0.35 }), clay = lam({ color: '#a4583a' });
  const lathe = (pts, m, segs = 20) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segs), m);
  const handi = lathe([[0.02, 0], [0.16, 0.02], [0.2, 0.1], [0.17, 0.2], [0.12, 0.24], [0.13, 0.27]], metal); handi.position.set(0.3, -0.24, 1.3); boat.add(handi);
  const kolshi = lathe([[0.01, 0], [0.12, 0.02], [0.17, 0.12], [0.15, 0.24], [0.06, 0.31], [0.05, 0.36], [0.08, 0.38]], clay); kolshi.position.set(-0.3, -0.24, 1.15); boat.add(kolshi);
  const chula = lathe([[0.14, 0], [0.16, 0.02], [0.15, 0.14], [0.11, 0.16], [0.1, 0.14]], lam({ color: '#8c6a50', side: THREE.DoubleSide })); chula.position.set(0.05, -0.24, 1.7); boat.add(chula);
  for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.7, 5).rotateX(Math.PI / 2), lam({ color: k % 2 ? '#6d5236' : '#85694a' })); f.position.set(-0.32 + (k % 4) * 0.045, -0.2 + Math.floor(k / 4) * 0.045, 1.85); f.rotation.y = (rng() - 0.5) * 0.2; boat.add(f); }
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 18), new THREE.MeshStandardMaterial({ color: '#2a62c9', roughness: 0.5 })); drum.name = 'drum'; drum.position.set(-0.05, 0.07, -1.95); drum.name = 'drum'; boat.add(drum);
  const iron = new THREE.MeshStandardMaterial({ color: '#3b2b22', metalness: 0.5, roughness: 0.7 });
  { const an = new THREE.Group(); an.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), iron)); for (let k = 0; k < 4; k++) { const arm = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 5, 10, Math.PI * 0.6), iron); arm.rotation.set(0, k * Math.PI / 2, Math.PI * 0.7); arm.position.y = -0.17; an.add(arm); }
    an.rotation.set(0, 0.4, Math.PI / 2 - 0.15); an.position.set(0.18, sheerAt(-0.8) - 0.05, -0.8 * L); boat.add(an); }
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 6, 18).rotateX(Math.PI / 2), ropeM); coil.position.set(-0.15, sheerAt(-0.78) - 0.16, -0.78 * L); coil.scale.y = 0.7; boat.add(coil);
  const netCoil = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.11, 8, 18).rotateX(Math.PI / 2), lam({ color: '#5d6448' })); netCoil.position.set(-0.25, -0.18, 1.6 - 0.95); netCoil.scale.y = 0.6; netCoil.name = 'netCoil'; kolshi.name = 'kolshi'; boat.add(netCoil);
  const lagi = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 5.2, 7).rotateX(Math.PI / 2), bambooM); lagi.position.set(0.62, 0.36, 0.2); boat.add(lagi);
  for (const dz of [-1.9, 2.1]) boat.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 4, 8), ropeM), 0.62, 0.36, 0.2 + dz));
  // haal post at the stern with its rope lashing
  const s83 = 0.83, hp = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.55, 7), darkW); hp.position.set(0.44, sheerAt(s83) + 0.2, s83 * L); boat.add(hp);
  boat.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 5, 10).rotateX(Math.PI / 2), ropeM), 0.44, sheerAt(s83) + 0.38, s83 * L));

  // the haal: tapered loom, a long paddle blade, a small grip
  const haal = new THREE.Group();
  const oarWood = new THREE.MeshStandardMaterial({ color: '#7a5a3a', roughness: 0.75 });
  haal.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 3.0, 8).translate(0, -1.5, 0), oarWood));
  { const sh = new THREE.Shape(); sh.moveTo(-0.05, 0); sh.bezierCurveTo(-0.15, -0.1, -0.15, -0.7, -0.1, -0.95); sh.quadraticCurveTo(0, -1.02, 0.1, -0.95); sh.bezierCurveTo(0.15, -0.7, 0.15, -0.1, 0.05, 0); sh.lineTo(-0.05, 0);
    const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 }); bg.translate(0, -2.45, -0.015);
    haal.add(new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ color: '#5e4430', roughness: 0.6 }))); }
  haal.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 6).rotateZ(Math.PI / 2), oarWood), 0, 0.02, 0));
  haal.position.set(0.3, 0.5, 2.5); boat.add(haal);

  boat.traverse(o => { if (o.isMesh) o.castShadow = true; });
  outer.receiveShadow = inner.receiveShadow = true;
  return { boat, haal, lamp, glass, lantern, sheerAt, keelAt, wAt, L };
}

// Dec 24: the same boat modelled in Blender (project files: blender-majhi-boat), to the measures above, takes the place of the hand-built parts once it has loaded.
// Its pieces: `boat` (all that stands still) and tarp, drum, kolshi, netCoil, haal, each around the same pivot as the part of that name, so the missions go on moving, hiding
// and tinting the very same objects. NK: what buildNouka gave; keep: parts added later that stay (the engine); old: other parts it replaces.
export function dressNouka(THREE, NK, model, { keep = [], old = [] } = {}) {
  const M = {}; model.updateMatrixWorld(true); model.traverse(o => { if (o.isMesh) M[o.name || o.parent.name] = o; });
  if (!M.boat) return false; const mat = M.boat.material; mat.roughness = 0.68; mat.metalness = 0; mat.side = THREE.FrontSide;
  const stay = new Set([NK.haal, NK.lantern, NK.lamp, ...keep]), swap = (o, m, material) => { const g = m.geometry.clone(); g.applyMatrix4(m.matrixWorld); o.geometry = g; o.material = material; };
  for (const o of [...NK.boat.children]) { if (stay.has(o)) continue; const m = o.name && M[o.name];
    if (m && o.isMesh) { const cloth = o.name === 'tarp', q = cloth ? mat.clone() : mat; if (cloth) { q.side = THREE.DoubleSide; q.roughness = 0.5; q.color.copy(o.material.color); } swap(o, m, q); o.scale.set(1, 1, 1); o.receiveShadow = true; }
    else if (!o.name) NK.boat.remove(o); }
  for (const o of old) o.visible = false;
  const add = (to, m) => { const o = new THREE.Mesh(undefined, mat); swap(o, m, mat); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  NK.boat.userData.hull = add(NK.boat, M.boat); /* goldboat.js paints it */ if (M.haal) { NK.haal.clear(); add(NK.haal, M.haal); }
  return true;
}
