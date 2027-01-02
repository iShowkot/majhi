// Mission 2 (Dec 23, Shawon: "in this mission things were just random, no person activities was visible"):
// the bawali and his two woodcutters really work the bank while the majhi waits. They walk up the landing, cut golpata
// at the clumps, bend for the leaves, carry the bundles down and lay them on the planks, look up when the tiger comes, and walk back to the boat.
export function makeWoodWork(C) {
  const { THREE, scene, figure, castWant, j, len, gY, clipOf, sfx, bankD, tiger } = C, V3 = THREE.Vector3;
  j.g.updateMatrixWorld(true); const at = (x, z) => { const v = j.g.localToWorld(new V3(x, 0, z)); return [v.x, v.z]; };
  const G = new THREE.Group(); G.visible = false; scene.add(G); const h = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  // a bundle of cut golpata: long folded leaves tied with two strips of bark
  const leafG = new THREE.ConeGeometry(0.05, 1.9, 4, 3).rotateZ(Math.PI / 2), tieG = new THREE.TorusGeometry(0.15, 0.016, 5, 12).rotateY(Math.PI / 2), leafM = ['#6f8a3c', '#5b7a34', '#8a9a4c', '#7b7f3a'].map(c => new THREE.MeshLambertMaterial({ color: c })), tieM = new THREE.MeshLambertMaterial({ color: '#8a6a42' });
  const makeBundle = (seed = 0) => { const g = new THREE.Group(); for (let k = 0; k < 16; k++) { const a = k * 2.4, r = 0.035 * Math.sqrt(k), m = new THREE.Mesh(leafG, leafM[k % 4]); m.position.set((h(seed + k) - 0.5) * 0.3, Math.sin(a) * r, Math.cos(a) * r); m.rotation.set(a, (h(seed + k * 3) - 0.5) * 0.1, (k % 2 ? Math.PI : 0) + (h(seed + k * 7) - 0.5) * 0.09); m.scale.set(0.9 + h(k + seed) * 0.25, 1, 0.55); g.add(m); }
    for (const x of [-0.42, 0.42]) { const t = new THREE.Mesh(tieG, tieM); t.position.x = x; g.add(t); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
  let built = false; const men = [], clumps = [], pile = [];
  const SPOTS = [[-4.6, 8.4], [0.6, 10.6], [5.2, 8.2]], tip = [0, -len + 0.9];
  function build() { if (built) return; built = true;
    const extra = [[-7.4, 10.6], [-2.6, 12.8], [2.6, 13.4], [-9.2, 12.6], [-5.4, 13.8], [-0.4, 14.6]];
    [...SPOTS, ...extra].forEach(([x, z], k) => { const [wx, wz] = at(x, z); if (bankD(wx, wz) < 0.6) return; const c = window.golpataClump ? window.golpataClump(9 + (k % 3) * 2, 2.6 + h(k) * 1.1, k * 17 + 3) : new THREE.Group(); c.position.set(wx, gY(wx, wz) - 0.05, wz); G.add(c); if (k < 3) clumps.push(c); });
    [['bawali', ['#6b4a2e', '#d9cdb4', '#c0392b']], ['wood1', ['#3f6b45', '#7a4e33', null]], ['wood2', ['#5a4a6e', '#d9772f', null]]].forEach(([cast, col], k) => { const f = figure(col[0], col[1], col[2], 1); G.add(f); castWant.push([f, cast]); const b = makeBundle(k * 9); b.visible = false; b.position.set(0, 1.12, 0.36); f.add(b); men.push({ f, b, k, clip: '', st: 'wait', t: 0, path: [], x: 0, z: 0 }); });
    for (let k = 0; k < 6; k++) { const b = makeBundle(40 + k * 5); b.visible = false; G.add(b); pile.push(b); } }
  const setAt = (m, x, z) => { m.x = x; m.z = z; m.f.position.set(x, gY(x, z), z); };
  const turn = (m, yaw, dt, k = 6) => { let da = yaw - m.f.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); m.f.rotation.y += da * Math.min(1, dt * k); };
  const walk = (m, spd, dt) => { const p = m.path[0]; if (!p) return true; const dx = p[0] - m.x, dz = p[1] - m.z, d = Math.hypot(dx, dz); if (d < 0.12) { m.path.shift(); return !m.path.length; } const s = Math.min(d, spd * dt); setAt(m, m.x + dx / d * s, m.z + dz / d * s); turn(m, Math.atan2(dx, dz), dt); return false; };
  const lane = k => (k - 1) * 0.34, spotOf = m => { const [x, z] = SPOTS[m.k]; return at(x + (m.k === 1 ? 0.9 : m.k ? -1.0 : 1.0), z - 0.7); };
  const upPath = m => [at(lane(m.k), 0.6), at(lane(m.k) * 3, 2.8), spotOf(m)], downPath = m => [at(lane(m.k) * 3, 2.8), at(lane(m.k), 0.6), at(lane(m.k), -len + 1.5 + m.k * 0.35)];
  const to = (m, st) => { m.st = st; m.t = 0; };
  // the cutting knife (dao) in the right hand while he cuts
  const dao = m => { const R = m.f.userData.real; if (m.dao || !R || !R.armC || !window._holds) return; const g = new THREE.Group(), bl = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.34, 0.05), new THREE.MeshStandardMaterial({ color: '#b9bcc0', metalness: 0.8, roughness: 0.35 })), hd = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.13, 7), new THREE.MeshLambertMaterial({ color: '#4a3420' })); bl.position.y = 0.22; g.add(bl, hd); g.userData.keep = true; m.f.add(g); m.dao = g; m.cut = window._holds.chop(g); }; // (holds.js)
  const api = {
    get men() { return men; }, makeBundle, group: G, get waiting() { return pile.filter(p => p.visible).length; },
    centre: () => { const [x, z] = at(0.4, 6.5); return new V3(x, gY(x, z) + 1.1, z); },
    // all three stand on the landing, ready to go up
    arrive() { build(); G.visible = true; men.forEach(m => { const [x, z] = at(lane(m.k) * 1.1, -len + 0.8 + m.k * 0.55); setAt(m, x, z); m.f.rotation.y = Math.atan2(at(0, -5)[0] - at(0, 0)[0], at(0, -5)[1] - at(0, 0)[1]); m.b.visible = false; to(m, 'wait'); clipOf(m, 'idle'); }); pile.forEach(p => p.visible = false); },
    go() { men.forEach(m => { m.path = upPath(m); to(m, 'go'); m.t = -m.k * 0.9; }); },
    hide() { if (built) G.visible = false; },
    take() { for (let k = pile.length - 1; k >= 0; k--) if (pile[k].visible) { pile[k].visible = false; return true; } return false; },
    home(run) { men.forEach(m => { if (m.st === 'home' || m.st === 'done') return; m.run = run; m.b.visible = false; m.path = m.f && m.z !== undefined ? [at(lane(m.k) * 3, 2.8), at(lane(m.k), 0.6), at(lane(m.k), -len + 0.9 + m.k * 0.5)] : []; const [tx, tz] = at(0, 0.6); if (gY(m.x, m.z) > 0.98 && Math.hypot(m.x - tx, m.z - tz) < 1.4) m.path.shift(); to(m, 'home'); }); },
    get allHome() { return men.length && men.every(m => m.st === 'done'); },
    step(dt, S) { if (!built || !G.visible) return; const alarm = S.tiger;
      for (const m of men) { m.t += dt; if (m.dao) { const on = m.st === 'go' || m.st === 'chop', R = m.f.userData.real; m.dao.visible = on; m.cut.u = m.st === 'chop' ? ((m.t + 0.6) / 2.1 + 0.73) % 1 : null; if (on) R.hands = m.cut; else if (R.hands === m.cut) R.hands = null; } else dao(m);
        if (alarm && !['home', 'done', 'fear'].includes(m.st)) { m.was = m.st; to(m, 'fear'); clipOf(m, 'idle', 0.2); const eye = new V3(), n = m.k; m.f.userData.life = { mute: true, alone: true, focus: () => S.tiger ? eye.set(S.tiger.x, gY(S.tiger.x, S.tiger.z) + 0.7, S.tiger.z) : null, act: () => (m.sc = (m.sc || 0) + 1) === 1 ? 'shock' : n ? 'point' : 'calm' }; m.sc = 0; if (m.f.userData.real && m.f.userData.real.life) m.f.userData.real.life.next = 0.1 + n * 0.25; }
        if (m.st === 'fear') { if (alarm) { m.calm = 0; turn(m, Math.atan2(alarm.x - m.x, alarm.z - m.z), dt, 5); if (m.t < 1.6) { const dx = m.x - alarm.x, dz = m.z - alarm.z, d = Math.hypot(dx, dz) || 1; setAt(m, m.x + dx / d * dt * 0.5, m.z + dz / d * dt * 0.5); } }
          else if ((m.calm += dt) > 1.2 + m.k * 0.4) { m.f.userData.life = null; if (m.was === 'carry' || m.was === 'drop') { m.path = downPath(m); to(m, 'carry'); } else { m.path = [spotOf(m)]; to(m, 'go'); } }
          continue; }
        if (m.st === 'go') { if (m.t < 0) continue; clipOf(m, 'walking'); if (walk(m, 1.25, dt)) to(m, 'chop'); }
        else if (m.st === 'chop') { const c = clumps[m.k]; if (c) turn(m, Math.atan2(c.position.x - m.x, c.position.z - m.z), dt); clipOf(m, 'idle'); const b = Math.floor((m.t + 0.6) / 2.1); if (b !== m.beat) { m.beat = b; if (m.t > 0.8) { sfx.burst && sfx.burst(sfx.brown, 'bandpass', 420 + m.k * 60, 1.2, 0.16, 0.12); sfx.rustle && sfx.rustle(0, 0.35); if (c) c.userData.shake = 1; } } if (m.t > 7.6 + m.k) { to(m, 'pick'); } }
        else if (m.st === 'pick') { clipOf(m, 'male'); if (m.t > 3.2) { m.b.visible = true; m.path = downPath(m); to(m, 'carry'); } }
        else if (m.st === 'carry') { clipOf(m, 'carry'); if (walk(m, 1.0, dt)) { if (S.full) { clipOf(m, 'idle'); if (!S.room) continue; } to(m, 'drop'); } }
        else if (m.st === 'drop') { clipOf(m, 'male'); if (m.t > 1.7 && m.b.visible) { m.b.visible = false; const k = pile.findIndex(p => !p.visible); if (k >= 0) { const [x, z] = at(0.32 + (k % 2) * 0.05, -len + 0.55 + (k % 3) * 0.42); pile[k].position.set(x, 1.2 + Math.floor(k / 3) * 0.26, z); pile[k].rotation.y = j.g.rotation.y + (h(k) - 0.5) * 0.15; pile[k].visible = true; } sfx.creak && sfx.creak(0.5); S.onDrop && S.onDrop(); } if (m.t > 3) { m.path = upPath(m); to(m, 'go'); } }
        else if (m.st === 'home') { clipOf(m, m.run ? 'running' : 'walking'); if (walk(m, m.run ? 3.6 : 1.5, dt)) { to(m, 'done'); clipOf(m, 'idle'); } }
        else clipOf(m, 'idle'); }
      for (const c of clumps) if (c.userData.shake > 0) { c.userData.shake = Math.max(0, c.userData.shake - dt * 1.6); c.rotation.z = Math.sin(c.userData.shake * 26) * 0.05 * c.userData.shake; } }
  };
  api.at = at; return api;
}
