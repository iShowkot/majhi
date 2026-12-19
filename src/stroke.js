// The haal stroke: a drive (thrust pulse) then a recovery. Hold W for a steady rhythm,
// or tap W late in the recovery for a well-timed stroke (+20% power).
export function createStroke() {
  return { phase: 'idle', t: 0, dir: 1, q: 1, queued: 0, good: false, p01: 0, held: { fwd: false, back: false } };
}
export const RHYTHM = { drive: 0.6, recover: 0.55, window: 0.32, bonus: 1.2 };

// keys: { fwd, back }  -> returns { thrustScale (-1..1.2 shape), events: [] }
export function stepStroke(s, keys, dt, R = RHYTHM) {
  const ev = [];
  const fwdEdge = keys.fwd && !s.held.fwd, backEdge = keys.back && !s.held.back;
  s.held.fwd = keys.fwd; s.held.back = keys.back;
  const begin = (dir, q) => { s.phase = 'drive'; s.t = 0; s.dir = dir; s.q = q; s.good = q > 1; ev.push({ type: 'catch', dir, q }); };
  if (s.phase === 'idle') {
    if (keys.fwd) begin(1, 1); else if (keys.back) begin(-1, 1);
  } else {
    s.t += dt;
    if (s.phase === 'drive' && s.t >= R.drive) { s.phase = 'recover'; s.t -= R.drive; ev.push({ type: 'release', dir: s.dir }); }
    // any tap during a stroke queues the next one; a tap late in the recovery earns the bonus
    if (fwdEdge || backEdge) { const late = s.phase === 'recover' && s.t > R.recover * (1 - R.window); s.queued = (fwdEdge ? 1 : -1) * (late ? R.bonus : 1); }
    if (s.phase === 'recover') {
      if (s.t >= R.recover) {
        if (s.queued) { begin(Math.sign(s.queued), Math.abs(s.queued)); s.queued = 0; }
        else if (keys.fwd) begin(1, 1);
        else if (keys.back) begin(-1, 1);
        else { s.phase = 'idle'; s.t = 0; }
      }
    }
  }
  let shape = 0;
  if (s.phase === 'drive') { const u = s.t / R.drive; shape = s.dir * s.q * Math.sin(Math.PI * u); s.p01 = 0.5 * u; }
  else if (s.phase === 'recover') s.p01 = 0.5 + 0.5 * s.t / R.recover;
  else s.p01 = 0.25;
  return { shape, events: ev };
}
