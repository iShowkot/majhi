// The Nishi's own shape (Dec 24, Shawon: "this mission can be more fearsome", then: she is a woman, as people tell it). A drowned woman in a wet, torn white sari, and got wrong: too tall, arms to the knees, the mouth hangs open, no eyes, hair to the waist.
// Made in code from the free community body 'sareew' (CC0), so there is nothing new to download. Places on the face are measured on that model at 1.7 m, in metres from the ground.
const FACE = { eyeY: 1.555, eyeX: 0.0315, lipY: 1.495, chinY: 1.461, top: 1.70 };
export const BODY = 'sareew', SIZE = [0.98, 1.23, 0.98], TALL = 1.56; // the model is 1.56 m: she stands 1.92 m
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// a grey, drowned copy of a colour picture
function drowned(THREE, map) { const im = map.image, n = Math.min(1024, im.width || 1024), c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.drawImage(im, 0, 0, n, n);
  x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.globalAlpha = 0.86; x.fillRect(0, 0, n, n); x.globalAlpha = 1; x.globalCompositeOperation = 'multiply'; x.fillStyle = '#a9bdb8'; x.fillRect(0, 0, n, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = map.colorSpace; t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.channel = map.channel; t.repeat.copy(map.repeat); t.offset.copy(map.offset); t.rotation = map.rotation; t.anisotropy = map.anisotropy; return t; }

function hairOf(THREE, few) { const P = [], I = [], N = few ? 46 : 84; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < N; k++) { const a = -Math.PI + (k + rnd() * 0.8) / N * 2 * Math.PI, front = Math.max(0, Math.cos(a)), side = Math.sin(a), parting = front > 0.5 && k % 5 > 1; if (parting) continue; // a gap in the middle, where the face shows
    const len = front > 0.3 ? 0.34 + rnd() * 0.42 : 0.55 + rnd() * 0.32, w = front > 0.5 ? 0.0012 + rnd() * 0.0026 : 0.006 + rnd() * 0.011, r0 = 0.045 + rnd() * 0.03, sway = (rnd() - 0.5) * (front > 0.5 ? 0.11 : 0.035), b = P.length / 3, M = 9;
    for (let i = 0; i <= M; i++) { const u = i / M, over = Math.min(1, u * 4.2), e = Math.sin(over * Math.PI / 2), r = r0 * (1 - e) + (0.108 + 0.012 * rnd()) * e - u * u * 0.012, down = Math.max(0, u - 0.3), to = side > 0.55 || side < -0.55 ? (k % 2 ? 1 : -1) : Math.cos(a) >= 0 ? 1 : -1, y = 0.205 - (1 - Math.cos(over * Math.PI / 2)) * 0.09 - Math.max(0, u - 0.24) / 0.76 * len, cx = Math.sin(a) * r * 1.02 + sway * u * u, cz = Math.cos(a) * r * 1.22 + 0.035 + to * Math.min(0.13, down * 0.62) * (1 - 0.6 * Math.abs(Math.cos(a))), hw = w * (i === M ? 0.12 : 1 - 0.45 * u); P.push(cx - Math.cos(a) * hw, y, cz + Math.sin(a) * hw, cx + Math.cos(a) * hw, y, cz - Math.sin(a) * hw); if (i) { const q = b + i * 2; I.push(q - 2, q - 1, q, q - 1, q + 1, q); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#07080a', roughness: 0.28, metalness: 0, side: THREE.DoubleSide })); }

// the face needs finer triangles than the body has: every triangle inside the box is cut in four, twice
function finer(THREE, g, inside, times) { const names = Object.keys(g.attributes), D = {}, size = {}; for (const n of names) { const a = g.attributes[n], s = size[n] = a.itemSize, d = D[n] = []; for (let i = 0; i < a.count; i++) for (let c = 0; c < s; c++) d.push(n === 'skinIndex' ? a.getComponent(i, c) : a.getComponent(i, c)); }
  let I = g.index ? Array.from(g.index.array) : [...Array(g.attributes.position.count).keys()]; const P = D.position;
  for (let r = 0; r < times; r++) { const out = [], mid = new Map(), m = (a, b) => { const key = a < b ? a * 1e6 + b : b * 1e6 + a; let v = mid.get(key); if (v != null) return v; v = P.length / 3; for (const n of names) { const d = D[n], s = size[n], hard = n === 'skinIndex' || n === 'skinWeight'; for (let c = 0; c < s; c++) d.push(hard ? d[a * s + c] : (d[a * s + c] + d[b * s + c]) / 2); } mid.set(key, v); return v; };
    for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (inside(P, a) && inside(P, b) && inside(P, c)) { const x = m(a, b), y = m(b, c), z = m(c, a); out.push(a, x, z, x, b, y, z, y, c, x, y, z); } else out.push(a, b, c); } I = out; }
  const G = new THREE.BufferGeometry(); for (const n of names) G.setAttribute(n, n === 'skinIndex' ? new THREE.Uint16BufferAttribute(D[n], size[n]) : new THREE.Float32BufferAttribute(D[n], size[n])); G.setIndex(I); return G; }

export function makeForm(THREE, R, few) { const hs = R.g.scale.x, bn = R.bn;
  R.g.updateMatrixWorld(true); const headY = R.head.getWorldPosition(new THREE.Vector3()).y - R.g.getWorldPosition(new THREE.Vector3()).y;
  for (const o of R.meshes) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, k = 1.7 / (bb.max.y - bb.min.y), y0 = bb.min.y, g = finer(THREE, o.geometry, (P, i) => P[i * 3 + 2] > 0 && (P[i * 3 + 1] - y0) * k > 1.34 && Math.abs(P[i * 3] * k) < 0.12, 2), A = g.attributes.position, n = A.count, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { let x = A.getX(i), y = A.getY(i), z = A.getZ(i); const X = Math.abs(x * k), Y = (y - y0) * k, Z = z * k; let v = Y > 1.40 && X < 0.12 ? 1.7 : 0.85;
      if (Y > 1.43 && Z < 0.0) v = 0.05; else if (Y > 1.625 && X < 0.12) v = 0.16; // the flowers in the knot of hair, and the hair itself
      if (Y < 0.95) { const a = Math.atan2(x, z), w = Math.sin(a * 5 + Y * 9) * 0.5 + Math.sin(a * 13 - Y * 17 + 1) * 0.3 + Math.sin(a * 29 + 2) * 0.2; v *= 1 - 0.5 * ss(0.62 + w * 0.16, 0.12, Y); if (Y > 0.05 && Y < 0.24 + w * 0.2 && Math.sin(a * 23 + Y * 4) > 0.1) v = 0; } // river mud up to the knees, and a hem in rags
      if (Y > 1.38 && X < 0.09) { const F = ss(0.05, 0.09, Z);
        { const w = ss(0.047, 0.018, X) * F, d = Y >= FACE.lipY ? 0 : Y > FACE.lipY - 0.009 ? (FACE.lipY - Y) / 0.009 : ss(1.395, 1.455, Y); y -= 0.062 * d * w / k; z -= 0.012 * d * w / k; v *= 1 - ss(0.0085, 0.0045, Math.abs(Y - FACE.lipY + 0.0045)) * ss(0.036, 0.022, X) * F; } // the jaw hangs; the stretched gap is black
        { const e = Math.hypot((X - FACE.eyeX) / 1.25, Y - FACE.eyeY), h = ss(0.026, 0.012, e) * F; z -= 0.011 * h / k; v *= 1 - ss(0.027, 0.014, e) * F; } // two holes
        { const h = ss(0.03, 0.0, Math.hypot(X - 0.044, Y - 1.505)) * F; x *= 1 - 0.17 * h; v *= 1 - 0.35 * h; } } // hollow cheeks
      p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = v; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeBoundingSphere(); o.geometry = g; o.morphTargetInfluences = undefined;
    const m = o.material, map = m.map ? drowned(THREE, m.map) : null; o.material = new THREE.MeshStandardMaterial({ map, normalMap: m.normalMap || null, vertexColors: true, roughness: 0.55, metalness: 0, emissive: '#8fa8a4', emissiveMap: map, emissiveIntensity: 0.05 });
    // its own faint glow keeps the holes black
    o.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;'); }; o.material.customProgramCacheKey = () => 'nishi'; o.castShadow = o.receiveShadow = false; }
  // long bones: a bone is stretched along itself, and what hangs on it gets its own size back
  const long = (a, b, f) => { if (!bn[a] || !bn[b]) return; bn[a].scale.y = f; bn[b].scale.y = 1 / f; };
  for (const s of ['Left', 'Right']) { long(s + 'Arm', s + 'ForeArm', 1.22); if (bn[s + 'ForeArm']) { bn[s + 'ForeArm'].scale.y = 1.42 / 1.22; bn[s + 'Hand'].scale.set(1, 1.25 / 1.42, 1); } for (const q of ['Index', 'Middle', 'Ring', 'Pinky']) if (bn[s + 'Hand' + q + '1']) bn[s + 'Hand' + q + '1'].scale.y = 1.5; }
  if (bn.Neck) bn.Neck.scale.y = 1.35; if (bn.Head) bn.Head.scale.y = 1 / 1.35;
  const H = hairOf(THREE, few); { const g = new THREE.Group(); g.add(H); H.position.y = FACE.top - 0.215 - 0; const inv = new THREE.Matrix4(); /* set in the body's own space, then hung on the head */ const w = new THREE.Group(); R.g.add(w); w.scale.setScalar(TALL / 1.7 / hs); w.add(g); R.g.updateMatrixWorld(true); const dy = R.head.getWorldPosition(new THREE.Vector3()).y - R.g.getWorldPosition(new THREE.Vector3()).y - headY; g.position.y = dy * 1.7 / TALL; R.g.updateMatrixWorld(true); R.head.attach(g); w.removeFromParent(); R.hair = g; }
  R.body = new THREE.Group(); R.body.add(R.g); R.body.scale.set(...SIZE); return R; }
