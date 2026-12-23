// node tools/test-calls17.mjs : the calling rule of Mission 17
import { makeCalls } from '../src/calls17.js'; import assert from 'assert';
const run = (C, s, dt = 0.05) => { const ev = []; for (let t = 0; t < s; t += dt) { const e = C.step(dt); if (e) ev.push([e, +t.toFixed(1)]); } return ev; };
for (let k = 0; k < 200; k++) { // the Nishi never calls a third time, whatever it is asked to do
  const C = makeCalls(); C.start({ who: 'nishi', n: 1 + k % 5 }); const ev = run(C, 60); assert(ev.filter(e => e[0] === 'call').length <= 2); assert.equal(ev.at(-1)[0], 'quiet'); assert.equal(C.cur, null); }
{ const C = makeCalls(); assert.equal(C.answer(), 'idle'); C.start({ who: 'man' }); assert.equal(C.answer(), 'idle'); C.start({ who: 'man' }); while (C.cur.i < 2) C.step(0.05); assert.equal(C.answer(), 'wrong'); }
{ const C = makeCalls(); C.start({ who: 'nishi', n: 2 }); while (C.cur.i < 2) C.step(0.05); assert.equal(C.answer(), 'wrong'); assert.equal(C.answer(), 'idle'); }
{ const C = makeCalls(); C.start({ who: 'man' }); while (C.cur.i < 3) C.step(0.05); assert.equal(C.answer(), 'heard'); }
{ const C = makeCalls(); C.start({ who: 'man' }); const ev = run(C, 120); assert.equal(ev.filter(e => e[0] === 'call').length, 9); assert.equal(C.cur, null); } // gives up after three rounds
{ const C = makeCalls(); C.start({ who: 'man', patient: 1 }); run(C, 200); assert(C.cur); }
{ const C = makeCalls(), g = new Set(); C.start({ who: 'man', patient: 1 }); const ev = run(C, 200).filter(e => e[0] === 'call'); for (let i = 1; i < ev.length; i++) if (i % 3) g.add(Math.round((ev[i][1] - ev[i - 1][1]) * 10)); assert(g.size > 3); }
console.log('calls17 ok');
