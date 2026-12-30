// The river of the opening screen answers the pointer (Dec 31, Shawon: "on hover to the water, water can interact"). A sheet of water about 26 m wide in front of the camera is a real little wave field:
// what the pointer pushes down runs out in rings, the rings cross each other, die on the bank and bounce off the boat. The river's own shader bends its mirror by them (touchWater below), so it
// is the same in both engines and costs one look into a small picture. It is asleep while nothing moves, and gone for good soon after Play.
const swap = (s, a, b) => { if (!s.includes(a)) { console.warn('touchwater: the water shader changed near', a.slice(0, 40)); return s; } return s.replace(a, () => b); };

export function touchWater(sh, THREE) {
  Object.assign(sh.uniforms, { tTouch: { value: null }, touchB: { value: new THREE.Vector4(0, 0, 1, 0) } }); // corner x, z, 1 / width, how strong (0 = asleep)
  let f = swap(sh.fragmentShader, 'float h(vec2 p)', 'uniform sampler2D tTouch;uniform vec4 touchB;\n  float h(vec2 p)');
  f = swap(f, 'vec2 bd=p-boat.xz;', `vec2 tG=vec2(0.);if(touchB.w>0.){vec2 tu=(p-touchB.xy)*touchB.z;if(tu.x>0.&&tu.y>0.&&tu.x<1.&&tu.y<1.){vec2 e8=(texture2D(tTouch,tu).rg*255.-128.)/127.;tG=e8*abs(e8)*touchB.w;n.xz-=tG;}}
  vec2 bd=p-boat.xz;`);
  f = swap(f, 'c+=foam*hemiS;', 'c+=foam*hemiS;if(touchB.w>0.){float tl=dot(tG,normalize(vW.xz-cameraPosition.xz));c*=1.-.45*clamp(-tl*2.,0.,1.);c+=min(max(tl,0.)*.6+dot(tG,tG)*.35,.6)*(hemiS*.5+sunC*.6);}'); // the side of a ripple that faces the low sun catches it
  sh.fragmentShader = f;
}

// bankD(x, z): below 0 on water. plop(k): the sound of a tap
export function makeTouchWater({ THREE, W, camera, canvas, bankD, waterY, few, plop }) {
  const N = few ? 160 : 256, SIZE = few ? 23 : 26, cell = SIZE / N, S = few ? 0.24 : 0.19, STEP = 1 / 60, C2 = Math.pow(1.25 * STEP / cell, 2) / 6, n2 = N * N;
  let u = new Float32Array(n2), w = new Float32Array(n2), damp = new Float32Array(n2), pix = new Uint8Array(n2 * 2).fill(128), x0 = 1e9, z0 = 1e9, awake = false, still = 0, acc = 0, last = null, done = false, end = 0;
  const tex = new THREE.DataTexture(pix, N, N, THREE.RGFormat, THREE.UnsignedByteType); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true; W.tTouch.value = tex;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), K = THREE.rainHits ? 5.5 : 4; // the WebGPU river has ripples of its own to stand out from
  const ray = (cx, cy) => { const r = canvas.getBoundingClientRect(); a.setFromMatrixPosition(camera.matrixWorld); b.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2, 0.5).unproject(camera).sub(a).normalize(); };
  // where on the river the pointer is, or null: over the sky, the bank, the boat, or too far off
  function hit(cx, cy) { ray(cx, cy); if (b.y > -0.02) return null; const y = waterY(), d = (y - a.y) / b.y; if (d > 60) return null; const x = a.x + b.x * d, z = a.z + b.z * d; if (bankD(x, z) > -0.1) return null;
    const H = W.hull.value, P = W.boat.value; if (H.z > 0.5) { let lo = 0, hi = d; for (const [ax, az, m] of [[H.x, H.y, 3], [H.y, -H.x, 0.7]]) { const o = (a.x - P.x) * ax + (a.z - P.z) * az, v = b.x * ax + b.z * az; if (Math.abs(v) < 1e-5) { if (Math.abs(o) > m) lo = 1e9; continue; } const t1 = (-m - o) / v, t2 = (m - o) / v; lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2)); }
      const t1 = (1.3 + y - a.y) / b.y; if (Math.max(lo, t1) < hi) return null; } return [x, z, d]; }
  // the sheet lies where the camera looks; it moves only while the water sleeps
  function place() { ray(innerWidth / 2, innerHeight / 2); const l = Math.hypot(b.x, b.z) || 1, x = Math.round((a.x + b.x / l * SIZE * 0.46 - SIZE / 2) / cell) * cell, z = Math.round((a.z + b.z / l * SIZE * 0.46 - SIZE / 2) / cell) * cell; if (Math.hypot(x - x0, z - z0) < 1) return; x0 = x; z0 = z;
    for (let j = 0; j < N; j += 4) for (let i = 0; i < N; i += 4) { const dry = bankD(x0 + (i + 2) * cell, z0 + (j + 2) * cell) > -0.15; for (let q = j; q < j + 4; q++) for (let p = i; p < i + 4; p++) { const e = Math.min(p, q, N - 1 - p, N - 1 - q); damp[q * N + p] = dry ? 0.8 : 0.988 - Math.max(0, 1 - e / 14) * 0.12; } }
    W.touchB.value.set(x0, z0, 1 / SIZE, 0); }
  // push the water down in one spot; as much water rises around it as goes down in it
  function press(x, z, k, s = S) { if (!awake) { place(); awake = true; acc = 0; } still = 0; const R = Math.ceil(s * 2.6 / cell), fi = (x - x0) / cell - 0.5, fj = (z - z0) / cell - 0.5, ci = Math.round(fi), cj = Math.round(fj); if (ci < R + 2 || cj < R + 2 || ci > N - R - 3 || cj > N - R - 3) return;
    for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) { const r2 = ((i - fi) ** 2 + (j - fj) ** 2) * cell * cell / (s * s); u[j * N + i] -= k * (1 - r2) * Math.exp(-r2); } }
  function wave() {
    for (let j = 1; j < N - 1; j++) for (let i = 1, c = j * N + 1; i < N - 1; i++, c++) w[c] = (w[c] + C2 * (4 * (u[c - 1] + u[c + 1] + u[c - N] + u[c + N]) + u[c - N - 1] + u[c - N + 1] + u[c + N - 1] + u[c + N + 1] - 20 * u[c])) * damp[c];
    for (let c = 0; c < n2; c++) u[c] = (u[c] + w[c]) * 0.996;
    const H = W.hull.value, P = W.boat.value; if (H.z > 0.5) for (let j = Math.max(1, (P.z - 3 - z0) / cell | 0); j < Math.min(N - 1, (P.z + 3 - z0) / cell); j++) for (let i = Math.max(1, (P.x - 3 - x0) / cell | 0); i < Math.min(N - 1, (P.x + 3 - x0) / cell); i++) { const x = x0 + (i + 0.5) * cell - P.x, z = z0 + (j + 0.5) * cell - P.z, al = Math.abs(x * H.x + z * H.y) / 2.66; if (al < 1 && Math.abs(x * H.y - z * H.x) < 0.69 * (1 - al ** 4)) u[j * N + i] = w[j * N + i] = 0; } }
  function paint() { let top = 0; const g = 1 / (2 * cell); for (let j = 1; j < N - 1; j++) for (let i = 1, c = j * N + 1; i < N - 1; i++, c++) { const x = (u[c + 1] - u[c - 1]) * g, z = (u[c + N] - u[c - N]) * g, X = x < 0 ? -x : x, Z = z < 0 ? -z : z; if (X > top) top = X; if (Z > top) top = Z;
      pix[c * 2] = X < 1e-4 ? 128 : 128.5 + (x < 0 ? -127 : 127) * Math.sqrt(X > 1 ? 1 : X); pix[c * 2 + 1] = Z < 1e-4 ? 128 : 128.5 + (z < 0 ? -127 : 127) * Math.sqrt(Z > 1 ? 1 : Z); } tex.needsUpdate = true; return top; }
  // the fireflies near the pointer lean towards it (whoever draws them reads window._flyTo): a spot over the river under the pointer, or in the air some way in front of the trees
  const fly = { x: 0, y: 0, z: 0, k: 0 }; let want = 0;
  const lure = (cx, cy) => { ray(cx, cy); const y = waterY(), d = Math.min(13, b.y < -0.02 ? (y + 0.6 - a.y) / b.y : 13), e = fly.k < 0.05 ? 1 : 0.2; fly.x += (a.x + b.x * d - fly.x) * e; fly.y += (Math.max(y + 0.6, a.y + b.y * d) - fly.y) * e; fly.z += (a.z + b.z * d - fly.z) * e; want = 4; window._flyTo = fly; };
  return { hit, lure,
    // the pointer glides: a finger drawn through the water, deeper when it moves fast
    move(cx, cy, now) { if (done) return null; const h = hit(cx, cy); if (!h) { last = null; return null; } if (last && now - last[2] < 160) { const dx = h[0] - last[0], dz = h[1] - last[1], l = Math.hypot(dx, dz); if (l < 0.05) return h; const n = Math.min(24, Math.ceil(l / 0.12)), v = l / Math.max(0.008, (now - last[2]) / 1000), k = 0.017 * Math.min(1, 0.3 + v / 5) * Math.min(1, l / n / 0.12); if (l < 8) for (let i = 1; i <= n; i++) press(last[0] + dx * i / n, last[1] + dz * i / n, k); }
      last = [h[0], h[1], now]; return h; },
    leave() { last = null; },
    tap(cx, cy) { if (done) return false; const h = hit(cx, cy); if (!h) return false; press(h[0], h[1], 0.15, S * 1.35); plop(Math.max(0.25, Math.min(1, 9 / h[2]))); return true; },
    stop() { if (!end) end = 3; },
    step(dt) { if (window._flyTo === fly) { want -= dt; fly.k += ((want > 0 && !end ? 1 : 0) - fly.k) * Math.min(1, dt * 0.8); if (end && fly.k < 0.02 || done) window._flyTo = null; } if (done) return; if (end && (end -= dt) <= 0) { done = true; W.touchB.value.w = 0; u = w = damp = null; return; } if (!awake) return;
      acc = Math.min(acc + dt, STEP * 3); if (acc < STEP * 0.5) return; while (acc >= STEP * 0.5) { wave(); acc -= STEP; }
      const top = paint(); W.touchB.value.w = K * (end ? Math.min(1, end) : 1); if (top < 0.004) { if (++still > 20) { awake = false; W.touchB.value.w = 0; u.fill(0); w.fill(0); } } else still = 0; },
    get awake() { return awake; } };
}
