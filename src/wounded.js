// Mission 11's wounded tiger (Dec 23): a real lying-down pose for the tiger model, which ships without one, its wound,
// and blood on the ground. The rig's bones all have a zero turn at rest, so a pose is a list of turns in the model's own
// space (+z = nose, +y = up; a turn about x above zero swings a hanging leg backwards and dips the nose).
export function makeWounded(THREE, { ground }) {
  const V3 = THREE.Vector3, Q = THREE.Quaternion, E = THREE.Euler;
  // ---------- lying on its belly: forearms forward, hind legs folded under, tail along the ground ----------
  const TURN = { 'head_01': [0.3, 0.12, 0.05] };
  for (const [s, k] of [['L', 1], ['R', -1]]) { TURN['frontLeg.' + s + '_02'] = [0.36, 0, 0.1 * k]; TURN['frontLeg.' + s + '_03'] = [-1.43, 0.1 * k, 0]; TURN['frontLeg.' + s + '_04'] = [-1.3, 0.06 * k, 0]; TURN['frontLeg.' + s + '_05'] = [0, 0.06 * k, 0];
    TURN['rearLeg.' + s + '_01'] = [-1.0, 0.3 * k, 0]; TURN['rearLeg.' + s + '_02'] = [0.22, 0.12 * k, 0]; TURN['rearFoot.' + s + '_01'] = [-1.25, 0.16 * k, 0]; TURN['rearFoot.' + s + '_02'] = [0, 0.16 * k, 0]; }
  const FEET = ['frontLeg.L_05', 'frontLeg.R_05', 'rearFoot.L_02', 'rearFoot.R_02'], SOLE = 0.039;
  function dress(R, { wound = true } = {}) { // R = tigerClone(); adds R.lie(k, t, up) and R.wound (0..1)
    const bone = n => R.inner.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(n)), root = bone('spine_01'), J = [], W = new Map(), feet = FEET.map(bone).filter(Boolean);
    const tail0 = bone('tail_01'); let ty = 0.32, tw = 0; // the tail falls to the ground, then curls round to one side
    root.traverse(b => { if (!b.isBone) return; const n = Object.keys(TURN).find(k => bone(k) === b), par = W.get(b.parent) || new Q(); let w = par.clone();
      if (n) w = new Q().setFromEuler(new E(...TURN[n], 'YXZ'));
      else if (tail0 && (b === tail0 || W.get('t' + b.parent.uuid))) { W.set('t' + b.uuid, 1); const c = b.children.find(x => x.isBone); if (c) { const L = c.position.length(), dy = Math.min(0.8, Math.max(-0.2, (ty - 0.035) / L * 0.6)), h = Math.sqrt(1 - dy * dy); tw += 0.2; w = new Q().setFromUnitVectors(c.position.clone().normalize(), new V3(Math.sin(tw) * h, -dy, -Math.cos(tw) * h)); ty -= dy * L; } }
      W.set(b, w); J.push({ b, q: par.clone().invert().multiply(w), head: n === 'head_01', chest: b === bone('spine_02') }); });
    const p = new V3(), hq = new Q(), he = new E(), inv = new THREE.Matrix4(); let tip = 0;
    R.unlie = () => { for (const j of J) if (j.was) { j.b.quaternion.copy(j.was); j.b.scale.set(1, 1, 1); } R.inner.position.y = R.inner.rotation.x = 0; }; // the mixer only writes what changed, so the clip's pose must be put back before each step
    R.lie = (k, t = 0, up = 1, run = false) => { // k: 1 lying, 0 the clip's own pose. up: 0 head sunk, 1 head raised. Call after the clip has been stepped, for every pose: the clips themselves hover, and tip the animal nose-up so its front paws hang 14 to 23 cm in the air
      const s = R.inner.scale.x, br = Math.sin(t * 2.6);
      for (const j of J) { (j.was = j.was || new Q()).copy(j.b.quaternion); if (j.head) hq.copy(j.q).multiply(new Q().setFromEuler(he.set(0.32 - up * 0.62 + br * 0.02, 0, 0))); else hq.copy(j.q); j.b.quaternion.slerp(hq, k); if (j.chest) j.b.scale.set(1 + br * 0.012 * k, 1 + br * 0.022 * k, 1); }
      R.inner.position.y = run ? -0.1 : 0; R.inner.rotation.x = 0; if (run) return;
      const low = () => { R.g.updateMatrixWorld(true); inv.copy(R.g.matrixWorld).invert(); const o = [9, 0, 9, 0]; feet.forEach((f, i) => { const e = i < 2 ? 0 : 2; p.setFromMatrixPosition(f.matrixWorld).applyMatrix4(inv); o[e] = Math.min(o[e], p.y); o[e + 1] += p.z / 2; }); return o; };
      const a = low(), want = Math.max(-0.25, Math.min(0.25, Math.atan2(a[0] - a[2], Math.abs(a[1] - a[3])))) * (1 - k); tip += (want - tip) * (Math.abs(want - tip) > 0.1 ? 1 : 0.15); R.inner.rotation.x = -tip; const b = low(); R.inner.position.y = SOLE * s - Math.min(b[0], b[2]); }; // the paws stay on the ground while it lies, gets up, stands and walks; a run has all four in the air, so it is only lowered
    // the shot in the right haunch: wet, matted fur that has run down the leg. Painted by the place on the body, so it moves with the skin
    const uW = R.uWound = { value: 0 };
    if (wound) for (const m of R.mats) { m.onBeforeCompile = sh => { sh.uniforms.uWound = uW;
      sh.vertexShader = 'varying vec3 vBody;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBody = position;');
      sh.fragmentShader = `varying vec3 vBody; uniform float uWound; float gBlood = 0.0;
        float bh(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float bn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(bh(i), bh(i + vec3(1,0,0)), f.x), mix(bh(i + vec3(0,1,0)), bh(i + vec3(1,1,0)), f.x), f.y), mix(mix(bh(i + vec3(0,0,1)), bh(i + vec3(1,0,1)), f.x), mix(bh(i + vec3(0,1,1)), bh(i + vec3(1,1,1)), f.x), f.y), f.z); }
        ` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        if (uWound > 0.0 && vBody.x < -0.01) { vec2 w = vec2(vBody.z + 0.27, vBody.y - 0.47); float n = bn(vBody * vec3(60.0, 16.0, 90.0)) * 0.6 + bn(vBody * vec3(150.0, 40.0, 220.0)) * 0.4;
          float run = length(vec2(w.x * (1.0 + max(0.0, -w.y) * 5.0), w.y > 0.0 ? w.y * 1.7 : w.y * 0.36)); gBlood = smoothstep(0.112, 0.05, run + (n - 0.5) * 0.085) * uWound;
          float hole = smoothstep(0.026, 0.012, length(w) + (n - 0.5) * 0.012) * uWound;
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.2, 0.02, 0.015) + vec3(0.034, 0.002, 0.0015), gBlood * 0.94); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.018, 0.0, 0.0), hole); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.3, gBlood * 0.8);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= 1.0 - gBlood;'); };
      m.customProgramCacheKey = () => 'tiger-wound'; m.needsUpdate = true; }
    return R; }

  // ---------- blood on the ground ----------
  // Each picture is a sum of round blobs with a ragged edge: a wet dark middle, a thin dried rim, and a stain soaked into the mud around it
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const paint = (N, blobs, rag) => { const c = document.createElement('canvas'), r = document.createElement('canvas'); c.width = c.height = r.width = r.height = N; const g = c.getContext('2d'), g2 = r.getContext('2d'), I = g.createImageData(N, N), I2 = g2.createImageData(N, N), D = I.data, D2 = I2.data;
    const G = 33, grid = Array.from({ length: G * G }, rnd), nz = (x, y) => { x = ((x % 32) + 32) % 32; y = ((y % 32) + 32) % 32; const i = x | 0, j = y | 0, u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), k = j * G + i; return (grid[k] * (1 - a) + grid[k + 1] * a) * (1 - b) + (grid[k + G] * (1 - a) + grid[k + G + 1] * a) * b; };
    const st = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * 2 - 1, v = y / N * 2 - 1, n = nz(u * 5 + 9, v * 5 + 9) * 0.6 + nz(u * 14 + 3, v * 14 + 5) * 0.3 + nz(u * 40, v * 40) * 0.1 - 0.5; let f = 0;
      for (const [bx, by, br, sx = 1, a = 0] of blobs) { const dx = u - bx, dy = v - by, X = (dx * Math.cos(a) + dy * Math.sin(a)) / sx, Y = -dx * Math.sin(a) + dy * Math.cos(a), d = (X * X + Y * Y) / (br * br); if (d < 9) f += 1 / (0.05 + d * d); }
      const e = f * (1 + n * rag), wet = st(0.8, 1.15, e), deep = st(0.9, 2.6, e), soak = st(0.16, 0.95, e) * 0.5, edge = st(0, 0.12, 1 - Math.max(Math.abs(u), Math.abs(v))), k = (y * N + x) * 4;
      const t = 1 - 0.42 * deep - 0.1 * (wet * (1 - st(1.1, 1.5, e))) + n * 0.12; D[k] = (40 + 34 * wet) * t; D[k + 1] = (14 - 5 * wet) * t; D[k + 2] = (9 - 1 * wet) * t; D[k + 3] = 255 * Math.max(wet * 0.95, soak) * edge;
      D2[k] = D2[k + 2] = 0; D2[k + 1] = 250 - 70 * wet * (0.55 + 0.45 * deep); D2[k + 3] = 255; }
    g.putImageData(I, 0, 0); g2.putImageData(I2, 0, 0); const map = new THREE.CanvasTexture(c), rm = new THREE.CanvasTexture(r); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map, roughnessMap: rm, roughness: 1, metalness: 0, envMapIntensity: 0.35, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); };
  let mats = null; const make = () => { if (mats) return mats; const drip = (n, big) => { const b = []; for (let i = 0; i < n; i++) { const a = rnd() * 6.28, r = Math.pow(rnd(), 0.7) * 0.72; b.push([Math.cos(a) * r, Math.sin(a) * r, i < 2 ? big * (0.7 + rnd() * 0.5) : 0.018 + rnd() * 0.05, 1 + rnd() * 0.7, rnd() * 3]); } return b; };
    const pool = [[0, 0, 0.36, 1.25, 0.3], [0.24, 0.12, 0.24], [-0.27, -0.05, 0.22], [-0.1, 0.26, 0.17], [0.12, -0.28, 0.15, 1.5, 1.1], [0.46, 0.2, 0.09, 1.8, 0.5]]; for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, r = 0.58 + rnd() * 0.28; pool.push([Math.cos(a) * r, Math.sin(a) * r, 0.012 + rnd() * 0.03]); }
    return mats = { drip: [paint(256, drip(9, 0.15), 1.1), paint(256, drip(14, 0.11), 1.1), paint(256, drip(6, 0.2), 1.2)], smear: [paint(256, [[-0.45, 0, 0.13, 2.2, 0.05], [0, 0.04, 0.09, 4, -0.04], [0.1, -0.12, 0.05, 6, 0.03], [0.5, 0.06, 0.05, 3, 0.1], [-0.2, 0.2, 0.03], [0.3, -0.26, 0.025], [0.62, -0.1, 0.02]], 1.5)], pool: [paint(512, pool, 1.3)] }; };
  const up = new V3(0, 1, 0), nn = new V3(), qy = new Q(), slope = (x, z, e = 0.25) => nn.set(ground(x - e, z) - ground(x + e, z), 2 * e, ground(x, z - e) - ground(x, z + e)).normalize();
  const lay = (o, x, z, yaw, lift = 0.012) => { o.position.set(x, ground(x, z) + lift, z); o.quaternion.setFromUnitVectors(up, slope(x, z)).multiply(qy.setFromAxisAngle(up, yaw)); return o; }; // flat on the slope
  const quad = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  function blood(kind, x, z, size, yaw = 0, i = 0) { const M = make()[kind], mat = M[i % M.length]; let m;
    if (size < 0.8) { m = new THREE.Mesh(quad, mat); lay(m, x, z, yaw); m.scale.setScalar(size); }
    else { const g = new THREE.PlaneGeometry(size, size, 10, 10).rotateX(-Math.PI / 2).rotateY(yaw), P = g.attributes.position, y0 = ground(x, z); for (let k = 0; k < P.count; k++) P.setY(k, ground(x + P.getX(k), z + P.getZ(k)) - y0 + 0.014); g.computeVertexNormals(); m = new THREE.Mesh(g, mat); m.position.set(x, y0, z); }
    m.receiveShadow = true; m.renderOrder = 1; return m; }
  return { dress, blood, lay };
}
