// High graphics level: close-range ground detail (Dec 21).
// Soft contact shadows under every trunk, fallen leaves and short grass on the forest floor around a centre point.
// Everything here uses its own random numbers, so switching the level on never moves a tree or a mission site.
// For now the floor detail is laid once around the start jetty (the showcase area); the plan is to move it with the player.

const rngOf = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function makeHifi(THREE, { groundY, bankD, canvasTex, trunkPts, centre, radius = 130, clear = () => false, uTime }) {
  const out = [], D = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), nrm = new THREE.Vector3(), q = new THREE.Quaternion(), qy = new THREE.Quaternion(), col = new THREE.Color();
  const normalAt = (x, z) => { const e = 0.8; nrm.set(groundY(x - e, z) - groundY(x + e, z), 2 * e, groundY(x, z - e) - groundY(x, z + e)).normalize(); return nrm; };
  const lay = (x, z, yaw, lift) => { D.position.set(x, groundY(x, z) + lift, z); q.setFromUnitVectors(up, normalAt(x, z)); qy.setFromAxisAngle(up, yaw); D.quaternion.copy(q).multiply(qy); };

  // ---- contact shadows: a soft dark disc where each trunk meets the ground
  { const tex = canvasTex(128, g => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(0.35, 'rgba(0,0,0,.55)'); gr.addColorStop(0.7, 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
    const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.62, color: 0x0a0806, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const pts = trunkPts.filter(p => groundY(p.x, p.z) > 0.12), m = new THREE.InstancedMesh(geo, mat, pts.length), r = rngOf(5);
    pts.forEach((p, i) => { lay(p.x, p.z, r() * 6.28, 0.05); const s = (p.r || 1.6) * (0.85 + r() * 0.5); D.scale.set(s, 1, s * (0.8 + r() * 0.4)); D.updateMatrix(); m.setMatrixAt(i, D.matrix); });
    m.renderOrder = 1; m.userData.range = 150; out.push(m); }

  // ---- fallen leaves: small flat leaves in the colours that drop from gewa, sundari and keora
  { const r = rngOf(17), tex = canvasTex(256, g => { /* 4 x 4 sheet of single leaves */
      for (let k = 0; k < 16; k++) { const cx = (k % 4) * 64 + 32, cy = Math.floor(k / 4) * 64 + 32, kind = r();
        const h = kind < 0.35 ? 28 + r() * 16 : kind < 0.6 ? 44 + r() * 12 : kind < 0.75 ? 8 + r() * 14 : 70 + r() * 30, s = 38 + r() * 26, l = kind < 0.75 ? 26 + r() * 20 : 22 + r() * 12;
        g.save(); g.translate(cx, cy); g.rotate(r() * 6.28); const ln = 22 + r() * 6, wd = 9 + r() * 5;
        g.beginPath(); g.moveTo(-ln, 0); g.quadraticCurveTo(-ln * 0.2, -wd * 1.3, ln, 0); g.quadraticCurveTo(-ln * 0.2, wd * 1.3, -ln, 0); g.fillStyle = `hsl(${h},${s}%,${l}%)`; g.fill();
        g.save(); g.clip(); g.fillStyle = `hsla(${h + 6},${s}%,${l + 8}%,.8)`; g.fillRect(-ln, -wd * 1.4, ln * 2, wd * 1.4); for (let d = 0; d < 5; d++) { g.fillStyle = `hsla(${h - 10},${s}%,${l - 12}%,.5)`; g.beginPath(); g.arc((r() - 0.5) * ln * 1.6, (r() - 0.5) * wd * 1.6, 1 + r() * 2.5, 0, 6.28); g.fill(); } g.restore();
        g.strokeStyle = `hsla(${h},${s - 10}%,${l + 16}%,.8)`; g.lineWidth = 1; g.beginPath(); g.moveTo(-ln * 0.95, 0); g.lineTo(ln * 0.9, 0); g.stroke(); g.restore(); } });
    tex.anisotropy = 8;
    const N = 46000, geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), uvo = new Float32Array(N * 2);
    geo.setAttribute('uvo', new THREE.InstancedBufferAttribute(uvo, 2));
    const mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.4, side: THREE.DoubleSide }); mat.alphaToCoverage = true;
    mat.onBeforeCompile = sh => { sh.vertexShader = 'attribute vec2 uvo;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = vMapUv * .25 + uvo;'); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
    const m = new THREE.InstancedMesh(geo, mat, N); let n = 0;
    for (let tries = 0; n < N && tries < N * 6; tries++) { const a = r() * 6.28, rr = Math.sqrt(r()) * radius, x = centre.x + Math.cos(a) * rr, z = centre.z + Math.sin(a) * rr, d = bankD(x, z); if (d < 0.9) continue;
      if (r() > 0.35 + 0.65 * Math.min(1, d / 12)) continue; /* fewer on the tide-washed edge */
      lay(x, z, r() * 6.28, 0.025 + r() * 0.02); D.rotateX((r() - 0.5) * 0.5); D.rotateZ((r() - 0.5) * 0.5); const s = 0.13 + r() * 0.12; D.scale.set(s, s, s); D.updateMatrix(); m.setMatrixAt(n, D.matrix);
      uvo[n * 2] = Math.floor(r() * 4) * 0.25; uvo[n * 2 + 1] = Math.floor(r() * 4) * 0.25; col.setHSL(0, 0, 0.72 + r() * 0.28); m.setColorAt(n, col); n++; }
    m.count = n; m.receiveShadow = true; m.userData.range = 60; out.push(m); }

  // ---- short grass: tufts of fine blades, thicker along the bank top and in light gaps, kept low on the footpath
  { const r = rngOf(29), tex = canvasTex(256, g => { g.lineCap = 'round';
      for (let k = 0; k < 110; k++) { const x = 20 + r() * 216, lean = (r() - 0.5) * 70, hgt = 90 + r() * 150, w = 2 + r() * 2.4, h = 66 + r() * 30, l = 13 + r() * 13;
        const gr = g.createLinearGradient(0, 256, 0, 256 - hgt); gr.addColorStop(0, `hsl(${h - 10},32%,${l - 8}%)`); gr.addColorStop(1, `hsl(${h},${30 + r() * 14}%,${l + 10}%)`);
        g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.moveTo(x, 258); g.quadraticCurveTo(x + lean * 0.2, 256 - hgt * 0.6, x + lean, 256 - hgt); g.stroke(); } });
    tex.anisotropy = 8;
    const quad = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), g2 = quad.clone().rotateY(Math.PI / 2), pos = new Float32Array(8 * 3), uv = new Float32Array(8 * 2), nor = new Float32Array(8 * 3);
    pos.set(quad.attributes.position.array, 0); pos.set(g2.attributes.position.array, 12); uv.set(quad.attributes.uv.array, 0); uv.set(quad.attributes.uv.array, 8); for (let k = 0; k < 8; k++) nor[k * 3 + 1] = 1; /* blades take the light like the ground they stand on */
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex([0, 2, 1, 2, 3, 1, 4, 6, 5, 6, 7, 5]);
    const mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.35, side: THREE.DoubleSide }); mat.alphaToCoverage = true;
    mat.onBeforeCompile = sh => { sh.uniforms.uTime = uTime; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 iw = modelMatrix * instanceMatrix * vec4(0.,0.,0.,1.); float k = position.y * position.y * .09;
      transformed.x += sin(uTime*1.9 + iw.x*.7 + iw.z*.5) * k; transformed.z += cos(uTime*1.4 + iw.x*.4 - iw.z*.6) * k;`); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
    const N = 90000, m = new THREE.InstancedMesh(geo, mat, N); let n = 0;
    const patch = (x, z) => { const a = Math.sin(x * 0.11 + z * 0.07) + Math.sin(x * 0.05 - z * 0.13 + 2) + Math.sin(x * 0.23 + z * 0.19 + 5) * 0.5; return a * 0.2 + 0.5; };
    for (let tries = 0; n < N && tries < N * 8; tries++) { const a = r() * 6.28, rr = Math.sqrt(r()) * radius * 0.85, x = centre.x + Math.cos(a) * rr, z = centre.z + Math.sin(a) * rr, d = bankD(x, z); if (d < 1.3) continue;
      const edge = Math.max(0, 1 - Math.abs(d - 3.2) / 3), path = clear(x, z), pk = patch(x, z), dens = Math.max(edge * 0.95, Math.min(1, Math.max(0, (pk - 0.5) * 6))) * (path ? 0.45 : 1); if (r() > dens) continue;
      lay(x, z, r() * 6.28, -0.02); const hgt = (path ? 0.1 + r() * 0.1 : 0.16 + r() * 0.3 + edge * 0.18), w = 0.45 + r() * 0.45; D.scale.set(w, hgt, w); D.updateMatrix(); m.setMatrixAt(n, D.matrix);
      col.setHSL(0.19 + r() * 0.06, 0.2 + r() * 0.2, 0.55 + r() * 0.3); m.setColorAt(n, col); n++; }
    m.count = n; m.receiveShadow = true; m.userData.range = 75; out.push(m); }
  return out;
}

// ---- scanned models (Poly Haven, CC0; simplified with gltfpack): twisted bank trees, ferns, twiggy shrubs, saplings, stumps and driftwood
export function loadHifiModels(THREE, GLTFLoader, { scene, groundY, bankD, centre, clear = () => false, base = 'hi/', v = '', hero = [] }) {
  const r = rngOf(41), D = new THREE.Object3D(), M = new THREE.Matrix4(), ld = new GLTFLoader(), taken = [];
  const free = (x, z, gap) => { for (const t of taken) if (Math.hypot(x - t[0], z - t[1]) < Math.max(gap, t[2])) return false; return true; };
  const spots = (n, rMin, rMax, dMin, dMax, gap) => { const out = []; for (let tries = 0; out.length < n && tries < n * 60; tries++) { const a = r() * 6.28, rr = rMin + Math.sqrt(r()) * (rMax - rMin), x = centre.x + Math.cos(a) * rr, z = centre.z + Math.sin(a) * rr, d = bankD(x, z); if (d < dMin || d > dMax || clear(x, z) || !free(x, z, gap)) continue; if (gap > 0) taken.push([x, z, gap]); out.push([x, z]); } return out; };
  const put = (file, pts, o) => ld.load(base + file + '.glb' + v, g => { g.scene.updateMatrixWorld(true); const made = [];
    g.scene.traverse(m => { if (!m.isMesh) return; const geo = m.geometry, mat = m.material; /* positions are quantized integers: keep the node matrix and fold it into each instance instead of baking it */ if (mat.transparent || mat.alphaTest > 0) { mat.transparent = false; mat.alphaTest = 0.4; mat.alphaToCoverage = true; mat.side = THREE.DoubleSide; mat.depthWrite = true; }
      mat.envMapIntensity = 0.5; const im = new THREE.InstancedMesh(geo, mat, pts.length); im.castShadow = !!o.shadow; im.receiveShadow = true; im.userData.nodeM = m.matrixWorld.clone(); made.push(im); });
    const rr = rngOf(o.seed || 3);
    pts.forEach((p, i) => { const s = o.s[0] + rr() * (o.s[1] - o.s[0]); D.position.set(p[0], groundY(p[0], p[1]) - (o.sink || 0) * s, p[1]); D.rotation.set((rr() - 0.5) * (o.tilt || 0), rr() * 6.28, (rr() - 0.5) * (o.tilt || 0)); D.scale.set(s, s * (0.9 + rr() * 0.25), s); D.updateMatrix(); for (const im of made) im.setMatrixAt(i, M.multiplyMatrices(D.matrix, im.userData.nodeM)); });
    for (const im of made) { im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); scene.add(im); } (window._hifiM = window._hifiM || []).push(...made); });
  // big things first, so the small ones keep clear of them
  const hA = hero.filter((p, i) => i % 2 === 0), hB = hero.filter((p, i) => i % 2 === 1); for (const p of hero) taken.push([p[0], p[1], 7]); /* trees set by hand where the player starts */
  put('island_tree_01', [...hA, ...spots(16, 7, 140, 2.2, 16, 9)], { s: [1.5, 2.3], sink: 0.08, shadow: true, seed: 5 });
  put('island_tree_02', [...hB, ...spots(18, 7, 140, 1.8, 16, 8)], { s: [1.7, 2.6], sink: 0.08, shadow: true, seed: 6 });
  put('tree_stump_01', spots(12, 6, 110, 1.5, 30, 3), { s: [0.7, 1.2], sink: 0.06, shadow: true, seed: 7 });
  put('dead_tree_trunk_02', spots(12, 6, 120, 0.4, 5, 5), { s: [0.9, 1.6], sink: 0.12, tilt: 0.2, shadow: true, seed: 8 });
  put('shrub_02', spots(120, 5, 120, 2, 40, 2.2), { s: [0.55, 1.0], sink: 0.02, shadow: true, seed: 9 });
  put('pachira_aquatica_01', spots(110, 5, 110, 2.5, 40, 1.6), { s: [0.5, 1.1], sink: 0.02, seed: 10 });
  put('fern_02', spots(420, 4, 110, 2.5, 40, 0), { s: [0.7, 1.5], sink: 0.01, seed: 11 });
}
