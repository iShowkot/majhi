import { makeHurricane } from './lantern.js?v=294';
import { makeFire } from './fire.js?v=294';
// Mission 1 journey beats between the moual jetty and Modhu Bazar, placed by distance-by-water to the bazar.
// tiger (felt, not seen) -> squall -> crocodile -> pirates. Each beat runs once; progress is kept in S.beats.
// Map coordinates throughout, converted to this tile's world with L(). Props are spawned only when in the tile.
// v50: the jetty moved up-river, the run is ~1850 m by water (was 1180), so every fright has a real rest after it
const T_POOL = [850, 790]; // Shawon (Dec 20): a crocodile pool, many crocs surface and lunge; weave through them
const T_TIGER = [1440, 1230], T_STORM = [1150, 980], T_CROC = 880, T_PIRATE = 760, T_SHRINE = 1730, T_FLIES = 250; // the firefly reach starts only after the pirates are gone // the jetty is ~1180 m by water from the bazar; the boat starts ~1110 after the opening
const SAY = { // no narration: the majhi only mutters a word or two (an empty line means nothing is said; picture and sound carry it)
  hush: ['', ''], eyes: ['চুপ… চুপ…', 'Hush… hush…', 's_eyes'], roar: ['আল্লাহ! হাঁড়ি গেল!', 'A pot is gone!', 's_roar'], miss: ['ইয়া আল্লাহ…', 'Ya Allah…', 's_miss'], close: ['', ''],
  tigerGone: ['বনবিবি…', 'Bonbibi…', 'q_o4'], tigerLeft: ['', ''], shrine: ['বনবিবি, পথ দেখাও।', 'Bonbibi, show the way.'], shrineSeen: ['', ''], fish: ['', ''], flies: ['', ''],
  storm: ['ঝড়!', 'Squall!', 's_storm'], stormEnd: ['', ''], log: ['কুমির!', 'Crocodile!', 's_log'], crocHit: ['হাঁড়ি ফাটল!', 'A pot cracked!', 's_crocHit'], crocGone: ['', ''],
  pirates: ['জলদস্যু… বাতি নেভাও।', 'Pirates… douse the lantern.', 's_pirates'], seen: ['দেখে ফেলেছে! ইঞ্জিন চালাও!', 'They saw us! Start the engine!', 's_spotted'], robbed: ['সব নিয়ে গেল…', 'They took it…', 's_robbed'], passed: ['', ''], lost: ['', '']
};

export function createJourney({ THREE, scene, OX, OZ, MAP, bankD, bankN, fieldAt, S, save, say, ui, sfx, loseHoney, PICKUP, groundAt, voice, preload, caught }) {
  const sayV = ([bn, en, id], d) => say(bn, en, d, 'Majhi', id); // his own words, with their voice
  const L = (mx, mz) => [mx - OX, mz - OZ];
  const inTile = (x, z) => Math.abs(x) < (window.majhiMapHalf || 500) - 5 && Math.abs(z) < (window.majhiMapHalf || 500) - 5;
  S.beats = S.beats || {}; const B_ = S.beats;
  let lastTide = 0, pugs = null, bbAfter = 0, blowT = 0, dolT = 0, ghost = null; let hint = null, alarm = null, force = null, lampOff = !!S.lampOff, reliefT = 0, scn = null;
  // Dec 25 (Shawon: "sometimes the camera rotate on its own… it makes the gameplay hard"): the view belongs to the player. Nothing here turns it or slows time.
  // Animals and boats show themselves ahead of the bow, or are heard from the side they are on (sideOf).
  let crane = 0, craneWant = 0;
  const sideOf = (x, z, B) => { const dx = x - B.x, dz = z - B.z; return Math.max(-0.85, Math.min(0.85, (dx * Math.cos(B.psi) - dz * Math.sin(B.psi)) / Math.max(3, Math.hypot(dx, dz)))); }; // -1 left … 1 right of the boat, for the ears
  // a spot on the nearer bank, some metres ahead of the bow, where he can see it without looking away from the river
  const bankAhead = (B, ahead, inland) => { const fx = -Math.sin(B.psi), fz = -Math.cos(B.psi); let a = ahead; while (a > 0 && bankD(B.x + fx * a, B.z + fz * a) > -1) a -= 1.5; a = Math.max(0, a); let x = B.x + fx * a, z = B.z + fz * a; const [nx, nz] = bankN(x, z); for (let k = 0; k < 60 && bankD(x, z) < inland; k++) { x += nx * 0.5; z += nz * 0.5; } return [x, z, nx, nz]; };

  // the route the water takes from the jetty to the bazar (downhill on the distance field), with its distance marks
  const route = []; { const N = MAP.N, c = MAP.cell, h = MAP.half, isB = (x, z) => { const i = Math.floor((x + h) / c), j = Math.floor((z + h) / c); return i < 0 || j < 0 || i >= N || j >= N || MAP.bank[j * N + i] > 0.5; };
    let x = Math.floor((PICKUP[0] + h) / c) * c - h + 1, z = Math.floor((PICKUP[1] + h) / c) * c - h + 1, d = fieldAt(x, z);
    for (let k = 0; k < 3000 && d != null && d > 3; k++) { let bx = x, bz = z, bd = d;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const nx = x + a * c, nz = z + b * c, nd = fieldAt(nx, nz); if (nd != null && nd < bd && !isB(nx, nz)) { bx = nx; bz = nz; bd = nd; } }
      if (bd >= d) break; x = bx; z = bz; d = bd; if (k % 3 === 0) route.push([x, z, d]); } }
  const at = d => { let best = route[0] || PICKUP; for (const p of route) if (Math.abs(p[2] - d) < Math.abs(best[2] - d)) best = p; return best; };
  // nudge a world point toward open water (away from the nearest bank)
  const centre = (x, z, steps = 40) => { let bd = bankD(x, z); for (let k = 0; k < steps && bd > -16; k++) { const [nx, nz] = bankN(x, z), x2 = x - nx * 0.8, z2 = z - nz * 0.8, b2 = bankD(x2, z2); if (b2 >= bd - 0.05) break; x = x2; z = z2; bd = b2; } return [x, z]; };
  // ground height from the same terrain function the world is built with (a raycast through the forest instances froze the game)
  const groundY = (x, z) => groundAt ? groundAt(x, z) : 1.2;
  const lam = o => new THREE.MeshLambertMaterial(o);

  // ---------- tiger: a real animal on the bank, keeping pace with the boat, then gone into the forest ----------
  let eyes = null, nearT = 0;
  const stripeTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#c8772e'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#e8c9a0'; g.fillRect(0, 50, 256, 14);
    g.fillStyle = '#16100b'; for (let k = 0; k < 22; k++) { const x = k * 11.6 + Math.random() * 4; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 6 + Math.random() * 6, 22, x + 2, 40 + Math.random() * 10); g.lineTo(x + 4.5, 40); g.quadraticCurveTo(x + 9, 20, x + 4, 0); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  // wet pugmarks along the mud edge ahead of the boat, on the nearer bank: they catch the lantern light
  const pugTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; if (g.ellipse) for (const [x, y, rx, ry] of [[32, 42, 15, 13], [13, 22, 6, 8], [25, 12, 6, 8], [39, 12, 6, 8], [51, 22, 6, 8]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); } return new THREE.CanvasTexture(c); })();
  function makePugs(B) { const fx = -Math.sin(B.psi), fz = -Math.cos(B.psi); let x = B.x + fx * 13, z = B.z + fz * 13; const [nx, nz] = bankN(x, z); for (let k = 0; k < 80 && bankD(x, z) < 0.9; k++) { x += nx * 0.4; z += nz * 0.4; } if (bankD(x, z) < 0.5) return null;
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ map: pugTex, color: '#d9b98a', transparent: true, opacity: 0.75, depthWrite: false, fog: false }), geo = new THREE.PlaneGeometry(0.3, 0.34).rotateX(-Math.PI / 2); let tx = -nz, tz = nx; if (tx * fx + tz * fz < 0) { tx = -tx; tz = -tz; }
    for (let i = 0; i < 11; i++) { let px = x + tx * (i - 3) * 0.62 + nx * (i % 2 ? 0.14 : -0.14), pz = z + tz * (i - 3) * 0.62 + nz * (i % 2 ? 0.14 : -0.14); for (let k = 0; k < 20 && bankD(px, pz) < 0.6; k++) { px += nx * 0.2; pz += nz * 0.2; }
      const m = new THREE.Mesh(geo, mat); m.position.set(px, groundY(px, pz) + 0.05, pz); m.rotation.y = Math.atan2(-tx, -tz); m.userData.noGround = true; g.add(m); }
    scene.add(g); return { g, x, y: groundY(x, z) + 0.2, z }; }
  function makeEyes(x, z) { const [nx, nz] = bankN(x, z); let ex = x, ez = z; for (let k = 0; k < 40 && bankD(ex, ez) < 3; k++) { ex += nx * 0.5; ez += nz * 0.5; } ex += nx * 2.5; ez += nz * 2.5;
    const R = window.tigerClone && window.tigerClone(); // the real tiger model when it has loaded; the old stand-in below otherwise
    if (R) { const g = R.g; g.position.set(ex, groundY(ex, ez), ez); g.traverse(o => o.userData.noGround = true); scene.add(g);
      return { g, m: R.eyeM, mats: R.mats, legs: [], tail: new THREE.Object3D(), head: new THREE.Object3D(), real: R, ex, ez, ph: 0, yaw: 0, px: ex, pz: ez, seenT: 0 }; }
    const g = new THREE.Group(), mats = [];
    const fur = new THREE.MeshLambertMaterial({ map: stripeTex, emissive: '#ffffff', emissiveMap: stripeTex, emissiveIntensity: 0.16, transparent: true, opacity: 0 }); mats.push(fur);
    const dark = new THREE.MeshLambertMaterial({ color: '#2a1d14', transparent: true, opacity: 0 }); mats.push(dark);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.15, 4, 12).rotateX(Math.PI / 2), fur); body.scale.set(0.95, 1, 1); body.position.y = 0.78; g.add(body);
    const neck = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 8), fur); neck.position.set(0, 0.86, -0.72); g.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 9), fur); head.scale.set(1.05, 0.92, 1.1); head.position.set(0, 0.95, -0.98); g.add(head);
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), fur); muzzle.scale.set(1, 0.75, 1); muzzle.position.set(0, 0.87, -1.17); g.add(muzzle);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), dark); nose.position.set(0, 0.92, -1.28); g.add(nose);
    for (const sx of [-0.14, 0.14]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 6), fur); ear.position.set(sx, 1.15, -0.92); g.add(ear); }
    const m = new THREE.MeshBasicMaterial({ color: '#ffd35a', transparent: true, opacity: 0 }); for (const sx of [-0.085, 0.085]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), m); e.position.set(sx, 1.0, -1.17); g.add(e); }
    const legs = []; for (const [lx, lz, ph] of [[-0.17, -0.5, 0], [0.17, -0.5, Math.PI], [-0.17, 0.5, Math.PI], [0.17, 0.5, 0]]) { const piv = new THREE.Group(); piv.position.set(lx, 0.68, lz); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.68, 7), fur); leg.position.y = -0.34; const paw = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 5), fur); paw.position.y = -0.66; paw.scale.set(1, 0.6, 1.3); piv.add(leg, paw); g.add(piv); legs.push([piv, ph]); }
    const tail = new THREE.Group(); tail.position.set(0, 0.85, 0.8); const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.6, 6).translate(0, -0.3, 0), fur); t1.rotation.x = 0.7; tail.add(t1); const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.5, 6).translate(0, -0.25, 0), dark); t2.position.set(0, -0.48, 0.34); t2.rotation.x = -0.5; tail.add(t2); g.add(tail);
    g.position.set(ex, groundY(ex, ez), ez); g.traverse(o => o.userData.noGround = true); scene.add(g); return { g, m, mats, legs, tail, head, ex, ez, ph: 0, yaw: 0, px: ex, pz: ez, seenT: 0 }; }
  // blend the real tiger's clips: the wanted one fades up, the rest fade out (snap = switch at once)
  function tAnim(T, dt, want, ts = 1, snap = false) { const R = T.real; if (!R || !R.A[want]) return;
    for (const k in R.A) { const a = R.A[k], w0 = a.getEffectiveWeight(), w1 = k === want ? 1 : 0; a.setEffectiveWeight(snap ? w1 : w0 + (w1 - w0) * Math.min(1, dt * 5)); }
    R.A[want].timeScale = ts; R.mix.update(dt); }
  function animTiger(T, dt, B, env, leaving) { // walk cycle from how far it moved, face the way it walks (or the boat when it stops)
    const mvx = T.ex - T.px, mvz = T.ez - T.pz, sp = Math.hypot(mvx, mvz) / Math.max(dt, 1e-3); T.px = T.ex; T.pz = T.ez;
    const want = sp > 0.3 ? Math.atan2(-mvx, -mvz) : Math.atan2(-(B.x - T.ex), -(B.z - T.ez)); let da = want - T.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); T.yaw += da * Math.min(1, dt * 3);
    T.g.rotation.y = T.yaw; T.ph += dt * (1.5 + sp * 2.6); const k = Math.min(1, sp / 2);
    for (const [piv, o] of T.legs) piv.rotation.x = Math.sin(T.ph + o) * 0.55 * k; if (!T.real) T.g.children[0].position.y = 0.78 + Math.abs(Math.sin(T.ph)) * 0.03 * k;
    if (T.real) { if (sp < 0.25) tAnim(T, dt, 'cat_idle2'); else if (sp < 2.4) tAnim(T, dt, 'cat_walk', Math.min(2, Math.max(0.5, sp / 1.2))); else tAnim(T, dt, 'cat_run', Math.min(1.6, Math.max(0.6, sp / 5))); }
    T.tail.rotation.z = Math.sin(env.t * 1.3) * 0.3; T.head.rotation.y = sp > 0.3 ? Math.sin(env.t * 0.5) * 0.3 : 0;
    T.g.position.set(T.ex, groundY(T.ex, T.ez), T.ez); }

  // ---------- the tiger's attack: if the boat stays close to land, it crouches, then leaps at the boat ----------
  // crouch (you still have a second to pull away) -> leap (an arc from the mud to where the boat will be) -> lands: hit or splash -> swims back
  let att = null, nearAny = 0, attCool = 15, warned = false, ltSpot = null, ltTiger = null;
  function startAttack(T, B) { B_.leaps = (B_.leaps || 0) + 1; save(); T.atk = { mode: 'crouch', t: 0 }; sfx.growl && sfx.growl(sideOf(T.ex, T.ez, B)); }
  function updateAttack(T, dt, B, env) { const A = T.atk; A.t += dt; const gp = T.g.position;
    if (A.mode === 'crouch') { const want = Math.atan2(-(B.x - T.ex), -(B.z - T.ez)); let da = want - T.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); T.yaw += da * Math.min(1, dt * 6); T.g.rotation.y = T.yaw;
      T.g.scale.set(1, 0.86, 1); for (const [piv] of T.legs) piv.rotation.x = 0; tAnim(T, dt, 'cat_idle', 2.2); T.tail.rotation.z = Math.sin(env.t * 9) * 0.5; gp.set(T.ex, groundY(T.ex, T.ez) - 0.08, T.ez);
      if (A.t > 1.1) { A.mode = 'leap'; A.t = 0; A.fx = T.ex; A.fz = T.ez; A.fy = gp.y; { const bx = B.x + B.vx * 0.9, bz = B.z + B.vz * 0.9, lx = bx - T.ex, lz = bz - T.ez, ll = Math.hypot(lx, lz) || 1; A.hit = Math.hypot(B.vx, B.vz) < 0.9; const over = A.hit ? 0 : 4.4; A.tx = bx + lx / ll * over; A.tz = bz + lz / ll * over; } /* a boat that keeps moving is cleared: the tiger sails over the stern and lands beyond it */ T.g.scale.set(1, 1, 1); if (T.real) { const a = T.real.A.horse_Jump_Canter; if (a) { a.reset(); a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } tAnim(T, 0, 'horse_Jump_Canter', 1 / 0.95, true); } sfx.roar && sfx.roar(sideOf(T.ex, T.ez, B)); } }
    else if (A.mode === 'leap') { const u = Math.min(1, A.t / 0.95), x = A.fx + (A.tx - A.fx) * u, z = A.fz + (A.tz - A.fz) * u, y = A.fy + (env.tide + 0.4 - A.fy) * u + 4 * 2.6 * u * (1 - u); 
      gp.set(x, y, z); T.ex = x; T.ez = z; T.yaw = Math.atan2(-(A.tx - A.fx), -(A.tz - A.fz)); T.g.rotation.set(-0.35 + u * 0.7, T.yaw, 0, 'YXZ');
      T.legs.forEach(([piv], i) => { piv.rotation.x = i < 2 ? -1.1 : 1.0; }); tAnim(T, dt, 'horse_Jump_Canter', 1 / 0.95, true);
      if (u >= 1) { const hit = A.hit && Math.hypot(B.x - x, B.z - z) < 3.2; sfx.splash && sfx.splash(hit ? 1.4 : 2); for (let k = 0; k < (hit ? 3 : 7); k++) ring(x + (Math.random() - 0.5) * 3, z + (Math.random() - 0.5) * 3, env.tide);
        if (!hit) bbAfter = 2.4;
        if (!hit) { const l = Math.hypot(B.x - x, B.z - z) || 1; B.vx += (B.x - x) / l * 1.3; B.vz += (B.z - z) / l * 1.3; B.r = (B.r || 0) + (Math.random() < 0.5 ? -0.1 : 0.1); sfx.bump && sfx.bump(0.5); } // the wave from the splash shoves the boat; it hardly turns it, for the view turns with the hull
        if (hit) { ui.flash(); sfx.bump && sfx.bump(1.2); loseHoney(1, SAY.roar); const l = Math.hypot(B.x - A.fx, B.z - A.fz) || 1; B.vx += (B.x - A.fx) / l * 3.5; B.vz += (B.z - A.fz) / l * 3.5; B.r = (B.r || 0) + 0.3; }
        else sayV(SAY.miss, 3);
        A.mode = 'swim'; A.t = 0; T.g.rotation.set(0, T.yaw + Math.PI, 0); T.yaw += Math.PI; } }
    else if (A.mode === 'swim') { const dx = A.fx - T.ex, dz = A.fz - T.ez, l = Math.hypot(dx, dz); if (l > 0.5) { T.ex += dx / l * 1.6 * dt; T.ez += dz / l * 1.6 * dt; T.yaw = Math.atan2(-dx, -dz); }
      gp.set(T.ex, Math.max(env.tide - (T.real ? 0.6 : 0.45), groundY(T.ex, T.ez)), T.ez); T.g.rotation.set(0, T.yaw, 0); tAnim(T, dt, 'cat_walk', 0.8); T.legs.forEach(([piv, o]) => { piv.rotation.x = Math.sin(env.t * 6 + o) * 0.6; });
      if (A.t > 2.5 && (A.t % 1) < dt) ring(T.ex, T.ez, env.tide);
      if (l < 0.6 || A.t > 7) { T.atk = null; return true; } }
    return false; }
  function bodyOp(T, o) { for (const mm of T.mats) { mm.opacity = o; if (T.real) { const tr = o < 0.99; if (mm.transparent !== tr) { mm.transparent = tr; mm.needsUpdate = true; } } } }
  function setTigerOpacity(T, o) { T.f = o; for (const mm of T.mats) { mm.opacity = o; if (T.real) { const tr = o < 0.99; if (mm.transparent !== tr) { mm.transparent = tr; mm.needsUpdate = true; } } } T.m.opacity = o; }
  // anywhere on the trip: hug the bank too long and a tiger comes out of the forest for you
  function updateBankTiger(dt, B, d, env, beatTiger) {
    attCool -= dt; const bd = bankD(B.x, B.z) + 1.5, allowed = !beatTiger && !pir && d > 70 && d < T_TIGER[0] && attCool <= 0 && (B_.leaps || 0) < 3; // a leap is rare: three at most on the whole trip // not at the jetty or the bazar ghat
    nearAny = bd > -3.5 && allowed ? nearAny + dt : Math.max(0, nearAny - dt * 1.5);
    if (nearAny > 1.2 && !warned && allowed) { warned = true; const [nx, nz] = bankN(B.x, B.z); const rx = Math.cos(B.psi), rz = -Math.sin(B.psi); sfx.rustle && sfx.rustle(Math.sign(nx * rx + nz * rz), 1); sayV(SAY.close, 2.5); }
    if (nearAny < 0.2) warned = false;
    if (!att && nearAny > 3.2) { const [tx, tz] = bankAhead(B, 9, 0.7);
      att = makeEyes(tx, tz); att.ex = att.px = tx; att.ez = att.pz = tz; att.g.position.set(tx, groundY(tx, tz), tz); setTigerOpacity(att, 0); startAttack(att, B); nearAny = 0; }
    if (att) { if (att.atk && att.f < 1 && !att.fadeOut) setTigerOpacity(att, Math.min(1, att.f + dt * 2.5)); /* it comes out of the dark as it crouches */ if (att.atk) { if (updateAttack(att, dt, B, env)) att.fadeOut = true; }
      if (att.fadeOut) { setTigerOpacity(att, Math.max(0, att.f - dt * 0.5)); if (att.f <= 0) { scene.remove(att.g); att = null; attCool = 90; reliefT = 6; } } }
    return att && att.atk ? 'danger' : nearAny > 1.2 ? 'tense' : null; }

  // ---------- small wonders: a soft glow texture shared by the shrine diya and the apparition ----------
  const softTex = (draw, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const glowTex = softTex((g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,246,232,.8)'); r.addColorStop(0.1, 'rgba(255,232,196,0.4)'); r.addColorStop(0.3, 'rgba(255,224,178,0.13)'); r.addColorStop(0.6, 'rgba(255,220,170,0.03)'); r.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }, 128, 128);
  const glowSprite = (size, k, color = '#ffb866') => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: k })); s.scale.setScalar(size); return s; };

  // ---------- fish that jump near the boat (delight) ----------
  // Dec 20 (Shawon: "the jumping fishes are not well enough"): a real fish shape (lathe body, dark back, silver belly, forked tail, fins),
  // the tail beats in the air, the body flexes through the arc, a silver glint at the top, and a spray of drops going in and out.
  const fishGeo = (() => { const pts = [[0, -1], [0.18, -0.92], [0.34, -0.7], [0.42, -0.4], [0.4, 0], [0.32, 0.35], [0.2, 0.65], [0.1, 0.85], [0.06, 1]].map(p => new THREE.Vector2(p[0], p[1]));
    const g = new THREE.LatheGeometry(pts, 14).rotateX(Math.PI / 2), P = g.attributes.position, col = []; // nose at -z, tail end at +z
    for (let i = 0; i < P.count; i++) { P.setX(i, P.getX(i) * 0.55); const y = P.getY(i), k = Math.min(1, Math.max(0, (y + 0.1) / 0.45)); col.push(0.78 - 0.55 * k, 0.8 - 0.5 * k, 0.78 - 0.45 * k); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; })();
  const fishMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.55, emissive: '#3a464e' });
  const finMat = new THREE.MeshStandardMaterial({ color: '#5d6a6c', roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const tailGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.55, 0.62); sh.quadraticCurveTo(0.42, 0, 0.55, -0.62); sh.lineTo(0, 0); return new THREE.ShapeGeometry(sh).rotateY(-Math.PI / 2); })(); // forked, in the y-z plane
  const dorsalGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.35, 0); sh.quadraticCurveTo(-0.1, 0.42, 0.3, 0.05); sh.lineTo(0.3, 0); sh.lineTo(-0.35, 0); return new THREE.ShapeGeometry(sh).rotateY(-Math.PI / 2); })();
  const dropMat = new THREE.PointsMaterial({ color: '#e4ecf0', map: glowTex, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false });
  function makeFish() { const g = new THREE.Group(), body = new THREE.Mesh(fishGeo, fishMat), tail = new THREE.Group(), tf = new THREE.Mesh(tailGeo, finMat), df = new THREE.Mesh(dorsalGeo, finMat);
    tf.position.z = 0; tail.position.z = 0.95; tail.add(tf); df.position.set(0, 0.36, -0.05); const gl = glowSprite(1.4, 0, '#dfeaff'); gl.position.y = 0.3; g.add(body, tail, df, gl); g.userData.tail = tail; g.userData.glint = gl; return g; }
  function spray(x, y, z, n, up) { const pos = new Float32Array(n * 3), vel = []; for (let i = 0; i < n; i++) { pos.set([x, y, z], i * 3); const a = Math.random() * 6.28, r = 0.4 + Math.random() * 1.1; vel.push([Math.cos(a) * r, up * (1.2 + Math.random() * 2.2), Math.sin(a) * r]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, dropMat.clone()); m.userData.noGround = true; scene.add(m); jumps.push({ drops: m, vel, t: 0 }); }
  const ringGeo = new THREE.RingGeometry(0.85, 1, 28).rotateX(-Math.PI / 2), jumps = []; let fishT = 6 + Math.random() * 6;
  function ring(x, z, y) { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#dfe6ea', transparent: true, opacity: 0.5, depthWrite: false })); m.position.set(x, y + 0.03, z); m.scale.setScalar(0.15); scene.add(m); jumps.push({ ring: m, t: 0 }); }
  const dolMat = new THREE.MeshLambertMaterial({ color: '#8b8f96' });
  function fishJump(x, z, a, delay, size, mat) { const f = mat ? new THREE.Mesh(fishGeo, mat) : makeFish(); f.scale.setScalar(0.17 * size); f.visible = false; f.traverse(o => o.userData.noGround = true); scene.add(f); jumps.push({ f, x, z, a, t: -delay, dur: 0.6 + size * 0.14, h: 0.5 + size * 0.3, len: 1.0 + size * 0.6, size }); }
  window._fishNow = () => { const B = window.majhiDebug.B, fx = -Math.sin(B.psi), fz = -Math.cos(B.psi); fishJump(B.x + fx * 7, B.z + fz * 7, B.psi + Math.PI / 2, 0, 1.6); }; // test hook
  function updateFish(dt, B, env, calm) {
    if (calm && (fishT -= dt) < 0) { fishT = 7 + Math.random() * 14;
      const fx = -Math.sin(B.psi), fz = -Math.cos(B.psi), r = 7 + Math.random() * 13, side = (Math.random() - 0.5) * 12, x = B.x + fx * r + fz * side, z = B.z + fz * r - fx * side;
      if (bankD(x, z) < -1.5) { const a = Math.random() * 6.28, n = Math.random() < 0.3 ? 3 : 1, big = Math.random() < 0.2 ? 1.8 : 1; // sometimes a little school, sometimes a big bhetki
        for (let i = 0; i < n; i++) fishJump(x + (Math.random() - 0.5) * 1.5, z + (Math.random() - 0.5) * 1.5, a + (Math.random() - 0.5) * 0.4, i * 0.35, big * (0.8 + Math.random() * 0.4));
         } }
    for (let i = jumps.length - 1; i >= 0; i--) { const J = jumps[i]; J.t += dt;
      if (J.drops) { const P = J.drops.geometry.attributes.position; for (let k = 0; k < J.vel.length; k++) { const v = J.vel[k]; v[1] -= 9.8 * dt; P.setXYZ(k, P.getX(k) + v[0] * dt, Math.max(env.tide, P.getY(k) + v[1] * dt), P.getZ(k) + v[2] * dt); } P.needsUpdate = true; J.drops.material.opacity = 0.85 * Math.max(0, 1 - J.t / 0.8); if (J.t > 0.8) { scene.remove(J.drops); J.drops.geometry.dispose(); J.drops.material.dispose(); jumps.splice(i, 1); } continue; }
      if (J.ring) { const k = J.t / 1.6; J.ring.scale.setScalar(0.15 + k * 1.6); J.ring.material.opacity = 0.45 * (1 - k); J.ring.position.y = env.tide + 0.03; if (k >= 1) { scene.remove(J.ring); J.ring.material.dispose(); jumps.splice(i, 1); } continue; }
      if (J.t < 0) continue; const u = J.t / J.dur;
      if (!J.f.visible) { J.f.visible = true; ring(J.x, J.z, env.tide); spray(J.x, env.tide, J.z, Math.round(10 * J.size), 1); const dd = Math.hypot(J.x - B.x, J.z - B.z); sfx.plop && sfx.plop(Math.max(0.15, 1 - dd / 30)); }
      const ca = Math.sin(J.a), sa = Math.cos(J.a); J.f.position.set(J.x + ca * J.len * u, env.tide + 4 * J.h * u * (1 - u) - 0.05, J.z + sa * J.len * u);
      J.f.rotation.set(0, J.a + Math.PI, 0); J.f.rotateX((1 - 2 * u) * 1.15); J.f.rotateZ(Math.sin(J.t * 9) * 0.25); const tl = J.f.userData.tail; if (tl) tl.rotation.y = Math.sin(J.t * 38) * 0.55; const gg = J.f.userData.glint; if (gg) gg.material.opacity = Math.pow(Math.sin(Math.PI * Math.min(1, u)), 6) * 0.9; // the silver flash at the top of the arc // tail beats, body rolls
      if (u >= 1) { scene.remove(J.f); ring(J.f.position.x, J.f.position.z, env.tide); spray(J.f.position.x, env.tide, J.f.position.z, Math.round(14 * J.size), 0.8); const dd = Math.hypot(J.f.position.x - B.x, J.f.position.z - B.z); sfx.plop && sfx.plop(Math.max(0.1, 0.8 - dd / 30)); jumps.splice(i, 1); } } }

  // ---------- Bonbibi's shrine on the bank, and Bonbibi herself: a glowing figure with a lamp who walks the bank and is gone ----------
  let shrine = null;
  function makeBonbibi() { const g = new THREE.Group(), mats = [];
    const M = o => { const m = new THREE.MeshStandardMaterial(Object.assign({ transparent: true, opacity: 0, roughness: 0.85, fog: false }, o)); mats.push(m); return m; }; // no fog: she glows through the mist
    const sari = M({ color: '#f6ecd6', emissive: '#ffcf86', emissiveIntensity: 1.1 }), border = M({ color: '#b3261e', emissive: '#d0402a', emissiveIntensity: 0.7 }), skin = M({ color: '#b98057', emissive: '#7a4426', emissiveIntensity: 0.45 }), gold = M({ color: '#e7b85a', emissive: '#ffbf4a', emissiveIntensity: 1 });
    const prof = [[0, 0], [0.36, 0.02], [0.33, 0.3], [0.26, 0.72], [0.21, 0.95], [0.17, 1.06], [0.2, 1.2], [0.19, 1.33], [0.11, 1.42], [0.06, 1.46], [0, 1.47]];
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 18), sari); g.add(body);
    for (const [y, r] of [[0.06, 0.345], [0.18, 0.34]]) { const h = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 5, 24).rotateX(Math.PI / 2), border); h.position.y = y; g.add(h); }
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 5, 18).rotateX(Math.PI / 2 - 0.5), border); sash.position.y = 1.15; sash.rotation.z = 0.5; g.add(sash);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), skin); head.position.y = 1.58; g.add(head);
    const veil = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.6), sari); veil.position.set(0, 1.59, 0.02); veil.rotation.x = 0.35; g.add(veil);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.015, 4, 16).rotateX(Math.PI / 2 - 0.35), gold); crown.position.set(0, 1.66, -0.02); g.add(crown);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.5, 6), skin); arm.position.set(0.2, 1.33, -0.14); arm.rotation.set(-1.0, 0, -0.3); g.add(arm);
    const lampM = new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0, toneMapped: false }); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), lampM); lamp.position.set(0.28, 1.52, -0.36); g.add(lamp);
    const lampGlow = glowSprite(1.6, 0, '#ffcf80'); lampGlow.position.copy(lamp.position); g.add(lampGlow);
    const aura = glowSprite(7, 0, '#ffe2ad'); aura.position.y = 0.95; g.add(aura);
    // Dec 20: the Meshy Bonbibi (made from her face photo, Humanoid rig) replaces the lathe figure once loaded; she keeps the soft glow, the lamp and the aura
    const R = window.castClone && window.castClone('bonbibi');
    if (R) { for (const c of [...g.children]) if (c !== lamp && c !== lampGlow && c !== aura) c.visible = false;
      R.g.rotation.y = Math.PI; g.add(R.g); R.play(R.A.walking ? 'walking' : 'idle', 0); if (R.A.walking) R.A.walking.timeScale = 0.7; // a slow, unhurried walk
      R.g.traverse(o => { if (o.isMesh) { const m = o.material; m.transparent = true; m.opacity = 0; m.fog = false; m.emissive = new THREE.Color('#ffd9a0'); m.emissiveMap = m.map; m.emissiveIntensity = 0.5; m.needsUpdate = true; mats.push(m); o.castShadow = false; } });
      let hand = null; R.g.traverse(o => { if (!hand && o.isBone && /RightHand$/.test(o.name)) hand = o; });
      if (hand) { g.updateMatrixWorld(true); const hp = g.worldToLocal(hand.getWorldPosition(new THREE.Vector3())); lamp.position.set(hp.x, hp.y - 0.12, hp.z); lampGlow.position.copy(lamp.position); hand.attach(lamp); hand.attach(lampGlow); } }
    g.traverse(o => o.userData.noGround = true); scene.add(g); return { g, mats, lampM, lampGlow, aura, arm, R, op: 0 }; }
  function setBonbibi(Bb, o, t) { Bb.op = o; for (const m of Bb.mats) m.opacity = o; Bb.lampM.opacity = o; Bb.lampGlow.material.opacity = o * (0.85 + 0.15 * Math.sin(t * 9)); Bb.aura.material.opacity = o * (Bb.auraK || 0.45); Bb.g.visible = o > 0.005; }
  function makeShrine(dNow) { const d0 = dNow - 50, p = at(d0); let [x, z] = L(p[0], p[1]); if (!inTile(x, z)) return null; // always ahead of the boat, in view
    const [nx, nz] = bankN(x, z); for (let k = 0; k < 80 && bankD(x, z) < 0.3; k++) { x += nx * 0.5; z += nz * 0.5; } x += nx * 1.2; z += nz * 1.2; // on the open mud at the forest edge, where it can be seen
    const g = new THREE.Group(), y = Math.max(groundY(x, z), 0.9); g.position.set(x, y, z); g.rotation.y = Math.atan2(-nx, -nz) + Math.PI;
    const mud = lam({ color: '#5b4632' }), post = lam({ color: '#6e5a3c' }), roofM = lam({ color: '#8a7a3e' }), red = lam({ color: '#b3261e' }), white = lam({ color: '#e8e0cc' });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 1.6), mud); plinth.position.y = 0.2; g.add(plinth);
    for (const [px, pz] of [[-0.7, -0.6], [0.7, -0.6], [-0.7, 0.6], [0.7, 0.6]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.3, 5), post); m.position.set(px, 1.05, pz); g.add(m); }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.9, 4), roofM); roof.rotation.y = Math.PI / 4; roof.position.y = 2.1; g.add(roof);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), red); cloth.position.set(0, 0.95, 0.55); cloth.rotation.y = Math.PI; g.add(cloth);
    for (let k = 0; k < 3; k++) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 2.6, 4), post); pole.position.set(-1.1 + k * 0.25, 1.3, -0.9 + k * 0.1); g.add(pole); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.28), k % 2 ? white : red); fl.position.set(-0.9 + k * 0.25, 2.45, -0.9 + k * 0.1); fl.material.side = THREE.DoubleSide; g.add(fl); }
    for (const [dx, dz] of [[0, -0.2], [-0.35, -0.3], [0.35, -0.3]]) { const diya = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 6), new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false })); diya.position.set(dx, 0.5, dz); g.add(diya); }
    const dg = glowSprite(2.2, 0.9); dg.position.set(0, 0.6, -0.25); g.add(dg);
    g.traverse(o => o.userData.noGround = true); scene.add(g);
    // Bonbibi's walk: points along the same bank, from the shrine toward the bazar
    const side = [x - L(p[0], p[1])[0], z - L(p[0], p[1])[1]], path = [];
    for (let dd = d0; dd > d0 - 120; dd -= 3) { const q = at(dd); let [qx, qz] = L(q[0], q[1]); const l = Math.hypot(side[0], side[1]) || 1, sx = side[0] / l, sz = side[1] / l;
      let k = 0; for (; k < 80 && bankD(qx, qz) < -0.4; k++) { qx += sx * 0.5; qz += sz * 0.5; } if (k < 80) path.push([qx, qz, dd]); } // she walks the waterline
    const Bb = makeBonbibi(); if (path.length) Bb.g.position.set(path[0][0], groundY(path[0][0], path[0][1]), path[0][1]); setBonbibi(Bb, 0, 0);
    return { g, dg, wx: x, wz: z, Bb, path, pi: 0, mode: 'wait', t: 0 }; }
  // Bonbibi is never announced: now and then she is glimpsed deep among the trunks, a soft glow walking with her lamp,
  // and she is gone before the boat comes close. No chime, no camera turn, no words. Some players will miss her, and that is right.
  const glimpses = [{ at: T_SHRINE + 15, key: 'bb1', side: 1 }, { at: 160, key: 'bb2', side: -1 }]; let gl = null, glT = 0;
  function makeGlimpse(dNow, side) {
    const d0 = dNow - 75, p = at(d0), p2 = at(d0 - 4); let [x, z] = L(p[0], p[1]); if (!inTile(x, z)) return null;
    const [x2, z2] = L(p2[0], p2[1]); let fx = x2 - x, fz = z2 - z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl; const sx = -fz * side, sz = fx * side;
    const inland = (qx, qz) => { let k = 0; for (; k < 120 && bankD(qx, qz) < 0.3; k++) { qx += sx * 0.5; qz += sz * 0.5; } if (k >= 120) return null; for (let m = 0; m < 10 && bankD(qx, qz) < 2.6; m++) { qx += sx * 0.5; qz += sz * 0.5; } return [qx, qz]; };
    const path = []; for (let k = 0; k < 10; k++) { const q = at(d0 - k * 3), [qx, qz] = L(q[0], q[1]), r = inland(qx, qz); if (r) path.push(r); }
    if (path.length < 3) return null;
    const Bb = makeBonbibi(); Bb.g.position.set(path[0][0], groundY(path[0][0], path[0][1]), path[0][1]); Bb.aura.scale.setScalar(9); Bb.auraK = 0.8; Bb.lampGlow.scale.setScalar(3); Bb.aura.material.depthTest = false; Bb.lampGlow.material.depthTest = false; setBonbibi(Bb, 0, 0); // her light shows through the leaves; she herself only between the trunks
    return { Bb, path, pi: 0, mode: 'appear', t: 0 }; }
  function updateShrine(dt, B, d, env) {
    if (B_.shrine !== 2 && !shrine && d < T_SHRINE + 40 && d > T_SHRINE - 150) shrine = makeShrine(d);
    if (shrine) { shrine.dg.material.opacity = 0.8 + 0.15 * Math.sin(env.t * 11) * Math.sin(env.t * 4.3); if (d < T_SHRINE - 120 && B_.shrine !== 2) { B_.shrine = 2; save(); } }
    if ((glT -= dt) < 0) { glT = 0.7; for (const G of glimpses) if (!gl && !B_[G.key] && d < G.at && d > G.at - 70) { const g_ = makeGlimpse(d, G.side) || makeGlimpse(d, -G.side); if (g_) { gl = g_; B_[G.key] = 1; save(); } } }
    if (!gl) return; const Bb = gl.Bb, bp = Bb.g.position, t = env.t; gl.t += dt; if (Bb.R) Bb.R.mix.update(dt); const dd = Math.hypot(bp.x - B.x, bp.z - B.z);
    if (gl.mode === 'appear') { setBonbibi(Bb, Math.min(0.9, Bb.op + dt * 0.3), t); if (dd < 26 || gl.t > 18) gl.mode = 'fade'; }
    else { setBonbibi(Bb, Math.max(0, Bb.op - dt * 0.45), t); if (Bb.op <= 0) { scene.remove(Bb.g); gl = null; return; } }
    const tgt = gl.path[Math.min(gl.path.length - 1, gl.pi + 1)], dx = tgt[0] - bp.x, dz = tgt[1] - bp.z, l = Math.hypot(dx, dz);
    if (l < 0.3) { if (gl.pi < gl.path.length - 2) gl.pi++; } else { const st = Math.min(l, 0.6 * dt); bp.x += dx / l * st; bp.z += dz / l * st; Bb.g.rotation.y = Math.atan2(-dx, -dz); }
    bp.y = groundY(bp.x, bp.z) + Math.abs(Math.sin(t * 2.6)) * 0.02; }

  // ---------- the firefly reach: thousands of fireflies over both banks and the water, pulsing in slow waves as the boat glides through ----------
  let fly = null; const FL0 = T_FLIES + 70, FL1 = T_FLIES - 110;
  function makeFlies() { const n = 14000, pos = new Float32Array(n * 3), ph = new Float32Array(n), al = new Float32Array(n); let m = 0, cx = 0, cz = 0;
    for (let i = 0; i < n * 3 && m < n; i++) { const dd = FL1 + Math.random() * (FL0 - FL1), q = at(dd), [qx, qz] = L(q[0], q[1]); const a = Math.random() * 6.283, r = Math.pow(Math.random(), 0.7) * 30, x = qx + Math.cos(a) * r, z = qz + Math.sin(a) * r;
      if (!inTile(x, z)) continue; const bd = bankD(x, z), land = bd > 0.5; if (!land && Math.random() < 0.35) continue; // more over the banks, fewer over open water
      const y = land ? groundY(x, z) + 0.4 + Math.random() * (Math.random() < 0.3 ? 9 : 4) : 0.5 + Math.random() * 3.5; pos.set([x, y, z], m * 3); ph[m] = Math.random(); al[m] = dd; cx += x; cz += z; m++; }
    if (m < 100) return null;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, m * 3), 3)); geo.setAttribute('ph', new THREE.BufferAttribute(ph.subarray(0, m), 1)); geo.setAttribute('al', new THREE.BufferAttribute(al.subarray(0, m), 1));
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 } },
      vertexShader: `attribute float ph; attribute float al; uniform float t; varying float vA; varying float vH;
        void main(){ vec3 p = position + vec3(sin(t*0.45+ph*40.0)*0.6, sin(t*0.6+ph*23.0)*0.35, cos(t*0.4+ph*31.0)*0.6);
          float wave = 0.5+0.5*sin(al*0.07 + t*1.1); float blink = pow(max(0.0, sin(t*(1.6+ph*0.8)+ph*6.283)), 6.0);
          vA = 0.18 + 0.82*max(blink, smoothstep(0.55,1.0,wave)*(0.6+0.4*fract(ph*7.0))); vH = ph;
          vec4 mv = modelViewMatrix*vec4(p,1.0); gl_PointSize = clamp(150.0/-mv.z, 2.0, 18.0); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform float k; varying float vA; varying float vH; void main(){ float d = length(gl_PointCoord-0.5); float a = smoothstep(0.5,0.0,d); vec3 c = mix(vec3(0.72,1.0,0.38), vec3(1.0,0.92,0.45), step(0.8,vH)); gl_FragColor = vec4(c, a*a*vA*k); }` });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 3; pts.userData.noGround = true; scene.add(pts); return { pts, mat }; }
  function updateFlies(dt, B, d, env, free) { if (B_.flies === 2 && !free) return; if (!fly && d < FL0 + 120 && d > FL1) fly = makeFlies(); if (!fly) return;
    const inside = d < FL0 + 15 && d > FL1 - 5 && !pir, kw = d < FL0 + 40 && d > FL1 - 40 && !pir ? 1 : 0; fly.mat.uniforms.t.value = env.t; const k = fly.mat.uniforms.k; k.value += (kw - k.value) * Math.min(1, dt * 0.35);
    if (inside) { craneWant = 1; if (!fly.said) { fly.said = true; sfx.chime && sfx.chime(); } }
    fly.inside = inside; if ((d < FL1 - 90 || (free && d > FL0 + 160)) && k.value < 0.02) { scene.remove(fly.pts); fly.pts.geometry.dispose(); fly = null; if (!free) { B_.flies = 2; save(); } } }

  // ---------- crocodile: a log that is not a log ----------
  let croc = null, pool = null, poolCr = 0, poolSaid = 0;
  function makeCroc(x, z) { const R = window.crocClone && window.crocClone(); // the real crocodile when loaded; the old stand-in otherwise
    if (R) { const g = R.g; const em = new THREE.MeshBasicMaterial({ color: '#ffcf5a', toneMapped: false }); for (const sx of [-0.075, 0.075]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), em); e.position.set(sx, 0.19, -1.54); g.add(e); const eg = glowSprite(0.4, 0.7, '#ffc04a'); eg.position.set(sx, 0.2, -1.54); g.add(eg); }
      g.position.set(x, 0, z); g.rotation.y = Math.random() * 6.28; g.traverse(o => o.userData.noGround = true); scene.add(g); return { g, x, z, mode: 'log', t: 0, real: R, at: 0 }; }
    const g = new THREE.Group(), skin = lam({ color: '#2c2b22' });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 2.4, 4, 10).rotateX(Math.PI / 2), skin); body.scale.set(1, 0.55, 1); g.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.9), skin); head.position.set(0, 0.02, -1.75); g.add(head);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.8, 8).rotateX(-Math.PI / 2), skin); tail.position.z = 2.2; tail.scale.y = 0.5; g.add(tail);
    for (let k = 0; k < 9; k++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), skin); s.position.set((k % 2 ? 0.1 : -0.1), 0.17, -1 + k * 0.3); g.add(s); }
    const em = new THREE.MeshBasicMaterial({ color: '#ffcf5a', toneMapped: false }); for (const sx of [-0.1, 0.1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), em); e.position.set(sx, 0.13, -1.5); g.add(e); const eg = glowSprite(0.45, 0.8, '#ffc04a'); eg.position.set(sx, 0.14, -1.5); g.add(eg); }
    g.position.set(x, 0, z); g.rotation.y = Math.random() * 6.28; g.traverse(o => o.userData.noGround = true); scene.add(g); return { g, x, z, mode: 'log', t: 0 }; }

  // ---------- pirates: a dark boat with a bright lantern, coming up the river ----------
  let pir = null, pirG = null;
  function makePirates() { if (pirG) { pirG.g.position.y = 0; pirG.light.intensity = 7; Object.assign(pirG, { s: 0, mode: 'search', t: 0, d: 0, sp: 0, robbed: false }); return pirG; } // built once (a new light would recompile every material)
    pirG = buildPirates(); return makePirates(); }
  // Shawon (Dec 20): the pirate boat must look frightening. A long tarred trawler-style hull with a high hooked bow, a torn black tarp,
  // red rags, a burning mashal, blades and guns along the gunwale, and a searchlight that sweeps the banks.
  function buildPirates() { const g = new THREE.Group(), tar = lam({ color: '#0d0b09' }), rib = lam({ color: '#2a1d14' }), rust = lam({ color: '#5a2c18' }), steel = lam({ color: '#6d6a66' }), rag = lam({ color: '#7a0f0b', side: THREE.DoubleSide }), tarp = lam({ color: '#15130f', side: THREE.DoubleSide }), cloth = lam({ color: '#2a201a' });
    const old = new THREE.Group(); g.add(old); // Dec 24: this plain hull only stands in until the Blender boat (pirateboat.js) has loaded
    const hg = new THREE.BoxGeometry(2.0, 0.9, 9.2, 4, 2, 24), P = hg.attributes.position;
    for (let i = 0; i < P.count; i++) { const z = P.getZ(i), t = z / 4.6, w = Math.max(0.08, Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t), 3.2)))), y = P.getY(i);
      P.setX(i, P.getX(i) * w * (y > 0 ? 1 : 0.72)); const up = t < 0 ? Math.pow(Math.max(0, -t - 0.45), 2) * 3.6 : Math.pow(Math.max(0, t - 0.6), 2) * 1.6; P.setY(i, y + up); }
    hg.computeVertexNormals(); const hull = new THREE.Mesh(hg, tar); hull.position.y = 0.12; old.add(hull);
    for (let k = -3; k <= 3; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry(2.02 * Math.sqrt(1 - Math.pow(Math.abs(k * 1.2 / 4.6), 3.2)), 0.05, 0.12), rib); r.position.set(0, 0.6, k * 1.2); old.add(r); } // gunwale ribs
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 6, 12, Math.PI * 1.1), tar); hook.position.set(0, 2.15, -4.75); hook.rotation.y = Math.PI / 2; old.add(hook); // curled stem post
    const skull = new THREE.Group(); { const c = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), lam({ color: '#cfc6b0' })); c.scale.set(1, 0.85, 1.25); const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.42, 5), lam({ color: '#d8cfb8' })); h1.position.set(0.15, 0.12, 0); h1.rotation.z = -0.9; const h2 = h1.clone(); h2.position.x = -0.15; h2.rotation.z = 0.9; skull.add(c, h1, h2); }
    skull.position.set(0, 1.92, -4.55); old.add(skull); // a buffalo skull lashed to the bow
    const rags = []; for (const [x, y, z, l] of [[0, 2.55, -4.7, 1.1], [0.9, 1.25, -1.8, 0.7], [-0.9, 1.25, 1.5, 0.8], [0, 2.4, 3.6, 0.9]]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.32, l, 1, 4), rag); r.geometry.translate(0, -l / 2, 0); r.position.set(x, y, z); old.add(r); rags.push(r);
      if (y < 2) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 5), rib); pl.position.set(x, y - 0.6, z); old.add(pl); } }
    const tg = new THREE.CylinderGeometry(1.05, 1.05, 3.4, 12, 3, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), TP = tg.attributes.position; // torn tarp over the middle
    for (let i = 0; i < TP.count; i++) { if (TP.getY(i) < 0.15) TP.setY(i, TP.getY(i) - Math.random() * 0.35); TP.setX(i, TP.getX(i) + (Math.random() - 0.5) * 0.06); }
    tg.computeVertexNormals(); const tp = new THREE.Mesh(tg, tarp); tp.position.set(0, 0.95, 0.9); tp.scale.y = 0.8; old.add(tp);
    for (const [x, z, r] of [[0.85, -2.6, 0.5], [-0.85, -0.6, -0.4], [0.85, 2.0, 0.3]]) { const gun = new THREE.Group(), bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 5), steel), st = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.35, 0.12), rib); bar.position.y = 0.55; st.position.y = -0.05; gun.add(bar, st); gun.position.set(x, 0.75, z); gun.rotation.set(0.25, 0, r); old.add(gun); } // rifles leaning on the gunwale
    for (const [x, z] of [[-0.82, -2.2], [0.8, 0.4]]) { const dao = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.62, 0.1), steel); dao.position.set(x, 0.95, z); dao.rotation.z = x > 0 ? -0.4 : 0.4; old.add(dao); } // ramdao blades
    const eng = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.6), rust); eng.position.set(0, 0.75, 4.0); const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 5), rust); shaft.rotation.x = 1.15; shaft.position.set(0, 0.35, 4.9); old.add(eng, shaft); // smoky shallow engine
    const men = []; g.userData.foe = true; // life.js: these men threaten, they do not greet
    for (const [px, pz] of [[0, -2.4], [-0.36, 0.1], [0.2, 4.0]]) { const f = new THREE.Group(); f.position.set(px, 0.35, pz); f.rotation.y = Math.PI; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 1.1, 8), cloth); b.position.y = 0.55; const hd = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), cloth); hd.position.y = 1.2; f.add(b, hd); g.add(f); men.push(f); }
    // Shawon's cast: Monir Joldossu at the bow, the young pirate at the stern (mission.js swaps the stand-ins when the models are parsed)
    window.missionCast && (window.missionCast(men[0], 'monir'), window.missionCast(men[1], 'crew3'), window.missionCast(men[2], 'pcrew')); // Dec 23: no stand-in among them
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.7, 5), rib); pole.position.set(-0.55, 1.35, -3.3); pole.rotation.z = 0.12; old.add(pole); // burning mashal at the bow
    const flame = new THREE.Group(); flame.position.set(-0.65, 2.42, -3.3); { const F = makeFire(THREE, 1.25); F.position.set(-0.65, 2.18, -3.3); g.add(F); const rag = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshStandardMaterial({ color: '#22170f', roughness: 1 })); rag.scale.y = 1.4; rag.position.set(-0.64, 2.2, -3.3); g.add(rag); } // a real burning rag head (fire.js); flame stays as a handle for anim()
    const fglow = glowSprite(3.4, 0.95, '#ff6a2a'); fglow.position.copy(flame.position); g.add(fglow);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.2, 8), new THREE.MeshBasicMaterial({ color: '#ff9a6a' })); glass.position.set(0.3, 1.4, 1.0); old.add(glass);
    const light = new THREE.PointLight('#ff7a3a', 7, 45, 1.3); light.position.set(-0.7, 2.6, -4.3); g.add(light);
    const beamM = (window.softBeam || (m => m))(new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    const beam = new THREE.Group(), cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 34, 40, 6, true).translate(0, -17, 0).rotateX(Math.PI / 2 + 0.06), beamM); beam.add(cone); beam.position.set(0.4, 1.9, -3.5); g.add(beam); // sweeping searchlight
    const lampH = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.22, 10), steel); lampH.rotation.x = Math.PI / 2; beam.add(lampH);
    let wave = null; window.pirateBoat && window.pirateBoat.dress(b => { beam.remove(lampH); beam.add(window.pirateBoat.lamp()); g.remove(old); g.add(b); wave = b.userData.wave; });
    g.traverse(o => o.userData.noGround = true); g.position.y = -60; light.intensity = 0; scene.add(g);
    const anim = (dt, t, mode) => { const fl = 0.8 + 0.2 * Math.sin(t * 23) * Math.sin(t * 7.3); flame.scale.set(fl, 0.8 + 0.4 * fl, fl); fglow.material.opacity = 0.7 + 0.25 * fl; if (light.intensity > 0) light.intensity = 6 + 2 * fl;
      beam.rotation.y = mode === 'caught' ? 0.6 : Math.sin(t * 0.55) * 1.1; beamM.opacity = mode === 'caught' ? 0.05 : 0.17; if (wave) wave(t); else rags.forEach((r, k) => { r.rotation.y = Math.sin(t * 2.6 + k) * 0.5; r.rotation.x = 0.15 + Math.sin(t * 3.4 + k * 2) * 0.12; }); };
    return { g, light, men, anim }; }
  if (!S.beats.pir || S.beats.pir === 1) pirG = buildPirates();

  // ---------- a fisherman's boat coming the other way: he lifts an arm and hails the majhi, the majhi answers ----------
  // Dec 31 (Shawon: "Same person greets majhi 3 times, it feels fake. 1/2 times enough but two different faces"): two boats on the whole way, each its own man, voice, words and lantern.
  // L = the talk: [Bangla, English, seconds, who, voice]; the majhi has the middle line
  const HAILS = [
    { at: 1650, key: 'hail1', cast: 'elder', tone: 'red', net: '#5b6a52', greet: 'wave', L: [['ও মাঝি…! কী খবর, ভালো?', 'O majhi…! What news, all well?', 3.8, 'Jele elder', 'h4'], ['ভালো, ভালো! আপনে কেমন আছেন?', 'Good, good! And how are you?', 2.7, 'Majhi', 'h5'], ['এই তো, আল্লাহর রহমতে ভালোই আছি।', 'Oh, well enough, by God’s mercy.', 3.2, 'Jele elder', 'h6']] },
    { at: 470, key: 'hail3', cast: 'kashem', tone: 'green', net: '#3f5f7a', greet: 'beckon', L: [['কে যায়…? আরে, মাঝি ভাই নাকি!', 'Who goes there…? Ah, is it you, majhi bhai!', 3.1, 'Jele', 'h7'], ['হ ভাই! মধু লইয়া বাজারে যাই।', 'Yes, brother! Taking honey to the bazar.', 2.5, 'Majhi', 'h8'], ['আইচ্ছা! সাবধানে যাইও, ভাই!', 'All right! Go safely, brother!', 3.0, 'Jele', 'h9']] }]; let friend = null;
  function makeFriend(d, empty, H) { const fd = d - (empty ? 48 : 62); if (fd < 15) return null; { const a0 = at(fd), [qx, qz] = L(a0[0], a0[1]); if (!inTile(qx, qz)) return false; } /* not on this tile yet: try again a little later */ const g = new THREE.Group(), wood = lam({ color: '#3a2a1c' }), skin = lam({ color: '#7a4e33' }), cloth = lam({ color: '#cfc4a8' }), net = lam({ color: H ? H.net : '#5b6a52' });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.42, 5.2), wood); hull.position.y = 0.05; g.add(hull);
    for (const sz of [-1, 1]) { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.5, 4).rotateX(-sz * Math.PI / 2).rotateZ(Math.PI / 4), wood); tip.position.set(0, 0.16, sz * -3.2); tip.rotation.x = sz * 0.22; tip.scale.y = 0.42; g.add(tip); }
    const pile = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), net); pile.scale.set(1, 0.5, 1.3); pile.position.set(0, 0.4, -1.1); g.add(pile);
    const man = new THREE.Group(); man.position.set(0, 0.28, 1.5); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.95, 8), cloth); body.position.y = 0.5; const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), skin); head.position.y = 1.12;
    const arm = new THREE.Group(); arm.position.set(0.2, 0.9, 0); const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.6, 6), skin); fore.position.y = -0.3; arm.add(fore); man.add(body, head, arm); g.add(man); man.visible = !empty; if (H) { man.userData.life = { greet: H.greet }; window.missionCast && window.missionCast(man, H.cast); preload && preload(H.L.map(l => l[4])); }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 5), wood); pole.position.set(0, 0.8, -2.2); const glass = new THREE.Group(), HL = makeHurricane(THREE, { tone: H ? H.tone : 'tin', rust: 0.6 }); HL.g.scale.setScalar(1.3); HL.g.position.y = -0.18; glass.add(HL.g); glass.position.set(0, 1.35, -2.2); { const hk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.25, 4), wood); hk.position.set(0, 1.42, -2.2); g.add(hk); } pole.scale.y = 0.9; const gl = glowSprite(2.6, 0.85); gl.position.copy(glass.position); g.add(pole, glass, gl);
    g.traverse(o => o.userData.noGround = true); g.position.y = -60; scene.add(g); return { g, arm, man, hullParts: g.children.slice(0, 3), d: fd, t: 0, placed: false }; }
  function updateFriend(dt, B, d, env) { const f = friend; f.t += dt; f.d += 2.3 * dt; const a = at(f.d), b = at(f.d + 6); let [px, pz] = centre(...L(a[0], a[1]), 20); const [bx, bz] = centre(...L(b[0], b[1]), 20);
    let ux = bx - px, uz = bz - pz; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul; if (f.sgn == null) f.sgn = bankD(px - uz * 3.4, pz + ux * 3.4) < bankD(px + uz * 3.4, pz - ux * 3.4) ? 1 : -1; // Dec 20 (Shawon: the boat "feels like jumping"): pick ONE side and keep it
    for (const off of [3.4, 2.4, 1.4, 0]) { const qx = px - uz * off * f.sgn, qz = pz + ux * off * f.sgn; if (off === 0 || bankD(qx, qz) < -1.6) { px = qx; pz = qz; break; } } // narrows toward the middle instead of hopping sides
    const gp = f.g.position; if (!f.placed) { gp.x = px; gp.z = pz; f.placed = true; f.hd = Math.atan2(-ux, -uz); f.tx = px; f.tz = pz; }
    // the target itself is smoothed, then the boat glides after it, and the heading follows the way it actually moves: no hops, no snaps
    const kt = Math.min(1, dt * 0.8); f.tx += (px - f.tx) * kt; f.tz += (pz - f.tz) * kt; const k = Math.min(1, dt * 1.2), ox = gp.x, oz = gp.z; gp.x += (f.tx - gp.x) * k; gp.z += (f.tz - gp.z) * k;
    gp.y = env.tide + Math.sin(env.t * 1.1) * 0.03; const mvx = gp.x - ox, mvz = gp.z - oz; if (Math.hypot(mvx, mvz) > 0.3 * dt) { let dh = Math.atan2(-mvx, -mvz) - f.hd; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); f.hd += dh * Math.min(1, dt * 1.4); }
    f.g.rotation.y = f.hd; f.g.rotation.z = Math.sin(env.t * 0.9 + 1) * 0.02;
    const dd = Math.hypot(B.x - gp.x, B.z - gp.z); window._hail = f; // for the test kit
    if (dd < 30 && !f.h) { f.h = 1; f.ht = 0; B_[f.key] = 1; save(); for (const l of f.H.L) say(...l); } // each line is spoken when it is shown, so nobody talks over the other
    if (!f.real && window.boatModel) { const m = window.boatModel(); if (m) { f.real = m; for (const o of f.hullParts) o.visible = false; f.g.add(m); } } // the Meshy community boat replaces the box hull
    // Dec 23 (Shawon: "standing reverse"): the bow is -z and the people models look along +z. He looks over the bow, and turns to the majhi as he comes near, all the way past
    if (f.man && !f.h && f.man.userData.real) f.man.userData.real.play('idle', 0.4);
    if (f.man) { const w = f.man.getWorldPosition(new THREE.Vector3()), want = dd < 45 ? Math.atan2(B.x - w.x, B.z - w.z) - f.hd : Math.PI; f.my = f.my ?? Math.PI; const dy = Math.atan2(Math.sin(want - f.my), Math.cos(want - f.my)); f.my += dy * Math.min(1, dt * 2.5); f.man.rotation.y = f.my; }
    if (f.h) { f.ht += dt; const RR = f.man && f.man.userData.real, L = f.H.L, t1 = L[0][2], t2 = t1 + L[1][2], t3 = t2 + L[2][2]; if (RR) RR.play(f.ht < t1 || (f.ht > t2 && f.ht < t3) ? 'talk' : 'idle', 0.4); // he listens while the majhi answers
      f.arm.rotation.z = f.ht < 4.5 ? 2.5 + Math.sin(f.ht * 7) * 0.35 : Math.max(0, 2.5 - (f.ht - 4.5) * 3); if (f.ht > t1 && !f.mw) { f.mw = 1; window.majhiWave && window.majhiWave(); } }
    if (f.d > d + 75 || f.t > 90 || !inTile(gp.x, gp.z)) { if (!f.h && f.d > d + 30) { B_[f.key] = 1; save(); } scene.remove(f.g); friend = null; } }

  function setLamp(off) { lampOff = off; S.lampOff = off; save(); }

  function update(dt, B, spd, d, env) {
    hint = null; alarm = null; force = null; lastTide = env.tide; if (d == null) return; lastD = d; lastB = B;
    const mx = B.x + OX, mz = B.z + OZ;
    // she is why it missed: a moment after the tiger sails over, Bonbibi's light shows in the trees
    if (bbAfter > 0 && (bbAfter -= dt) <= 0 && !gl) { const g_ = makeGlimpse(d + 40, 1) || makeGlimpse(d + 40, -1); if (g_) { gl = g_; sfx.chime && sfx.chime(); } }
    // a river dolphin rolls beside the boat in the calm after the squall: twice, a breath each time
    if (dolT > 0 && (dolT -= dt) <= 0) { const fx = -Math.sin(B.psi), fz = -Math.cos(B.psi); for (const sgn of [1, -1]) { const x = B.x + fx * 9 + fz * 6 * sgn, z = B.z + fz * 9 - fx * 6 * sgn; if (bankD(x, z) < -3) { const W = window._shushuk; if (W && W.ready) W.show(x - fx * 4, z - fz * 4, fx, fz, { times: 2 }); else for (let i = 0; i < 2; i++) { fishJump(x + fx * i * 5, z + fz * i * 5, B.psi + Math.PI, i * 2.3, 7.5); const J = jumps[jumps.length - 1]; J.h = 0.55; J.len = 3.2; J.dur = 1.5; J.f.material = dolMat; } break; } } }
    // an empty fishing boat adrift by the bank, its lantern still burning, just before the tiger's reach
    if (!B_.drift && !ghost && d < T_TIGER[0] + 75 && d > T_TIGER[0] + 25) { const f = makeFriend(d, true); if (f) { ghost = f; B_.drift = 1; save(); const a = at(f.d); let [x, z] = centre(...L(a[0], a[1]), 20); const [nx, nz] = bankN(x, z); for (let k = 0; k < 60 && bankD(x, z) < -3.2; k++) { x += nx * 0.4; z += nz * 0.4; } f.g.position.set(x, 0, z); f.g.rotation.y = Math.random() * 6; } else if (f === null) { B_.drift = 1; save(); } }
    if (ghost) { const gp = ghost.g.position, dd = Math.hypot(B.x - gp.x, B.z - gp.z); gp.y = env.tide + Math.sin(env.t * 0.9) * 0.05; ghost.g.rotation.y += dt * 0.05; ghost.g.rotation.z = Math.sin(env.t * 0.7) * 0.05;
      if (dd < 30 && !ghost.seen) { ghost.seen = true; sfx.creak && sfx.creak(0.8); } if (ghost.seen && dd > 75) { scene.remove(ghost.g); ghost = null; } }
    for (const h of HAILS) if (!B_[h.key] && d < h.at + 220 && d > h.at - 110 && ((!window.castReady || window.castReady(h.cast)) || d < h.at - 70) && !friend && !pir && d < h.at) { // his model is fetched ahead, and the boat waits for it: a stand-in never comes by
       const f = makeFriend(d, false, h); if (f) { friend = f; f.key = h.key; f.H = h; } else if (f === null) { B_[h.key] = 1; save(); } }
    if (friend) updateFriend(dt, B, d, env);
    // ---- tiger: the forest goes silent, two eyes keep pace with you along the bank, then it turns back on its own
    if (!B_.tiger && d < T_TIGER[0] && d > T_TIGER[1]) { B_.tiger = 1; B_.tigT = 0; save(); sfx.hush && sfx.hush(true); }
    if (B_.tiger === 1 || B_.tiger === 2) { B_.tigT = (B_.tigT || 0) + dt; const bd = bankD(B.x, B.z);
      const leaving = !(eyes && eyes.atk) && (B_.tiger === 2 || B_.tigT > 54 || d < T_TIGER[1]);
      // the build-up: silence -> a deer's alarm call, twice -> wet pugmarks on the mud in the lantern light -> only then the eyes
      if (B_.tigT > 5 && !B_.al1) { B_.al1 = 1; sfx.alarm && sfx.alarm(-0.6, 0.7); }
      if (B_.tigT > 9.5 && !B_.al2) { B_.al2 = 1; sfx.alarm && sfx.alarm(0.5, 1); }
      if (B_.tigT > 11 && !pugs && !B_.pug) { B_.pug = 1; pugs = makePugs(B); }
      if (!eyes && !leaving && B_.tigT > 16) { const p = bankAhead(B, 12, 0.9); eyes = makeEyes(p[0], p[1]); }
      if (eyes && eyes.atk) { if (updateAttack(eyes, dt, B, env)) { B_.tiger = 2; save(); } }
      else if (eyes) { // follow: a point on the nearer bank, a little behind the boat
        if ((eyes.re = (eyes.re || 0) - dt) < 0 && !leaving) { eyes.re = 0.25; let [tx, tz, nx, nz] = bankAhead(B, 10, 0.9); tx += nx * 0.6; tz += nz * 0.6; // out on the mud at the forest edge, ahead of the bow: seen without turning the view
          if (bankD(tx, tz) > 0.6) { if (Math.hypot(tx - eyes.ex, tz - eyes.ez) > 22) { eyes.fade = 1; eyes.jx = tx; eyes.jz = tz; } else { eyes.tx = tx; eyes.tz = tz; } } }
        if (eyes.tx != null && !eyes.fade) { const dx = eyes.tx - eyes.ex, dz = eyes.tz - eyes.ez, l = Math.hypot(dx, dz), st = Math.min(l, 6.5 * dt); if (l > 0.01) { eyes.ex += dx / l * st; eyes.ez += dz / l * st; } }
        if (leaving && eyes.f > 0) { const [nx, nz] = bankN(eyes.ex, eyes.ez); eyes.ex += nx * 1.6 * dt; eyes.ez += nz * 1.6 * dt; } // turns away into the forest
        animTiger(eyes, dt, B, env, leaving);
        const dd = Math.hypot(eyes.ex - B.x, eyes.ez - B.z); let vis = Math.max(0, Math.min(1, (38 - dd) / 12)) * (Math.sin(env.t * 0.9) > -0.9 ? 1 : 0);
        if (eyes.fade) { eyes.f = Math.max(0, (eyes.f ?? 1) - dt * 1.5); if (eyes.f === 0) { eyes.ex = eyes.jx; eyes.ez = eyes.jz; eyes.tx = null; eyes.fade = 0; } } else eyes.f = Math.min(1, (eyes.f ?? 0) + dt * (leaving ? -0.35 : 0.7));
        eyes.m.opacity = vis * Math.max(0, eyes.f); const bodyO = Math.max(0, eyes.f) * Math.max(0, Math.min(1, (45 - dd) / 12)); bodyOp(eyes, bodyO);
        if (bodyO > 0.5 && !eyes.heard) { eyes.heard = true; nearT < 3 && sfx.growl && sfx.growl(sideOf(eyes.ex, eyes.ez, B)); } // a growl from its side of the river tells where to look
        if ((eyes.ru = (eyes.ru ?? 2) - dt) < 0) { eyes.ru = leaving ? 3 : 1.6 + Math.random() * 2.5; const rx = Math.cos(B.psi), rz = -Math.sin(B.psi), pan = ((eyes.ex - B.x) * rx + (eyes.ez - B.z) * rz) / Math.max(4, dd); sfx.rustle && sfx.rustle(pan, Math.max(0.15, 1 - dd / 40) * (leaving ? 0.5 : 1)); }
        if (leaving && eyes.f <= 0.01) { scene.remove(eyes.g); eyes = null; } }
      if (!leaving) { if (bd > -3.5) { nearT += dt; if (nearT > 1.5 && !B_.growl) { B_.growl = 1; sfx.growl && sfx.growl(eyes ? sideOf(eyes.ex, eyes.ez, B) : 0); sayV(SAY.eyes, 3.5); } if (nearT > 3.5 && eyes && !eyes.atk && eyes.f > 0.5 && !B_.stalkLeap) { nearT = 0; B_.stalkLeap = 1; startAttack(eyes, B); } } else nearT = Math.max(0, nearT - dt * 0.5); }
      else if (!eyes) { const lunged = B_.tiger === 2; B_.tiger = 3; save(); if (pugs) { scene.remove(pugs.g); pugs = null; } sfx.hush && sfx.hush(false); sayV((lunged ? SAY.tigerGone : SAY.tigerLeft), 4); reliefT = 10; } }
    // ---- squall: gusts push the boat sideways, lightning and thunder
    if (!B_.storm && d < T_STORM[0]) { B_.storm = 1; B_.boltN = 0; save(); sayV(SAY.storm, 4); sfx.storm && sfx.storm(true); B_.boltT = 2; }
    if (B_.storm === 1) {
      if ((B_.boltN || 0) >= 1 && !B_.blow) { B_.blow = 1; save(); blowT = 6.5; setLamp(true); say('বাতি নিভে গেল!', 'The lantern!', 2, 'Majhi'); voice && voice('h3'); } // a gust takes the lantern: black until the next flash, then he gets it lit again
      if (blowT > 0 && (blowT -= dt) <= 0 && lampOff) { setLamp(false); sfx.plop && sfx.plop(0.3); }
      if (d < T_STORM[1]) { B_.storm = 2; save(); sfx.storm && sfx.storm(false); sayV(SAY.stormEnd, 3); reliefT = 8; dolT = 7; if (blowT > 0 && lampOff) setLamp(false); blowT = 0; }
      else { const a = env.t * 0.06 + 1.3, g = 0.55 + 0.45 * Math.sin(env.t * 0.9) * Math.sin(env.t * 0.37 + 1); force = [Math.sin(a) * 1.15 * g, Math.cos(a) * 1.15 * g];
        
        // the tiger in the lightning: before the 2nd and 4th bolts a spot on the bank ahead is chosen; the flash shows a tiger standing there; the next flash, nothing
        const tigerBolt = (B_.boltN || 0) + 1 === 2 || (B_.boltN || 0) + 1 === 4;
        if (tigerBolt && B_.boltT < 1.6 && !ltSpot) { const q = at(d - 28); let [qx, qz] = L(q[0], q[1]); const [nx, nz] = bankN(qx, qz); for (let k = 0; k < 60 && bankD(qx, qz) < 0.4; k++) { qx += nx * 0.5; qz += nz * 0.5; } ltSpot = [qx, qz]; }
        if ((B_.boltT -= dt) < 0) { B_.boltT = 5 + Math.random() * 7; B_.boltN = (B_.boltN || 0) + 1; ui.bolt && ui.bolt(); sfx.thunder && sfx.thunder(0.6 + Math.random() * 1.4);
          if (ltSpot) { if (!ltTiger) ltTiger = makeEyes(ltSpot[0], ltSpot[1]); const T = ltTiger; T.ex = T.px = ltSpot[0]; T.ez = T.pz = ltSpot[1]; T.g.position.set(T.ex, groundY(T.ex, T.ez), T.ez); T.yaw = Math.atan2(-(B.x - T.ex), -(B.z - T.ez)); T.g.rotation.set(0, T.yaw, 0); T.show = 1.2; ltSpot = null; }
          else if (ltTiger) ltTiger.show = 0; } } }
    if (ltTiger) { const T = ltTiger; T.show = Math.max(0, (T.show || 0) - dt); if (T.real) tAnim(T, dt, 'cat_idle2'); const o = T.show > 0.9 ? 1 : T.show * 0.6; for (const mm of T.mats) { mm.opacity = Math.min(1, o * 1.1); if (mm.emissiveIntensity !== undefined) mm.emissiveIntensity = 0.16 + (T.show > 0.9 ? 1.2 : 0); } T.m.opacity = T.show > 0 ? 1 : 0; T.g.visible = T.show > 0; // eyes stay a moment longer in the dark
      if (B_.storm === 2 && T.show <= 0) { scene.remove(T.g); ltTiger = null; } }
    // ---- crocodile
    if (!B_.croc && d < T_CROC + 60) { const p = at(T_CROC); const [wx, wz] = L(p[0], p[1]); if (inTile(wx, wz)) { const [cx, cz] = centre(wx, wz); croc = makeCroc(cx, cz); B_.croc = 1; save(); } }
    if (B_.croc === 1 && !croc) B_.croc = 0; // tile reloaded before it was met: spawn again
    if (croc) { const c = croc, dx = B.x - c.g.position.x, dz = B.z - c.g.position.z, dd = Math.hypot(dx, dz); c.t += dt; if (c.mode !== 'gone') c.g.position.y = env.tide - 0.12 + Math.sin(env.t * 1.3) * 0.02;
      // two eyes at the waterline -> they sink -> a line of bubbles comes for the boat -> a bump under the hull -> it surfaces alongside:
      // strike the water with the oar (two strokes) and it goes; do nothing and its tail takes a pot
      if (c.real) { c.at += dt; const m = c.mode; c.real.pose(c.at, m === 'under' ? 0.32 : m === 'beside' ? 0.4 : m === 'gone' ? 0.3 : 0.06, m === 'under' ? 7 : m === 'beside' ? 9 : m === 'gone' ? 6 : 1.2, m === 'beside' ? 0.3 + 0.25 * Math.max(0, Math.sin(c.at * 3)) : 0); }
      if (c.mode === 'log') { c.g.rotation.y += dt * 0.03; if (dd < 34 && !c.f1) { c.f1 = true; sfx.hiss && sfx.hiss(0.5); }
        if (dd < 24) { c.mode = 'sink'; c.t = 0; sayV(SAY.log, 2.5); sfx.plop && sfx.plop(0.8); ring(c.g.position.x, c.g.position.z, env.tide); } }
      else if (c.mode === 'sink') { c.dep = Math.min(0.9, (c.dep || 0) + dt * 0.7); c.g.position.y -= c.dep; if (c.t > 1.4) { c.mode = 'under'; c.t = 0; } }
      else if (c.mode === 'under') { c.g.position.y -= 0.9; const sp = 3.3; c.g.position.x += dx / dd * sp * dt; c.g.position.z += dz / dd * sp * dt; c.g.rotation.y = Math.atan2(-dx, -dz);
        if ((c.bub = (c.bub || 0) - dt) < 0) { c.bub = 0.32; ring(c.g.position.x + (Math.random() - 0.5) * 0.5, c.g.position.z + (Math.random() - 0.5) * 0.5, env.tide); if (Math.random() < 0.4) sfx.plop && sfx.plop(Math.max(0.1, 0.6 - dd / 40)); }
        if (dd < 2.8) { c.mode = 'beside'; c.t = 0; c.slaps = 0; c.side = Math.random() < 0.5 ? 1 : -1; sfx.bump && sfx.bump(0.9); B.r = (B.r || 0) + 0.12 * c.side; B.vx *= 0.6; B.vz *= 0.6; sfx.splash && sfx.splash(1); }
        else if (c.t > 26 || dd > 55) { c.mode = 'gone'; } }
      else if (c.mode === 'beside') { hint = 'Strike the water · W'; window._watch = { label: 'Strike the water!', p: c.slaps / 2, txt: c.slaps + '/2', hi: true }; const fx = -Math.sin(B.psi), fz = -Math.cos(B.psi), tx = B.x + fz * 2.3 * c.side + fx * 0.5, tz = B.z - fx * 2.3 * c.side + fz * 0.5, k = Math.min(1, dt * 4);
        c.g.position.x += (tx - c.g.position.x) * k; c.g.position.z += (tz - c.g.position.z) * k; c.g.rotation.y = B.psi + Math.sin(env.t * 5) * 0.25; c.g.rotation.z = Math.sin(env.t * 7) * 0.12;
        if (c.slaps >= 2) { c.mode = 'gone'; sfx.splash && sfx.splash(1.3); for (let q = 0; q < 4; q++) ring(c.g.position.x + (Math.random() - 0.5) * 2, c.g.position.z + (Math.random() - 0.5) * 2, env.tide); reliefT = 8; }
        else if (c.t > 4.5) { c.mode = 'gone'; sfx.splash && sfx.splash(1.2); sfx.bump && sfx.bump(1); ui.flash(); loseHoney(1, SAY.crocHit, true); B.vx -= fz * c.side * 1.6; B.vz += fx * c.side * 1.6; B.r += 0.25; } }
      else { c.g.position.y -= dt * 0.6; if (c.g.position.y < env.tide - 2) { scene.remove(c.g); croc = null; B_.croc = 2; save(); reliefT = 8; } } }
    // ---- crocodile pool: 6 crocs lie hidden across the channel; near the boat they surface (hiss), and close in front they lunge.
    // A hit shoves the boat off its line and swings the bow; a hard one can crack a pot (at most 2 in the pool). Weave between them.
    if (B_.pool === 1 && !pool) B_.pool = 0; // reloaded mid-pool: lay it again
    if (!B_.pool && (B_.croc === 2 || d < T_POOL[0] - 5) && d < T_POOL[0] + 40 && d > T_POOL[1]) { pool = []; for (let k = 0; k < 6; k++) { const dd0 = T_POOL[0] - 6 - k * ((T_POOL[0] - T_POOL[1]) / 6), a = at(dd0), b = at(dd0 - 6); const [ax, az] = L(a[0], a[1]), [bx, bz] = L(b[0], b[1]); if (!inTile(ax, az)) continue;
        const [cx, cz] = centre(ax, az); let ux = bx - ax, uz = bz - az; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul; const sg = k % 2 ? 1 : -1; let px = cx, pz = cz; for (let o = 4.5; o > 0.5; o -= 0.5) { const qx = cx - uz * o * sg, qz = cz + ux * o * sg; if (bankD(qx, qz) < -1.5) { px = qx; pz = qz; break; } }
        const c = makeCroc(px, pz); c.mode = 'hid'; c.g.visible = false; c.g.rotation.y = Math.atan2(-(cx - px) - ux * 2, -(cz - pz) - uz * 2); pool.push(c); }
      B_.pool = 1; save(); poolCr = 0; }
    if (pool) { let live = 0; for (const c of pool) { if (c.mode === 'done') continue; live++; const dx = B.x - c.g.position.x, dz = B.z - c.g.position.z, dd = Math.hypot(dx, dz); c.t += dt;
        if (c.real) { c.at += dt; const m = c.mode; c.real.pose(c.at, m === 'lunge' ? 0.45 : m === 'up' ? 0.1 : 0.25, m === 'lunge' ? 10 : 1.5, m === 'lunge' ? 0.55 : m === 'up' && dd < 12 ? 0.2 : 0); }
        const fwd = (-Math.sin(B.psi)) * (-dx) + (-Math.cos(B.psi)) * (-dz); // >0: the croc is ahead of the bow
        if (c.mode === 'hid') { c.g.position.y = env.tide - 1.6; if (dd < 30) { c.mode = 'rise'; c.t = 0; c.g.visible = true; ring(c.g.position.x, c.g.position.z, env.tide); if (!poolSaid) { poolSaid = 1; sayV(SAY.log, 2.2); } sfx.hiss && sfx.hiss(Math.max(0.3, 1 - dd / 35)); } }
        else if (c.mode === 'rise') { const u = Math.min(1, c.t / 1.6); c.g.position.y = env.tide - 1.6 + (1.48) * u; if ((c.bub = (c.bub || 0) - dt) < 0) { c.bub = 0.25; ring(c.g.position.x + (Math.random() - 0.5), c.g.position.z + (Math.random() - 0.5), env.tide); } if (u >= 1) { c.mode = 'up'; c.t = 0; } }
        else if (c.mode === 'up') { c.g.position.y = env.tide - 0.12 + Math.sin(env.t * 1.3 + c.x) * 0.02; const want = Math.atan2(-dx, -dz); let da = want - c.g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); c.g.rotation.y += da * Math.min(1, dt * 1.2);
          if (dd < 8.5 && fwd > -1 && c.t > 0.6 && !(c.tries >= 2)) { c.mode = 'lunge'; c.t = 0; c.tries = (c.tries || 0) + 1; c.lx = dx / dd; c.lz = dz / dd; sfx.bellow && sfx.bellow(1); sfx.splash && sfx.splash(0.9); }
          else if (dd > 45 && fwd < 0) c.mode = 'sink'; }
        else if (c.mode === 'lunge') { const sp = c.t < 0.9 ? 6.2 : 0; c.g.position.x += c.lx * sp * dt; c.g.position.z += c.lz * sp * dt; c.g.rotation.y = Math.atan2(-c.lx, -c.lz); c.g.position.y = env.tide - 0.05 + Math.sin(Math.min(1, c.t / 0.9) * Math.PI) * 0.35;
          if ((c.bub = (c.bub || 0) - dt) < 0) { c.bub = 0.12; ring(c.g.position.x, c.g.position.z, env.tide); }
          if (dd < 2.4) { // the strike: the boat is knocked off its line
            const side = (c.lx * Math.cos(B.psi) - c.lz * Math.sin(B.psi)) > 0 ? 1 : -1; B.vx += c.lx * 2.6; B.vz += c.lz * 2.6; B.r = (B.r || 0) + side * 0.4; B.vx *= 0.75; B.vz *= 0.75;
            sfx.bump && sfx.bump(1.3); sfx.splash && sfx.splash(1.4); sfx.bellow && sfx.bellow(0.7); ui.flash(); for (let q = 0; q < 5; q++) ring(B.x + (Math.random() - 0.5) * 3, B.z + (Math.random() - 0.5) * 3, env.tide);
            if (poolCr < 2 && Math.random() < 0.45) { poolCr++; loseHoney(1, SAY.crocHit, true); }
            c.mode = 'sink'; c.t = 0; }
          else if (c.t > 1.6) { c.mode = 'up'; c.t = 0; } }
        else if (c.mode === 'sink') { c.g.position.y -= dt * 0.8; if (c.g.position.y < env.tide - 1.8) { c.mode = 'done'; scene.remove(c.g); } } }
      if (!live || d < T_POOL[1] - 40) { pool.forEach(c => scene.remove(c.g)); pool = null; B_.pool = 2; save(); reliefT = 8; } }
    // ---- pirates
    if (!B_.pir && d < T_PIRATE) { pir = makePirates(); pir.d = Math.max(30, d - 75); B_.pir = 1; save(); sayV(SAY.pirates, 6); }
    if (B_.pir === 1 && !pir) { pir = makePirates(); pir.d = Math.max(30, d - 75); }
    if (pir) { const p = pir; p.t += dt;
      let px, pz;
      if (p.mode === 'search' || p.mode === 'leave') { p.d += (p.mode === 'leave' ? 3.2 : 2.8) * dt; const a = at(p.d), b = at(p.d + 6); [px, pz] = centre(...L(a[0], a[1]), 20); const [bx, bz] = centre(...L(b[0], b[1]), 20);
        const k = Math.min(1, dt * 1.5); p.g.position.x += (px - p.g.position.x) * k; p.g.position.z += (pz - p.g.position.z) * k; p.g.rotation.y = Math.atan2(-(bx - px), -(bz - pz)); }
      const dx = B.x - p.g.position.x, dz = B.z - p.g.position.z, dd = Math.hypot(dx, dz);
      p.g.position.y = env.tide + Math.sin(env.t * 1.1) * 0.04; p.anim && p.anim(dt, env.t, p.mode);
      if (p.mode === 'search') { hint = lampOff ? null : 'Lantern · L'; if (dd < 90 && !lampOff) alarm = { lamp: true, eng: false };
        const seeR = lampOff ? (spd < 1.2 ? 6 : 15) : 55;
        if (dd < 24 && !p.sp) { p.sp = 1; p.spT = 3.4; say('এই, এদিকে কেউ আছে নাকি?', 'Hey, anyone over here?', 3, 'Joldossu'); voice && voice('p1'); }
        if (p.sp === 1 && (p.spT -= dt) < 0) { p.sp = 2; say('না রে, কিছু দেখি না। চল, সামনে যাই।', 'No, nothing. Come on, move.', 3.2, 'Joldossu'); voice && voice('p2'); }
        if (dd < seeR) { p.mode = 'chase'; p.t = 0; p.sp = 3; say('ওই যে নৌকা! ধর ওরে!', 'There, a boat! Get him!', 2.4, 'Joldossu'); voice && voice('p3'); sayV(SAY.seen, 3); }
        else if (p.d > d + 25) { p.mode = 'leave'; sayV(SAY.passed, 4); reliefT = 10; } }
      else if (p.mode === 'chase') { // Shawon (Dec 20): once seen, the pirates follow. Only the engine WITH the lantern out shakes them off; otherwise they close in and catch him.
        const eng = window.majhiEngineOn && window.majhiEngineOn(), flee = eng && lampOff, sp = flee ? 3.0 : Math.max(3.8, spd + 1.0);
        window._watch = { label: 'Lose them', p: dd / 55, txt: Math.round(dd) + ' m', hi: !flee || dd < 15 }; hint = flee ? null : !lampOff ? 'Lantern · L   Engine · Shift' : 'Engine · Shift'; alarm = flee ? null : { lamp: !lampOff, eng: !eng };
        p.g.position.x += dx / dd * sp * dt; p.g.position.z += dz / dd * sp * dt; p.g.rotation.y = Math.atan2(-dx, -dz);
        if (dd < 4.5) { p.mode = 'caught'; p.robbed = true; p.t = 0; p.d = d + 10; hint = null; if (caught) caught(p); else { p.mode = 'leave'; p.d = d + 10; sfx.bump && sfx.bump(0.8); ui.flash(); loseHoney(3, SAY.robbed); reliefT = 6; } }
        else if ((flee && dd > 55) || d < 110) { p.mode = 'leave'; p.d = d + 30; sayV(SAY.lost, 3); reliefT = 8; } }
      else if (p.mode === 'caught') { p.light.intensity = 7; }
      else if (p.mode === 'leave' && (dd > 80 || p.t > 25)) { p.g.position.y = -60; p.light.intensity = 0; pir = null; B_.pir = 2; save(); } }
    // ---- shrine, fish, and the music that follows the story
    updateShrine(dt, B, d, env); updateFlies(dt, B, d, env);
    crane += (craneWant - crane) * Math.min(1, dt * 0.4); craneWant = 0;
    reliefT -= dt; let sc = reliefT > 0 ? 'relief' : 'calm'; if (fly && fly.inside) sc = 'wonder'; if (d < 150 && sc === 'calm') sc = 'wonder'; // dawn and the bazar
    if (B_.storm === 1) sc = 'storm';
    if ((B_.tiger === 1 || B_.tiger === 2) && eyes) sc = nearT > 0.6 || B_.tiger === 2 ? 'danger' : 'tense';
    { const bt = updateBankTiger(dt, B, d, env, B_.tiger === 1 || B_.tiger === 2); if (bt) sc = bt; }
    if ((B_.tiger === 1 || B_.tiger === 2) && eyes && eyes.atk) sc = 'danger';
    if (croc) { const cd = Math.hypot(B.x - croc.g.position.x, B.z - croc.g.position.z); if (croc.mode === 'beside') sc = 'danger'; else if (croc.mode !== 'gone' && cd < 50) sc = 'tense'; }
    if (pool) sc = pool.some(c => c.mode === 'lunge') ? 'danger' : 'tense';
    if (pir) sc = pir.mode === 'caught' ? 'caught' : pir.mode === 'chase' ? 'danger' : pir.mode === 'search' || pir.robbed ? 'tense' : sc; // Dec 25: from the catch until they are gone with the honey the music stays dark (it used to fall back to the calm flute at once)
    if (sc !== scn) { scn = sc; sfx.scene && sfx.scene(sc); }
    if (sc === 'calm' && window._shushuk) window._shushuk.tick(dt, B);
    updateFish(dt, B, env, sc === 'calm' || sc === 'relief' || sc === 'wonder');
  }
    let lastD = 0, lastB = { x: 0, z: 0 }; const debug = () => 'd ' + Math.round(lastD) + ' · route ' + route.length + ' · shrine ' + (shrine ? Math.round(Math.hypot(shrine.wx - lastB.x, shrine.wz - lastB.z)) + ' m' : (B_.shrine === 2 ? 'done' : 'none')) + ' · bonbibi ' + (gl ? gl.mode + ' ' + Math.round(gl.Bb.op * 100) + '% at ' + Math.round(Math.hypot(gl.Bb.g.position.x - lastB.x, gl.Bb.g.position.z - lastB.z)) + ' m, inland ' + bankD(gl.Bb.g.position.x, gl.Bb.g.position.z).toFixed(1) : (B_.bb1 ? 'seen1' : '-') + (B_.bb2 ? ' seen2' : '')) + ' · tiger ' + (B_.tiger || 0) + (eyes ? ' f' + (eyes.f || 0).toFixed(1) : '') + ' · flies ' + (fly ? 'on' : B_.flies || 0);
  // Dec 20 (Shawon): the firefly reach is there on every trip, mission or not. Free roaming runs only this part of the journey.
  function free(dt, B, d, env) { if (window._shushuk) window._shushuk.tick(dt, B); if (d == null) return; updateFlies(dt, B, d, env, true); if (fly && fly.inside && scn !== 'wonder') { scn = 'wonder'; sfx.scene && sfx.scene('wonder'); } else if (!(fly && fly.inside) && scn === 'wonder') { scn = 'calm'; sfx.scene && sfx.scene('calm'); } }
  return { free, _catchNow() { pir = makePirates(); pir.d = 500; pir.mode = 'caught'; B_.pir = 1; caught && caught(pir); }, update, debug, stroke() { if (croc && croc.mode === 'beside') { croc.slaps++; sfx.splash && sfx.splash(0.9); ring(croc.g.position.x, croc.g.position.z, lastTide); } }, get crane() { return crane; }, get hint() { return hint; }, get alarm() { return alarm; }, get force() { return force; }, get lampOff() { return lampOff; }, lamp(off = !lampOff) { setLamp(off); return lampOff; }, route };
}
