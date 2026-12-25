// The Nishi's own shape. Dec 25 (Shawon: "Make sure the ghost is more and more scary, rethink the ghost and make it feel more real"): a new body, "The Wretched Bride" by Drift Lab 60
// (Meshy community, CC0; see CREDITS.md), a drowned woman in a torn, soaked sari, with claws, blind white eyes and hair to the waist. She staggers, runs and screams with her own clips.
// Dec 25, later (Shawon: "the Ghost doesnt feel real"): her own colours are back. She had been washed over with one flat blue glow and her pictures cut to a quarter. Now skin, sari and wet hair each keep
// their own colour and shine, her face has a sharp picture of its own (skin, veins, blind eyes), and she is lit like a thing that is there: warm from the majhi's lamp, cold from the sky behind her (LIT, below).
// The mouth is made here: the model's is shut, so the face is cut finer and the jaw can fall far further than a jaw should. Before this she was drawn in code over the free body 'sareew' (v247 to v268).
export const BODY = 'nishi', SIZE = [1, 1.04, 1], TALL = 1.86;
// places on her face, measured on the model from the head bone, in the head's own axes (metres; +y up, +z forward)
export const FACE = { x: 0.002, lip: 0.008, eyes: [[-0.037, 0.074, 0.1], [0.032, 0.0855, 0.0945]], z: 0.127 };
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// every triangle inside the box is cut in four
function finer(THREE, g, inside, times) { const names = Object.keys(g.attributes), D = {}, size = {}; for (const n of names) { const a = g.attributes[n], s = size[n] = a.itemSize, d = D[n] = []; for (let i = 0; i < a.count; i++) for (let c = 0; c < s; c++) d.push(a.getComponent(i, c)); }
  let I = Array.from(g.index.array); const P = D.position;
  for (let r = 0; r < times; r++) { const out = [], mid = new Map(), m = (a, b) => { const key = a < b ? a * 1e6 + b : b * 1e6 + a; let v = mid.get(key); if (v != null) return v; v = P.length / 3; for (const n of names) { if (n === 'skinIndex' || n === 'skinWeight') continue; const d = D[n], s = size[n]; for (let c = 0; c < s; c++) d.push((d[a * s + c] + d[b * s + c]) / 2); }
      { const si = D.skinIndex, sw = D.skinWeight, W = {}; for (const q of [a, b]) for (let c = 0; c < 4; c++) W[si[q * 4 + c]] = (W[si[q * 4 + c]] || 0) + sw[q * 4 + c] / 2; const L = Object.entries(W).sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 4), sum = L.reduce((x, y) => x + y[1], 0) || 1; for (let c = 0; c < 4; c++) { si.push(L[c] ? +L[c][0] : 0); sw.push(L[c] ? L[c][1] / sum : 0); } } // half of each end's bones, the same on both sides of a seam, or the face splits open
      mid.set(key, v); return v; };
    for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (inside(P, a) || inside(P, b) || inside(P, c)) { const x = m(a, b), y = m(b, c), z = m(c, a); out.push(a, x, z, x, b, y, z, y, c, x, y, z); } else out.push(a, b, c); } I = out; }
  const G = new THREE.BufferGeometry(); for (const n of names) G.setAttribute(n, n === 'skinIndex' ? new THREE.Uint16BufferAttribute(D[n], size[n]) : new THREE.Float32BufferAttribute(D[n], size[n])); G.setIndex(I); return G; }

// how she is lit. key: the lamp, a point in the eye's own space; keyC: its colour and strength; rim: the pale edge the night sky gives her; amb: how much of her the dark lets through
export const LIT = { nKey: { value: null }, nKeyC: { value: null }, nRimC: { value: null }, nAmb: { value: null } };
const lit = sh => { Object.assign(sh.uniforms, LIT); const N = /gpBase/.test(sh.fragmentShader) ? 'vGpNormal' : 'normal'; /* gpu/patched.js names it so */ sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 nKey; uniform vec3 nKeyC; uniform vec3 nRimC; uniform vec3 nAmb;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  vec3 nN = normalize(${N}); vec3 nV = normalize(vViewPosition); vec3 nL = nKey + vViewPosition; float nD = length(nL); nL /= nD; float nAt = 1.0 / (1.0 + nD * nD * 0.05);
  float nW = max(dot(nN, nL) * 0.8 + 0.2, 0.0); vec3 nH = normalize(nL + nV); float nS = pow(max(dot(nN, nH), 0.0), mix(60.0, 9.0, roughnessFactor)) * (1.05 - roughnessFactor);
  float nR = pow(1.0 - clamp(dot(nN, nV), 0.0, 1.0), 2.6) * clamp(dot(nN, vec3(0.34, 0.55, -0.76)) * 0.75 + 0.35, 0.0, 1.0);
  totalEmissiveRadiance = diffuseColor.rgb * (nKeyC * nW * nW * nAt + nAmb * (0.55 + 0.45 * nN.y)) + nKeyC * nS * nAt * 0.13 + (diffuseColor.rgb + 0.05) * nRimC * nR;`); };

export function makeForm(THREE, R, few) { const v = new THREE.Vector3(), d = new THREE.Vector3(); for (const k in LIT) LIT[k].value = LIT[k].value || new THREE.Vector3();
  R.A.idle = R.A.unsteady; // when she only stands, she sways through her stagger, almost too slowly to be seen (haunt17.js pose)
  for (const o of R.meshes) { const m = o.material, hi = o.skeleton.bones.indexOf(R.head), to = new THREE.Matrix4().multiplyMatrices(o.skeleton.boneInverses[hi], o.bindMatrix), back = to.clone().invert(), k0 = v.setFromMatrixScale(back).x || 1; /* the model's own units to a metre: without it the jaw never moved */
    const loc = (P, i) => v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(to), near = (P, i) => { const p = loc(P, i); return Math.abs(p.x - FACE.x) < 0.045 && p.y > -0.06 && p.y < 0.045 && p.z > 0.05; };
    const g = finer(THREE, o.geometry, near, few ? 2 : 3), A = g.attributes.position, n = A.count, jaw = new Float32Array(n * 3), col = new Float32Array(n * 3).fill(1), P = A.array;
    for (let i = 0; i < n; i++) { const p = loc(P, i), X = Math.abs(p.x - FACE.x), Y = p.y, Z = p.z; if (Y > 0.045 || Y < -0.12 || Z < 0.02 || X > 0.06) continue; const F = ss(0.045, 0.085, Z);
      const w = ss(0.05, 0.016, X) * F, dn = Y >= FACE.lip ? 0 : Y > FACE.lip - 0.007 ? (FACE.lip - Y) / 0.007 : ss(-0.115, -0.05, Y); d.set(0, -0.062 * dn * w, -0.022 * dn * w).transformDirection(back).multiplyScalar(Math.hypot(0.062, 0.022) * dn * w * k0 / 1); if (dn * w > 0) { jaw[i * 3] = d.x; jaw[i * 3 + 1] = d.y; jaw[i * 3 + 2] = d.z; }
      const c = 1 - 0.97 * ss(0.0075, 0.0035, Math.abs(Y - FACE.lip + 0.0035)) * ss(0.032, 0.02, X) * F, run = 1 - 0.8 * ss(0.0045, 0.0015, Math.abs(X - 0.011 - 0.004 * Math.sin(Y * 160))) * ss(FACE.lip + 0.001, FACE.lip - 0.006, Y) * ss(-0.06, -0.03, Y) * F; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = c * run; } // the gap is black, and something black has run out of it
    g.morphAttributes.position = [new THREE.BufferAttribute(jaw, 3)]; g.morphTargetsRelative = true; g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeBoundingSphere(); o.geometry = g; o.updateMorphTargets(); R.geo0 = null;
    const mt = o.material = new THREE.MeshStandardMaterial({ map: m.map, normalMap: m.normalMap || null, roughnessMap: m.roughnessMap || null, vertexColors: true, roughness: m.roughnessMap ? 0.8 : 0.5, metalness: 0, emissive: '#000000', side: THREE.DoubleSide });
    if (mt.normalMap) mt.normalScale.set(1.25, 1.25); mt.onBeforeCompile = lit; mt.customProgramCacheKey = () => 'nishi2'; o.castShadow = true; o.receiveShadow = false; }
  // two points of light in the white of the eyes: from far off they are what is seen first. And rows of thin teeth, seen when the jaw falls
  const g = new THREE.Group(); g.scale.setScalar(1); R.head.add(g); const eye = new THREE.MeshBasicMaterial({ color: '#93a7a4' }), G = new THREE.SphereGeometry(0.0034, 8, 6); R.eyes = FACE.eyes.map(p => { const m = new THREE.Mesh(G, eye); m.position.set(...p); g.add(m); return m; });
  const tm = new THREE.MeshStandardMaterial({ color: '#8d8466', roughness: 0.3, emissive: '#5a5440', emissiveIntensity: 0.2 }), cone = new THREE.ConeGeometry(0.0019, 1, 5).translate(0, -0.35, 0), row = (n, up) => { const m = new THREE.InstancedMesh(cone, tm, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 - 1, r = Math.sin(i * 12.9) * 0.5 + 0.5; o.position.set(a * 0.02 + (r - 0.5) * 0.002, 0, -0.012 * a * a); o.rotation.set(up ? 0 : Math.PI, 0, (r - 0.5) * 0.35); o.scale.set(0.8 + r * 0.5, 0.008 + 0.01 * r, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.frustumCulled = false; g.add(m); return m; };
  R.teeth = [row(12, false), row(10, true)]; R.teeth[0].position.set(FACE.x, FACE.lip, FACE.z); R.teeth[1].position.set(FACE.x, FACE.lip - 0.01, FACE.z - 0.004);
  // how far the mouth is open: 0 = nearly shut, 1 = far further than a mouth can
  R.mouth = k => { for (const o of R.meshes) if (o.morphTargetInfluences) o.morphTargetInfluences[0] = k; const [a, b] = R.teeth; a.visible = b.visible = k > 0.25; b.position.y = FACE.lip - 0.006 - 0.056 * k; b.position.z = FACE.z - 0.004 - 0.02 * k; };
  R.mouth(0.05); R.body = new THREE.Group(); R.body.add(R.g); R.body.scale.set(...SIZE); return R; }
