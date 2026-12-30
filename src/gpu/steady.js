// The picture from many: the world is drawn with about half of the pixels, every frame a small part of a pixel further on, and what the last frames saw is put together into the full picture.
// (The method is the well-known "temporal upscaling" of today's big games: Dec 30, a trial. ?steady=0 = every pixel drawn in every frame, ?steady=0.7 = 70% of the width and height.)
// Where a thing was one frame ago is worked out from its distance and the two cameras. The boat and the majhi on foot move with the player: whatever lies inside their boxes is followed by their own movement.
import * as W from 'three/webgpu';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = i / b | 0; } return r; };
export function makeSteady(ShaderMaterial) {
  const u = v => ({ value: v }), M4 = () => u(new W.Matrix4()), V2 = () => u(new W.Vector2()), V3 = () => u(new W.Vector3()), mk = (uniforms, f) => new FullScreenQuad(new ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false }));
  const rt = f => new W.RenderTarget(4, 4, { type: W.HalfFloatType, depthBuffer: false, minFilter: f, magFilter: f }), low = rt(W.NearestFilter), H = [rt(W.LinearFilter), rt(W.LinearFilter)];
  const U = { tC: u(low.texture), tH: u(H[0].texture), lo: V2(), hi: V2(), jit: V2(), ray: V2(), eye: V3(), rot: u(new W.Matrix3()), was: M4(), iA: M4(), mA: M4(), iB: M4(), mB: M4(), cA: V3(), hA: V3(), cB: V3(), hB: V3(), wet: u(0), cut: u(1) };
  const q = mk(U, `uniform sampler2D tC, tH; uniform vec2 lo, hi, jit, ray; uniform vec3 eye, cA, hA, cB, hB; uniform mat3 rot; uniform mat4 was, iA, mA, iB, mB; uniform float wet, cut; varying vec2 vUv;
    float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
    vec3 inn(vec3 c) { c = max(c, vec3(0.0)); c = c / (1.0 + lum(c)); return vec3(dot(c, vec3(0.25, 0.5, 0.25)), dot(c, vec3(0.5, 0.0, -0.5)), dot(c, vec3(-0.25, 0.5, -0.25))); } // sparks weigh no more than the rest; brightness apart from colour
    vec3 outt(vec3 y) { vec3 c = max(vec3(y.x + y.y - y.z, y.x + y.z, y.x - y.y - y.z), vec3(0.0)); return c / max(1.0 - lum(c), 0.002); }
    bool in3(vec3 p, vec3 c, vec3 h) { vec3 d = abs(p - c); return d.x < h.x && d.y < h.y && d.z < h.z; }
    vec3 past(vec2 p) { vec2 s = p * hi, t1 = floor(s - 0.5) + 0.5, f = s - t1; vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), w12 = w1 + w2, a = (t1 - 1.0) / hi, d = (t1 + 2.0) / hi, m = (t1 + w2 / w12) / hi;
      float k0 = w12.x * w0.y, k1 = w0.x * w12.y, k2 = w12.x * w12.y, k3 = w3.x * w12.y, k4 = w12.x * w3.y; vec3 c = texture2D(tH, vec2(m.x, a.y)).rgb * k0 + texture2D(tH, vec2(a.x, m.y)).rgb * k1 + texture2D(tH, m).rgb * k2 + texture2D(tH, vec2(d.x, m.y)).rgb * k3 + texture2D(tH, vec2(m.x, d.y)).rgb * k4; return max(c / (k0 + k1 + k2 + k3 + k4), vec3(0.0)); }
    void main() { vec2 pd = vUv * lo, b = floor(pd + jit); float up = hi.x / lo.x; vec3 m1 = vec3(0.0), m2 = vec3(0.0), sh = vec3(0.0), so = vec3(0.0), mn = vec3(9.0), mx = vec3(-9.0); float ws = 0.0, wo = 0.0, best = 0.0, z = 60000.0;
      for (int i = 0; i < 5; i++) { vec2 g = b + 0.5 + vec2(i == 1 ? 1.0 : i == 2 ? -1.0 : 0.0, i == 3 ? 1.0 : i == 4 ? -1.0 : 0.0), d = g - jit - pd, t = clamp(g / lo, vec2(0.0), vec2(1.0)); vec4 s4 = texture2D(tC, t); vec3 c = inn(s4.rgb); m1 += c; m2 += c * c; mn = min(mn, c); mx = max(mx, c); float r = dot(d, d), w = exp(-r * up * up * 1.9); sh += c * w; ws += w; so += c * (w + 0.12); wo += w + 0.12; best = max(best, w); z = min(z, s4.a); }
      so /= wo; m1 *= 0.2; m2 *= 0.2; vec3 cur = clamp(sh / max(ws, 0.02), mn, mx);
      vec3 P = eye + rot * vec3((vUv * 2.0 - 1.0) * ray, -1.0) * z; // the nearest thing round about gives the movement, so outlines stay whole
      if (P.y > wet) { vec3 a = (iA * vec4(P, 1.0)).xyz, e = (iB * vec4(P, 1.0)).xyz; if (in3(e, cB, hB)) P = (mB * vec4(P, 1.0)).xyz; else if (in3(a, cA, hA)) P = (mA * vec4(P, 1.0)).xyz; }
      vec4 h4 = was * vec4(P, 1.0); vec2 o = h4.xy / h4.w * 0.5 + 0.5; if (cut > 0.5 || h4.w <= 0.0 || o.x < 0.0 || o.y < 0.0 || o.x > 1.0 || o.y > 1.0) { gl_FragColor = vec4(outt(so), 1.0); return; }
      float mv = length((o - vUv) * hi); vec3 sg = sqrt(max(m2 - m1 * m1, vec3(0.0))), l = max(m1 - sg * 1.25, mn), r2 = min(m1 + sg * 1.25, mx), ce = (l + r2) * 0.5, ex = (r2 - l) * 0.5 + 0.0002, old = inn(past(o)), dv = old - ce, f3 = abs(dv / ex); float f = max(f3.x, max(f3.y, f3.z)); if (f > 1.0) old = ce + dv / f; // what the past says must be possible beside today's neighbours
      float k = mix(0.1, 0.2, clamp(mv / 24.0, 0.0, 1.0)) * mix(1.0, best * 1.5, min(up - 1.0, 0.4) * 2.5); gl_FragColor = vec4(outt(mix(old, cur, clamp(k, 0.02, 1.0))), 1.0); }`);
  const copy = mk({ t: U.tH }, 'uniform sampler2D t; varying vec2 vUv; void main() { gl_FragColor = texture2D(t, vUv); }');
  const VP = new W.Matrix4(), prevVP = new W.Matrix4(), eye0 = new W.Vector3(1e9, 0, 0), dir = new W.Vector3(), dir0 = new W.Vector3(), P0 = new W.Matrix4(), PI = new W.Matrix4(), prev = [new W.Matrix4(), new W.Matrix4()], who = [null, null], I = new W.Matrix4(); let n = 0, k = 0;
  const me = { low, k: Math.max(0, Math.min(1, +(new URLSearchParams(location.search).get('steady') ?? 0) || 0)), full: U.hi.value, get on() { return me.k > 0; },
    size(w, h) { const a = Math.max(1, Math.round(w * me.k)), b = Math.max(1, Math.round(h * me.k)); low.setSize(a, b); for (const t of H) t.setSize(w, h); U.lo.value.set(a, b); U.hi.value.set(w, h); n = 0; return [a, b]; },
    // before the world is drawn: the camera looks a part of a pixel to the side; after: as it was
    aim(c) { const i = k++ % 16 + 1; U.jit.value.set(halton(i, 2) - .5, halton(i, 3) - .5); P0.copy(c.projectionMatrix); PI.copy(c.projectionMatrixInverse); const e = c.projectionMatrix.elements; e[8] -= 2 * U.jit.value.x / U.lo.value.x; e[9] -= 2 * U.jit.value.y / U.lo.value.y; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); },
    rest(c) { c.projectionMatrix.copy(P0); c.projectionMatrixInverse.copy(PI); },
    // boxes: up to two { o: thing, c: middle, h: half size } in the thing's own space, the second one first in line
    draw(r, c, write, boxes) { const t = Math.tan(c.fov * Math.PI / 360) / c.zoom; U.ray.value.set(t * c.aspect, t); U.rot.value.setFromMatrix4(c.matrixWorld); U.eye.value.setFromMatrixPosition(c.matrixWorld); U.wet.value = (window._waterY || 0) + .04; c.getWorldDirection(dir);
      VP.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); U.cut.value = n < 1 || eye0.distanceToSquared(U.eye.value) > 9 || dir.dot(dir0) < .94 ? 1 : 0; U.was.value.copy(prevVP);
      for (let i = 0; i < 2; i++) { const b = boxes[i], [iv, m, ce, ha] = i ? [U.iB, U.mB, U.cB, U.hB] : [U.iA, U.mA, U.cA, U.hA]; if (!b || !b.o) { ha.value.setScalar(-1); who[i] = null; continue; } I.copy(b.o.matrixWorld).invert(); iv.value.copy(I); m.value.multiplyMatrices(who[i] === b.o ? prev[i] : b.o.matrixWorld, I); ce.value.copy(b.c); ha.value.copy(b.h); prev[i].copy(b.o.matrixWorld); who[i] = b.o; }
      const a = H[n & 1], d = H[n + 1 & 1]; U.tH.value = a.texture; r.setRenderTarget(d); q.render(r); U.tH.value = d.texture; r.setRenderTarget(write); copy.render(r); n++; prevVP.copy(VP); eye0.copy(U.eye.value); dir0.copy(dir); } };
  window._steady = me; return me; }
