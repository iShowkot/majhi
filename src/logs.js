// Dec 23: fallen trunks. The tides undercut the banks of the khals, so old trees lie across the mud with their roots in the air and their tops at the water.
// Three models built in code, placed by hashes of the map position (the shared random generator is never touched), drawn only round the camera.
const TAU = Math.PI * 2, hs = (x, z, k) => { const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };

// one trunk lying along +x, root end at the origin, about 6 m long
export function logGeo(THREE, seed) {
  let q = seed * 7919; const r = () => hs(q++, seed, 5), V = (x, y, z) => new THREE.Vector3(x, y, z), P = [], N = [], T = [], I = [];
  const tube = (pts, segs, rad, r0, r1, cap) => { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = c.getLength(), F = c.computeFrenetFrames(segs, false), o = P.length / 3, p = V(), n = V();
    for (let i = 0; i <= segs; i++) { const f = i / segs, R = r0 + (r1 - r0) * Math.pow(f, 0.8); c.getPointAt(f, p); for (let j = 0; j <= rad; j++) { const a = j / rad * TAU, w = 1 + 0.12 * Math.sin(a * 3 + i * 0.7 + seed); n.copy(F.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a)); P.push(p.x + n.x * R * w, p.y + n.y * R * w, p.z + n.z * R * w); N.push(n.x, n.y, n.z); T.push(j / rad * Math.max(1, Math.round(R * 7)), f * L * 0.6); } }
    for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) { const a = o + i * (rad + 1) + j, b = a + rad + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    if (cap) { const e = P.length / 3, t = F.tangents[segs]; c.getPointAt(1, p); P.push(p.x + t.x * R1(r1), p.y + t.y * R1(r1), p.z + t.z * R1(r1)); N.push(t.x, t.y, t.z); T.push(0.5, 0.5); for (let j = 0; j < rad; j++) { const a = o + segs * (rad + 1) + j; I.push(a, a + 1, e); } } return c; }, R1 = v => v * 0.8;
  const L = 5.6 + r() * 1.2, c = tube([V(-0.1, 0.1, 0), V(L * 0.3, 0.06 + r() * 0.1, (r() - 0.5) * 0.3), V(L * 0.65, r() * 0.12, (r() - 0.5) * 0.4), V(L, 0, (r() - 0.5) * 0.3)], 12, 9, 0.21, 0.09, true);
  for (let k = 0; k < 11; k++) { const a = k / 11 * TAU + r() * 0.4, l = 0.45 + r() * 0.65, y = Math.cos(a), z = Math.sin(a); tube([V(0.12, 0.1 + y * 0.08, z * 0.08), V(-0.12 - r() * 0.15, 0.1 + y * l * 0.55, z * l * 0.55), V(-0.05 - r() * 0.45, 0.1 + y * l - 0.1 * r(), z * l)], 4, 5, 0.075, 0.012, true); } // the torn-up root plate
  for (let k = 0; k < 6; k++) { const b = c.getPointAt(0.4 + k * 0.1), a = -0.3 + r() * 3.7, l = 0.35 + r() * 1.1, y = Math.sin(a), z = Math.cos(a); tube([b, V(b.x + l * 0.4, b.y + y * l * 0.6, b.z + z * l * 0.6), V(b.x + l * (0.5 + r() * 0.4), b.y + y * l, b.z + z * l)], 4, 5, 0.05, 0.014, true); } // broken limbs
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.userData.L = L; return g; }

export function makeLogs(THREE, { material, OX, OZ, bankD, bankN, groundY, inTile, skip }) {
  const group = new THREE.Group(), MAX = 40, FAR = 95, CS = 16, geos = [1, 2, 3].map(s => logGeo(THREE, s)), cells = new Map();
  const mesh = geos.map(g => { const m = new THREE.InstancedMesh(g, material, MAX); m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.noGround = true; group.add(m); return m; });
  const D = new THREE.Object3D(), X = new THREE.Vector3(1, 0, 0), dir = new THREE.Vector3(), roll = new THREE.Quaternion(); let live = [], lx = 1e9, lz = 1e9;
  const plant = (ix, iz) => { const X0 = ix * CS + OX, Z0 = iz * CS + OZ; if (hs(X0, Z0, 61) > 0.5) return null;
    for (let t = 0; t < 7; t++) { const x = (ix + hs(X0, Z0, 62 + t * 3)) * CS, z = (iz + hs(X0, Z0, 63 + t * 3)) * CS; if (!inTile(x, z) || skip(x, z)) continue; const d = bankD(x, z); if (d < 2.6 || d > 16) continue;
      const v = Math.floor(hs(X0, Z0, 90) * 3), s = 0.75 + hs(X0, Z0, 91) * 0.5, L = geos[v].userData.L * s, [nx, nz] = bankN(x, z), sg = hs(X0, Z0, 92) < 0.5 ? -1 : 1; let dx, dz, ex, ez, ok = false;
      for (let a = d < 6 ? 0.15 + hs(X0, Z0, 93) * 0.5 : 0.3 + hs(X0, Z0, 93) * 2.8, k = 0; k < 6 && !ok; k++, a += 0.22) { const c = Math.cos(a), s2 = Math.sin(a) * sg; dx = -nx * c - nz * s2; dz = -nz * c + nx * s2; ex = x + dx * L; ez = z + dz * L; ok = inTile(ex, ez) && !skip(ex, ez) && bankD(ex, ez) > -0.7; } if (!ok) continue; // it fell toward the khal: the top may touch the water, never block the boats
      let y0 = groundY(x, z) + 0.1 * s, y1 = groundY(ex, ez) + 0.04, up = 0; for (const f of [0.25, 0.5, 0.75]) up = Math.max(up, groundY(x + dx * L * f, z + dz * L * f) - 0.02 - (y0 + (y1 - y0) * f)); y0 += up; y1 += up;
      return { v, s, x, y: y0, z, dx, dz, L, dy: (y1 - y0) / L, roll: hs(X0, Z0, 94) * TAU, tint: 0.75 + hs(X0, Z0, 95) * 0.4 }; } return null; };
  const col = new THREE.Color();
  const tick = cam => { const px = cam.position.x, pz = cam.position.z; if (Math.hypot(px - lx, pz - lz) < 6) return; lx = px; lz = pz; live = []; const R = Math.ceil(FAR / CS), cx = Math.floor(px / CS), cz = Math.floor(pz / CS); if (cells.size > 4000) cells.clear();
    for (let i = -R; i <= R; i++) for (let k = -R; k <= R; k++) { const key = (cx + i) * 65536 + cz + k; let c = cells.get(key); if (c === undefined) cells.set(key, c = plant(cx + i, cz + k)); if (c && Math.hypot(c.x - px, c.z - pz) < FAR) live.push(c); }
    const n = [0, 0, 0]; for (const c of live) { const m = mesh[c.v]; if (n[c.v] >= MAX) continue; D.position.set(c.x, c.y, c.z); D.quaternion.setFromUnitVectors(X, dir.set(c.dx, c.dy, c.dz).normalize()); D.quaternion.multiply(roll.setFromAxisAngle(X, c.roll)); D.scale.setScalar(c.s); D.updateMatrix(); m.setMatrixAt(n[c.v], D.matrix); m.setColorAt(n[c.v]++, col.setScalar(c.tint)); }
    mesh.forEach((m, i) => { m.count = n[i]; m.visible = n[i] > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); };
  const push = (x, z, r) => { for (const c of live) { const t = Math.max(0, Math.min(c.L, (x - c.x) * c.dx + (z - c.z) * c.dz)), qx = x - c.x - c.dx * t, qz = z - c.z - c.dz * t, d = Math.hypot(qx, qz), R = r + 0.2 * c.s; if (d < R && d > 1e-4) return [x + qx / d * (R - d), z + qz / d * (R - d)]; } return null; }; // walk round it
  return { group, mesh, tick, push, get live() { return live; } };
}
