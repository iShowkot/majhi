// Fireflies (Dec 31, Shawon: "Is that a firefly? A single firefly? If so, not implemented well"). They were 900 soft discs of 40 cm spread over the whole map: one near the boat, as big as a melon.
//   a firefly   a point of light about a centimetre wide with a faint yellow-green glow round it, never a ball. It flashes: up quickly, dying slowly, then dark
//   roamers     fly low over the bank and the reeds, each on its own path and with its own time
//   gatherings  sit in the crown of some trees on the bank and flash together, nearly in step, as the ones of the mangroves do
// They are planted round the camera from the place itself (no dice), so the same tree has them when you come back. The chip moves them; the processor only plants anew every few metres.
export const flyH = { value: 720 }; // height of the picture in pixels, set once a frame by main.js; every firefly of the game reads it
export const flyS = { value: 1 }; // smaller and fainter while the river's mirror is drawn: that picture has fewer pixels, so the least size must shrink with it

// light only: it adds to the picture and leaves the 4th number, the mark of the sun shafts, as it is (else a faint square shows round each)
export const flyBlend = T => ({ transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor });

// what one firefly looks like. vA = how bright it is now, vK = the bright point's width against the whole square
export const FLY_SIZE = `uniform float flyH, flyS; varying float vA; varying float vK;
  void flyDraw(vec4 mv, float a){ float z = max(-mv.z, .05), pm = projectionMatrix[1][1] * flyH * .5 / z, w = max(.34 * pm, 11. * flyS); w = min(w, flyH * .09); // px of a metre here
    float c = max(.0085 * pm, 1.05 * flyS); vK = min(c, w * .12) / w; vA = a * flyS * smoothstep(.5, 1.6, z); gl_PointSize = w; gl_Position = projectionMatrix * mv; }`;
export const FLY_LOOK = `varying float vA; varying float vK;
  vec4 flyLook(vec3 glow, vec3 core){ float d = length(gl_PointCoord - .5), e = 1. - smoothstep(.3, .5, d), p = exp(-d * d / (2. * vK * vK)), h = exp(-d * 13.) * .42 + exp(-d * d * 30.) * .06;
    return vec4((core * p * 2.6 + glow * h) * vA * e, 1.); }`;

export function makeFireflies(THREE, { scene, bankD, groundY, inTile, trees, touch }) {
  const N = touch ? 360 : 1300, SEAT = Math.floor(N * 0.62), R = touch ? 45 : 70, C = 6;
  const pos = new Float32Array(N * 3), sd = new Float32Array(N * 4), G = new THREE.BufferGeometry(), aP = new THREE.BufferAttribute(pos, 3), aS = new THREE.BufferAttribute(sd, 4); G.setAttribute('position', aP); G.setAttribute('sd', aS);
  const U = { t: { value: 0 }, k: { value: 0 }, far: { value: R }, flyH, flyS, to: { value: new THREE.Vector4(0, 0, 0, 0) } };
  // window._flyTo = { x, y, z, k } (the opening screen sets it, null in the game): the ones within 8 m lean slowly towards that point, stop short of it, and go home when k falls
  // sd: x = own number 0..1, y = time of its flash 0..1, z = 1 sits in a tree, 0 roams
  const mat = new THREE.ShaderMaterial({ uniforms: U, ...flyBlend(THREE),
    vertexShader: `attribute vec4 sd; uniform float t, k, far; uniform vec4 to; ${FLY_SIZE}
      float h1(float n){ return fract(sin(n * 91.345) * 4375.85); }
      void main(){ float q = sd.x * 97., s = sd.z; vec3 p = position;
        vec3 fly = vec3(sin(t * .31 + q) * 1.5 + sin(t * .83 + q * 2.3) * .45, sin(t * .47 + q * 1.7) * .45 + sin(t * 1.3 + q * 3.1) * .12, cos(t * .27 + q * 1.3) * 1.5 + cos(t * .91 + q * 2.9) * .4);
        p += fly * mix(1., step(.86, sd.x) * .5, s);
        if (to.w > .001) { vec3 v = to.xyz - p; float L = length(v) + .001; p += v / L * max(L - .5 - .5 * h1(sd.x + 5.), 0.) * to.w * (1. - smoothstep(3., 8., L)); }
        float per = mix(2.2 + 2.2 * h1(sd.x + 3.), 1.25, s), c = t / per + sd.y, n = floor(c), u = (c - n) * per; // seconds since this flash began
        float on = step(h1(sd.x * 7. + mod(n, 61.)), mix(.9, .88, s)), f = on * smoothstep(0., .09, u) * exp(-max(u - .12, 0.) * mix(2.0, 3.4, s));
        vec4 mv = modelViewMatrix * vec4(p, 1.); float d = length(mv.xyz);
        flyDraw(mv, (f * (.65 + .35 * h1(sd.x + 9.)) + .012) * sd.w * k * (1. - smoothstep(far * .55, far, d))); }`,
    fragmentShader: `${FLY_LOOK} void main(){ gl_FragColor = flyLook(vec3(.62, 1., .2), vec3(.78, 1., .22)); }` });
  const pts = new THREE.Points(G, mat); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 3; pts.userData.noGround = true; scene.add(pts);
  const hs = (x, z, n) => { const s = Math.sin(x * 127.1 + z * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
  let lx = 1e9, lz = 1e9, wait = 0, want = 0; const st = { seats: 0, roam: 0, trees: 0 };
  function plant(cx, cz) { let i = 0; const put = (x, y, z, a, b, s) => { pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; sd[i * 4] = a; sd[i * 4 + 1] = b; sd[i * 4 + 2] = s; sd[i * 4 + 3] = 1; i++; };
    const T = []; if (trees) trees(cx, cz, R, (K, x, y, z, s, d) => { if (K.palm || K.H < 3 || d > 14 || hs(x, z, 51) > 0.1) return; T.push([Math.hypot(x - cx, z - cz), K, x, y, z, s]); }); T.sort((a, b) => a[0] - b[0]); st.trees = 0;
    for (const [, K, x, y, z, s] of T) { const n = Math.min(SEAT - i, 34 + Math.floor(hs(x, z, 52) * 56)); if (n < 8) break; st.trees++; const g = hs(x, z, 53);
      for (let j = 0; j < n; j++) { const v = 0.04 + 0.9 * hs(x, z, 60 + j * 3), a = hs(x, z, 61 + j * 3) * 6.283, r = (K.R + 0.45) * s * (0.3 + 0.8 * Math.sqrt(Math.max(0, 1 - (2 * v - 1) * (2 * v - 1)))), e = hs(x, z, 62 + j * 3); // on the outside of the crown
        put(x + Math.cos(a) * r, y + K.H * s * (K.base + (1 - K.base) * v), z + Math.sin(a) * r, e, g + (hs(x, z, 400 + j) - 0.5) * 0.16 + v * 0.1, 1); } } st.seats = i;
    const L = []; for (let gx = Math.floor((cx - R) / C); gx <= (cx + R) / C; gx++) for (let gz = Math.floor((cz - R) / C); gz <= (cz + R) / C; gz++) { const r = Math.hypot((gx + 0.5) * C - cx, (gz + 0.5) * C - cz); if (r < R) L.push([r, gx, gz]); } L.sort((a, b) => a[0] - b[0]);
    for (const [, gx, gz] of L) { const thick = hs(Math.floor(gx / 3), Math.floor(gz / 3), 7); for (let j = 0; j < 5 && i < N; j++) { if (hs(gx, gz, 20 + j) > 0.25 + 0.7 * thick) continue; const x = (gx + hs(gx, gz, 30 + j)) * C, z = (gz + hs(gx, gz, 40 + j)) * C, d = inTile(x, z) ? bankD(x, z) : -99; if (d < -4 || d > 14) continue;
        put(x, Math.max(0.25, groundY(x, z)) + 0.55 + hs(gx, gz, 50 + j) * 1.7, z, hs(gx, gz, 60 + j), hs(gx, gz, 70 + j), 0); } if (i >= N) break; }
    st.roam = i - st.seats; for (; i < N; i++) { pos[i * 3 + 1] = -999; sd[i * 4 + 3] = 0; } aP.needsUpdate = aS.needsUpdate = true; }
  return { pts, U, st, set: v => { want = v; }, // 0 = none, 1 = a full evening
    update(dt, t, cam) { U.k.value += (want - U.k.value) * Math.min(1, dt * 0.7); pts.visible = U.k.value > 0.01; if (!pts.visible) return; U.t.value = t % 5000; { const q = window._flyTo, w = U.to.value, e = Math.min(1, dt * 1.2); if (q && q.k > 0) { if (w.w < 0.01) w.set(q.x, q.y, q.z, w.w); w.x += (q.x - w.x) * e; w.y += (q.y - w.y) * e; w.z += (q.z - w.z) * e; w.w += (Math.min(1, q.k) - w.w) * e; } else w.w = w.w < 0.002 ? 0 : w.w * (1 - e); } const x = cam.position.x, z = cam.position.z; wait -= dt; const m = Math.hypot(x - lx, z - lz); if (m > 7 || wait < 0) { lx = x; lz = z; wait = 2.5; plant(x, z); } } }; // now and then also at rest: the forest may have grown new trees meanwhile
}

// a cloud of fireflies whose places and brightness the caller works out (Bonbibi's in quests.js, the ones round Dukhe's fire): attributes position, color
export const flyCloud = THREE => new THREE.ShaderMaterial({ uniforms: { flyH, flyS, op: { value: 1 } }, ...flyBlend(THREE),
  vertexShader: `attribute vec3 color; uniform float op; varying vec3 vC; ${FLY_SIZE} void main(){ vC = color; flyDraw(modelViewMatrix * vec4(position, 1.), op); }`,
  fragmentShader: `varying vec3 vC; ${FLY_LOOK} void main(){ gl_FragColor = flyLook(vC, vC); }` });
