// The game's own drawing rules (noise, haze, sky, ground, water, trees), rewritten in the language WebGPU needs.
import * as THREE from 'three/webgpu';
import * as T from 'three/tsl';
const { Fn, vec2, vec3, vec4, float, uniform, texture, mix, smoothstep, dot, floor, fract, sin, cos, exp, pow, max, min, abs, normalize, length, select, If, positionWorld, cameraPosition, reflect, positionGeometry, step, atan, mod } = T;

export const U = { time: uniform(0), eye: uniform(new THREE.Vector3()), near: uniform(32), boat: uniform(new THREE.Vector3()), hull: uniform(new THREE.Vector2(0, 1)), speed: uniform(0) };
export const hash = Fn(([p]) => fract(sin(dot(p, vec2(127.1, 311.7))).mul(43758.5453)));
export const noise = Fn(([p]) => { const i = floor(p).toVar(), f = fract(p).toVar(); f.assign(f.mul(f).mul(f.mul(-2).add(3))); return mix(mix(hash(i), hash(i.add(vec2(1, 0))), f.x), mix(hash(i.add(vec2(0, 1))), hash(i.add(vec2(1, 1))), f.x), f.y); });
export const fbm = Fn(([p]) => noise(p).mul(.5).add(noise(p.mul(2.03)).mul(.25)).add(noise(p.mul(4.1209)).mul(.125)).add(noise(p.mul(8.3654)).mul(.0625)).add(noise(p.mul(16.982)).mul(.03125)));

export function makeLook(H) {
  const t = H.late, C = h => new THREE.Color(h), S = new THREE.Vector3(...H.sunDir).normalize(), sc = C(t.sunC), fg = C(t.fog);
  const L = { sun: vec3(S.x, S.y, S.z), sunC: vec3(sc.r, sc.g, sc.b), haze: vec3(sc.r * .78, sc.g * .73, sc.b * .78), cool: vec3(fg.r, fg.g, fg.b), top: vec3(...C(t.top).toArray()), hor: vec3(...C(t.hor).toArray()), hemiS: vec3(...C(t.hemiS).toArray()), S, t };
  const hazeK = L.hazeK = uniform(1);
  L.hazeCol = Fn(([d]) => { const s = max(dot(d, L.sun), 0); return mix(L.cool, L.haze, s.mul(s).mul(s).mul(.6).add(pow(s, 24).mul(.4))).mul(pow(s, 60).mul(.35).add(1)); });
  L.hazeAmt = Fn(([rel, ey]) => { const l = length(rel), s = max(dot(rel.div(max(l, .01)), L.sun), 0), y = max(ey.add(rel.y.mul(.5)), 0); return float(1).sub(exp(max(l.sub(6), 0).mul(-.0032).mul(hazeK).mul(exp(y.mul(-.07))).mul(pow(s, 4).mul(1.1).add(1)))); });
  L.fogF = Fn(([wp]) => { const rel = wp.sub(cameraPosition), f = smoothstep(t.fn, 380, length(rel)); return float(1).sub(float(1).sub(f).mul(float(1).sub(L.hazeAmt(rel, cameraPosition.y)))); });
  L.sky = Fn(([d]) => { const y = d.y, s = max(dot(d, L.sun), 0).toVar(), s2 = s.mul(s), up = max(y, 0);
    const c = mix(L.hor, L.top, pow(smoothstep(0, .55, y), .55)).toVar(); c.assign(mix(c, L.haze, pow(s, 6).mul(.7)));
    const q = d.xz.div(up.add(.14)).mul(.85).add(vec2(U.time.mul(.004), 0)).toVar(), big = fbm(q.mul(.55).add(3)).toVar(), dn = fbm(q.mul(1.6).add(vec2(0, big.mul(1.5)))).mul(.62).add(big.mul(.5)).toVar();
    const to = normalize(L.sun.xz).mul(.16).div(up.add(.14)).mul(.6), qt = q.add(to);
    const lit = dn.sub(noise(qt.mul(1.6).add(vec2(0, big.mul(1.5)))).mul(.31).add(noise(qt.mul(3.25)).mul(.16)).add(.155).add(big.mul(.5))).mul(5).add(.42).clamp(0, 1);
    const cov = smoothstep(.5, .66, dn).mul(smoothstep(0, .1, y)), belly = mix(L.top.mul(.62).add(L.hor.mul(.16)), L.haze.mul(.36).add(L.top.mul(.1)), s2.mul(s2).mul(.7)), edge = mix(L.hor.mul(1.25), L.haze.mul(1.9), s2.mul(s2));
    c.assign(mix(c, mix(belly, edge, lit.mul(lit)), cov.mul(.9))); c.assign(mix(L.hazeCol(d), c, smoothstep(-.02, .16, y)));
    return c.add(L.sunC.mul(pow(s, 3200).mul(30).add(pow(s, 420).mul(.9)).add(pow(s, 40).mul(.1))).mul(float(1).sub(cov.mul(.45)))); });
  return L;
}
// wood below the tide line: dark, then coated in grey mud
export const stain = Fn(([col, wp]) => { const n1 = noise(wp.xz.mul(3.1).add(wp.y.mul(2.3))), n2 = noise(wp.xz.mul(11).add(wp.y.mul(9))), wy = wp.y.add(n1.sub(.5).mul(.25)).add(n2.sub(.5).mul(.1)), wet = float(1).sub(smoothstep(.55, .9, wy)), mudc = float(1).sub(smoothstep(-.55, .05, wy.add(n2.sub(.5).mul(.25)))), alg = wet.mul(float(1).sub(mudc)).mul(smoothstep(.45, .75, n1));
  const c = mix(col, col.mul(vec3(.7, .71, .66)), wet.mul(.8)).toVar(); c.assign(mix(c, c.mul(vec3(.72, .86, .6)).add(vec3(0, .015, 0)), alg.mul(.7))); return vec4(mix(c, mix(vec3(.33, .31, .27), vec3(.45, .42, .37), n2), mudc.mul(.92)), mudc.mul(.8).add(wet.mul(.3)).clamp(0, 1)); });
export const groundCol = (base, tMud, tLit, waterY) => Fn(() => { const w = positionWorld, dn = noise(w.xz.mul(1.7)).mul(.55).add(noise(w.xz.mul(6.3)).mul(.3)).add(noise(w.xz.mul(19)).mul(.15)).toVar(), D = length(w.sub(cameraPosition));
  const md = texture(tMud, w.xz.div(3.2)).rgb.div(vec3(.302, .267, .217)), lt = texture(tLit, w.xz.div(2.6)).rgb.div(vec3(.395, .329, .201)), hm = smoothstep(1.15, 1.55, w.y.add(dn.sub(.5).mul(.3))), far = float(1).sub(smoothstep(70, 240, D));
  const c = base.mul(dn.mul(.24).add(.88)).mul(mix(vec3(1), mix(md, lt, hm).clamp(0, 2.2), far.mul(.8))).toVar(), up = w.y.sub(waterY).add(dn.sub(.5).mul(.16)), wetK = float(1).sub(smoothstep(.02, .5, up)), lapK = float(1).sub(smoothstep(-.6, .02, up));
  c.mulAssign(mix(float(1), float(.62), wetK)); c.assign(mix(c, vec3(.2, .185, .13), lapK.mul(.75))); const r = mix(float(.34), float(.95), smoothstep(.3, 1.3, w.y.add(dn.sub(.5).mul(.35)))).toVar(); r.assign(mix(r, float(.36), wetK.mul(.8))); return vec4(c, min(float(1), r.add(D.div(70).clamp(0, .35)))); })();
export const ign = p => fract(fract(dot(floor(p), vec2(.06711056, .00583715))).mul(52.9829189));
export { THREE, T };
