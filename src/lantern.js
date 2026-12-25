// A hurricane (kerosene storm) lantern as used on Sundarbans boats and ghats: a round fuel fount at the
// bottom, two air tubes up the sides, a bulging glass globe inside a wire guard, a vented chimney cap on top,
// a wire bail handle, a wick burner and a live flame. Origin = bottom of the fount, about 0.36 m tall.
// By day (window._day) every lantern is out, except one made with own: true, whose flame the caller drives (the majhi's).
// Returns { g, glass, flame, globe }: set flame.emissiveIntensity (0 = out); the globe glow follows it.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// Dec 20: Shawon found the hand-built lantern "can be better", so the look now comes from Poly Haven's CC0 photo-scanned
// "Lantern 01" (lantern.txt, base64 glb). Lanterns are built with the procedural parts first and swapped when the scan arrives.
const cache = {}, live = []; let scan = null, T3 = null;
const MS = 1.2; // scan scale, so it matches the old size
function useScan(L) { if (!scan || L.done) return; L.done = true; const lod = new T3.LOD(); L.g.add(lod); // the scan only up close; the light hand-built one beyond 14 m
  const s = scan.clone(true); s.scale.setScalar(MS); s.traverse(o => { if (!o.isMesh) return; o.castShadow = false;
    if (/glass/i.test(o.material.name)) { o.material = L.globe; o.castShadow = false; o.renderOrder = 3; } }); lod.addLevel(s, 0); s.traverse(o => { if (o.material === L.globe) o.onBeforeRender = L.watch; }); lod.addLevel(L.proc, 14); L.fl.position.y = 0.03; L.fl.userData.fs = 0.8; }
function loadScan(THREE) { if (T3) return; T3 = THREE;
  fetch('lantern.txt?v=275').then(r => r.text()).then(t => { const b = Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0));
    new GLTFLoader().parse(b.buffer, '', g => { scan = g.scene; scan.traverse(o => { if (o.isMesh && !/glass/i.test(o.material.name)) { o.material.envMapIntensity = 0.5; o.material.color.set('#8f8476'); o.material.roughness = Math.min(1, (o.material.roughness ?? 1) * 1.25); /* weathered, less shiny copper */ } }); live.forEach(useScan); }, e => console.warn('lantern scan', e)); }).catch(e => console.warn('lantern scan', e)); }
export function makeHurricane(THREE, { tone = 'red', rust = 0.5, own = false } = {}) {
  const key = tone + rust;
  if (!cache[key]) {
    const col = { red: '#8e2a20', green: '#3f5a36', tin: '#7d7f78', black: '#24221f' }[tone] || tone;
    const paint = new THREE.MeshStandardMaterial({ color: new THREE.Color(col).lerp(new THREE.Color('#5a3a24'), rust * 0.45), metalness: 0.45, roughness: 0.55 + rust * 0.3 });
    const wire = new THREE.MeshStandardMaterial({ color: '#3a3833', metalness: 0.7, roughness: 0.5 });
    const brass = new THREE.MeshStandardMaterial({ color: '#a8823c', metalness: 0.8, roughness: 0.35 });
    const lathe = (pts, seg = 18) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
    cache[key] = {
      paint, wire, brass,
      fount: lathe([[0.001, 0], [0.07, 0.002], [0.088, 0.016], [0.092, 0.034], [0.085, 0.052], [0.06, 0.064], [0.045, 0.068], [0.001, 0.07]]),
      globeG: lathe([[0.026, 0.072], [0.04, 0.085], [0.056, 0.115], [0.062, 0.145], [0.058, 0.18], [0.043, 0.21], [0.03, 0.225]], 20),
      cap: lathe([[0.001, 0.262], [0.03, 0.26], [0.052, 0.245], [0.058, 0.236], [0.05, 0.232], [0.034, 0.228]]),
      chim: lathe([[0.034, 0.226], [0.036, 0.236], [0.03, 0.26]]),
      vent: lathe([[0.001, 0.286], [0.022, 0.282], [0.028, 0.272], [0.022, 0.264], [0.001, 0.264]], 12),
      tube: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.082, 0.05, 0), new THREE.Vector3(0.096, 0.11, 0), new THREE.Vector3(0.094, 0.2, 0), new THREE.Vector3(0.072, 0.252, 0), new THREE.Vector3(0.04, 0.262, 0)]), 16, 0.009, 6),
      guard: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.05, 0.07, 0), new THREE.Vector3(0.074, 0.12, 0), new THREE.Vector3(0.077, 0.16, 0), new THREE.Vector3(0.06, 0.21, 0), new THREE.Vector3(0.04, 0.232, 0)]), 10, 0.0022, 4),
      ring: new THREE.TorusGeometry(0.076, 0.0026, 4, 24).rotateX(Math.PI / 2),
      bail: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.094, 0.2, 0), new THREE.Vector3(-0.08, 0.32, 0), new THREE.Vector3(0, 0.36, 0), new THREE.Vector3(0.08, 0.32, 0), new THREE.Vector3(0.094, 0.2, 0)]), 20, 0.0028, 5),
      burner: lathe([[0.001, 0.068], [0.03, 0.068], [0.026, 0.084], [0.012, 0.09], [0.001, 0.09]], 12),
      knob: new THREE.CylinderGeometry(0.011, 0.011, 0.006, 10).rotateZ(Math.PI / 2),
      flameG: lathe([[0.001, 0.088], [0.009, 0.096], [0.012, 0.108], [0.008, 0.126], [0.001, 0.142]], 10),
    };
  }
  loadScan(THREE); const C = cache[key], M = (geo, mat) => new THREE.Mesh(geo, mat);
  const g = new THREE.Group(), proc = new THREE.Group(); g.add(proc);
  const flame = new THREE.MeshStandardMaterial({ color: '#fff0c8', emissive: '#ffb347', emissiveIntensity: 2.2, toneMapped: false });
  const glass = new THREE.MeshStandardMaterial({ color: '#2a2018', emissive: '#ffa040', emissiveIntensity: 0.5, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  if (!C.joined) { const strip = new Uint8Array(12), P3 = [C.paint, C.wire, C.brass], Y = (g, ry, y = 0, z = 0) => g.clone().rotateY(ry).translate(0, y, z), PI = Math.PI; // one mesh per material: three orders to the graphics card instead of thirteen
    const parts = [[mergeGeometries([C.fount, C.cap, C.vent, C.tube, Y(C.tube, PI)]), C.paint], [mergeGeometries([C.chim, ...[0, 1, 2, 3].map(k => Y(C.guard, PI / 4 + k * PI / 2)), Y(C.ring, 0, 0.145), Y(C.bail, PI / 2)]), C.wire], [mergeGeometries([C.burner, Y(C.knob, PI / 2, 0.08, 0.036)]), C.brass]];
    // Dec 24: and those three as one. The colour goes into the vertices; how rough and how metallic each part is, into a strip of three dots
    parts.forEach(([geo, m], i) => { const n = geo.attributes.position.count, c = new Float32Array(n * 3), uv = new Float32Array(n * 2); for (let k = 0; k < n; k++) { m.color.toArray(c, k * 3); uv[k * 2] = (i + 0.5) / 3; uv[k * 2 + 1] = 0.5; } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); strip.set([0, Math.round(P3[i].roughness * 255), Math.round(P3[i].metalness * 255), 255], i * 4); });
    const tx = new THREE.DataTexture(strip, 3, 1); tx.needsUpdate = true; C.body = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, roughnessMap: tx, metalnessMap: tx }); C.joined = mergeGeometries(parts.map(p => p[0])); }
  proc.add(M(C.joined, C.body));
  const globe = M(C.globeG, glass); globe.renderOrder = 3; proc.add(globe);
  const fl = M(C.flameG, flame); g.add(fl);
  // the flame breathes and the globe glow follows whatever the flame is set to (0 = put out)
  let ph = Math.random() * 50; const lit = () => flame.emissiveIntensity > 0.01 && (own || !window._day);
  fl.onBeforeRender = () => { const t = performance.now() * 0.001 + ph, on = lit();
    const f = on ? 1 + Math.sin(t * 17) * 0.06 + Math.sin(t * 7.3) * 0.05 : 0.001; const fs = fl.userData.fs || 1; fl.scale.set(on ? fs / Math.sqrt(f) : 0.001, on ? f * fs : 0.001, on ? fs / Math.sqrt(f) : 0.001); fl.rotation.z = Math.sin(t * 3.1) * 0.06;
    glass.emissiveIntensity = (on ? flame.emissiveIntensity : 0) * 0.35 * (0.92 + 0.08 * Math.sin(t * 11)); };
  const watch = globe.onBeforeRender = () => { const on = lit(); if (!on) glass.emissiveIntensity = 0; fl.visible = on; }; // a flame that is out is not drawn; its glass always is, and looks each time
  proc.traverse(o => { if (o.isMesh && o !== globe) o.castShadow = true; });
  const L = { g, proc, globe: glass, fl, watch, done: false }; live.push(L); useScan(L);
  return { g, glass: flame, globe: glass, flame };
}
