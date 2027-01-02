// Mission 1's tiger (Dec 31): one size all through, paws on the ground as it is drawn, and a way in and out that can be followed by eye.
// Before this it was smaller than a real tiger, squashed while it crouched, stood level on a sloping bank with up to a third of it in the mud,
// dropped a metre in one frame when it landed, and faded away standing in the open.
import { makeWounded } from './wounded.js?v=356';
export const SIZE = 1.28; // the model is 2.2 m from nose to tail tip; a grown Bengal tiger is 2.7 to 3.1 m
const HULL = [3.1, 0.95], DEEP = 0.8 * SIZE; // half the boat's length and width; how deep the paws hang when it swims, so that head and back stay out
export function makeLeap({ THREE, bankD, bankN, ground, tAnim, opacity, sideOf, sfx, onLand }) {
  const W = makeWounded(THREE, { ground }), cl = (v, a) => Math.max(-a, Math.min(a, v)), turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const dress = R => W.dress(R, { wound: false });
  // the turn of the body that lays it along the slope, and the height that keeps both ends out of the mud
  function lay(x, z, yaw) { const h = 0.6 * SIZE, w = 0.2 * SIZE, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const a = ground(x + fx * h, z + fz * h), b = ground(x - fx * h, z - fz * h), r = ground(x + rx * w, z + rz * w), l = ground(x - rx * w, z - rz * w);
    const p = cl(Math.atan2(a - b, 2 * h), 0.62), q = cl(Math.atan2(r - l, 2 * w), 0.3); return { y: Math.max(a - Math.sin(p) * h, b + Math.sin(p) * h, (r + l) / 2 - 0.35), p, q }; }
  function put(T, dt, y, p, q, rate) { const far = T.lx == null || Math.hypot(T.ex - T.lx, T.ez - T.lz) > 2, k = far ? 1 : Math.min(1, dt * rate); T.lx = T.ex; T.lz = T.ez;
    T.y = far || T.y == null ? y : T.y + (y - T.y) * k; T.pt = far ? p : (T.pt || 0) + (p - (T.pt || 0)) * k; T.rl = far ? q : (T.rl || 0) + (q - (T.rl || 0)) * k;
    T.g.position.set(T.ex, T.y, T.ez); T.g.rotation.set(T.pt, T.yaw, T.rl, 'YXZ'); }
  // on land: low 0 = standing or walking, up to 1 = belly on the ground
  function stand(T, dt, { low = 0, run = false, t = 0 } = {}) { const s = lay(T.ex, T.ez, T.yaw); put(T, dt, s.y, s.p, s.q, 14); if (T.real && T.real.lie) T.real.lie(low, t, 0.9, run); }
  // a place near the water's edge where a tiger can stand: the gentlest ground within a few steps
  function spot(x, z, B) { const [nx, nz] = bankN(x, z), yaw = Math.atan2(-(B.x - x), -(B.z - z)); let best = [x, z], bv = 1e9;
    for (let i = 0; i < 9; i++) { const sx = x + nx * i * 0.4, sz = z + nz * i * 0.4, s = lay(sx, sz, yaw), v = Math.abs(s.p) + Math.abs(s.q) * 0.5 + i * 0.045; if (v < bv) { bv = v; best = [sx, sz]; } } return best; }
  const hull = (B, ux, uz) => { const c = -Math.sin(B.psi) * ux - Math.cos(B.psi) * uz, s2 = Math.max(0, 1 - c * c); return 1 / Math.sqrt(c * c / HULL[0] ** 2 + s2 / HULL[1] ** 2); }; // from the middle of the boat to its side, that way

  function start(T, B, x = T.ex, z = T.ez) { const [sx, sz] = spot(x, z, B); T.atk = { mode: 'come', t: 0, sx, sz }; sfx.growl && sfx.growl(sideOf(T.ex, T.ez, B)); }
  // come (out of the trees to the edge) -> crouch (a second to pull away) -> leap -> swim back -> away (runs into the forest, and only there is it gone)
  function update(T, dt, B, env) { const A = T.atk; A.t += dt; if (A.mode !== 'away' && !((T.f ?? 0) >= 1)) opacity(T, Math.min(1, (T.f ?? 0) + dt * 2.5)); // solid by the time it leaps
    if (A.mode === 'come') { const dx = A.sx - T.ex, dz = A.sz - T.ez, l = Math.hypot(dx, dz), st = Math.min(l, 6 * dt); if (l > 0.02) { T.ex += dx / l * st; T.ez += dz / l * st; }
      T.yaw += turn(T.yaw, l > 0.4 ? Math.atan2(-dx, -dz) : Math.atan2(-(B.x - T.ex), -(B.z - T.ez))) * Math.min(1, dt * 7); tAnim(T, dt, l > 0.4 ? 'cat_run' : 'cat_walk', 1.2); stand(T, dt, { run: l > 0.4, t: env.t });
      if (l < 0.1 || A.t > 2) { A.mode = 'crouch'; A.t = 0; } }
    else if (A.mode === 'crouch') { T.yaw += turn(T.yaw, Math.atan2(-(B.x - T.ex), -(B.z - T.ez))) * Math.min(1, dt * 6); tAnim(T, dt, 'cat_idle', 1.6); stand(T, dt, { low: 0.5 * Math.min(1, A.t / 0.5), t: env.t });
      if (A.t > 1.1) { const bx = B.x + B.vx * 0.9, bz = B.z + B.vz * 0.9, l = Math.hypot(bx - T.ex, bz - T.ez) || 1, ux = (bx - T.ex) / l, uz = (bz - T.ez) / l, h = hull(B, ux, uz);
        // a boat that keeps moving is cleared: the tiger sails over it and lands beyond; a still one is struck on the side, and the tiger drops back into the river
        A.hit = Math.hypot(B.vx, B.vz) < 0.9; const over = A.hit ? -Math.min(l * 0.7, h + 0.75 * SIZE) : Math.max(4.4, h + 1.6 * SIZE); A.mode = 'leap'; A.t = 0; A.fx = T.ex; A.fz = T.ez; A.fy = T.y; A.fp = T.pt || 0; A.tx = bx + ux * over; A.tz = bz + uz * over; A.yaw = Math.atan2(-ux, -uz);
        const g = ground(A.tx, A.tz); A.wet = g < env.tide - 0.25; A.ty = A.wet ? env.tide - 0.35 + (A.hit ? 0.45 : 0) : lay(A.tx, A.tz, A.yaw).y; if (T.real) { T.real.unlie && T.real.unlie(); T.real.inner.position.y = 0; const a = T.real.A.horse_Jump_Canter; if (a) { a.reset(); a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } tAnim(T, 0, 'horse_Jump_Canter', 0.7, true); } sfx.roar && sfx.roar(sideOf(T.ex, T.ez, B)); } }
    else if (A.mode === 'leap') { const u = Math.min(1, A.t / 0.95); T.ex = A.fx + (A.tx - A.fx) * u; T.ez = A.fz + (A.tz - A.fz) * u; T.y = A.fy + (A.ty - A.fy) * u + 10.4 * u * (1 - u); T.yaw += turn(T.yaw, A.yaw) * Math.min(1, dt * 12);
      const k = Math.min(1, u / 0.2), p = (A.fp + (0.42 - A.fp) * k) * (1 - u) - 0.45 * u * (A.wet ? 1 : 0.2); T.pt = p; T.rl = (T.rl || 0) * (1 - Math.min(1, dt * 8)); T.lx = T.ex; T.lz = T.ez; T.g.position.set(T.ex, T.y, T.ez); T.g.rotation.set(T.pt, T.yaw, T.rl, 'YXZ'); tAnim(T, dt, 'horse_Jump_Canter', 0.7, true);
      if (u >= 1) { const l = Math.hypot(B.x - T.ex, B.z - T.ez) || 1; onLand(T, B, env, A.hit && l - hull(B, (B.x - T.ex) / l, (B.z - T.ez) / l) < 2.4, A.wet); A.mode = 'swim'; A.t = 0; } }
    else if (A.mode === 'swim') { const d = bankD(T.ex, T.ez); let dx = A.fx - T.ex, dz = A.fz - T.ez, l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; if (d > -1.5) [dx, dz] = bankN(T.ex, T.ez);
      const bx = B.x - T.ex, bz = B.z - T.ez, bl = Math.hypot(bx, bz) || 1, near = bl - hull(B, bx / bl, bz / bl) - 1.3 * SIZE, to = (dx * bx + dz * bz) / bl; // round the boat, never through it
      if (near < 1 && to > -0.2) { const sx = -bz / bl, sz = bx / bl, s = (A.side = A.side || (dx * sx + dz * sz < 0 ? -1 : 1)), k = near < 0 ? 0.8 : 0.15; dx = sx * s - bx / bl * k; dz = sz * s - bz / bl * k; }
      const da = turn(T.yaw, Math.atan2(-dx, -dz)); T.yaw += cl(da, 3 * dt); const g = lay(T.ex, T.ez, T.yaw), sw = env.tide - DEEP, land = g.y > sw + 0.04, v = (land ? 2.4 : 2) * Math.min(1, A.t / 0.6) * (Math.abs(da) > 1 ? 0.45 : 1);
      T.ex -= Math.sin(T.yaw) * v * dt; T.ez -= Math.cos(T.yaw) * v * dt; if (near < 0) { T.ex -= bx / bl * Math.min(1.2, -near * 2) * dt; T.ez -= bz / bl * Math.min(1.2, -near * 2) * dt; }
      tAnim(T, dt, 'cat_walk', land ? 1.6 : 1.1); if (land) put(T, dt, g.y, g.p, g.q, 7); else put(T, dt, sw - 0.3 * Math.max(0, 1 - A.t / 0.7) + Math.sin(env.t * 3.2) * 0.03, 0.1, Math.sin(env.t * 2.3) * 0.04, 6); if (T.real && T.real.lie) T.real.lie(0, env.t, 1);
      if (window._water) { if (land && g.y < env.tide - 0.1) { if ((A.rg = (A.rg ?? 0.2) - dt) < 0) { A.rg = 0.34; window._water.step(T.ex + (Math.random() - 0.5) * 0.7, T.ez + (Math.random() - 0.5) * 0.7, 0.6); } } else if (!land) window._water.body(T, T.ex, T.ez, T.yaw, T.y - sw + 0.22, dt, { len: 2.2, wide: 0.26, k: 0.8, sz: 0.55, rage: A.t < 1 ? 0.5 : 0 }); }
      if (d > 0.4 || A.t > 25) { A.mode = 'away'; A.t = 0; } }
    else if (A.mode === 'away') { const [nx, nz] = bankN(T.ex, T.ez), da = turn(T.yaw, Math.atan2(-nx, -nz)), v = 2.4 + Math.min(3.4, A.t * 3); T.yaw += cl(da, 4 * dt); T.ex -= Math.sin(T.yaw) * v * dt; T.ez -= Math.cos(T.yaw) * v * dt;
      tAnim(T, dt, v > 3.4 ? 'cat_run' : 'cat_walk', v > 3.4 ? 1.2 : 1.8); stand(T, dt, { run: v > 3.4, t: env.t });
      if (bankD(T.ex, T.ez) > 9 || A.t > 3.5) opacity(T, Math.max(0, (T.f ?? 1) - dt * 2.2)); if (T.f <= 0) { T.atk = null; return true; } }
    return false; }
  return { dress, stand, start, update };
}
