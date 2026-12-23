// The rule of Mission 17, on its own so it can be tested without the game (tools/test-calls17.mjs):
// the living call three times, the Nishi never more than twice. Whoever answers before the third call has answered the Nishi.
export function makeCalls(rnd = Math.random) {
  let c = null; const gap = () => 3.4 + rnd() * 2.8; // the time between two calls is never the same
  return {
    get cur() { return c; }, clear() { c = null; },
    // who: 'nishi' (n = 1 or 2) or 'man' (always 3). patient: a man who goes on calling until he is answered; otherwise he gives up after three rounds
    start(o) { const man = o.who === 'man'; c = { ...o, n: man ? 3 : Math.min(2, o.n || 2), i: 0, t: o.first ?? 0.4, weak: 0, over: false }; return c; },
    // one step of time. Returns null, 'call' (another call was just made), 'quiet' (it never called a third time: she was right to wait) or 'faint' (a living voice nobody answered)
    step(dt) { if (!c || (c.t -= dt) > 0) return null;
      if (c.i < c.n) { c.i++; c.t = c.i < c.n ? gap() : c.who === 'man' ? 11 : 7.2; return 'call'; }
      if (c.who !== 'man') { c = null; return 'quiet'; }
      c.weak++; if (!c.patient && c.weak > 2) { c = null; return 'faint'; } c.i = 0; c.t = 5; return 'faint'; },
    // the majhi shouts back: 'idle' (nobody has called), 'wrong' (before the third call) or 'heard'
    answer() { if (!c || c.i === 0) return 'idle'; const r = c.i >= 3 ? 'heard' : 'wrong'; c = null; return r; }
  };
}
