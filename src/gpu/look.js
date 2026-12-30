// The new look: what the WebGPU page draws on top of today's picture. The game's own files are not edited for it: their shaders are found by their text and get their additions here, and a warning says so when that text has changed.
//   sky and river: skywater.js
//   finishing: soft shade where things meet, sunlight shafts read from the shadow picture, mist lying on the water, a crisper picture
import * as W from 'three/webgpu';
import { makeSkyWater } from './skywater.js?v=281';
import { stepHits } from './rainhits.js?v=281';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const Q = new URLSearchParams(location.search);
export const look = { on: Q.get('look') === '0' ? 0 : 1, ao: 1, shaft: 1, mist: 1, sharp: 1, clouds: 1, water: 1, glint: Q.get('glint') === '0' ? 0 : 1 /* the river as a real surface, Dec 30 */, lampK: 1, bounce: 1, bounceK: .45 }; window._look = look;
const swap = (s, a, b) => { if (!s.includes(a)) { console.warn('look: shader changed near', a.slice(0, 50)); return s; } return s.replace(a, () => b); };
const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const IGN = 'float ign(vec2 p) { return fract(52.9829189 * fract(dot(floor(p), vec2(0.06711056, 0.00583715)))); }\n';

export function makeFinish({ ShaderMaterial, suns, lamps, fogU, fogText }) {
  const mk = (uniforms, fragmentShader) => new FullScreenQuad(new ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false })), rt = o => new W.RenderTarget(4, 4, { depthBuffer: false, minFilter: W.NearestFilter, magFilter: W.NearestFilter, ...o });
  const Z = rt({ type: W.FloatType, format: W.RedFormat }), A = rt({ type: W.HalfFloatType }), B = rt({ type: W.HalfFloatType });
  const nf = { value: new W.Vector2(.1, 1000) }, ray = { value: new W.Vector2(1, 1) }, rot = { value: new W.Matrix3() }, eye = { value: new W.Vector3() }, tD = { value: new W.DepthTexture(4, 4) }, tS = { value: new W.DepthTexture(4, 4) }, sM = { value: new W.Matrix4() }, sD = { value: new W.Vector3(0, 1, 0) }, px = { value: new W.Vector2() }, time = { value: 0 }, on = { value: new W.Vector4() }, water = { value: 0 }, hasS = { value: 0 };
  const LIN = 'float lin(float d) { return nf.x * nf.y / max(nf.y - d * (nf.y - nf.x), 1e-5); }\n';
  const depth = mk({ tD, nf }, `uniform sampler2D tD; uniform vec2 nf; varying vec2 vUv; ${LIN} void main() { gl_FragColor = vec4(lin(texture2D(tD, vUv).r), 0.0, 0.0, 1.0); }`);
  // red: how open to the sky; green: how much of the air on the way there is in the sun; blue: mist; alpha: how far away, for the smoothing
  const gather = mk({ tZ: { value: Z.texture }, tS, sM, sD, ray, rot, eye, px, time, water, hasS, nf }, `uniform sampler2D tZ, tS; uniform mat4 sM; uniform mat3 rot; uniform vec3 sD, eye; uniform vec2 ray, px, nf; uniform float time, water, hasS; varying vec2 vUv; ${IGN}
    float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
    float zAt(vec2 u) { return texture2D(tZ, u).r; }
    vec3 at(vec2 u) { return vec3((u * 2.0 - 1.0) * ray, -1.0) * zAt(u); }
    void main() { vec3 p = at(vUv); float z = -p.z, j = ign(gl_FragCoord.xy), ao = 1.0;
      if (z < 130.0) { vec3 r = at(vUv + vec2(px.x, 0.0)) - p, l = p - at(vUv - vec2(px.x, 0.0)), u = at(vUv + vec2(0.0, px.y)) - p, d = p - at(vUv - vec2(0.0, px.y));
        vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d)); if (dot(n, p) > 0.0) n = -n;
        float R = 0.9 + z * 0.012, rs = min(R / (z * ray.y * 2.0), 0.16), s = 0.0, a = j * 6.2831853; vec2 asp = vec2(ray.y / ray.x, 1.0);
        for (int i = 0; i < 12; i++) { float t = (float(i) + 0.5) / 12.0, an = a + float(i) * 2.3999632; vec2 o = vec2(cos(an), sin(an)) * asp * rs * max(t * t, 0.02); vec3 v = at(clamp(vUv + o, vec2(0.001), vec2(0.999))) - p; float q = dot(v, v); s += max(0.0, dot(v, n) - 0.012 * z * 0.12 - 0.02) / (q + 0.06) * clamp(1.0 - q / (R * R * 1.6), 0.0, 1.0); }
        ao = clamp(1.0 - s * 2.0 * R / 12.0, 0.0, 1.0); }
      vec3 dir = rot * vec3((vUv * 2.0 - 1.0) * ray, -1.0); float full = length(dir) * z; dir = normalize(dir); float L = min(full, 90.0), lit = 0.0, wt = 0.0, m = 0.0;
      if (hasS > 0.5) for (int i = 0; i < 16; i++) { float t = (float(i) + j) / 16.0; t = t * t * L; float w = (float(i) + 0.5) * exp(-t * 0.02); vec4 c = sM * vec4(eye + dir * t, 1.0); vec3 q = c.xyz / c.w; float v = 1.0; if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 && q.z < 1.0) v = q.z - 0.0015 > texture2D(tS, q.xy).r ? 0.0 : 1.0; lit += v * w; wt += w; }
      float D = min(full, 150.0); for (int i = 0; i < 5; i++) { float t = (float(i) + j) / 5.0; float s = D * t * t; vec3 q = eye + dir * s; float hy = max(q.y - water, 0.0); vec2 o = q.xz * 0.055 + vec2(time * 0.05, -time * 0.03); m += exp(-hy * 1.05) * smoothstep(0.38, 0.75, ns(o) * 0.65 + ns(o * 2.7 + vec2(0.0, hy + time * 0.04)) * 0.35) * t * D / 2.5; }
      gl_FragColor = vec4(ao, wt > 0.0 ? lit / wt * (1.0 - exp(-L * 0.03)) : 0.0, 1.0 - exp(-m * 0.0135), z); }`);
  const smooth = (src, axis) => mk({ tA: { value: src.texture }, px }, `uniform sampler2D tA; uniform vec2 px; varying vec2 vUv; void main() { vec4 c = texture2D(tA, vUv); vec3 s = c.rgb; float w = 1.0; for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec4 q = texture2D(tA, vUv + ${axis} * px * float(i)); float k = exp(-float(i * i) * 0.12) * exp(-abs(q.a - c.a) / (0.04 * c.a + 0.02)); s += q.rgb * k; w += k; } gl_FragColor = vec4(s / w, c.a); }`);
  const bx = smooth(A, 'vec2(1.0, 0.0)'), by = smooth(B, 'vec2(0.0, 1.0)'), v = new W.Vector2();
  const U = { lkA: { value: A.texture }, lkD: tD, lkN: nf, lkP: px, lkRay: ray, lkRot: rot, lkEye: eye, lkSun: sD, lkOn: on, lkS: { value: 0 } };
  // the step that puts the scene, the shafts and the glow of the shade together (ScenePass.mix in main.js)
  const isMix = m => m._lk !== undefined ? m._lk : (m._lk = /tS,vUv\)\.r\*k/.test(m.fragmentShader || '')), dress = m => { m._lkd = true; Object.assign(m.uniforms, fogU, U); let f = m.fragmentShader; f = swap(f, 'void main(){', `uniform sampler2D lkA, lkD; uniform vec2 lkN, lkP, lkRay; uniform mat3 lkRot; uniform vec3 lkEye, lkSun; uniform vec4 lkOn; uniform float lkS; ${fogText()} void main(){float lkZ = lkS > 0.5 ? lkN.x * lkN.y / max(lkN.y - texture2D(lkD, vUv).r * (lkN.y - lkN.x), 1e-5) : 1.0;`); f = swap(f, ':vec3(0.)),1.);', ':vec3(0.)),lkZ);'); /* the fourth number says how far away, for steady.js */
    f = swap(f, 'gl_FragColor=vec4(c+(k>0.?', `if (lkOn.x > 0.0) { float z = lkN.x * lkN.y / max(lkN.y - texture2D(lkD, vUv).r * (lkN.y - lkN.x), 1e-5); vec3 g = vec3(0.0); float w = 1e-4; vec2 b = vUv / lkP - 0.5, i = floor(b), t = b - i;
      for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec2 o = vec2(float(x), float(y)); vec4 q = texture2D(lkA, (i + o + 0.5) * lkP); float e = (x == 0 ? 1.0 - t.x : t.x) * (y == 0 ? 1.0 - t.y : t.y) * (1.0 / (0.02 + abs(q.a - z) / z)) + 1e-5; g += q.rgb * e; w += e; } g /= w;
      vec3 d = normalize(lkRot * vec3((vUv * 2.0 - 1.0) * lkRay, -1.0)); float s = max(dot(d, lkSun), 0.0);
      c *= mix(1.0, pow(max(g.r, 0.001), 1.25), exp(-z * 0.016) * lkOn.x); float air = 1.0 - exp(-min(z * length(vec3((vUv * 2.0 - 1.0) * lkRay, 1.0)), 90.0) * 0.03); c = max(c + sunC * (g.g - 0.88 * air) * (s * s * s * 0.5 + 0.05) * lkOn.y, c * 0.45);
      vec3 mc = gSun.w > 0.0 ? hazeCol(d) : fogColor; c = mix(c, mc * (pow(s, 6.0) * 0.35 + 0.92), g.b * lkOn.z); }
      gl_FragColor=vec4(c+(k>0.?(lkOn.x > 0.0 ? 0.55 : 1.0)*`); m.fragmentShader = f; m.needsUpdate = true; };
  // a crisper picture: the film grade reads its four neighbours and pulls away from them where there is room
  const isGrade = m => m._lg !== undefined ? m._lg : (m._lg = /uniform float time,toe/.test(m.fragmentShader || '')), crisp = m => { m._lgd = true; m.uniforms.lkOn = on; m.uniforms.lkFull = full; let f = m.fragmentShader; f = swap(f, 'void main(){', 'uniform vec4 lkOn; uniform vec2 lkFull; void main(){');
    f = swap(f, 'float l=dot(c,vec3(.299,.587,.114));', `if (lkOn.w > 0.0) { vec3 a = texture2D(tDiffuse, vUv + vec2(lkFull.x, 0.0)).rgb, b = texture2D(tDiffuse, vUv - vec2(lkFull.x, 0.0)).rgb, u = texture2D(tDiffuse, vUv + vec2(0.0, lkFull.y)).rgb, w = texture2D(tDiffuse, vUv - vec2(0.0, lkFull.y)).rgb, lo = min(min(min(a, b), min(u, w)), c), hi = max(max(max(a, b), max(u, w)), c); vec3 k = sqrt(clamp(min(lo, 1.0 - hi) / max(hi, vec3(0.001)), 0.0, 1.0)) * -0.15 * lkOn.w * (1.0 - e); c = clamp(((a + b + u + w) * k + c) / (k * 4.0 + 1.0), 0.0, 1.0); }
  float l=dot(c,vec3(.299,.587,.114));`); m.fragmentShader = f; m.needsUpdate = true; }, full = { value: new W.Vector2() };
  const sw = makeSkyWater({ fogU, look, lamps }); let ms = null, cam = null; const inv = new W.Matrix3();
  return { bounce: () => sw.bounce.node(),
    seen(r, t, camera) { if (!t || !t.depthTexture || !(t.samples > 1)) return; time.value = performance.now() / 1000 % 3600; ms = t; cam = camera; sw.step(r, time.value, camera); }, // the main picture has just been drawn
    dress(m) { if (m._lx) return; m._lx = true; const f = m.fragmentShader || ''; if (/smoothstep\(\.42,\.72,cl\)/.test(f)) sw.sky(m); else if (/vec4 rp=vR;/.test(f)) sw.water(m); },
    before(r, m) { if (isGrade(m)) { if (!m._lgd) crisp(m); on.value.w = look.on * look.sharp; if (ms) { const S = window._steady; if (S && S.on) full.value.set(1 / S.full.x, 1 / S.full.y); else full.value.set(1 / ms.width, 1 / ms.height); } return; } if (!isMix(m)) return; if (!m._lkd) dress(m); U.lkS.value = window._steady && window._steady.on ? 1 : 0; if (ms) { tD.value = ms.depthTexture; ms.depthTexture._up = true; nf.value.set(cam.near, cam.far); } if (!ms || !look.on) { on.value.x = 0; return; }
      const w = Math.max(1, Math.round(ms.width * .4)), h = Math.max(1, Math.round(ms.height * .4)); /* two fifths of the picture each way: a third less work than half, and the depth-aware step up hides it */ if (Z.width !== w || Z.height !== h) for (const t of [Z, A, B]) t.setSize(w, h); px.value.set(1 / w, 1 / h); tD.value = ms.depthTexture; ms.depthTexture._up = true;
      const c = cam, k = Math.tan(c.fov * Math.PI / 360) / c.zoom; nf.value.set(c.near, c.far); ray.value.set(k * c.aspect, k); rot.value.setFromMatrix4(c.matrixWorld); eye.value.setFromMatrixPosition(c.matrixWorld); water.value = window._waterY || 0;
      const s = suns.find(l => l.castShadow), S = s && s.shadow._own; hasS.value = S && S.depthTexture ? 1 : 0; if (hasS.value) { tS.value = S.depthTexture; S.depthTexture._up = true; sM.value.copy(s.shadow.matrix); } if (s) sD.value.copy(s.position).sub(s.target.position).normalize();
      on.value.set(look.ao, look.shaft * (sw.moonless() ? 0 : sw.night() ? .35 : 1), look.mist, on.value.w); /* by moonlight the far trees' shafts were dark smears crawling over the bank and the river */ const t = r.getRenderTarget(); for (const [T, q] of [[Z, depth], [A, gather], [B, bx], [A, by]]) { r.setRenderTarget(T); q.render(r); } r.setRenderTarget(t); stepHits(r, { Z, ray, rot, eye }); } }; }
