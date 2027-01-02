// Mission 23 · দুখের চর (Dec 24): Dukhe's island, from the story of Bonbibi, told as an old boatman's tale.
// Dhona the honey trader has seven boats and no honey. Dakshin Rai, the tiger lord of the forest, promised him seven boats of it for one boy.
// You row the last of the seven. You cut the rope, go back alone against the tide, and find Dukhe before the tiger does.
// What is from the old story: Dhona's seven boats, the bargain in a dream, the boy sent for firewood, the mother's advice to call Bonbibi, Rai's promise,
// Seko the crocodile who carries Dukhe home, the mother who has gone blind with weeping. What is ours: the majhi who goes back.
import { makeFire } from './fire.js?v=358';
import { flyCloud } from './fireflies.js?v=358';

const D = 'Dhona', K = 'Dukhe', M = 'Majhi', R_ = 'Dakshin Rai', BB = 'Bonbibi', N = 'Old boatman', MA = 'Mother';
export const K23_LN = {
  n1: ['q_dk1', N, 'অনেক আগের কথা। ধোনাই মহাজনের সাত নাও গেছিলো মধু আনতে।', 'This was long ago. Dhona the trader took seven boats to the forest for honey.'],
  n2: ['q_dk2', N, 'সাত নাও ভইরা মধু আইলো। তিন দিনে এক ফোঁটাও ছিলো না, এক রাইতে সব ভরলো। ক্যামনে?', 'For three days, not one drop. Then in one night all seven boats were full. How?'],
  a1: ['q_dk3', D, 'দুখে রে, যা তো বাবা। রান্ধনের লাইগা শুকনা কাঠ নিয়া আয়।', 'Dukhe, my boy, go and fetch dry wood for the cooking.'],
  a2: ['q_dk4', K, 'যাই, চাচা। আমারে থুইয়া যাইও না কিন্তু।', 'I am going, uncle. Don’t leave without me.'],
  a3: ['q_dk5', D, 'নাও ছাড়ো! জলদি! জোয়ার ধরো!', 'Push off! Quick! Catch the tide!'],
  a4: ['q_dk6', M, 'দুখে তো চরে রইয়া গেল!', 'But Dukhe is still on the island!'],
  a5: ['q_dk7', D, 'দক্ষিণ রায় স্বপ্নে আইছিলো। দুখেরে দিলে সাত নাও মধু। মুখ বন্ধ রাখো, মাঝি।', 'Dakshin Rai came to me in a dream. Seven boats of honey for Dukhe. Keep your mouth shut, majhi.'],
  b1: ['q_dk8', K, 'মাঝি ভাই! আমি জানতাম, কেউ একজন আইবো।', 'Majhi! I knew somebody would come.'],
  b2: ['q_dk9', R_, 'ধোনাই কথা দিছে। এই পোলা আমার।', 'Dhona gave his word. This boy is mine.'],
  b3: ['q_dk10', M, 'দুখে, আমার পিছে থাক। আগুনরে বাঘে ডরায়।', 'Dukhe, stay behind me. A tiger fears fire.'],
  c1: ['q_dk11', BB, 'দক্ষিণ রায়, থামো। যে আমারে ডাকে, সে আমার।', 'Dakshin Rai, stop. Whoever calls me is mine.'],
  c2: ['q_dk12', R_, 'ক্ষমা দেও, বনবিবি। তোমার নামে যে আইবো, তারে আমি ছুঁমু না।', 'Forgive me, Bonbibi. Whoever comes in your name, I will not touch.'],
  c3: ['q_dk13', BB, 'লোভ নিয়া বনে আইসো না। যেটুক লাগে, সেটুক নিও।', 'Do not come to the forest with greed. Take only what you need.'],
  c4: ['q_dk14', BB, 'সেকো তোমাগো বাড়ি নিয়া যাইবো।', 'Seko will take you home.'],
  e1: ['q_dk15', K, 'মা, আমি। আমি দুখে।', 'Mother, it is me. It is Dukhe.'],
  e2: ['q_dk16', MA, 'কে? দুখে? আমার চোখের আলো ফিরা আইলো!', 'Who? Dukhe? The light has come back to my eyes!'],
  e3: ['q_dk17', M, 'এই মধু কে থুইয়া গেল?', 'Who left this honey here?'],
  e4: ['q_dk18', N, 'সেই থাইকা যে বনে যায়, সে আগে বনবিবির নাম নেয়।', 'Ever since, whoever goes into the forest says the name of Bonbibi first.']
};
export const K23_SAY = {
  dkcall0: ['মাঝি ভাই! আমারে থুইয়া যাইও না!', 'Majhi! Don’t leave me here!', K],
  dkcall1: ['ও চাচা! নাও ফিরাও!', 'Uncle! Turn the boats round!', K],
  dkcut: ['পোলাডারে থুইয়া আমি বাড়ি যামু না।', 'I am not going home without that boy.', M],
  dkwarn: ['কই যাও, মাঝি? বাঘে খাইবো তোমারে!', 'Where are you going, majhi? The tiger will eat you!', D],
  dkheavy: ['মধুর ভারে নাও চলে না।', 'The boat is too heavy with honey.', M],
  dksmoke: ['ওই যে ধোঁয়া! দুখে আগুন জ্বালাইছে।', 'Smoke! Dukhe has lit a fire.', M],
  dkwood: ['দুখের হাতের কাঠ। এই পথেই গেছে।', 'Dukhe dropped this wood. He went this way.', M],
  dkpug: ['কাঠের উপরে বাঘের পাড়া। পিছে পিছে গেছে।', 'A tiger’s foot on top of the wood. It is following him.', M],
  dkback: ['পিছা! আগুন দেখছস?', 'Back! Do you see this fire?', M],
  dkbehind: ['মাঝি ভাই! ওই দিকে!', 'Majhi! Over there!', K],
  dkout: ['আগুন নিভা গেল!', 'The fire has gone out!', K],
  dkma: ['মায় কইছে, বিপদে পড়লে বনবিবিরে ডাকিস।', 'Mother told me: in danger, call Bonbibi.', K],
  dkbb1: ['বনবিবি!', 'Bonbibi!', K],
  dkbb2: ['বনবিবি গো!', 'O Bonbibi!', M],
  dkbb3: ['বনবিবি! আমাগো বাঁচাও!', 'Bonbibi! Save us!', K],
  dkfly: ['আমরা তো উড়তাছি, মাঝি ভাই!', 'Majhi, we are flying!', K],
  dkfleet: ['দুখে?! তুই বাঁইচা আছস?', 'Dukhe?! You are alive?', D],
  dkbye: ['ভালো থাইকো, সেকো!', 'Go well, Seko!', K]
};
for (const k in K23_SAY) K23_SAY[k][3] = 's_' + k;
// places (map): the landing on the island's north shore, the way in through the trees, Dukhe's fire, and his mother's ghat up the river
const WAY = [[-655, 1717], [-660, 1728], [-651, 1738], [-638, 1743], [-634, 1754], [-622, 1761], [-612, 1769]], FIRE = WAY[WAY.length - 1];
export const K23_AT = { land: [-655, 1700], fire: FIRE, home: [-112, 846] };
export const K23_CLEAR = [...WAY.slice(0, -1).flatMap((p, i) => { const b = WAY[i + 1]; return [[p[0], p[1], 3.2, -90], [(p[0] + b[0]) / 2, (p[1] + b[1]) / 2, 2.8, -90]]; }), [FIRE[0], FIRE[1], 10.5, -90], [-648, 1721, 6, -90], [-605.5, 1777.5, 4.8, -90]];
const LIGHT = 180, JARS = 6; // seconds of daylight left when he cuts the rope; jars of honey in his boat

// a boy's head on a grown man's model: a shorter jaw, a small nose, round cheeks, and the whole head larger against the body. Done once, on the shared shape
function boyFace(R) { const m = R.meshes[0], g = m.geometry; if (g.userData.boy) return; g.userData.boy = 1; const P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, h = m.skeleton.bones.findIndex(b => /Head$/.test(b.name)), CX = 7740, EY = 14950, Y0 = 13500, CZ = 1500, sm = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  for (let i = 0; i < P.count; i++) { let w = 0; for (const k of ['X', 'Y', 'Z', 'W']) if (I['get' + k](i) === h) w += W['get' + k](i); if (!(w > 0)) continue; w = Math.min(1, W.normalized || w <= 1 ? w : w / 255); let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const x0 = x, y0 = y, z0 = z, front = sm(1500, 2300, z);
    x = CX + (x - CX) * (1 - 0.1 * sm(14450, 13800, y) + 0.05 * front * sm(14250, 14550, y) * sm(15100, 14700, y)); if (z > 2480 && Math.abs(x - CX) < 420) z = 2480 + (z - 2480) * (1 - 0.45 * sm(14200, 14420, y) * sm(15000, 14800, y)); if (y < EY) y = EY + (y - EY) * 0.84; else y = EY + (y - EY) * 1.03;
    x = CX + (x - CX) * 1.13; y = Y0 + (y - Y0) * 1.1; z = CZ + (z - CZ) * 1.13; P.setXYZ(i, x0 + (x - x0) * w, y0 + (y - y0) * w, Math.max(0, z0 + (z - z0) * w)); }
  (P.data || P).needsUpdate = true; }

export function makeDukhe23(C) {
  const { THREE, scene, boat, cargo, figure, woman, castWant, clipOf, walkTo, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, bankN, bankD, OX, OZ, P, S, site, go, sayNow, field, stepOn, setWeather, gauge, onFoot, pug, fireLight, WT, bb } = C;
  const V3 = THREE.Vector3, LN = K23_LN, SAY = K23_SAY, few = document.body.classList.contains('touch'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = k => k * k * (3 - 2 * k), rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const floorY = (x, z) => window.standY ? window.standY(x, z) : C.gY(x, z), lam = o => new THREE.MeshLambertMaterial(o), std = o => new THREE.MeshStandardMaterial(o), L = p => [p[0] - OX, p[1] - OZ];
  let live = false, T = null, saved = null, R = null, tig = null, lastB = null; const Z = {}; // Z: what lasts only while the mission runs; the rest is in S.q, which is saved
  const camera = () => window.majhiDebug.camera, F0 = L(FIRE);

  // ---------- things, built the first time the mission is played
  const bark = () => std({ color: '#6e5a44', roughness: 1 });
  function sail(k) { const g = new THREE.Group(), cols = ['#a8713f', '#8d5a3a', '#b98a55', '#9a6b48', '#a5553a', '#b0905f'], W = 2.5, H = 2.9, G = new THREE.PlaneGeometry(W, H, 10, 10), p = G.attributes.position, c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = cols[k % 6]; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 7; i++) { const u = rnd(k * 9 + i) * 200, v = rnd(k * 5 + i + 40) * 200, w = 30 + rnd(i + k) * 50; x.fillStyle = ['rgba(60,34,20,.35)', 'rgba(214,180,128,.4)', 'rgba(120,48,34,.4)'][i % 3]; x.fillRect(u, v, w, w * 0.8); x.strokeStyle = 'rgba(30,18,10,.5)'; x.setLineDash([5, 4]); x.strokeRect(u, v, w, w * 0.8); } x.setLineDash([]); x.strokeStyle = 'rgba(40,24,14,.45)'; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(i * 51, 0); x.lineTo(i * 51, 256); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / W * 2, v = p.getY(i) / H * 2; p.setZ(i, -0.55 * (1 - u * u) * (1 - v * v * 0.7)); } G.computeVertexNormals(); const s = new THREE.Mesh(G, std({ map: t, roughness: 1, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.06 })); s.position.y = 2.45; s.castShadow = true;
    const pole = (r, l, rz, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, l, 6), bark()); m.rotation.z = rz; m.position.y = y; m.castShadow = true; return m; }; g.add(s, pole(0.05, 4.1, 0, 2.05), pole(0.03, 2.7, Math.PI / 2, 3.9), pole(0.03, 2.7, Math.PI / 2, 1.02)); return g; }
  const MEN = [['gbeard', '#efe6d0', '#f3ecdc'], ['elder', '#5b4a36', '#d8cbb0'], ['boatman', '#3f6b45', '#e8e0cc'], ['gshawl', '#4a4438', '#c9b48a'], ['bawali', '#6b3a2a', '#d9c7a0'], ['gbrown', '#2e4a6e', '#e8e0cc']];
  function bundle(k) { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02 + 0.008 * rnd(i + k), 0.026, 0.62 + 0.25 * rnd(i * 3 + k), 5), T0.wood); m.rotation.set(Math.PI / 2 + (rnd(i + k * 7) - 0.5) * 0.12, 0, (rnd(k + i * 5) - 0.5) * 0.7); m.position.set((i - 1.5) * 0.06, 0.035 + (i % 2) * 0.035, 0); m.castShadow = true; g.add(m); } return g; }
  const T0 = {};
  function build() { if (T) return T; T0.wood = std({ color: '#a48661', roughness: 1 }); P.dkland = C.snap(...K23_AT.land); P.dkhome = C.snap(...K23_AT.home); T = { g: new THREE.Group(), F: [], wood: [], eyes: [], logs: [] }; scene.add(T.g); T.home = site(P.dkhome, 5, []);
    // the shore of the island: where the water ends, right in front of the way in
    { let [x, z] = L(WAY[0]); const [nx, nz] = bankN(x, z); for (let k = 0; k < 60 && bankD(x, z) > 0.2; k++) { x -= nx * 0.4; z -= nz * 0.4; } T.shore = [x, z]; T.n = [nx, nz]; }
    // Dhona's boats under sail
    MEN.forEach(([cast, a, b], k) => { const g = new THREE.Group(), s = sail(k); s.position.set(0, 0.1, -0.35); g.add(s); const f = figure(a, b, null); f.position.set(0, 0.2, 1.55); f.rotation.y = Math.PI; g.add(f); castWant.push([f, cast, 1]); const jars = new THREE.Group(); for (let i = 0; i < 4; i++) { const p = C.makePot(); p.position.set(i % 2 ? 0.2 : -0.2, 0.2, -1.6 + Math.floor(i / 2) * 0.45); jars.add(p); } g.add(jars); T.g.add(g); T.F.push({ g, f, k, x: 0, z: 0, psi: 0, v: 0 }); });
    T.dhona = figure('#efe6d0', '#f3ecdc', null); T.g.add(T.dhona); castWant.push([T.dhona, 'gbeard']);
    T.boy = { f: figure('#7a3030', '#efe2c0', null, 0.86), x: F0[0], z: F0[1], clip: '' }; T.g.add(T.boy.f); castWant.push([T.boy.f, 'dukhe']); T.sit = figure('#7a3030', '#efe2c0', null, 0.86); T.g.add(T.sit); castWant.push([T.sit, 'dukhe', 1]);
    T.inBoat = figure('#7a3030', '#efe2c0', null, 0.86); T.inBoat.position.set(0, -0.27, 0.85); cargo.add(T.inBoat); castWant.push([T.inBoat, 'dukhe', 1]);
    T.jars = []; for (let i = 0; i < JARS; i++) { const p = C.makePot(); p.scale.setScalar(1.12); p.position.set(i % 2 ? 0.21 : -0.21, -0.4, -1.45 + Math.floor(i / 2) * 0.52); cargo.add(p); T.jars.push(p); }
    T.ma = woman('#e6dfd0', '#c9c0ae', true, 0.95); T.ma.position.set(0.1, 0, 0.3); T.ma.rotation.y = Math.PI; T.home.g.add(T.ma); castWant.push([T.ma, 'nani']); T.son = figure('#7a3030', '#efe2c0', null, 0.86); T.son.position.set(-0.35, 0, -0.75); T.home.g.add(T.son); castWant.push([T.son, 'dukhe']);
    T.gift = new THREE.Group(); for (let i = 0; i < 7; i++) { const p = C.makePot(); p.scale.setScalar(1.15); p.position.set(-0.75 + (i % 2) * 0.36, 0, 1.0 + i * 0.36); T.gift.add(p); } T.home.g.add(T.gift);
    // the fire he lit, the smoke that shows it from the river, and the firewood he let fall
    T.fire = new THREE.Group(); { const y = floorY(...F0); T.fire.position.set(F0[0], y, F0[1]); const f = T.flame = makeFire(THREE, 1.25); f.position.y = 0.1; T.fire.add(f); for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.9, 6), lam({ color: '#33241a' })); const a = i / 7 * 6.283; m.position.set(Math.cos(a) * 0.22, 0.12, Math.sin(a) * 0.22); m.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * -1.1); T.fire.add(m); } T.ember = C.glow(T.fire, 0, 0.35, 0, 3.4, 0.9, false, '#ff8a3a'); T.g.add(T.fire); }
    const puff = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.283, r = 26 * Math.sqrt(rnd(i + 31)), x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, q = 18 + rnd(i + 60) * 18, G = g.createRadialGradient(x, y, 0, x, y, q); G.addColorStop(0, 'rgba(255,255,255,.22)'); G.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = G; g.fillRect(0, 0, 128, 128); } return new THREE.CanvasTexture(c); })();
    T.smoke = []; for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, rotation: i * 2.1, color: '#38322e', transparent: true, depthWrite: false, opacity: 0, fog: false })); T.g.add(s); T.smoke.push(s); }
    WOODS().forEach(([x, z, yaw], k) => { const b = bundle(k); b.position.set(x, floorY(x, z) + 0.01, z); b.rotation.y = yaw; T.g.add(b); T.wood.push(b); const g = C.glow(b, 0, 0.12, 0, 0.9, 0.35, false, '#ffcf8a'); b.userData.gl = g; });
    for (let k = 0; k < 4; k++) { const g = new THREE.Group(), m = new THREE.SpriteMaterial({ map: C.glowTex, color: '#ffc23a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }); for (const s of [-0.075, 0.075]) { const e = new THREE.Sprite(m); e.scale.setScalar(0.13); e.position.x = s; g.add(e); } g.userData.m = m; T.g.add(g); T.eyes.push(g); }
    // the burning brand in the majhi's hand
    T.brand = new THREE.Group(); { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.034, 1.0, 7), std({ color: '#4a3323', roughness: 1 })); st.position.y = 0.1; const f = T.bf = makeFire(THREE, 0.75); f.position.y = 0.55; T.brand.add(st, f); T.bg = C.glow(T.brand, 0, 0.8, 0, 2.4, 0.9, false, '#ff9a4a'); } scene.add(T.brand);
    // fireflies that gather when somebody calls her
    { const n = few ? 120 : 220, G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); G.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); T.ff = new THREE.Points(G, flyCloud(THREE)); T.ff.frustumCulled = false; T.ff.userData.n = n; T.g.add(T.ff); }
    // the rope: Dhona's boat pulls him, later Seko does
    { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new V3(), new V3(0, 0, 1)), 12, 0.024, 5), lam({ color: '#c9b27a' })); m.frustumCulled = false; T.g.add(m); T.rope = m; }
    for (let i = 0; i < 18; i++) { const r = 0.3 + 0.1 * rnd(i), l = 3.8 + rnd(i + 9) * 1.6, g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, l, 9), bark()); m.rotation.z = Math.PI / 2; m.castShadow = true; g.add(m); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 1.1, 5), m.material); b.position.set((k - 1) * l * 0.3, 0.45, 0.1); b.rotation.set(0.4 * (k - 1), 0, 0.5 - k * 0.4); g.add(b); } T.g.add(g); T.logs.push(g); }
    // streaks of foam: they show where the tide runs hard
    { const n = few ? 60 : 110, m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.55, 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: C.glowTex, color: '#efe4d2', transparent: true, opacity: 0.34, depthWrite: false }), n); m.frustumCulled = false; T.g.add(m); T.foam = { m, p: Array.from({ length: n }, (_, i) => ({ x: 1e6, z: 0, t: rnd(i) * 4 })) }; }
    route(); hide(true); return T; }
  // points along the way in, by distance walked
  const wayAt = u => { const w = WAY.map(L), s = [0]; for (let i = 1; i < w.length; i++) s.push(s[i - 1] + Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1])); const d = u * s[s.length - 1]; let i = 1; while (i < s.length - 1 && s[i] < d) i++; const k = (d - s[i - 1]) / (s[i] - s[i - 1]), a = w[i - 1], b = w[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))]; };
  const WOODN = 6, WOODS = () => Array.from({ length: WOODN }, (_, i) => { const [x, z, y] = wayAt(0.1 + i * 0.145), o = (i % 2 ? 1 : -1) * 0.7; return [x + Math.cos(y) * o, z - Math.sin(y) * o, y + rnd(i) * 2]; });

  // ---------- the way home, from the island to the ghat: Seko swims it
  function route() { const F = field(P.dkhome), pts = [[...P.dkland]]; let [x, z] = pts[0]; for (let k = 0; k < 900; k++) { const n = stepOn(F, x, z, 5); if (!n) break; [x, z] = n; pts.push([x, z]); if ((F(x, z) ?? 0) < 10) break; } const w = pts.map(L);
    for (let r = 0; r < 30; r++) { for (let i = 1; i < w.length - 1; i++) { const p = w[i], dd = bankD(p[0], p[1]); if (dd > -15) { const [nx, nz] = bankN(p[0], p[1]), k = Math.min(1, (dd + 15) * 0.1); if (bankD(p[0] - nx * k, p[1] - nz * k) < dd) { p[0] -= nx * k; p[1] -= nz * k; } } } for (let i = 1; i < w.length - 1; i++) for (const k of [0, 1]) w[i][k] = (w[i - 1][k] + 2 * w[i][k] + w[i + 1][k]) / 4; }
    const s = [0]; for (let i = 1; i < w.length; i++) s.push(s[i - 1] + Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1])); R = { w, s, len: s[s.length - 1] }; R.obs = T.logs.map((_, i) => ({ s: 95 + i * (R.len - 230) / T.logs.length + rnd(i + 3) * 14, o: (rnd(i * 3 + 1) - 0.5) * 9, hit: 0 })); }
  const at = (s, o) => { s = clamp(s, 0, R.len - 0.01); let i = 1; while (i < R.s.length - 1 && R.s[i] < s) i++; const a = R.w[i - 1], b = R.w[i], l = R.s[i] - R.s[i - 1] || 1, k = (s - R.s[i - 1]) / l, c = R.w[Math.max(0, i - 3)], d = R.w[Math.min(R.w.length - 1, i + 2)], h = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1, hx = (d[0] - c[0]) / h, hz = (d[1] - c[1]) / h; return [a[0] + (b[0] - a[0]) * k - hz * o, a[1] + (b[1] - a[1]) * k + hx * o, hx, hz]; };
  const psiOf = (hx, hz) => Math.atan2(-hx, -hz);
  function ropeTo(a, b, sag) { const m = T.rope; m.visible = true; const q = m.geometry.attributes.position, n = b.clone().sub(a), l = Math.hypot(n.x, n.z) || 1, sx = -n.z / l, sz = n.x / l; for (let i = 0; i <= 12; i++) { const f = i / 12, x = a.x + n.x * f, y = a.y + n.y * f - Math.sin(f * Math.PI) * sag, z = a.z + n.z * f; for (let j = 0; j <= 5; j++) { const t = j / 5 * 6.283, c = Math.cos(t) * 0.026, s = Math.sin(t) * 0.026; q.setXYZ(i * 6 + j, x + sx * c, y + s, z + sz * c); } } q.needsUpdate = true; }

  // ---------- Dakshin Rai: the tiger, a head taller than any real one
  function tiger() { if (tig) return tig; const t = window.tigerClone && window.tigerClone(); if (!t) return null; t.mats.forEach(m => { m.opacity = 1; m.transparent = false; m.emissiveIntensity = 0.05; }); t.eyeM.opacity = 1; t.eyeM.color.set('#ffb01e'); WT.dress(t); t.g.scale.setScalar(1.28); scene.add(t.g); t.g.visible = false; return (tig = t); }
  function tPose(name, dt, ts = 1, lie = 0, up = 1) { const t = tig; t.unlie(); for (const k in t.A) t.A[k].setEffectiveWeight(k === name ? 1 : 0); if (t.A[name]) t.A[name].timeScale = ts; t.mix.update(dt); t.lie(lie, performance.now() / 1000, up, name === 'cat_run' && !lie); }
  function tPut(x, z, yaw) { tig.g.visible = true; tig.g.position.set(x, floorY(x, z), z); tig.g.rotation.set(0, yaw, 0); tig.eyeM.opacity = S.q && S.q.step === 5 ? 0.9 : 0; }

  // ---------- everything put where the state says
  function hide(first) { if (live || first) { document.body.classList.remove('k23'); window._skyMix = null; window._race = null; if (boat.userData.eng) boat.userData.eng.visible = true; window._footHold = window._wadeOut = false; if (window._sea) window._sea.want = 0; brandOff(); T.g.visible = T.brand.visible = false; T.home.j.g.visible = false; T.inBoat.visible = false; T.jars.forEach(p => { p.visible = false; }); if (tig) tig.g.visible = false; fireLight.intensity = 0; gauge(-1, '', false, ''); pug.g.visible = false; if (Z.pugs) { Z.pugs.forEach(p => p.removeFromParent()); Z.pugs = null; } sfx.hush && sfx.hush(false); bbAway(); ui.black && ui.black(0); for (const k in Z) delete Z[k]; } live = false; }
  const reset = () => { if (live) hide(); };
  const START = () => { build(); const [x, z] = T.shore, [nx, nz] = T.n; return { x: x - nx * 7 + 5 + OX, z: z - nz * 7 + OZ, psi: Math.PI / 2 + 0.25 }; };
  const resume = q => { const c = saved; saved = null; if (!c) return START(); Object.assign(q, { step: c.step, jr: c.jr, sun: 0, met: c.met, ck: c }); return c; };
  const mark = (q, B, step) => { q.ck = { step, jr: q.jr || 0, met: q.met || 0, x: B.x + OX, z: B.z + OZ, psi: B.psi }; };
  function lose(q, res, title, text) { const B = lastB; saved = q.ck || null; if (window._aboard) window._aboard(); hide(); go(21); res.fail(title, text); }

  // Bonbibi belongs to Mission 6 and its shrine: she is borrowed for one scene and given back
  function bbAway() { const g = bb.o.g; bb.flies.stop(); if (!g || !Z.bbHome) return; bb.set(0); bb.div(0); bb.o.lift = 0; Z.bbHome.p.add(g); g.position.copy(Z.bbHome.at); Z.bbHome = null; }
  function bbHere(x, z, tx, tz) { if (!bb.o.g || (!bb.o.R && window.castClone && window.castClone('bonbibi'))) { if (bb.o.g) bb.o.g.removeFromParent(); bb.make(); } const g = bb.o.g; if (!Z.bbHome) Z.bbHome = { p: g.parent, at: g.position.clone() }; scene.add(g); g.position.set(x, floorY(x, z), z); g.rotation.y = Math.atan2(tx - x, tz - z) + Math.PI; bb.o.lift = 0; }
  function bbTick(dt, t) { const o = bb.o; bb.flies.tick(dt); if (!Z.bbHome || !(o.op > 0)) return; o.lg.material.opacity = o.op * (0.85 + 0.15 * Math.sin(t * 9)); if (o.fx && o.div > 0) o.fx.tick(dt, t); if (o.R && o.R.mix) o.R.mix.update(dt); if (o.R && o.R.g) o.R.g.position.y = o.lift + Math.sin(t * 1.3) * 0.04 * o.div; if (o.deer) { o.deer.pose(o.walk ? 'walk' : 'look', dt, 0.9); o.deer.glow(); } }

  // ---------- scenes
  const bp = (x, y, z) => () => boat.localToWorld(new V3(x, y, z)), gp = (x, z, h) => () => new V3(x, floorY(x, z) + h, z);
  // a view of the shore: u along the bank, d inland
  const sh = (u, d, h) => () => { const [x, z] = T.shore, [nx, nz] = T.n, X = x - nz * u + nx * d, Zz = z + nx * u + nz * d; return new V3(X, Math.max(0, d > 0 ? floorY(X, Zz) : 0) + h, Zz); }, shXZ = (u, d) => { const v = sh(u, d, 0)(); return [v.x, v.z]; };
  const stand = (f, x, z, tx, tz) => { f.visible = true; f.position.set(x, floorY(x, z), z); if (tx != null) f.rotation.y = Math.atan2(tx - x, tz - z); };
  const footShot = (line, dur) => { const c = (a, s, h) => () => { const f = window._foot; if (!f) return bp(0, 1.6, 1)(); const y = f.yaw; return new V3(f.x - Math.sin(y) * a + Math.cos(y) * s, f.y + h, f.z - Math.cos(y) * a - Math.sin(y) * s); }; return { dur, line, cam: [c(1.35, 0.35, 1.62), c(1.1, 0.25, 1.6)], at: [c(0, 0, 1.5)] }; };
  function opening(q, B) { q.op = 1; const bo = T.boy, [ax, az] = shXZ(0.6, 2.2), [bx, bz] = shXZ(-0.7, 3.0), into = wayAt(0.16); stand(T.dhona, ax, az, bx, bz); bo.x = bx; bo.z = bz; T.sit.visible = false; stand(bo.f, bx, bz, ax, az); clipOf(bo, 'idle'); sfx.scene && sfx.scene('calm');
    const both = [sh(5.2, -2.6, 2.0), sh(3.6, -1.6, 1.8)];
    runScene([{ dur: 5.6, line: LN.n1, cam: [sh(30, -46, 8.5), sh(20, -38, 5.5)], at: [sh(-4, -8, 1.5), sh(-3, -4, 1.4)] }, { dur: 7, line: LN.n2, cam: [sh(-16, -15, 2.6), sh(-9, -12, 2.2)], at: [sh(-1, -9, 1.2), sh(2, -7, 1.1)] }, { dur: 1.6, cam: both, at: [sh(0, 2.4, 1.1)] }, faceShot(T.dhona, LN.a1, 4.6), faceShot(bo.f, LN.a2, 3.8),
      { dur: 4.4, cam: [sh(2.6, 0.4, 2.0), sh(2.0, 1.0, 1.9)], at: [() => bo.f.position.clone().setY(bo.f.position.y + 0.95)], act: (u, dt) => { const w = into, d = walkTo(bo, w[0], w[1], 1.7, dt); clipOf(bo, d > 0.2 ? 'walking' : 'idle'); bo.f.position.set(bo.x, floorY(bo.x, bo.z), bo.z); if (d > 0.2) bo.f.rotation.y = Math.atan2(w[0] - bo.x, w[1] - bo.z); } },
      { ...faceShot(T.dhona, LN.a3, 3.0), end: () => { bo.f.visible = false; } }, majhiShot(LN.a4, 3.0, headOf(T.dhona)), { ...faceShot(T.dhona, LN.a5, 7.6) }, { dur: 1.1, cam: [sh(16, -22, 3.2)], at: [sh(0, -8, 1)], act: u => ui.black && ui.black(u) }], scene, () => { T.dhona.visible = false; bo.f.visible = false; tow0(q, B); go(1); Z.fade = 1; }); }
  // the fleet runs before the flood tide to the north, his boat last on a rope
  const TA = L([-560, 1530]), TH = (() => { const dx = 140, dz = -290, l = Math.hypot(dx, dz); return [dx / l, dz / l]; })();
  function tow0(q, B) { q.tw = 0; B.x = TA[0]; B.z = TA[1]; B.psi = psiOf(...TH); B.vx = TH[0] * 2.6; B.vz = TH[1] * 2.6; B.r = 0; const c = camera(); c.position.set(B.x - TH[0] * 9, 4, B.z - TH[1] * 9); }

  // ---------- frame by frame
  function update(dt, B, spd, env, res, U) { const q = S.q, { press, busy } = U, t = env.t, touch = document.body.classList.contains('touch'), fp = onFoot(), hold = (k, l, s) => { window._footHold = !!onFoot(); return U.hold(k, l, s); }; lastB = B; build(); window._footHold = false; window._wadeOut = q.step >= 2 && q.step <= 5; q.jr = q.jr || 0; if (!Z.boy) for (const f of [T.boy.f, T.sit, T.inBoat, T.son]) if (f.userData.real) { boyFace(f.userData.real); Z.boy = 1; } { const e = boat.userData.eng; if (e) e.visible = false; } // no engines in an old tale
    if (!live) { live = true; if (q.step === 0) q.op = 0; if (q.step === 4) { q.step = q.met ? 5 : 3; if (!q.met) q.wn = 5; q.bs = 0; Z.f = null; } if (q.step === 7) q.end = q.gift = 0; /* a page reloaded in the middle of a scene plays it again */ T.g.visible = true; if (setWeather) setWeather(q.step === 7 ? 'dawn' : q.step >= 3 ? 'night' : 'late'); if (window.castClone) window.castClone('bonbibi'); if (q.step === 1) tow0(q, B); if (q.step === 6) q.hx = null; if (q.step >= 3 && q.step < 6) q.need = 1; }
    if (Z.fade != null) { Z.fade -= dt / 1.2; ui.black && ui.black(clamp(Z.fade, 0, 1)); if (Z.fade <= 0) Z.fade = null; }
    window._race = q.step === 1 || q.step === 2 && Math.hypot(B.x - T.shore[0], B.z - T.shore[1]) > 24 ? { back: 0, up: 0.3, look: 8 } : q.step === 6 ? { back: 0.5, up: 3.6, look: 13 } : null;
    if (window._sea) window._sea.want = q.step >= 1 && q.step <= 2 ? 0.2 : q.step === 6 ? 0.1 : 0;
    window._skyMix = q.step <= 1 ? null : q.step === 2 ? { a: 'late', b: 'dusk', k: clamp(((q.sun || 0) / LIGHT - 0.12) * 1.15, 0, 1) } : q.step === 6 ? { a: 'night', b: 'dawn', k: clamp((q.ks || 0) / R.len * 0.95, 0, 0.95) } : null;
    T.jars.forEach((p, i) => { p.visible = q.step <= 5 && i >= q.jr; }); window._steps.vis(T.inBoat, q.step === 6 || q.step === 7 && !q.end); T.home.j.g.visible = q.step >= 6; T.ma.visible = true; window._steps.vis(T.son, !!q.end); T.gift.visible = !!q.gift; T.foam.m.visible = q.step === 1 || q.step === 2; T.rope.visible = false; T.logs.forEach(l => { l.visible = q.step === 6; });
    fleet(dt, t, q, B, env); smoke(t, q); woods(dt, t, q, fp); flies(dt, t); bbTick(dt, t); if (q.step < 4 || q.step > 5) { brandOff(); T.brand.visible = false; }
    document.body.classList.toggle('k23', q.step === 5);
    if (q.step === 0) { if (!q.op) { opening(q, B); } return; }
    if (q.step === 1) return tow(dt, q, B, U, hold, press);
    if (q.step === 2) return back(dt, t, q, B, spd, env, res, U, hold, press, busy, fp, touch);
    if (q.step === 3) return trail(dt, q, B, U, hold, press, busy, fp, touch);
    if (q.step === 4) return; // the meeting is a scene
    if (q.step === 5) return fight(dt, t, q, B, res, U, hold, press, busy, fp);
    if (q.step === 6) return seko(dt, t, q, B, env, res, U, busy);
    if (q.step === 7) return q.end ? undefined : U.moorAt(T.home, 'Take Dukhe home to his mother', P.dkhome, () => homeScene(q, res)); }

  // ---- the seven boats
  function fleet(dt, t, q, B, env) { const vis = q.step <= 2 || q.step === 6; T.F.forEach((f, k) => { if (!f.b && window.boatModel) { const b = window.boatModel(vis); if (b) { f.b = b; f.g.add(b); } } f.g.visible = vis; if (!vis) return; f.f.visible = !!f.b && !(q.step === 0 && k === 0); /* no boat yet, nobody sitting on the water */
      if (q.step === 0) { const [x, z] = shXZ(-7 - k * 5.2, -6 - (k % 2) * 4); f.x = x; f.z = z; f.psi = Math.PI / 2 + 0.2 + rnd(k) * 0.3; }
      else if (q.step === 1) { const [sx, sz] = [TH[1], -TH[0]], d = 11.5 + k * 11, o = k ? (k % 2 ? 6 : -6) : 0; f.x = B.x + TH[0] * d + sx * o; f.z = B.z + TH[1] * d + sz * o; f.psi = psiOf(...TH); f.v = 2.6; }
      else if (q.step === 2) { if (f.v == null || Math.hypot(f.x, f.z) < 1) { f.x = B.x + TH[0] * (60 + k * 11); f.z = B.z + TH[1] * (60 + k * 11); } f.v = 3.4; if (bankD(f.x + TH[0] * 8, f.z + TH[1] * 8) < -4) { f.x += TH[0] * f.v * dt; f.z += TH[1] * f.v * dt; } }
      else { const s = (q.fs || 0) + k * 15, a = at(s, k % 2 ? 11 : -11); f.x = a[0]; f.z = a[1]; f.psi = psiOf(a[2], a[3]); if (s > R.len - 45) f.g.visible = false; }
      const r = window._sea && window._sea.ride && f.z + OZ > 985 ? window._sea.ride(f.x, f.z, f.psi, 2.8, 0.8) : null; f.g.position.set(f.x, env.tide - 0.08 + (r ? r.y : 0) + Math.sin(t * 1.1 + k) * 0.025, f.z); f.g.rotation.set(r ? r.pitch : 0, f.psi, (r ? r.roll : 0) + Math.sin(t * 0.9 + k * 2) * 0.03, 'YXZ'); if (f.g.visible) f.g.visible = Math.hypot(f.x - B.x, f.z - B.z) < 420; }); }
  function smoke(t, q) { const on = q.step >= 1 && q.step <= 5 && !Z.noFire, lit = on && q.step >= 2; T.fire.visible = q.step >= 1 && q.step <= 5; T.flame.visible = on; T.ember.k = on ? 0.9 : 0; T.smoke.forEach((s, i) => { s.visible = lit; if (!lit) return; const u = (t * 0.045 + i / 16) % 1; s.position.set(F0[0] + u * u * 13 + Math.sin(i * 9 + u * 5) * 0.8 * u, T.fire.position.y + 1 + u * 58, F0[1] - u * 5); s.scale.setScalar(2 + u * 13); s.material.opacity = (q.step === 2 ? 0.6 : 0.1) * Math.sin(Math.min(1, u * 5) * Math.PI / 2) * (1 - u); }); }

  // ---- step 1: pulled along behind Dhona's boat, away from the boy
  function tow(dt, q, B, U, hold, press) { q.tw += dt; const v = 2.6 * clamp((330 - (q.far || 0)) / 60, 0, 1); q.far = (q.far || 0) + v * dt; B.x = TA[0] + TH[0] * q.far; B.z = TA[1] + TH[1] * q.far; B.vx = TH[0] * v; B.vz = TH[1] * v; B.r = 0; B.psi = psiOf(...TH) + Math.sin(q.tw * 0.7) * 0.03; const D0 = T.F[0]; T.g.updateMatrixWorld(true); ropeTo(bp(0, 0.5, -3.3)(), D0.g.localToWorld(new V3(0, 0.55, 2.5)), 0.35 + Math.sin(q.tw) * 0.08);
    U.tgt(null); if (q.tw > 2 && !q.c0) { q.c0 = 1; sayNow(SAY.dkcall0, 3.4); } if (q.tw > 7 && !q.c1) { q.c1 = 1; sayNow(SAY.dkcall1, 3); }
    if (q.tw < 3.5) return ui.objective('Dhona is leaving the boy behind', 'your boat is tied to his', null);
    const k = hold('cu', 'Cut free', 1.8); ui.objective('Cut the rope and go back for Dukhe', k > 0.02 ? 'cutting ' + Math.round(k * 100) + '%' : press('Cut free', 'cut the rope'), null);
    if (k >= 1) { q.cu = 0; sfx.creak && sfx.creak(1); sfx.splash && sfx.splash(0.3); sayNow(SAY.dkcut, 3.2); Z.w = 3.6; q.sun = 0; mark(q, B, 2); go(2); } }

  // ---- step 2: back against the flood tide, in a boat full of honey, while there is still light
  const tide = (x, z) => 0.3 + 1.55 * clamp((-bankD(x, z) - 7) / 24, 0, 1);
  function back(dt, t, q, B, spd, env, res, U, hold, press, busy, fp, touch) { const jars = JARS - q.jr, r = Math.hypot(B.x - T.shore[0], B.z - T.shore[1]); if (Z.w > 0 && (Z.w -= dt) <= 0) sayNow(SAY.dkwarn, 3);
    foam(dt, B, env); if (fp) { if (setWeather) setWeather('night'); mark(q, B, 3); return go(3); } if (busy) return; q.sun = (q.sun || 0) + dt; const k = q.sun / LIGHT; gauge(clamp(k, 0, 1), 'Nightfall' + (k > 0.75 ? ' · hurry!' : ''), k > 0.75, '<path d="M2 11 H18 M5 11 A5 5 0 0 1 15 11 M10 2 V4 M3.5 5 L5 6.4 M16.5 5 L15 6.4"/>');
    if (k >= 1) return lose(q, res, 'Night came first', 'The tiger reached Dukhe before you did. Keep close to the bank on your right, where the tide is weak, and throw the honey overboard.');
    const v = tide(B.x, B.z); if (r > 16) { const nx = B.x + TH[0] * v * dt, nz = B.z + TH[1] * v * dt; if (bankD(nx, nz) < -1.6) { B.x = nx; B.z = nz; } } { const s = Math.exp(-dt * 0.085 * jars); B.vx *= s; B.vz *= s; } // the current carries him back; the weight holds the oar
    U.tgt([T.shore[0] + OX, T.shore[1] + OZ]);
    if (q.t > 5 && !q.hv && jars) { q.hv = 1; sayNow(SAY.dkheavy, 2.8); } if (!q.sm && r < 210) { q.sm = 1; sayNow(SAY.dksmoke, 3.2); }
    if (r < 15) { const by = bankD(B.x, B.z) > -4.4; if (by) U.ask(spd > 1.6 ? 'slow' : 'ashore'); return ui.objective(by ? 'Step onto the island' : 'Bring the boat to the bank', by ? (touch ? 'tap Ashore' : 'press F') : Math.round(r) + ' m · Dukhe went in between the trees here', null); }
    const hard = v > 1.1, txt = Math.round(r) + ' m · ' + (hard ? 'the tide is strong out here, keep to the bank' : 'the tide is weak here');
    if (jars && q.t > 4) { window._holdN = q.jr + '/' + JARS; if (hold('th', 'Throw honey', 1.2) >= 1) { q.th = 0; toss(q, B); } } else hold('zz', '', 9);
    ui.objective('Row back to Dukhe before dark', q.th > 0.02 ? 'over the side ' + Math.round(q.th * 100) + '%' : txt, null); }
  function toss(q, B) { q.jr++; sfx.splash && sfx.splash(0.8); { const c = Math.cos(B.psi) * 1.7, n = -Math.sin(B.psi) * 1.7; window._water && window._water.hit(B.x + c, B.z + n, 0.7, { dx: c * 0.5, dz: n * 0.5 }); } if (q.ck) q.ck.jr = q.jr; if (q.jr === JARS) sayNow(['অহন নাও হালকা।', 'Now the boat is light.', M, 's_dklight'], 2.4); }
  const fo = new THREE.Object3D();
  function foam(dt, B, env) { const F = T.foam; F.p.forEach((p, i) => { p.t += dt; const v = tide(p.x, p.z); if (p.t > 5 || Math.hypot(p.x - B.x, p.z - B.z) > 46) { p.t = rnd(i + env.t) * 2; const a = Math.random() * 6.283, r = 6 + Math.random() * 38; p.x = B.x + Math.cos(a) * r; p.z = B.z + Math.sin(a) * r; if (bankD(p.x, p.z) > -5) p.x = 1e6; } p.x += TH[0] * v * dt; p.z += TH[1] * v * dt; const s = clamp((v - 0.5) / 1.2, 0, 1) * Math.sin(clamp(p.t / 5, 0, 1) * Math.PI), w = window._sea && window._sea.ride ? window._sea.ride(p.x < 1e5 ? p.x : 0, p.z, 0, 0.4, 0.4) : null; fo.position.set(p.x, env.tide + 0.07 + (w ? w.y : 0), p.z); fo.rotation.y = psiOf(...TH); fo.scale.set(s, 1, 0.6 + v * 1.7 * s); fo.updateMatrix(); F.m.setMatrixAt(i, fo.matrix); }); F.m.instanceMatrix.needsUpdate = true; }

  // ---- step 3: the firewood he let fall, and what walks behind him
  function woods(dt, t, q, fp) { const on = q.step === 3; q.wn = q.wn || 0; T.wood.forEach((b, i) => { b.visible = q.step >= 1 && q.step <= 3 && i >= q.wn; b.userData.gl.k = on && i === q.wn ? 0.5 + 0.25 * Math.sin(t * 3) : 0; });
    if (on && !Z.pugs) { Z.pugs = []; pug.g.visible = true; const n = few ? 26 : 44; for (let i = 0; i < n; i++) { const [x, z, y] = wayAt(0.2 + 0.68 * i / n), o = (i % 2 ? 0.17 : -0.17) + Math.sin(i * 0.35) * 0.5; Z.pugs.push(pug.print(x + Math.cos(y) * o, z - Math.sin(y) * o, y)); } }
    T.eyes.forEach((g, i) => { const m = g.userData.m; if (!on || !fp) { m.opacity = 0; g.visible = false; return; } if (!g.userData.p) { const [x, z, y] = wayAt(0.27 + i * 0.17), o = (i % 2 ? 1 : -1) * 9.5; g.userData.p = [x + Math.cos(y) * o - Math.sin(y) * 4, z - Math.sin(y) * o - Math.cos(y) * 4]; g.position.set(g.userData.p[0], floorY(...g.userData.p) + 0.95, g.userData.p[1]); }
      const d = Math.hypot(fp.x - g.position.x, fp.z - g.position.z), was = g.userData.k || 0, want = d < 19 && d > 7.5 && !g.userData.gone ? 1 : 0; if (d < 7.5 || g.userData.up > 6) g.userData.gone = 1; if (want) { g.userData.up = (g.userData.up || 0) + dt; if (was < 0.02 && !Z['gr' + i]) { Z['gr' + i] = 1; sfx.growl && sfx.growl(); } } g.userData.k = was + (want - was) * Math.min(1, dt * 3); g.visible = g.userData.k > 0.01; m.opacity = g.userData.k * (Math.sin(t * 0.9 + i * 2) > 0.95 ? 0 : 0.95); g.lookAt(fp.x, g.position.y, fp.z); }); }
  const bring = (B, x, z, yaw) => { if (!onFoot() && window._ashore) { if (bankD(B.x, B.z) < -4) { B.x = T.shore[0] - T.n[0] * 3; B.z = T.shore[1] - T.n[1] * 3; } B.vx = B.vz = 0; window._ashore(); } const f = window._foot; if (!f) return null; f.x = x; f.z = z; f.y = floorY(x, z); f.yaw = yaw; f.spd = 0; return f; };
  function trail(dt, q, B, U, hold, press, busy, fp, touch) { if (busy) return; if (!fp) { if (q.need) { q.need = 0; bring(B, ...wayAt(0.02)); return; } window._ask = 'ashore'; return ui.objective('Go ashore and find Dukhe', touch ? 'tap Ashore' : 'press F', null); } q.need = 0; const n = q.wn; carry(dt, fp, 5.5);
    if (!q.sk) { q.sk = 1; sfx.scene && sfx.scene('tense'); }
    if (n >= WOODN) { const d = Math.hypot(fp.x - F0[0], fp.z - F0[1]); U.tgt(null); ui.objective('There is a fire between the trees', Math.round(d) + ' m · walk to it', null); if (d < 7.5) meet(q, B); return; }
    const b = T.wood[n], d = Math.hypot(fp.x - b.position.x, fp.z - b.position.z); U.watch('Firewood', n / WOODN, n + '/' + WOODN); U.tgt(d > 22 ? [b.position.x + OX, b.position.z + OZ] : null);
    if (d < 1.9) { ui.objective('Dukhe dropped his firewood', press('Firewood', 'pick it up'), null); if (hold('fw', 'Firewood', 0.7) >= 1) { q.fw = 0; q.wn = n + 1; sfx.rustle && sfx.rustle(0, 0.6); if (n === 0) sayNow(SAY.dkwood, 3.2); if (n === 2) sayNow(SAY.dkpug, 3.6); } } else ui.objective('Follow the firewood he dropped', Math.round(d) + ' m to the next piece', null); }
  // the one moving light of the mission: a lamp in his hand, the camp fire, or the burning brand
  function carry(dt, f, I, h = 1.5) { const fl = 0.88 + 0.12 * Math.sin(performance.now() / 90) + 0.06 * Math.sin(performance.now() / 37); fireLight.position.set(f.x - Math.sin(f.yaw) * 0.6, f.y + h, f.z - Math.cos(f.yaw) * 0.6); fireLight.intensity = I * fl; }

  // ---- step 4: he is there, and so is the other one
  const boyAt = () => [F0[0] - 0.6, F0[1] + 1.1], ringR = 7.2;
  function meet(q, B) { go(4); const t = tiger(), f = bring(B, F0[0] - 1.5, F0[1] - 0.3, 0), [bx, bz] = boyAt(), a0 = Math.atan2(WAY[5][0] - FIRE[0], WAY[5][1] - FIRE[1]), tx = F0[0] + Math.sin(a0 + 2.6) * 8.5, tz = F0[1] + Math.cos(a0 + 2.6) * 8.5; if (f) f.yaw = Math.atan2(-(bx - f.x), -(bz - f.z)); T.sit.visible = false; stand(T.boy.f, bx, bz, F0[0] - 1.5, F0[1] - 0.3); T.boy.x = bx; T.boy.z = bz; clipOf(T.boy, 'idle'); fireLight.position.set(F0[0], floorY(...F0) + 1.1, F0[1]); fireLight.intensity = 7;
    const dx = F0[0] - tx, dz = F0[1] - tz, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, face = psiOf(ux, uz), tq = k => [tx + ux * k, tz + uz * k], tc = (a, s, h) => () => { const p = t ? t.g.position : new V3(tx, 0, tz); return new V3(p.x + ux * a - uz * s, floorY(p.x + ux * a - uz * s, p.z + uz * a + ux * s) + h, p.z + uz * a + ux * s); }, th = h => () => t ? t.g.position.clone().add(new V3(ux * 0.7, h, uz * 0.7)) : new V3(tx, 1, tz);
    runScene([{ dur: 2.8, cam: [gp(F0[0] - 5.4, F0[1] - 2.4, 2.3), gp(F0[0] - 4.2, F0[1] - 1.6, 2.0)], at: [gp(...F0, 0.9)], start: () => sfx.scene && sfx.scene('relief') }, faceShot(T.boy.f, LN.b1, 4), { dur: 4.2, cam: [tc(5.6, 1.5, 0.8), tc(4.6, 1.2, 0.8)], at: [th(0.85)], start: () => { sfx.hush && sfx.hush(true); sfx.scene && sfx.scene('danger'); }, act: (u, dt, tt) => { if (!t) return; const k = Math.min(1, tt / 3.4); tPose(k < 1 ? 'cat_walk' : 'cat_idle', dt, 0.8); tPut(...tq(k * 2.2), face); } },
      { dur: 4.4, line: LN.b2, cam: [tc(3.1, 0.9, 1.0), tc(2.5, 0.7, 1.0)], at: [th(1.0)], start: () => sfx.growl && sfx.growl(), act: (u, dt) => { if (!t) return; tPose('cat_idle', dt, 0.8); tPut(...tq(2.2), face); } }, { ...footShot(LN.b3, 4.2), start: () => { sfx.hush && sfx.hush(false); const g = window._foot; if (g) g.yaw = psiOf(tx - g.x, tz - g.z); } }], scene, () => { q.met = 1; mark(q, B, 5); startFight(q); go(5); }); }
  function startFight(q) { q.br = 1; q.hurt = 0; q.nl = 0; q.call = 0; q.wn = WOODN; Z.f = null; Z.noFire = 0; sfx.scene && sfx.scene('danger'); }

  // the brand is in his right fist, before the shoulder; when he waves it the arm goes up and out and the fire sweeps from side to side (holds.js)
  const BR = { o: null, sw: 0, s: 0, speed: 5, grips: { Right: { p: [0, -0.24, 0], a: [0, 1, 0], r: 0.03 } }, pose: B => ({ at: [0, -0.24, 0], to: B.P(0.2 - BR.s * 0.25, -0.5 + 0.42 * BR.sw, 0.6 + 0.12 * BR.sw), f: [0, -0.5, 1], u: [0.05 - BR.s * 0.9, 1, 0.45 + 0.45 * BR.sw] }) }; let BRR = null;
  const brandIn = (fp, sw, s) => { const R = fp && fp.g && fp.g.userData.armR; if (!R || !R.armC || !window._holds) return false; BR.o = T.brand; BR.sw = sw; BR.s = s; if (BRR && BRR !== R) brandOff(); R.hands = BR; BRR = R; return true; };
  function brandOff() { if (BRR && BRR.hands === BR) BRR.hands = null; BRR = null; }
  // ---- step 5: a burning brand, a boy behind his back and a tiger going round them
  function fight(dt, t, q, B, res, U, hold, press, busy, fp) { const g = tiger(); if (busy) return; if (!g) return; q.br = q.br ?? 1; q.nl = q.nl || 0; q.call = q.call || 0;
    if (!fp) { q.need = 0; startFight(q); const a = wayAt(0.95); bring(B, F0[0] - 1.5, F0[1] - 0.3, a[2]); return; }
    { const dx = fp.x - F0[0], dz = fp.z - F0[1], d = Math.hypot(dx, dz); if (d > 3) { fp.x = F0[0] + dx / d * 3; fp.z = F0[1] + dz / d * 3; } } // he does not leave the fire
    if (!Z.f) Z.f = { a: Math.atan2(fp.x - F0[0], fp.z - F0[1]) + 2.2, r: 8, dir: 1, st: 'round', t: 0, wait: 3 }; const f = Z.f, [tx, tz] = [fp.x + Math.sin(f.a) * f.r, fp.z + Math.cos(f.a) * f.r], want = psiOf(tx - fp.x, tz - fp.z), off = Math.abs(wrap(want - fp.yaw)), facing = off < 0.5; f.t += dt; Z.off = wrap(want - fp.yaw);
    // the boy keeps behind him
    { const o = T.boy, bx = fp.x + Math.sin(fp.yaw) * 1.25 + Math.cos(fp.yaw) * 0.25, bz = fp.z + Math.cos(fp.yaw) * 1.25 - Math.sin(fp.yaw) * 0.25, d = walkTo(o, bx, bz, 2.6, dt); clipOf(o, d > 0.25 ? 'walking' : 'idle'); stand(o.f, o.x, o.z, tx, tz); }
    T.sit.visible = false; U.tgt([tx + OX, tz + OZ]);
    const lit = q.br > 0 && !q.call, sw = Z.sw = Math.max(0, (Z.sw || 0) - dt * 3); T.brand.visible = true; { const y = fp.yaw, s = Math.sin(t * 13) * 0.75 * sw; if (!brandIn(fp, sw, s)) { T.brand.position.set(fp.x - Math.sin(y) * 0.42 + Math.cos(y) * 0.3, fp.y + 1.12 + sw * 0.25, fp.z - Math.cos(y) * 0.42 - Math.sin(y) * 0.3); T.brand.rotation.set(-0.75 - sw * 0.4, y, s, 'YXZ'); } T.bf.visible = lit; T.bf.scale.setScalar(0.75 * (0.45 + 0.55 * q.br) * (1 + sw * 0.35)); T.bg.k = lit ? 0.5 + 0.5 * q.br : 0; } carry(dt, fp, lit ? 6 + 6 * q.br + sw * 6 : 1.6, 1.7);
    if (q.call) return calling(dt, t, q, B, U, fp, f, tx, tz, want);
    // his round
    const speed = 0.42 + q.nl * 0.07; let anim = 'cat_walk', ts = 1.1, yaw = psiOf(Math.cos(f.a) * f.dir, -Math.sin(f.a) * f.dir), low = 0;
    if (f.st === 'round') { f.a += f.dir * speed * dt * (facing ? 1 : 0.75); f.r += (6.6 - f.r) * Math.min(1, dt * 0.8); if (f.t > f.wait) { f.st = 'warn'; f.t = 0; sfx.growl && sfx.growl(); if (!facing && !Z.beh) { Z.beh = 1; sayNow(SAY.dkbehind, 2.2); } } }
    else if (f.st === 'warn') { anim = 'cat_idle'; ts = 1.5; yaw = psiOf(fp.x - tx, fp.z - tz); low = 0.22 * Math.min(1, f.t * 3); if (f.t > (q.nl ? 1.35 : 2.2)) { f.st = 'rush'; f.t = 0; sfx.roar && sfx.roar(); } }
    else if (f.st === 'rush') { anim = 'cat_run'; ts = 1.3; yaw = psiOf(fp.x - tx, fp.z - tz); f.r -= 5.6 * dt; if (f.r < 2.15) { hurt(q, fp, res); if (S.q !== q || q.step !== 5) return; f.st = 'back'; f.t = 0; } }
    else { anim = 'cat_run'; ts = 1.2; yaw = psiOf(tx - fp.x, tz - fp.z); f.r += 6 * dt; if (f.r > 7.4) { f.st = 'round'; f.t = 0; f.wait = 2 + rnd(q.nl + t) * 2.2; if (rnd(t * 3) < 0.55) f.dir *= -1; } }
    window._aim = true; const danger = f.st === 'warn' || f.st === 'rush', p = hold('wv', 'Brand', 0.3), waving = !!window._hands; if (waving) Z.sw = 1; q.br -= dt / 78 + (waving ? dt / 26 : 0);
    if (danger && waving && facing && p >= 1) { q.nl++; q.wv = 0; f.st = 'back'; f.t = 0; sfx.hiss && sfx.hiss(); if (q.nl === 1) sayNow(SAY.dkback, 2.2); } else if (p >= 1) q.wv = 0.5;
    if (danger) window._ask = facing ? 'brand23' : Z.off > 0 ? 'left23' : 'right23';
    tPut(tx, tz, yaw); tPose(anim, dt, ts, low, 1); gauge(clamp(q.br, 0, 1), 'The burning brand', q.br < 0.25, '<path d="M10 13 C4 11 6 6 9 5 C9 7 11 7 10 1 C15 5 15 11 10 13 M10 13 V15"/>');
    ui.objective(danger ? (facing ? 'Wave the fire at him' : 'He is behind you! Turn round') : 'Keep facing the tiger', 'hurt ' + (q.hurt || 0) + ' of 3 · ' + press('Brand', 'wave the brand'), null);
    if (q.br <= 0 || q.nl >= 7) { q.br = 0; q.call = 0.5; Z.noFire = 1; sfx.hush && sfx.hush(true); sfx.hiss && sfx.hiss(); sayNow(SAY.dkout, 2.4); Z.ct = 0; f.st = 'round'; } }
  function hurt(q, fp, res) { q.hurt = (q.hurt || 0) + 1; ui.flash && ui.flash(); sfx.bump && sfx.bump(1); q.br = Math.max(0.08, q.br - 0.1); if (q.hurt >= 3) lose(q, res, 'The tiger was quicker', 'Turn with A and D (or the stick) so that you always face him. When he crouches, wave the fire at him before he jumps.'); }
  // the fire is out. What is left is his mother's advice
  function calling(dt, t, q, B, U, fp, f, tx, tz, want) { Z.ct = (Z.ct || 0) + dt; f.a += 0.1 * dt * f.dir; f.r += ((q.call >= 1 ? 6.4 - q.call * 0.2 : 5.2) - f.r) * Math.min(1, dt * 0.5); tPut(tx, tz, psiOf(fp.x - tx, fp.z - tz)); tPose('cat_idle', dt, 0.7, 0.15, 1); if (Z.ct > 2.6 && !Z.ma) { Z.ma = 1; sayNow(SAY.dkma, 3.8); } window._aim = true;
    if (q.call < 1 && Z.ct > 4.5) q.call = 1; Z.can = q.call >= 1 && q.call < 4 && Z.ct > (Z.next || 0); const n = Math.max(0, Math.floor(q.call) - 1); Z.ffk = n / 3; if (q.call >= 1) { window._shoutP = { p: n / 3, txt: n + '/3', label: 'Call Bonbibi', hi: false }; ui.objective('Call Bonbibi', document.body.classList.contains('touch') ? 'tap Shout, three times' : 'press H, three times', null); } else ui.objective('The fire is out', 'he is coming closer', null);
    if (q.call >= 4 && Z.ct > Z.next) { Z.can = false; bonbibiScene(q, B, tx, tz, fp); } }
  function shout() { const q = S.q; if (!live || q.step !== 5 || !Z.can) return; const n = Math.floor(q.call); sayNow([SAY.dkbb1, SAY.dkbb2, SAY.dkbb3][n - 1], 2.2); sfx.bell && sfx.bell(0.3 + n * 0.2); q.call = n + 1; Z.next = Z.ct + 2.3; }
  function flies(dt, t) { const P0 = T.ff, k = Z.ffs = (Z.ffs || 0) + ((Z.ffk || 0) - (Z.ffs || 0)) * Math.min(1, dt * 0.8); P0.visible = k > 0.01; if (!P0.visible) return; const G = P0.src || P0.geometry, a = G.attributes.position, c = G.attributes.color, y0 = T.fire.position.y; for (let i = 0; i < P0.userData.n; i++) { const w = rnd(i) * 6.283 + t * (0.12 + 0.2 * rnd(i + 5)), r = (13 - 8.5 * k) * (0.45 + 0.8 * rnd(i + 9)); a.setXYZ(i, F0[0] + Math.cos(w) * r, y0 + 0.4 + 2.8 * rnd(i + 3) + Math.sin(t * 1.4 + i) * 0.25, F0[1] + Math.sin(w) * r); const b = 0.12 + 0.88 * Math.pow(0.5 + 0.5 * Math.sin(t * (1.6 + rnd(i + 7)) + i * 2.4), 3); /* each blinks in its own time */ c.setXYZ(i, b * 0.75, b, b * 0.32); } a.needsUpdate = c.needsUpdate = true; P0.material.uniforms.op.value = k; }

  function bonbibiScene(q, B, tx, tz, fp) { go(4); q.bs = 1; const t = tig, f = window._foot, bo = T.boy; f.x = F0[0] - 1.3; f.z = F0[1] - 0.6; f.y = floorY(f.x, f.z); // where they all stand: the tiger between the fire and the trees, and she comes out of the trees behind him
    const a0 = Math.atan2(WAY[5][0] - FIRE[0], WAY[5][1] - FIRE[1]) + 2.6, ux = Math.sin(a0), uz = Math.cos(a0), rx = F0[0] + ux * 4.2, rz = F0[1] + uz * 4.2, sx = uz, sz = -ux, bx = F0[0] + ux * 8.4 + sx * 3.2, bz = F0[1] + uz * 8.4 + sz * 3.2, fy = psiOf(-ux, -uz); f.yaw = psiOf(ux, uz); bo.x = f.x + 0.95; bo.z = f.z + 0.5; stand(bo.f, bo.x, bo.z, bx, bz); clipOf(bo, 'idle'); brandOff(); T.brand.visible = false; Z.ffk = 1; Z.noFire = 1;
    const eye = (d, s, h) => gp(F0[0] + ux * d + sx * s, F0[1] + uz * d + sz * s, h), her = h => () => bb.o.g ? bb.o.g.position.clone().add(new V3(0, h + (bb.o.lift || 0), 0)) : new V3(bx, 1.4, bz), him = h => () => new V3(rx, floorY(rx, rz) + h, rz), toHer = psiOf(bx - rx, bz - rz), rai = (dt, lie, up = 1, yaw = toHer) => { if (!t) return; tPut(rx, rz, yaw); tPose('cat_idle', dt, 0.8, lie, up); }, light = k => { fireLight.position.set(bx - ux * 1.2, floorY(bx, bz) + 2.2, bz - uz * 1.2); fireLight.intensity = 15 * k; };
    runScene([{ dur: 5.6, cam: [eye(-2.6, -1.9, 1.8), eye(-1.9, -1.5, 1.7)], at: [her(1.0), her(1.1)], start: () => { bbHere(bx, bz, F0[0], F0[1]); bb.anim('idle'); sfx.scene && sfx.scene('wonder'); sfx.bell && sfx.bell(0.8); }, act: (u, dt) => { const k = clamp((u - 0.15) * 1.8, 0, 1); bb.set(k); bb.div(k); light(k); rai(dt, 0, 1, fy); Z.ffk = 1 - u * 0.5; } },
      { dur: 5, line: LN.c1, cam: [eye(4.4, 1.2, 1.55), eye(5.0, 1.6, 1.5)], at: [her(1.3)], start: () => { bb.set(1); bb.div(1); }, act: (u, dt) => { light(1); rai(dt, 0); bb.o.lift = 0.1 * u; } },
      { dur: 3.4, cam: [eye(7.4, 0.2, 1.15), eye(7.0, 0.3, 1.0)], at: [him(0.7)], start: () => sfx.growl && sfx.growl(), act: (u, dt) => { light(1); rai(dt, ease(clamp(u * 1.4, 0, 1)), 1); } }, { dur: 5.6, line: LN.c2, cam: [eye(6.6, 1.0, 0.85), eye(6.2, 0.9, 0.75)], at: [him(0.62)], act: (u, dt) => { light(1); rai(dt, 1, 1 - 0.7 * clamp(u * 2 - 1, 0, 1)); } },
      { dur: 5.2, line: LN.c3, cam: [eye(4.8, 0.6, 1.6), eye(5.2, 1.0, 1.55)], at: [her(1.32)], act: (u, dt) => { light(1); rai(dt, 1, 0.3); } }, faceShot(bo.f, null, 2.4), { dur: 3.4, line: LN.c4, cam: [eye(3.6, 1.8, 1.7)], at: [her(1.25)], act: (u, dt) => { light(1); rai(dt, 1, 0.3); } },
      { dur: 7.5, cam: [eye(-1.8, -1.6, 1.8), eye(-1.2, -1.2, 1.7)], at: [her(1.1), her(1.3)], start: () => { bb.anim('walking'); Z.gone = 0; }, act: (u, dt) => { const g = bb.o.g; rai(dt, 1, 0.3); if (g) { const k = Math.min(1, u * 1.6); g.position.x = bx + ux * 3 * k; g.position.z = bz + uz * 3 * k; g.position.y = floorY(g.position.x, g.position.z); g.rotation.y = psiOf(ux, uz); } if (u > 0.4 && !Z.gone) { Z.gone = 1; bb.flies.start(0.35); sfx.bell && sfx.bell(0.5); } const o = 1 - clamp((u - 0.4) / 0.22, 0, 1); bb.set(o); bb.div(o); light(o); Z.ffk = 0; ui.black && ui.black(clamp((u - 0.9) * 10, 0, 1)); } }], scene, () => { fireLight.intensity = 0; if (t) t.g.visible = false; bo.f.visible = false; if (window._aboard) window._aboard(); bbAway(); pug.g.visible = false; B.x = P.dkland[0] - OX; B.z = P.dkland[1] - OZ; mark(q, B, 6); q.hx = null; go(6); Z.fade = 1.4; }); }

  // ---- step 6: Seko, Bonbibi's crocodile, pulls the boat home
  function croc() { if (Z.cr) return Z.cr; if (!T.cr) { const c = window.crocClone && window.crocClone(); if (!c) return null; c.g.scale.setScalar(1.6); T.g.add(c.g); T.cr = c; } return (Z.cr = T.cr); }
  function ride(c) { if (!c) return; const cr = (a, s, h) => () => { const g = c.g, y = g.rotation.y; return new V3(g.position.x - Math.sin(y) * a + Math.cos(y) * s, h, g.position.z - Math.cos(y) * a - Math.sin(y) * s); };
    runScene([{ dur: 4.6, cam: [cr(6.5, 3.4, 1.7), cr(5.2, 2.4, 1.2)], at: [cr(0.5, 0, 0.35)], start: () => sfx.splash && sfx.splash(1) }, { dur: 3.8, line: ['s_dkfly', K, SAY.dkfly[0], SAY.dkfly[1]], cam: [bp(0.75, 0.95, 2.25), bp(0.6, 0.85, 1.95)], at: [bp(0, 0.42, 0.85)] }], scene, () => { const f = camera(); f.position.y += 0.5; }); }
  function seko(dt, t, q, B, env, res, U, busy) { const c = croc(); if (q.hx == null) { q.hx = 0; q.ks = 14; q.ko = 0; q.kv = 0; q.fs = 380; q.met6 = 0; R.obs.forEach(o => { o.hit = 0; }); sfx.scene && sfx.scene('wonder'); } if (c && !q.s6) { q.s6 = 1; ride(c); } Z.stun = Math.max(0, (Z.stun || 0) - dt); const V = Z.stun > 0 ? 3.4 : busy ? 3.2 : 9.2; q.kv += (V - q.kv) * Math.min(1, dt * (Z.stun > 0 ? 3 : 0.8)); if (R.len - q.ks < 55) q.kv = Math.min(q.kv, 3 + (R.len - q.ks) * 0.08); q.ks += q.kv * dt; q.fs += 3.9 * dt;
    // he hangs on the rope and swings the boat from side to side behind the crocodile
    const st = window._steer || 0; Z.ov = (Z.ov || 0) + (-st * 6.4 - (Z.ov || 0)) * Math.min(1, dt * 3.4); let o = clamp(q.ko + Z.ov * dt, -8.5, 8.5); const p0 = at(q.ks, o); if (bankD(p0[0], p0[1]) > -3) o = q.ko * (1 - dt * 2); q.ko = o; const p = at(q.ks, o), h = psiOf(p[2], p[3]); B.x = p[0]; B.z = p[1]; B.psi = B.psi + wrap(h - Z.ov * 0.055 - B.psi) * Math.min(1, dt * 5); B.r = 0; B.vx = p[2] * q.kv; B.vz = p[3] * q.kv;
    const lead = at(q.ks + 11.5, o * 0.55 + Math.sin(t * 0.8) * 0.5); if (c) { c.g.visible = true; const y = env.tide - 0.02 + Math.sin(t * 3) * 0.04; c.g.position.set(lead[0], y, lead[1]); c.g.rotation.y = psiOf(lead[2], lead[3]) + Math.sin(t * 4) * 0.05; c.pose(t, 0.42, 5.5, 0.16); if (window._water) window._water.croc(c, c.g, dt, 0.35); boat.updateMatrixWorld(true); T.g.updateMatrixWorld(true); ropeTo(bp(0, 0.5, -3.3)(), c.g.localToWorld(new V3(0, 0.2, 0.4)), 0.12); }
    { const l = bp(0.45, 1.25, 1.9)(); fireLight.position.copy(l); fireLight.intensity = 3.2 * (1 - 0.8 * q.ks / R.len); } // his lantern, on the boy
    if (busy) return;
    R.obs.forEach((ob, i) => { const g = T.logs[i], a = at(ob.s, ob.o); g.position.set(a[0], env.tide - 0.02 + Math.sin(t + i) * 0.04, a[1]); g.rotation.y = psiOf(a[2], a[3]) + (rnd(i) - 0.5) * 0.6; const ds = ob.s - q.ks; if (!ob.hit && Math.abs(ds) < 2.6 && Math.abs(ob.o - o) < 2.5) { ob.hit = 1; q.hits = (q.hits || 0) + 1; Z.stun = 1.5; q.kv *= 0.35; sfx.bump && sfx.bump(1.4); sfx.splash && sfx.splash(1); window._water && window._water.hit(a[0], a[1], 1.6, { r: 0.3 }); ui.flash && ui.flash(); } });
    if ((q.hits || 0) >= 5) { q.hits = 0; if (q.ck) q.ck.step = 6; return lose(q, res, 'The boat broke on the trunks', 'Steer left and right with A and D (or the stick). The trunks lie across the water, so swing out early.'); }
    const nx = R.obs.find(ob => ob.s > q.ks && ob.s - q.ks < 34 && Math.abs(ob.o - o) < 3.0); if (nx) window._ask = nx.o > o || (Math.abs(nx.o - o) < 0.01) ? 'log23A' : 'log23D';
    if (!q.met6 && q.ks > q.fs - 8) { q.met6 = 1; sayNow(SAY.dkfleet, 3.4); sfx.chime && sfx.chime(); }
    U.tgt(P.dkhome); const left = R.len - q.ks; ui.objective(q.met6 ? 'Home before Dhona' : 'Hold on to Seko’s rope', Math.max(0, Math.round(left)) + ' m · steer between the trunks · hit ' + (q.hits || 0) + ' of 5', null);
    if (left < 34) { sayNow(SAY.dkbye, 3); sfx.splash && sfx.splash(1); fireLight.intensity = 0; if (c) c.g.visible = false; if (setWeather) setWeather('dawn'); sfx.scene && sfx.scene('relief'); B.vx *= 0.7; B.vz *= 0.7; mark(q, B, 7); go(7); } }

  // ---- step 7: his mother's ghat, at first light
  function homeScene(q, res) { q.end = 1; const J = T.home, s = C.getMoor() ? C.getMoor().side : 1, ma = T.ma, son = T.son; T.inBoat.visible = false; son.visible = true; T.gift.visible = false; son.rotation.y = Math.atan2(ma.position.x - son.position.x, ma.position.z - son.position.z); ma.rotation.y = Math.PI + 0.7; sfx.scene && sfx.scene('calm');
    runScene([window._steps.shot('land', [[son, T.inBoat]], J, C.getMoor), { dur: 4, cam: [[s * 8, 3.1, -J.len - 8], [s * 5.6, 2.6, -J.len - 5.4]], at: [[0, 1.9, -J.len + 1.8]] }, faceShot(son, LN.e1, 3.4), { ...faceShot(ma, LN.e2, 5), start: () => { ma.rotation.y = Math.atan2(son.position.x - ma.position.x, son.position.z - ma.position.z); faceShot(ma, null, 1).start(); sfx.bell && sfx.bell(0.7); sfx.scene && sfx.scene('relief'); } },
      { dur: 3.6, line: LN.e3, cam: [[s * 2.4, 2.7, -J.len + 0.6], [s * 1.9, 2.5, -J.len + 1.4]], at: [[-0.55, 1.35, -J.len + 3.6]], start: () => { q.gift = 1; T.gift.visible = true; sfx.chime && sfx.chime(); } }, { dur: 7, line: LN.e4, cam: [[s * 7, 3.0, -J.len - 6], [s * 12, 5.2, -J.len - 13]], at: [[0, 1.8, -J.len + 1.5]] }, { dur: 1, cam: [[s * 12, 5.2, -J.len - 13]], at: [[0, 1.8, -J.len + 1.5]], act: u => ui.black && ui.black(u) }], J.j.g, () => { ui.black && ui.black(0); const pay = q.pay + ((q.hits || 0) ? 0 : 300); hide(); go(20); res.pass(pay, 'Dukhe is home', ''); }); }

  return { update, reset, resume, hide, build, shout, get canShout() { return !!(live && Z.can); }, get T() { return T; }, get R() { return R; }, get tig() { return tig; }, Z, at, wayAt, tide, F0 };
}
