// Dec 21: Sundarbans meadows (open grassland deep in the big islands, like Kochikhali and Katka) with grazing chital (spotted deer).
// makeMeadows(THREE, { meadows, meadowK, groundY, rng }) -> { grass (InstancedMesh, chunkify it), herd (Group), update(dt, t, px, pz) }
export function makeMeadows(THREE, { meadows, meadowK, groundY, rng }) {
  // grass texture: a tuft of blades drawn on a canvas
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const g = cv.getContext('2d');
  for (let k = 0; k < 46; k++) { const x0 = 64 + (rng() - 0.5) * 70, h = 50 + rng() * 74, lean = (rng() - 0.5) * 46, w = 2 + rng() * 3.5;
    const l = 30 + rng() * 26; g.strokeStyle = `hsl(${62 + rng() * 22},${34 + rng() * 20}%,${l}%)`; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, 128); g.quadraticCurveTo(x0 + lean * 0.3, 128 - h * 0.6, x0 + lean, 128 - h); g.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), g2 = geo.clone().rotateY(Math.PI / 2), g3 = geo.clone().rotateY(Math.PI / 4);
  const tuft = mergeGeo(THREE, [geo, g2, g3]);
  const mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => { sh.uniforms.uT = U.t; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float sw = sin(uT * 1.7 + wp.x * 0.21 + wp.z * 0.17) * 0.5 + sin(uT * 3.1 + wp.x * 0.5) * 0.2; transformed.x += sw * position.y * position.y * 0.22; transformed.z += sw * position.y * position.y * 0.12; }`); };
  const U = { t: { value: 0 } };
  const pts = [];
  for (const m of meadows) { const n = Math.min(9000, Math.round(m.r * m.r * 3.4)); for (let k = 0; k < n; k++) { const a = rng() * 6.283, r = Math.sqrt(rng()) * (m.r + 8), x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r, mk = meadowK(x, z); if (mk < 0.3 || rng() > mk) continue; pts.push([x, z, mk]); } }
  const grass = new THREE.InstancedMesh(tuft, mat, Math.max(1, pts.length)), d = new THREE.Object3D(), col = new THREE.Color();
  pts.forEach(([x, z, mk], i) => { d.position.set(x, groundY(x, z) - 0.04, z); d.rotation.set(0, rng() * 6.28, 0); const s = (0.45 + rng() * 0.6) * (0.6 + 0.4 * mk); d.scale.set(s * (0.9 + rng() * 0.5), s * (0.8 + rng() * 0.7), s); d.updateMatrix(); grass.setMatrixAt(i, d.matrix);
    grass.setColorAt(i, col.setHSL(0.17 + rng() * 0.05, 0.3, 0.5 + rng() * 0.2)); });
  grass.count = pts.length; grass.receiveShadow = true; grass.castShadow = false;

  // chital: a small herd per meadow, procedural low-poly (body, neck, head, ears, legs) with a spotted coat
  const coat = document.createElement('canvas'); coat.width = coat.height = 64; { const c = coat.getContext('2d'); c.fillStyle = '#a5672f'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#efe2c4'; for (let k = 0; k < 60; k++) { c.beginPath(); c.arc(rng() * 64, 10 + rng() * 40, 1.2 + rng() * 1.3, 0, 6.3); c.fill(); } c.fillStyle = '#e9dcc0'; c.fillRect(0, 54, 64, 10); }
  const coatT = new THREE.CanvasTexture(coat); coatT.colorSpace = THREE.SRGBColorSpace;
  const fur = new THREE.MeshLambertMaterial({ map: coatT }), dark = new THREE.MeshLambertMaterial({ color: '#3a2618' }), pale = new THREE.MeshLambertMaterial({ color: '#eadfc6' });
  const herd = new THREE.Group(), deer = [];
  const makeDeer = (stag) => { const D = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), fur); body.scale.set(0.75, 0.78, 1.65); body.position.y = 0.78; D.add(body);
    const rump = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), pale); rump.position.set(0, 0.85, 0.44); D.add(rump);
    const neck = new THREE.Group(); neck.position.set(0, 0.92, -0.38); D.add(neck);
    const nm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.45, 8), fur); nm.position.set(0, 0.17, -0.06); nm.rotation.x = -0.5; neck.add(nm);
    const head = new THREE.Group(); head.position.set(0, 0.38, -0.16); neck.add(head);
    const hm = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.3, 8), fur); hm.rotation.x = -Math.PI / 2 - 0.25; hm.position.z = -0.1; head.add(hm);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), dark); nose.position.set(0, -0.04, -0.25); head.add(nose);
    for (const sx of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), fur); ear.scale.set(0.5, 1.3, 0.3); ear.position.set(sx * 0.08, 0.08, 0.02); ear.rotation.z = sx * 0.8; head.add(ear);
      if (stag) { const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.42, 4), dark); ant.position.set(sx * 0.05, 0.24, 0.02); ant.rotation.set(-0.35, 0, sx * 0.3); head.add(ant);
        const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.01, 0.16, 4), dark); tine.position.set(sx * 0.08, 0.2, -0.06); tine.rotation.set(-1.0, 0, sx * 0.2); head.add(tine); } }
    const legs = []; for (const [lx, lz] of [[-0.12, -0.3], [0.12, -0.3], [-0.12, 0.3], [0.12, 0.3]]) { const L = new THREE.Group(); L.position.set(lx, 0.66, lz); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.66, 5), fur); m.position.y = -0.33; L.add(m); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.06, 5), dark); h.position.y = -0.64; L.add(h); D.add(L); legs.push(L); }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 5), fur); tail.position.set(0, 0.86, 0.52); tail.rotation.x = 2.6; D.add(tail);
    D.traverse(o => { if (o.isMesh) o.castShadow = true; }); D.scale.setScalar(stag ? 1.08 : 0.92); return { g: D, neck, head, legs, tail }; };
  for (const m of meadows) { const n = 4 + Math.floor(rng() * 4); for (let k = 0; k < n; k++) { const R = makeDeer(k === 0); const a = rng() * 6.28, r = rng() * m.r * 0.5;
    const x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r; R.g.position.set(x, groundY(x, z), z); R.g.rotation.y = rng() * 6.28;
    deer.push(Object.assign(R, { m, x, z, yaw: R.g.rotation.y, mode: 'graze', t: rng() * 6, tx: x, tz: z, spd: 0, ph: rng() * 6 })); } }
  // Dec 23 diagnosis: a herd was 16-20 small meshes per deer (504 on the map, ~68 draws in view and again in the mirror and the shadow map).
  // Now each deer keeps its little skeleton of groups for the animation, off the scene, and the parts of ALL deer are drawn as six instanced meshes.
  // One material: plain parts read the pale band of the coat picture and carry their colour in the vertices.
  const one = new THREE.MeshLambertMaterial({ map: coatT, vertexColors: true }), BAND = new THREE.Color('#e9dcc0'), _m = new THREE.Matrix4();
  const bake = (root, meshes) => { root.updateWorldMatrix(true, true); const inv = root.matrixWorld.clone().invert(), pos = [], nor = [], uv = [], col = [], idx = []; let o = 0;
    for (const m of meshes) { const g = m.geometry.clone().applyMatrix4(_m.multiplyMatrices(inv, m.matrixWorld)), P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv, f = m.material === fur, c = f ? null : m.material.color;
      for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); if (f) { uv.push(T.getX(i), T.getY(i)); col.push(1, 1, 1); } else { uv.push(0.5, 0.078); col.push(c.r / BAND.r, c.g / BAND.g, c.b / BAND.b); } }
      for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + o); o += P.count; g.dispose(); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setIndex(idx); return G; };
  const kids = o => o.children.filter(c => c.isMesh), tpl = makeDeer(false), tplS = makeDeer(true), nD = deer.length;
  const inst = (geo, n) => { const im = new THREE.InstancedMesh(geo, one, Math.max(1, n)); im.count = 0; im.castShadow = true; im.frustumCulled = false; herd.add(im); return im; };
  const IM = { torso: inst(bake(tpl.g, kids(tpl.g).filter(c => c !== tpl.tail)), nD), tail: inst(bake(tpl.tail, [tpl.tail]), nD), neck: inst(bake(tpl.neck, kids(tpl.neck)), nD), head: inst(bake(tpl.head, kids(tpl.head)), nD), headS: inst(bake(tplS.head, kids(tplS.head)), nD), leg: inst(bake(tpl.legs[0], kids(tpl.legs[0])), nD * 4) };
  for (const D of deer) D.stag = D.head.children.length > 4;
  // Dec 23: near the player the real spotted deer (deer.js, fetched when the first herd is close) takes the place of the simple shapes, which are only for far away
  const pool = []; let made = 0; const real = (D, dt, d2) => {
    if (d2 > (D.R ? 125 * 125 : 110 * 110)) { if (D.R) { D.R.g.visible = false; pool.push(D.R); D.R = null; } return; }
    if (!D.R) { D.R = pool.pop() || (made < 8 && window.chital && window.chital()) || null; if (!D.R) return; if (!D.R.g.parent) { made++; herd.add(D.R.g); } D.R.g.visible = true; }
    const run = D.spd > 3; D.R.pose(run ? 'run' : D.spd > 0.2 ? 'walk' : D.mode === 'graze' ? 'graze' : 'look', dt, run ? 1 : Math.max(0.5, D.spd)); D.R.g.position.copy(D.g.position); D.R.g.rotation.y = D.yaw; };
  const drawHerd = (px, pz) => { const n = { torso: 0, tail: 0, neck: 0, head: 0, headS: 0, leg: 0 }, put = (k, o) => IM[k].setMatrixAt(n[k]++, o.matrixWorld);
    for (const D of deer) { const dx = D.x - px, dz = D.z - pz; if (D.R || dx * dx + dz * dz > 400 * 400) continue; D.g.updateMatrixWorld(true); put('torso', D.g); put('tail', D.tail); put('neck', D.neck); put(D.stag ? 'headS' : 'head', D.head); for (const L of D.legs) put('leg', L); }
    for (const k in IM) { IM[k].count = n[k]; IM[k].instanceMatrix.needsUpdate = true; } };
  function update(dt, t, px, pz) { U.t.value = t;
    for (const D of deer) { const dx = D.x - px, dz = D.z - pz, near = dx * dx + dz * dz < 18 * 18;
      if (near && D.mode !== 'flee') { D.mode = 'flee'; D.t = 4 + Math.random() * 2; const a = Math.atan2(dx, dz) + (Math.random() - 0.5) * 0.8; D.tx = D.x + Math.sin(a) * 30; D.tz = D.z + Math.cos(a) * 30; }
      D.t -= dt;
      if (D.t < 0) { if (D.mode === 'flee' || D.mode === 'walk') { D.mode = 'graze'; D.t = 4 + Math.random() * 8; } else { D.mode = Math.random() < 0.45 ? 'walk' : 'look'; D.t = 2 + Math.random() * 4; if (D.mode === 'walk') { const a = Math.random() * 6.28, r = Math.random() * D.m.r * 0.6; D.tx = D.m.x + Math.cos(a) * r; D.tz = D.m.z + Math.sin(a) * r; } } }
      const want = D.mode === 'flee' ? 7.5 : D.mode === 'walk' ? 0.9 : 0; D.spd += (want - D.spd) * Math.min(1, dt * 3);
      const tx = D.tx - D.x, tz = D.tz - D.z, l = Math.hypot(tx, tz);
      if (D.spd > 0.05 && l > 0.5) { let dy = Math.atan2(tx, tz) - D.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); D.yaw += dy * Math.min(1, dt * 4); const nx = D.x + Math.sin(D.yaw) * D.spd * dt, nz = D.z + Math.cos(D.yaw) * D.spd * dt; if (meadowK(nx, nz) > 0.15) { D.x = nx; D.z = nz; } else { D.tx = D.m.x; D.tz = D.m.z; } }
      // the model faces -z: yaw + PI
      D.g.position.set(D.x, groundY(D.x, D.z) + (D.mode === 'flee' ? Math.abs(Math.sin(t * 9 + D.ph)) * 0.18 : 0), D.z); D.g.rotation.y = D.yaw + Math.PI;
      const graze = D.mode === 'graze', look = D.mode === 'look' || D.mode === 'flee';
      D.neck.rotation.x += ((graze ? 1.25 + Math.sin(t * 2 + D.ph) * 0.08 : look ? -0.15 : 0.3) - D.neck.rotation.x) * Math.min(1, dt * 3); real(D, dt, dx * dx + dz * dz);
      D.head.rotation.y = look ? Math.sin(t * 0.7 + D.ph) * 0.5 : 0; D.tail.rotation.z = Math.sin(t * 6 + D.ph) * (D.mode === 'flee' ? 0.6 : 0.15);
      const gait = D.spd > 3 ? 9 : 5.5, sw = D.spd > 0.1 ? Math.min(1, D.spd / 1.5) * (D.spd > 3 ? 0.9 : 0.4) : 0;
      D.legs.forEach((L, i) => { L.rotation.x = Math.sin(t * gait + D.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * sw; }); }  drawHerd(px, pz); }
  window._deer = deer; return { grass, herd, update, makeDeer };
}
function mergeGeo(THREE, gs) { const pos = [], uv = [], nor = [], idx = []; let o = 0; for (const g of gs) { const p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); uv.push(u.getX(i), u.getY(i)); nor.push(0, 1, 0); } for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + o); o += p.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); m.setIndex(idx); return m; }
// Dec 21: forest undergrowth (Shawon: "make the forest better"): hargoza ferns (Acrostichum) and young hental palms (Phoenix paludosa)
// under the canopy, so the forest floor is no longer bare between the trunks. makeUnder(THREE, { pts: [[x,y,z,kind]], rng }) -> [InstancedMesh, InstancedMesh]
export function makeUnder(THREE, { pts, rng }) {
  const tex = (draw) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const frond = (g, x0, y0, len, ang, leaf, hueA, hueB, stiff) => { let x = x0, y = y0, a = ang; g.lineCap = 'round';
    for (let i = 0; i < 22; i++) { const u = i / 22, nx = x + Math.cos(a) * len / 22, ny = y + Math.sin(a) * len / 22; g.strokeStyle = `hsl(${hueA},40%,${24 + u * 8}%)`; g.lineWidth = 2.2 * (1 - u) + 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      const L = leaf * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08)); for (const sd of [-1, 1]) { const la = a + sd * (stiff ? 1.0 : 1.25); g.strokeStyle = `hsl(${hueB + (rng() - 0.5) * 10},${38 + rng() * 14}%,${26 + rng() * 14}%)`; g.lineWidth = stiff ? 1.6 : 3.2; g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx + Math.cos(la) * L, ny + Math.sin(la) * L); g.stroke(); }
      x = nx; y = ny; a += stiff ? 0.012 : 0.05; } };
  const fernT = tex(g => { for (let k = 0; k < 9; k++) frond(g, 64 + (rng() - 0.5) * 10, 126, 70 + rng() * 50, -Math.PI / 2 + (k - 4) * 0.24 + (rng() - 0.5) * 0.2, 9, 95, 88, false); });
  const hentalT = tex(g => { for (let k = 0; k < 11; k++) frond(g, 64, 126, 80 + rng() * 44, -Math.PI / 2 + (k - 5) * 0.2 + (rng() - 0.5) * 0.15, 12, 70, 75, true); });
  const quad = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), geo = (() => { const gs = [0, 1, 2].map(k => quad.clone().rotateY(k * Math.PI / 3)); const pos = [], uv = [], nor = [], idx = []; let o = 0; for (const g of gs) { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); uv.push(u.getX(i), u.getY(i)); nor.push(0, 1, 0); } for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + o); o += p.count; } const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); m.setIndex(idx); return m; })();
  // Dec 22: each plant is now a ring of arching fronds in 3D (it was three flat pictures crossed, half of them lit black from behind)
  let q = 7; const r1 = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const frondT = stiff => { const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d'); g.lineCap = 'round'; g.strokeStyle = stiff ? '#7c7a3c' : '#5a5a2c'; g.lineWidth = 9; g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 14); g.stroke();
    const n = stiff ? 17 : 19; for (let i = 0; i < n; i++) { const u = i / n, y = 486 - u * 470, L = 60 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.12)), 0.7); for (const sd of [-1, 1]) { const h = (stiff ? 70 : 88) + (r1() - 0.5) * 14, l = 31 + r1() * 14, w = stiff ? 12 : 15, x1 = 64 + sd * L, y1 = y - L * (stiff ? 0.62 : 0.3); g.fillStyle = `hsl(${h},${36 + r1() * 12}%,${l}%)`; g.beginPath(); g.moveTo(64, y + w * 0.5); g.quadraticCurveTo(64 + sd * L * 0.5, y - w - L * 0.12, x1, y1); g.quadraticCurveTo(64 + sd * L * 0.45, y + w * 0.7 - L * 0.1, 64, y + w * 0.5); g.fill(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const plantGeo = (n, up, droop, w) => { const P = [], U = [], N = [], I = []; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + (r1() - 0.5) * 0.5, L = 0.75 + r1() * 0.4, e0 = up + (r1() - 0.5) * 0.35, ca = Math.cos(a), sa = Math.sin(a), S = 5, o = P.length / 3; let x = 0.02, y = 0, e = e0; for (let i = 0; i <= S; i++) { const f = w * (0.75 + 0.25 * Math.sin(3.1 * i / S)); for (const sd of [-1, 0, 1]) { P.push(ca * x - sa * f * sd, y - Math.abs(sd) * f * 0.35, sa * x + ca * f * sd); U.push(0.5 + sd * 0.5, i / S); const nx = -Math.sin(e) * 0.5, ny = 0.85; N.push(ca * nx, ny, sa * nx); } x += Math.cos(e) * L / S; y += Math.sin(e) * L / S; e -= droop / S; }
      for (let i = 0; i < S; i++) for (let c = 0; c < 2; c++) { const b = o + i * 3 + c; I.push(b, b + 3, b + 1, b + 1, b + 3, b + 4); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
  geo.dispose(); fernT.dispose(); hentalT.dispose(); const GEO = [plantGeo(9, 1.0, 1.5, 0.16), plantGeo(11, 1.25, 1.1, 0.16)];
  const out = []; const d = new THREE.Object3D(), col = new THREE.Color();
  for (const [kind, map, sMin, sMax] of [[0, frondT(false), 0.6, 1.25], [1, frondT(true), 0.9, 1.9]]) { const P = pts.filter(p => p[3] === kind); const mat = new THREE.MeshLambertMaterial({ map, alphaTest: 0.3, side: THREE.DoubleSide });
    mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
    const M = new THREE.InstancedMesh(GEO[kind], mat, Math.max(1, P.length)); P.forEach(([x, y, z], i) => { d.position.set(x, y - 0.05, z); d.rotation.set((rng() - 0.5) * 0.15, rng() * 6.28, (rng() - 0.5) * 0.15); const s = sMin + rng() * (sMax - sMin); d.scale.set(s * (0.9 + rng() * 0.4), s * (0.8 + rng() * 0.4), s); d.updateMatrix(); M.setMatrixAt(i, d.matrix); M.setColorAt(i, col.setHSL(0.2 + rng() * 0.06, 0.25, 0.45 + rng() * 0.25)); });
    M.count = P.length; M.receiveShadow = true; out.push(M); }
  return out;
}
