// A mashal: a bamboo pole with oil-soaked rags bound round its head, burning with a live flame (noise shader on
// crossed planes), sparks that rise and die, and a thin smoke trail. Dec 20 (Shawon: "moshal is also poor").
// makeMashal(THREE, { h }) -> { g, tip }: g stands on its foot at y = 0; tip = local point of the fire's base.
// makeFire(THREE, s) -> group: the fire alone (for a boat's bow mashal etc.), base at y = 0, about 0.6*s tall.
let FM = null, SM = null, smokeTex = null;
const NOISE = `
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int k = 0; k < 4; k++) { s += a * vn(p); p *= 2.07; a *= .5; } return s; }`;
function mats(THREE) {
  if (FM) return;
  FM = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false,
    vertexShader: `varying vec2 vUv; varying float vSeed; attribute float seed; void main(){ vUv = uv; vSeed = seed; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float time; varying vec2 vUv; varying float vSeed; ${NOISE}
      void main(){ vec2 uv = vUv; float t = time * 1.6 + vSeed * 7.;
        float n = fbm(vec2(uv.x * 3.2 + vSeed * 3., uv.y * 2.4 - t * 2.1));
        float n2 = fbm(vec2(uv.x * 7. - vSeed, uv.y * 5. - t * 3.3));
        float x = abs(uv.x - .5 + (n - .5) * .32 * uv.y) * 2.;           // the flame sways more toward the tip
        float w = mix(1., .18, pow(uv.y, .7));                          // wide at the rag, a tongue at the top
        float m = smoothstep(w, w * .35, x) * smoothstep(1., .45, uv.y + (n2 - .5) * .45) * smoothstep(0., .08, uv.y);
        float core = smoothstep(.55, .0, x) * smoothstep(.65, .05, uv.y);
        vec3 c = mix(vec3(.55, .08, .02), vec3(1., .42, .08), m); c = mix(c, vec3(1., .82, .45), core * m);
        float a = m * (.75 + .25 * n2);
        if (a < .01) discard; gl_FragColor = vec4(c * a * 1.7, a); }`
  });
  SM = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, px: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
    vertexShader: `uniform float time, px; attribute float seed; varying float vA;
      void main(){ float life = fract(time * (.45 + seed * .35) + seed * 13.); vec3 p = position;
        p.y += life * (.9 + seed * .8); p.x += sin(life * 9. + seed * 30.) * .08 * life + (seed - .5) * .18 * life; p.z += cos(life * 7. + seed * 20.) * .08 * life;
        vA = (1. - life) * smoothstep(0., .08, life) * step(.35, fract(seed * 7.3));
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = px * (1.4 + seed * 2.) * (1. - life * .6) / -mv.z * 6.; }`,
    fragmentShader: `varying float vA; void main(){ vec2 d = gl_PointCoord - .5; float r = dot(d, d); if (r > .25) discard; gl_FragColor = vec4(vec3(1., .62, .22) * vA * 2., vA); }`
  });
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.6, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  smokeTex = new THREE.CanvasTexture(c);
}
export function makeFire(THREE, s = 1) {
  mats(THREE);
  const g = new THREE.Group(), seed = Math.random();
  for (let k = 0; k < 3; k++) { // three crossed planes read as a full flame from any side
    const geo = new THREE.PlaneGeometry(0.5, 0.72).translate(0, 0.33, 0); geo.setAttribute('seed', new THREE.Float32BufferAttribute(new Array(4).fill(seed + k * 0.31), 1));
    const m = new THREE.Mesh(geo, FM); m.rotation.y = k * Math.PI / 3; m.renderOrder = 4; m.frustumCulled = false; g.add(m); }
  const N = 28, sp = new THREE.BufferGeometry(), pos = new Float32Array(N * 3), sd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 0.12; pos[i * 3 + 1] = 0.15 + Math.random() * 0.2; pos[i * 3 + 2] = (Math.random() - 0.5) * 0.12; sd[i] = Math.random(); }
  sp.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sp.setAttribute('seed', new THREE.BufferAttribute(sd, 1));
  const sparks = new THREE.Points(sp, SM); sparks.frustumCulled = false; g.add(sparks);
  const smoke = []; for (let k = 0; k < 5; k++) { const m = new THREE.SpriteMaterial({ map: smokeTex, color: '#3a3430', transparent: true, depthWrite: false, opacity: 0 }); const sp2 = new THREE.Sprite(m); sp2.renderOrder = 3; g.add(sp2); smoke.push({ s: sp2, ph: k / 5 }); }
  g.scale.setScalar(s);
  // the shared materials advance once a frame; each fire moves its own smoke
  let last = -1;
  g.children[0].onBeforeRender = (r) => { const t = performance.now() * 0.001; if (t !== last) { last = t; FM.uniforms.time.value = t; SM.uniforms.time.value = t; SM.uniforms.px.value = r.getPixelRatio() * r.domElement.height / 600; }
    for (const S of smoke) { const u = (t * 0.22 + S.ph + seed) % 1; S.s.position.set(Math.sin(t * 0.7 + S.ph * 6) * 0.08 * u, 0.55 + u * 1.5, Math.cos(t * 0.5 + S.ph * 4) * 0.06 * u); S.s.scale.setScalar(0.25 + u * 0.9); S.s.material.opacity = Math.sin(u * Math.PI) * 0.32; } };
  return g;
}
const mashals = [];
export function mashalsLit(on) { for (const f of mashals) f.visible = on; } // torches are out in daylight
export function makeMashal(THREE, { h = 2.1 } = {}) {
  const g = new THREE.Group();
  const bamboo = new THREE.MeshStandardMaterial({ color: '#8a7448', roughness: 0.8 }), node = new THREE.MeshStandardMaterial({ color: '#5e4a2a', roughness: 0.9 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, h, 7).translate(0, h / 2, 0), bamboo); g.add(pole);
  for (let y = 0.35; y < h - 0.2; y += 0.38) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.03 - y * 0.003, 0.006, 4, 10).rotateX(Math.PI / 2), node); r.position.y = y; g.add(r); }
  // the head: rags wound round and round, oil-black and charred at the top, tied with wire
  const rag = new THREE.MeshStandardMaterial({ color: '#2a1d14', roughness: 1 }), ragHi = new THREE.MeshStandardMaterial({ color: '#4a3220', roughness: 1 }), wire = new THREE.MeshStandardMaterial({ color: '#2c2a26', metalness: 0.6, roughness: 0.5 });
  for (let k = 0; k < 6; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.045 + Math.sin(k * 1.7) * 0.008, 0.024, 6, 12).rotateX(Math.PI / 2 + (k % 2 ? 0.25 : -0.2)), k < 2 ? ragHi : rag); t.position.y = h - 0.02 + k * 0.03; t.rotation.y = k * 1.1; g.add(t); }
  { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 7), rag); cap.scale.y = 0.8; cap.position.y = h + 0.17; g.add(cap); }
  for (const y of [h - 0.03, h + 0.1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.004, 4, 14).rotateX(Math.PI / 2), wire); w.position.y = y; g.add(w); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const fire = makeFire(THREE, 0.9); fire.position.y = h - 0.02; g.add(fire); fire.visible = !window._day; mashals.push(fire);
  return { g, fire, tip: new THREE.Vector3(0, h + 0.2, 0) };
}
