// A hurricane (kerosene storm) lantern as used on Sundarbans boats and ghats: a round fuel fount at the
// bottom, two air tubes up the sides, a bulging glass globe inside a wire guard, a vented chimney cap on top,
// a wire bail handle, a wick burner and a live flame. Origin = bottom of the fount, about 0.36 m tall.
// Returns { g, glass, flame, globe }: set flame.emissiveIntensity (0 = out); the globe glow follows it.
const cache = {};
export function makeHurricane(THREE, { tone = 'red', rust = 0.5 } = {}) {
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
  const C = cache[key], M = (geo, mat) => new THREE.Mesh(geo, mat);
  const g = new THREE.Group();
  const flame = new THREE.MeshStandardMaterial({ color: '#fff0c8', emissive: '#ffb347', emissiveIntensity: 2.2, toneMapped: false });
  const glass = new THREE.MeshStandardMaterial({ color: '#ffe6b8', emissive: '#ff9c3a', emissiveIntensity: 0.5, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
  g.add(M(C.fount, C.paint), M(C.cap, C.paint), M(C.chim, C.wire), M(C.vent, C.paint), M(C.burner, C.brass));
  for (const s of [1, -1]) { const t = M(C.tube, C.paint); t.rotation.y = s > 0 ? 0 : Math.PI; g.add(t); }
  for (let k = 0; k < 4; k++) { const w = M(C.guard, C.wire); w.rotation.y = Math.PI / 4 + k * Math.PI / 2; g.add(w); }
  { const r = M(C.ring, C.wire); r.position.y = 0.145; g.add(r); }
  const bail = M(C.bail, C.wire); bail.rotation.y = Math.PI / 2; g.add(bail);
  { const kn = M(C.knob, C.brass); kn.position.set(0, 0.08, 0.036); kn.rotation.y = Math.PI / 2; g.add(kn); }
  const globe = M(C.globeG, glass); globe.renderOrder = 3; g.add(globe);
  const fl = M(C.flameG, flame); g.add(fl);
  // the flame breathes and the globe glow follows whatever the flame is set to (0 = put out)
  let ph = Math.random() * 50;
  fl.onBeforeRender = () => { const t = performance.now() * 0.001 + ph, on = flame.emissiveIntensity > 0.01;
    const f = on ? 1 + Math.sin(t * 17) * 0.06 + Math.sin(t * 7.3) * 0.05 : 0.001; fl.scale.set(on ? 1 / Math.sqrt(f) : 0.001, f, on ? 1 / Math.sqrt(f) : 0.001); fl.rotation.z = Math.sin(t * 3.1) * 0.06;
    glass.emissiveIntensity = flame.emissiveIntensity * 0.28 * (0.92 + 0.08 * Math.sin(t * 11)); };
  globe.onBeforeRender = () => { if (flame.emissiveIntensity <= 0.01) glass.emissiveIntensity = 0; };
  g.traverse(o => { if (o.isMesh && o !== globe && o !== fl) o.castShadow = true; });
  return { g, glass: flame, globe: glass, flame };
}
