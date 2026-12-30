// Where the rain lands, found by the graphics chip itself (WebGPU only). After each picture the chip throws darts at the distances it has just measured (Z of look.js): a dart that lies on
// something level enough and in the open becomes the place of one splash until that splash is over. So drops burst on the river, the deck, the roof of the boat, leaves and shoulders alike,
// whatever a mission puts there. rain.js draws them; nothing is read back.
import * as W from 'three/webgpu';
const T = W.TSL, { Fn, If, vec2, vec3, vec4, float, int, ivec2, uint, uniform, storage, textureLoad, instanceIndex, fract, sin, dot, length, normalize, cross, select, max, min, abs, mix, step } = T;
let H = null;
export function rainHits(N, U) {
  const buf = () => new W.StorageInstancedBufferAttribute(N, 4), hit = buf(), kind = buf(); hit.array.fill(-9); for (let i = 1; i < N * 4; i += 4) kind.array[i] = 0.2;
  H = { hit, kind, N, U, n: N, on: false, seen: 0, run: null, ready: () => H.seen > 1 && !!window._look && !!window._look.on }; return H;
}
// Z: distance of every point (red), at a part of the picture's size; ray, rot, eye: the holders that turn it back into places. A frame without rain costs nothing
export function stepHits(r, { Z, ray, rot, eye }) {
  if (!H || !H.on) { if (H) H.seen = 0; return; }
  if (!H.run) { const U = H.U, own = o => uniform(o.value), time = H.time = uniform(0), waterY = H.waterY = uniform(0), roll = H.roll = uniform(0), size = H.size = uniform(new W.Vector2()), R = own(ray), M = own(rot), E = own(eye), BI = own(U.boatI), roof = own(U.roof);
    const hitB = storage(H.hit, 'vec4', H.N), kindB = storage(H.kind, 'vec4', H.N), rnd = (a, b) => fract(sin(dot(vec2(float(instanceIndex).mul(.731).add(a), roll.add(b)), vec2(12.9898, 78.233))).mul(43758.5453));
    const at = p => { const q = p.clamp(vec2(0), size.sub(1)).toVar(), z = textureLoad(Z.texture, ivec2(q)).r, u = vec2(q.x.add(.5), size.y.sub(q.y).sub(.5)).div(size); return vec3(u.mul(2).sub(1).mul(R), -1).mul(z); }; // rows run from the top
    H.run = Fn(() => { const h = hitB.element(instanceIndex), k = kindB.element(instanceIndex), age = time.sub(h.w).toVar();
      If(age.greaterThan(k.y).or(age.lessThan(0)), () => { const q = vec2(rnd(1.7, 3.1), rnd(5.3, 7.9)).mul(size).floor().toVar(), p = at(q).toVar(), z = p.z.negate().toVar();
        // the same number of drops falls on every square metre: near things fill much of the picture, so most darts there are let go
        If(z.greaterThan(.5).and(z.lessThan(32)), () => {
          const a = at(q.add(vec2(1, 0))).sub(p).toVar(), b = p.sub(at(q.sub(vec2(1, 0)))).toVar(), c = at(q.sub(vec2(0, 1))).sub(p).toVar(), d = p.sub(at(q.add(vec2(0, 1)))).toVar();
          const n = normalize(M.mul(cross(select(abs(a.z).lessThan(abs(b.z)), a, b), select(abs(c.z).lessThan(abs(d.z)), c, d)))).toVar(), w = M.mul(p).add(E).toVar(), l = BI.mul(vec4(w, 1)).xyz.toVar();
          const wet = w.y.lessThan(waterY.add(.07).add(z.mul(.006))), inB = abs(l.x).lessThan(1).and(abs(l.z).lessThan(4)).and(l.y.greaterThan(-.45)).and(l.y.lessThan(2.6));
          const dry = abs(l.x).lessThan(roof.x).and(l.z.greaterThan(roof.y)).and(l.z.lessThan(roof.z)).and(l.y.lessThan(roof.w.sub(.18))).and(l.y.greaterThan(-.6));
          If(rnd(11.3, 2.9).lessThan(z.mul(z).div(select(wet, float(110), float(40))).clamp(.012, 1)).and(wet.or(n.y.greaterThan(.3))).and(dry.not()).and(w.y.greaterThan(waterY.sub(.6))), () => { const life = mix(float(.17), float(.3), rnd(4.1, 8.3)); h.assign(vec4(w, time.add(rnd(9.1, 6.7).mul(.03)))); k.assign(vec4(select(wet.and(inB.not()), float(0), select(inB, float(2), float(1))), life, rnd(2.2, 1.9), z)); }); }); }); })().compute(H.N); }
  const s = H.seen++; if (!s) return; H.time.value = H.U.time.value; H.waterY.value = H.U.waterY.value; H.roll.value = (H.roll.value + 0.6180339) % 97; H.size.value.set(Z.width, Z.height); r.compute(H.run); }
