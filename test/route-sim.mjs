// Offline check of auto-row on the real map (10 simulated minutes). Needs /tmp/st/map.bin: float32 bank, bed, geo (500x500 each) decoded from map/*.png.
import fs from 'fs';
import { TUNE, createBoat, stepBoat, speed } from '/mnt/project-files/game/src/physics.js';
import { createStroke, stepStroke } from '/mnt/project-files/game/src/stroke.js';
const N = 500, buf = new Float32Array(fs.readFileSync('/tmp/st/map.bin').buffer.slice(0)), bank = buf.subarray(0, N*N), bed = buf.subarray(N*N, 2*N*N), geo = buf.subarray(2*N*N);
const half = 500, cell = 2;
const sample = (arr, x, z, out) => { const gx = (x + half) / cell - 0.5, gz = (z + half) / cell - 0.5; if (gx < 0 || gz < 0 || gx > N - 1.001 || gz > N - 1.001) return out; const ix = gx | 0, iz = gz | 0, fx = gx - ix, fz = gz - iz, i = iz * N + ix; return (arr[i] * (1 - fx) + arr[i + 1] * fx) * (1 - fz) + (arr[i + N] * (1 - fx) + arr[i + N + 1] * fx) * fz; };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// world = map coords here (no tile offset)
const OX = -150, OZ = -126; const bankD = (x, z) => sample(bank, x + OX, z + OZ, 60) + (vnoise(x * 0.35, z * 0.35) - 0.5) * 0.5;
const bankN = (x, z) => { const e = 1.2, gx = bankD(x + e, z) - bankD(x - e, z), gz = bankD(x, z + e) - bankD(x, z - e), l = Math.hypot(gx, gz) || 1; return [gx / l, gz / l]; };
const height = (x, z) => { const d = bankD(x, z); return d < 0 ? Math.max(-sample(bed, x + OX, z + OZ, .6) - 0.3, -0.95 + d * 0.3) : 1; };
const geoAt = (x, z) => sample(geo, x + OX, z + OZ, 2000);
function flow(x, z, tidePhase, t, peak) { const ty = Math.cos(tidePhase), tide = 0.85 * Math.sin(tidePhase), e = 2; let gx = geoAt(x + e, z) - geoAt(x - e, z), gz = geoAt(x, z + e) - geoAt(x, z - e); const gl = Math.hypot(gx, gz); const prof = sstep(0, 6, -bankD(x, z)); const m = gl > 0.05 && gl < 20 ? peak * ty * (prof * 0.92 + 0.08) : 0; if (gl > 0) { gx /= gl; gz /= gl; } const depth = tide - height(x, z); return { vx: m * gx, vz: m * gz, shallow: sstep(0.95, 0.3, depth), depth }; }
const g0 = (x, z) => geoAt(x, z);
const SX = -175, SZ = 0, e = 3, SPSI = Math.atan2(-(g0(SX + e, SZ) - g0(SX - e, SZ)), -(g0(SX, SZ + e) - g0(SX, SZ - e)));
const B = createBoat(SX, SZ, SPSI), S = createStroke();
function pickHeading() { // auto-row: the heading with the most clearance from the banks over a 6-30 m look-ahead, preferring straight on
  let best = B.psi, bs = -1e9, bc = 0;
  for (let k = -10; k <= 10; k++) { const a = B.psi + k * 0.13; let cl = 1e9;
    for (let r = 4; r <= 30; r += 2) cl = Math.min(cl, -bankD(B.x - Math.sin(a) * r, B.z - Math.cos(a) * r) + r * 0.04);
    const sc = Math.min(cl, 6) - Math.abs(k) * 0.1 - (cl < 1.4 ? 10 : 0); if (sc > bs) { bs = sc; best = a; bc = cl; } }
  if (bc < 1.4) best = B.psi + 1.2; // dead end ahead: swing round
  return best;
}
let stuckT = 0, unstickT = 0, unsticks = 0, steerS = 0, autoT = 0, want = B.psi, hits = 0, dist = 0, shallowT = 0, px = B.x, pz = B.z; const dt = 1 / 60, path = [];
for (let i = 0; i < 60 * 600; i++) { const t = i * dt;
  let fwd = true, back = false; stuckT = speed(B) < 0.25 ? stuckT + dt : 0; if (stuckT > 2.5) { unsticks++; unstickT = 1.8; stuckT = 0; want = B.psi + Math.PI * 0.6; } if (unstickT > 0) { unstickT -= dt; fwd = false; back = true; } else if ((autoT -= dt) < 0) { autoT = 0.25; want = pickHeading(); } let er = want - B.psi; er = Math.atan2(Math.sin(er), Math.cos(er)); const left = er > 0.06, right = er < -0.06;
  const so = stepStroke(S, { fwd, back }, dt); steerS += ((left ? 1 : 0) - (right ? 1 : 0) - steerS) * Math.min(1, dt * 6);
  const tidePh = t * 0.035 - 1.2, W = flow(B.x, B.z, tidePh, t, TUNE.current); if (W.shallow > 0.5) shallowT += dt;
  stepBoat(B, { thrust: so.shape * (so.shape > 0 ? TUNE.thrust : TUNE.backThrust), steer: steerS, stroking: S.phase !== 'idle' }, W, dt);
  const d = bankD(B.x, B.z); if (d > -1.25) { const [nx, nz] = bankN(B.x, B.z), pen = d + 1.25; B.x -= nx * pen; B.z -= nz * pen; const vn = B.vx * nx + B.vz * nz; if (vn > 0) { B.vx -= 1.35 * vn * nx; B.vz -= 1.35 * vn * nz; B.r -= 0.25 * vn * Math.sign(Math.cos(B.psi) * nx - Math.sin(B.psi) * nz); if (vn > 0.15) hits++; } }
  dist += Math.hypot(B.x - px, B.z - pz); px = B.x; pz = B.z; if (i % 600 === 0) path.push([B.x.toFixed(0), B.z.toFixed(0)].join(','));
}
console.log('10 min auto-row: distance', dist.toFixed(0), 'm; hard bank hits', hits, '; time in shallows', shallowT.toFixed(0), 's; unsticks', unsticks, '; avg', (dist / 600 * 3.6).toFixed(1), 'km/h');
console.log('path (every 10 s):', path.join('  '));
