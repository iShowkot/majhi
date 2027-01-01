// Floating plants of the khals (Dec 20, Shawon: "the waterlilies still feel bare minimum").
// Two kinds, all instanced so thousands cost little:
//  - kochuripana (water hyacinth): rosettes of glossy, upturned, spoon-shaped leaves with swollen bases, and lavender flower spikes
//  - shapla (water lily, the national flower): flat notched pads with veins and a red rim, white and pink flowers that sit open on the water, closed buds
import * as THREE from 'three';

const tex = (size, draw) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// a spoon-shaped leaf, base at the origin, blade running up +y, cupped a little; 2 x 6 quads
function leafGeo() { const g = new THREE.BufferGeometry(), P = [], UV = [], I = [], rows = 7;
  for (let r = 0; r < rows; r++) { const v = r / (rows - 1), w = Math.sin(Math.pow(v, 0.8) * Math.PI) * (0.35 + 0.65 * v) * 0.5 + 0.04 * (1 - v), y = v, bend = v * v * 0.35;
    for (const s of [-1, 0, 1]) { P.push(s * w, y, bend + (s === 0 ? -0.06 : 0.04) * Math.sin(v * Math.PI)); UV.push(0.5 + s * 0.5, v); } }
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < 2; c++) { const a = r * 3 + c, b = a + 1, d = a + 3, e = d + 1; I.push(a, d, b, b, d, e); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  const nr = g.attributes.normal; for (let k = 0; k < nr.count; k++) { const v = new THREE.Vector3(nr.getX(k), nr.getY(k), nr.getZ(k)).lerp(new THREE.Vector3(0, 1, 0.3), 0.6).normalize(); nr.setXYZ(k, v.x, v.y, v.z); } // lit like a rosette, not like a card
  return g; }

// a lily pad: a disc with the V notch, lying flat (y up), radius 1
function padGeo() { const n = 28, notch = 0.32, P = [0, 0, 0], UV = [0.5, 0.5], I = [];
  for (let k = 0; k <= n; k++) { const a = notch / 2 + (Math.PI * 2 - notch) * k / n, rr = 1 + Math.sin(k * 2.3) * 0.015; P.push(Math.cos(a) * rr, 0, Math.sin(a) * rr); UV.push(0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5); if (k) I.push(0, k + 1, k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }

// one lily petal: pointed oval, base at the origin, running out along +z, curling up at the tip
function petalGeo() { const g = new THREE.BufferGeometry(), P = [], UV = [], I = [], rows = 6;
  for (let r = 0; r < rows; r++) { const v = r / (rows - 1), w = Math.sin(Math.pow(v, 0.7) * Math.PI) * 0.42; for (const s of [-1, 0, 1]) { P.push(s * w, v * v * 0.5 + (s === 0 ? -0.03 : 0.02), v); UV.push(0.5 + s * 0.5, v); } }
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < 2; c++) { const a = r * 3 + c, b = a + 1, d = a + 3, e = d + 1; I.push(a, d, b, b, d, e); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }

export function makeFloats(pts, rng, opt = {}) {
  const G = new THREE.Group(), d = new THREE.Object3D(), col = new THREE.Color();
  // ---- textures
  const leafT = tex(128, (g, S) => { const gr = g.createLinearGradient(0, S, 0, 0); gr.addColorStop(0, '#8fa64a'); gr.addColorStop(0.25, '#5c8a2c'); gr.addColorStop(1, '#3f7024'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(200,230,140,.35)'; g.lineWidth = 1; for (let k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(S / 2, S); g.quadraticCurveTo(S / 2 + k * 6, S * 0.5, S / 2 + k * 9, 0); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(S * 0.42, 0, S * 0.08, S); });
  const padT = tex(256, (g, S) => { const c = S / 2, gr = g.createRadialGradient(c, c, 4, c, c, c); gr.addColorStop(0, '#5e8a33'); gr.addColorStop(0.8, '#3d6a22'); gr.addColorStop(0.93, '#4b5a22'); gr.addColorStop(1, '#7a3326'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    for (let k = 0; k < 400; k++) { g.fillStyle = 'rgba(' + (k % 2 ? '120,160,60' : '40,70,25') + ',.12)'; const a = Math.random() * 6.28, r = Math.random() * c * 0.95; g.beginPath(); g.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 2 + Math.random() * 6, 0, 6.28); g.fill(); }
    g.strokeStyle = 'rgba(190,220,130,.35)'; g.lineWidth = 1.2; for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * c * 0.95, c + Math.sin(a) * c * 0.95); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.ellipse(c * 0.8, c * 0.7, c * 0.35, c * 0.2, -0.6, 0, 6.28); g.fill(); });
  const flowerT = tex(64, (g, S) => { g.clearRect(0, 0, S, S); const c = S / 2; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; g.fillStyle = k % 2 ? '#a98be0' : '#9c7fd6'; g.beginPath(); g.ellipse(c + Math.cos(a) * 12, c + Math.sin(a) * 12, 13, 8, a, 0, 6.28); g.fill(); }
    g.fillStyle = '#6a4bb0'; g.beginPath(); g.ellipse(c, c - 9, 7, 9, 0, 0, 6.28); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(c, c - 9, 3.5, 0, 6.28); g.fill(); });
  const petalT = tex(64, (g, S) => { const gr = g.createLinearGradient(0, S, 0, 0); gr.addColorStop(0, '#f6efe0'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(0, 0, S, S); g.strokeStyle = 'rgba(200,190,170,.4)'; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(S / 2, S); g.lineTo(k * S / 6, 0); g.stroke(); } });

  const leafM = new THREE.MeshStandardMaterial({ map: leafT, roughness: 0.38, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.7, emissive: '#22361a', emissiveIntensity: 0.6 });
  const padM = new THREE.MeshStandardMaterial({ map: padT, roughness: 0.32, metalness: 0, envMapIntensity: 0.8, polygonOffset: true, polygonOffsetFactor: -1 });
  const stemM = new THREE.MeshLambertMaterial({ color: '#6f8f3a' });
  const flM = new THREE.MeshLambertMaterial({ map: flowerT, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, emissive: '#2a1a44' });
  const petM = new THREE.MeshStandardMaterial({ map: petalT, roughness: 0.6, side: THREE.DoubleSide, emissive: '#2a2420' });
  const eyeM = new THREE.MeshLambertMaterial({ color: '#f2c230', emissive: '#4a3505' });
  const budM = new THREE.MeshLambertMaterial({ color: '#c9b9a0', emissive: '#1a1510' });

  // ---- decide which spots are hyacinth and which are shapla (lilies like the stiller water close to the bank)
  const hy = [], li = []; pts.forEach((p, i) => (i % 3 === 1 ? li : hy).push(p));
  const plants = []; for (const [x, z] of hy) { const n = 3 + Math.floor(rng() * 6), R = 0.5 + n * 0.12; for (let k = 0; k < n; k++) { const a = rng() * 6.283, r = Math.sqrt(rng()) * R; plants.push([x + Math.cos(a) * r, z + Math.sin(a) * r, 0.7 + rng() * 0.6]); } }

  // hyacinth leaves: 6 per plant, spread round the rosette and leaning out
  const LPP = 8, leaves = new THREE.InstancedMesh(leafGeo(), leafM, plants.length * LPP); let li_ = 0;
  for (const [x, z, s] of plants) { const a0 = rng() * 6.283; for (let k = 0; k < LPP; k++) { const a = a0 + k / LPP * 6.283 + (rng() - 0.5) * 0.5, lean = 0.45 + rng() * 0.45, h = (0.16 + rng() * 0.12) * s;
      d.position.set(x + Math.sin(a) * 0.03, 0.0, z + Math.cos(a) * 0.03); d.rotation.set(0, a, 0); d.rotateX(lean); d.scale.set(h * 0.9, h, h); d.updateMatrix(); leaves.setMatrixAt(li_, d.matrix);
      col.setHSL(0.24 + (rng() - 0.5) * 0.04, 0.55, 0.42 + (rng() - 0.5) * 0.12); leaves.setColorAt(li_++, col); } }
  G.add(leaves);
  // hyacinth flower spikes on about a third of the plants: a stem and 7 lavender flowers stacked up it
  const spikes = plants.filter(() => rng() < 0.35), FPS = 7;
  const stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.012, 1, 4).translate(0, 0.5, 0), stemM, spikes.length);
  const fls = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), flM, spikes.length * FPS);
  spikes.forEach(([x, z, s], i) => { const h = (0.28 + rng() * 0.12) * s; d.position.set(x, 0, z); d.rotation.set((rng() - 0.5) * 0.15, 0, (rng() - 0.5) * 0.15); d.scale.set(1, h, 1); d.updateMatrix(); stems.setMatrixAt(i, d.matrix);
    for (let k = 0; k < FPS; k++) { const a = k * 2.4 + rng(), y = h * (0.55 + k / FPS * 0.45); d.position.set(x + Math.sin(a) * 0.025, y, z + Math.cos(a) * 0.025); d.rotation.set(-0.3, a, 0); d.scale.setScalar(0.07 * s); d.updateMatrix(); fls.setMatrixAt(i * FPS + k, d.matrix); } });
  G.add(stems, fls);

  // shapla patches: 7-16 pads, 1-3 open flowers, a bud or two
  const pads = [], flowers = [], buds = [];
  for (const [x, z] of li) { const n = 7 + Math.floor(rng() * 10), R = 0.7 + n * 0.09;
    for (let k = 0; k < n; k++) { const a = rng() * 6.283, r = Math.sqrt(rng()) * R; pads.push([x + Math.cos(a) * r, z + Math.sin(a) * r, 0.14 + rng() * 0.22, rng() * 6.283, k * 0.0012]); }
    const nf = 1 + Math.floor(rng() * 3); for (let k = 0; k < nf; k++) { const a = rng() * 6.283, r = rng() * R * 0.7; flowers.push([x + Math.cos(a) * r, z + Math.sin(a) * r, 0.75 + rng() * 0.5, rng() < 0.35]); }
    if (rng() < 0.7) { const a = rng() * 6.283, r = rng() * R; buds.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); } }
  const padI = new THREE.InstancedMesh(padGeo(), padM, pads.length);
  pads.forEach(([x, z, s, a, y], i) => { d.position.set(x, 0.032 + y /* Jan 1: only 1 cm over the river the leaves beside the boat sank and came back from picture to picture, where a graphics chip is less exact */, z); d.rotation.set((rng() - 0.5) * 0.04, a, (rng() - 0.5) * 0.04); d.scale.set(s, 1, s); d.updateMatrix(); padI.setMatrixAt(i, d.matrix); col.setHSL(0.25 + (rng() - 0.5) * 0.05, 0.4 + rng() * 0.2, 0.5 + (rng() - 0.5) * 0.16); padI.setColorAt(i, col); });
  G.add(padI);
  // open flowers: an outer ring of 10 petals lying out flat-ish and an inner ring of 8 standing up, with a golden centre
  const PET = 18, petI = new THREE.InstancedMesh(petalGeo(), petM, flowers.length * PET), eyeI = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 5), eyeM, flowers.length);
  flowers.forEach(([x, z, s, pink], i) => { const a0 = rng() * 6.283;
    for (let k = 0; k < PET; k++) { const outer = k < 10, a = a0 + (outer ? k / 10 : (k - 10) / 8 + 0.06) * 6.283; d.position.set(x, 0.05 * s, z); d.rotation.set(0, a, 0); d.rotateX(outer ? -0.25 : -0.95); const L = (outer ? 0.13 : 0.1) * s; d.scale.set(L * 0.9, L, L); d.updateMatrix(); petI.setMatrixAt(i * PET + k, d.matrix);
      col.set(pink ? (outer ? '#f2a7c0' : '#f7c4d4') : (outer ? '#f4f0e6' : '#ffffff')); petI.setColorAt(i * PET + k, col); }
    d.position.set(x, 0.09 * s, z); d.rotation.set(0, 0, 0); d.scale.set(0.035 * s, 0.022 * s, 0.035 * s); d.updateMatrix(); eyeI.setMatrixAt(i, d.matrix); });
  G.add(petI, eyeI);
  const budI = new THREE.InstancedMesh(new THREE.ConeGeometry(0.035, 0.13, 6).translate(0, 0.065, 0), budM, buds.length);
  buds.forEach(([x, z], i) => { d.position.set(x, 0.0, z); d.rotation.set((rng() - 0.5) * 0.3, rng() * 6, (rng() - 0.5) * 0.3); d.scale.setScalar(0.8 + rng() * 0.5); d.updateMatrix(); budI.setMatrixAt(i, d.matrix); });
  G.add(budI);
  G.traverse(o => { if (o.isInstancedMesh) { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; o.receiveShadow = true; o.computeBoundingSphere(); } });
  // drifting rafts of 2-4 hyacinth plants torn loose. Forty of them were up to 230 of the 400 draws of a river picture (every flower was one): now all rafts together are three (Dec 24).
  // raft() gives an empty group that says where a raft is; ride() moves its leaves, stem and flowers there
  G.userData.rafts = N => { const LG = leafGeo(), at = [], L = [], S = [], F = [], hold = [], ims = [];
    const put = (list, i) => { d.updateMatrix(); list.push([i, d.matrix.clone()]); };
    for (let i = 0; i < N; i++) { const n = 2 + Math.floor(rng() * 3), g = new THREE.Group(); hold.push(g);
      for (let p = 0; p < n; p++) { const px = (rng() - 0.5) * 0.7, pz = (rng() - 0.5) * 0.7, s = 0.7 + rng() * 0.5, a0 = rng() * 6.283;
        for (let k = 0; k < LPP; k++) { const a = a0 + k / LPP * 6.283, h = (0.16 + rng() * 0.12) * s; d.position.set(px, 0, pz); d.rotation.set(0, a, 0); d.rotateX(0.45 + rng() * 0.45); d.scale.set(h * 0.9, h, h); put(L, i); } }
      if (rng() < 0.5) { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.setScalar(1); put(S, i); for (let k = 0; k < FPS; k++) { const a = k * 2.4; d.position.set(Math.sin(a) * 0.025, 0.16 + k * 0.02, Math.cos(a) * 0.025); d.rotation.set(-0.3, a, 0); d.scale.setScalar(0.07); put(F, i); } }
      at.push(NaN, NaN, NaN); }
    const all = new THREE.Group(); for (const [geo, mat, list] of [[LG, leafM, L], [new THREE.CylinderGeometry(0.008, 0.012, 0.3, 4).translate(0, 0.15, 0), stemM, S], [fls.geometry, flM, F]]) { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((e, k) => m.setMatrixAt(k, e[1])); m.frustumCulled = false; all.add(m); ims.push([m, list]); }
    const ride = () => { let moved = false; for (let i = 0; i < N; i++) { const p = hold[i].position; if (at[i * 3] !== p.x || at[i * 3 + 1] !== p.y || at[i * 3 + 2] !== p.z) { at[i * 3] = p.x; at[i * 3 + 1] = p.y; at[i * 3 + 2] = p.z; moved = true; } } if (!moved) return;
      for (const [m, list] of ims) { const a = m.instanceMatrix.array; for (let k = 0; k < list.length; k++) { const i = list[k][0] * 3, e = list[k][1].elements; a[k * 16 + 12] = e[12] + at[i]; a[k * 16 + 13] = e[13] + at[i + 1]; a[k * 16 + 14] = e[14] + at[i + 2]; } m.instanceMatrix.needsUpdate = true; } };
    return { all, hold, ride }; };
  G.userData.counts = { hyacinthPlants: plants.length, spikes: spikes.length, lilyPads: pads.length, lilyFlowers: flowers.length, buds: buds.length };
  return G;
}
