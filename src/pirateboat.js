// Dec 24: the pirates' boat, modelled in Blender (project files: blender-pirate-boat): a tarred plank hull with painted jaws, a buffalo skull on the hooked bow,
// spikes, a patched shelter and plunder. One mesh, one material, 6,000 triangles. Bow at -z, waterline at y = 0, deck at DECK.
// createPirateBoat({ THREE, load }) -> { dress(done): calls done(group) with a fresh boat as soon as the model is here (at once if it already is) }
// The group carries what the model cannot: ragged red cloths (userData.rags, moved by wave(t)), a hurricane lamp in the shelter's mouth and the engine.
import { makeEngine } from './engine.js?v=339';
import { makeHurricane } from './lantern.js?v=339';
export const DECK = 0.34, TORCH = [-0.65, 2.16, -3.3], LAMP = [0.4, 1.86, -3.48]; // the head of the torch pole, the top of the searchlight post

export function createPirateBoat({ THREE, load }) {
  let src = null, asked = false; const wait = [], cache = {};
  // a torn strip of cloth hanging from y = 0: w wide, l long, the bottom in tatters, darker and dirtier downwards
  const cloth = (w, l, seed) => { const key = `${w},${l},${seed}`; if (cache[key]) return cache[key]; let s = seed * 7919 + 13; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const n = 6, m = 6, P = [], C = [], I = [], end = Array.from({ length: n + 1 }, (_, i) => 0.62 + (i % 2 ? 0.38 : 0.12) * rn() + (i % 2 ? 0.02 : 0)); rn();
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const v = j / m, x = (i / n - 0.5) * w * (1 - 0.18 * v); P.push(x, -l * v * (v > 0.5 ? 0.5 / v + (1 - 0.5 / v) * end[i] : 1), Math.sin(i * 2.1 + v * 2.6) * 0.045 * (0.35 + v)); const k = (1 - 0.5 * v) * (0.8 + 0.3 * rn()); C.push(k, k * (0.92 + 0.08 * rn()), k); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return cache[key] = g; };
  let ragM = null, eng = null;
  // the searchlight: an old lorry's headlamp, its mouth at z = 0 looking along -z
  function lamp() { const g = new THREE.Group(), pts = [[0, 0.128], [0.07, 0.122], [0.13, 0.09], [0.165, 0.04], [0.17, 0]].map(([z, r]) => new THREE.Vector2(Math.max(r, 1e-3), z)), m = new THREE.MeshStandardMaterial({ color: '#2b2622', roughness: 0.55, metalness: 0.6, side: THREE.DoubleSide });
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 18).rotateX(Math.PI / 2), m), rim = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.012, 6, 20), m), lens = new THREE.Mesh(new THREE.CircleGeometry(0.122, 20).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: '#fff3cf' })); lens.position.z = 0.012; g.add(bowl, rim, lens); return g; }
  function build() {
    const g = new THREE.Group(), hull = src.clone(true); g.add(hull); hull.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    ragM = ragM || new THREE.MeshLambertMaterial({ color: '#5e1410', vertexColors: true, side: THREE.DoubleSide });
    const rags = [[0.02, 2.72, -4.72, 0.34, 0.95, 1.2], [0.99, 0.86, -1.95, 0.24, 0.42, 1.5], [-0.99, 0.86, -2.3, 0.26, 0.46, 1.6], [-0.62, 2.06, -3.28, 0.2, 0.55, 0.4], [0.9, 1.18, 2.95, 0.3, 0.5, 1.4], [-0.02, 1.4, 4.68, 0.3, 0.7, 0.1]].map(([x, y, z, w, l, ry], k) => { const r = new THREE.Mesh(cloth(w, l, k + 1), ragM); r.position.set(x, y, z); r.rotation.order = 'YXZ'; r.userData.ry = ry; g.add(r); return r; });
    const HL = makeHurricane(THREE, { tone: 'tin', rust: 0.8 }); HL.g.scale.setScalar(0.85); HL.g.position.set(0.1, 1.2, 0.82); g.add(HL.g); // hung from the front hoop
    eng = eng || makeEngine(THREE).g; const e = eng.clone(true); e.position.set(-0.3, DECK + 0.02, 4.18); g.add(e); // the smoky "shallow" engine beside the helmsman
    g.userData.rags = rags; g.userData.wave = t => rags.forEach((r, k) => { r.rotation.y = r.userData.ry + Math.sin(t * 1.7 + k * 1.3) * 0.22; r.rotation.x = 0.14 + Math.sin(t * 3.1 + k * 2) * 0.1; r.rotation.z = Math.sin(t * 2.3 + k) * 0.08; });
    g.userData.hull = true; g.userData.floor = DECK; g.traverse(o => o.userData.noGround = true); g.userData.wave(0); if (window._wakeF) window._wakeF.track(g, 8.6); return g; } // hull, floor: life.js puts the men's feet on the deck
  function dress(done) { if (src) return done(build()); wait.push(done); if (asked) return; asked = true;
    load(async s => { const step = window._step || { tex() {}, rest() {} }; s.traverse(o => { if (o.isMesh) { o.material.roughness = 0.72; o.material.metalness = 0; o.material.color.setScalar(1.3); o.material.emissive.set('#ff9a60'); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = 0.07; } }); // one thing a picture, so that the game does not stop when the boat comes: pictures, engine, shaders, then each boat
      try { await step.tex({ scene: s }); await step.rest(); eng = eng || makeEngine(THREE).g; await step.rest(); } catch (e) { console.warn('pirate boat', e); }
      src = s; if (window.warmObj) { window.warmObj(build()); await step.rest(); } while (wait.length) { wait.shift()(build()); await step.rest(); } }); }
  return { dress, lamp, get ready() { return !!src; } };
}
