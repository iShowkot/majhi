// Mission 19 "ঘূর্ণিঝড়ের রাত" (Dec 24). The dam has broken in a cyclone and the river stands over a village. Ten people wait on five roofs, the boat holds three.
// The tide of the game really rises (ebb), so every roof goes under at its own time: the player reads the water and decides who is fetched first.
// Then the wind dies. It is the eye of the storm, and one girl is still out there on a drifting straw roof; the wind comes back from the other side.
import { tools } from './camps.js?v=271';
import { makeVillage } from './village.js?v=271';
import { shelter } from './dublar.js?v=271';
export const Y19_LN = {
  a1: ['q_ya1', 'Volunteer', 'মাঝি! বাঁধ ভাইঙ্গা গেছে! পুরা গেরাম পানির তলে!', 'Majhi! The dam has broken! The whole village is under water!'],
  a2: ['q_ya2', 'Volunteer', 'মানুষ চালের উপরে উঠছে। দশজন, পাঁচ ঘরে।', 'People have climbed onto their roofs. Ten of them, on five houses.'],
  a3: ['q_ya3', 'Majhi', 'আমার নাওয়ে একবারে তিনজন। কারে আগে আনমু?', 'My boat takes three at a time. Who do I bring first?'],
  a4: ['q_ya4', 'Volunteer', 'যার ঘর আগে ডুববো, তারে আগে। পানি দেইখা বুইঝো।', 'Whoever’s house goes under first. Watch the water and you’ll know.'],
  b1: ['q_yb1', 'Mother', 'বাতাস থামলো? ঝড় কি শ্যাষ?', 'Has the wind stopped? Is the storm over?'],
  b2: ['q_yb2', 'Volunteer', 'থামে নাই। এইডা ঝড়ের চোখ। একটু পরেই উল্টা দিক থেইকা আইবো।', 'No. This is the eye of the storm. Soon it will come back, from the other side.'],
  b3: ['q_yb3', 'Mother', 'রত্না কই? আমার বড় মাইয়া রত্না কই?', 'Where’s Ratna? Where’s my eldest girl?'],
  b4: ['q_yb4', 'Villager', 'খড়ের চালডা ভাইসা গেছে। রত্না ওইডার উপরে আছিল!', 'The straw roof floated away. Ratna was on it!'],
  b5: ['q_yb5', 'Majhi', 'ওই যে বাতি দেখা যায়। আমি যাইতেছি।', 'There, I can see a light. I’m going.'],
  c1: ['q_yc1', 'Mother', 'রত্না! আমার মা!', 'Ratna! My girl!'],
  c2: ['q_yc2', 'Ratna', 'বাতি নিভা গেছিল, মা। মাঝি চাচা আমার গলা চিনছে।', 'My lamp went out, ma. Majhi chacha knew my voice.'],
  c3: ['q_yc3', 'Farmer', 'বইনের পোলা হইছে! রাইতের ঝড়ে জন্ম, নাম রাখছি তুফান।', 'My sister had a boy! Born in the storm, so we named him Tufan.'],
  c4: ['q_yc4', 'Volunteer', 'এগারো জন আনতে গেছিলা, বারো জন হইছে, মাঝি।', 'You went out for eleven, majhi, and now there are twelve.'],
  c5: ['q_yc5', 'Majhi', 'ঘর আবার উঠবো, চাচা। মানুষ আছে তো।', 'The houses will stand again, chacha. The people are still here.'] };
export const Y19_SAY = {
  ynani: ['বাবা গো! পানি চালে উঠছে!', 'Oh, son! The water’s up on the roof!', 'Grandmother'],
  ymom: ['আমার পোলাপান! আগে ওগো নেও!', 'My children! Take them first!', 'Mother'],
  ysis: ['মাঝি! আমার বইন পোয়াতি, হের ব্যথা উঠছে!', 'Majhi! My sister’s with child, and her pains have started!', 'Farmer'],
  yold: ['আমার পোলা ওই টিনের ঘরে। তারে ফালাইয়া আমি যামু না!', 'My son is on the tin roof. I won’t go without him!', 'Old man'],
  yold2: ['আমার পোলা আইছে? তাইলে চলো বাবা।', 'You have my son? Then let’s go.', 'Old man'],
  ymen: ['আমরা পারমু! আগে বুড়া আর পোলাপান নেও!', 'We can hold on! Take the old ones and the children first!', 'Villager'],
  yfull: ['নাও ভরা! আবার আইতেছি!', 'The boat’s full! I’m coming back!', 'Majhi'],
  ysink: ['ডুইবা যাইতেছি! মাঝি!', 'We’re going under! Majhi!', 'Villager'],
  ywave: ['ঢেউ! বড় ঢেউ আইতেছে!', 'A wave! There’s a big wave coming!', 'Majhi'],
  ymore: ['আরও মানুষ আছে, মাঝি! জলদি!', 'There are more people out there, majhi! Hurry!', 'Volunteer'],
  ybless: ['আল্লাহ তোমারে বাঁচাইয়া রাখুক, বাবা।', 'God keep you safe, son.', 'Grandmother'],
  yratna: ['রত্না! ও রত্না!', 'Ratna! Hey, Ratna!', 'Majhi'],
  yhere: ['এই যে! আমি এইখানে!', 'Here! I’m over here!', 'Ratna'],
  ydark: ['বাতি নিভা গেছে! ডর লাগে!', 'My lamp’s gone out! I’m scared!', 'Ratna'],
  yhold: ['ধরছি তোরে! শক্ত কইরা বইসা থাক!', 'I’ve got you! Sit down and hold tight!', 'Majhi'],
  yback: ['বাতাস ফিরা আইছে! ধইরা বস, রত্না!', 'The wind’s back! Hold on, Ratna!', 'Majhi'] };
for (const k in Y19_SAY) Y19_SAY[k][3] = 's_' + k;
// map metres. The village stood where the river is widest now; the shelter looks at it over the water
const VC = [-430, 1090], SH = [-340, 1040], YAW = 2.08, FL = 2.9, RAFT = [-452, 1196];
// the roofs people sit on. ridge: height of the top over the river's zero; a roof is lost when the water is a hand below it
const ROOFS = [{ at: [-13, 5], yaw: 0.5, ridge: 1.0, o: { w: 4.8 }, who: 'the old couple' }, { at: [16, 23], yaw: -0.6, ridge: 1.36, o: { w: 5.2, dx: 0.7 }, who: 'the mother and her children' }, { at: [-34, 36], yaw: 1.2, ridge: 1.62, o: { w: 5, mat: true, tin: true }, who: 'the farmer and his sister' }, { at: [-24, -18], yaw: -0.3, ridge: 1.78, o: { w: 4.6, dx: -0.6 }, who: 'the old man' }, { at: [27, -12], yaw: 0.9, ridge: 1.95, o: { w: 5.2, dx: -0.8 }, who: 'the two men' }];
const LOST = [[4, -34, 0.3, 0.62], [-4, 46, 1.0, 0.8], [-44, 8, -0.7, 0.45]]; // houses whose people got away in time
// g: the group that will not be parted, h: its roof
const FOLK = [['nana', 0, '#e9e4d6'], ['nani', 0, '#e9e4d6'], ['mom', 1, '#b8433a'], ['kid', 1, '#d9a22f'], ['kid', 1, '#3f7f8f'], ['farmer', 2, '#6a4a7a'], ['sareew', 2, '#4f7a4a'], ['elder', 3, '#d8cfbc'], ['wood1', 4, '#3f6b45'], ['villager', 5, '#7a5a3a']];
const HOUSE = [0, 1, 2, 3, 4, 4], HOLD = [2.2, 2.2, 3.4, 1.6, 1.1, 1.1], SEATS = [0.75, -0.35, -1.25], LOW = 0.1, HIGH = 1.75, RISE = 360, EYE = 135;
const levelAt = st => LOW + (HIGH - LOW) * Math.min(1.06, st / RISE), lostAt = h => (ROOFS[h].ridge - 0.1 - LOW) / (HIGH - LOW) * RISE;

export function makeCyclone19(C) {
  const { THREE, scene, boat, cargo, figure, woman, castWant, sfx, ui, runScene, faceShot, majhiShot, headOf, OX, OZ, P, S, go, sayNow, gauge, litLantern, glow, lampPole, bankD } = C, V3 = THREE.Vector3, LN = Y19_LN, SAY = Y19_SAY, few = document.body.classList.contains('touch');
  const lam = o => new THREE.MeshLambertMaterial(o), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), cam3 = () => window.majhiDebug.camera, isTouch = () => document.body.classList.contains('touch');
  // the shelter: SG is its own frame (front = -z), J the head of its steps, where the boat ties up
  const SG = new THREE.Group(); SG.position.set(SH[0] - OX, 0, SH[1] - OZ); SG.rotation.y = YAW; const J = new THREE.Group(); J.position.set(-3.2, FL, -4.85); SG.add(J); SG.updateMatrixWorld(true); const sShel = { j: { g: J }, len: 5.3, fs: [] };
  { const t = J.localToWorld(new V3(0, 0, -sShel.len - 2)); P.cyc = C.snap(t.x + OX, t.z + OZ); }
  const close = (...a) => ({ ...faceShot(...a), over: null }); // his or her face alone, never the two of them from far
  const pt = (u, h, d) => () => SG.localToWorld(new V3(u, h, d)), vp = (u, h, d) => () => new V3(VC[0] - OX + u, h, VC[1] - OZ + d);
  let G = null, VG = null, raft = null, lampR = null, wave = null, junk = null, baby = null, live = false, saved = null, storm = 1, sky = 'storm', dawnK = 0, loud = null, bolt = 6, hands = false, tideWas = LOW, level = LOW, lastB = null; const folk = [], hops = [], H = []; let vol = null, ratna = null;
  const mk = (cast, col, par, s = 1) => { const f = woman && ['mom', 'sareew', 'nani'].includes(cast) ? woman(col, '#4a3a5a', cast !== 'sareew', 1) : figure(col, '#5a4634', null, s); par.add(f); f.userData.noStroll = true; return f; };

  // ---------- what stands in the water
  function build() { if (G) return; G = new THREE.Group(); scene.add(G); scene.add(SG); VG = new THREE.Group(); VG.position.set(VC[0] - OX, 0, VC[1] - OZ); G.add(VG);
    const S1 = makeVillage(THREE, { gAt: () => 0, only: K => { const T = tools(THREE, K); shelter(T, T.frame(0, 0, 0, 0), { fl: FL, leg: 5, n: 17 }); } }); SG.add(S1.g);
    let base = 0; const V = makeVillage(THREE, { gAt: () => base, only: K => {
      ROOFS.forEach(r => { base = r.ridge - (r.o.tin ? 3.31 : 3.9); K.house(...r.at, r.yaw, { ...r.o, bare: true }); });
      LOST.forEach(([u, d, yaw, y]) => { base = y - 3.9; K.house(u, d, yaw, { w: 4.6, bare: true }); });
      base = -3.4; [[-21, 14, 3], [8, 30, 4], [33, -4, 3], [-30, -8, 3], [-3, -26, 3]].forEach(a => K.banana(...a)); base = -3; [[-8, -9, 7.4], [22, 9, 8.2], [-38, 22, 7.8], [6, 12, 8.6], [-18, 34, 7.2], [38, 14, 8]].forEach(a => K.palm(...a)); base = -1.3; K.hay(3, 2, 1); base = -1.6; K.hay(-27, 24, 0.95); } }); VG.add(V.g);
    // Ratna's straw roof, torn off and afloat
    raft = new THREE.Group(); const R = makeVillage(THREE, { gAt: () => 0, only: K => { const F = K.frame(0, 0, 0, 0); K.roof(F, 2.5, 1.9, -0.12, 1.15, 0.9, 'thatch', 0, 0.4); for (const s of [-1, 1]) K.pole('bam', F, 0.05, 5.4, 0, -0.1, s * 1.7, 0, 0, Math.PI / 2); } }); raft.add(R.g); scene.add(raft);
    lampR = litLantern(raft, 1.05, 1.18, 0, 2.6, true); lampR.scale.setScalar(1.25); raft.visible = false;
    ROOFS.forEach((r, h) => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw), o = { h, ...r, x: VC[0] - OX + r.at[0], z: VC[1] - OZ + r.at[1], c, s, ex: r.o.w / 2 + (r.o.tin ? 0.7 : 0.75), ez: 1.6 + (r.o.tin ? 1.4 : 1.05), rx: r.o.tin ? r.o.w / 2 + 0.7 : r.o.w * 0.2, rise: r.o.tin ? 0.95 : 1.75 }; H.push(o); const lg = new THREE.Group(); lg.position.set(r.at[0], r.ridge, r.at[1]); lg.rotation.y = r.yaw; VG.add(lg); o.lamp = lg; litLantern(lg, r.o.w * 0.2 + 0.42, 0.12, 0, 1.5, false); { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.9, 6).rotateZ(-1.137), new THREE.MeshLambertMaterial({ color: '#8d7c52' })); m.position.set(r.o.w * 0.2 + 0.1, 0.185, 0); lg.add(m); } /* it hangs from a stick tied to the ridge */ });
    const L = new THREE.Group(); SG.add(L); L.position.set(0, FL, 0); lampPole(L, -5.15, -4.75, 2.6); lampPole(L, 5.0, -4.6, 2.5); for (const y of [2.1]) glow(L, -4.7, y, -4.75, 10, 0.6); // the light that brings him home
    FOLK.forEach(([cast, g, col], i) => { const f = mk(cast, col, scene); castWant.push([f, cast, 1, cast === 'kid' && i === 4 ? 2.4 : 0]); folk.push({ f, g, i, cast, n: FOLK.slice(0, i).filter(a => HOUSE[a[1]] === HOUSE[g]).length, seat: -1, st: '' }); });
    vol = mk('gbrown', '#5a3d2a', SG); castWant.push([vol, 'gbrown']); ratna = mk('kid', '#7f8f4a', raft); castWant.push([ratna, 'kid', 1, 4.1]); ratna.userData.life = { role: 'help' };
    { baby = new THREE.Group(); const cl = lam({ color: '#a8432f' }), cl2 = lam({ color: '#d9c9a4' }), b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12).scale(1.75, 0.8, 0.9), cl), band = [-0.04, 0.05].map((x, k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.086 - k * 0.006, 0.012, 6, 20).rotateY(Math.PI / 2).scale(1, 0.84, 0.94), cl2); m.position.x = x; m.rotation.z = 0.3; return m; }), hd = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 12), lam({ color: '#8a5a3c' })), hood = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 10, 0, 6.3, 0, 1.75).rotateX(-1.35).rotateY(0.75), cl2); hd.position.set(-0.165, 0.035, 0.02); hood.position.copy(hd.position); baby.add(b, ...band, hd, hood); baby.visible = false; scene.add(baby); }
    // one great wave: a ridge of water that runs over the flood. Its feet lie under the surface, so no edge shows
    { const g = new THREE.PlaneGeometry(64, 20, 110, 44).rotateX(-Math.PI / 2), a = g.attributes.position, col = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), e = Math.max(0, 1 - Math.pow(Math.abs(x) / 32, 3)), w = z + Math.sin(x * 0.33) * 0.5 + Math.sin(x * 0.12 + 1) * 0.9, k = Math.exp(-w * w / (w < 0 ? 5.5 : 14)), y = k * e * (1 + 0.1 * Math.sin(x * 1.3) + 0.06 * Math.sin(x * 2.9 + z)); a.setY(i, y * 2.1 - 0.42); const f = clamp((k - 0.7) * 3.4, 0, 1) * clamp(0.5 + 0.5 * Math.sin(x * 2.1 + z * 3) + 0.4 * Math.sin(x * 5.3 - z * 2), 0.1, 1) * e; col.set([0.075 + f * 0.6, 0.098 + f * 0.62, 0.082 + f * 0.62], i * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); wave = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0 })); wave.visible = false; wave.frustumCulled = false; scene.add(wave); }
    // what the flood carries: banana trunks, a door, pots
    junk = []; const kinds = [[new THREE.CylinderGeometry(0.13, 0.17, 2.6, 8).rotateZ(Math.PI / 2), '#7d8a52'], [new THREE.BoxGeometry(1.6, 0.06, 0.85), '#5f4a34'], [new THREE.SphereGeometry(0.24, 12, 9), '#a2583a'], [new THREE.CylinderGeometry(0.42, 0.3, 0.3, 14), '#96774a']]; for (let i = 0; i < (few ? 10 : 18); i++) { const [ge, c] = kinds[i % 4], m = new THREE.Mesh(ge, lam({ color: c })); G.add(m); junk.push({ m, a: (i * 37.7) % 170, b: (i * 61.3) % 150, r: i * 1.7, y: i % 4 === 0 ? 0.02 : 0.05 }); }
    addCss(); }
  // ---------- people: on a roof, over the gap, in the boat, on the verandah
  const seatW = k => cargo.localToWorld(new V3(0, -0.42, SEATS[k]));
  function onRoof(o) { const r = H[HOUSE[o.g]], N = folk.filter(p => HOUSE[p.g] === r.h).length, x = N === 1 ? 0 : (o.n - (N - 1) / 2) * (N === 3 ? 0.72 : 0.95), e = o.side || 1, z = (r.o.tin ? -0.34 : -0.2) * e; if (o.f.parent !== scene) scene.add(o.f); o.f.position.set(r.x + x * r.c + z * r.s, r.ridge - (r.o.tin ? 0.3 : 0.2), r.z - x * r.s + z * r.c); o.f.rotation.set(0, r.yaw + (e > 0 ? Math.PI : 0) + x * -0.3 * e, 0); }
  // they sit on the side of the ridge the boat is on, so that he sees their faces
  function sides(B) { for (const o of folk) { if (o.st !== 'roof') continue; const r = H[HOUSE[o.g]], b = (B.x - r.x) * r.s + (B.z - r.z) * r.c, d = Math.hypot(B.x - r.x, B.z - r.z); if (d > 14 && d < 60 && Math.abs(b) > 5 && (b < 0 ? 1 : -1) !== (o.side || 1)) { o.side = b < 0 ? 1 : -1; onRoof(o); } } }
  const WAVE = [0, 2, 5, 7, 8, 9], deckAt = i => [[-1.05, -3.6], [-0.25, -3.55], [0.55, -4.2], [1.25, -3.5], [2.75, -3.5], [3.4, -4.2], [4.35, -4.15], [3.95, -3.45], [5.0, -3.6], [2.05, -4.2]][i]; // those who speak later stand at the rail
  function place(o, st, k = -1) { o.st = st; o.seat = k; const R = o.f.userData.real; o.f.userData.life = st === 'roof' ? (WAVE.includes(o.i) ? { mute: true } : { role: 'help' }) : st === 'safe' ? {} : { mute: true }; if (st === 'roof') { onRoof(o); R && R.sit && R.sit(false); } else if (st === 'in') { cargo.add(o.f); o.f.position.set(0, -0.42, SEATS[k]); o.f.rotation.set(0, Math.PI, 0); } else if (st === 'safe') { SG.add(o.f); const [u, d] = deckAt(o.i); o.f.position.set(u, FL, d); o.f.rotation.set(0, Math.PI, 0); } }
  // one on every roof waves until the boat has come close: the right arm, then both
  function wavers(t, B) { for (const i of WAVE) { const o = folk[i], R = o.f.userData.real; if (!R) continue; const d = Math.hypot(o.f.position.x - B.x, o.f.position.z - B.z), on = o.st === 'roof' && d > 11 && Math.sin(t * 0.45 + i * 1.7) > -0.55; if (!on) { if (o.wv) { R.arms = null; o.wv = 0; } continue; } o.wv = 1; const a = Math.sin(t * 4.6 + i), b = Math.sin(t * 4.6 + i + 0.5), A = [['RightArm', 'RightForeArm', [-0.42 + a * 0.22, 0.9, 0.12]], ['RightForeArm', 'RightHand', [a * 0.5, 0.95, 0.1]]]; if (Math.sin(t * 0.3 + i) > 0) A.push(['LeftArm', 'LeftForeArm', [0.42 + b * 0.22, 0.9, 0.12]], ['LeftForeArm', 'LeftHand', [b * 0.5, 0.95, 0.1]]); R.arms = A; } }
  function pose(o) { const R = o.f.userData.real; if (!R || o.pose === (o.st === 'safe' ? 1 : 0)) return; o.pose = o.st === 'safe' ? 1 : 0; o.pose ? R.stand && R.stand() : R.sit && R.sit(false); }
  const free = () => SEATS.map((_, k) => k).filter(k => !folk.some(o => o.seat === k)), aboard = q => q.g.reduce((s, v, g) => s + (v === 1 ? size(g) : 0), 0), size = g => folk.filter(o => o.g === g).length, safe = q => q.g.reduce((s, v, g) => s + (v === 2 ? size(g) : 0), 0);
  function setUp(q) { hops.length = 0; folk.forEach(o => { o.seat = -1; o.pose = null; }); folk.forEach(o => { const v = q.g[o.g]; v === 1 ? place(o, 'in', free()[0]) : place(o, v === 2 ? 'safe' : 'roof'); }); vol.position.set(-2.15, FL, -4.05); vol.rotation.y = Math.PI + 0.5; q.rx = q.rx ?? RAFT[0] - OX; q.rz = q.rz ?? RAFT[1] - OZ; seatRatna(q.r || 0); }
  function seatRatna(k) { ratna.scale.setScalar(1.14); const R = ratna.userData.real; ratna.userData.life = k === 0 ? { role: 'help' } : {}; if (k === 0) { raft.add(ratna); ratna.position.set(-0.1, 0.66, -0.1); ratna.rotation.set(0, Math.PI, 0); } else if (k === 1) { cargo.add(ratna); ratna.position.set(0, -0.42, 0.75); ratna.rotation.set(0, Math.PI, 0); } else { SG.add(ratna); ratna.position.set(-1.05, FL, -4.35); ratna.rotation.set(0, Math.PI, 0); } R && (k === 2 ? R.stand && R.stand() : R.sit && R.sit(false)); ratna.kp = k; ratna.kr = !!R; }
  function hopTick(dt) { for (let i = hops.length - 1; i >= 0; i--) { const h = hops[i]; h.t += dt; if (h.t < 0) continue; const f = h.f, u = Math.min(1, h.t / 1.05), e = u * u * (3 - 2 * u), to = seatW(h.k); if (!h.on) { h.on = 1; scene.attach(f); h.a = f.position.clone(); h.ry = f.rotation.y; f.rotation.set(0, h.ry, 0); } f.position.lerpVectors(h.a, to, e); f.position.y += Math.sin(u * Math.PI) * 0.55; f.rotation.y = h.ry + wrap(boat.rotation.y + Math.PI - h.ry) * e; if (u >= 1) { hops.splice(i, 1); h.done(); sfx.splash && sfx.splash(0.2); sfx.creak && sfx.creak(0.4); dipK = 1; } } }
  let dipK = 0;

  // ---------- sky, sea, wind. storm 1 = the cyclone, 0 = the eye, with stars over still water
  function weather(dt, env, want, fast) { storm += clamp(want - storm, -dt * (fast ? 0.5 : 0.16), dt * (fast ? 0.5 : 0.16)); const k = storm; window._skyMix = dawnK > 0 ? { a: 'eye', b: 'after', k: clamp(dawnK, 0.02, 1), rain: 0 } : { a: 'eye', b: 'cyclone', k: Math.max(0.02, k), rain: k };
    window._stars = k < 0.98 && dawnK < 0.98 ? { k: 0.62 * (1 - k) * (1 - dawnK), turn: 0, tilt: 0, water: 0.7, lines: 0, still: (1 - k) * 0.85 } : null; if (window._sea) window._sea.want = 0.06 + 0.62 * k; const d = sky === 'back' ? [1.4, 5.4] : [2.2, -5]; window._gale = k > 0.3 ? [d[0] * k, d[1] * k] : null;
    const l = k > 0.5 && !dawnK; if (l !== loud) { loud = l; sfx.storm && sfx.storm(l); sfx.wet && sfx.wet(l); sfx.scene && sfx.scene(l ? 'storm' : dawnK ? 'relief' : 'wonder'); }
    if (k > 0.7 && !dawnK && (bolt -= dt) < 0) { bolt = 8 + Math.random() * 11; ui.bolt && ui.bolt(); sfx.thunder && sfx.thunder(0.75); }
    const t = env.t, fl = sky === 'back' ? 1 : -1; for (const j of junk) { const w = 0.5 + 0.7 * k, x = ((j.a + t * 0.25 * w) % 170 + 170) % 170 - 85 + VG.position.x, z = ((j.b + fl * t * w * 0.8) % 150 + 150) % 150 - 70 + VG.position.z, r = window._sea && window._sea.ride(x, z, j.r, 0.8, 0.4); j.m.position.set(x, env.tide + j.y + (r ? r.y : 0), z); j.m.rotation.set(r ? r.pitch : 0, j.r + t * 0.05, (r ? r.roll : 0) + Math.sin(t + j.r) * 0.06); } }
  function calm() { window._skyMix = window._stars = window._gale = window._dip = null; if (window._sea) window._sea.want = 0.14; sfx.storm && sfx.storm(false); sfx.wet && sfx.wet(false); }
  function hide() { if (live) { calm(); [G, SG, raft, wave, baby].forEach(o => { o.visible = false; }); folk.forEach(o => { o.f.visible = false; }); ratna.visible = false; tags.forEach(t => t.classList.remove('on')); } live = false; hops.length = 0; Z = null; hands = false; }

  // ---------- houses are solid; the more of a roof is under water, the closer the boat can come
  const local = (r, x, z) => { const dx = x - r.x, dz = z - r.z; return [dx * r.c - dz * r.s, dx * r.s + dz * r.c]; };
  const half = r => { const t = clamp((r.ridge - level + 0.3) / r.rise, 0.12, 1); return [r.rx + (r.ex - r.rx) * t, r.ez * t]; };
  const edge = (r, x, z) => { const [a, b] = local(r, x, z), [hx, hz] = half(r); return Math.hypot(Math.max(0, Math.abs(a) - hx), Math.max(0, Math.abs(b) - hz)); };
  function solid(B, q, all) { const fx = -Math.sin(B.psi), fz = -Math.cos(B.psi); for (const r of all) { if (Math.hypot(r.x - B.x, r.z - B.z) > 9) continue; const [hx, hz] = half(r); for (const k of [-2.6, -1.3, 0, 1.3, 2.6]) { const [a, b] = local(r, B.x + fx * k, B.z + fz * k), px = hx + 0.45 - Math.abs(a), pz = hz + 0.45 - Math.abs(b); if (px <= 0 || pz <= 0) continue; let nx = 0, nz = 0, d; if (px < pz) { nx = Math.sign(a) || 1; d = px; } else { nz = Math.sign(b) || 1; d = pz; } const wx = nx * r.c + nz * r.s, wz = -nx * r.s + nz * r.c, vn = B.vx * wx + B.vz * wz, m = Math.min(d, 0.25); B.x += wx * m; B.z += wz * m; if (vn < 0) { B.vx -= wx * vn * 1.15; B.vz -= wz * vn * 1.15; if (vn < -0.9 && !(q.bc > 0)) { q.bc = 1.2; q.bl = Math.min(1, q.bl + 0.05); sfx.bump && sfx.bump(0.6); } } } } }
  const lostR = () => solid.l || (solid.l = LOST.map(([u, d, yaw, y]) => ({ x: VC[0] - OX + u, z: VC[1] - OZ + d, c: Math.cos(yaw), s: Math.sin(yaw), ex: 3.05, ez: 2.65, rx: 0.92, rise: 1.75, ridge: y }))), shelR = () => solid.s || (solid.s = { x: SG.position.x, z: SG.position.z, c: Math.cos(YAW), s: Math.sin(YAW), ex: 5.6, ez: 4.6, rx: 5.6, rise: 1, ridge: 9 });
  const raftR = q => ({ x: raft.position.x, z: raft.position.z, c: Math.cos(raft.rotation.y), s: Math.sin(raft.rotation.y), ex: 2.3, ez: 1.75, rx: 2.3, rise: 1, ridge: level + 1 });

  // ---------- the great waves: heard first, then seen. Meet them with the bow or they come over the side
  let Z = null; const DIR = () => sky === 'back' ? [0.26, 0.966] : [0.4, -0.917];
  function surge(dt, B, q, U, every, ok) { q.sg = (q.sg ?? every * 0.75) - dt; if (!Z) { wave.visible = false; if (q.sg > 0 || !ok) return; q.sg = every; const d = DIR(); Z = { d, s: -66, hit: 0, x: B.x, z: B.z }; sayNow(SAY.ywave, 2.4); sfx.thunder && sfx.thunder(0.45); if (window._sea) wave.material.color.set('#ffffff'); }
    const [dx, dz] = Z.d; Z.s += dt * 9; const wx = Z.x + dx * Z.s, wz = Z.z + dz * Z.s; wave.visible = true; const grow = clamp((Z.s + 66) / 14, 0.05, 1) * clamp((46 - Z.s) / 16, 0.02, 1); wave.position.set(wx, level - 0.05 - (1 - grow) * 0.5, wz); wave.scale.y = grow; wave.rotation.y = Math.atan2(dx, dz) + Math.PI;
    const s = (B.x - wx) * dx + (B.z - wz) * dz, h = 1.75 * grow * Math.exp(-s * s / (s > 0 ? 5.5 : 14)), sl = -2 * s / (s > 0 ? 5.5 : 14) * h, fx = -Math.sin(B.psi), fz = -Math.cos(B.psi), al = fx * dx + fz * dz, ac = -fz * dx + fx * dz; window._dip = { y: h * 0.8, pitch: Math.atan(sl * al) * 0.6, roll: Math.atan(sl * ac) * 0.6 };
    const off = wrap(Math.atan2(dx, dz) - B.psi); if (s > 1.2) { U.ask(Math.abs(off) < 0.55 ? 'bowW' : off > 0 ? 'bowA' : 'bowD'); U.watch('Big wave', clamp(1 - s / 60, 0, 1), Math.round(s) + ' m', true); }
    if (s < 1.2 && !Z.hit) { Z.hit = 1; const bad = Math.abs(off); sfx.splash && sfx.splash(1); if (bad < 0.65) { q.bl = Math.min(1, q.bl + 0.04); q.met = (q.met || 0) + 1; sfx.coin && sfx.coin(0.3); } else { q.bl = Math.min(1, q.bl + 0.2 + 0.14 * Math.min(1, (bad - 0.65) / 0.9)); B.vx += dx * 2.4; B.vz += dz * 2.4; ui.flash && ui.flash(); sfx.bump && sfx.bump(1); } }
    if (Z.s > 46) { Z = null; wave.visible = false; window._dip = null; } }

  // ---------- a small sign over every roof: how many wait there, and how long the roof lasts
  const tags = []; function addCss() { if (tags.length) return; const s = document.createElement('style'); s.textContent = '.tag19{position:fixed;left:0;top:0;display:flex;align-items:center;gap:7px;font:600 16px/1 var(--hud-f);color:var(--chalk,#f3ece0);text-shadow:0 0 6px #04080e,0 0 2px #04080e;opacity:0;pointer-events:none;z-index:3;white-space:nowrap;transition:opacity .3s;will-change:transform}.tag19.on{opacity:.95}.tag19 svg{width:17px;height:20px;fill:currentColor;filter:drop-shadow(0 0 3px #04080e)}.tag19 i{display:block;width:46px;height:7px;background:rgba(4,8,14,.62);clip-path:polygon(0 18%,60% 0,100% 12%,98% 88%,40% 100%,1% 84%)}.tag19 i b{display:block;height:100%;width:100%;background:#d9e2ea;transform-origin:0 50%}.tag19.hi{color:#ffb09a}.tag19.hi i b{background:#ff6a45}.tag19 em{font:500 14px/1 var(--hud-f);font-style:normal;opacity:.9}body.cine .tag19,body.poster .tag19,body.paused .tag19,body.bigmap .tag19{display:none}'; document.head.appendChild(s);
    for (let k = 0; k < 6; k++) { const e = document.createElement('div'); e.className = 'tag19'; e.innerHTML = k < 5 ? '<svg viewBox="0 0 17 20"><circle cx="8.5" cy="4.6" r="3.9"/><path d="M1 20 Q1 10 8.5 10 T16 20 Z"/></svg><span></span><i><b></b></i><em></em>' : '<svg viewBox="0 0 17 20"><circle cx="8.5" cy="4.6" r="3.9"/><path d="M1 20 Q1 10 8.5 10 T16 20 Z"/></svg><span lang="bn">রত্না</span>'; document.body.appendChild(e); tags.push(e); } }
  const pv = new V3(), used = []; function tag(e, on, x, y, z, B) { e.classList.toggle('on', on); if (!on) return; const w = innerWidth, h = innerHeight; pv.set(x, y, z).applyMatrix4(cam3().matrixWorldInverse); const back = pv.z > -0.5; if (back) pv.z = -0.5; pv.applyMatrix4(cam3().projectionMatrix); let sx = (pv.x * 0.5 + 0.5) * w, sy = (0.5 - pv.y * 0.5) * h; if (back) { sx = pv.x > 0 ? w : 0; sy = h * 0.5; } const m = 74; sx = clamp(sx, m, w > 760 ? w * (isTouch() ? 0.84 : 0.79) - m : w - m); sy = clamp(sy, h * 0.33, h * 0.6); for (let n = 0; n < 5; n++) { const c = used.find(u => Math.abs(u[0] - sx) < 148 && Math.abs(u[1] - sy) < 26); if (!c) break; sy = c[1] + 27; } used.push([sx, sy]); e.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`; }
  function signs(q, B, show) { for (const r of H) { const e = tags[r.h], n = folk.filter(o => HOUSE[o.g] === r.h && q.g[o.g] === 0).length, on = show && n > 0 && !hops.length; if (on) { const T = lostAt(r.h), l = Math.max(0, T - q.st), d = Math.round(Math.hypot(r.x - B.x, r.z - B.z)); e.children[1].textContent = n; e.children[2].firstChild.style.transform = `scaleX(${clamp(l / 300, 0.02, 1).toFixed(3)})`; e.children[3].textContent = d + ' m'; e.classList.toggle('hi', l < 75); } tag(e, on, r.x, r.ridge + 1.45, r.z, B); } }

  const mark = (q, B, step) => { let st = q.st; if (step === 1) { const left = q.g.map((v, g) => v === 2 ? 1e9 : lostAt(HOUSE[g])); st = Math.max(0, Math.min(st, Math.min(...left) - 125)); } q.ck = { step, g: q.g.map(v => v === 1 ? 0 : v), st, r: q.r || 0, x: B.x + OX, z: B.z + OZ, psi: B.psi }; };
  function lose(q, res, t, x) { saved = q.ck || null; hide(); go(9); res.fail(t, x); }
  const droplet = '<path d="M1 6 Q4 2 7 6 T13 6 T19 6 M1 11 Q4 7 7 11 T13 11 T19 11"/>', eyeI = '<path d="M1 8 Q10 -1 19 8 Q10 17 1 8 Z M10 5.4 A2.6 2.6 0 1 0 10.01 5.4"/>';

  // ---------- the mission. 0 the call, 1 the roofs, 2 the eye, 3 the storm comes back, 8 done
  function update(dt, B, spd, env, res, U) { const q = S.q, { press, moorAt, busy } = U; lastB = B; build(); q.g = q.g || [0, 0, 0, 0, 0, 0]; q.st = q.st ?? 0; q.bl = q.bl || 0; hands = false; if (q.bc > 0) q.bc -= dt;
    if (!live) { live = true; [G, SG].forEach(o => { o.visible = true; }); folk.forEach(o => { o.f.visible = true; }); ratna.visible = true; dawnK = 0; storm = q.step === 2 ? 0 : 1; sky = q.step === 3 ? 'back' : 'storm'; loud = null; setUp(q); window._tideSnap = true; }
    level = env.tide; if (!q.end) tideWas = levelAt(q.st); U.ebb((window._tideBase || 0) - tideWas); folk.forEach(pose); if (q.step < 2) wavers(env.t, B); if (!!ratna.userData.real !== ratna.kr) seatRatna(ratna.kp); hopTick(dt); if (!Z) { dipK = Math.max(0, dipK - dt * 1.6); window._dip = dipK > 0 ? { y: -0.07 * Math.sin(dipK * 9) * dipK, pitch: 0, roll: 0.05 * Math.sin(dipK * 11) * dipK } : null; }
    if (!q.scn) weather(dt, env, q.step === 2 && !(q.et >= EYE) ? 0 : q.end ? 0 : 1, false); raftTick(dt, env, q); if (q.end) return;
    if (!busy) { solid(B, q, H.concat(lostR(), [shelR()], q.step >= 2 && !q.r ? [raftR(q)] : [])); if (q.step > 0) q.bl = Math.min(1, q.bl + dt * 0.0045 * storm); }
    used.length = 0; if (q.step === 1 && !busy) sides(B); signs(q, B, q.step === 1 && !busy);
    if (q.step > 0 && q.bl >= 1 && !busy) return lose(q, res, 'The boat filled with water', 'Everyone was pulled out, cold but alive. Hold E to bail before it is half full, and turn the bow into every big wave.');
    if (q.step === 0) return moorAt(sShel, 'A man with a lamp is calling from the cyclone shelter', P.cyc, () => opening(q, B));
    if (q.step === 1) return roofs(dt, B, spd, env, res, U, q);
    if (q.step === 2) return eye(dt, B, spd, env, res, U, q);
    if (q.step === 3) { if (busy) return; if (!q.yb) { q.yb = 1; sayNow(SAY.yback, 3); } B.vz += 0.16 * dt * storm; const [x, z] = [P.cyc[0] - OX, P.cyc[1] - OZ], d = Math.hypot(x - B.x, z - B.z); surge(dt, B, q, U, 15, d > 42 && storm > 0.6); moorAt(sShel, 'Row Ratna home, to the lights of the shelter', P.cyc, () => finale(q, B, res)); return; }
  }
  function opening(q, B) { const L = headOf(vol);
    runScene([{ dur: 5, cam: [pt(-9, 1.9, -24), pt(-6, 2.3, -17)], at: [pt(-1, 3.2, -3)] }, faceShot(vol, LN.a1, 5), { dur: 5.4, line: LN.a2, cam: [vp(33, 3.6, 9), vp(27.5, 2.9, 13)], at: [vp(10, 1.7, 25), vp(8, 1.6, 26)] }, majhiShot(LN.a3, 4, L), faceShot(vol, LN.a4, 5)], SG, () => { off(); q.st = 0; mark(q, B, 1); go(1); }); }
  const off = () => { const m = C.getMoor(); if (m) { m.release = true; m.rt = 9; } };

  function roofs(dt, B, spd, env, res, U, q) { const { press, moorAt, busy } = U, n = safe(q), a = aboard(q); if (busy) return; if (!hops.length) q.st += dt; else { const k = Math.max(0, 1 - dt * 2.6); B.vx *= k; B.vz *= k; }
    // a roof that goes under with people on it ends the attempt
    for (const r of H) { if (!q.g.some((v, g) => v === 0 && HOUSE[g] === r.h)) continue; const l = lostAt(r.h) - q.st; if (l < 0) return lose(q, res, 'The water took a roof', 'The people held on to a tree until the coast guard came. Look at the roofs: the lowest one goes under first, wherever it stands.'); if (l < 45 && !q['sk' + r.h]) { q['sk' + r.h] = 1; sayNow(SAY.ysink, 2.6); } }
    let near = null, nd = 1e9; for (const r of H) { if (!q.g.some((v, g) => v === 0 && HOUSE[g] === r.h)) continue; const d = edge(r, B.x, B.z); if (d < nd) { nd = d; near = r; } }
    const dS = Math.hypot(P.cyc[0] - OX - B.x, P.cyc[1] - OZ - B.z), soon = Math.min(...H.map(r => q.g.some((v, g) => v === 0 && HOUSE[g] === r.h) ? lostAt(r.h) - q.st : 1e9));
    U.watch('Safe', n / 10, n + '/10'); if (soon < 1e8) gauge(Math.min(1, q.st / RISE), 'The water' + (soon < 75 ? ' · a roof is going under!' : ''), soon < 75, droplet);
    surge(dt, B, q, U, 52, nd > 9 && dS > 34 && !hops.length);
    if (hops.length) { hands = true; return ui.objective('Hold the boat steady', 'they are climbing in', null); }
    const room = 3 - a; if (Z && Z.s < 4) return ui.objective('Turn the bow into the wave', 'or it comes over the side', null);
    if (near && nd < 3.4 && room > 0) { const at = near.h, g = q.g.findIndex((v, i) => v === 0 && HOUSE[i] === at), no = at === 3 && q.g[2] === 0 ? 'yold' : at === 4 && (q.g[0] === 0 || q.g[1] === 0) ? 'ymen' : null; U.tgt(null);
      if (no) { if (!(q.nt > 0)) { q.nt = 11; sayNow(SAY[no], 3.4); } q.nt -= dt; return ui.objective(at === 3 ? 'He won’t leave without his son' : 'They send you to the others first', at === 3 ? 'the son is on the tin roof, farthest out' : 'bring the old couple and the children', null); }
      if (size(g) > room) return ui.objective('Not enough room for ' + near.who, 'take the others to the shelter first', null);
      if (spd > 1.9) U.ask('slow'); hands = true; const k = 'bd' + g; U.hold(k, 'Aboard', HOLD[g]); ui.objective('Take ' + (at === 4 ? 'a man' : near.who) + ' aboard', press('Aboard', 'help them in'), null);
      if (!q['h' + g]) { q['h' + g] = 1; if (g < 4) sayNow(SAY[['ynani', 'ymom', 'ysis', 'yold2'][g]], 3); }
      if (q[k] >= 1) { q[k] = 0; q.g[g] = 1; let i = 0; for (const o of folk) if (o.g === g) { const s = free()[0]; o.seat = s; o.st = 'hop'; hops.push({ f: o.f, k: s, t: -0.55 * i++, done: () => place(o, 'in', s) }); } if (!free().length) q.fl = 1; }
      return; }
    if (q.fl) { q.fl = 0; if (q.g.includes(0)) sayNow(SAY.yfull, 2.4); }
    if (a && (!room || !q.g.includes(0) || dS < 26)) return moorAt(sShel, 'Take them to the shelter', P.cyc, () => unload(q, B));
    if (a) { U.tgt(P.cyc); return ui.objective('Fetch more people, or take these to the shelter', room + (room > 1 ? ' seats free' : ' seat free') + ' · shelter ' + U.dist(P.cyc), null); }
    U.tgt(null); if (near && nd < 24) return ui.objective('Come in close to ' + near.who, Math.round(nd) + ' m', null); ui.objective('Row to a roof: which one goes under first?', '3 seats · ' + (10 - n) + ' people waiting', null); }

  function unload(q, B) { const came = folk.filter(o => q.g[o.g] === 1); q.g = q.g.map(v => v === 1 ? 2 : v); came.forEach(o => place(o, 'safe')); q.bl = Math.max(0, q.bl - 0.25); if (!q.g.includes(0)) return theEye(q, B); mark(q, B, 1); const [u] = deckAt(came[0].i), old = came.some(o => o.g === 0);
    q.sg = Math.max(q.sg || 0, 20); runScene([{ dur: 3.4, line: old ? ['s_ybless', 'Grandmother', SAY.ybless[0], SAY.ybless[1]] : ['s_ymore', 'Volunteer', SAY.ymore[0], SAY.ymore[1]], cam: [pt(u - 1.6, 4.1, -9.4), pt(u - 0.8, 4.2, -8.4)], at: [pt(u + 0.6, 3.75, -3.6)] }], SG, () => { off(); go(1); }); }
  // ---------- the wind dies
  function theEye(q, B) { q.scn = 1; const mom = folk[2].f, man = folk[9].f; q.et = 0; mark(q, B, 2); wave.visible = false; Z = null; raft.visible = true; const dim = (u, dt) => weather(dt || 0.016, { t: performance.now() / 1000, tide: level }, 0, true);
    runScene([{ dur: 6, cam: [pt(-13, 1.7, -22), pt(-10, 1.9, -19)], at: [pt(0, 4.5, 0), pt(3, 7.5, 0)], act: dim }, close(mom, LN.b1, 3.6, dim), faceShot(vol, LN.b2, 6, dim), close(mom, LN.b3, 4, dim), faceShot(man, LN.b4, 4.6, dim), { dur: 4.6, line: LN.b5, cam: [() => new V3(raft.position.x + 34, 3.6, raft.position.z - 40), () => new V3(raft.position.x + 24, 2.9, raft.position.z - 28)], at: [() => new V3(raft.position.x, 1.2, raft.position.z)], act: dim }], SG, () => { q.scn = 0; storm = 0; q.bl = 0; off(); q.ck.step = 2; go(2); }); }
  // the raft turns slowly and drifts out; once her lamp is gone it slides away faster
  function raftTick(dt, env, q) { const on = q.step === 2 || (q.scn && q.step === 1) || (q.step === 3 && q.r); raft.visible = !!on; if (!on) return; if (q.step === 2 && !q.r) { q.rot = (q.rot || 0) + dt * 0.05; const v = q.lo && q.lo < 22 ? 1.7 : 0.12; if (q.lo) q.lo += dt; q.rx += -0.45 * v * dt; q.rz += 0.89 * v * dt; } const r = window._sea && window._sea.ride(q.rx, q.rz, q.rot || 0, 1.6, 1.2); raft.position.set(q.rx, env.tide + (r ? r.y : 0), q.rz); raft.rotation.set(r ? r.pitch : 0, q.rot || 0, r ? r.roll : 0, 'YXZ'); const lit = !q.lo; if (raft.lit !== lit) { raft.lit = lit; raft.traverse(o => { if (o.isSprite) o.visible = lit; }); lampR.visible = lit; } }
  let ans = null; const canCall = () => { const q = S.q; return !!(q && q.id === 'cyclone' && q.step === 2 && q.lo && !q.r && !(q.cl > 0)); };
  function shout() { const q = S.q; if (!canCall()) return; q.cl = 6.5; q.cn = (q.cn || 0) + 1; sayNow(SAY.yratna, 1.8); sfx.shout && sfx.shout(); ans = { t: 1.9, on: 0 }; }
  function eye(dt, B, spd, env, res, U, q) { if (U.busy) return; q.et = (q.et || 0) + dt; if (q.cl > 0) q.cl -= dt; const left = EYE - q.et, d = Math.hypot(raft.position.x - B.x, raft.position.z - B.z), e = edge(raftR(q), B.x, B.z), T = tags[5];
    if (left < -70) return lose(q, res, 'The storm closed over the river', 'The coast guard found Ratna at first light, still on her roof. Row straight for the light, and when it goes out, call and listen.');
    if (left > 0) gauge(clamp(q.et / EYE, 0, 1), left < 40 ? 'The eye is passing · hurry!' : 'The eye of the storm', left < 40, eyeI); else { gauge(1, 'The wind is back · hurry!', true, eyeI); if (!q.w2) { q.w2 = 1; sky = 'back'; sfx.thunder && sfx.thunder(1); ui.bolt && ui.bolt(); } surge(dt, B, q, U, 24, e > 10); }
    if (!q.lo && d < 105) { q.lo = 0.01; sayNow(SAY.ydark, 3); sfx.gust && sfx.gust(1); q.cl = 3.2; }
    let see = false; if (ans) { ans.t -= dt; if (!ans.on && ans.t < 0) { ans.on = 1; ans.t = 5; sayNow(SAY.yhere, 2.4); } else if (ans.on) { see = true; if (ans.t < 0) ans = null; } } tag(T, see && e > 5, raft.position.x, 2.1, raft.position.z, B);
    if (e < 3.4) { if (spd > 1.9) U.ask('slow'); hands = true; U.tgt(null); U.hold('rt', 'Pull', 2.2); ui.objective('Pull Ratna off the roof', U.press('Pull', 'pull her into the boat'), null); if (q.rt >= 1) { q.rt = 0; found(q, B); } return; }
    if (!q.lo) { U.tgt([raft.position.x + OX, raft.position.z + OZ]); return ui.objective('Row to the light on the water', Math.round(d) + ' m', null); }
    U.tgt(null); if (canCall()) window._shoutP = { p: 0, txt: '', label: 'Ratna', near: true }; ui.objective(e < 26 ? 'She is right here: come alongside' : 'Her lamp is out: call her and listen', see || e < 26 ? Math.round(d) + ' m' : isTouch() ? 'tap Shout' : 'press H to call', null); }
  function found(q, B) { q.r = 1; ans = null; tags[5].classList.remove('on'); hops.length = 0; seatRatna(1); dipK = 1; sky = 'back'; const s = () => boat.localToWorld(new V3(0.5, 1.0, -1.9)), s2 = () => boat.localToWorld(new V3(0.36, 0.95, -1.35)); mark(q, B, 3); q.ck.r = 1;
    runScene([{ dur: 3.6, line: ['s_yhold', 'Majhi', SAY.yhold[0], SAY.yhold[1]], cam: [s, s2], at: [() => boat.localToWorld(new V3(0, 0.62, 0.75))] }, { dur: 3.6, cam: [() => boat.localToWorld(new V3(2.4, 1.7, 6)), () => boat.localToWorld(new V3(1.8, 1.5, 5))], at: [() => boat.localToWorld(new V3(0, 2.4, -9))], start: () => { q.et = EYE; ui.bolt && ui.bolt(); sfx.thunder && sfx.thunder(1); } }], scene, () => { q.ck.step = 3; q.sg = 9; go(3); }); }
  // ---------- first light
  function finale(q, B, res) { q.end = 1; Z = null; wave.visible = false; window._dip = null; seatRatna(2); q.r = 2; q.bl = 0; const mom = folk[2], far = folk[5], sis = folk[6], el = folk[7]; saved = null;
    mom.f.position.set(0.3, FL, -4.2); mom.f.rotation.y = -Math.PI / 2 - 0.25; ratna.position.set(-0.42, FL, -4.22); ratna.rotation.y = Math.PI / 2 + 0.25;
    const light = () => { baby.visible = true; sis.f.add(baby); baby.position.set(0.0, 1.13, 0.19); baby.rotation.set(0.3, 0, -0.16); const R = sis.f.userData.real; if (R) R.arms = [['RightArm', 'RightForeArm', [-0.2, -0.93, 0.25]], ['RightForeArm', 'RightHand', [0.62, 0.22, 0.75]], ['LeftArm', 'LeftForeArm', [0.2, -0.93, 0.25]], ['LeftForeArm', 'LeftHand', [-0.62, 0.05, 0.78]]]; tideWas = 1.1; dawnK = 0.02; storm = 0; loud = null; };
    const rise = to => (u, dt) => { dawnK = Math.min(to, dawnK + (dt || 0.016) * 0.11); }, H0 = headOf(vol);
    runScene([{ dur: 4.2, line: LN.c1, cam: [pt(-1.7, 4.5, -7.6), pt(-1.1, 4.4, -6.7)], at: [pt(-0.05, 3.95, -4.2)] }, faceShot(ratna, LN.c2, 5), { dur: 7, start: () => { light(); ui.black && ui.black(0); }, cam: [pt(-22, 5.6, -30), pt(-15, 4.2, -22)], at: [pt(0, 3.6, 0)], act: rise(0.75) }, faceShot(far.f, LN.c3, 5.6, rise(0.8)), { dur: 4.4, cam: [pt(3.8, 4.7, -6.6), pt(4.1, 4.5, -5.9)], at: [pt(4.35, 4.1, -4.1)], act: rise(0.85) }, faceShot(vol, LN.c4, 5, rise(0.9)), majhiShot(LN.c5, 5, H0), { dur: 6.5, cam: [vp(52, 7, -44), vp(44, 5.4, -36)], at: [vp(0, 1.4, 6)], act: rise(1) }], SG, () => { const R = sis.f.userData.real; if (R) R.arms = null; scene.add(baby); hide(); go(8); res.pass(q.pay, 'Eleven people, and one more by morning', 'The village is gone until the water falls. Everyone who lived in it is on the shelter’s steps, and the youngest is called Tufan.'); }); }

  const bail = dt => { const q = S.q; if (!live || !q || hands || q.step < 1 || q.end || !(q.bl > 0)) return false; q.bl = Math.max(0, q.bl - dt * 0.085); if ((q.sc = (q.sc || 0) - dt) <= 0) { q.sc = 0.7; sfx.splash && sfx.splash(0.22); } return true; };
  const resume = q => { const c = saved; saved = null; if (!c) return null; Object.assign(q, { step: c.step, g: c.g.slice(), st: c.st, r: c.r, bl: 0, ck: c }); return c; };
  const bump = vn => { const q = S.q; if (live && q && vn > 0.8) q.bl = Math.min(1, (q.bl || 0) + 0.05); };
  return { sShel, update, reset: hide, hide, resume, shout, bail, bump, get canShout() { return canCall(); }, get bilge() { return live && S.q ? S.q.bl || 0 : 0; }, get rain() { return live ? storm * (dawnK ? 0 : 1) : 0; }, folk, H, raftAt: () => raft && raft.position, edge, level: () => level, hops, get Z() { return Z; }, lostAt, HOUSE, _t: { get storm() { return storm; } } };
}
