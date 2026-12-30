// Mission 3 (Dec 23, Shawon: "when the deer trap appears, the guards should come down and remove the trap"):
// a rope net staked along the bank with a chital caught in it. Both guards step out of the boat, one calms the deer and cuts it loose,
// the other pulls the stakes; the player hauls the head rope from the boat. Then they roll the net up and carry it aboard.
export function makePatrol(C) {
  const { THREE, scene, figure, castWant, gY, clipOf, sfx, bankN, spot, makeDeer } = C, V3 = THREE.Vector3; // spot: where the net's middle stands (world x, z)
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const h = n => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); }, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const [sx, sz] = spot, [nx, nz] = bankN(sx, sz), tx = -nz, tz = nx; // n points inland, t runs along the bank
  const at = (u, d) => [sx + tx * u + nx * d, sz + tz * u + nz * d];
  const W = 6.4, H = 1.35, NST = 5, DU = -0.5; // net length, height, stakes, where the deer hangs
  const lam = o => new THREE.MeshLambertMaterial(o), wood = lam({ color: '#6e5638' }), ropeM = lam({ color: '#b8ab86' });
  // ---- stakes: rough poles driven into the mud, each leaning its own way
  const stakes = []; for (let i = 0; i < NST; i++) { const u = -W / 2 + W * i / (NST - 1), [x, z] = at(u, (h(i) - 0.5) * 0.25), g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.045, 1.9, 6), wood); m.position.y = 0.6; m.castShadow = true; g.add(m);
    const y = gY(x, z); g.position.set(x, y, z); g.rotation.set((h(i + 3) - 0.5) * 0.2, h(i) * 6, (h(i + 7) - 0.5) * 0.2); G.add(g); stakes.push({ g, u, y, x, z, down: 0, rx: g.rotation.x, rz: g.rotation.z }); }
  // ---- the net: a diamond mesh of thin rope, hung from a head rope, its foot lying loose on the ground
  const pull = { v: 0 }; // 0 = standing, 1 = lying flat
  const topAt = u => { const f = (u + W / 2) / W * (NST - 1), i = Math.min(NST - 2, Math.max(0, Math.floor(f))), k = f - i, a = 1 - stakes[i].down, b = 1 - stakes[i + 1].down; return H * (a + (b - a) * k) - Math.sin(k * Math.PI) * 0.13 * (0.4 + 0.6 * Math.min(a, b)); };
  const node = (u, v, o) => { // v: 0 at the foot, 1 at the head rope
    const top = Math.max(0.03, topAt(u)), g = Math.exp(-((u - DU) ** 2) / 0.5) * deerK, foot = (1 - v) * (1 - v) * 0.4 + (H - top) * 0.55 * (h(Math.round(u * 3)) - 0.35) * v;
    const d = foot + g * Math.sin(v * Math.PI * 0.9) * 0.42 + Math.sin(u * 4.1 + v * 3) * 0.035, x = sx + tx * u + nx * d, z = sz + tz * u + nz * d; return o.set(x, gY(x, z) + 0.02 + top * v * v * (0.35 + 0.65 * v) + top * v * 0.0 + Math.sin(u * 9 + v * 7) * 0.012 + g * shake * Math.sin(u * 13 + shT * 23) * 0.05, z); };
  let deerK = 1, shake = 0, shT = 0;
  const strands = [], NV = 10, step = 0.16; for (let u0 = -W / 2 - H; u0 < W / 2 + 0.01; u0 += step) for (const dir of [1, -1]) { const pts = []; for (let j = 0; j <= NV; j++) { const v = j / NV, u = dir > 0 ? u0 + v * H : u0 + H - v * H; if (u >= -W / 2 - 0.01 && u <= W / 2 + 0.01) pts.push([u, v]); } if (pts.length > 1) strands.push([pts, 0.0042]); }
  { const p = []; for (let i = 0; i <= 48; i++) p.push([-W / 2 + W * i / 48, 1]); strands.push([p, 0.011]); const q = []; for (let i = 0; i <= 48; i++) q.push([-W / 2 + W * i / 48, 0]); strands.push([q, 0.009]); }
  let nv = 0, ni = 0; for (const [p] of strands) { nv += p.length * 3; ni += (p.length - 1) * 18; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint16Array(ni), netG = new THREE.BufferGeometry(), RO = [[0, 1, 0], [0.87 * nx, -0.5, 0.87 * nz], [-0.87 * nx, -0.5, -0.87 * nz]];
  { let k = 0, v0 = 0; for (const [p] of strands) { for (let j = 0; j < p.length - 1; j++) for (let e = 0; e < 3; e++) { const a = v0 + j * 3 + e, b = v0 + j * 3 + (e + 1) % 3; idx.set([a, a + 3, b, b, a + 3, b + 3], k); k += 6; } v0 += p.length * 3; } }
  netG.setAttribute('position', new THREE.BufferAttribute(pos, 3)); netG.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); netG.setIndex(new THREE.BufferAttribute(idx, 1));
  const O = new V3(sx, 0, sz), q = new V3(); const lay = () => { let k = 0; for (const [p, r] of strands) for (const [u, v] of p) { node(u, v, q); q.sub(O); for (const o of RO) { pos[k] = q.x + o[0] * r; nor[k++] = o[0]; pos[k] = q.y + o[1] * r; nor[k++] = o[1]; pos[k] = q.z + o[2] * r; nor[k++] = o[2]; } } netG.attributes.position.needsUpdate = true; netG.attributes.normal.needsUpdate = true; };
  const net = new THREE.Mesh(netG, lam({ color: '#c3b895', side: THREE.DoubleSide })); net.position.copy(O); net.castShadow = true; net.frustumCulled = false; G.add(net);
  // ---- the net rolled up and tied, to carry
  const makeRoll = () => { const g = new THREE.Group(); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 0.075 : 0, m = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 1.0, 3, 8), i % 2 ? ropeM : lam({ color: '#a89c78' })); m.rotation.z = Math.PI / 2; m.position.set((h(i) - 0.5) * 0.14, Math.sin(a) * r, Math.cos(a) * r); g.add(m); }
    for (let i = 0; i < 14; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.155 + h(i) * 0.012, 0.007, 4, 14), ropeM); t.rotation.set((h(i + 2) - 0.5) * 0.7, Math.PI / 2 + (h(i + 5) - 0.5) * 0.8, 0); t.position.x = -0.55 + i * 0.085; g.add(t); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
  // ---- the deer
  const D = { g: null, st: 'caught', t: 0, x: 0, z: 0, spd: 0 };
  const deerAt = () => { const [x, z] = at(DU, 0.34); D.x = x; D.z = z; D.yaw = Math.atan2(tx * 0.9 + nx * 0.3, tz * 0.9 + nz * 0.3); };
  // ---- the guards
  const men = [0, 1].map(k => { const f = figure('#4d5a32', '#8f8a5a', '#2f3d1e', k ? 0.98 : 1.02); f.visible = false; G.add(f); castWant.push([f, 'guard']); f.userData.life = { role: 'guard' }; const b = makeRoll(); b.visible = false; b.position.set(0, 1.08, 0.36); f.add(b); b.userData.keep = true; return { f, b, k, st: 'boat', t: 0, x: 0, z: 0, path: [], y: 0 }; });
  const setAt = (m, x, z) => { m.x = x; m.z = z; m.f.position.set(x, gY(x, z), z); };
  const turn = (m, yaw, dt, k = 6) => { let da = yaw - m.f.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); m.f.rotation.y += da * Math.min(1, dt * k); };
  const walk = (m, spd, dt) => { const p = m.path[0]; if (!p) return true; const dx = p[0] - m.x, dz = p[1] - m.z, d = Math.hypot(dx, dz); if (d < 0.12) { m.path.shift(); return !m.path.length; } const s = Math.min(d, spd * dt); setAt(m, m.x + dx / d * s, m.z + dz / d * s); turn(m, Math.atan2(dx, dz), dt); return false; };
  const to = (m, st) => { m.st = st; m.t = 0; };
  const S = { p: 0, st: 'wait', roll: false, freed: false, out: 0 };
  const api = { group: G, state: S, men, D, makeRoll, at,
    centre: () => { const [x, z] = at(DU, 0.2); return new V3(x, gY(x, z) + 0.8, z); },
    reset() { S.p = 0; S.st = 'wait'; S.roll = S.freed = false; stakes.forEach(s => { s.down = 0; s.g.rotation.set(s.rx, s.g.rotation.y, s.rz); s.g.position.y = s.y; s.g.visible = true; }); deerK = 1; net.visible = true; deerAt(); D.st = 'caught'; D.t = 0; men.forEach(m => { m.f.visible = false; m.b.visible = false; to(m, 'boat'); }); if (!D.g) { D.R = makeDeer(); D.g = D.R.g; G.add(D.g); } D.g.visible = true; lay(); },
    show(v) { if (v && !G.visible) api.reset(); G.visible = v; },
    // both guards jump from the boat (its bow or side, world x, z, y) to the bank and walk to the net
    land(bx, bz, by, twins) { S.st = 'work'; const ST = window._steps; if (ST && twins) { men.forEach((m, k) => { m.to = nearBank(bx, bz, k); m.f.visible = false; to(m, 'boat'); }); ST.live('land', men.map((m, k) => [m.f, twins[k]]), () => men.forEach((m, k) => { if (m.f.parent !== G) G.attach(m.f); setAt(m, m.to[0], m.to[1]); m.clip = ''; m.path = m.k ? [at(-W / 2 + 0.2, -0.6)] : [at(DU + 0.62, -0.42)]; to(m, 'go'); m.t = -0.2; }), { wade: 1, to: men.map(m => [new V3(m.to[0], gY(...m.to), m.to[1]), Math.atan2(m.to[0] - bx, m.to[1] - bz)]) }); return; } men.forEach((m, k) => { const [ex, ez] = nearBank(bx, bz, k); m.from = [bx + tx * (k - 0.5) * 0.5, by, bz + tz * (k - 0.5) * 0.5]; m.to = [ex, ez]; m.f.visible = true; m.f.position.set(...m.from); m.f.rotation.y = Math.atan2(ex - bx, ez - bz); to(m, 'hop'); m.t = -0.2 - k * 1.1; }); },
    get done() { return S.st === 'done'; },
    // boat(): where they climb back in; k: how hard the player pulls (0..1)
    step(dt, o) { if (!G.visible) return; shT += dt; const calm = men[0].st === 'calm'; let dirty = false;
      if (S.st === 'work' && men.some(m => m.st === 'calm' || m.st === 'pullup')) S.p = Math.min(1, S.p + dt * (0.045 + 0.1 * (o.pull || 0)));
      stakes.forEach((s, i) => { const on = S.p > 0.16 + [0, 3, 1, 4, 2][i] * 0.15; if (on && s.down < 1) { if (!s.down) sfx.creak && sfx.creak(0.7); s.down = Math.min(1, s.down + dt * 1.6); s.g.rotation.z = s.rz + s.down * s.down * 1.45; s.g.position.y = s.y + 0.06 * s.down; dirty = true; } });
      // the deer: kicks in the net, quiets under the guard's hand, then bolts
      if (D.st === 'caught') { D.t += dt; const wild = calm ? 0.25 : 1, burst = Math.max(0, Math.sin(D.t * 1.7) + Math.sin(D.t * 0.63) * 0.7) * wild; shake += (burst - shake) * Math.min(1, dt * 8); dirty = true; D.R.pose('caught', dt, shake); D.g.position.set(D.x + Math.sin(D.t * 21) * 0.018 * shake, gY(D.x, D.z) + 0.02 + Math.abs(Math.sin(D.t * 11)) * 0.05 * shake, D.z); D.g.rotation.set(0, D.yaw + Math.sin(D.t * 9) * 0.08 * shake, 0.12 + Math.sin(D.t * 13) * 0.07 * shake);
        if (!calm && shake > 0.75 && !(D.cry > 0)) { D.cry = 2.2; sfx.rustle && sfx.rustle(0, 0.5); } D.cry = (D.cry || 0) - dt;
        if (S.p > 0.62) { D.st = 'up'; D.t = 0; S.freed = true; sfx.deer && sfx.deer(0.7); } }
      else if (D.st === 'up') { D.t += dt; deerK = Math.max(0, deerK - dt * 1.4); shake = 0; dirty = deerK > 0; D.R.pose('look', dt, 0); D.g.rotation.z *= Math.max(0, 1 - dt * 4); if (D.t > 0.9) { D.st = 'run'; D.t = 0; } }
      else if (D.st === 'run') { D.t += dt; D.spd += (8.2 - D.spd) * Math.min(1, dt * 1.8); let dy = Math.atan2(nx + tx * 0.35, nz + tz * 0.35) - D.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); D.yaw += dy * Math.min(1, dt * 5); D.x += Math.sin(D.yaw) * D.spd * dt; D.z += Math.cos(D.yaw) * D.spd * dt; D.R.pose('run', dt, 1); D.g.position.set(D.x, gY(D.x, D.z) + Math.abs(Math.sin(D.t * 7.2)) * 0.32, D.z); D.g.rotation.set(-Math.cos(D.t * 7.2) * 0.12, D.yaw, 0); if (D.t > 6) { D.st = 'gone'; D.g.visible = false; } }
      if (S.p >= 1 && !S.roll) { S.roll = true; const m = men[1]; m.path = [at(0.2, -0.55)]; to(m, 'gather'); const c = men[0]; to(c, 'stand'); }
      for (const m of men) { m.t += dt; if (m.st === 'boat' || m.st === 'step') continue;
        if (m.st === 'hop') { if (m.t < 0) { m.f.visible = false; continue; } m.f.visible = true; const k = Math.min(1, m.t / 0.75), y1 = gY(m.to[0], m.to[1]); m.f.position.set(m.from[0] + (m.to[0] - m.from[0]) * k, m.from[1] + (y1 - m.from[1]) * k + Math.sin(k * Math.PI) * 0.35, m.from[2] + (m.to[1] - m.from[2]) * k); clipOf(m, 'running', 0.2); if (k >= 1) { sfx.splash && sfx.splash(0.25); setAt(m, m.to[0], m.to[1]); m.path = m.k ? [at(-W / 2 + 0.2, -0.6)] : [at(DU + 0.62, -0.42)]; to(m, 'go'); } }
        else if (m.st === 'go') { clipOf(m, 'walking'); if (walk(m, 1.45, dt)) { to(m, m.k ? 'pullup' : 'calm'); m.i = 0; } }
        else if (m.st === 'calm') { turn(m, Math.atan2(D.x - m.x, D.z - m.z), dt); clipOf(m, 'male'); if (D.st === 'run') { clipOf(m, 'idle'); turn(m, Math.atan2(D.x - m.x, D.z - m.z), dt); } }
        else if (m.st === 'pullup') { const i = [0, 2, 4, 1, 3][Math.min(4, Math.max(0, Math.floor((S.p - 0.1) / 0.15)))]; const s = stakes[i]; if (m.i !== i) { m.i = i; m.path = [at(s.u + 0.35, -0.5)]; } if (walk(m, 1.6, dt)) { turn(m, Math.atan2(s.x - m.x, s.z - m.z), dt); clipOf(m, 'charged'); } else clipOf(m, 'walking'); }
        else if (m.st === 'gather') { if (walk(m, 1.4, dt)) { clipOf(m, 'male'); turn(m, Math.atan2(nx, nz), dt); m.g = (m.g || 0) + dt; if (m.g > 2.4) { m.g = 0; net.visible = false; stakes.forEach(s => s.g.visible = false); m.b.visible = true; m.path = [m.to]; to(m, 'back'); const c = men[0]; c.path = [c.to]; to(c, 'back'); c.t = -1.2; } } else clipOf(m, 'walking'); }
        else if (m.st === 'stand') { clipOf(m, 'idle'); }
        else if (m.st === 'back') { if (m.t < 0) continue; clipOf(m, m.b.visible ? 'carry' : 'walking'); if (walk(m, m.b.visible ? 1.1 : 1.4, dt)) { to(m, 'in'); m.p0 = m.f.position.clone(); } }
        else if (m.st === 'in' && o.twins) { if (!men.every(a => a.st === 'in') || window._steps.busy) continue; men.forEach(a => { a.b.visible = false; to(a, 'step'); }); window._steps.live('board', men.map((a, k) => [a.f, o.twins[k]]), () => { men.forEach((a, k) => { to(a, 'boat'); o.onIn && o.onIn(k); }); S.st = 'done'; }, { wade: 1 }); }
        else if (m.st === 'in') { const b = o.boat(m.k), k = Math.min(1, m.t / 0.8); m.f.position.set(m.p0.x + (b[0] - m.p0.x) * k, m.p0.y + (b[1] - m.p0.y) * k + Math.sin(k * Math.PI) * 0.3, m.p0.z + (b[2] - m.p0.z) * k); turn(m, Math.atan2(b[0] - m.p0.x, b[2] - m.p0.z), dt, 9); if (k >= 1) { m.f.visible = false; to(m, 'boat'); sfx.creak && sfx.creak(0.6); if (men.every(q2 => q2.st === 'boat')) S.st = 'done'; o.onIn && o.onIn(m.k); } } }
      if (dirty) lay(); } };
  // first dry place on the bank going inland from the boat
  function nearBank(bx, bz, k) { let x = bx + tx * (k - 0.5) * 1.2, z = bz + tz * (k - 0.5) * 1.2; for (let i = 0; i < 40 && C.bankD(x, z) < 0.35; i++) { x += nx * 0.25; z += nz * 0.25; } return [x, z]; }
  return api;
}
