import { TUNE, createBoat, stepBoat, speed } from '../src/physics.js';
import { createStroke, stepStroke } from '../src/stroke.js';
const still = { vx: 0, vz: 0, shallow: 0 }, dt = 1 / 60;
function sim(sec, keys, steer, water = still, b = createBoat(0, 0, 0), s = createStroke()) {
  let strokes = 0;
  for (let i = 0; i < sec / dt; i++) { const k = typeof keys === 'function' ? keys(i * dt) : keys; const o = stepStroke(s, k, dt); strokes += o.events.filter(e => e.type === 'catch').length; stepBoat(b, { thrust: o.shape * (o.shape > 0 ? TUNE.thrust : TUNE.backThrust), steer, stroking: s.phase !== 'idle' }, water, dt); }
  return { b, s, strokes };
}
const out = [];
const cruise = sim(40, { fwd: true }, 0); out.push(['cruise speed m/s (want 3.5-4.5, faster than life for the squeezed map)', speed(cruise.b).toFixed(2)]);
out.push(['strokes per minute holding W (want 45-60)', (cruise.strokes * 60 / 40).toFixed(0)]);
const coast = sim(40, { fwd: true }, 0); const v0 = speed(coast.b); let x0 = coast.b.z; sim(12, {}, 0, still, coast.b); out.push(['glide distance after stopping, 12 s (want 6-14 m)', Math.abs(coast.b.z - x0).toFixed(1)]);
const turn = sim(40, { fwd: true }, 1); out.push(['turn rate at cruise, steer full (deg/s)', (turn.b.r * 57.3).toFixed(1)]); out.push(['turn radius m (want 6-12)', (speed(turn.b) / Math.abs(turn.b.r)).toFixed(1)]);
const spin = sim(10, {}, 1); out.push(['turn in place, no strokes (deg/s, want 5-12)', (spin.b.r * 57.3).toFixed(1)]);
const drift = sim(30, {}, 0, { vx: 0, vz: -0.5, shallow: 0 }); out.push(['drift speed in 0.5 m/s current', speed(drift.b).toFixed(2)]);
const upstream = sim(40, { fwd: true }, 0, { vx: 0, vz: 0.5, shallow: 0 }); out.push(['ground speed rowing against 0.5 m/s', (-upstream.b.vz).toFixed(2)]);
const sh = sim(40, { fwd: true }, 0, { vx: 0, vz: 0, shallow: 1 }); out.push(['cruise in low-tide shallows', speed(sh.b).toFixed(2)]);
const side = sim(20, {}, 0, { vx: 0.5, vz: 0, shallow: 0 }); out.push(['sideways current 0.5: boat drifts (keel resists only through-water motion)', speed(side.b).toFixed(2)]);
// timing bonus: tap at the right moment
const tapper = t => { const cyc = 0.6 + 0.55; const ph = t % cyc; return { fwd: ph > 1.0 && ph < 1.12 }; };
const tap = sim(40, tapper, 0); out.push(['cruise with well-timed taps (should beat holding)', speed(tap.b).toFixed(2)]);
const back = sim(6, { back: true }, 0, still, sim(40, { fwd: true }, 0).b); out.push(['speed after 6 s of back-water from cruise', speed(back.b).toFixed(2)]);
for (const [k, v] of out) console.log(v.toString().padStart(7), ' ', k);
