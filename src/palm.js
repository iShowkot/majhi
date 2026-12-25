// The coconut palm of the villages (Dec 25, modelled in Blender: blender-palm/palm.py). Every leaflet is its own blade. In a storm the trunk leans and the fronds stream away downwind.
// window._gale (metres a second, x and z) bends them; without a gale they stir in a light air.
const U = { time: { value: 0 }, wind: { value: null } };
let src = null, wait = null, last = 0; const load = f => { if (src) return f(src); if (wait) return wait.push(f); wait = [f]; window.palmModel(s => { s.updateMatrixWorld(true); s.traverse(o => { if (o.isMesh) src = o; }); wait.forEach(q => q(src)); wait = null; }); };
function material(THREE, m0) { const m = m0.clone(); m.metalness = 0; m.roughness = 0.72; m.side = THREE.DoubleSide; m.envMapIntensity = 0.5; U.wind.value = U.wind.value || new THREE.Vector3();
  m.onBeforeCompile = sh => { sh.uniforms.uPalmT = U.time; sh.uniforms.uPalmW = U.wind; sh.vertexShader = 'attribute vec2 uv1; uniform float uPalmT; uniform vec3 uPalmW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  { vec3 ax = instanceMatrix[0].xyz, az = instanceMatrix[2].xyz, at0 = instanceMatrix[3].xyz; float sc = length(ax), ph = at0.x * .37 + at0.z * .61, g = uPalmW.z * (.82 + .18 * sin(uPalmT * .9 + ph) + .08 * sin(uPalmT * 2.3 + ph * 2.));
    vec3 wd = vec3(uPalmW.x * ax.x + uPalmW.y * ax.z, 0., uPalmW.x * az.x + uPalmW.y * az.z) / sc; vec3 c = vec3(.614, 8.05, .082); float f = uv1.x;
    if (f > .001) { vec3 d = transformed - c; float L = length(d), q = f * f * .45 + f * .55; vec3 to = normalize(wd + vec3(0., .16 - .3 * f, 0.)); d += to * L * q * g * 1.5; d += (vec3(-wd.z, .5, wd.x) * sin(uPalmT * (3.2 + 4.6 * g) + uv1.y * 37. + f * 4.) + wd * .6 * sin(uPalmT * 5.3 + uv1.y * 71.)) * L * f * (.012 + .075 * g); transformed = c + d * (L / max(length(d), .001)); }
    float y = clamp(position.y / 8., 0., 1.35), le = y * y * (g * 1.5 + .05 * sin(uPalmT * 1.1 + ph) * (.4 + g)); transformed += wd * le; transformed.y -= le * le * .06; }`); };
  m.customProgramCacheKey = () => 'palm25'; return m; }
// list: [u, y, d, height, turn]. A group that fills itself when the model has come
export function palms(THREE, list) { const G = new THREE.Group(); load(s => { const M = src.mat || (src.mat = material(THREE, s.material)), n = new THREE.InstancedMesh(s.geometry, M, list.length), F = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    list.forEach(([u, y, d, h, a], i) => n.setMatrixAt(i, F.compose(new THREE.Vector3(u, y, d), q.setFromAxisAngle(Y, a), new THREE.Vector3().setScalar(h / 8)))); n.computeBoundingSphere(); n.boundingSphere.radius += 2.5; n.castShadow = true; n.receiveShadow = true;
    n.onBeforeRender = () => { const t = performance.now() / 1000, dt = Math.min(0.1, t - last); if (dt < 0.004) return; last = t; U.time.value += dt; const w = window._gale, W = U.wind.value, v = w ? Math.hypot(w[0], w[1]) : 0, k = Math.min(1, dt * 1.2), to = v ? Math.min(1, v / 5.2) : 0.1; if (v) { W.x += (w[0] / v - W.x) * k; W.y += (w[1] / v - W.y) * k; } else if (!W.x && !W.y) W.x = 1; W.z += (to - W.z) * k; };
    G.add(n); }); return G; }
