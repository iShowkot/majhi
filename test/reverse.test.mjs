// Which way does the boat GO when a key is held? (Shawon, Dec 30: moving back, left sent the boat right.)   node test/reverse.test.mjs
import assert from 'assert';
import * as P from '../src/physics.js';
import { createStroke, stepStroke } from '../src/stroke.js';
const { TUNE, createBoat, stepBoat } = P, dt = 1 / 60, still = { vx: 0, vz: 0, shallow: 0 };
const helm = P.helm || (h => h); // before the fix the keys went straight to the haal
const deg = r => (r * 57.3).toFixed(0);
function drive(b, sec, k, h = { rev: false, k: 1 }, s = createStroke()) { let st = 0, flips = 0, was = h.rev;
  for (let i = 0; i < sec / dt; i++) { const o = stepStroke(s, k, dt), F = s.phase !== 'idle' ? 0.15 * o.shape + 0.85 * 0.332 * s.dir * s.q : 0;
    st += ((k.left ? 1 : 0) - (k.right ? 1 : 0) - st) * Math.min(1, dt * 6); helm(h, b.uf, k.fwd, k.back, dt); if (h.rev !== was) { flips++; was = h.rev; }
    stepBoat(b, { thrust: F * (F > 0 ? TUNE.thrust : TUNE.backThrust), steer: st * h.k, stroking: s.phase !== 'idle' }, still, dt); }
  return { b, h, flips }; }
// heading 0: forward is -z, screen left is -x
for (const [n, key, side] of [['left', 'left', -1], ['right', 'right', 1]]) {
  for (const [w, k] of [['forward', { fwd: true }], ['back', { back: true }]]) { const { b } = drive(createBoat(0, 0, 0), 4, { ...k, [key]: true });
    console.log(w.padEnd(8), n.padEnd(6), 'boat went', b.x.toFixed(2), 'm across,', b.z.toFixed(2), 'm along, turned', deg(b.psi)); assert(b.x * side > 0.1, `${w} + ${n} went the wrong way`); }
  // from cruise into back-water with the key held all the way: one change of helm, no flicker
  const c = drive(createBoat(0, 0, 0), 15, { fwd: true }); c.b.x = 0; const r = drive(c.b, 12, { back: true }, c.h); r.b.x = 0; r.b.psi = 0; r.b.vx = 0; assert(r.b.uf < -0.5);
  const t = drive(r.b, 3, { back: true, [key]: true }, r.h); console.log('backing already,', n, t.b.x.toFixed(2)); assert(t.b.x * side > 0.1); assert(r.flips <= 1 && t.flips === 0);
  // key kept while gliding back, then rowing forward again: the bow follows the key once more
  const f = drive(t.b, 6, { fwd: true, [key]: true }, t.h); assert(f.b.r * -side > 0, 'rowing on again'); assert(!f.h.rev);
  const z = drive(createBoat(0, 0, 0), 5, { [key]: true }); assert(z.b.psi * -side > 0, 'turning on the spot'); }
console.log('ok');
