// Mission 1, "The honey run" (first slice): pick up six pots of honey from the moual at a khal mouth,
// carry them by water to Modhu Bazar, and get paid for the pots that arrive whole. Bank hits crack pots.
// Points are in map coordinates (metres on the 1 km real map). Progress survives tile reloads (sessionStorage).
const PICKUP = [-227, 305], BAZAR = [395, 119]; // v50: jetty moved up-river (was -271,-215) so the run to the bazar is ~1850 m by water
const POTS = 6, PRICE = 400;
const KEY = 'majhi-mission';
import { createPotBreak } from './potbreak.js?v=358';
import { Voice } from './voice.js?v=358';
import { makeKantha } from './share.js?v=358';
import { makeBazar, STALLS } from './bazar.js?v=358';
import { makeJetty } from './jetty.js?v=358';
import { createJourney, makeFoe } from './journey.js?v=358';
import { makeHurricane } from './lantern.js?v=358';
import { mergeStatic } from './merge.js?v=358';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeMashal, mashalsLit } from './fire.js?v=358';
import { tieWrists } from './hang.js?v=358';
import { createLife } from './life.js?v=358';
import { createSteps } from './steps.js?v=358';
import { createHari } from './hari.js?v=358';
import { makeQuests, QUESTS } from './quests.js?v=358';
import { createActing } from './acting.js?v=358';
// the scenes are played in the game with our own characters (no outside video). Lines: [id, who, Bangla, English].
// Voices: if voice/<id>.mp3 exists it is played (Shawon's recordings, or AI placeholders); otherwise the line is subtitles only.
const JETTY_LINES = [
  ['j1', 'Moual', 'কি মাঝি, কি খবর?', 'Hey majhi, what’s the news?'],
  ['j2', 'Majhi', 'ভালোই তো!', 'All good!'],
  ['j3', 'Moual', 'কি মিয়া, পারবা তো মধু পৌঁছায় দিতে?', 'So, can you get the honey there?'],
  ['j4', 'Majhi', 'হ হ, পারবো না কেন!', 'Sure, why wouldn’t I!'],
  // Shawon (Dec 20): the moual warn the majhi about pirate, kumir and tiger; on seeing pirate: lantern off, run on the engine
  ['j5', 'Moual’s helper', 'মাঝি, শুনছি তল্লাটে বাঘ আসছে, নৌকা কিনারা দিয়া নিয়ে যাইও না ভুলেও।', 'Majhi, I hear a tiger has come round these parts. Don’t ever take the boat along the bank.'], // Shawon Dec 22: said by the helper WITHOUT glasses (crew2)
  ['j6', 'Moual’s helper', 'আমিও শুনছি, মধু বাজারের পথে কুমির বাড়ছে। হুঁশিয়ার থাইকো।', 'I’ve heard it too: there are more crocodiles on the way to Modhu Bazar. Be careful.'], // Shawon Jan 2: in place of "keep your hands out of the water"; said by the helper with glasses (crew1)
  ['j7', 'Moual', 'জলদস্যু দেখলে হারিকেন নিভায় দিবা, ইঞ্জিন চালায় পালাইবা।', 'See pirates? Put out the lantern and run on the engine.'],
  ['j8', 'Majhi', 'জ্বি সর্দার, মনে থাকবো।', 'Yes, sardar. I’ll remember.'],
  ['j9', 'Moual', 'সাবধানে যাও।', 'Go safely.'] // Shawon (Dec 31): his last word, when the honey is in the boat
];
const BAZAR_LINES = {
  b1: ['b1', 'Bepari', 'আইছো মাঝি? পথে কোনো ঝামেলা হয় নাই তো?', 'You made it, majhi? No trouble on the way?'],
  b2: ['b2', 'Majhi', 'বাঘও দেখলাম, কুমিরও। তয় মধু ঠিক আছে।', 'Saw a tiger, a croc too. But the honey’s fine.'],
  b2x: ['b2x', 'Majhi', 'বাঘ-কুমির সব দেখলাম। কয়ডা হাঁড়ি ভাঙছে।', 'Saw tigers, crocs, everything. A few pots broke.'],
  b3: ['b3', 'Bepari', 'বাহ! খাঁটি সুন্দরবনের মধু। লও, তোমার পাওনা।', 'Pure Sundarbans honey. Here, your due.'],
  b3x: ['b3x', 'Bepari', 'মাত্র এই কয়ডা? যাক, জান তো বাঁচছে। লও, তোমার পাওনা।', 'Only these few? Well, you came back alive. Here, your due.'],
  b4: ['b4', 'Majhi', 'বনবিবির দয়া।', 'Bonbibi’s mercy.']
};
// caught by the pirates (Shawon, Dec 20): Monir Joldossu threatens, his man hits the majhi, they take the honey
const DAKAIT_LINES = [
  ['d1', 'Monir Joldossu', 'থাম! নড়বি না!', 'Stop! Don’t move!'],
  ['d2', 'Monir Joldossu', 'নৌকায় কী? মধু? সব দে।', 'What’s in the boat? Honey? Hand it all over.'],
  ['d3', 'Majhi', 'ভাই, এইটা মৌয়ালগো মধু, আমার না…', 'Brother, it’s the mouals’ honey, not mine…'],
  ['d4', 'Joldossu', 'চুপ! বেশি কথা কইস না।', 'Shut up! No back talk.'],
  ['d5', 'Monir Joldossu', 'মনির জলদস্যুর গাঙে মুখ খুলিস না। নিয়া ল সব।', 'Nobody talks back on Monir Joldossu’s river. Take it all.'],
  ['d6', 'Monir Joldossu', 'জান নিয়া ফির, এইটাই বেশি।', 'Go home with your life. That’s plenty.']
];
const MOOR_R = 26; // inside this radius of the jetty or the ghat the boat glides in and is tied up by itself
const LINES = {
  call: [['ও মাঝি, এই দিকে, এই দিকে!', 'O majhi, this way, this way!']], // Shawon Dec 22: a distant call from the moual's jetty (voice/call.mp3, played softer the farther you are)
  load: [
    ['ছয় হাঁড়ি মধু। ভোরের আগে মধু বাজারে পৌঁছে দিতে হবে।', 'Six pots of honey. They must reach Modhu Bazar before dawn.'],
    ['নদীর মাঝখান দিয়ে যেও। পাড়ের কাছে থেমো না।', 'Keep to the middle of the river. Don’t stop near the banks.'],
    ['বনবিবি তোমাকে রক্ষা করুন।', 'May Bonbibi keep you safe.']
  ],
  crack: ['হাঁড়ি ফেটে গেল!', 'A pot cracked!'],
  near: ['মধু বাজারের আলো দেখা যাচ্ছে।', 'The lights of Modhu Bazar.']
};

export function createMission({ THREE, scene, camera, boat, OX, OZ, MAP, bankD, bankN, ui, setWeather, sfx = {}, groundAt }) {
  let S = { stage: 'idle', pots: POTS, cracked: 0, t: 0 };
  try { const v = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (v) S = v; } catch (e) {}
  let closed = false; // the player is leaving for another mission: the page still runs for a moment, and must not write the old mission over the new one
  const save = () => { if (closed) return; try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const lam = o => new THREE.MeshLambertMaterial(o);
  const L = (mx, mz) => [mx - OX, mz - OZ]; // map -> world (this tile)

  // ---------- distance by water to the current target (a flood fill over the map grid) ----------
  const N = MAP.N, NZ = MAP.NZ, cell = MAP.cell, half = MAP.half; let field = null, fieldFor = null;
  function buildField(target) { field = MAP.flood(target); fieldFor = target; }
  const fieldAt = (mx, mz) => field ? field(mx, mz) : null;

  // ---------- props ----------
  const skin = lam({ color: '#7a4e33' }), clay = lam({ color: '#a4562f' }), clayDark = lam({ color: '#5a2d18' }), cloth = lam({ color: '#d9cdb4' });
  const bamboo = lam({ color: '#a48a5a' }), plank = lam({ color: '#6e5638' }), tin = lam({ color: '#8b8f8c' });
  const potGeo = new THREE.LatheGeometry([[0, 0], [0.1, 0.01], [0.17, 0.08], [0.19, 0.17], [0.16, 0.26], [0.09, 0.31], [0.1, 0.35], [0.07, 0.36]].map(p => new THREE.Vector2(p[0], p[1])), 14);
  const coverGeo = new THREE.SphereGeometry(0.11, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  // honey pots: the simple lathe pot is swapped for the Meshy community clay pot (cloth tied over the mouth) once it has loaded
  const allPots = []; let potSwapped = false;
  const realPot = g => { const m = window.potModel.clone(); m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.material.roughness = 0.9; o.material.metalness = 0; } }); m.scale.multiplyScalar(0.92); for (const c of g.children) c.visible = false; g.add(m); g.userData.real = m; };
  function potTick() { if (potSwapped || !window.potModel) return; potSwapped = true; for (const g of allPots) if (!g.userData.real) realPot(g); }
  const makePot = () => { const g = makePot0(); allPots.push(g); if (window.potModel) realPot(g); return g; };
  const makePot0 = () => { const g = new THREE.Group(); const p = new THREE.Mesh(potGeo, clay); p.castShadow = true; const c = new THREE.Mesh(coverGeo, cloth); c.position.y = 0.33; c.scale.y = 0.5; const band = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 5, 18).rotateX(Math.PI / 2), clayDark); band.position.y = 0.2; g.add(p, c, band); return g; };
  // Dec 22: the code-built people had bare ball heads in close-ups. One shared, vertex-coloured face each (hair, brows, eyes, nose, mouth, ears); 3 kinds
  const faceM = new THREE.MeshLambertMaterial({ vertexColors: true }), faceG = {}; let faceN = 0;
  const faceGeo = kind => { if (faceG[kind]) return faceG[kind]; const pos = [], nor = [], col = [], c = new THREE.Color();
    const add = (g, color, x, y, z, sx = 1, sy = 1, sz = 1, rz = 0, rx = 0) => { const n = g.toNonIndexed(); n.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(sx, sy, sz))); c.set(color); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); for (let i = 0; i < n.attributes.position.count; i++) col.push(c.r, c.g, c.b); };
    const S1 = new THREE.SphereGeometry(1, 10, 7), hair = '#17110d', sk = '#7c4a30';
    if (kind !== 'w') add(new THREE.SphereGeometry(0.136, 20, 10, 0, 6.283, 0, 1.5), hair, 0, 0.012, -0.012, 1, 1, 1, 0, -0.38);
    for (const s of [-1, 1]) { add(S1, '#e9e2d6', s * 0.045, 0.012, 0.113, 0.021, 0.0105, 0.012, 0, 0); add(S1, '#1a0f0a', s * 0.044, 0.012, 0.1225, 0.0088, 0.0095, 0.005); add(S1, '#5b3322', s * 0.045, 0.0235, 0.1145, 0.024, 0.006, 0.012, -s * 0.12); // eye, iris, lid
      add(S1, hair, s * 0.047, 0.044, 0.116, 0.027, kind === 'w' ? 0.004 : 0.0065, 0.008, -s * 0.16); add(S1, sk, s * 0.13, -0.002, 0, 0.012, 0.028, 0.018); }
    add(S1, sk, 0, -0.008, 0.127, 0.011, 0.03, 0.014); add(S1, sk, 0, -0.026, 0.131, 0.019, 0.011, 0.014); // nose
    add(S1, kind === 'w' ? '#8c3a34' : '#6d3a2c', 0, -0.058, 0.113, 0.031, 0.0075, 0.009); add(S1, '#8a5238', 0, -0.069, 0.108, 0.022, 0.007, 0.009);
    if (kind === 'm') for (const s of [-1, 1]) add(S1, hair, s * 0.017, -0.045, 0.121, 0.023, 0.0065, 0.008, -s * 0.22);
    if (kind === 'w') add(S1, '#b3261e', 0, 0.058, 0.108, 0.007, 0.007, 0.004);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return faceG[kind] = g; };
  const putFace = (head, kind) => { const f = new THREE.Mesh(faceGeo(kind), faceM); head.scale.set(0.94, 1.08, 1); head.add(f); if (kind === 'w') f.scale.setScalar(0.925); };
  // shared body shapes: a head with a jaw, and a chest with shoulders and a neck (were a ball and a tube)
  const headShape = R => { const g = new THREE.SphereGeometry(R, 18, 14), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i) / R; if (y < 0) { a.setX(i, a.getX(i) * (1 - 0.3 * y * y)); if (a.getZ(i) < 0) a.setZ(i, a.getZ(i) * (1 + 0.45 * y)); } } g.computeVertexNormals(); return g; };
  const chest = pts => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 16); g.scale(1, 1, 0.74); return g; };
  const HEAD_M = headShape(0.13), HEAD_W = headShape(0.12), NECK = new THREE.CylinderGeometry(0.05, 0.062, 0.16, 10);
  const CHEST_M = chest([[0.185, -0.275], [0.175, -0.12], [0.2, 0.06], [0.215, 0.17], [0.195, 0.225], [0.13, 0.26], [0.06, 0.28]]), CHEST_W = chest([[0.165, -0.24], [0.14, -0.12], [0.165, 0.04], [0.175, 0.14], [0.155, 0.195], [0.1, 0.225], [0.05, 0.24]]);
  const armGeo = (L, R) => new THREE.LatheGeometry([[0.001, -L - 0.09], [0.026, -L - 0.075], [0.034, -L - 0.03], [0.024, -L + 0.02], [R * 0.72, -L * 0.72], [R * 0.88, -L * 0.52], [R * 0.8, -L * 0.42], [R, -L * 0.15], [R * 0.92, 0.005], [0.001, 0.035]].map(p => new THREE.Vector2(p[0], p[1])), 9);
  const ARM_M = armGeo(0.56, 0.05), ARM_W = armGeo(0.52, 0.042), SLEEVE = new THREE.SphereGeometry(1, 12, 8);
  const arm = (g, x, y, c, w) => { const a = new THREE.Mesh(w ? ARM_W : ARM_M, skin), sl = new THREE.Mesh(SLEEVE, c); sl.scale.set(w ? 0.056 : 0.068, w ? 0.13 : 0.16, w ? 0.062 : 0.076); sl.position.y = w ? -0.06 : -0.08; a.add(sl); a.position.set(x, y, 0); a.rotation.z = x < 0 ? -0.14 : 0.14; return a; }; // pivot at the shoulder, so a raised arm stays on the body
  const ANCHAL = new THREE.CylinderGeometry(0.172, 0.168, 0.2, 20, 1, true); ANCHAL.scale(1.28, 1, 0.98);
  const neck = y => { const n = new THREE.Mesh(NECK, skin); n.position.y = y; return n; };
  // a simple standing figure in the cast colours: [lungi, top, head cloth]
  const figure = (lc, tc, hc, s = 1) => { const g = new THREE.Group();
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.5, 8), skin); legs.position.y = 0.25;
    const lungi = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.45, 10), lam({ color: lc })); lungi.position.y = 0.66;
    const torso = new THREE.Mesh(CHEST_M, lam({ color: tc })); torso.position.y = 1.15;
    const armL = arm(g, -0.205, 1.345, torso.material), armR = arm(g, 0.205, 1.345, torso.material);
    const head = new THREE.Mesh(HEAD_M, skin); head.position.y = 1.56;
    putFace(head, faceN++ % 2 ? 'm' : 'c'); g.add(legs, lungi, torso, armL, armR, head, neck(1.43));
    if (hc) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.04, 6, 14).rotateX(Math.PI / 2), lam({ color: hc })); band.position.y = 1.63; g.add(band); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.scale.setScalar(s); Object.assign(g.userData, { armR, armL, head, torso, s }); return g; };
  window.simpleFigure = figure; // main.js shopkeepers
  // a woman in a sari: long pleated skirt to the ground, blouse, the anchal across the chest and over one shoulder, hair in a bun or the sari end over the head
  const woman = (sc, bc, veil = false, s = 1) => { const g = new THREE.Group(); const sm = lam({ color: sc });
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.25, 0.92, 16), sm); skirt.position.y = 0.46;
    const border = new THREE.Mesh(new THREE.CylinderGeometry(0.252, 0.255, 0.07, 12, 1, true), lam({ color: '#c9a23a', side: THREE.DoubleSide })); border.position.y = 0.05;
    const torso = new THREE.Mesh(CHEST_W, lam({ color: bc })); torso.position.y = 1.12;
    const anchal = new THREE.Mesh(ANCHAL, sm); anchal.position.set(0.015, 1.15, 0); anchal.rotation.z = 0.86; sm.side = THREE.DoubleSide;
    const armL = arm(g, -0.165, 1.285, torso.material, true), armR = arm(g, 0.165, 1.285, torso.material, true);
    const head = new THREE.Mesh(HEAD_W, skin); head.position.y = 1.5;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.127, 20, 14, 0, 6.283, 0, 1.62), lam({ color: '#15110e' })); hair.position.set(0, 0.01, -0.008); hair.rotation.x = -0.62; if (veil) hair.scale.setScalar(0.96); head.add(hair);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), lam({ color: '#15110e' })); bun.position.set(0, -0.02, -0.12); head.add(bun);
    if (veil) { const v = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 9, 0, 6.283, 0, 1.9), sm); v.position.set(0, 0.012, -0.022); v.rotation.x = -0.78; head.add(v); }
    putFace(head, 'w'); g.add(skirt, border, torso, anchal, armL, armR, head, neck(1.37));
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.scale.setScalar(s); Object.assign(g.userData, { armR, armL, head, torso, s, woman: true }); return g; };
  window.majhiWoman = woman; // kept for later missions
  const SARIS = [['#b0263a', '#e9c46a', true], ['#2f6e5a', '#e8d9b5', false], ['#d9772f', '#5a2a3a', true], ['#3d4f9a', '#f0e2c8', false], ['#7a2e6e', '#e9c46a', true], ['#c9b28a', '#8a3324', false]];
  const lantern = () => { const g = new THREE.Group(), H = makeHurricane(THREE, { tone: Math.random() < 0.5 ? 'red' : 'green', rust: 0.3 + Math.random() * 0.5 }); H.g.position.y = -0.15; g.add(H.g); return g; }; // a real hurricane lantern, centred on its flame
  // ---------- warm light kit: halos that read through rain, light streaks on the water, flicker ----------
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (let i = 0; i <= 16; i++) { const q = i / 16, a = Math.pow(1 - q, 2) * (0.75 * Math.exp(-q * 9) + 0.17 * Math.exp(-q * 2.6)); r.addColorStop(q, `rgba(255,${Math.round(246 - 26 * Math.min(1, q * 3))},${Math.round(228 - 58 * Math.min(1, q * 3))},${a.toFixed(4)})`); } /* Dec 23: a small bright heart and a long soft skirt, never a ball with an edge; nearly white, because the sprite's own colour is multiplied in (orange times orange gave red) */  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const streakTex = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 128; const g = c.getContext('2d'), im = g.createImageData(32, 128);
    for (let y = 0; y < 128; y++) { const along = Math.pow(1 - y / 128, 1.6), band = 0.55 + 0.45 * Math.sin(y * 0.9 + Math.sin(y * 0.23) * 3); for (let x = 0; x < 32; x++) { const w = 1 - y / 200, ax = Math.exp(-Math.pow((x - 15.5) / (5 * w + 1), 2)); const k = (y * 32 + x) * 4; im.data[k] = 255; im.data[k + 1] = 190; im.data[k + 2] = 110; im.data[k + 3] = 255 * along * band * ax; } }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const streakGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5);
  const flameMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), flameGeo = (() => { const g = new THREE.LatheGeometry([[0, 0], [0.014, 0.008], [0.023, 0.028], [0.022, 0.045], [0.013, 0.078], [0.005, 0.108], [0, 0.13]].map(p => new THREE.Vector2(...p)), 10), P = g.attributes.position, a = new Float32Array(P.count * 3), c = new THREE.Color(), d = new THREE.Color(); for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 0.13; c.set('#ff8a2e').lerp(d.set('#ffe6ae'), Math.min(1, y * 3.2)); if (y > 0.6) c.lerp(d.set('#ff9a3c'), (y - 0.6) * 1.8); c.toArray(a, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; })(); // a drop of fire: orange at the wick, pale in the belly
 
  const glows = [], flick = [], _v = new THREE.Vector3();
  // a halo (sprite) at a local point of `parent`; streak = also lay a reflection on the water below it
  function glow(parent, x, y, z, size, k = 1, streak = false, color = '#ffb866') {
    const m = new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: k });
    const s = new THREE.Sprite(m); s.position.set(x, y, z); s.scale.setScalar(size); s.renderOrder = 2; parent.add(s);
    const G = { s, k, size, ph: Math.random() * 100, st: null, w: null, lamp: color === '#ffb866' };
    if (streak) { parent.updateMatrixWorld(true); s.getWorldPosition(_v); G.w = _v.clone();
      const st = new THREE.Mesh(streakGeo, new THREE.MeshBasicMaterial({ map: streakTex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.9 * k, toneMapped: false }));
      st.position.set(G.w.x, 0, G.w.z); st.renderOrder = 1; scene.add(st); G.st = st; }
    glows.push(G); return G; }
  // a lit hurricane lantern at a local point (glass + cap + halo + optional water streak)
  function litLantern(parent, x, y, z, size = 1.6, streak = false) { const lt = lantern(); lt.position.set(x, y, z); parent.add(lt); glow(parent, x, y, z, size, 1, streak); return lt; }
  // the string a lantern hangs by, from its handle up into the roof. x, y, z: the place the lantern was given
  const cordM = lam({ color: '#5a4a34' }); function cord(parent, x, y, z, len = 0.6) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, len, 5), cordM); c.position.set(x, y + 0.2 + len / 2, z); parent.add(c); return c; }
  // a bamboo pole with a lantern hanging from a short arm
  function lampPole(parent, x, z, h = 2.8, streak = true) { const p = new THREE.Mesh(mergeGeometries([new THREE.CylinderGeometry(0.04, 0.055, h, 6), new THREE.CylinderGeometry(0.025, 0.025, 0.5, 5).rotateZ(Math.PI / 2).translate(0.22, h / 2 - 0.05, 0)]), bamboo); p.position.set(x, h / 2 - 0.4, z); parent.add(p); // pole and arm, one mesh
    const lt = litLantern(parent, x + 0.42, h - 0.68, z, 2.2, streak); poles.push({ p, o: [p, lt, glows[glows.length - 1].s], off: false }); return lt; }
  // Dec 23: a lamp post right in front of the lens is moved out of the shot (decided once, as each shot of a scene begins)
  const poles = [], _pv = new THREE.Vector3();
  function clearLens(cam) { if (scn && scn.t > 0.2) return; for (const L of poles) { let off = false; if (scn) { L.p.getWorldPosition(_pv); off = Math.hypot(_pv.x - cam.position.x, _pv.z - cam.position.z) < 2.1; } if (off !== L.off) { L.off = off; for (const o of L.o) o.visible = !off; } } }
  function flame(parent, x, y, z, s = 1) { const f = new THREE.Mesh(flameGeo, flameMat); f.position.set(x, y, z); f.scale.setScalar(s); parent.add(f); const lamp = s < 1.5; flick.push({ f, s, lamp, ph: Math.random() * 50 }); glow(parent, x, y + 0.06 * s, z, 0.9 * s, 0.9).lamp = lamp; return f; } // small ones are kupi lamps (out by day), big ones cooking fires
  const warmLight = (pos, i, d) => { const l = new THREE.PointLight('#ffa350', i, d, 1.5); l.position.copy(pos); scene.add(l); flick.push({ l, base: i, ph: Math.random() * 50 }); return l; };
  let glowK = 1, glowWant = 1; // halos dim during face close-ups so the faces don't wash out
  const dayFace = cam => { const maj = speakR === 'majhi', d = _v.copy(cam.position).sub(speakR ? (maj ? majhiHead() : headOf(speakR)()) : boat.position).setY(0).normalize().dot(window._sunAt) * 1.5, front = Math.min(1, Math.max(0, d)), back = Math.min(1, Math.max(0, -d)); return maj ? 1.1 - 0.7 * front + 1.7 * back : 0.4 - 0.24 * front + 0.2 * back; }; // front: the sun stands behind the camera; back: it stands behind his head, and his dark face was lost against the sky (Mission 15)
  const faceL = new THREE.PointLight(0xffc890, 0, 3.2, 1.6); scene.add(faceL); // soft lantern-warm key on faces in close-ups
  // Dec 31 (Shawon: "Overlight ruins the face"): a lamp less than LAMP_D from the face of whoever speaks in a close view burns out his cheek.
  // While that view lasts its light stands further off, in the same direction, so that it only draws an edge. Gives back how much was moved, 0 to 1
  const LAMP_D = 1.7, _lh = new THREE.Vector3(), _ld = new THREE.Vector3();
  function clearFace(k) { let most = 0; const on = k > 0.01 && scn && speakR; if (on) _lh.copy(speakR === 'majhi' ? majhiHead() : headOf(speakR)());
    for (const F of flick) if (F.l) { const p = F.l.position; if (F.put && p.equals(F.put)) p.copy(F.home); if (!on) { F.put = null; continue; }
      const d = _ld.copy(p).sub(_lh).length(); if (d >= LAMP_D || d < 0.01) { F.put = null; continue; }
      (F.home || (F.home = new THREE.Vector3())).copy(p); p.addScaledVector(_ld, (LAMP_D / d - 1) * Math.min(1, k)); (F.put || (F.put = new THREE.Vector3())).copy(p); most = Math.max(most, (1 - d / LAMP_D) * Math.min(1, k)); }
    return most; }
  // Dec 23 (Shawon: "At daylight lanterns were on"): window._day (set by applyTime: noon, fog, rain) puts out lanterns, lamps and torches; fires keep burning
  let dayWas = null;
  function lights(dt, env, cam) { const night = window._day ? 0 : 1; if (dayWas !== night) { dayWas = night; mashalsLit(!!night); for (const F of flick) if (F.lamp) F.f.visible = !!night; }
    glowK += (glowWant - glowK) * Math.min(1, dt * 4); const push = clearFace((1 - glowK) / 0.7);
    if (cam) { window._faceClose = !!speakR; clearLens(cam); faceL.intensity = Math.max(0, (1 - glowK) / 0.7) * (2.2 + push * 1.2) * (night || !window._sunAt ? 1 : dayFace(cam)); /* v340: by day the sun behind the camera lights the face by itself */ if (speakR === 'majhi') faceL.intensity *= Math.min(1.6, Math.max(1, cam.position.distanceTo(majhiHead()) * 1.1)); /* with the lantern out his face was nearly black (Mission 7) */ faceL.position.copy(cam.position); faceL.position.y += 0.35; } // flicker + aim the water streaks at the camera
    const t = performance.now() / 1000;
    for (const F of flick) { const n = 0.82 + 0.1 * Math.sin(t * 9 + F.ph) + 0.08 * Math.sin(t * 23.7 + F.ph * 2);
      if (F.l) F.l.intensity = F.base * n * night; if (F.f) { F.f.scale.set(F.s * (0.9 + 0.15 * n), F.s * (0.7 + 0.5 * n), F.s * (0.9 + 0.15 * n)); } }
    for (const G of glows) { const n = 0.9 + 0.06 * Math.sin(t * 7 + G.ph) + 0.04 * Math.sin(t * 19 + G.ph); const gk = G.lamp ? G.k * night : G.k; let near = 1; if (cam) { G.s.getWorldPosition(_v); near = Math.min(1, Math.max(0, (_v.distanceTo(cam.position) - 0.6) / 3)); } G.s.material.opacity = gk * n * glowK * near;
      if (G.st && cam) { const dx = cam.position.x - G.w.x, dz = cam.position.z - G.w.z, dd = Math.hypot(dx, dz); G.st.rotation.y = Math.atan2(dx, dz);
        const L = Math.min(28, 3 + dd * 0.45), h = G.w.y - (env ? env.tide : 0); G.st.scale.set(0.5 + h * 0.25, 1, L); G.st.position.y = (env ? env.tide : 0) + 0.04; G.st.material.opacity = gk * n * 0.85; } } }
  // a bamboo jetty from the bank out over the water at map point (mx,mz), pointing toward the water
  function jettyAt(mx, mz, len) {
    const [wx, wz] = L(mx, mz); let px = wx, pz = wz; // walk to the bank
    for (let k = 0; k < 80 && bankD(px, pz) < 0.4; k++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; }
    const [nx, nz] = bankN(px, pz), g = new THREE.Group(); g.position.set(px, 0, pz); g.rotation.y = Math.atan2(nx, nz); // local -z runs out over the water
    g.add(makeJetty(THREE, len, mx * 0.37 + mz * 1.13 + len));
    scene.add(g); (window._decks || (window._decks = [])).push({ g, w: 0.75, z0: -len - 0.25, z1: 1.25, y: 1.03 }); return { g, tip: [px - nx * len, pz - nz * len], nx, nz };
  }
  const MAPH = window.majhiMapHalf || 500; const local = (mx, mz) => { const [x, z] = L(mx, mz); return Math.abs(x) < MAPH - 4 && Math.abs(z) < MAPH - 4; };
  let pickupProps = null, bazarProps = null, light = null;
  // stand-in figures are swapped for the real cast models (main.js window.castClone) as soon as those are parsed
  const castWant = [], castLive = []; const life = window._life = createLife({ THREE, boat, camera, cast: castLive }); // looks, chats and gestures for everyone (life.js)
  // Dec 31 (Shawon: "I see the early figures sometimes on the boat"): whoever waits for his model is not drawn at all. Layers, not .visible: the missions set .visible every frame, and castMissing reads it.
  // Lights stay on, so no shader is built again. A model that cannot be had (window.castBad) leaves the simple figure, so that a mission can still be played
  const veil = (f, on) => f.traverse(o => { if (!(o.isMesh || o.isSprite || o.isPoints || o.isLine)) return; const u = o.userData; if (on) { if (o.layers.mask) { u.veil = o.layers.mask; o.layers.mask = 0; } } else if (u.veil) { o.layers.mask = u.veil; u.veil = 0; } });
  castWant.push = (...W) => { for (const w of W) veil(w[0], true); return Array.prototype.push.apply(castWant, W); };
  const lifeHead = new THREE.Vector3();
  // heavy models are fetched only when their person is really there: shown, and within 260 m of the boat
  const castV = new THREE.Vector3(), castNear = f => { for (let o = f; o; o = o.parent) if (!o.visible) return false; f.getWorldPosition(castV); return Math.hypot(castV.x - boat.position.x, castV.z - boat.position.z) < 260; };
  const castNow = f => { const i = window.castClone ? castWant.findIndex(w => w[0] === f) : -1; if (i >= 0) castPut(i); return !!f.userData.real; }; // at once, even while he is hidden (steps.js)
  function castPut(i) { const [f, n, sit, turn] = castWant[i], R = window.castClone(n); if (!R) { veil(f, !(window.castBad && window.castBad[n])); return; } /* again each time: a bag or a lantern may have come into his hand since */ veil(f, false);
      if (f.userData.still) { f.add(R.g); R.g.traverse(o => { if (o.isMesh) { o.frustumCulled = true; o.material.color.setScalar(0.72); } }); castWant.splice(i, 1); return; } // a seller who is one piece with the goods: no bones, no life of their own
      let tie = null; for (const c of f.children) { if (c.userData.bound) tie = c; else if (!c.userData.keep) c.visible = false; } f.add(R.g); f.userData.real = R; if (sit) { f.scale.setScalar(f.userData.sitS || (/^(kid|boyb|boyt)$/.test(n) ? 0.66 : 1)); /* v339: a child who sat became as tall as a man (the models are 1.9 to 2.3 m) */ R.sit(sit === 2); } if (tie) { R.mix.update(0); tieWrists(THREE, tie, R, f); } if (turn) window.castTint(R, turn); life.adopt(R, n); R.n0 = n; castLive.push(R); castWant.splice(i, 1); f.userData.late && f.userData.late(R); }
  // Dec 30: nobody slides. Whoever is moved over the ground while he only stands or talks gets the walk (or the run), and the steps keep to his real speed. Measured in the space of whatever carries him, so people standing in a moving boat are left alone
  function gaits(dt) { if (dt <= 0) return; for (const R of castLive) { const f = R.g.parent, A = R.A, W = A.walking || A.walk, wk = A.walking ? 'walking' : 'walk'; if (!f || !W) continue; const c = Math.cos(f.rotation.y), s = Math.sin(f.rotation.y), ox = R.g.position.x, oz = R.g.position.z, x = f.position.x + ox * c + oz * s, z = f.position.z - ox * s + oz * c, same = R.gp === f.parent, d = same ? Math.hypot(x - R.gx, z - R.gz) : 9; R.gp = f.parent; R.gx = x; R.gz = z;
      const off = d > 0.5 || R.sitQ || f.userData.stepping || Math.abs(f.rotation.x) + Math.abs(f.rotation.z) > 0.5; R.gv = off ? 0 : (R.gv || 0) + (Math.min(d / dt, 5) - (R.gv || 0)) * Math.min(1, dt * 9);
      const g = off ? null : R.gv > 2.6 && A.running ? 'running' : R.gv > (R.gait ? 0.2 : 0.35) ? (R.gait === 'running' && R.gv > 2 ? 'running' : wk) : null; if (g !== (R.gait || null)) { R.gait = g; R.redo(g ? 0.18 : 0.35); }
      if (off || f.userData.stepping) continue; const k = Math.max(0.6, Math.min(1, f.scale.y)); if (R.cur === W && R.gv > 0.25) W.timeScale = Math.max(0.55, Math.min(1.9, R.gv / 1.05 / k)); else if (A.running && R.cur === A.running && R.gv > 1) A.running.timeScale = Math.max(0.7, Math.min(1.5, R.gv / 3.2 / k)); } }
  const lifeTick = (dt, foot) => life.tick(dt, { speaker: speakR, scene: !!scn, wide: !!(scn && scn.over && scn.overI === scn.i), majhi: lifeHead, foot: foot, resting: !window._rowing });
  function castTick(dt) { const t0 = performance.now(), L = document.getElementById('load'), all = window._dark || (L && !L.classList.contains('out'));
    for (let i = castWant.length - 1; i >= 0 && window.castClone; i--) { if (!all && performance.now() - t0 > 4) break; /* a crowd arrives over a few pictures, not in one */ const [f, n] = castWant[i]; if (window.castLazy && window.castLazy[n] && !castNear(f)) { if (!f.userData.veiled) { f.userData.veiled = true; veil(f, true); } /* what he was given after he was made */ continue; } castPut(i); }
    const ft = document.body.classList.contains('onfoot') && window._foot, rig = boat.userData.rig; if (ft) lifeHead.set(ft.x, ft.y + 1.5, ft.z); else if (rig && rig.Head) { const e = rig.Head.matrixWorld.elements; lifeHead.set(e[12], e[13] + 0.1, e[14]); } else boat.localToWorld(lifeHead.set(0, 1.0, 2.5));
    lifeTick(dt, !!ft);
    gaits(dt); for (const R of castLive) if (!R.far) R.mix.update(dt); }
  window.missionCast = (f, n) => castWant.push([f, n]);
  if (local(...PICKUP)) { // the moual waiting at the khal mouth with their pots and lanterns
    const j = jettyAt(...PICKUP, 5); const g = new THREE.Group(); j.g.add(g); g.position.set(0, 1.03, -3.2);
    const sardar = figure('#3f6b45', '#e8e0cc', '#c0392b'), crew1 = figure('#6b4a2e', '#d9772f', null, 0.95), crew2 = figure('#6e2f34', '#7a4e33', '#c56a6a');
    sardar.position.set(0, 0, -1.52); crew1.position.set(-0.5, 0, 0.2); crew2.position.set(0.5, 0, 0.3); g.add(sardar, crew1, crew2);
    litLantern(g, 0.48, 0.15, -1.1, 1.4); // the sardar's lantern at his feet
    lampPole(j.g, 0.78, -5.2, 3.0); lampPole(j.g, -0.78, -1.6, 2.7); // hanging lanterns at the jetty tip and middle
    { const MS = makeMashal(THREE, { h: 2.0 }); MS.g.position.set(-1.05, -0.05, 0.8); MS.g.rotation.z = 0.05; g.add(MS.g); glow(g, -1.15, 2.3, 0.8, 2.4, 0.9); } // a mashal planted in the deck behind the crew
    { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.2, 10, 1, true), clay); ch.position.set(0, 1.1, 0.9); j.g.add(ch); flame(j.g, -0.05, 1.12, 0.9, 2.6); flame(j.g, 0.07, 1.12, 0.85, 1.8); } // a cooking fire in a clay chula at the bank end
    const stack = new THREE.Group(); for (let k = 0; k < POTS; k++) { const p = makePot(); p.position.set((k % 3 - 1) * 0.36, 0, 0.9 + Math.floor(k / 3) * 0.36); stack.add(p); } g.add(stack);
    pickupProps = { j, g, sardar, crew1, crew2, stack, len: 5 };
    sardar.userData.life = { ...sardar.userData.life, front: true };
    castWant.push([sardar, 'sardar'], [crew1, 'crew1'], [crew2, 'crew2']);
    j.g.updateMatrixWorld(true);
    light = warmLight(j.g.localToWorld(new THREE.Vector3(0.5, 2.6, -4.6)), 7, 30); // the tip lantern lights the water where the boat comes in
    warmLight(j.g.localToWorld(new THREE.Vector3(-0.3, 2.0, 0.3)), 5, 22); // torch + fire light the people
  }
  if (local(...BAZAR)) { // Modhu Bazar: a ghat with tin-roofed stalls and lanterns
    const j = jettyAt(...BAZAR, 6); const g = new THREE.Group(); j.g.add(g); g.position.set(0, 1.03, 2.5); window._bazar = g;
    for (let k = 0; k < STALLS.length; k++) { const st = new THREE.Group(); st.position.set(STALLS[k][0], 0, STALLS[k][1]); // thatch, counters and goods: bazar.js
      if (k === 2) for (let q = 0; q < 3; q++) { const p = makePot(); p.position.set(-0.75 + q * 0.6, 0.8, -0.62); st.add(p); } // the honey stall
      g.add(st); litLantern(st, 0, 2.1, -1, 2.0, true); for (let q = 0; q < 2; q++) flame(st, -0.35 + q * 0.7, 0.88, -0.95, 1.3); } // stall lantern + kupi lamps on the table
    // a string of bulbs along the ghat front, and a tall lamp post at the ghat end that can be seen from far down the river
    { const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false }), bg = new THREE.SphereGeometry(0.05, 6, 5);
      for (const sx of [-6.4, 6.4]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.4, 6), bamboo); p.position.set(sx, 1.3, 1.2); g.add(p); }
      for (let k = 0; k <= 16; k++) { const u = k / 16, x = -6.4 + u * 12.8, y = 2.95 - Math.sin(u * Math.PI) * 0.55; const b = new THREE.Mesh(bg, bulbMat); b.position.set(x, y, 1.2); g.add(b); glow(g, x, y, 1.2, 0.8, 0.8, k % 4 === 2); } }
    lampPole(j.g, 0.8, -6.6, 4.2); glow(j.g, 1.22, 3.52, -6.6, 7, 0.55); // the ghat lamp and its big halo
    const buyer = figure('#5f8a8f', '#ece6d6', null); buyer.position.set(0, 0, -3.5); g.add(buyer); castWant.push([buyer, 'bepari']);
    // Dec 20: the ghat boatman (Meshy model from Shawon's photo) waits by the tied boats; the fish seller stands at his tray of fish
    const ghatMan = figure('#3f6b45', '#e8e0cc', '#c0392b'); ghatMan.position.set(-5.2, 0, -0.9); ghatMan.rotation.y = Math.PI * 0.85; g.add(ghatMan); castWant.push([ghatMan, 'boatman']);
    const fishMan = figure('#2e4a6e', '#e8e0cc', null); fishMan.position.set(3.9, 0, 2.3); fishMan.rotation.y = Math.PI; g.add(fishMan); castWant.push([fishMan, 'fishseller']);
    { const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.08, 16), lam({ color: '#9c7a45' })); tray.position.set(3.9, 0.04, 1.6); g.add(tray);
      const fm = new THREE.MeshStandardMaterial({ color: '#b9c3c8', metalness: 0.55, roughness: 0.3 });
      for (let k = 0; k < 9; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 5), fm); f.scale.set(1, 0.45, 3.2); f.position.set(3.9 + (Math.random() - 0.5) * 0.5, 0.1, 1.6 + (Math.random() - 0.5) * 0.4); f.rotation.y = Math.random() * 6.28; g.add(f); } }
    // people waiting on the ghat at dawn: they wave you in
    // the free community people, spread so that neighbours differ; a repeated body wears other colours. Phones too since Dec 23: a real body is one order to the graphics card, a simple figure ten
    const small = document.body.classList.contains('touch'); // phones and iPads keep the nine old bodies: each new one costs memory
    const MEN = small ? ['villager', 'fruitman', 'batik', 'harvest', 'nana'] : ['tank', 'villager', 'merchant', 'fruitman', 'harvest', 'batik', 'hatman', 'wood1', 'turban', 'nana'], WOMEN = small ? ['mom', 'sareew', 'nani'] : ['maroon', 'mom', 'yellow', 'purple', 'sareew', 'scarf', 'didima', 'kurta', 'nani', 'shawlw'], used = {}; // Dec 31: ten men and ten women (free community models), so few faces come twice
    const person = (f, w, sit) => { const L = w ? WOMEN : MEN; let i = used[w] = (used[w] ?? -1) + 1; if (sit && L[i % L.length] === 'turban') i = ++used[w]; /* his long staff is part of him: he stands */ const n = L[i % L.length], t = Math.floor(i / L.length); castWant.push([f, n, sit || 0, [0, 2.1, -1.7, 3.0, 1.1][(t + (n === 'mom' ? 1 : 0)) % 5]]); }; // the mother of Mission 12 has this body in its own red: here it always wears another colour
    const crowd = []; [['#6e2f34', '#d9cdb4', '#c0392b'], ['#3f6b45', '#7a4e33', null], ['#2e4a6e', '#e8e0cc', null], ['#8a5a2e', '#c56a6a', '#e8e0cc'], ['#5a4a6e', '#d9772f', null], ['#6b4a2e', '#ece6d6', '#3f6b45']].forEach((c, k) => { const f = k % 2 ? woman(c[0], c[1], k === 3, 0.9 + Math.random() * 0.08) : figure(c[0], c[1], c[2], 0.9 + Math.random() * 0.15); f.position.set(-4 + k * 1.6 + (Math.random() - 0.5) * 0.6, 0, -0.45 - (k % 2) * 0.45); f.rotation.y = Math.PI + (Math.random() - 0.5) * 0.6; g.add(f); crowd.push(f); person(f, k % 2); });
    // a busy morning ghat: shoppers walking between the stalls, people gossiping in twos and threes, sellers squatting by their goods,
    // children running about, a tea stall with a smoking chula, a goat, and a few boats tied up along the bank
    const COLS = [['#6e2f34', '#d9cdb4', '#c0392b'], ['#3f6b45', '#7a4e33', null], ['#2e4a6e', '#e8e0cc', null], ['#8a5a2e', '#c56a6a', '#e8e0cc'], ['#5a4a6e', '#d9772f', null], ['#6b4a2e', '#ece6d6', '#3f6b45'], ['#28504a', '#b8a27a', null], ['#7a3b2a', '#5f8a8f', '#e8e0cc'], ['#3c3c50', '#e0d6c0', null], ['#9a6a3a', '#3f5f8a', '#c0392b']];
    const rnd = (a, b) => a + Math.random() * (b - a), pick = k => COLS[k % COLS.length], life = [];
    const walkers = []; for (let k = 0; k < 11; k++) { const c = pick(k + 3), w = SARIS[k % SARIS.length], f = k % 3 === 1 ? woman(w[0], w[1], w[2], rnd(0.9, 1.0)) : figure(c[0], c[1], c[2], rnd(0.88, 1.05)); const z = rnd(0.35, 1.55) /* in front of the stalls, whose posts stand at 1.95 */, x0 = rnd(-9, -2), x1 = rnd(2, 9); f.position.set(rnd(x0, x1), 0, z); g.add(f); person(f, k % 3 === 1); walkers.push({ f, x0, x1, z, dir: Math.random() < 0.5 ? 1 : -1, sp: rnd(0.6, 1.1), ph: Math.random() * 9, wait: 0 }); }
    const talkers = []; [[-7.5, 5.2], [7.2, 7.4], [-2.2, 6.6], [3.4, 0.8]].forEach(([cx, cz], q) => { const n = 2 + (q % 2); for (let k = 0; k < n; k++) { const c = pick(q * 3 + k), f = figure(c[0], c[1], c[2], rnd(0.9, 1.04)), a = k / n * 6.283 + q; f.position.set(cx + Math.cos(a) * 0.55, 0, cz + Math.sin(a) * 0.55); f.rotation.y = Math.atan2(cx - f.position.x, cz - f.position.z); g.add(f); person(f, 0); talkers.push({ f, ph: Math.random() * 20, k: Math.random() }); } });
    [[1.2, 7.4], [4.6, 8.6]].forEach(([cx, cz], q) => { for (let k = 0; k < 3; k++) { const w = SARIS[(q * 3 + k) % SARIS.length], f = woman(w[0], w[1], w[2], rnd(0.9, 1.0)), a = k / 3 * 6.283 + q; f.position.set(cx + Math.cos(a) * 0.5, 0, cz + Math.sin(a) * 0.5); f.rotation.y = Math.atan2(cx - f.position.x, cz - f.position.z); g.add(f); person(f, 1); talkers.push({ f, ph: Math.random() * 20, k: Math.random() }); } }); // women chatting (Meshy community models face +z, toward the group centre) at the back of the bazar
    { const w = SARIS[1], f = woman(w[0], w[1], true, 0.95); f.scale.y = 0.6; f.position.set(6.6, 0, 3.0); f.rotation.y = Math.PI; g.add(f); castWant.push([f, 'nani', 1]); talkers.push({ f, ph: 7, k: 0.7 }); // a woman selling greens on a mat
      const mat = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.02, 0.7), lam({ color: '#a08452' })); mat.position.set(6.6, 0.01, 2.4); g.add(mat);
      for (let k = 0; k < 7; k++) { const h = new THREE.Mesh(new THREE.SphereGeometry(rnd(0.06, 0.1), 7, 5), lam({ color: k % 2 ? '#4f7a2a' : '#6d9a35' })); h.scale.y = 0.6; h.position.set(6.6 + rnd(-0.4, 0.4), 0.05, 2.4 + rnd(-0.25, 0.25)); g.add(h); } }
    for (let k = 0; k < 4; k++) { const c = pick(k + 6), f = figure(c[0], c[1], c[2], 0.95); f.scale.y = 0.62; f.position.set((k - 1.5) * 3.2 - 0.55 + rnd(-0.08, 0.08), 0, 3 + (k % 2) * 1.2 - 1.3); f.rotation.y = Math.PI; g.add(f); person(f, 0, 1); talkers.push({ f, ph: Math.random() * 20, k: 0.3 }); } // sellers squatting in front of their stalls, on the left half: the buyers stand on the right half (they stood in the same place, one inside the other)
    // Dec 31 (Shawon: "extend the bazar with more details to the people"): two sellers sitting among their open sacks, buyers at the counters, and elders in the yard
    { const still = (n, x, z, r) => { const f = new THREE.Group(); f.position.set(x, 0, z); f.rotation.y = r; g.add(f); f.userData.still = true; castWant.push([f, n]); }; if (!small) still('vegman', -8.0, 2.35, Math.PI); if (!small) still('spicew', 12.0, 3.3, Math.PI);
      const at = (x, z, r, w) => { const c = pick(Math.round(x * 3 + 40)), s = SARIS[Math.round(x + 20) % SARIS.length], f = w ? woman(s[0], s[1], s[2], 1) : figure(c[0], c[1], c[2], 1); f.position.set(x, 0, z); f.rotation.y = r; g.add(f); person(f, w ? 1 : 0); talkers.push({ f, ph: Math.random() * 20, k: Math.random() }); };
      if (!small) { at(-4.3, 1.75, 0.2, 1); at(2.15, 1.72, -0.1, 0); at(5.35, 2.75, 0.3, 1); at(8.5, 2.95, -0.2, 0); at(-8.7, 1.0, 0.4, 1); at(12.4, 1.75, -0.3, 1); at(-5.4, 7.6, 1.2, 0); at(-4.5, 7.9, -1.6, 1); at(-4.9, 8.6, 2.9, 0); at(9.6, 7.9, 0.9, 0); at(10.4, 8.4, -2.2, 0); } }
    const kids = []; for (let k = 0; k < (small ? 3 : 5); k++) { const c = pick(k + 1), f = figure(c[0], c[1], null, 0.6); f.position.set(rnd(-5, 5), 0, rnd(0.5, 2)); g.add(f); castWant.push([f, small ? 'kid' : ['kid', 'boyb', 'boyt', 'kid', 'boyb'][k], 0, (small ? [0, 1.6, -2.2] : [0, 0, 0, 1.6, -2.2])[k]]); kids.push({ f, a: Math.random() * 6.28, cx: rnd(-4, 4), cz: rnd(0.8, 2), r: rnd(1, 2.2), sp: rnd(1.4, 2.2) }); }
    // tea stall: bench, kettle on a clay chula, and smoke
    const tea = new THREE.Group(); tea.position.set(-10.5, 0, 2.8); g.add(tea);
    { const bench = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.4), plank); bench.position.set(0, 0.45, -0.9); tea.add(bench); for (const bx of [-0.8, 0.8]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.3), plank); lg.position.set(bx, 0.22, -0.9); tea.add(lg); }
      const mud = lam({ color: '#8a6248' }), ch = new THREE.Mesh(new THREE.LatheGeometry([[0.34, 0], [0.33, 0.1], [0.29, 0.3], [0.27, 0.36], [0.23, 0.38], [0.17, 0.36], [0.15, 0.24]].map(q => new THREE.Vector2(...q)), 18), mud); ch.position.set(0, 0, 0.2); tea.add(ch); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), mud), a = k * 2.094 + 0.5; b.position.set(Math.cos(a) * 0.2, 0.39, 0.2 + Math.sin(a) * 0.2); tea.add(b); } // a mud stove: its three horns carry the kettle flame(tea, 0, 0.18, 0.48, 1.6);
      const kp = (g, x, y, rz = 0) => { const m = new THREE.Mesh(g, tin); m.position.set(x, y, 0.2); m.rotation.z = rz; tea.add(m); }; kp(new THREE.LatheGeometry([[0.001, 0], [0.13, 0], [0.165, 0.05], [0.16, 0.11], [0.11, 0.18], [0.075, 0.2], [0.07, 0.215], [0.001, 0.235]].map(q => new THREE.Vector2(...q)), 18), 0, 0.43); kp(new THREE.SphereGeometry(0.02, 8, 6), 0, 0.68); kp(new THREE.TorusGeometry(0.12, 0.011, 6, 16, Math.PI), 0, 0.6); kp(new THREE.CylinderGeometry(0.014, 0.028, 0.2, 8), -0.2, 0.56, 0.75); // the kettle: belly, lid, bail and spout
      const tw = figure('#3c3c50', '#e0d6c0', null, 0.95); tw.position.set(0.5, 0, 0.7); tw.rotation.y = Math.PI * 0.8; tea.add(tw); person(tw, 0); talkers.push({ f: tw, ph: 3, k: 0.6 });
      for (let k = 0; k < 3; k++) { const c = pick(k + 2), f = figure(c[0], c[1], c[2], 0.95); f.scale.y = 0.72; f.position.set(-0.6 + k * 0.6, 0.12, -0.9); f.rotation.y = 0; tea.add(f); person(f, 0, 2); talkers.push({ f, ph: k * 4, k: 0.8 }); }
      litLantern(tea, 0.9, 1.6, 0.1, 1.5); cord(tea, 0.9, 1.6, 0.1, 0.46); }
    const smokeMat = new THREE.SpriteMaterial({ map: glowTex, color: '#8a8580', transparent: true, depthWrite: false, opacity: 0 }), smoke = [];
    for (let k = 0; k < 10; k++) { const sp = new THREE.Sprite(smokeMat.clone()); tea.add(sp); smoke.push({ sp, t: k * 0.6 }); }
    // a goat that wanders the ghat
    const goat = new THREE.Group(); { const gm = lam({ color: '#e6dccb' }), dk = lam({ color: '#4a3a2c' }); const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.62), gm); body.position.y = 0.48; goat.add(body); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.26), gm); hd.position.set(0, 0.66, -0.4); hd.rotation.x = 0.5; goat.add(hd);
      for (const [lx, lz] of [[-0.1, -0.22], [0.1, -0.22], [-0.1, 0.22], [0.1, 0.22]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.34, 5), dk); l.position.set(lx, 0.17, lz); goat.add(l); }
      for (const hx of [-0.05, 0.05]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.12, 4), dk); h.position.set(hx, 0.8, -0.36); h.rotation.x = -0.6; goat.add(h); } }
    goat.position.set(5.5, 0, 2.2); g.add(goat); castWant.push([goat, 'goat']); window._bazarGoat = goat; /* goldboat.js: after the party it lives on the boat */ const goatS = { tx: 5.5, tz: 2.2, wait: 2 };
    // boats tied along the bank either side of the ghat, each with a small lantern
    const hullM = lam({ color: '#1f1a16' }); [[-1, -2.2], [1, -2.6], [-1, -4.4]].forEach(([sd, z], k) => { const b = new THREE.Group(); const h = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 5.2), hullM); h.position.y = 0.05; b.add(h); const bow = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 4), hullM); bow.rotation.x = -Math.PI / 2; bow.position.set(0, 0.1, -3.1); bow.scale.x = 1; b.add(bow); b.position.set(sd * (k === 2 ? 6.2 : 4.2), 0, z - 0.6); j.g.add(b); litLantern(b, 0, 0.43, 1.6, 1.2, true); life.push({ boat: b, ph: k * 2 }); });
    // everyone and everything stands on the drawn ground, which rises and falls a little behind the ghat
    const lp = new THREE.Vector3(), lift = (o) => { const D = window.majhiDebug; if (!D || !D.groundY || (o.position.z < -0.5 && Math.abs(o.position.x) < 1.15)) return 0; lp.set(o.position.x, 0, o.position.z); g.localToWorld(lp); return Math.max(D.groundY(lp.x, lp.z), D.fineH(lp.x, lp.z), window.deckY ? window.deckY(lp.x, lp.z) ?? -9 : -9) - lp.y; }; let settled = false;
    // Dec 24 (Shawon: people get inside each other and inside things): whoever walks goes round the others, and nobody steps into a stall
    const _iv = new THREE.Matrix4(), stood = []; let standT = 0;
    const seeStanding = dt => { if ((standT -= dt) > 0) return; standT = 0.3; g.updateWorldMatrix(true, false); _iv.copy(g.matrixWorld).invert(); stood.length = 0; const go = new Set([...walkers.map(W => W.f), ...kids.map(K => K.f), goat]); g.traverse(o => { if (!o.userData.armR || go.has(o)) return; const m = (o.userData.real ? o.userData.real.g : o).matrixWorld.elements; lp.set(m[12], m[13], m[14]).applyMatrix4(_iv); stood.push(lp.x, lp.z); }); };
    const taken = (x, z) => { lp.set(x, 0, z); g.localToWorld(lp); return window._life.blocked(lp.x, lp.z); };
    const aside = (f, dt, r = 0.62) => { let px = 0, pz = 0; const p = f.position, by = (x, z, k) => { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d >= r) return; const w = (r - d) / r * k; if (d < 1e-3) { pz += w; return; } px += dx / d * w; pz += dz / d * w; if (Math.abs(dz) < 0.12) pz += (p.z > 1.1 ? -1 : 1) * w * 0.8; }; for (let i = 0; i < stood.length; i += 2) by(stood[i], stood[i + 1], 1); for (const W of walkers) if (W.f !== f) by(W.f.position.x, W.f.position.z, 0.6); for (const K of kids) if (K.f !== f) by(K.f.position.x, K.f.position.z, 0.6); if (goat !== f) by(goat.position.x, goat.position.z, 0.8);
      if (!px && !pz) return null; const x = px * dt * 5, z = pz * dt * 5; return taken(p.x + x, p.z + z) && !taken(p.x, p.z) ? null : [x, z]; };
    function lifeStep(dt, t, tide) { seeStanding(dt);
      if (!settled && window.majhiDebug) { settled = true; const at = { position: new THREE.Vector3() }, sh = makeBazar(THREE, { gAt: (x, z) => { at.position.set(x, 0, z); return lift(at); } }).g; for (const [x, z] of STALLS) for (const o of [-0.8, 0.8]) { lp.set(x + o, 0, z - 0.1); g.localToWorld(lp); window._solids && window._solids(lp.x, lp.z, 0.95); } for (const [x, z, r] of [[-8.0, 2.35, 0.95], [11.4, 3.3, 0.8], [12.6, 3.3, 0.8]]) { lp.set(x, 0, z); g.localToWorld(lp); window._solids && window._solids(lp.x, lp.z, r); } /* the two sitting sellers and their sacks */ for (const c of g.children) if (c.position.y < 0.5 && !c.isSprite) c.position.y += lift(c);
        { const skip = [goat, ...flick.map(q => q.f), ...poles.flatMap(L => L.o)]; g.traverse(q => { if (q.userData.armR || q.userData.still) skip.push(q); }); (window._merged || (window._merged = [])).push(mergeStatic(THREE, mergeGeometries, g, { skip })); } // the goods, benches and bulbs never move
        g.add(sh); }
      for (const W of walkers) { const f = W.f, R = f.userData.real; { const a = aside(f, dt); if (a) { f.position.x += a[0]; f.position.z += a[1]; } else f.position.z += Math.max(-0.3 * dt, Math.min(0.3 * dt, W.z - f.position.z)); f.position.z = Math.max(-0.1, Math.min(1.75, f.position.z)); if (a && W.wait > 0) f.position.y = lift(f); } if (W.wait > 0) { W.wait -= dt; f.userData.armL.rotation.x = f.userData.armR.rotation.x = 0; R && R.play('idle', 0.5); continue; }
        if (R) { R.play('walking', 0.4); W.sp = 1.05; } // the walking clip moves about 1 m/s
        if ((W.ck = (W.ck || 0) - dt) < 0) { W.ck = 0.25; const at = o => { lp.set(f.position.x + W.dir * o, 0, f.position.z); g.localToWorld(lp); return window._life.blocked(lp.x, lp.z); }; if (at(0.6) && !at(0)) { W.dir *= -1; W.wait = rnd(0.5, 3); continue; } } // stops at a stall's table instead of walking through it
        f.position.x += W.dir * W.sp * dt; if (f.position.x > W.x1 || f.position.x < W.x0) { W.dir *= -1; W.wait = rnd(0.5, 4); } f.rotation.y = (W.dir > 0 ? -Math.PI / 2 : Math.PI / 2) * (R ? -1 : 1);
        const sw = Math.sin(t * W.sp * 6 + W.ph); f.userData.armL.rotation.x = sw * 0.45; f.userData.armR.rotation.x = -sw * 0.45; f.position.y = lift(f) + (R ? 0 : Math.abs(sw) * 0.035); }
      for (const T of talkers) { const u = T.f.userData, a = t + T.ph, talk = Math.sin(a * 0.35) > 0.2; if (u.real) { u.real.play('idle', 0.6); continue; /* who talks and who listens: life.js */ } u.head.rotation.x = talk ? Math.sin(a * 7) * 0.08 : 0; u.head.rotation.y = Math.sin(a * 0.3) * 0.3; u.armR.rotation.x = talk && T.k > 0.5 ? -0.6 + Math.sin(a * 3) * 0.3 : u.armR.rotation.x * 0.9; }
      for (const K of kids) { const f = K.f, sg = K.s || (K.s = 1); if ((K.ck = (K.ck || 0) - dt) < 0) { K.ck = 0.2; const at = o => { const a = K.a + sg * o / K.r; lp.set(K.cx + Math.cos(a) * K.r, 0, K.cz + Math.sin(a) * K.r * 0.5); g.localToWorld(lp); return window._life.blocked(lp.x, lp.z); }; if (at(0.5) && !at(0)) K.s = -sg; } K.a += K.s * dt * K.sp / K.r; { const a = aside(f, dt, 0.55), q = Math.max(0, 1 - dt * 0.8); if (a) { K.ox = Math.max(-0.9, Math.min(0.9, (K.ox || 0) + a[0])); K.oz = Math.max(-0.9, Math.min(0.9, (K.oz || 0) + a[1])); } else { K.ox = (K.ox || 0) * q; K.oz = (K.oz || 0) * q; } } f.position.set(K.cx + Math.cos(K.a) * K.r + K.ox, Math.abs(Math.sin(t * 10 + K.cx)) * 0.06, Math.min(1.75, K.cz + Math.sin(K.a) * K.r * 0.5 + K.oz)); f.rotation.y = -K.a + Math.PI; f.position.y += lift(f); if (f.userData.real) { f.position.y = lift(f); f.rotation.y = Math.atan2(-Math.sin(K.a) * K.s, Math.cos(K.a) * 0.5 * K.s); f.userData.real.play('running', 0.3); } const sw = Math.sin(t * 12 + K.cz); f.userData.armL.rotation.x = sw * 0.7; f.userData.armR.rotation.x = -sw * 0.7; }
      for (const M of smoke) { M.t += dt; if (M.t > 6) M.t -= 6; const u = M.t / 6; M.sp.position.set(Math.sin(u * 5 + M.t) * 0.15 + u * 0.6, 0.6 + u * 3.2, 0.2); M.sp.scale.setScalar(0.4 + u * 1.8); M.sp.material.opacity = 0.35 * Math.sin(u * Math.PI); }
      { const a = aside(goat, dt, 0.7); if (a) { goat.position.x += a[0]; goat.position.z += a[1]; goat.position.y = lift(goat); } }
      if ((goatS.wait -= dt) < 0) { const dx = goatS.tx - goat.position.x, dz = goatS.tz - goat.position.z, l = Math.hypot(dx, dz); if (l < 0.1) { goatS.wait = rnd(2, 6); goatS.tx = rnd(2, 9); goatS.tz = rnd(0.4, 1.7); } else { const st = Math.min(l, 0.5 * dt); goat.position.x += dx / l * st; goat.position.z += dz / l * st; goat.position.y = lift(goat); goat.rotation.y = goat.userData.real ? Math.atan2(dx, dz) : Math.atan2(-dx, -dz); } }
      if (goat.userData.real) goat.userData.real.play(goatS.wait > 0 ? 'dog' : 'walk', 0.4);
      for (const L_ of life) { if (!L_.real && window.boatModel) { const m = window.boatModel(); if (m) { L_.real = m; L_.boat.children[0].visible = L_.boat.children[1].visible = false; L_.boat.add(m); } }
        L_.boat.position.y = tide + Math.sin(t * 0.9 + L_.ph) * 0.03; L_.boat.rotation.z = Math.sin(t * 0.7 + L_.ph) * 0.02; } }
    bazarProps = { j, g, buyer, crowd, len: 6, lifeStep };
    j.g.updateMatrixWorld(true);
    warmLight(j.g.localToWorld(new THREE.Vector3(1.0, 3.4, -6.4)), 9, 40); warmLight(g.localToWorld(new THREE.Vector3(0, 2.6, 3.5)), 9, 34);
  }
  // pots carried in the boat (forward of the chhoi)
  const boatPots = []; for (let k = 0; k < POTS; k++) { const p = makePot(); p.position.set((k % 2 ? 1 : -1) * (0.2 - Math.floor(k / 2) * 0.012), -0.36, -0.72 + Math.floor(k / 2) * 0.42); p.visible = false; boat.add(p); boatPots.push(p); }
  const showPots = () => boatPots.forEach((p, k) => { p.visible = k < S.pots && (S.stage === 'carry' || ((S.stage === 'cutscene' || S.stage === 'arrive') && k < loadedN)); });

  // Dec 31: a broken pot is felt (potbreak.js). Call it before S.pots goes down: the pots that go are the last ones shown
  const PB = createPotBreak({ THREE, scene, boat, camera, sfx, makePot }), breakPots = (n, kind = 'break') => { for (let i = 1; i <= n; i++) { const k = S.pots - i; if (k >= 0) PB.go(kind, boatPots[k].position, k, PRICE.toLocaleString('en-IN')); } };
  // ---------- flow ----------
  let lineQ = [], lineT = 0, crackCool = 0, slowT = 0, nearSaid = false, callT = 0, calls = 0, callNear = false;
  const say = (bn, en, dur = 4.5, who = '', id = '') => { if (bn) { lineQ.push([bn, en, dur, who, id]); if (id) preloadVoices([id]); /* fetched while it waits for its turn */ } }; // id: its voice (voice/<id>.mp3), played when the line shows
  // ---------- mooring: inside MOOR_R the boat glides alongside the jetty and is tied up (controls are held) ----------
  const V3 = THREE.Vector3; let moor = null;
  const ashore = () => !!window._foot && document.body.classList.contains('onfoot'); // the talk at a jetty waits until he sits in his boat: it is filmed there, and showed an empty stern while he stood on the bank (Jan 1)
  function startMoor(P, done) { const j = P.j, len = P.len; j.g.updateMatrixWorld(true);
    const a = j.g.localToWorld(new V3(-2.6, 0, -len + 0.5)), b = j.g.localToWorld(new V3(2.6, 0, -len + 0.5)), side = bankD(a.x, a.z) < bankD(b.x, b.z) ? -1 : 1; // the side with more water
    // Dec 23 (Shawon: the majhi was buried in the mud at the khal landing): the whole hull must lie in water. First bow out beside the jetty,
    // slid outward until the stern clears the bank; where the khal is too narrow for that, alongside the bank across the jetty's end.
    const o0 = j.g.localToWorld(new V3()), ax = (x, z) => j.g.localToWorld(new V3(x, 0, z)), dirOf = (x, z) => ax(x, z).sub(o0).normalize(), out = dirOf(0, -1), along = dirOf(1, 0);
    const worst = (c, f) => { let w = -9; for (const h of [-4.3, -2.2, 0, 2.2, 4.0]) for (const r of [-0.55, 0.55]) w = Math.max(w, bankD(c.x + f.x * h - f.z * r, c.z + f.z * h + f.x * r)); return w; };
    const cand = []; for (let s = 0; s <= 3.2; s += 0.2) cand.push([ax(side * (P.w || 1.6), -len + 0.3 - s), out, s]);
    if (lastB) { const k = -Math.sin(lastB.psi) * along.x - Math.cos(lastB.psi) * along.z < 0 ? -1 : 1, f = along.clone().multiplyScalar(k); for (let s = 0; s <= 1.8; s += 0.2) cand.push([ax(0, -len - 1.15 - s), f, 4 + s]); }
    let best = null, bw = 1e9; for (const c of cand) { const w = Math.max(-0.35, worst(c[0], c[1])) + c[2] * 1e-3; if (w < bw - 1e-6) { bw = w; best = c; } }
    const [p, f] = best, par = f !== out, q = par ? p.clone().addScaledVector(f, -4).addScaledVector(out, 0.7) : p.clone().addScaledVector(out, 2.5).addScaledVector(along, side * 3.2);
    moor = { P, side, par, gx: q.x, gz: q.z, x: p.x, z: p.z, psi: Math.atan2(-f.x, -f.z), fx: f.x, fz: f.z, px: null, pz: null, t: 0, tied: false, done, release: false, rt: 0 }; }
  // approach: the majhi rows in himself (real strokes, real steering) toward a point off the jetty; dock: the last few metres
  // the boat is eased alongside and turned parallel, as if pulled in on the rope
  function routeHeading(B) { if (fieldFor !== BAZAR) buildField(BAZAR); const x0 = B.x + OX, z0 = B.z + OZ; let best = null, bv = fieldAt(x0, z0) ?? 1e9;
    for (let a = 0; a < 32; a++) { const t = a / 32 * Math.PI * 2, x = x0 + Math.sin(t) * 14, z = z0 + Math.cos(t) * 14; if (!wet(x, z)) continue; const v = fieldAt(x, z); if (v != null && v < bv) { bv = v; best = t; } }
    return best == null ? B.psi : Math.atan2(Math.sin(best), Math.cos(best)) + Math.PI; }
  function stepMoor(dt, B) { const M = moor; M.t += dt; M.phase = M.phase || 'approach';
    if (M.fi != null && M.fi < 1 && !(scn && (scn.hold || scn.open < 1))) { M.fi += dt / 0.9; ui.black && ui.black(1 - M.fi); }
    if (M.release) { if (M.rt >= 9 && M.rpsi == null) { B.vx = B.vz = B.r = 0; moor = null; return; } /* Jan 1: the mission wants the boat to stay here: no push, or it drifts to the other bank before he can step ashore (Mission 13) */ M.rt += dt;
      if (M.rpsi == null) M.rpsi = M.fromPickup ? routeHeading(B) : B.psi; // Dec 20: push off, then swing the bow round to face down the mission route
      const k = Math.min(1, M.rt / 4.5), kk = k * k * (3 - 2 * k); if (M.psiR == null) M.psiR = B.psi; let da = M.rpsi - M.psiR; da = Math.atan2(Math.sin(da), Math.cos(da)); B.psi = M.psiR + da * kk; B.r = 0;
      const fx = -Math.sin(B.psi), fz = -Math.cos(B.psi), sp = Math.min(1.7, M.rt * 0.7), w = Math.min(1, M.rt / 3), vx = (M.fx * (1 - w) + fx * w) * sp, vz = (M.fz * (1 - w) + fz * w) * sp;
      M.px += vx * dt; M.pz += vz * dt; B.x = M.px; B.z = M.pz; B.vx = vx; B.vz = vz; if (M.rt > 4.6 && !scn) moor = null; return; }
    const dx = M.x - B.x, dz = M.z - B.z, dist = Math.hypot(dx, dz), spd = Math.hypot(B.vx, B.vz);
    if (M.phase === 'approach') { // a soft cut: the screen dips to black while the boat coasts, and the scene opens on the boat drifting the last metres alongside
      if (!M.ft) ui.wait && ui.wait(1); M.ft = (M.ft || 0) + dt; ui.black && ui.black(M.ft / 0.6); B.vx *= Math.exp(-dt * 1.5); B.vz *= Math.exp(-dt * 1.5);
      if (M.ft >= 0.75) { B.x = M.gx; B.z = M.gz; B.psi = M.psi + (M.par ? 0.08 : M.side * 0.32); B.vx = B.vz = 0; B.r = 0; M.phase = 'dock'; M.glide = true; M.fi = 0; M.px = B.x; M.pz = B.z; M.x0 = B.x; M.z0 = B.z; M.psi0 = B.psi; M.vx0 = 0; M.vz0 = 0; M.dT = 4.6; M.dt = 0; const cb = M.done; M.done = null; cb && cb(); if (!(scn && scn.hold)) ui.wait && ui.wait(0); }
      return; }
    // dock
    M.dt += dt; const u = Math.min(1, M.dt / M.dT), e = M.glide ? 1 - (1 - u) * (1 - u) * (1 - u) : u * u * (3 - 2 * u), drift = (1 - u) * (1 - u) * M.dT * 0.35; // carry a little of the incoming speed at first
    const nx = M.x0 + (M.x - M.x0) * e + M.vx0 * drift * (1 - e), nz = M.z0 + (M.z - M.z0) * e + M.vz0 * drift * (1 - e);
    let da = M.psi - M.psi0; da = Math.atan2(Math.sin(da), Math.cos(da)); B.psi = M.psi0 + da * Math.min(1, e * 1.15); B.r = 0;
    B.vx = (nx - M.px) / Math.max(dt, 1e-3); B.vz = (nz - M.pz) / Math.max(dt, 1e-3); M.px = nx; M.pz = nz; B.x = nx; B.z = nz;
    if (!M.tied && u >= 1) { M.tied = true; B.vx = B.vz = 0; sfx.creak && sfx.creak(1); const cb = M.done; M.done = null; cb && cb(); } }

  // ---------- in-game scenes: shots with a camera move, a spoken line (subtitle + optional voice file) and actions ----------
  let scn = null, camOut = null, loadedN = 0; const steps = window._steps = createSteps({ THREE, scene, boat, sfx, ui, castNow, tide: () => boat.position.y - 0.2 }); // how people get in and out of the boat (steps.js)
  const voices = {};
  let speakR = null;
  const line = id => { let a = voices[id]; if (!a) { a = voices[id] = new Voice(sfx.ctx, 'voice/' + id + '.mp3'); a.out.connect(sfx.ctx.destination); } return a; }; // through the game's own sound: a pause stops it, and an iPhone allows it (voice.js)
  function speakRoot(f) { return f === 'majhi' ? boat.userData.majhi : f && f.userData && f.userData.real ? f.userData.real.g : null; }
  function setSpeaker(f) { speakR = f; window._faces && window._faces.speaker(speakRoot(f)); } // faces.js moves the lips, lids and brows of the one who speaks
  // one voice at a time in Mission 27 (Shawon, Jan 2: "too many dialogues overlaps as no room space for the dialogues. One overlaps other"): a new line first quiets the one before, a picture stays until its words are said, and Skip takes the words along
  let lastV = null; const talks = () => !!(lastV && !lastV.paused && !lastV.ended), quiet = () => { const a = lastV; lastV = null; if (!a || a.paused || a.ended) return; if (!a.src) return a.pause(); const n = a.turn, g = a.out.gain; g.setTargetAtTime(0, a.ctx.currentTime, 0.035); setTimeout(() => { if (a.turn === n) a.pause(); g.cancelScheduledValues(0); g.value = 0.95; }, 150); };
  window._voices = { soon: ids => preloadVoices(ids), talks, quiet, any: () => { for (const k in voices) { const a = voices[k]; if (!a.paused && !a.ended && !a.loop) return true; } return false; } }; // any: someone is speaking right now (Jan 2: a line that can wait for him does, in place of speaking over him)
  function voice(id, vol = 0.95) { const mine = id.startsWith('q_sc') || S.stage === 'carry'; /* Jan 2: on Mission 1's river too: "They saw us!" and "A pot cracked!" were spoken on top of each other, both in his voice */ if (mine || lastV) quiet(); const who = ui.who ? ui.who() : ''; window._faces && window._faces.say(id, null, who); /* the lips move with the sound off too */ if (sfx.on === false || !sfx.ctx) return; /* Dec 22: quest (q_) lines now have ElevenLabs voices too */ try { const a = line(id); if (a.bad) return; window._faces && window._faces.say(id, a, who); a.currentTime = 0; a.volume = Math.max(0, Math.min(1, vol)); a.play().catch(() => {}); if (mine) lastV = a; sfx.duck && sfx.duck(0.5, 3); } catch (e) {} }
  const preloadVoices = ids => sfx.ctx && ids.forEach(id => { line(id).fetch(); });
  const voiceDbg = () => { const v = Object.values(voices); return v.length ? ' · voices ' + v.filter(a => a.ok).length + '/' + v.length + (v.some(a => a.bad) ? ' (missing ' + v.filter(a => a.bad).length + ')' : '') : ''; };
  window._moorTest = (g, len) => { startMoor({ j: { g }, len }, null); const m = moor; moor = null; return { x: m.x, z: m.z, psi: m.psi, par: m.par }; }; window._arriveNow = () => { if (bazarProps && lastB && !scn) startBazarScene(lastB); };
  window._scnNext = () => { if (scn) scn.t = 1e3; }; // test helper: jump to the next shot
  window._dakaitNow = () => journey && journey._catchNow && (lastB ? journey._catchNow() : 0); let lastB = null;
  // Jan 2: the words of the next pictures are fetched while this one is spoken. Only Mission 1's talks did that; in every other talk a line was fetched in the moment it began, and came late (or, over 4 s, not at all)
  const soonLines = i => { if (!scn) return; const ids = scn.shots.slice(i, i + 4).filter(s => s.line && s.line[0]).map(s => s.line[0]); if (ids.length) preloadVoices(ids); };
  function runScene(shots, frame, fin) { window._faces && window._faces.expect([...new Set(shots.map(s => s.over).filter(Boolean))].map(speakRoot)); shots.forEach(s => s.prep && s.prep()); scn = { shots, frame, fin, i: -1, t: 0 }; soonLines(0); ui.cine(true); ui.objective(null); if (castMissing(frame)) { scn.hold = 0.001; ui.black && ui.black(1); ui.wait && ui.wait(1); } else nextShot(); }
  // Dec 23: a scene opens only when its people are really there; until then the screen stays dark (7 s at most), so a stand-in figure is never filmed
  window._peopleMissing = () => castMissing(boat, 45) || !!(window._crewMissing && window._crewMissing()) /* the rowers of the race (race16.js) */; // main.js: the loading screen waits for them, also for those who stand on the jetty where the first scene begins (Jan 2: with 16 m that scene waited in the dark with a small title, a second loading screen)
  function castMissing(frame, far = 16) { if (window._majhiComing()) { if (scn && scn.hold) scn.hold = Math.min(scn.hold, 6); return true; } /* no scene without the majhi, however slow the line */ const o = frame.getWorldPosition(new V3()), p = new V3(); return castWant.some(([f, n]) => { if (window.castBad && window.castBad[n]) return false; for (let q = f; q; q = q.parent) if (!q.visible) return false; f.getWorldPosition(p); return Math.hypot(p.x - o.x, p.z - o.z) < far; }); }
  function endScene() { quiet(); window._dark = false; legsBack(); if (scn && (scn.hold || scn.open < 1)) { ui.black && ui.black(0); ui.wait && ui.wait(0); } glowWant = 1; setSpeaker(null); if (!scn) return; const f = scn.fin, L = scn.shots; scn = null; camOut = null; L.forEach(s => s.fin && s.fin()); /* whoever was on his way is there now */  ui.cine(false); ui.subtitle(null); f && f(); }
  function nextShot() { const pv = scn.shots[scn.i]; pv && pv.end && pv.end(); scn.i++; scn.t = 0; scn.q = 0; if (scn.i >= scn.shots.length) return endScene(); const sh = scn.shots[scn.i]; soonLines(scn.i + 1);
    if (sh.line) { ui.subtitle(sh.line[2], sh.line[3], sh.line[1]); voice(sh.line[0]); } else ui.subtitle(null); sh.start && sh.start(); scn.cut = true; }
  const _p = new V3(), _q = new V3();
  function spot(spec, fr, out) { if (typeof spec === 'function') return out.copy(spec()); return fr.localToWorld(out.set(spec[0], spec[1], spec[2])); }
  let footHid = null; function stepScene(dt) { window._dark = !!scn.hold; if (scn.hold) { const h0 = scn.hold; scn.hold += dt; ui.black && ui.black(1); if (scn.hold < 7 && castMissing(scn.frame)) { if (h0 < 0.3 && scn.hold >= 0.3) ui.wait && ui.wait(2); return; } scn.hold = 0; window._dark = false; scn.open = 0; ui.wait && ui.wait(0); nextShot(); if (!scn) return; }
    if (scn.open != null && scn.open < 1) { scn.open += dt / 0.6; ui.black && ui.black(1 - scn.open); }
    const sh = scn.shots[scn.i]; scn.t += dt; const u = Math.min(1, scn.t / sh.dur), e = u * u * (3 - 2 * u), fr = scn.frame;
    const a0 = spot(sh.cam[0], fr, new V3()), a1 = spot(sh.cam[1] || sh.cam[0], fr, new V3()), b0 = spot(sh.at[0], fr, new V3()), b1 = spot(sh.at[1] || sh.at[0], fr, new V3());
    camOut = { p: a0.lerp(a1, e), t: b0.lerp(b1, e), cut: !!scn.cut }; if (scn.cut) { const R = speakR && speakR.userData && speakR.userData.real; if (R && !R.far) { camera.position.copy(camOut.p); if (R.life) R.life.snap = true; lifeTick(0, document.body.classList.contains('onfoot') && !!window._foot); R.mix.update(0); } } /* the very first picture of a close view already has his head up */ scn.cut = false;
    // Dec 23 (Shawon: "characters ... don't interact with each other"): a longer line ends with a view from the side, so the two are seen talking to each other
    if (sh.over && sh.dur > 3.4 && scn.t > sh.dur * 0.56 - 0.35 && scn.askI !== scn.i) { scn.askI = scn.i; scn.ask = overCam(sh.over); scn.got = undefined; } if (scn.ask && scn.askI === scn.i && scn.got === undefined) { const a = scn.ask.next(); if (a.done) scn.got = a.value; }
    if (sh.over && sh.dur > 3.4 && scn.t > sh.dur * 0.56) { if (scn.overI !== scn.i) { scn.overI = scn.i; while (scn.got === undefined) { const a = scn.ask.next(); if (a.done) scn.got = a.value; } scn.over = scn.got; if (scn.over) camOut.cut = true; } if (scn.over) { const k = (scn.t / sh.dur - 0.56) / 0.44; camOut.p = scn.over.p.clone().addScaledVector(scn.over.d, 0.22 * k); camOut.t = scn.over.t.clone(); } }
    // Dec 31 (Shawon's picture: a huge torn face beside Sona Mia): the majhi on foot stood where the camera of a close view stands, and it looked out through his own head. He is never in the close view of someone else
    if (sh.who && !(scn.over && scn.overI === scn.i) && window._foot && window._foot.g.visible) { footHid = window._foot.g; footHid.visible = false; }
    if (sh.line && sh.line[1] === 'Majhi') window._ownT = 3; /* main.js: on foot he keeps his face to the lens while he speaks */
    sh.act && sh.act(u, dt, scn.t); if (scn && sh.line && talks() && scn.t < sh.dur + 4) scn.q = scn.t + 0.35; if (scn && scn.t >= sh.dur && !(scn.q > scn.t)) { nextShot(); if (scn && scn.shots[scn.i]?.now) stepScene(0); } } // now: this shot moves boats or people as it opens, so its own view is there in the same picture (they were seen for one frame through the last one)
  const headOf = f => () => f.userData.real ? f.userData.real.head.getWorldPosition(new V3()).add(_q.set(0, 0.06, 0)) : f.localToWorld(_q.set(0, 1.6, 0)).clone();
  // close-ups (Shawon, Dec 20: every face must be seen closely while they talk): camera in front of the speaker's face, a slow push in
  // a tree trunk between the camera and the face: turn the camera round the speaker (up to 70 degrees) to the first clear side, chosen once when the shot starts
  const RC = new THREE.Raycaster(); let barks = null, faceTurn = 0;
  // the trunks round a talk are picked out once a step (one look through all trees of the map), and every line of sight is then tried on those few only: it used to go through all trees for each line, up to 50 ms at a change of camera (Dec 31)
  let nearB = null; const nM = new THREE.Matrix4(), nS = new THREE.Sphere(), nOne = new THREE.Mesh(), nHit = []; const nearBarks = c => { const st = scn ? scn.i * 1e3 + scn.t : 0; if (nearB && nearB.st === st && nearB.c.distanceToSquared(c) < 100) return nearB.L; nearB = { st, c: c.clone(), L: [] };
    for (const o of barks) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, nM); nM.premultiply(o.matrixWorld); nS.copy(g.boundingSphere).applyMatrix4(nM); if (nS.center.distanceTo(c) < nS.radius + 24) nearB.L.push([o, nM.clone()]); } } return nearB.L; }; // 24 m: 10 between the two who talk, 14 for the line itself
  const anyHit = L => { for (const o of L) if (RC.intersectObject(o, false).length) return true; return false; };
  const barkBetween = (a, b) => { if (!barks || !barks.length) { barks = []; const m = window._barkOf && window._barkOf(); scene.traverse(o => { if (o.isInstancedMesh && o.visible && (o.material === m || (o.material.isMeshStandardMaterial && !o.material.alphaTest && !o.material.transparent))) barks.push(o); }); } const d = b.clone().sub(a), l = d.length(); RC.set(b.clone().addScaledVector(d.normalize(), 0.35), d.negate()); RC.near = 0; RC.far = l + 0.1; if (l > 13) return anyHit(barks); for (const [o, m] of nearBarks(b)) { nOne.geometry = o.geometry; nOne.material = o.material; nOne.matrixWorld = m; nHit.length = 0; nOne.raycast(RC, nHit); if (nHit.length) return true; } return false; };
  // Dec 23: other people, posts and stalls count as well as trees. `me` = who is being filmed
  const crowdOf = me => { const L = []; for (const R of castLive) { const f = R.g.parent; if (!f || f === me) continue; let on = true; for (let q = R.g; q; q = q.parent) if (!q.visible) on = false; if (on) L.push(f.getWorldPosition(new V3())); } return L; };
  const inWay = (h, c, me, crowd, solid) => { let n = 0; const dx = c.x - h.x, dz = c.z - h.z, l2 = dx * dx + dz * dz || 1; for (const p of crowd) { const u = ((p.x - h.x) * dx + (p.z - h.z) * dz) / l2; if (u < 0.12 || u > 1.25) continue; const d = Math.hypot(h.x + dx * u - p.x, h.z + dz * u - p.z); if (d < 0.34 + 0.12 * u) n += 3; else if (d < 0.55 || (u > 0.2 && u < 1 && d < (1 - u) * Math.sqrt(l2) * 0.95 + 0.25)) n += 1; /* or a shoulder filling the edge of the picture */ }
    if (solid.length) { const dir = c.clone().sub(h), l = dir.length(); RC.set(h.clone().addScaledVector(dir.normalize(), 0.4), dir); RC.near = 0; RC.far = Math.max(0.1, l - 0.35); if (anyHit(solid)) n += 3; } return n; };
  const solidsOf = me => { const L = []; if (!scn || scn.frame === boat) return L; const ppl = new Set(castLive.map(R => R.g.parent)); (function w(o) { if (!o.visible || o === me || ppl.has(o)) return; if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.material && !o.material.transparent && !o.material.length) L.push(o); o.children.forEach(w); })(scn.frame); return L; };
  let crowdL = [], solidL = [];
  // where the camera has to go far round, the speaker turns most of the way with it, so the face is never seen in pure profile
  const turnTo = (f, dist, side) => { if (f._ry != null) f.rotation.y = f._ry; f.updateMatrixWorld(true); pickTurn(f, dist, side); if (Math.abs(faceTurn) > 0.3) { f.rotation.y += faceTurn * 0.7; faceTurn *= 0.3; f.updateMatrixWorld(true); } };
  const blocked = (f, dist, side) => { const h = headOf(f)(), c = faceCam(f, dist, side)(), r = new V3(c.z - h.z, 0, h.x - c.x).normalize().multiplyScalar(0.3); let n = inWay(h, c, f, crowdL, solidL); for (const [x, y] of [[0, 0], [1.5, 0.3], [-1.5, 0.3], [0.8, -0.8], [-0.8, -0.8], [0, -1.2], [1.6, -0.8], [-1.6, -0.8]]) { const t = h.clone().addScaledVector(r, x); t.y += y * 0.3; if (barkBetween(t, c)) n += x || y ? 1 : 3; } return n; };
  const pickTurn = (f, dist, side) => { barks = null; crowdL = crowdOf(f); solidL = solidsOf(f); let best = 0, worst = 99; for (const a of [0, 0.35, -0.35, 0.7, -0.7, 1.0, -1.0, 1.25, -1.25]) { faceTurn = a; const n = blocked(f, dist, side); if (!n) return; if (n < worst) { worst = n; best = a; } } faceTurn = best; };
  const faceCam = (f, dist, side = 0.3) => () => { const h = headOf(f)(), fw = new V3(0, 0, 1).applyQuaternion(f.getWorldQuaternion(new THREE.Quaternion())); fw.y = 0; fw.normalize().applyAxisAngle(_q.set(0, 1, 0), faceTurn);
    return h.addScaledVector(fw, dist).add(new V3(fw.z, 0, -fw.x).multiplyScalar(side)).add(_q.set(0, 0.07, 0)); /* at the height of his eyes, never from under the chin */ };
  let majFlip = 1, majK = 1; const majPick = (dist, side, toward) => { majFlip = majK = 1; barks = null; const L = crowdOf(null), S = solidsOf(null), n = () => { const h = majhiHead(), c = majhiCam(dist, side, toward)(), v = h.clone().sub(c), l = Math.hypot(v.x, v.z); let k = inWay(h, c, null, L, S); if (S.length) for (const x of [0.2, -0.2]) k += inWay(h.clone().add(_q.set(-v.z / l * x, 0, v.x / l * x)), c, null, [], S) * 0.67; /* the posts of a jetty stood in front of his face in Mission 27 (Jan 1) */ for (const [x, y] of [[0, 0], [0.3, 0], [-0.3, 0], [0, -0.35]]) if (barkBetween(_p.set(h.x - v.z / l * x, h.y + y, h.z + v.x / l * x).clone(), c)) k += x || y ? 1 : 3; /* and trunks and roots, in Mission 5 */ for (const p of L) { const x = p.x - h.x, z = p.z - h.z, d = Math.hypot(x, z); if (d < 5 && p.y > h.y - 1.2 && (x * v.x + z * v.z) / (l * d || 1) > 0.6) k += 0.5; } return k; }, a = n(); /* also: nobody standing on the jetty right behind him, cut off at the knees */ if (a >= 2) { let b = a, bk = 1, bf = 1; for (const [k, f] of [[0.68, 1], [0.5, 1], [1, -1], [0.68, -1]]) { majK = k; majFlip = f; const m = n(); if (m < 2) return; /* closer in on the same side first, then the other side */ if (m < b) { b = m; bk = k; bf = f; } } majK = bk; majFlip = bf; } };
  const majhiHead = () => { const r = boat.userData.rig; return r && r.Head ? r.Head.getWorldPosition(new V3()).add(_q.set(0, 0.05, 0)) : majhiAt(); };
  // the majhi sits at the stern facing the bow: film him from the front quarter on the side of whoever he answers (the chhoi stays out of frame)
  const majhiCam = (dist, side, toward) => () => { const fw = new V3(0, 0, -1).transformDirection(boat.matrixWorld); fw.y = 0; fw.normalize();
    const pp = new V3(fw.z, 0, -fw.x), w = toward ? toward() : null, sg = (w && pp.dot(w.sub(boat.position)) < 0 ? -1 : 1) * majFlip;
    return majhiHead().addScaledVector(fw, dist * majK).addScaledVector(pp, side * sg * majK).add(_q.set(0, 0.02, 0)); };
  // voice lengths in seconds (Dec 22 ElevenLabs set): a talking shot lasts at least as long as its voice line + 0.7 s
  const VDUR = { q_sc132: 4.44, q_sc130: 3.98, q_sc129: 5.02, q_sc131: 2.58, q_sc128: 6.30, q_sc127: 3.67, q_sc126: 3.14, q_sc125: 1.19, q_sc124: 4.92, q_sc123: 1.83, q_sc122: 3.05, q_sc121: 3.35, q_sc120: 2.95, q_sc119: 1.50, q_sc118: 1.05, q_sc117: 1.92, q_sc116: 1.48, q_sc115: 5.14, q_sc114: 1.23, q_sc111: 3.50, q_sc113: 1.42, q_sc112: 6.87, q_sc110: 4.75, q_sc109: 1.17, q_sc01: 7.89, q_sc02: 3.27, q_sc03: 3.32, q_sc04: 7.29, q_sc05: 4.05, q_sc06: 4.91, q_sc07: 3.47, q_sc08: 6.66, q_sc09: 3.71, q_sc10: 6.5, q_sc11: 2.09, q_sc12: 4.49, q_sc13: 5.51, q_sc14: 6.56, q_sc15: 7.13, q_sc16: 3.29, q_sc17: 3.13, q_sc18: 3.29, q_sc19: 3.97, q_sc20: 3.45, q_sc21: 2.51, q_sc22: 4.57, q_sc23: 3.4, q_sc24: 2.17, q_sc25: 4.44, q_sc26: 5.17, q_sc27: 4.52, q_sc28: 9.14, q_sc29: 3.55, q_sc30: 4.21, q_sc31: 4.18, q_sc32: 3.03, q_sc33: 3.29, q_sc34: 2.25, q_sc35: 3.76, q_sc36: 3.87, q_sc37: 3.5, q_sc38: 2.85, q_sc39: 3.42, q_sc40: 3.53, q_sc41: 2.72, q_sc42: 3.13, q_sc43: 2.59, q_sc44: 2.51, q_sc45: 3.55, q_sc46: 2.01, q_sc47: 3.47, q_sc48: 6.3, q_sc49: 2.19, q_sc50: 2.85, q_sc51: 3.68, q_sc52: 4.60, q_sc53: 4.41, q_sc54: 2.06, q_sc55: 4.26, q_sc56: 2.9, q_sc57: 4.1, q_sc58: 3.5, q_sc59: 2.4, q_sc60: 3.03, q_sc61: 2.69, q_sc62: 2.77, q_sc63: 4.81, q_sc64: 3.87, q_sc65: 2.27, q_sc66: 2.72, q_sc67: 5.72, q_sc68: 3.13, q_sc69: 4.15, q_sc70: 2.48, q_sc71: 4.96, q_sc72: 2.04, q_sc73: 3.03, q_sc74: 1.93, q_sc75: 2.93, q_sc76: 2.04, q_sc77: 2.85, q_sc78: 2.82, q_sc79: 4.23, q_sc80: 1.12, q_sc81: 2.14, q_sc82: 2.64, q_sc83: 1.96, q_sc84: 2.25, q_sc85: 1.78, q_sc86: 2.64, q_sc87: 1.57, q_sc88: 2.82, q_sc89: 2.09, q_sc90: 3.16, q_sc91: 3.03, q_sc92: 3.29, q_sc93: 2.48, q_sc94: 3.08, q_sc95: 3.71, q_sc96: 3.92, q_sc97: 1.25, q_sc98: 1.91, q_sc99: 2.35, q_sc100: 3.53, q_sc101: 4.52, q_sc102: 2.82, q_sc103: 4.13, q_sc104: 4.6, q_sc106: 2.01, q_sc107: 2.14, q_sc108: 2.35, q_sc105: 1.88, s_ohere3: 3.06, s_ohere4: 3.92, s_ohere5: 3.40, s_othank2: 5.15, s_othank3: 7.81, s_othank4: 5.25, s_ohail2: 2.80, s_ohail3: 2.56, q_z15: 7.16, s_zfar: 5.28, s_zask2: 3.97, s_zans1: 4.08, s_zans2: 3.90, s_zscream2: 1.93, s_zscream3: 3.79, s_zlaugh: 2.06, s_zhum: 18.16, q_tg3: 4.44, q_tg4: 3.13, q_tg5: 4.78, s_tgsee: 2.56, s_tglie: 3.71, s_tgup: 1.57, s_tgpt: 2.25, s_tghit: 2.61, s_tgdown: 4.44, s_tgpoach: 3.24, s_tgwarn: 2.25, s_tgsafe: 3.06, q_tg2: 3.47, q_tg6: 4.47, q_ek27: 2.93, q_ek28: 1.38, q_ek29: 1.8, s_eyes: 1.49, s_miss: 0.81, s_pirates: 2.61, s_robbed: 1.62, s_wade: 1.72, s_roar: 1.54, s_storm: 0.78, s_log: 0.76, s_crocHit: 0.99, s_spotted: 2.22, s_crack: 1.1, s_spill: 1.57, s_herd: 3.11, s_row: 2.48, s_can: 2.95, s_river: 2.19, s_cry: 3.37, s_free: 3.11, q_jm1: 7.92, q_jm2: 2.35, q_jm3: 8.18, q_jm4: 6.5, q_jm5: 4.57, q_jm6: 6.53, q_jm7: 5.02, q_jm8: 6.19, q_jm9: 2.32, q_jm10: 2.56, q_jm11: 4.05, q_jm12: 2.4, q_jm13: 2.85, q_jm14: 3.34, q_jm15: 1.2, q_jm16: 5.96, q_jm17: 7.58, q_jm18: 4, s_jbrick: 2.14, s_jring: 2.22, s_jmud: 1.78, s_jpug: 2.77, s_jback: 2.85, s_jsolid: 0.89, s_jhollow: 2.87, s_jhush: 2.14, q_dk1: 5.67, q_dk2: 9.46, q_dk3: 5.04, q_dk4: 2.43, q_dk5: 2.69, q_dk6: 1.31, q_dk7: 6.66, q_dk8: 2.43, q_dk9: 5.72, q_dk10: 3.71, q_dk11: 5.15, q_dk12: 8.41, q_dk13: 4.68, q_dk14: 2.14, q_dk15: 2.35, q_dk16: 3.21, q_dk17: 2.04, q_dk18: 5.25, s_dkcall0: 2.27, s_dkcall1: 1.7, s_dkcut: 1.91, s_dkwarn: 2.95, s_dkheavy: 1.83, s_dksmoke: 2.04, s_dkwood: 3.06, s_dkpug: 3.34, s_dkback: 1.33, s_dkbehind: 1.59, s_dkout: 1.1, s_dkma: 2.72, s_dkbb1: 1.02, s_dkbb2: 1.28, s_dkbb3: 2.17, s_dkfly: 1.65, s_dkfleet: 2.85, s_dkbye: 1.1, s_dklight: 1.12, q_sd1: 8.02, q_sd2: 6.82, q_sd3: 5.59, q_sd4: 3.42, q_sd5: 3.03, q_sd6: 2.38, q_sd7: 1.96, q_sd8: 2.59, q_sd9: 2.56, q_sd10: 5.41, q_sd11: 2.87, q_sd12: 3.6, q_sd13: 6.87, q_sd14: 1.75, q_sd15: 5.33, s_sdway1: 5.22, s_sdway2: 2.59, s_sdway3: 5.51, s_sdf1: 4.08, s_sdwood: 1.15, s_sdmud: 2.25, s_sdbell: 2.53, s_sdf2: 2.85, s_sdf3: 3.16, s_sdf4: 3.5, s_sdf5: 4.57, s_sdf6: 4.18, s_sdst1: 3.37, s_sdst2: 3.32, s_sdbad: 2.3, s_sdlot: 3.45, s_sdmad: 2.93, s_sdright: 3.34, s_sdrise: 1.7, s_sdbye: 3.29, q_sd16: 5.09, q_bh1: 2.93, q_bh2: 2.82, q_bh3: 8.7, q_bh4: 4.7, q_bh5: 2.95, q_bh6: 3.03, q_bh7: 3.27, q_bh8: 3.19, q_bh9: 4.47, q_bh10: 2.09, q_bh11: 2.56, q_bh12: 2.87, q_bh13: 2.51, q_bh14: 6.66, q_bh15: 4.96, q_bh16: 2.72, q_bh17: 6.48, q_bh18: 3.16, q_bh19: 3.45, s_bhsl: 0.81, s_bhsr: 1.02, s_bhs2: 1.38, s_bhsg: 1.36, s_bhsu: 1.33, s_bhlow: 1.62, s_bhlit: 0.99, s_bhr1: 1.33, s_bhr2: 2.12, s_bhcut: 0.76, s_bhc0: 3.63, s_bhc1: 3.16, s_bhc2: 0.89, s_bhcg: 1.2, s_bhch: 1.49, s_bhw0: 2.9, s_bhw1: 2.38, s_bhwr: 1.28, s_bhwl: 1.46, s_bhwh: 1.23, s_bhd: 2.59, q_gz1: 5.9, q_gz2: 6.22, q_gz3: 5.72, q_gz4: 2.3, q_gz5: 6.56, q_gz6: 2.01, q_gz7: 2.64, q_gz8: 1.02, q_gz9: 1.1, s_griv: 3.58, s_gold: 4.52, s_gthx: 2.72, s_gland: 3.66, s_geye: 4.1, s_gtwo: 4.28, s_gsnare: 4.34, s_geasy: 3.37, s_gfree: 2.9, s_gthan: 5.02, s_gbow: 4.28, s_ghit: 3.34, s_gloud: 3.29, s_gback: 2.25, q_nun1: 3.94, q_nun2: 1.25, q_nun3: 6.74, q_nun4: 6.4, q_nun5: 4.21, q_nun6: 1.52, q_nun7: 5.36, q_nun8: 6.64, q_nun9: 6.11, q_nun10: 6.9, q_nun11: 1.52, q_nun12: 3.4, q_nun13: 2.3, q_nun14: 4.18, q_nun15: 5.43, q_nun16: 1.15, q_nun17: 2.48, q_nun18: 2.93, q_nun19: 2.4, q_nun20: 2.38, q_nun21: 3.27, q_nun22: 2.72, q_nun23: 5.49, s_nflame: 1.7, s_nraid: 4.81, s_nflag: 4.23, s_nwet: 2.51, s_nmelt: 2.22, s_npat: 6.53, s_nq0: 1.85, s_nq1: 1.36, s_nq2: 1.28, s_na0: 3.19, s_na1: 2.48, s_na2: 2.25, s_ngok: 0.81, s_ngno: 3.24, s_nrin: 4.88, s_ninf: 3.71, s_nlog: 1.23, s_nthr: 3.42, s_nnar: 2.12, q_ya1: 3.42, q_ya2: 3.24, q_ya3: 2.95, q_ya4: 3.37, q_yb1: 3.03, q_yb2: 4.57, q_yb3: 2.35, q_yb4: 3.21, q_yb5: 2.56, q_yc1: 2.12, q_yc2: 3.68, q_yc3: 4.75, q_yc4: 2.25, q_yc5: 2.35, s_ynani: 2.38, s_ymom: 2.04, s_ysis: 3.66, s_yold: 6.16, s_yold2: 2.69, s_ymen: 2.51, s_yfull: 1.46, s_ysink: 1.28, s_ywave: 1.44, s_ymore: 1.52, s_ybless: 1.96, s_yhere: 1.54, s_ydark: 2.22, s_yhold: 1.96, s_yback: 2.06, s_yratna: 1.44, q_bv1: 5.07, q_bv2: 4.05, q_bv3: 4.15, q_bv4: 2.93, q_bv5: 2.4, q_bv6: 4.15, q_bv7: 4.78, q_bv8: 4.99, q_bv9: 2.53, q_bv10: 2.98, q_bv11: 6.06, q_bv12: 3.08, s_bvgo: 2.85, s_bvson: 1.67, s_bvfat: 3.13, s_bvclr: 1.96, s_bvwat: 2.22, s_bvgot: 1.28, s_bvback: 1.57, s_bvrun: 3.16, s_bvlast: 4.34, q_hm1: 3.68, q_hm2: 2.51, q_hm3: 8.75, q_hm4: 6.32, q_hm5: 1.75, q_hm6: 6.24, q_hm7: 3.94, q_hm8: 6.32, q_hm9: 3.03, q_hm10: 2.77, q_hm11: 2.22, q_hm12: 2.35, q_hm13: 1.31, q_hm14: 2.38, q_hm15: 5.46, q_hm16: 6.03, q_hm17: 1.31, q_hm18: 4.18, s_hrun: 2.32, s_hson: 1.96, s_hkhal: 4.28, s_hlate: 2.48, s_hleaf: 4.05, s_hseek: 1.44, s_hmove: 2.32, s_hguin: 1.41, s_hback: 2.46, s_hmaa: 1.75, s_hcome: 1.62, s_hget: 1.96, s_hgun: 1.25, s_hquit: 2.43, s_hin: 1.52, s_hcane: 1.8, q_ag1: 6.14, q_ag2: 4.44, q_ag3: 6.22, q_ag4: 5.09, q_ag5: 4.1, q_ag6: 4.52, q_ag7: 4.55, q_ag8: 4.02, q_ag9: 4.52, s_agcut: 1.38, s_agdeer: 2.43, s_aggo: 1.31, s_agclose: 3.27, s_aglost: 1.49, s_agheld: 1.78, s_agemb: 3.11, s_agemb2: 2.04, s_agcry: 3.76, s_agme: 1.18, s_aghere: 2.56, s_agboat: 2.3, s_agsafe: 5.36, q_ek1: 3.27, q_ek2: 6.35, q_ek3: 1.57, q_ek4: 2.8, q_ek5: 5.9, q_ek6: 4.49, q_ek7: 7.11, q_ek8: 1.44, q_ek9: 0.91, q_ek10: 0.91, q_ek11: 1.62, q_ek12: 3.79, q_ek13: 1.83, q_ek14: 4.18, q_ek15: 3.24, q_ek16: 2.46, q_ek17: 3.84, q_ek18: 2.4, q_ek19: 2.09, q_ek20: 3.16, q_ek21: 4.15, q_ek22: 5.2, q_ek23: 1.44, q_ek24: 8.18, q_ek25: 4.52, q_ek26: 5.38, s_ekfear: 5.17, s_ekhalt: 2.09, s_ekans0: 1.31, s_ekans1: 1.36, s_ekans2: 1.41, s_ekgun: 2.3, s_ekplan: 3.29, s_ekfirst: 4.05, s_ekgone: 2.72, s_eklong: 2.98, s_ekcall: 1.57, s_ektime: 1.75, s_ekshell: 1.65, s_ekkhal: 3.5, s_ekflag: 2.9, q_oil1: 1.96, q_oil10: 3.53, q_oil11: 5.41, q_oil12: 1.52, q_oil13: 2.85, q_oil2: 3.06, q_oil3: 1.65, q_oil4: 4.7, q_oil5: 7.68, q_oil6: 2.38, q_oil7: 4.1, q_oil8: 5.62, q_oil9: 3.21, s_obreak: 2.74, s_ocalf: 2.3, s_oclean: 2.14, s_oebb: 1.8, s_oeng: 1.78, s_ogood: 1.91, s_ohail: 1.72, s_ohere: 1.46, s_ohere2: 2.43, s_olost: 2.38, s_oout: 1.88, s_osar: 3.79, s_osar2: 3.24, s_oscare: 2.51, s_othank: 2.17, s_otide: 3.53, s_otie: 3.92, q_kn1: 2.98, q_kn10: 1.62, q_kn11: 2.35, q_kn12: 3, q_kn13: 5.8, q_kn2: 2.95, q_kn3: 5.51, q_kn4: 3.08, q_kn5: 2.87, q_kn6: 3.45, q_kn9: 1.41, s_ka00: 1.49, s_ka01: 1.18, s_ka10: 1.1, s_ka11: 1.25, s_ka20: 1.25, s_ka21: 1.41, s_kcm0: 4.23, s_kcm1: 4.13, s_kcm2: 1.91, s_kcw0: 4.44, s_kcw1: 5.12, s_kcw2: 3.11, s_khere: 2.38, s_khm: 2.06, s_khome: 2.87, s_kmap: 2.06, s_kpass: 2.93, s_kq0: 1.72, s_kq1: 1.38, s_kq2: 1.83, s_krice: 1.57, s_kriver: 2.38, s_ksil: 1.04, s_kstar: 3.42, s_kstop1: 0.76, s_kstop2: 1.23, s_kstop3: 1.2, q_race1: 4.15, q_race2: 3.37, q_race3: 3.32, q_race4: 3.34, q_race5: 2.59, q_race6: 2.19, q_race7: 4.6, q_race8: 5.2, q_race9: 3.92, s_rtry: 2.4, s_rset: 3.66, s_rgo: 1.15, s_rgood: 1.93, s_rmiss: 1.67, s_rbend: 1.41, s_rbump: 1.85, s_rlead: 2.14, s_rback: 1.75, s_rlast: 1.83, q_b1: 6.87, q_b2: 1.7, q_b3: 2.17, q_b4: 3.55, q_b5: 3.63, q_b6: 3.81, q_b7: 4.52, q_b8: 3.87, q_b9: 1.28, q_b0: 4.44, s_cmom: 2.4, s_cold: 2.35, s_cwait: 1.75, s_cknee: 2.4, s_cgoat: 2.22, s_cgoat2: 2.69, s_cboat: 1.78, s_cback: 1.65, s_cbye: 2.38, q_z11: 10.24, q_z12: 3.71, q_z13: 8.41, q_z14: 4.88, q_z10: 4.21, q_z2: 5.15, q_z3: 16.98, q_z4: 7.74, q_z5: 2.4, q_z7: 2.25, q_z8: 2.22, q_z9: 1.54, s_zans: 1.7, s_zask: 0.97, s_zback: 1.38, s_zco1: 2.69, s_zco2: 2.38, s_zcs1: 2.51, s_zcs2: 2.56, s_zcw1: 2.66, s_zcw2: 2.95, s_zgone: 0.73, s_zhere2: 2.25, s_zlamp: 2.51, s_zleaf: 3.29, s_zlight: 2.69, s_zno: 2.46, s_zsong0: 17.74, s_zsong1: 4.34, s_zsong2: 4.73, s_ztree1: 1.54, s_ztree2: 3.08, s_ztwin: 1.72, s_ztwin2: 1.25, s_ztwo: 3.4, s_zwait: 3.66, q_a1: 5.15, q_a2: 2.38, q_a3: 3, q_a4: 6.16, q_a5: 3.87, q_a6: 3.0, q_a7: 5.85, q_a8: 3.68, q_a9: 2.22, s_dwarn1: 3.53, s_dwarn2: 2.09, s_dgo: 1.65, s_dnet: 2.53, s_dnet2: 1.78, s_ddoubt: 4.49, s_ddoubt2: 3.79, s_dfar: 2.04, s_dlast: 2.27, s_deng: 2.14, s_dsnap: 2.01, s_dold: 3.32, s_dold2: 2.35, s_ngl: 2.93, s_ngl2: 3.45, s_ngl3: 2.72, s_ngr: 2.69, s_ngr2: 3.58, s_ngr3: 3.0, s_nsp: 2.93, s_nsp2: 2.8, s_nsp3: 2.64, s_nhd: 2.46, s_nhd2: 2.85, s_nhd3: 2.69, s_nc1: 3.34, s_nc2: 2.48, s_nc3: 2.87, s_ntl: 3.71, s_ntr: 3.74, s_nok: 3.08, s_nok2: 3.24, s_nok3: 3.16, s_nok4: 2.59, s_nok5: 2.48, s_t1: 1.85, s_t3: 1.02, s_t5: 2.95, s_t9: 3.11, s_ncg: 2.06, s_ncg2: 1.99, s_ntg: 2.14, s_ncm: 2.74, s_ncm2: 3.32, s_nch: 2.38, s_mlamp2: 2.53, s_mlamp3: 2.77, s_mhot2: 2.8, s_mhot3: 2.95, s_t2: 3.11, s_t4: 2.32, s_t7: 1.99, s_t8: 3.37, s_mcool2: 2.93, s_mcool3: 4.0, s_t6: 2.82, q_v1: 6.06, q_v10: 3.03, q_v11: 2.64, q_v12: 4.26, q_v2: 3.0, q_v3: 5.36, q_v4: 4.47, q_v5: 4.75, q_v6: 4.31, q_v7: 4.52, q_v8: 3.94, q_v9: 3.84, s_vback: 1.8, s_vdart: 3.24, s_vgone: 4.34, s_vlight: 4.15, s_vmic1: 3.45, s_vmic2: 2.95, s_vmob: 2.14, s_vsteady: 3.19, s_vstir: 2.56, b1: 3.03, b2: 3.92, b2x: 3.92, b3: 4.62, b3x: 5.2, b4: 1.75, call: 4.99, d1: 1.8, d2: 2.98, d3: 3.42, d4: 2.01, d5: 4.08, d6: 3.06, h3: 1.33, h4: 3.6, h5: 2.48, h6: 3.01, h7: 2.9, h8: 2.3, h9: 2.76, j1: 1.75, j2: 1.28, j3: 2.61, j4: 2.14, j5: 5.33, j6: 5.80, j7: 4.18, j8: 2.04, j9: 1.39, p1: 2.14, p2: 3.08, p3: 2.06, q_c1: 2.77, q_c2: 2.43, q_d0: 3.87, q_d1: 5.46, q_d2: 1.07, q_d3: 5.46, q_d4: 3.76, q_d5: 2.4, q_d7: 3.08, q_d7b: 3.58, q_d8: 4.47, q_d9: 3.32, q_f1: 3.63, q_f2: 4.86, q_f3: 2.95, q_f4: 1.12, q_f5: 4.34, q_g1: 4.91, q_g2: 1.41, q_g3w: 1.33, q_g4: 7.89, q_g5: 3.19, q_g6: 4.68, q_g7: 4.73, q_g8: 2.38, q_g9: 3.32, q_k1: 5.54, q_k2: 2.17, q_k3: 3.29, q_l1: 4.78, q_l2: 2.72, q_l3: 2.51, q_l4: 3.74, q_l5: 1.93, q_l6: 4.31, q_o1: 6.19, q_o2: 2.46, q_o3: 4.47, q_o4: 2.01, q_o5: 3.32, q_r1: 4.57, q_r2: 2.01, q_r3: 5.41, q_r4: 2.98, q_r5: 3.94, q_r6: 2.27, q_r7: 2.95, q_t1: 8.33, q_w1: 3.79, q_w2: 2.48, q_w3: 2.77, q_w4: 3.21, q_w5: 1.59, q_w6: 2.59, q_w7: 2.27, s_call: 4.6, s_callFar: 2.43, s_close: 1.23, s_cp1: 2.3, s_dlamp: 2.85, s_drums: 4.1, s_float1: 3.03, s_flood: 2.46, s_gamcha: 3.6, s_gfar: 2.87, s_glair: 3.68, s_gnear: 2.69, s_gone: 2.17, s_gotit: 2.32, s_grab: 2.74, s_gsee: 3.34, s_hurt: 2.4, s_look: 2.3, s_lost: 1.23, s_pblood: 2.69, s_pboat: 3.58, s_pmark: 4.1, s_rseen: 1.91, s_seen: 2.35, s_shout: 2.82, s_shout2: 2.27, s_snare: 3.11, s_stone: 2.69, s_stop: 3.03, s_tiger: 2.43, s_trap: 1.41, q_m3: 2.01, q_m7: 3.37, s_mgust: 2.93, s_mcalm: 3.24, s_mchild: 1.78, q_m1: 5.69, q_m4: 3.16, q_m6: 2.14, s_mlamp: 2.77, s_mhot: 2.51, s_mcool: 2.9, q_m2: 4.94, q_m5: 4.52, s_pt1: 4.68, q_pt1: 1.91, q_pt2: 2.01, q_pt3: 3.29, q_pt4: 4.13, q_pt5: 3.52, q_pt6: 3.29, q_pt7: 2.59, q_pt8: 3.24, q_pt9: 1.31, q_pt10: 3.37, q_pt11: 2.43, q_pt12: 3.76, q_pt13: 2.38, q_pt14: 1.12, q_pt15: 2.48, q_pt16: 3.11, q_pt17: 0.68, q_pt18: 2.98, q_pt19: 0.81, q_pt20: 4.68, q_pt21: 2.38, q_pt22: 1.15, q_pt23: 2.14, q_pt24: 2.19, q_pt25: 1.8, q_pt26: 5.04, q_pt27: 1.04, q_pt28: 1.8, q_pt29: 1.41, q_pt30: 1.02, q_pt31: 1.1, q_pt32: 3.42, q_pt33: 4.21, s_zstand: 1.78, s_zhand: 2.19, s_zrun: 1.86, s_zlook: 2.46, s_zrow: 1.85, s_zscream: 2.77, s_zbreath: 2.19 };
  // both of them from the side, a little above the speaker's eyes and with the sun behind the camera; null where a post, the chhoi, a trunk or a third person is in the way
  // it tries ten places, one a step (function*), so that the game does not stop to think
  const overCam = function* (f) { if (window._foot && document.body.classList.contains('onfoot')) return null; const h = headOf(f)(), m = majhiHead(), d = h.clone().sub(m), l = d.length(); if (l < 1.2 || l > 8) return null; const r = new V3(-d.z, 0, d.x).normalize(), fw = new V3(d.x, 0, d.z).normalize(), mid = h.clone().lerp(m, 0.42), crowd = crowdOf(f), solid = [...solidsOf(f), ...boatSolids()], sun = window.majhiDebug && window.majhiDebug.sun ? window.majhiDebug.sun.position.clone().sub(window.majhiDebug.sun.target.position).normalize() : r; let best = null, bs = 4; const tn = Math.tan(camera.fov * Math.PI / 360), D = Math.min(6.4, Math.max(3.2, l * 0.8 + 1.2, Math.abs(h.y - m.y) / (0.75 * tn)));
    for (const sd of [1, -1]) for (const [a, k] of [[0, 1], [0.45, 1], [-0.45, 1], [0.8, 1], [0, 0.75]]) { const c = r.clone().multiplyScalar(sd * Math.cos(a)).addScaledVector(fw, Math.sin(a)), p = mid.clone().addScaledVector(c, D * k); p.y = h.y * 0.6 + m.y * 0.4 + 0.5; const g = groundAt ? groundAt(p.x, p.z) + 0.6 : -9; if (p.y < g) continue;
      const n = inWay(h, p, f, crowd, solid) + inWay(m, p, null, crowdOf(f), solid) * 0.8 + (barkBetween(h, p) ? 3 : 0) + (barkBetween(m, p) ? 3 : 0) - (c.x * sun.x + c.z * sun.z) * 1.2 + Math.abs(a) * 0.4 + (aboveBoat(p) ? 2 : 0); if (n < bs) { bs = n; best = { p, d: c.clone().negate(), t: new V3(mid.x, p.y + D * k * Math.tan(Math.atan((Math.max(h.y, m.y) - p.y) / (D * k)) - Math.atan(0.52 * tn)), mid.z) } /* the upper head sits a quarter down the picture, the other one above the subtitles */; } yield; } return best; };
  const aboveBoat = p => { const v = boat.worldToLocal(p.clone()); return Math.abs(v.x) < 1.3 && Math.abs(v.z) < 4.6; };
  const boatSolids = () => { const L = [], me = boat.userData.majhi; (function w(o) { if (!o.visible || o === me || (o.userData && o.userData.real)) return; if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.material && !o.material.length && !o.material.transparent) L.push(o); o.children.forEach(w); })(boat); return L; };
  const fitDur = (line, dur) => line && VDUR[line[0]] ? Math.max(dur, VDUR[line[0]] + 0.7) : dur;
  const faceShot = (f, line, dur, act) => ({ who: f, dur: fitDur(line, dur), line, over: line ? f : null, cam: [faceCam(f, 1.35), faceCam(f, 1.0, 0.22)], at: [f.userData.real ? headOf(f) : () => headOf(f)().add(_q.set(0, -0.1, 0))], start: () => { f._ry = f.rotation.y; turnTo(f, 1.35, 0.3); f._look = 0; talkStart(f); glowK = glowWant = 0.3; setSpeaker(f); }, act: (u, dt, t) => { talk(f, u, t, true); if (f._look < 3 && t > [0.05, 0.4, 1.1][f._look]) { f._look++; if (blocked(f, 1.25, 0.26)) turnTo(f, 1.25, 0.26); } /* whoever talks may still be turning when the shot opens: look again */ act && act(u, dt, t); }, end: () => { rest(f); if (f._ry != null) { f.rotation.y = f._ry; f._ry = null; } glowWant = 1; setSpeaker(null); } });
  const majhiShot = (line, dur, toward) => ({ dur: fitDur(line, dur), line, cam: [majhiCam(1.0, 1.05, toward), majhiCam(0.8, 0.85, toward)], at: [majhiHead], start: () => { majPick(1.0, 1.05, toward); clearLegs(majhiCam(1.0, 1.05, toward)()); setSpeaker(line ? 'majhi' : null); }, end: () => { legsBack(); setSpeaker(null); } });
  // whoever stands on the jetty above him would show only as legs or a hem in the top of his close-up: they step out for that shot
  const legsOut = []; function legsBack() { for (const g of legsOut) g.position.y += 60; legsOut.length = 0; }
  function clearLegs(c) { legsBack(); const d = majhiHead().sub(c).normalize(), rt = new V3(-d.z, 0, d.x).normalize(), up = new V3().crossVectors(rt, d), p = new V3();
    for (const R of castLive) { const f = R.g.parent; if (!f || !f.visible) continue; f.getWorldPosition(p).sub(c); const z = p.dot(d); if (z > 0.4 && z < 7 && p.dot(up) / z > 0.1 && Math.abs(p.dot(rt)) / z < 1.05) { R.g.position.y -= 60; legsOut.push(R.g); } /* moved, not hidden: the missions set who is visible every frame */ } }
  // Dec 20 (Shawon: "the majhi is on a different side"): turn the speakers to where the majhi will SIT once moored
  // (the stern of the boat at its tied-up spot), for stand-ins and real models alike, before the shots are framed
  function faceBoat(fs, grp) { grp.updateMatrixWorld(true); const w = moor ? new V3(moor.x + Math.sin(moor.psi) * 2.5, 0, moor.z + Math.cos(moor.psi) * 2.5) : majhiAt(), b = grp.worldToLocal(w);
    for (const f of fs) f.rotation.y = Math.atan2(b.x - f.position.x, b.z - f.position.z); }
  function talkStart(f) { const R = f.userData.real; R && R.play(f._acts ? 'idle' : 'talk'); } // _acts: his hands follow a score (acting.js)
  const majhiAt = () => boat.localToWorld(_p.set(0, 1.3, 2.5)).clone();
  function talk(f, u, t, big) { const ud = f.userData; if (ud.real) { ud.real.play(f._acts ? 'idle' : 'talk'); return; } if (!ud.head) return; ud.head.rotation.x = Math.sin(t * 8) * 0.07; if (big) { ud.armR.rotation.z = 0.14 + Math.max(0, Math.sin(t * 2.2)) * 0.9; ud.armR.rotation.x = -0.3; } }
  function rest(f) { const ud = f.userData; if (ud.real) ud.real.play('idle', 0.6); if (!ud.head) return; ud.head.rotation.x = 0; ud.armR.rotation.x = 0; ud.armR.rotation.z = 0.14; }
  // Dec 31: the haris go into the boat from hand to hand (hari.js)
  let hariJob = null; const HARI = createHari({ THREE, boat, steps, sfx });
  function finishLoad() { if (hariJob) { hariJob.end(); hariJob = null; } if (pickupProps) pickupProps.stack.visible = false; loadedN = POTS; showPots(); }

  // a line said with the hands at rest
  const calmFace = (f, line, dur) => { const h = faceShot(f, line, dur); let was, bowed; return { ...h, start: () => { was = f.userData.life; f.userData.life = { ...was, locked: true }; h.start(); const R = f.userData.real; if (R) { R.play('idle', 0); if (R.life) { R.life.act = null; R.life.aw = 0; } } bowed = false; }, act: (u, dt, t) => { if (!bowed && t > 0.5) { bowed = true; const R = f.userData.real; R && life.nod(R); } }, /* one nod with the word */ end: () => { f.userData.life = was; h.end(); } }; };
  // Shawon (Dec 31): "avoid showing the side view of Sardar". So these views stand on the bank's side of him, where he looks, never beside or behind him
  // the first hari from the stack into the boat, one being set down beside the others, and the last one handed over
  function hariShots(P, s, len) { const on = () => { if (!hariJob && (hariJob = HARI.job(P, boatPots, makePot, k => { loadedN = Math.max(loadedN, k + 1); showPots(); }))) { const f = P.sardar, was = f.userData.life, J = hariJob, end = J.end; f.userData.life = { ...was, locked: true, focus: () => J.pot.position }; /* the sardar watches the work, his hands at rest */ J.end = () => { end(); f.userData.life = was; }; } return hariJob; }, have = n => { loadedN = n; showPots(); };
    const B = (x, y, z) => () => boat.localToWorld(new V3(x * -s, y, z));
    return [
      { dur: 3.5, cam: [[-s * 1.4, 2.3, 0.6], [-s * 1.2, 2.2, 0.3]], at: [[s * 0.1, 1.5, -3], [s * 0.2, 1.6, -3.2]], start: () => { on(); have(0); }, act: (u, dt, t) => { const h = on(); h && h.lift(t, 0); } },
      { dur: 2.8, cam: [[s * 2.6, 2.3, -1.2], [s * 2.5, 2.25, -1.4]], at: [[s * 0.6, 1.6, -3.8]], start: () => { on(); have(0); }, act: (u, dt, t) => { const h = on(); h && h.lift(3.5 + t, 0); } },
      { dur: 3.2, cam: [B(0.3, 0.5, -1.55), B(0.24, 0.42, -1.3)], at: [B(0, 0.5, 0.7), B(0, 0.28, 0.7)], start: () => { on(); have(4); }, act: (u, dt, t) => { const h = on(); h && h.down(t, 4); } },
      { dur: 2.8, cam: [[s * 3.5, 2.9, -1.0], [s * 3.3, 2.8, -1.2]], at: [[s * 0.8, 1.5, -3.6]], start: () => { on(); have(5); }, act: (u, dt, t) => { const h = on(); h && h.lift(3.3 + t, 5); }, end: () => finishLoad() }
    ]; }

  function startJettyScene() { if (!pickupProps) { setStage('carry'); return; }
    window.warmAll && window.warmAll(2); warmed = true; // the screen is black now: whatever the trip will show is drawn once here, and not at the end of the talk (Jan 1)
    setStage('cutscene'); lineQ = []; lineT = 0; preloadVoices(JETTY_LINES.map(l => l[0]));
    const P = pickupProps, s = moor ? moor.side : 1, len = P.len, sard = P.sardar;
    faceBoat([sard, P.crew1, P.crew2], P.g); steps.hold(true); // the water stands at a height from which one can hand something down
    const his = shot => ({ ...shot, over: null }); // no view of the two from the side while the sardar talks
    const shots = [
      { dur: 5.5, cam: [[s * 13, 3.6, -len - 14], [s * 8.5, 2.7, -len - 9]], at: [[0, 1.9, -3.6]], start: () => { sfx.scene && sfx.scene('calm'); } },
      his(faceShot(sard, JETTY_LINES[0], 3.6)),
      majhiShot(JETTY_LINES[1], 2.8, headOf(sard)),
      his(faceShot(sard, JETTY_LINES[2], 4.4)),
      majhiShot(JETTY_LINES[3], 3.0, headOf(sard)),
      faceShot(P.crew2, JETTY_LINES[4], 4.8),
      faceShot(P.crew1, JETTY_LINES[5], 3.4),
      his(faceShot(sard, JETTY_LINES[6], 5.2)),
      majhiShot(JETTY_LINES[7], 2.6, headOf(sard)),
      ...hariShots(P, s, len),
      his(calmFace(sard, JETTY_LINES[8], 2.6)), // Shawon (Dec 31): the sardar's last word
      { dur: 6.0, cam: [[s * 3.6, 3.0, -1.2], [s * 3.1, 3.7, 0.2]], at: [[s * 1.6, 0.9, -len - 3], [s * 1.6, 0.6, -len - 15]], start: () => { finishLoad(); const el = P.crew2.userData; el.armL.rotation.z = -2.6; el.armR.rotation.z = 2.6; if (moor) { moor.release = true; moor.fromPickup = true; } sfx.scene && sfx.scene('relief'); } }
    ];
    runScene(shots, P.j.g, () => { finishLoad(); steps.hold(false); rest(sard); if (moor && !moor.release) { moor.release = true; moor.fromPickup = true; } S.jump = 0; setStage('carry'); });
  }
  function startBazarScene(B) { const P = bazarProps; if (!P) return finishMission();
    S.stage = 'arrive'; save(); lineQ = []; lineT = 0; ui.subtitle(null); /* a call from the river must not hang over the bazar */ loadedN = S.pots; showPots(); sfx.scene && sfx.scene('bazar'); preloadVoices(['b1', 'b2', 'b2x', 'b3', 'b3x', 'b4']);
    const close = (line, dur, fn) => { const m = majhiShot(line, dur, headOf(by)), st = m.start; m.start = () => { fn(); st(); const R = by.userData.real; if (R && !legsOut.includes(R.g)) { R.g.position.y -= 60; legsOut.push(R.g); } /* his lungi would fill the side of the picture */ }; return m; }; // his answers close up, as in every other talk
    const s = moor ? moor.side : 1, len = P.len, by = P.buyer, from = by.position.clone(), to = new V3(s * 0.55, 0, -len + 2.4 - 2.5), whole = S.pots === POTS, few = S.pots <= POTS / 2, cheer = (t, k) => P.crowd.forEach((f, i) => { const ud = f.userData, R = ud.real; if (R) { R.play('idle', 0.4); if (k > 0.3 && R.life && R.life.name !== 'help') life.start(R, 'help', { t: 2.2 + (i % 3) * 0.6 }); } ud.armR.rotation.z = 2.4 * k + Math.sin(t * 6 + i) * 0.4 * k + 0.14 * (1 - k); ud.armL.rotation.z = -2.4 * k - Math.sin(t * 6 + i * 1.7) * 0.4 * k - 0.14 * (1 - k); });
    // Dec 31: the majhi gets up, takes the haris off the boards and hands them up to the bepari (hari.js); none of them flies
    const n = S.pots, E = new V3(0, 0, -len - 0.5); let give = null, sd = s; // E: where he stands at the edge of the ghat, known once the boat lies still
    const G = () => { if (give) return give; boat.updateMatrixWorld(true); P.g.updateWorldMatrix(true, false); sd = Math.sign(boat.worldToLocal(P.j.g.localToWorld(new V3(0, 0, -len + 1))).x) || 1; E.copy(P.g.worldToLocal(boat.localToWorld(new V3(sd * ((steps.gate(sd) || { x: 1.2 }).x + 0.1), 0, 1.2)))).setY(0);
      return give = HARI.pass({ giver: 'majhi', taker: by, slots: boatPots, sd, zh: 1.2, edge: E, spots: Array.from({ length: n }, (_, i) => new V3(E.x * 0.4 - s * (i % 3) * 0.4, 0, E.z + 1.55 + (Math.ceil(n / 3) - 1 - Math.floor(i / 3)) * 0.42)), face: 0, makePot }); }, left = k => { loadedN = k; showPots(); }, given = () => { if (give) { give.there(n); give.end(); give = null; } left(0); steps.hold(false); };
    const work = (dur, cam, at, m, k, boatN, ghatN) => ({ dur, cam, at, start: () => { rest(by); G(); left(boatN); give && give.there(ghatN); }, act: (u, dt, t) => { if (!G()) return; /* asked again: his model may come a moment later */ give.there(ghatN); give[m](t, k); give.tick(dt); } }), BL = (x, y, z) => () => boat.localToWorld(new V3(x * -s, y, z)), GL = (x, y, z) => () => P.g.localToWorld(new V3(x, y, E.z + z));
    // Jan 1: the quiet views stand among the shoppers, and a man's hat or a shoulder filled the picture. Whoever is at the lens when a view opens is out of it until the next one
    const folk = []; P.g.traverse(o => { if (o.userData.armR) folk.push(o); }); let gone = []; const back = () => { gone.forEach(f => { f.visible = true; }); gone = []; };
    const quiet = (sh, near = 1.9) => { const c = new V3(), t = new V3(), w = new V3(), hide = (u, r) => { c.set(...sh.cam[0]).lerp(w.set(...sh.cam[1]), u); t.set(...sh.at[0]).lerp(w.set(...sh.at[1]), u); P.j.g.localToWorld(c); P.j.g.localToWorld(t).sub(c).setY(0).normalize();
        for (const f of folk) { if (!f.visible || f === by) continue; f.getWorldPosition(w).sub(c); if (w.y < -2.6) continue; w.y = 0; const d = w.length(); if (d < r && (d < 0.5 || w.dot(t) > d * 0.2)) { f.visible = false; gone.push(f); } } };
      return { ...sh, start: () => { back(); for (let i = 0; i <= 4; i++) hide(i / 4, near); sh.start && sh.start(); }, act: u => hide(u, 1.2), end: back, fin: back }; };
    const shots = [
      { dur: 6.0, cam: [[s * 15, 4.6, -len - 13], [s * 10.5, 3.4, -len - 8.5]], at: [[0, 2.4, 5.0], [0, 2.2, 4.4]], start: () => { sfx.scene && sfx.scene('wonder'); sfx.bell && sfx.bell(0.8); } },
      // Dec 20 (Shawon): a long arrival that explores Modhu Bazar before the honey is handed over
      quiet({ dur: 7.5, cam: [[-9.5, 2.9, -1.6], [9.5, 2.9, -1.2]], at: [[-6, 1.4, 5.5], [6, 1.4, 5.5]] }), // walk-by along the ghat front: bulbs, shoppers, kids
      quiet({ dur: 5.5, cam: [[-8.2, 2.55, 6.65], [-8.45, 2.48, 6.45]], at: [[-10.75, 1.95, 4.75], [-10.8, 1.93, 4.7]] }, 1.4), // the tea stall from its open side: the seller at his kettle, the men's faces on the bench, the river behind them
      quiet({ dur: 6.0, cam: [[-4.0, 4.2, 1.4], [4.0, 4.2, 1.6]], at: [[-2.6, 1.9, 6.2], [2.6, 1.9, 6.4]] }), // along the honey and fish stalls, kupi lamps on the tables
      quiet({ dur: 4.5, cam: [[-5.9, 2.75, 9.6], [-6.3, 2.7, 9.8]], at: [[-7.5, 2.3, 7.7], [-7.5, 2.3, 7.7]] }), // old men gossiping
      quiet({ dur: 4.5, cam: [[4.5, 3.2, 0.5], [2.0, 2.6, -1.5]], at: [[0, 1.6, 3.0], [0, 1.4, -len + 1.5]] }), // back down to the ghat where the boat lies
      { dur: 4.2, line: BAZAR_LINES.b1, cam: [[s * 4.3, 2.45, -len + 3.8], [s * 4.0, 2.4, -len + 3.3]], at: [headOf(by)], act: (u, dt, t) => { const k = Math.min(1, u * 1.6); by.position.lerpVectors(from, to, k); if (k < 1) by.rotation.y = by.userData.real ? Math.atan2(to.x - from.x, to.z - from.z) : Math.atan2(-(to.x - from.x), -(to.z - from.z)); else { if (!by._fb) { by._fb = 1; faceBoat([by], by.parent); } talk(by, u, t, true); } if (k < 1 && by.userData.real) by.userData.real.play('walking', 0.2); } },
      close(whole ? BAZAR_LINES.b2 : BAZAR_LINES.b2x, 4.6, () => rest(by)),
      ...(n ? [
        work(3.4, [BL(0.3, 0.55, -1.6), BL(0.24, 0.5, -1.4)], [BL(0, 0.55, 0.7), BL(0, 0.75, 0.7)], 'take', n - 1, n - 1, 0),
        work(3.2, [GL(-s * 0.95, 1.75, -2.5), GL(-s * 0.8, 1.7, -2.3)], [() => boat.localToWorld(new V3(sd * 0.75, 1.05, 1.2))], 'give', n - 1, n - 1, 0),
        { ...work(3.1, [GL(-s * 1.5, 1.5, 3.7), GL(-s * 1.35, 1.4, 3.5)], [GL(s * 0.25, 0.75, 1.1), GL(s * 0.25, 0.5, 1.3)], 'put', n - 1, 0, n - 1), end: () => { given(); by.position.copy(to); } }] : []),
      { dur: few ? 6.0 : 4.4, line: few ? BAZAR_LINES.b3x : BAZAR_LINES.b3, cam: [faceCam(by, 1.5), faceCam(by, 1.2, 0.22)], at: [headOf(by)], start: () => { faceBoat([by], by.parent); by._ry = null; turnTo(by, 1.5, 0.3); glowK = glowWant = 0.3; setSpeaker(by); }, end: () => { glowWant = 1; setSpeaker(null); }, act: (u, dt, t) => { talk(by, u, t, !few); if (few) by.userData.head.rotation.y = Math.sin(t * 3.2) * 0.35 * Math.max(0, 1 - u * 2.2); /* a slow shake of the head at the few pots */ if (whole) cheer(t, Math.min(1, u * 3)); const n = Math.floor(u * 6); if (n !== scn.coinN) { scn.coinN = n; sfx.coin && sfx.coin(0.8); } } },
      close(BAZAR_LINES.b4, 3.0, () => { rest(by); by.userData.head.rotation.y = 0; if (whole) { cheer(0, 0); sfx.bell && sfx.bell(1); } }),
      { dur: 6.5, cam: [[s * 7, 4.0, -len - 5], [s * 12, 8.5, -len - 16]], at: [[0, 2.2, 4.5], [0, 2.0, 5.0]], start: () => sfx.scene && sfx.scene('relief') }
    ];
    steps.hold(true); runScene(shots, P.j.g, () => { given(); finishMission(); });
  }
  // ---------- caught by the pirates: their boat comes alongside, threats, a blow, the pots are taken ----------
  // Dec 31 (Shawon: their hands and bodies "look weird and unnatural"): what each of them does with a line, on its words. Between the moves they stand still and look at the majhi
  const act = createActing(THREE), STAND = [{ t: 0, R: 0, L: 0, lean: 0, twist: 0, roll: 0, chin: 0, turn: 0 }], WATCH = [{ t: 0, R: 0, L: 'hip', lean: 0, twist: 0.06, roll: 0.02, chin: 0.04, turn: 0, w: 5 }], ACTED = {
    d1: [{ t: 0, R: 0, L: 0, lean: 0, chin: 0, twist: 0 }, { t: 0.02, R: 'halt', lean: 0.1, twist: 0.12, w: 13 }, { t: 0.95, R: 'point', lean: 0.15, twist: 0.08, chin: 0.05, w: 11 }], // থাম! | নড়বি না!
    d2: [{ t: 0, R: 0, L: 0, lean: 0.03, twist: 0, chin: -0.02 }, { t: 0.1, turn: 0.42, chin: -0.12, twist: 0.12, w: 8 }, { t: 0.95, turn: 0.1, chin: 0, w: 8 }, { t: 1.35, turn: 0, chin: -0.07, w: 9 }, { t: 1.95, R: 'want', lean: 0.12, twist: 0.1, chin: 0.03, w: 10 }, { t: 2.55, R: 'come', w: 15 }, { t: 2.8, R: 'want', w: 12 }], // he looks at the pots, back at the majhi, and holds out his hand
    d4: [{ t: 0, R: 0, L: 0, lean: 0.02 }, { t: 0.02, R: 'point', lean: 0.12, twist: 0.1, chin: 0.05, w: 13 }, { t: 0.95, R: 'jab', lean: 0.17, w: 14 }, { t: 1.2, R: 'point', lean: 0.13, w: 12 }, { t: 1.62, R: 'windup', twist: -0.42, lean: 0.02, chin: 0, w: 13 }, { t: 2.0, R: 'strike', twist: 0.5, lean: 0.24, w: 25 }], // a finger at him, then the blow
    d5: [{ t: 0, R: 0, L: 0, lean: 0, chin: -0.06, w: 8 }, { t: 0.1, R: 'chest', twist: -0.05, w: 10 }, { t: 1.3, R: 'point', lean: 0.12, chin: 0.05, twist: 0.08, w: 10 }, { t: 2.55, R: 0, lean: 0.03, w: 8 }, { t: 3.0, L: 'there', turn: 0.4, twist: 0.2, chin: 0, w: 11 }, { t: 4.1, L: 0, turn: 0, twist: 0, w: 6 }], // his own name, a warning, and the order to his men
    d6: [{ t: 0, R: 0, L: 'hip', lean: -0.02, chin: -0.05, w: 6 }, { t: 0.55, R: 'flickA', w: 11 }, { t: 0.92, R: 'flickB', chin: -0.08, w: 19 }, { t: 1.5, R: 0, chin: 0.03, roll: 0.04, w: 7 }]
  };
  function startDakaitScene(p, B) {
    preloadVoices(DAKAIT_LINES.map(l => l[0])); lineQ = []; lineT = 0; ui.subtitle(null);
    const [monir, thief, pc] = p.men, side = -1, mj = boat.userData.majhi; let gap = 2.75;
    const glue = () => { // keep their boat tied alongside, bow to bow, and hold ours still
      boat.updateMatrixWorld(true); const fw = new V3(0, 0, -1).transformDirection(boat.matrixWorld), w = boat.localToWorld(new V3(side * gap, 0, 2.2)); // their open foredeck beside our stern half, where the haris go across
      p.g.position.x = w.x; p.g.position.z = w.z; p.g.rotation.y = Math.atan2(-fw.x, -fw.z); B.vx *= 0.85; B.vz *= 0.85; B.r = (B.r || 0) * 0.85; p.g.updateMatrixWorld(true); };
    const faceMajhi = f => { const h = p.g.worldToLocal(majhiHead()); f.rotation.y = Math.atan2(h.x - f.position.x, h.z - f.position.z); };
    // nobody rubs his neck, waves or offers an open hand while he waits: all three are acted
    const own = p.men.map(f => f.userData.life), home = p.men.map(f => [f.position.clone(), f.rotation.y]), hold = () => p.men.forEach((f, i) => { f._acts = true; f.userData.life = { ...own[i], locked: true, mute: true, body: false }; }), say1 = (f, L, dur) => { const h = faceShot(f, L, dur); h.cam = [faceCam(f, 1.5), faceCam(f, 1.25, 0.22)]; h.over = null; /* no view from the side: the move that belongs to the word would be lost in the dark */ /* a step further off than in other talks: the hands belong to the picture */ return { ...h, start: () => { h.start(); act.play(f, ACTED[L[0]], true); }, act: (u, dt, t) => { h.act(u, dt, t); keep(u, dt); }, end: () => { h.end(); act.play(f, f === monir ? WATCH : STAND); } }; };
    hold(); act.play(monir, WATCH, true); act.play(thief, STAND, true); act.play(pc, STAND, true);
    p.g.userData.foe = true; glue(); p.light.intensity = 7; sfx.scene && sfx.scene('caught'); sfx.bump && sfx.bump(0.9);
    // Dec 31: one of them stands in our boat and hands the haris over to the other, who sets them down on their deck (hari.js)
    let hit = -1, rob = null; const n = S.pots, spots = Array.from({ length: n }, (_, i) => new V3(-0.36 + (i % 3) * 0.36, 0.36, -0.95 + (Math.ceil(n / 3) - 1 - Math.floor(i / 3)) * 0.4)), ROB = () => rob || (act.drop(thief), act.drop(pc), rob = HARI.pass({ giver: thief, taker: pc, slots: boatPots, sd: side, zh: 1.0, gx: 0.1, hx: 0.8, hy: 0.95, bend: 0.55, edge: new V3(0.5, 0.35, -1.2), spots, face: Math.PI * 0, makePot }));
    const left = k => { loadedN = k; boatPots.forEach((q, i) => { q.visible = i < k; }); }, robbed = () => { if (rob && !rob.done) { rob.done = true; rob.there(n); rob.end(); pc.position.copy(home[2][0]); /* back to the engine */ act.play(thief, STAND, true); act.play(pc, STAND, true); } left(0); };
    const grab = (dur, cam, at, m, k, boatN, deckN) => ({ dur, cam, at, start: () => { gap = 1.95; glue(); rest(monir); rest(pc); act.play(monir, WATCH, true); ROB(); left(boatN); rob && rob.there(deckN); }, act: (u, dt, t) => { keep(u, dt); if (!ROB()) return; rob.there(deckN); rob[m](t, k); } }), BL = (x, y, z) => () => boat.localToWorld(new V3(x, y, z)), PL = (x, y, z) => () => p.g.localToWorld(new V3(x, y, z));
    const keep = (u, dt) => { glue(); if (hit >= 0) { hit += dt; const on = 1 - Math.exp(-hit * 18); if (mj) mj.rotation.z = side * 0.42 * on * Math.exp(-hit * 1.9); boat.userData.flinch = side * on * (hit < 1.4 ? 1 : Math.exp(-(hit - 1.4) * 1.3)); } /* the blow throws him to the far side at once; he comes up slowly and keeps his head down a while */ };
    const shots = [
      { dur: 3.2, cam: [() => boat.localToWorld(new V3(4.5, 2.6, 6)), () => boat.localToWorld(new V3(3.2, 2.2, 4.5))], at: [() => p.g.localToWorld(new V3(0, 1.2, -1))], start: () => { faceMajhi(monir); faceMajhi(pc); }, act: keep },
      say1(monir, DAKAIT_LINES[0], 2.6),
      say1(monir, DAKAIT_LINES[1], 3.6),
      { ...majhiShot(DAKAIT_LINES[2], 4.0, () => monir.getWorldPosition(new V3())), act: keep },
      // he has come forward to their open deck, beside the majhi; the picture changes on the blow itself
      (h => ({ ...h, dur: 2.24, start: () => { gap = 1.95; glue(); pc.position.set(0.42, 0.35, -0.95); faceMajhi(pc); thief.position.z = 1.3; /* out of the picture's edge */ h.start(); }, end: () => { thief.position.copy(home[1][0]); h.end(); }, act: (u, dt, t) => { h.act(u, dt, t); if (t > 2.1 && !scn.hitDone) { scn.hitDone = 1; hit = 0; ui.flash(); sfx.bump && sfx.bump(1.4); sfx.duck && sfx.duck(0.3, 1.5); } } }))(say1(pc, DAKAIT_LINES[3], 2.6)),
      { ...majhiShot(null, 1.6, () => pc.getWorldPosition(new V3())), act: keep },
      (h => ({ ...h, start: () => { gap = 2.75; glue(); faceMajhi(monir); h.start(); } }))(say1(monir, DAKAIT_LINES[4], 4.6)),
      ...(n ? [
        grab(3.3, [BL(0.3, 0.55, -1.6), BL(0.24, 0.5, -1.4)], [BL(0, 0.55, 0.7), BL(0, 0.75, 0.7)], 'take', n - 1, n - 1, 0),
        grab(3.2, [BL(1.2, 2.35, -0.55), BL(1.05, 2.25, -0.4)], [BL(-0.75, 0.95, 1.05)], 'give', n - 1, n - 1, 0),
        { ...grab(3.0, [PL(-2.9, 1.9, -1.9), PL(-2.6, 1.8, -1.7)], [PL(0.05, 0.85, -0.85)], 'put', n - 1, 0, n - 1), end: () => robbed() }] : []),
      say1(monir, DAKAIT_LINES[5], 3.4),
      { dur: 5.5, cam: [() => boat.localToWorld(new V3(0.6, 2.2, 3.2)), () => boat.localToWorld(new V3(0.4, 2.6, 3.6))], at: [() => p.g.localToWorld(new V3(0, 1.2, -3.2)), () => p.g.localToWorld(new V3(0, 1, 0))], // the eye follows the bow: looking at the middle of a boat this near, it began by staring down on the majhi's own head
        start: () => { rest(monir); rest(pc); act.play(monir, WATCH); p.mode = 'leave'; p.t = 0; sfx.scene && sfx.scene('tense'); }, act: (u, dt) => { const fw = new V3(0, 0, -1).applyQuaternion(p.g.quaternion); p.g.position.addScaledVector(fw, 3 * u * dt); if (mj) mj.rotation.z *= 0.9; } }
    ];
    shots.forEach(h => { h.now = true; });
    runScene(shots, boat, () => { robbed(); act.clear(); p.men.forEach((f, i) => { f._acts = false; f.userData.life = own[i]; f.position.copy(home[i][0]); f.rotation.y = home[i][1]; f._ry = null; }); /* the same boat comes again after "Try again" */ if (rob) rob.set.forEach(q => q && q.removeFromParent()); if (mj) mj.rotation.z = 0; boat.userData.flinch = 0; const k = S.pots; S.pots = 0; S.cracked += 0; S.robbed = k; save(); showPots(); p.g.position.y = -60; p.light.intensity = 0; robbedEnd(); });
  }
  function robbedEnd() { sfx.scene && sfx.scene('calm'); dawn = 0; S.stage = 'done'; save(); loadedN = 0; showPots(); ui.subtitle(null); ui.objective(null); ui.result({ pots: 0, total: POTS, pay: 0, time: S.t, robbed: true }); }
  function allBroken() { sfx.scene && sfx.scene('calm'); dawn = 0; S.stage = 'done'; save(); loadedN = 0; showPots(); ui.subtitle(null); ui.objective(null); ui.result({ pots: 0, total: POTS, pay: 0, time: S.t }); }
  function finishMission() { dawn = 1; S.stage = 'done'; save(); loadedN = 0; showPots(); ui.subtitle(null); ui.objective(null); ui.result({ pots: S.pots, total: POTS, pay: S.pots * PRICE, time: S.t }); }
  const target = () => S.stage === 'quest' ? (typeof Q !== 'undefined' && Q.target()) || null : S.stage === 'pickup' ? PICKUP : S.stage === 'carry' ? BAZAR : null;
  const objective = () => S.stage === 'pickup' ? 'Row to the mouals waiting on the bank' : S.stage === 'loading' || S.stage === 'cutscene' ? 'Loading the honey…' : S.stage === 'carry' ? 'Carry the honey to Modhu Bazar' : '';
  function setStage(st) { S.stage = st; save(); showPots(); const t = target(); if (t && t !== fieldFor) buildField(t); }
  function explore() { S = { stage: 'idle', pots: POTS, cracked: 0, t: 0 }; journey = null; save(); showPots(); ui.subtitle(null); ui.objective(null); } // free roaming: no beats, no objective
  function start() { S = { stage: 'idle', pots: POTS, cracked: 0, t: 0 }; journey = null; dawn = 0; /* Dec 31: played again after its end, the trip began under the pink dawn of the last one, in pouring rain */ if (setWeather) setWeather('night'); setStage('pickup'); calls = 0; callNear = false; callOut(0.55); }
  // the moual's call: once at the start, twice more with longer and longer pauses, and a last time when the boat comes near (it used to come every 14 s all the way)
  function callOut(vol) { calls++; callT = 45 * calls; say(...LINES.call[0], 3); voice('call', vol); }
  // Dec 21: Missions 2-4 (quests.js) share the jetties, scenes, faces and mooring of Mission 1
  let qAlarm = null;
  const RES = { quiet: () => { S.stage = 'done'; S.q = null; save(); Q.showCargo(); ui.subtitle(null); ui.objective(null); } /* the party ends without a result card */, pass: (pay, what, note) => endQuest(false, pay, what, note), fail: (what, note) => endQuest(true, 0, what, note), lampOff: () => freeLamp, setLamp: off => { if (freeLamp !== off) lamp(off); }, engine: () => !!(window.majhiEngineOn && window.majhiEngineOn()), setAlarm: a => { qAlarm = a; } };
  // the result card (Dec 30): a pass shows only the note, so give one only when something went wrong or a true fact must be told ('' otherwise); a fail shows what and note
  function endQuest(failed, pay, what, note) { const q = S.q, kickT = q ? QUESTS[q.id].title : ''; qAlarm = null; S.stage = 'done'; S.q = null; save(); Q.showCargo(); ui.subtitle(null); ui.objective(null); ui.result({ pots: 0, total: 0, pay, time: S.t, quest: { id: q ? q.id : '', kick: kickT, what, note, failed } }); }
  const Q = window._Q = makeQuests({ voice, lantern, glowsOf: g => glows.filter(G => { let p = G.s.parent; while (p && p !== g) p = p.parent; return !!p; }), vdur: id => VDUR[id] || 0, lit: (k, want) => { if (k != null) glowK = k; if (want != null) glowWant = want; }, /* the soft light on a face in a view without words */ groundAt, glowTex, THREE, scene, boat, OX, OZ, MAP, bankD, bankN, ui, sfx, figure, woman, castWant, jettyAt, startMoor, getMoor: () => moor, runScene, faceShot, faceCam, majhiShot, headOf, faceBoat, glow, litLantern, cord, lampPole, flame, makeMashal, makePot, get S() { return S; }, save, setWeather, isScene: () => !!scn, getB: () => lastB,
    bazarJ: () => bazarProps ? bazarProps.j : jettyAt(...BAZAR, 6),
    // Mission 12: the doctor in white with his bag comes down to the ghat; the girl is laid on a mat, and the last shot is at dawn
    doctorScene: ([dl, ml, tl], fin) => { const P = bazarProps; if (!P) return fin(); let D = P.doc; const bp = P.buyer.position;
      if (!D) { D = P.doc = new THREE.Group(); const doc = figure('#ece8dc', '#f6f4ee', null), mo = woman('#3a5f8a', '#d9cdb4', true, 0.97), kd = figure('#b0463a', '#e0b25a', null, 0.6), l = c => new THREE.MeshLambertMaterial({ color: c });
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.14), l('#2a1a12')); bag.position.set(-0.3, 0.72, 0.03); bag.userData.keep = true; doc.add(bag); castWant.push([doc, 'doctor'], [mo, 'mom'], [kd, 'kid']); for (const sx of [-0.05, 0.05]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0028, 5, 20), l('#111111')); r.position.set(sx, 1.58, 0.125); doc.add(r); }
        const mat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 1.2), l('#b59a62')); mat.position.set(0.05, 0.02, -0.9); kd.rotation.x = -Math.PI / 2; kd.position.set(0.05, 0.12, -0.45); const kan = makeKantha(THREE, 0.27, 0.23, 0.42); kan.position.set(0.05, 0.035, -0.8);
        doc.position.set(-0.6, 0, -0.75); mo.position.set(0.62, 0, -0.95); D.add(doc, mo, kd, mat, kan); Object.assign(D.userData, { doc, mo }); P.buyer.parent.add(D); D.position.set(bp.x, bp.y, bp.z - 0.4); }
      D.visible = true; P.buyer.visible = false; const { doc, mo } = D.userData, s = moor ? moor.side : 1; faceBoat([doc, mo], D);
      runScene([{ dur: 4, cam: [[s * 12, 3.8, -P.len - 12], [s * 8, 2.8, -P.len - 8]], at: [[0, 2, 1]] }, faceShot(doc, dl, 4.4), faceShot(mo, ml, 3.6), majhiShot(tl, 3.4, headOf(mo)),
        { dur: 5, cam: [[s * 6, 2.6, -P.len - 6], [s * 9, 4.2, -P.len - 10]], at: [[0, 1.8, 1]], start: () => { setWeather && setWeather('dawn'); sfx.scene && sfx.scene('relief'); } }], P.j.g,
        () => { D.visible = false; P.buyer.visible = true; if (moor && !moor.release) moor.release = true; fin(); }); },
    bazarScene: (line, fin) => { const P = bazarProps; if (!P) return fin(); faceBoat([P.buyer], P.g); const s = moor ? moor.side : 1; runScene([{ dur: 4, cam: [[s * 12, 3.8, -P.len - 12], [s * 8, 2.8, -P.len - 8]], at: [[0, 2, 1]] }, faceShot(P.buyer, line, 4.4)], P.j.g, () => { if (moor && !moor.release) moor.release = true; fin(); }); } });
  if (S.stage !== 'idle') setStage(S.stage);

  let warmed = false; const keep = { foe: S.stage === 'quest' || S.stage === 'done' ? null : makeFoe(THREE, scene, Q.fireLight) }; // the pirates' boat of Mission 1, behind the loading screen (journey.js)
  let journey = null, freeJ = null, freeLamp = !!S.lampOff, /* Dec 22: the lantern stays as you left it across a map reload */ dawn = S.stage === 'done' ? 1 : 0, rainK = 1;
  // after the opening video the boat has already left the jetty: put it ~70 m down the route, mid-channel, heading on
  function placeDownstream(B, metres) {
    let x = B.x + OX, z = B.z + OZ, d0 = fieldAt(x, z); if (d0 == null) return; let d = d0;
    for (let k = 0; k < 400 && d > d0 - metres; k++) { let bx = x, bz = z, bd = d; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const nd = wet(x + a * 2, z + b * 2) ? fieldAt(x + a * 2, z + b * 2) : null; if (nd != null && nd < bd) { bx = x + a * 2; bz = z + b * 2; bd = nd; } } if (bd >= d) break; x = bx; z = bz; d = bd; }
    let wx = x - OX, wz = z - OZ, bd = bankD(wx, wz); for (let k = 0; k < 40 && bd > -16; k++) { const [nx, nz] = bankN(wx, wz), x2 = wx - nx * 0.8, z2 = wz - nz * 0.8, b2 = bankD(x2, z2); if (b2 >= bd - 0.05) break; wx = x2; wz = z2; bd = b2; }
    let ax = wx + OX, az = wz + OZ, ad = fieldAt(ax, az) ?? d; for (let k = 0; k < 6; k++) { let bx = ax, bz = az; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const nd = fieldAt(ax + a * 2, az + b * 2); if (nd != null && nd < ad) { bx = ax + a * 2; bz = az + b * 2; ad = nd; } } ax = bx; az = bz; }
    const hx = ax - OX - wx, hz = az - OZ - wz; B.x = wx; B.z = wz; B.vx = B.vz = 0; B.r = 0; if (hx || hz) B.psi = Math.atan2(-hx, -hz); const l = Math.hypot(hx, hz) || 1; B.vx = -Math.sin(B.psi) * 1.5; B.vz = -Math.cos(B.psi) * 1.5;
  }
  function loseHoney(n, line, crack) { const k = Math.min(n, S.pots); if (k <= 0) return; if (k === 1) breakPots(1); /* three at once are pots handed over, not broken */ S.pots -= k; S.cracked += k; save(); showPots(); ui.subtitle(line[0], line[1], 'Majhi'); lineQ = []; lineT = 3.5; if (line[2]) voice(line[2]); }
  function update(dt, B, spd, env = { tide: 0, t: performance.now() / 1000 }) { if (S.stage !== 'carry') bilgeUI(-1); if (S.lampDay !== !!window._day) { S.lampDay = !!window._day; freeLamp = S.lampOff = S.lampDay; save(); } // day or night begins: his own lantern goes out or on; after that L decides

    steps.tick(dt); castTick(dt); potTick(); lastB = B; if (S.stage === 'carry' && potSwapped) PB.build(); if (S.stage === 'carry' || S.stage === 'arrive') PB.tick(dt, env.tide); else if (PB.left || PB.busy) PB.clear();
    lights(dt, env, camera);
    if (S.stage === 'idle' || S.stage === 'done') { ui.subtitle(null); ui.objective(null);
      // free roaming / after the mission: the fireflies are still there along the route
      if (fieldFor !== BAZAR) buildField(BAZAR);
      if (!freeJ && fieldFor === BAZAR) freeJ = createJourney({ THREE, scene, OX, OZ, MAP, bankD, bankN, fieldAt, S: { beats: { pir: 2 } /* no pirate boat */ }, save: () => {}, say: () => {}, ui, sfx, loseHoney: () => {}, PICKUP, groundAt, voice: () => {}, caught: () => {} });
      if (freeJ) freeJ.free(dt, B, fieldAt(B.x + OX, B.z + OZ), env);
      if (bazarProps && bazarProps.lifeStep) bazarProps.lifeStep(dt, env.t, env.tide); // Dec 31: in free roaming the bazar stood without stalls and nobody walked
      Q.world(B, env); // the camps, the village and Dublar Char stand there for whoever is only looking round
      return; }
    S.t += dt; crackCool -= dt;
    const mx = B.x + OX, mz = B.z + OZ, tg = target();
    // subtitles
    if (lineT > -3) { const w = lineT; lineT -= dt; if (w > 0 && lineT <= 0) ui.subtitle(null); }
    if (lineT <= 0 && lineQ.length && !(talks() && lineT > -3) /* Jan 2: the next words wait until the voice before them has ended (3 s at most): a voice that came late was cut off by the next */) { const [bn, en, d, who, id] = lineQ.shift(); ui.subtitle(bn, en, who); lineT = id ? Math.max(d, (VDUR[id] || 0) + 0.4) : d; if (id) voice(id); }
    if (pickupProps && S.stage === 'pickup') { const a = performance.now() / 1000; pickupProps.sardar.userData.armR.rotation.z = 1.9 + Math.sin(a * 5) * 0.5; const far = Math.hypot(mx - PICKUP[0], mz - PICKUP[1]), near = !callNear && calls > 0 && far < 75; callT -= dt; if (far > 40 && callT < 0 && (calls < 3 || near)) { if (near) callNear = true; callOut(Math.max(0.18, 0.7 - far / 400)); } } // farther away = fainter
    if (steps.busy && !moor && !scn) { const k = Math.max(0, 1 - dt * 5); B.vx *= k; B.vz *= k; B.r *= k; }
    if (moor) stepMoor(dt, B);
    if (footHid) { footHid.visible = true; footHid = null; } if (scn) stepScene(dt);
    if (bazarProps && bazarProps.lifeStep) bazarProps.lifeStep(dt, env.t, env.tide);
    Q.world(B, env);
    if (S.stage === 'quest') { Q.update(dt, B, spd, env, RES); Q.passage(dt, B, spd); rainK = S.q && S.q.id === 'block' ? 0.25 : S.q && (S.q.id === 'fever' || (S.q.id === 'raft' && S.q.step === 4)) ? 1 : Q.rain; dawn = 0; return; }
    if (S.stage === 'pickup') {
      const d = Math.hypot(mx - PICKUP[0], mz - PICKUP[1]);
      ui.objective(objective(), moor ? '' : Math.round(fieldAt(mx, mz) ?? d) + ' m by water', null);
      if (!moor && pickupProps && !ashore() && (d < MOOR_R || S.cut)) { S.cut = 0; save(); startMoor(pickupProps, () => startJettyScene()); }
    } else if (S.stage === 'cutscene' || S.stage === 'arrive') {
      if (!scn && !moor) setStage('carry'); // a reload mid-scene: back to the river
    } else if (S.stage === 'carry') {
      if (S.pots <= 0 && !scn && !moor) { S.none = (S.none || 0) + dt; if (S.none > 3.2) { S.none = 0; bilgeUI(-1); allBroken(); return; } } // Jan 1: the last hari is gone: it ends here (he rowed on to the bazar, and the trader paid him for nothing)
      const d = fieldAt(mx, mz), crow = Math.hypot(mx - BAZAR[0], mz - BAZAR[1]);
      if (S.jump && fieldFor === BAZAR) { S.jump = 0; save(); placeDownstream(B, 70); }
      if (!journey && fieldFor === BAZAR) journey = createJourney({ THREE, scene, OX, OZ, MAP, bankD, bankN, fieldAt, S, save, say, ui, sfx, loseHoney, PICKUP, groundAt, voice: id => voice(id), preload: preloadVoices, caught: p => startDakaitScene(p, lastB), keep, lamp: Q.fireLight }), !warmed && window.warmAll && window.warmAll(2); /* once: until Dec 24 this ran every frame and the whole map was drawn all through the trip */
      if (journey) journey.update(dt, B, spd, d, env);
      // Dec 22 (Shawon: missions should be more hands-on): the rain fills the boat; hold E (touch: Bail) to scoop it out. You can't row while you bail; a full boat is slow and floats a pot away.
      if (rainK > 0.15 && !moor && !scn) S.bilge = Math.min(1, (S.bilge || 0) + dt * rainK * 0.005);
      if ((S.bilge || 0) >= 1 && S.pots > 0) { breakPots(1, 'float'); S.pots--; S.cracked++; S.bilge = 0.55; save(); showPots(); ui.subtitle('পানিতে একটা হাঁড়ি ভাইসা গেল!', 'The water took a pot!'); lineT = 2.5; voice('s_spill'); ui.flash(); }
      bilgeUI(scn || moor ? -1 : S.bilge || 0);
      const dist = (d == null ? Math.round(crow) + ' m' : (d > 950 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m')) + ' by water';
      if (!scn) ui.objective(objective(), moor && !moor.release ? '' : journey && journey.hint ? journey.hint + ' · ' + dist : dist, S.pots);
      dawn = Math.max(0, Math.min(1, (190 - (d ?? 999)) / 150));
      rainK = Math.max(0, Math.min(1, ((d ?? 999) - 420) / 120));
      if (bazarProps && crow < 80) { const a = performance.now() / 1000; bazarProps.crowd.forEach((f, k) => { if (f.userData.real) f.userData.real.play(k % 2 === 0 ? 'talk' : 'idle', 0.5); else if (k % 2 === 0) f.userData.armR.rotation.z = 2.3 + Math.sin(a * 4 + k) * 0.45; }); }
      if (!moor && bazarProps && !ashore() && crow < MOOR_R) startMoor(bazarProps, () => startBazarScene(B));
      else if (!moor && !bazarProps && crow < 26 && spd < 1.6) finishMission();
    }
    if (S.stage === 'arrive') { dawn = 1; rainK = 0; }
    if (S.stage === 'pickup' || S.stage === 'cutscene') rainK = 1;
  }
  let bilgeEl = null, scoopT = 0, bilgeSv = 0, bilgeV = -2;
  // Dec 22 (Shawon): the water sits with the speed meter as one more painted bar. It stays up for the whole carry, so the speed number never jumps; v < 0 hides it.
  function bilgeUI(v) { if (!bilgeEl) { const o = document.getElementById('hud'); if (!o || v < 0) return; bilgeEl = document.createElement('div'); bilgeEl.className = 'bilge'; bilgeEl.title = 'Water in the boat';
      bilgeEl.innerHTML = '<div class="row"><svg viewBox="0 0 20 16"><path d="M1 5 Q3 13 7 13 H13 Q17 13 19 5 M4 8.5 Q6 7 8 8.5 T12 8.5 T16 8.5 M7 1 V4 M13 1 V4"/></svg><div class="bar bl"><i class="t"></i><i class="f"></i><i class="mk"></i></div></div><div class="lab"><span>Water in the boat</span><em><kbd>E</kbd> hold to bail</em></div>'; o.appendChild(bilgeEl); }
    if (Math.abs(v - bilgeV) < 0.002) return; bilgeV = v; const p = (Math.max(0, v) * 100).toFixed(1) + '%';
    bilgeEl.hidden = v < 0; document.body.classList.toggle('bilgeOn', v >= 0); bilgeEl.classList.toggle('hi', v > 0.7); bilgeEl.classList.toggle('wet', v > 0.1); bilgeEl.querySelector('.f').style.width = p; bilgeEl.querySelector('.mk').style.left = p; }
  function bail(dt) { if (S.stage === 'quest') return !scn && !moor && Q.bail(dt); if (S.stage !== 'carry' || !(S.bilge > 0) || scn || moor) return false; S.bilge = Math.max(0, S.bilge - dt * 0.045);
    if ((scoopT -= dt) <= 0) { scoopT = 0.7; sfx.splash && sfx.splash(0.22); } if ((bilgeSv -= dt) <= 0) { bilgeSv = 2; save(); } return true; }
  if (/[?&]spy\b/.test(location.search)) window._mi = { get scn() { return scn; }, get moor() { return moor; }, get S() { return S; }, castLive, castWant }; // tools/human
  function skip() { if (scn) endScene(); } // Dec 20: Skip ends the whole scene at once (it used to jump to the pot-loading shot and still play ~13 s)
  function bump(vn) { if (S.stage === 'quest') Q.bump(vn); // a hard bank hit can crack a pot
    if (S.stage === 'carry' && vn > 0.8) S.bilge = Math.min(0.98, (S.bilge || 0) + 0.06); // a hard knock ships water
    if (S.stage !== 'carry' || crackCool > 0 || vn < 0.8 || S.pots <= 0) return;
    if (Math.random() < Math.min(1, (vn - 0.6) * 0.9)) { breakPots(1); S.pots--; S.cracked++; crackCool = 1.5; save(); showPots(); if (!(window._voices && window._voices.any())) { ui.subtitle(...LINES.crack); lineT = 2.5; voice('s_crack'); } ui.flash(); } // Jan 2: his cry no longer cuts a pirate's line off; the pot still breaks in sight and sound
  }
  function reset() { S = { stage: 'idle', pots: POTS, cracked: 0, t: 0 }; journey = null; save(); }
  if (S.stage === 'cutscene' || S.stage === 'loading' || S.stage === 'arrive') setStage('carry'); // a reload mid-scene skips to the river
  // the L key works at any time: during the carry it is the journey's lantern (pirates see it), otherwise a plain on/off
  const lamp = off => S.stage === 'carry' && journey ? journey.lamp(off) : (freeLamp = off === undefined ? !freeLamp : !!off, S.lampOff = freeLamp, save(), freeLamp);
  // test jumps: map point + heading + mission state for each part of the trip (Tune panel)
  const JUMPS = { jetty: null, shrine: 1775, tiger: 1470, squall: 1165, croc: 920, pirates: 775, flies: 335, bazar: 70 };
  const wet = (mx, mz) => { const i = Math.floor((mx + half) / cell), j = Math.floor((mz + half) / cell); return i >= 0 && j >= 0 && i < N && j < NZ && MAP.bank[j * N + i] <= 0.5; };
  function testJump(name) {
    if (name === 'jetty') { if (fieldFor !== PICKUP) buildField(PICKUP); return pointAt(14, { stage: 'pickup', pots: POTS, cracked: 0, t: 0, cut: 1 }, true); } // lands beside the jetty and plays the opening
    buildField(BAZAR); const want = JUMPS[name], beats = {};
    if (want < 1700) { beats.shrine = 2; beats.bb1 = 1; } if (want < 1600) beats.hail1 = 1; if (want < 1480) beats.drift = 1; if (want < 155) beats.bb2 = 1; if (want < 1230) beats.tiger = 3; if (want < 560) beats.pir = 2; if (want < 980) { beats.storm = 2; beats.blow = 1; } if (want < 860) beats.croc = 2; if (want < 760) beats.pool = 2; if (want < 400) beats.hail3 = 1;
    return pointAt(want, { stage: 'carry', pots: POTS, cracked: 0, t: 0, beats });
  }
  function pointAt(want, st, toPickup) { // walk downhill on the current field from the far end until the distance mark
    let x = PICKUP[0], z = PICKUP[1];
    if (toPickup) { x = PICKUP[0] + 60; z = PICKUP[1] + 60; let best = null; for (let r = 20; r < 120 && !best; r += 4) for (let a = 0; a < 32; a++) { const px = PICKUP[0] + Math.cos(a / 32 * 6.283) * r, pz = PICKUP[1] + Math.sin(a / 32 * 6.283) * r, d = wet(px, pz) ? fieldAt(px, pz) : null; if (d != null && d > want - 10 && d < want + 40) { best = [px, pz]; break; } } if (best) [x, z] = best; }
    x = Math.floor((x + half) / cell) * cell - half + cell / 2; z = Math.floor((z + half) / cell) * cell - half + cell / 2;
    let d = fieldAt(x, z) ?? 9999, px = x, pz = z;
    for (let k = 0; k < 2000 && d > want; k++) { let bx = x, bz = z, bd = d; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const nd = wet(x + a * 2, z + b * 2) ? fieldAt(x + a * 2, z + b * 2) : null; if (nd != null && nd < bd) { bx = x + a * 2; bz = z + b * 2; bd = nd; } } if (bd >= d) break; px = x; pz = z; x = bx; z = bz; d = bd; }
    let nx = x, nz = z, nd = d; for (let k = 0; k < 4; k++) { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = fieldAt(nx + a * 2, nz + b * 2); if (q != null && q < nd) { nd = q; nx += a * 2; nz += b * 2; } } }
    const hx = toPickup ? PICKUP[0] - x : nx - x, hz = toPickup ? PICKUP[1] - z : nz - z;
    return { mx: x, mz: z, psi: Math.atan2(-hx, -hz), state: st };
  }
  return { leave: () => { closed = true; }, start, explore, update, bump, reset, skip, lamp, testJump, bail, get bilge() { return S.stage === 'carry' ? S.bilge || 0 : S.stage === 'quest' && !scn && !moor ? Q.bilge : 0; }, routeHeading: B => S.stage === 'carry' ? routeHeading(B) : null, get stage() { return S.stage; }, get lampOff() { return S.stage === 'carry' ? !!(journey && journey.lampOff) : freeLamp; }, get alarm() { return S.stage === 'quest' ? (scn ? null : qAlarm) : S.stage === 'carry' && journey && !scn ? journey.alarm : null; }, questJump: (id, fresh) => Q.jumpFor(id, fresh), shout: () => Q.shout(), get canShout() { const q = S.q; return !!(S.stage === 'quest' && q && ((q.id === 'wood' && q.step === 2) || Q.canShout)); }, get quest() { return S.q ? S.q.id : null; }, get force() { return S.stage === 'carry' && journey ? journey.force : null; }, get dawn() { return dawn; }, get debug() { return (journey && journey.debug ? journey.debug() : 'stage ' + S.stage) + voiceDbg(); }, get ebb() { return steps.level(S.stage === 'quest' ? Q.ebb : 0); }, get side() { return S.stage === 'quest' ? Q.side : 0; }, get crane() { return S.stage === 'carry' && journey ? journey.crane : 0; }, get cine() { return null; }, stroke() { if (S.stage === 'carry' && journey && journey.stroke) journey.stroke(); else if (S.stage === 'quest') Q.stroke(); }, faceL, get cam() { return camOut; }, get hold() { return !!(moor && !moor.release) || !!scn; }, get kin() { return !!moor || !!scn; }, get pilot() { return moor && moor.phase === 'approach' ? moor.pilot || null : null; }, get rain() { return S.stage === 'done' || (S.q && S.q.id === 'nishi') ? 0 : rainK; }, get mist() { return S.stage === 'quest' && S.q && S.q.id === 'ghost' ? 1 : Q.mist; } /* above 1: how many metres one can see (Mission 17) */, get stage() { return S.stage; }, target, fieldAt, PICKUP, BAZAR };
}
