// Mission 15 "ডুবন্ত চর" (Dec 23). A family landed on a sandbank at dawn, their boat drifted off, and now the tide is coming over the sand.
// Nothing is faked: main.js lets the real tide rise (ebb), so the bank shrinks from all sides while the majhi ferries seven people, three at a time.
// Whoever notices their empty boat drifting south can tow it back, and then everyone leaves at once. The goat will not wade: somebody has to fetch it.
import { makeTow } from './tow.js?v=358';
import { seaBoat } from './dublar.js?v=358';
export const C15_LN = {
  b1: ['q_b1', 'Grandmother', 'মাঝি! আমার পোলা আর নাতিরা ভোরে ওই চরে নামছে। জোয়ার আইতেছে, অহনও ফিরে নাই!', 'Majhi! My son and the little ones landed on that sandbank at dawn. The tide’s coming in, and they’re not back!'],
  b2: ['q_b2', 'Grandmother', 'ওই দেখো, কাপড় নাড়তেছে!', 'Look, there! They’re waving a cloth!'],
  b3: ['q_b3', 'Majhi', 'ডরাইয়েন না, নানি। আমি আনতেছি।', 'Don’t be afraid, nani. I’ll bring them.'],
  b4: ['q_b4', 'Father', 'মাঝি! আমাগো নাও ভাইসা গেছে! চর ডুবতেছে!', 'Majhi! Our boat floated away! The char is going under!'],
  b5: ['q_b5', 'Majhi', 'আমার নাওয়ে একবারে তিনজন। কারা আগে যাইবেন?', 'My boat takes three at a time. Who goes first?'],
  b6: ['q_b6', 'Grandfather', 'পোলাপান আগে নেও, বাবা। আমরা সবুর করি।', 'Take the children first, son. We can wait.'],
  b7: ['q_b7', 'Father', 'আমাগো নাওডা ওই দক্ষিণে ভাসতেছে। কেউ যদি টাইনা আনতো!', 'Our boat is drifting there, to the south. If only someone could tow it back!'],
  b8: ['q_b8', 'Grandmother', 'সবাইরে ফিরাইয়া দিলা, বাবা। আল্লাহ তোমার ভালা করুক।', 'You gave me all of them back, son. God bless you.'],
  b9: ['q_b9', 'Child', 'আমার ছাগলডাও আইছে!', 'My goat came too!'],
  b0: ['q_b0', 'Majhi', 'চর ডুবে, চর আবার জাগে। মানুষ গেলে আর ফিরে না, নানি।', 'A char goes under and rises again, nani. People don’t come back.'] };
export const C15_SAY = {
  cmom: ['আয় বাবা, আস্তে আস্তে! হাত ধর!', 'Come, little one, slowly! Hold my hand!', 'Mother'],
  cold: ['ধরো বাবা, পা পিছলায়।', 'Hold me, son, it’s slippery.', 'Grandfather'],
  cwait: ['আমি শ্যাষে যামু। আগে ওগো নেও!', 'I’ll go last. Take them first!', 'Father'],
  cknee: ['পানি হাঁটু পর্যন্ত উঠছে! জলদি!', 'The water’s up to our knees! Hurry!', 'Father'],
  cgoat: ['ছাগলডা ডরাইছে, পানিতে নামে না!', 'The goat’s scared, it won’t go into the water!', 'Father'],
  cgoat2: ['আয়, আয়। আমি ধরছি তোরে।', 'Come, come. I’ve got you.', 'Majhi'],
  cboat: ['আমাগো নাও! আমাগো নাও আনছে!', 'Our boat! They’ve brought our boat!', 'Father'],
  cback: ['আবার আইতেছি! একটু সবুর করেন!', 'I’m coming back! Hold on a little!', 'Majhi'],
  cbye: ['জলদি যাও, মাঝি! ওরা অহনও চরে!', 'Go quickly, majhi! They’re still out there!', 'Mother'] };
for (const k in C15_SAY) C15_SAY[k][3] = 's_' + k;
export const C15_AT = { land: [-92, 1158] };
// the bank: its highest ground, and where each party stands on the first dry morning (map metres)
const TOP = [-297, 1163], POLE = [-298.6, 1161.4], ADRIFT = [-262, 1276], SAFE = 1.2, START = -0.5;
// g: 0 the mother and the two children, 1 the grandparents and a cousin, 2 the father
const FOLK = [['mom', 0, [-288.4, 1166.4], '#b8433a'], ['kid', 0, [-287.5, 1167.6], '#d9a22f'], ['boyb', 0, [-289.4, 1168.2], '#3f7f8f'], ['nana', 1, [-299.6, 1151.6], '#e9e4d6'], ['maroon', 1, [-298.0, 1151.0], '#4f7a4a'], ['villager', 1, [-301.2, 1152.6], '#7a5a3a'], ['gbrown', 2, [-297.4, 1161.2], '#6a4a7a']];
const SEATS = [0.75, -0.35, -1.25], NAMES = ['the mother and the children', 'the grandparents', 'the father'];

export function makeChar15(C) {
  const { THREE, scene, boat, cargo, figure, woman, castWant, clipOf, sfx, ui, runScene, faceShot, majhiShot, headOf, bankD, OX, OZ, site, P, S, go, sayNow, gauge, onFoot } = C, V3 = THREE.Vector3, LN = C15_LN, SAY = C15_SAY, TOW = makeTow(C);
  const floorY = (x, z) => window.standY ? window.standY(x, z) : C.gY(x, z), L = ([x, z]) => [x - OX, z - OZ], lam = o => new THREE.MeshLambertMaterial(o), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const sLand = site(P.nlan, 7, [['nani', ['#e9e4d6', '#8a8578', null], 0, -0.6]], j => C.lampPole(j.g, 0.78, -6.4, 2.9)), J = sLand.j.g, nani = sLand.fs[0];
  const W = (u, d) => { const c = Math.cos(J.rotation.y), s = Math.sin(J.rotation.y); return [J.position.x + u * c + d * s, J.position.z - u * s + d * c]; }, pt = (u, d, h) => () => { const [x, z] = W(u, d); return new V3(x, Math.max(floorY(x, z), 0.2) + h, z); }, at = (mx, mz, y) => () => new V3(mx - OX, y, mz - OZ);
  const mk = (cast, col, par, sit) => { const f = woman && (cast === 'mom' || cast === 'sareew') ? woman(col, '#4a3a5a', cast === 'mom', 1) : figure(col, '#5a4634', null, cast === 'kid' || cast === 'boyb' ? 0.7 : 1); par.add(f); if (cast === 'kid' || cast === 'boyb') f.userData.sitS = 0.68; /* children sat in the boat as big as grown men */ castWant.push(sit ? [f, cast, 1] : [f, cast]); return f; };
  let G = null, pole = null, rag = null, goat = null, live = false, saved = null, tideWas = START; const folk = [], TB = { g: new THREE.Group(), x: 0, z: 0, psi: 0.9, v: 0, st: 'adrift' };
  function build() { if (G) return; G = new THREE.Group(); scene.add(G); TB.g.add(seaBoat(THREE, 2)); TB.g.children[0].scale.setScalar(0.82); scene.add(TB.g);
    FOLK.forEach(([cast, g, p, col], i) => { const f = mk(cast, col, G), s = mk(cast, col, cargo, true), n = FOLK.slice(0, i).filter(a => a[1] === g).length; s.scale.y *= 0.62; s.visible = false; folk.push({ f, s, g, i, n, cast, home: L(p), x: 0, z: 0, st: 'char' }); });
    { const [x, z] = L(POLE), y = floorY(x, z); pole = new THREE.Group(); pole.position.set(x, y, z); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 3.9, 7), lam({ color: '#a08a58' })); p.position.y = 1.75; p.castShadow = true; pole.add(p); rag = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.8, 10, 4).translate(0.75, 0, 0), new THREE.MeshLambertMaterial({ color: '#d42a22', side: THREE.DoubleSide })); rag.position.y = 3.25; pole.add(rag); scene.add(pole); }
    goat = new THREE.Group(); goat.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.6).translate(0, 0.45, 0), lam({ color: '#e6dccb' }))); scene.add(goat); castWant.push([goat, 'goat']); }
  // ---- the water. rise 0..1 is the mission's own clock; everything on the bank follows from it
  const want = q => START + (SAFE - START) * Math.pow(Math.min(1, q.st), 0.75), stage = q => q.st < 0.25 ? 0 : q.st < 0.55 ? 0.45 : 0.85;
  const spot = (o, q) => { const k = stage(q), [tx, tz] = L(TOP), a = o.i * 2.4, r = 0.9 + (o.i % 3) * 0.45; return [o.home[0] + (tx + Math.cos(a) * r - o.home[0]) * k, o.home[1] + (tz + Math.sin(a) * r - o.home[1]) * k]; };
  const left = q => q.g.reduce((s, v, g) => s + (v === 0 ? folk.filter(o => o.g === g).length : 0), 0), over = q => q.g.reduce((s, v, g) => s + (v === 2 ? folk.filter(o => o.g === g).length : 0), 0), aboard = q => q.g.indexOf(1);
  const party = (q, g) => { let x = 0, z = 0, n = 0; for (const o of folk) if (o.g === g) { x += o.x; z += o.z; n++; } return [x / n, z / n]; };
  const face = (o, x, z, k = 1) => { const w = Math.atan2(x - o.x, z - o.z); o.f.rotation.y += wrap(w - o.f.rotation.y) * k; };
  const landAt = o => W([2.4, 1.6, 3.1, -2.2, -3.0, -1.7, 0.7][o.i], [4.4, 5.2, 5.4, 4.6, 5.4, 6.0, 6.4][o.i]);
  // everyone where the state says: on the sand, wading to a boat, seated in one, or home on the bank
  function people(dt, env, q) { const B = boat.position;
    { const rd = folk.filter(o => o.st === 'by'), ST = window._steps; if (rd.length && !folk.some(o => o.st === 'wade') && !ST.busy) { const me = rd.filter(o => o.to === 'me'), tb = rd.filter(o => o.to === 'tb'); // Dec 30: into his boat with the shared steps; into their own boat, farther off, in a moment of darkness
        if (me.length) { me.forEach(o => { o.st = 'in'; sit(o); }); me.forEach(o => { o.st = 'climb'; o.f.visible = true; o.s.visible = false; }); ST.live('board', me.map(o => [o.f, o.s]), () => me.forEach(o => { o.st = 'in'; o.clip = ''; sit(o); }), { wade: 1, slow: 1.2 }); } else ST.cut(() => { tb.forEach(o => { o.st = 'tb'; o.clip = ''; sit(o); }); sfx.splash && sfx.splash(0.3); }); } }
    for (const o of folk) { const st = q.g[o.g]; if (o.st === 'climb' || o.st === 'by' || o.f.userData.held) { if (o.st === 'by') { clipOf(o, 'idle'); o.f.position.y = Math.max(floorY(o.x, o.z), env.tide - 0.75); } continue; } if (o.st === 'wade') { const T = o.to === 'tb' ? TB : { x: B.x, z: B.z }, dx = T.x - o.x, dz = T.z - o.z, d = Math.hypot(dx, dz), v = (o.cast === 'nana' ? 1.6 : 2.1) * dt; o.wt = (o.wt || 0) + dt; if (d > 1.7 && o.wt < 16) { if (o.wt > o.n * 0.5) { o.x += dx / d * v; o.z += dz / d * v; } face(o, T.x, T.z, Math.min(1, dt * 7)); o.f.position.set(o.x, Math.max(floorY(o.x, o.z), env.tide - 0.75), o.z); clipOf(o, 'walking'); if (env.tide > o.f.position.y + 0.1 && (o.ws = (o.ws || 0) - dt) < 0) { o.ws = 0.45; window._water && window._water.step(o.x, o.z, 0.3); if (Math.random() < 0.9) sfx.splash && sfx.splash(0.08); } } else { o.st = 'by'; sfx.splash && sfx.splash(0.2); } continue; }
      if (o.st === 'in' || o.st === 'tb') continue;
      if (o.st === 'land') { clipOf(o, 'idle'); continue; }
      const [x, z] = st === 0 ? spot(o, q) : [o.x, o.z], d = C.walkTo(o, x, z, 1.1, dt); o.f.position.set(o.x, floorY(o.x, o.z), o.z); clipOf(o, d > 0.25 ? 'walking' : 'idle'); if (d <= 0.25) face(o, B.x, B.z, Math.min(1, dt * 1.5)); }
    const w = folk[6], R = w.f.userData.real; if (R) R.arms = w.st === 'char' && Math.hypot(B.x - w.x, B.z - w.z) > 16 && clipOf ? [['RightArm', 'RightForeArm', [-0.25 + Math.sin(env.t * 4.4) * 0.3, 0.95, 0.1]], ['RightForeArm', 'RightHand', [Math.sin(env.t * 4.4) * 0.5, 0.95, 0.1]]] : null; }
  function sit(o) { o.f.visible = o.st === 'char' || o.st === 'land' || o.st === 'wade' || o.st === 'by' || o.st === 'climb'; o.s.visible = o.st === 'in' || o.st === 'tb'; if (!o.s.visible) return; const tb = o.st === 'tb', par = tb ? TB.g : cargo; if (o.s.parent !== par) par.add(o.s); if (tb) { const k = o.i; o.s.position.set(k === 6 ? 0 : k % 2 ? 0.32 : -0.32, -0.12, k === 6 ? 2.0 : -1.7 + Math.floor(k / 2) * 0.85); } else { const m = o.g === 2 ? 1 : o.n; o.s.position.set(0, -0.42, SEATS[m]); } o.s.rotation.y = tb ? (o.i === 6 ? Math.PI : (o.i % 2 ? -1.2 : 1.2)) : Math.PI; }
  const place = (o, st, x, z, tx, tz) => { o.st = st; o.x = x; o.z = z; o.f.position.set(x, floorY(x, z), z); if (tx != null) face(o, tx, tz); sit(o); };
  function setUp(q) { folk.forEach(o => { const v = q.g[o.g]; o.wt = 0; if (v === 2) { const [x, z] = landAt(o), [a, b] = W(0, 0); place(o, 'land', x, z, a, b); } else if (v === 1) { o.st = 'in'; sit(o); } else { const [x, z] = spot(o, q); place(o, 'char', x, z); } }); q.goat = q.goat || 0; if (q.tb !== 3) { const [x, z] = L(ADRIFT); TB.x = x; TB.z = z; TB.psi = 0.9; TB.st = 'adrift'; TB.v = 0; } }
  const flutter = t => { rag.rotation.y = -0.7 + Math.sin(t * 0.7) * 0.25; const p = rag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 5 - t * 7) * 0.13 * x); } p.needsUpdate = true; };
  // ---- the goat: on the highest sand, in his arms, or in a boat
  function goatAt(dt, env, q, fp) { goat.visible = true; if (goat.parent !== scene && q.goat !== 2 && q.goat !== 4) scene.add(goat); const [x, z] = L([TOP[0] + 0.5, TOP[1] - 0.6]);
    if (q.goat === 0) { goat.position.set(x, floorY(x, z), z); goat.rotation.set(0, 0.8 + Math.sin(env.t * 0.5) * 0.4, 0); }
    else if (q.goat === 1 && fp) { const s = Math.sin(fp.yaw), c = Math.cos(fp.yaw); goat.position.set(fp.x - s * 0.02, fp.g.position.y + 1.02, fp.z - c * 0.02); goat.rotation.set(0, fp.yaw + Math.PI / 2, 0); } // across his shoulders, the way a calf is carried
    else if (q.goat === 2) { if (goat.parent !== cargo) cargo.add(goat); goat.position.set(0, -0.42, 0.7); goat.rotation.set(0, 0.6, 0); }
    else if (q.goat === 4) { if (goat.parent !== TB.g) TB.g.add(goat); goat.position.set(0, 0.0, 1.2); goat.rotation.set(0, 2.4, 0); }
    else if (q.goat === 3) { const [a, b] = W(1.9, 6.3); goat.position.set(a, floorY(a, b), b); goat.rotation.set(0, J.rotation.y + 2.6, 0); } }
  // ---- their boat: adrift, on the rope, waiting at the bank, or following him home
  function theirs(dt, env, B, spd, q) { TOW.hide(); if (TB.st === 'adrift') { const [x, z] = L([ADRIFT[0], ADRIFT[1] + 34]); TB.z += (z > TB.z ? 0.09 : 0) * dt; TB.psi += dt * 0.012; }
    else if (TB.st === 'tow') { if (Math.hypot(TB.x - B.x, TB.z - B.z) > 24) { TB.x = B.x + Math.sin(B.psi) * 10; TB.z = B.z + Math.cos(B.psi) * 10; TB.psi = B.psi; } q.ex = TOW.pull(TB, B, dt, 3.4, 5.6).ex; }
    else if (TB.st === 'follow') { const tx = B.x + Math.sin(B.psi) * 12, tz = B.z + Math.cos(B.psi) * 12, dx = tx - TB.x, dz = tz - TB.z, d = Math.hypot(dx, dz), a = wrap(Math.atan2(-dx, -dz) - TB.psi); TB.v += ((d > 3 ? Math.min(5.4, d * 0.4) : 0) - TB.v) * Math.min(1, dt); if (d > 3) TB.psi += Math.max(-0.8 * dt, Math.min(0.8 * dt, a)); const v = TB.v * Math.max(0.1, Math.cos(a)); TB.x -= Math.sin(TB.psi) * v * dt; TB.z -= Math.cos(TB.psi) * v * dt; TOW.offBank(TB); }
    TB.g.visible = Math.hypot(TB.x - B.x, TB.z - B.z) < 360; const r = window._sea && window._sea.ride(TB.x, TB.z, TB.psi, 2.8, 0.8); TB.g.position.set(TB.x, env.tide - 0.08 + (r ? r.y : 0) + Math.sin(env.t * 1.1) * 0.025, TB.z); TB.g.rotation.set(r ? r.pitch : 0, TB.psi, (r ? r.roll : 0) + Math.sin(env.t * 1.3) * 0.02, 'YXZ'); if (TB.st === 'tow') TOW.draw(TB.g, [0, 1.0, -3.4], Math.max(0.05, 0.9 - (q.ex || 0) * 1.6)); }
  function show(v) { if (!G) return; G.visible = v; pole.visible = v; goat.visible = v; TB.g.visible = v; if (!v) { folk.forEach(o => { o.s.visible = false; }); if (goat.parent !== scene) scene.add(goat); } }
  function hide() { TOW.hide(); if (live) { window._footHold = window._wadeOut = false; window._skyMix = null; show(false); if (folk[6] && folk[6].f.userData.real) folk[6].f.userData.real.arms = null; } live = false; }
  const wave = '<path d="M1 6 Q4 2 7 6 T13 6 T19 6 M1 11 Q4 7 7 11 T13 11 T19 11"/>';
  const mark = (q, B) => { q.ck = { g: q.g.map(v => v === 1 ? 0 : v), st: Math.min(q.st, 0.72), met: q.met, x: B.x + OX, z: B.z + OZ, psi: B.psi }; };
  function lose(q, res) { saved = q.ck || null; hide(); go(9); res.fail('The char went under', 'The coast guard picked up those who were left, wet and frightened. Go straight there and back, use the engine (hold Shift), and look south: their own boat is still afloat.'); }

  function update(dt, B, spd, env, res, U) { const q = S.q, { press, moorAt, busy } = U, hold = (k, l, s) => { window._footHold = !!onFoot(); return U.hold(k, l, s); }, touch = document.body.classList.contains('touch'), fp = onFoot(); window._footHold = false; build(); q.g = q.g || [0, 0, 0]; q.st = q.st ?? 0; window._wadeOut = q.step === 2; q.tb = q.tb || 0;
    if (!live) { live = true; show(true); setUp(q); if (q.goat === 1) q.goat = 0; window._tideSnap = true; window._skyMix = { a: 'noon', b: 'clear', k: 1 }; if (window._sea) window._sea.want = 0.17; }
    U.ebb((window._tideBase || 0) - (q.end ? tideWas : tideWas = left(q) || q.goat < 2 ? want(q) : Math.min(want(q), 0.96))); flutter(env.t); people(dt, env, q); theirs(dt, env, B, spd, q); goatAt(dt, env, q, fp); if (q.end) return;
    if (q.step === 0) return moorAt(sLand, 'An old woman is calling from the landing', P.nlan, () => { const s = C.getMoor() ? C.getMoor().side : 1; C.faceBoat(sLand.fs, sLand.g);
      runScene([{ dur: 4.4, cam: [pt(s * 13, -16, 4.2), pt(s * 8, -11, 3.2)], at: [pt(0, -5, 1.4)] }, faceShot(nani, LN.b1, 6.4), { dur: 4.6, line: LN.b2, cam: [at(TOP[0] + 34, TOP[1] + 14, 2.6), at(TOP[0] + 22, TOP[1] + 9, 2.2)], at: [at(...TOP, 1.7)] }, majhiShot(LN.b3, 3.4, headOf(nani))], J, () => { const m = C.getMoor(); if (m) { m.release = true; m.rt = 9; } mark(q, B); go(1); }); });
    if (busy) return;
    const L0 = left(q), [cx, cz] = L(TOP), dC = Math.hypot(cx - B.x, cz - B.z), rush = q.st > 0.7;
    if (L0 || q.goat < 2) { q.st += dt / 340; if (q.st >= 1) return lose(q, res); gauge(q.st, 'The tide' + (rush ? ' · hurry!' : ''), rush, wave); if (q.st > 0.78 && dC < 60 && !q.kn && q.g[2] === 0) { q.kn = 1; sayNow(SAY.cknee, 3); } }
    U.watch('Safe on land', over(q) / 7, over(q) + '/7');
    // people already on their way through the water: hold the boat still for them
    if (folk.some(o => o.st === 'wade' || o.st === 'by' || o.st === 'climb')) { const k = Math.max(0, 1 - dt * 2.4); B.vx *= k; B.vz *= k; return ui.objective('Hold the boat steady', 'they are wading to you', null); }
    if (TB.st === 'wait') TB.st = 'follow';
    if (q.step === 2) return fetch(q, B, U, fp, hold, press, touch);
    if (fp) { window._ask = 'board'; return ui.objective('Get back into the boat', touch ? 'tap Get in' : 'press F beside the boat', null); }
    if (TB.st === 'follow') return moorAt(sLand, 'Lead them home to the landing', P.nlan, () => unload(q, B, res));
    // towing their boat back
    const dT = Math.hypot(TB.x - B.x, TB.z - B.z);
    if (TB.st === 'tow') { U.tgt(TOP); if (dC > 25) return ui.objective('Tow their boat back to the char', Math.round(dC) + ' m', null); if (spd > 2.4) U.ask('slow'); hold('gv', 'Give rope', 1.4); ui.objective('Give them the rope', press('Give rope', 'hand it over'), null); if (q.gv >= 1) give(q); return; }
    const a = aboard(q); if (a >= 0) { if (TB.st === 'adrift' && dT < 14) return pick(q, hold, press, spd, U); return moorAt(sLand, 'Take them to the landing', P.nlan, () => unload(q, B, res)); }
    if (TB.st === 'adrift' && dT < 14) return pick(q, hold, press, spd, U);
    if (dC < 48 && !q.met) return meet(q, B);
    // which party is he closest to? the father waits until the others are across
    let g = -1, d = 1e9; for (let k = 0; k < 3; k++) { if (q.g[k]) continue; if (k === 2 && (q.g[0] !== 2 || q.g[1] !== 2)) continue; const [x, z] = party(q, k), e = Math.hypot(x - B.x, z - B.z); if (e < d) { d = e; g = k; } } if (g < 0) return;
    const [x, z] = party(q, g); U.tgt(dC > 60 ? TOP : [x + OX, z + OZ]);
    if (d > 19) return ui.objective(dC > 40 ? 'Row to the sinking char' : 'Come in close to ' + NAMES[g], Math.round(d) + ' m' + (dT < 130 && TB.st === 'adrift' ? ' · their boat is adrift to the south' : ''), null);
    if (spd > 2.2) U.ask('slow'); hold('bd' + g, 'Aboard', 1.5); ui.objective('Take ' + NAMES[g] + ' aboard', press('Aboard', 'help them in'), null);
    if (q['bd' + g] >= 1) { q['bd' + g] = 0; q.g[g] = 1; folk.forEach(o => { if (o.g === g) { o.st = 'wade'; o.to = 'me'; o.wt = 0; } }); sayNow(g === 0 ? SAY.cmom : g === 1 ? SAY.cold : SAY.cgoat, 3); if (g === 2) { q.lt = 0; go(2); } else if (!q.wl) { q.wl = 1; q.sayW = 1; } }
  }
  function meet(q, B) { q.met = 1; const f = folk[6].f, o = folk[3].f; runScene([{ dur: 4, cam: [at(TOP[0] + 25, TOP[1] - 17, 2.7), at(TOP[0] + 16, TOP[1] - 11, 2.3)], at: [at(...TOP, 1.5)] }, faceShot(f, LN.b4, 4.4), majhiShot(LN.b5, 4.2, headOf(f)), faceShot(o, LN.b6, 4.4), { dur: 5, line: LN.b7, cam: [() => new V3(TB.x - 9, 3.4, TB.z - 15), () => new V3(TB.x - 7, 2.8, TB.z - 11)], at: [() => new V3(TB.x, 0.6, TB.z)] }], scene, () => { mark(q, B); go(1); }); }
  function pick(q, hold, press, spd, U) { if (spd > 2.6) U.ask('slow'); U.tgt([TB.x + OX, TB.z + OZ]); hold('ro', 'Throw', 1.8); ui.objective('Tie a rope to their empty boat', press('Throw', 'throw the rope'), null); if (q.ro >= 1) { q.ro = 0; TB.st = 'tow'; q.tb = 1; sfx.creak && sfx.creak(1); } }
  // the boat is back: whoever is still on the sand climbs in, the goat too, and the father rows behind him
  function give(q) { q.gv = 0; q.tb = 2; TB.st = 'wait'; TOW.hide(); sfx.scene && sfx.scene('relief'); sayNow(SAY.cboat, 3.2); q.goat = 4; folk.forEach(o => { if (q.g[o.g] === 0) { o.st = 'wade'; o.to = 'tb'; o.wt = 0; } }); q.g = q.g.map(v => v === 0 ? 3 : v); }
  // ---- the goat will not go into the water
  function fetch(q, B, U, fp, hold, press, touch) { const [gx, gz] = [goat.position.x, goat.position.z]; U.tgt(TOP);
    if (q.goat === 0) { if (!fp) { const d = Math.hypot(gx - B.x, gz - B.z); window._ask = 'ashore'; return ui.objective('The goat is still on the sand: go and get it', d > 13 ? Math.round(d) + ' m · bring the boat closer' : touch ? 'tap Ashore' : 'press F to step onto the sand', null); } const d = Math.hypot(fp.x - gx, fp.z - gz); if (d > 1.9) return ui.objective('Wade to the goat', Math.round(d) + ' m', null); hold('gt', 'Goat', 1.3); ui.objective('Lift the goat onto your shoulders', press('Goat', 'lift it'), null); if (q.gt >= 1) { q.gt = 0; q.goat = 1; sayNow(SAY.cgoat2, 2.6); } return; }
    if (q.goat === 1) { if (!fp) { q.goat = 2; sfx.splash && sfx.splash(0.2); go(1); return; } window._ask = 'board'; return ui.objective('Carry it back to the boat', touch ? 'tap Get in beside the boat' : 'press F beside the boat', null); } go(1); }
  // ---- at the landing: they climb out, and the grandmother counts them
  function unload(q, B, res) { const mine = folk.filter(o => o.st === 'in'); const all = !q.g.includes(0), n = folk.filter(o => q.g[o.g] === 1 || q.g[o.g] === 3); q.g = q.g.map(v => v === 0 ? 0 : 2); n.forEach(o => { const [x, z] = landAt(o), [a, b] = W(0, -2); place(o, 'land', x, z, a, b); }); if (q.goat === 2 || q.goat === 4) q.goat = 3; if (TB.st === 'follow') { const [x, z] = W(-5.5, -7.5); TB.x = x; TB.z = z; TB.psi = J.rotation.y + Math.PI; TB.v = 0; TB.st = 'in'; q.tb = 3; }
    const out = mine.length ? [window._steps.shot('land', mine.map(o => [o.f, o.s]), { j: { g: J }, len: sLand.len, quick: 2.2 }, C.getMoor)] : [];
    if (all) return home(q, res, out); mark(q, B); const s = C.getMoor() ? C.getMoor().side : 1, m0 = folk[q.g[0] === 2 && n[0].g === 0 ? 0 : 3];
    runScene([...out, { dur: 3.6, line: m0.i === 0 ? ['s_cbye', 'Mother', SAY.cbye[0], SAY.cbye[1]] : ['s_cback', 'Majhi', SAY.cback[0], SAY.cback[1]], cam: [pt(s * 4.2, -1.6, 2.2), pt(s * 3.2, -0.6, 2.0)], at: [pt(0, 5.2, 1.1)] }], J, () => { const m = C.getMoor(); if (m) { m.release = true; m.rt = 9; } go(1); }); }
  function home(q, res, out = []) { q.end = 1; tideWas = 1.02; const k = folk[1]; C.faceBoat(sLand.fs, sLand.g); sfx.scene && sfx.scene('relief'); const s = C.getMoor() ? C.getMoor().side : 1, own = q.tb === 3;
    runScene([...out, { dur: 4.6, cam: [pt(s * 9, -7, 3.2), pt(s * 6, -4.5, 2.6)], at: [pt(0, 4, 1.2)] }, faceShot(nani, LN.b8, 5), faceShot(k.f, LN.b9, 3.2), majhiShot(LN.b0, 5.2, headOf(nani)), { dur: 6.4, cam: [at(TOP[0] + 15, TOP[1] + 5, 2.5), at(TOP[0] + 11, TOP[1] + 3.5, 1.9)], at: [at(...POLE, 1.9)], start: () => { goat.visible = false; }, act: () => { } }], J, () => { saved = null; hide(); go(8); res.pass(q.pay + (own ? 500 : 0), 'Seven people and one goat', own ? '' : 'Their own boat was still adrift. Tow it back and nobody has to wait.'); }); }
  const near = B => Math.hypot(B.x - J.position.x, B.z - J.position.z);
  const resume = q => { const c = saved; saved = null; if (!c) return null; Object.assign(q, { step: 1, g: c.g.slice(), st: c.st, met: c.met, ck: c }); return c; };
  return { q: () => S.q, sLand, update, reset: hide, hide, resume, near, folk, TB, get goat() { return goat; }, W, TOP };
}
