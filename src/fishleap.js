// Dec 31 (Shawon: "When the fishes jump doesnt match the current visual quality"): the fish that leap beside the boat. The hilsa modelled in Blender for Mission 27 (980 triangles)
// takes the place of the hand-made fish. It comes up from under the surface, flies the way a thrown thing flies, beats its tail, rolls so that its silver side catches the light, and goes
// in nose first or falls flat on its side. The water answers: a torn crown stands up where it breaks the surface, drops fly and run off its tail, foam stays behind, and the rings go
// through the river's own surface (wakefield.js), so the sky and the lamps bend in them.
// makeFishLeap(...) -> { ready, leap(x, z, heading, o), update(dt, tide) }
import { hilsaGeometry } from './hilsa.js?v=357';
const G = 9.8, ST = 20, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
// two kinds: the hilsa, deep and silver, and the parshe (a mullet), slimmer and greener, the one that leaps most in these rivers
const KINDS = [{ w: 1, h: 1, col: [1.12, 1.12, 1.1] }, { w: 1.05, h: 0.74, col: [0.98, 1.02, 0.84] }];

export function makeFishLeap({ THREE, scene, few, load, fx, sound }) {
  const { drop, splash, throwUp, patch, ring } = fx; let y0 = 0; // the water itself: waterfx.js, the same for everything that comes out of the river

  // ---------- the fish ----------
  const pool = [], late = []; let base = null, t0 = 0;
  load(g => { const m = g.getObjectByName('hilsa'); if (!m) return; const M = m.material; base = hilsaGeometry(m.geometry, 1);
    const mats = KINDS.map(K => { const q = M.clone(); q.metalness = 0.35; q.roughness = 0.24; q.color.setRGB(...K.col); q.emissive.set('#ffffff'); q.emissiveMap = q.map; q.emissiveIntensity = 0.13; for (const t of [q.map, q.normalMap]) if (t) t.anisotropy = 4; return q; }); // wet scales
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(base.clone(), mats[0]); f.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage); f.geometry.attributes.normal.setUsage(THREE.DynamicDrawUsage); f.frustumCulled = false; f.visible = false; f.userData.noGround = true; scene.add(f); pool.push({ f, on: false }); }
    window.warmObj && window.warmObj(new THREE.Mesh(base, mats[0])); F.mats = mats; });

  // the body follows a bent spine: every slice across it is turned by how far the spine has turned there. a: beat of the tail, ph: where the beat is, c: the whole body in a bow
  const sx = new Float32Array(ST + 1), sz = new Float32Array(ST + 1), sa = new Float32Array(ST + 1);
  function bend(D) { const { a, ph, c } = D, mid = ST * 0.58, ang = s => { const u = s / ST - 0.58, tail = Math.max(0, -u) / 0.58; return a * (0.12 + 0.88 * tail * tail) * Math.sin(ph + u * 3.4) + c * u * 1.5; }; // slice 0 = tip of the tail, ST = nose
    for (let s = 0; s <= ST; s++) sa[s] = ang(s); const st = 1.004 / ST, m = Math.round(mid); sx[m] = 0; sz[m] = (m / ST - 0.5) * 1.004;
    for (let s = m + 1; s <= ST; s++) { const q = (sa[s] + sa[s - 1]) / 2; sx[s] = sx[s - 1] + Math.sin(q) * st; sz[s] = sz[s - 1] + Math.cos(q) * st; } for (let s = m - 1; s >= 0; s--) { const q = (sa[s] + sa[s + 1]) / 2; sx[s] = sx[s + 1] - Math.sin(q) * st; sz[s] = sz[s + 1] - Math.cos(q) * st; }
    const P = base.attributes.position.array, Q = base.attributes.normal.array, p = D.f.geometry.attributes.position, n = D.f.geometry.attributes.normal, A = p.array, B = n.array;
    for (let i = 0; i < P.length; i += 3) { const w = clamp((P[i + 2] / 1.004 + 0.5) * ST, 0, ST - 0.001), j = w | 0, k = w - j, q = sa[j] + (sa[j + 1] - sa[j]) * k, cs = Math.cos(q), sn = Math.sin(q); A[i] = sx[j] + (sx[j + 1] - sx[j]) * k + P[i] * cs; A[i + 1] = P[i + 1]; A[i + 2] = sz[j] + (sz[j + 1] - sz[j]) * k - P[i] * sn; B[i] = Q[i] * cs + Q[i + 2] * sn; B[i + 1] = Q[i + 1]; B[i + 2] = Q[i + 2] * cs - Q[i] * sn; }
    p.needsUpdate = n.needsUpdate = true; }

  // one fish leaps at (x, z). a: its heading; o.len metres, o.high metres over the water, o.flat: falls on its side, o.kind, o.delay
  function leap(x, z, a, { len = 0.46, high = 0.7, flat = false, kind = 0, delay = 0, far = 1 } = {}) { if (!base) return false; if (delay > 0) { late.push({ t: delay, x, z, a, o: { len, high, flat, kind, far } }); return true; }
    const D = pool.find(p => !p.on); if (!D) return false; const K = KINDS[kind], vy = Math.sqrt(2 * G * high), T = 2 * vy / G;
    Object.assign(D, { on: true, x, z, dx: Math.sin(a), dz: Math.cos(a), yaw: a, vy, T, vh: rnd(1.0, 1.7) * far, t: -0.16, len, k: len / 0.46 * (0.75 + 0.35 * high), flat, out: false, in: false, drip: 0, ph: Math.random() * 6, side: Math.random() < 0.5 ? 1 : -1, w: rnd(48, 58) / Math.sqrt(len / 0.46), end: 0 });
    D.f.material = F.mats[kind]; D.f.scale.set(len * K.w, len * K.h, len); D.f.rotation.order = 'YXZ'; D.f.visible = true; return true; }

  function fly(D, dt, tide) { const f = D.f, T = D.T, half = D.len * 0.5; D.t += dt; const t = D.t, u = clamp(t / T, 0, 1);
    // over the water it flies free; under it, before and after, it goes straight on along the way it had
    const air = clamp(t, 0, T), y = t < 0 ? D.vy * t * 0.9 : t > T ? -D.vy * (D.flat ? 0.22 : 0.62) * (1 - Math.exp(-(t - T) * 5)) / 2.2 : D.vy * t - G / 2 * t * t, s = D.vh * (air + (t < 0 ? t * 0.6 : t > T ? 0.12 * (1 - Math.exp(-(t - T) * 6)) : 0));
    f.position.set(D.x + D.dx * s, tide + y - half * 0.35, D.z + D.dz * s);
    // steep on the way up, level at the top, nose down on the way in; the one that falls flat stays level and rolls right over
    const slope = Math.atan2(D.vy - G * air, D.vh * 1.15), pitch = D.flat && slope < 0 ? slope * 0.28 : slope * 0.92; const roll = D.side * (D.flat ? 1.5 * sm(0.12, 0.85, u) : 0.75 * Math.sin(Math.PI * sm(0.05, 0.95, u))); f.rotation.set(-pitch, D.yaw, roll);
    D.ph -= D.w * dt * (t < 0 ? 1 : 1 - 0.45 * u); D.a = t < 0 ? 0.75 : 0.75 - 0.4 * sm(0, 0.45, u) + (D.flat ? 0.3 * sm(0.6, 1, u) : 0); D.c = D.side * (D.flat ? 1 : 0.6) * Math.sin(Math.PI * u) * 1.05; bend(D);
    if (!D.out && y > -half * 0.75) { D.out = true; const k = D.k; splash(D.x, D.z, 0.09 * k, 0.17 * k, D.dx * 0.5, D.dz * 0.5); throwUp(D.x, D.z, k * 0.8, D.dx, D.dz, 0.9, Math.round((few ? 14 : 26) * k), 0.55); patch(D.x, D.z, k * 0.7, 2); ring(D.x, D.z, Math.min(1.3, 0.75 * k), 0.4); sound('out', D); }
    // water runs off the tail while it climbs
    if (t > 0 && t < T * 0.8 && (D.drip -= dt) < 0) { D.drip = (few ? 0.03 : 0.013) * (1 + 3 * u); const q = rnd(-0.5, 0.15) * D.len, cp = Math.cos(pitch), vyN = D.vy - G * t; drop(f.position.x + D.dx * q * cp + rnd(-0.02, 0.02), f.position.y + Math.sin(pitch) * q - 0.02, f.position.z + D.dz * q * cp + rnd(-0.02, 0.02), D.dx * D.vh * 0.7 + rnd(-0.35, 0.35), vyN * 0.55 + rnd(-0.3, 0.3), D.dz * D.vh * 0.7 + rnd(-0.35, 0.35), rnd(0.002, 0.0065)); }
    if (!D.in && t > T * 0.6 && y < half * (D.flat ? 0.12 : 0.55)) { D.in = true; const k = D.k * (D.flat ? 1.45 : 1), r = D.flat ? 0 : half * 0.5, x = f.position.x + D.dx * r, z = f.position.z + D.dz * r; D.ix = x; D.iz = z; splash(x, z, (D.flat ? 0.16 : 0.1) * k, (D.flat ? 0.15 : 0.2) * k, D.dx * 0.25, D.dz * 0.25); throwUp(x, z, k, D.dx, D.dz, 0.55, Math.round((few ? 18 : 38) * k), D.flat ? 1.15 : 0.7); patch(x, z, k * 1.1, D.flat ? 5 : 3); ring(x, z, Math.min(1.8, 1.05 * k), 0.36); sound(D.flat ? 'slap' : 'in', D); D.end = 0.13; }
    // the hole closes and throws a little jet straight up, with a second ring
    if (D.in && D.end > 0 && (D.end -= dt) <= 0) { const n = few ? 5 : 11; for (let i = 0; i < n; i++) drop(D.ix + rnd(-0.02, 0.02), y0, D.iz + rnd(-0.02, 0.02), rnd(-0.16, 0.16), (1.1 + 1.5 * i / n) * Math.sqrt(D.k), rnd(-0.16, 0.16), rnd(0.004, 0.011)); ring(D.ix, D.iz, Math.min(1.2, 0.6 * D.k), 0.08); }
    if (t > T + 0.7) { D.on = false; f.visible = false; } }

  const F = { mats: null, pool, get ready() { return !!base; }, leap,
    update(dt, tide) { for (let i = late.length - 1; i >= 0; i--) if ((late[i].t -= dt) <= 0) { const L = late.splice(i, 1)[0]; leap(L.x, L.z, L.a, L.o); }
      y0 = tide; for (const D of pool) if (D.on) fly(D, dt, tide); } };
  return F;
}
