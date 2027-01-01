// Close-range ground (Dec 22): a fine 0.6 m mud grid that follows the camera over the coarse 3 m terrain, so riverbanks are smooth
// instead of sawtoothed, plus grass along the bank lip and fallen leaves on the forest floor.
// Placement is hashed from the map position, so nothing moves when the patch re-centres, and the shared random generator is never used.
const h2 = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };

export const bedByte = y => Math.max(0, Math.min(255, Math.round((y + 3) / 5 * 255))); // -3 m .. +2 m
export function makeBank(THREE, { material, fineH, groundY, colorAt, bankD, inTile, ox, oz, uBox, canvasTex, uTime, clear, meadowK, floor = true, uBed, sand }) {
  const N = 180, ST = 0.6, HALF = N * ST / 2, SNAP = ST * 10, V = N + 1, group = new THREE.Group();
  const mk = () => { const g = new THREE.BufferGeometry(); for (const [n, s] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) { const a = new THREE.BufferAttribute(new Float32Array(V * V * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); }
    const I = new Uint32Array(N * N * 6); let k = 0; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const a = z * V + x, b = a + V, c = b + 1, d = a + 1; I[k++] = a; I[k++] = b; I[k++] = d; I[k++] = b; I[k++] = c; I[k++] = d; }
    g.setIndex(new THREE.BufferAttribute(I, 1)); const m = new THREE.Mesh(g, material); m.receiveShadow = true; m.frustumCulled = false; m.visible = false; group.add(m); return m; };
  const M = [mk(), mk()], col = new THREE.Color(), H = new Float32Array((V + 2) * (V + 2)); let front = 0, laid = 0, job = null, cx = 1e9, cz = 1e9;

  // ---- grass on the bank lip and fallen leaves
  let F = null; if (floor) {
    const D = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), nn = new THREE.Vector3(), q = new THREE.Quaternion(), qy = new THREE.Quaternion();
    const lay = (x, z, yaw, lift) => { const e = 0.5; nn.set(fineH(x - e, z) - fineH(x + e, z), 2 * e, fineH(x, z - e) - fineH(x, z + e)).normalize(); D.position.set(x, fineH(x, z) + lift, z); q.setFromUnitVectors(up, nn); qy.setFromAxisAngle(up, yaw); D.quaternion.copy(q).multiply(qy); };
    const gT = canvasTex(256, g => { g.lineCap = 'round'; for (let k = 0; k < 95; k++) { const r = s => h2(k, s, 3), x = 24 + r(1) * 208, lean = (r(2) - 0.5) * 90, hgt = 80 + r(3) * 160, h = 62 + r(4) * 34, l = 15 + r(5) * 15, gr = g.createLinearGradient(0, 256, 0, 256 - hgt);
      gr.addColorStop(0, `hsl(${h - 14},30%,${l - 6}%)`); gr.addColorStop(1, `hsl(${h},${32 + r(6) * 16}%,${l + 14}%)`); g.fillStyle = gr; const w = 2.2 + r(7) * 2.6, tx = x + lean, ty = 256 - hgt; g.beginPath(); g.moveTo(x - w, 256); g.quadraticCurveTo(x + lean * 0.2 - w, 256 - hgt * 0.6, tx, ty); g.quadraticCurveTo(x + lean * 0.2 + w, 256 - hgt * 0.6, x + w, 256); g.fill(); } }); gT.anisotropy = 8;
    const quad = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), P = [], T = [], Nn = [], I = []; for (let k = 0; k < 3; k++) { const g = quad.clone().rotateY(k * Math.PI / 3); P.push(...g.attributes.position.array); T.push(...g.attributes.uv.array); for (let i = 0; i < 4; i++) Nn.push(0, 1, 0); const o = k * 4; I.push(o, o + 2, o + 1, o + 2, o + 3, o + 1); }
    const gG = new THREE.BufferGeometry(); gG.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gG.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); gG.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); gG.setIndex(I);
    const flat = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
    const gM = new THREE.MeshLambertMaterial({ map: gT, alphaTest: 0.35, side: THREE.DoubleSide }); gM.alphaToCoverage = true;
    gM.onBeforeCompile = sh => { sh.uniforms.uTime = uTime; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 iw = modelMatrix * instanceMatrix * vec4(0.,0.,0.,1.); float k = position.y * position.y * .1; transformed.x += sin(uTime*1.9 + iw.x*.7 + iw.z*.5) * k; transformed.z += cos(uTime*1.4 + iw.x*.4 - iw.z*.6) * k;`); flat(sh); };
    const lT = canvasTex(256, g => { for (let k = 0; k < 16; k++) { const r = s => h2(k, s, 9), c = r(1), h = c < 0.4 ? 26 + r(2) * 16 : c < 0.65 ? 44 + r(2) * 12 : c < 0.8 ? 10 + r(2) * 12 : 68 + r(2) * 26, s = 34 + r(3) * 24, l = 24 + r(4) * 18, ln = 24 + r(5) * 5, wd = 9 + r(6) * 5;
      g.save(); g.translate((k % 4) * 64 + 32, (k >> 2) * 64 + 32); g.rotate(r(7) * 6.28); const b = () => { g.beginPath(); g.moveTo(-ln, 0); g.quadraticCurveTo(-ln * 0.2, -wd * 1.3, ln, 0); g.quadraticCurveTo(-ln * 0.2, wd * 1.3, -ln, 0); }; b(); g.fillStyle = `hsl(${h},${s}%,${l}%)`; g.fill(); g.save(); b(); g.clip(); g.fillStyle = `hsl(${h + 5},${s}%,${l + 7}%)`; g.fillRect(-ln, -wd * 1.4, ln * 2, wd * 1.4); g.restore(); g.strokeStyle = `hsl(${h},${s - 10}%,${l + 14}%)`; g.beginPath(); g.moveTo(-ln, 0); g.lineTo(ln * 0.9, 0); g.stroke(); g.restore(); } }); lT.anisotropy = 8;
    const LN = 13000, GN = 7000, lG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), uvo = new THREE.InstancedBufferAttribute(new Float32Array(LN * 2), 2); lG.setAttribute('uvo', uvo);
    const lM = new THREE.MeshLambertMaterial({ map: lT, alphaTest: 0.4, side: THREE.DoubleSide }); lM.alphaToCoverage = true;
    lM.onBeforeCompile = sh => { sh.vertexShader = 'attribute vec2 uvo;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = vMapUv * .25 + uvo;'); flat(sh); };
    const mI = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; o.receiveShadow = true; o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); group.add(o); return o; };
    F = { grass: mI(gG, gM, GN), leaf: mI(lG, lM, LN), GN, LN, uvo, lay, D };
  }
  const S = 24; // scatter tile: rebuilt round the camera, a few rows a frame
  let fx = 1e9, fz = 1e9, fj = null;
  const floorStep = (px, pz, all) => { if (!F) return; if (!fj && Math.hypot(px - fx, pz - fz) > 5) { fx = px; fz = pz; const R = 40, C = 0.5, i0 = Math.floor((px + ox - R) / C), k0 = Math.floor((pz + oz - R) / C); fj = { R, C, i0, k: k0, i1: i0 + 2 * R / C, k1: k0 + 2 * R / C, g: [], l: [] }; }
    if (!fj) return; const j = fj;
    for (let n = 0; (all || n < S) && j.k < j.k1; n++, j.k++) for (let i = j.i0; i < j.i1; i++) { const x = (i + h2(i, j.k, 1)) * j.C - ox, z = (j.k + h2(i, j.k, 2)) * j.C - oz, rr = Math.hypot(x - fx, z - fz); if (rr > j.R || !inTile(x, z)) continue; const d = bankD(x, z); if (d < 1.0 || (sand && sand(x, z))) continue; const u = h2(i, j.k, 3), thin = Math.min(1, (j.R - rr) / 14);
      const pt = Math.sin((x + ox) * 0.11 + (z + oz) * 0.07) + Math.sin((x + ox) * 0.05 - (z + oz) * 0.13 + 2) + Math.sin((x + ox) * 0.23 + (z + oz) * 0.19 + 5) * 0.5, edge = Math.max(0, 1 - Math.abs(d - 2.9) / 2.1), path = clear(x, z) /* trodden ground: no grass; flattened tufts read as dark crosses from above */, dg = Math.max(edge * (0.45 + 0.25 * pt), Math.min(0.55, Math.max(0, pt * 0.35 - 0.1))) * (path ? 0 : 1) * (meadowK(x, z) > 0.3 ? 0 : 1);
      if (u < dg * thin) j.g.push([x, z, i, j.k, edge]); else if (d > 1.6 && u > 1 - 0.75 * Math.min(1, d / 7) * (path ? 0.4 : 1) * Math.min(1, Math.max(0, (28 - rr) / 10))) j.l.push([x, z, i, j.k]); }
    if (j.k < j.k1) return; const { D, lay } = F, part = all ? 1e9 : 450; let n = j.gn || 0; // laid a few hundred a frame into the spare buffers, shown when all are down
    if (!j.gi) { j.gi = new Float32Array(F.GN * 16); j.gc = new Float32Array(F.GN * 3); j.li = new Float32Array(F.LN * 16); j.lc = new Float32Array(F.LN * 3); j.u = new Float32Array(F.LN * 2); }
    const gEnd = Math.min(j.g.length, F.GN), lEnd = Math.min(j.l.length, F.LN); let left = part;
    for (; n < gEnd && left > 0; left--) { const [x, z, i, k, e] = j.g[n]; lay(x, z, h2(i, k, 4) * 6.28, -0.03); const w = 0.4 + h2(i, k, 5) * 0.4, hh = 0.17 + h2(i, k, 6) * 0.22 + e * 0.16; D.scale.set(w, hh, w); D.updateMatrix(); D.matrix.toArray(j.gi, n * 16); col.setHSL(0.17 + h2(i, k, 7) * 0.07, 0.22, 0.44 + h2(i, k, 8) * 0.26); col.toArray(j.gc, 3 * n++); } j.gn = n; if (n < gEnd) return;
    n = j.ln || 0; for (; n < lEnd && left > 0; left--) { const [x, z, i, k] = j.l[n]; lay(x, z, h2(i, k, 4) * 6.28, 0.025); D.rotateX((h2(i, k, 5) - 0.5) * 0.5); D.rotateZ((h2(i, k, 6) - 0.5) * 0.5); const s = 0.11 + h2(i, k, 7) * 0.1; D.scale.set(s, s, s); D.updateMatrix(); D.matrix.toArray(j.li, n * 16); col.setScalar(0.65 + h2(i, k, 8) * 0.35); col.toArray(j.lc, n * 3); j.u[n * 2] = Math.floor(h2(i, k, 9) * 4) * 0.25; j.u[n * 2 + 1] = Math.floor(h2(i, k, 10) * 4) * 0.25; n++; } j.ln = n; if (n < lEnd) return;
    F.grass.instanceMatrix.array.set(j.gi); F.grass.instanceColor.array.set(j.gc); F.leaf.instanceMatrix.array.set(j.li); F.leaf.instanceColor.array.set(j.lc); F.uvo.array.set(j.u); F.grass.count = gEnd; F.leaf.count = lEnd;
    for (const m of [F.grass, F.leaf]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } F.uvo.needsUpdate = true; fj = null; };

  const W2 = V + 2;
  const bed = uBed && new THREE.DataTexture(new Uint8Array(V * V), V, V, THREE.RedFormat); if (bed) { bed.minFilter = bed.magFilter = THREE.LinearFilter; bed.unpackAlignment = 1; } // the river bed's height for the water: how deep is it here
  const step = (px, pz, all = false) => {
    if (!job && Math.max(Math.abs(px - cx), Math.abs(pz - cz)) > SNAP) job = { x: Math.round(px / SNAP) * SNAP, z: Math.round(pz / SNAP) * SNAP, r: 0, ph: 0 };
    if (job) { const j = job, x0 = j.x - HALF, z0 = j.z - HALF;
      for (let n = 0; (all || n < 12) && j.ph === 0; n++) { const iz = j.r, z = z0 + (iz - 1) * ST; for (let ix = 0; ix < W2; ix++) { const x = x0 + (ix - 1) * ST, e = HALF - Math.max(Math.abs(x - j.x), Math.abs(z - j.z)); let y = e > -ST ? fineH(x, z) : 0; if (e < 6) { const k = Math.max(0, Math.min(1, e / 6)), c = groundY(x, z); y = c + (y - c) * k; } H[iz * W2 + ix] = y; } if (++j.r >= W2) { j.ph = 1; j.r = 0; } }
      const m = M[1 - front], A = m.geometry.attributes, P = A.position.array, Nr = A.normal.array, C = A.color.array, T = A.uv.array;
      for (let n = 0; (all || n < 24) && j.ph === 1; n++) { const iz = j.r, z = z0 + iz * ST; for (let ix = 0; ix < V; ix++) { const x = x0 + ix * ST, i = iz * V + ix, h = (iz + 1) * W2 + ix + 1, y = H[h]; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; const nx = H[h - 1] - H[h + 1], nz = H[h - W2] - H[h + W2], l = Math.hypot(nx, 2 * ST, nz); Nr[i * 3] = nx / l; Nr[i * 3 + 1] = 2 * ST / l; Nr[i * 3 + 2] = nz / l; colorAt(x, z, y, col); C[i * 3] = col.r; C[i * 3 + 1] = col.g; C[i * 3 + 2] = col.b; T[i * 2] = x / uBox.w + 0.5; T[i * 2 + 1] = 0.5 - z / uBox.h; } if (++j.r >= V) j.ph = 2; }
      if (j.ph === 2) { for (const n in A) A[n].needsUpdate = true; M[front].visible = false; m.visible = true; front = 1 - front; laid++; cx = j.x; cz = j.z; uBox.value.set(cx, cz, HALF - 0.02); if (uBed) { const d = bed.image.data; for (let iz = 0; iz < V; iz++) for (let ix = 0; ix < V; ix++) d[iz * V + ix] = bedByte(H[(iz + 1) * W2 + ix + 1]); bed.needsUpdate = true; uBed.value = bed; } job = null; } }
    floorStep(px, pz, all); };
  // the height of the patch as it is drawn now, or null outside it (the coarse ground shows there)
  const heightAt = (x, z) => { const m = M[front]; if (!m.visible) return null; const fx = (x - cx + HALF) / ST, fz = (z - cz + HALF) / ST, ix = Math.floor(fx), iz = Math.floor(fz); if (ix < 0 || iz < 0 || ix >= N || iz >= N) return null; const P = m.geometry.attributes.position.array, h = (a, b) => P[(b * V + a) * 3 + 1], u = fx - ix, v = fz - iz, b = h(ix, iz + 1), d = h(ix + 1, iz);
    if (u + v <= 1) { const a = h(ix, iz); return a + (d - a) * u + (b - a) * v; } const c = h(ix + 1, iz + 1); return c + (b - c) * (1 - u) + (d - c) * (1 - v); };
  return { group, meshes: M, floor: F, step, heightAt, get laid() { return laid; } }; // laid: counts up each time the fine ground moves, so whoever was set down once can be set down again
}
