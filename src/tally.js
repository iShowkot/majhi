// What the player has really done, counted quietly for the certificate at the end (party31.js, cert31.js). Kept on this device only.
// Counting began on Dec 24 (v243): whoever played before that starts from nothing, and the certificate says who did the counting.
const KEY = 'majhi-tally', T = { bumps: 0, strokes: 0, m: 0, t: 0, fails: 0 }; let late = 0;
try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k in T) if (o[k] > 0) T[k] = +o[k]; } catch (e) {}
export const saveTally = () => { try { localStorage.setItem(KEY, JSON.stringify(T)); } catch (e) {} };
export const tally = {
  get: () => ({ ...T }),
  add: (k, n = 1) => { T[k] += n; },
  row(dt, spd) { T.t += dt; T.m += Math.min(spd, 9) * dt; if ((late += dt) > 6) { late = 0; saveTally(); } }
};
addEventListener('pagehide', saveTally);
