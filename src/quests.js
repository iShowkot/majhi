// Dec 21 (Shawon picked missions 1, 5 and 7 from the list): three more missions on the big map.
//   wood:   Mission 2 · The woodcutters' khal (bawalis to a narrow khal, a tiger scare, out before the ebb)
//   guard:  Mission 3 · Forest guard patrol (checkpoints, a deer snare, follow the poachers' boat)
//   block:  Mission 4 · Monir's blockade (carry shutki past the dakaits' boats on the big river)
// Built inside createMission (mission.js), which passes its helpers in C. Map coordinates are in metres on the 1.9 km map.
export const QUESTS = {
  wood: { n: 2, title: 'Mission 2 · The woodcutters\u2019 khal', time: 'fog' },
  guard: { n: 3, title: 'Mission 3 · Forest guard patrol', time: 'noon' },
  block: { n: 4, title: 'Mission 4 · Monir\u2019s blockade', time: 'night' },
  lost: { n: 5, title: 'Mission 5 · The lost jele', time: 'night' },
  shrine: { n: 6, title: 'Mission 6 · Bonbibi\u2019s offering', time: 'dusk' },
  ransom: { n: 7, title: 'Mission 7 · Monir\u2019s ransom', time: 'night' },
  crab: { n: 8, title: 'Mission 8 · Crab tide', time: 'fog' }
};
const LN = {
  w1: ['q_w1', 'Bawali', 'মাঝি, আইজ গোলপাতা কাটতে যামু। উত্তরের খালে নিয়া চলো।', 'Majhi, we cut golpata today. Take us up the north khal.'],
  w2: ['q_w2', 'Majhi', 'ভাটা লাগার আগে ফিরতে হইবো কিন্তু।', 'We have to be out before the ebb, mind.'],
  w3: ['q_w3', 'Bawali', 'হ, তাড়াতাড়ি কাটমু। বাঘের ভয়ও আছে।', 'Yes, we\u2019ll be quick. There\u2019s the tiger too.'],
  w4: ['q_w4', 'Bawali', 'এইখানে ভিড়াও। তুমি নৌকায় থাকো, পাহারা দিও।', 'Pull in here. Stay with the boat and keep watch.'],
  w5: ['q_w5', 'Majhi', 'সাবধানে যাইয়েন।', 'Go carefully.'],
  w6: ['q_w6', 'Bawali', 'নৌকা ভরো, তাড়াতাড়ি! পানি নামতেছে।', 'Load up, quick! The water\u2019s dropping.'],
  w7: ['q_w7', 'Bawali', 'ভালো কাম করছ মাঝি। লও তোমার ভাড়া।', 'Good work, majhi. Here\u2019s your fare.'],
  g1: ['q_g1', 'Forest guard', 'মাঝি, আজ টহলে যামু। চোরা শিকারিরা ফাঁদ পাতছে শুনলাম।', 'Majhi, we patrol today. I hear poachers have set snares.'],
  g2: ['q_g2', 'Majhi', 'কোন দিকে যামু, স্যার?', 'Which way, sir?'],
  g3: ['q_g3', 'Forest guard', 'আগে পুবের খাল, তারপর পশ্চিমের খাল।', 'First the east khal, then the west one.'],
  g8: ['q_g8', 'Forest guard', 'ভালো টহল দিছো, মাঝি। এই নাও।', 'A good patrol, majhi. Here.'],
  f1: ['q_f1', 'Jele elder', 'মাঝি, এই শুঁটকি মধু বাজারে দিতে হইবো, সকালের আগে।', 'Majhi, this shutki must reach Modhu Bazar before morning.'],
  f2: ['q_f2', 'Jele', 'বড় গাঙে মনির ডাকাইতের নৌকা পাহারা দেয়। খালের ভিতর দিয়া যাইও।', 'Monir Dakait\u2019s boats watch the big river. Go through the khals.'],
  f3: ['q_f3', 'Majhi', 'হারিকেন নিভায় যামু, চুপচাপ।', 'I\u2019ll go with the lantern out, quietly.'],
  f4: ['q_f4', 'Jele elder', 'আল্লাহ ভরসা।', 'God keep you.'],
  c1: ['q_c1', 'Monir Dakait', 'আবার তুই! এইবার কী, শুঁটকি?', 'You again! What is it this time, shutki?'],
  c2: ['q_c2', 'Monir Dakait', 'সব নামা। জান নিয়া ভাগ।', 'Unload it all. Run for your life.'],
  l1: ['q_l1', 'Jele elder', 'মাঝি, কাশেম কাল জাল ফেলতে পশ্চিমের খালে গেছিল। আর ফিরে নাই।', 'Majhi, Kashem went to set nets in the west khals yesterday. He never came back.'],
  l2: ['q_l2', 'Majhi', 'চিন্তা কইরেন না চাচা, খুঁইজা আনমু।', 'Don\u2019t worry, chacha. I\u2019ll find him.'],
  l3: ['q_l3', 'Jele elder', 'জালের ফাতনা দেইখো। ওইটা ধইরা গেলে পাইবা।', 'Look for his net floats. Follow them and you\u2019ll find him.'],
  l4: ['q_l4', 'Kashem', 'মাঝি ভাই! আল্লাহ তোমারে পাঠাইছে! নৌকা ফাইটা গেছে।', 'Majhi bhai! God sent you! My boat split open.'],
  l5: ['q_l5', 'Majhi', 'উঠেন, উঠেন। বাড়ি চলেন।', 'Get in, get in. Let\u2019s get you home.'],
  l6: ['q_l6', 'Jele elder', 'কাশেম! বাঁইচা আছস! মাঝি, তোমার ঋণ শোধ হইবো না।', 'Kashem! You\u2019re alive! Majhi, we can never repay you.'],
  o1: ['q_o1', 'Grandfather', 'মাঝি, বনবিবির থানে সিন্নি দিতে যামু। নাতির জন্য মানত।', 'Majhi, we\u2019re taking an offering to Bonbibi\u2019s shrine. A vow for my grandson.'],
  o2: ['q_o2', 'Majhi', 'উঠেন সবাই। সন্ধ্যার আগে পৌঁছামু।', 'Everyone in. We\u2019ll be there by nightfall.'],
  o3: ['q_o3', 'Grandfather', 'মা বনবিবি, জঙ্গলের সবারে রক্ষা কইরো।', 'Mother Bonbibi, keep everyone in the forest safe.'],
  o4: ['q_o4', 'Majhi', 'মা বনবিবি…', 'Mother Bonbibi…'],
  o5: ['q_o5', 'Grandfather', 'মা খুশি হইছেন। চলো, বাড়ি যাই।', 'Mother is pleased. Come, let\u2019s go home.'],
  r1: ['q_r1', 'Jele elder', 'মাঝি, মনির ডাকাইত আমার পোলা জামালরে ধইরা নিছে। পাঁচ হাজার টাকা চায়।', 'Majhi, Monir Dakait has taken my son Jamal. He wants five thousand taka.'],
  r2: ['q_r2', 'Majhi', 'টাকা দেন চাচা, আমি নিয়া যাই।', 'Give me the money, chacha. I\u2019ll take it.'],
  r3: ['q_r3', 'Jele elder', 'হারিকেন জ্বালায় গেলে ওরা বুঝবো টাকা আনছো। নিভায় গেলে… আল্লাহ জানে।', 'Go with the lantern lit and they\u2019ll know you bring money. Go dark… God knows.'],
  r4: ['q_r4', 'Monir Dakait', 'টাকা আনছস? দে। পোলারে নিয়া যা।', 'Brought the money? Hand it over. Take the boy.'],
  r5: ['q_r5', 'Jamal', 'মাঝি ভাই! চুপ… ওরা ঘুমাইতেছে। চলো!', 'Majhi bhai! Quiet… they\u2019re asleep. Go!'],
  r6: ['q_r6', 'Jele elder', 'জামাল! বাপ আমার!', 'Jamal! My boy!'],
  r7: ['q_r7', 'Monir Dakait', 'চুরি কইরা নিবি? টাকাও দে, নৌকাও দে!', 'Stealing him back? Hand over the money, and the boat too!'],
  k1: ['q_k1', 'Crab catcher', 'মাঝি, চরের খালে চাঁই পাতা আছে। ভাটা থাকতে থাকতে তুলতে হইবো।', 'Majhi, my crab traps sit in the mudflat khals. They must come up while the tide is out.'],
  k2: ['q_k2', 'Majhi', 'জোয়ার আসার আগেই আইনা দিমু।', 'I\u2019ll have them back before the flood.'],
  k3: ['q_k3', 'Crab catcher', 'বাহ! কাঁকড়া ভালোই পড়ছে। এই নাও।', 'Good! A fine catch of crab. Here.'],
  f5: ['q_f5', 'Bepari', 'শুঁটকি আইছে! মনিরের নাকের ডগা দিয়া? সাবাস!', 'The shutki made it! Right past Monir\u2019s nose? Well done!']
};
const SAY = { // in-play lines (subtitles only)
  tiger: ['বাঘ! বাঘ! চিল্লাও মাঝি!', 'Tiger! Tiger! Shout, majhi!', 'Bawali'],
  shout: ['হেই! হেই! যা! যা!', 'Hey! Hey! Go! Go!', 'Majhi'],
  gone: ['বাঘ সইরা গেছে। কাম চলুক।', 'The tiger\u2019s gone. Back to work.', 'Bawali'],
  hurt: ['বাঘ আইছিল! সব ফালায় দৌড়াইছি!', 'The tiger came! We dropped everything and ran!', 'Bawali'],
  cp1: ['এইখানে কিছু নাই। সামনে চলো।', 'Nothing here. Keep going.', 'Forest guard'],
  snare: ['ওই দেখো, হরিণ ধরার ফাঁদ! খুইলা ফেলি।', 'Look, a deer snare! I\u2019ll pull it out.', 'Forest guard'],
  pboat: ['ওই যে নৌকা! পিছে লাগো, নম্বর দেখতে হইবো!', 'There\u2019s their boat! Follow it, I need the number!', 'Forest guard'],
  close: ['আরেকটু কাছে যাও!', 'Get a little closer!', 'Forest guard'],
  gotit: ['নম্বর পাইছি! ক্যাম্পে ফিরো।', 'Got the number! Back to camp.', 'Forest guard'],
  seen: ['ডাকাত! দেখে ফেলছে!', 'Dakaits! They\u2019ve seen us!', 'Majhi'],
  lost: ['পিছু ছাড়ছে…', 'They\u2019ve given up…', 'Majhi'],
  float1: ['ওই যে কাশেমের ফাতনা! এই খাল দিয়া গেছে।', 'There, Kashem\u2019s net float! He came up this khal.', 'Majhi'],
  gamcha: ['শিকড়ে গামছা আটকাইয়া আছে… কাশেমের।', 'A gamcha caught on the roots… Kashem\u2019s.', 'Majhi'],
  call: ['বাঁচাও! কেউ আছো? এদিকে!', 'Help! Anyone there? Over here!', 'Kashem'],
  callFar: ['…বাঁচাও…', '…help…', 'Kashem'],
  rseen: ['কে রে ওইখানে! ধর!', 'Who\u2019s there! Get him!', 'Dakait'],
  trap: ['একটা উঠছে।', 'One up.', 'Majhi'],
  flood: ['জোয়ার আইতাছে! ফিরতে হইবো।', 'The flood\u2019s coming! Time to go back.', 'Majhi'],
  shout2: ['কাশেম ভাই! কোথায় আপনে?', 'Kashem bhai! Where are you?', 'Majhi']
};
export function makeQuests(C) {
  const { THREE, scene, boat, OX, OZ, MAP, bankD, bankN, ui, sfx, figure, castWant, jettyAt, startMoor, getMoor, runScene, faceShot, majhiShot, headOf, faceBoat, glow, litLantern, lampPole, flame, makeMashal, makePot, save, setWeather, isScene, getB } = C;
  const S = new Proxy({}, { get: (_, k) => C.S[k], set: (_, k, v) => { C.S[k] = v; return true; } }); // the live mission state (mission.js replaces its S object)
  const N = MAP.N, cell = MAP.cell, half = MAP.half, L = (mx, mz) => [mx - OX, mz - OZ], V3 = THREE.Vector3;
  const lam = o => new THREE.MeshLambertMaterial(o);
  const wetAt = (mx, mz) => { const i = Math.floor((mx + half) / cell), j = Math.floor((mz + half) / cell); return i >= 0 && j >= 0 && i < N && j < N && MAP.bank[j * N + i] <= -1.0; };
  const snap = (mx, mz) => { if (wetAt(mx, mz)) return [mx, mz]; for (let r = 2; r < 90; r += 2) for (let a = 0; a < 24; a++) { const x = mx + Math.cos(a / 24 * 6.283) * r, z = mz + Math.sin(a / 24 * 6.283) * r; if (wetAt(x, z)) return [x, z]; } return [mx, mz]; };
  // a distance field by water to a map point (own copy, so several can live at once)
  const fields = new Map();
  function field(t) { const key = t.join(','); if (fields.has(key)) return fields.get(key); const NN = N * N, d = new Float32Array(NN).fill(1e9), q = new Int32Array(NN), inQ = new Uint8Array(NN); let h = 0, tl = 0, cnt = 1;
    const ti = Math.min(N - 1, Math.max(0, Math.floor((t[0] + half) / cell))), tj = Math.min(N - 1, Math.max(0, Math.floor((t[1] + half) / cell))); d[tj * N + ti] = 0; q[0] = tj * N + ti; tl = 1; inQ[q[0]] = 1;
    const DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1];
    while (cnt > 0) { const c = q[h]; h = (h + 1) % NN; cnt--; inQ[c] = 0; const ci = c % N, cj = (c / N) | 0, dc = d[c];
      for (let k = 0; k < 8; k++) { const ni = ci + DI[k], nj = cj + DJ[k]; if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue; const n = nj * N + ni; if (MAP.bank[n] > 0.5) continue; const nd = dc + (k < 4 ? 1 : 1.4142) * cell; if (nd < d[n]) { d[n] = nd; if (!inQ[n]) { inQ[n] = 1; q[tl] = n; tl = (tl + 1) % NN; cnt++; } } } }
    const F = (mx, mz) => { const i = Math.floor((mx + half) / cell), j = Math.floor((mz + half) / cell); if (i < 0 || j < 0 || i >= N || j >= N) return null; let b = d[j * N + i]; if (b > 1e8) for (let r = 1; r < 4 && b > 1e8; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { const ii = i + a, jj = j + c; if (ii >= 0 && jj >= 0 && ii < N && jj < N) b = Math.min(b, d[jj * N + ii]); } return b > 1e8 ? null : b; };
    fields.set(key, F); return F; }
  // walk downhill on a field from a point: the next point along the route
  const stepOn = (F, mx, mz, r = 6) => { let best = null, bv = F(mx, mz) ?? 1e9; for (let a = 0; a < 16; a++) { const t = a / 16 * 6.283, x = mx + Math.sin(t) * r, z = mz + Math.cos(t) * r; if (!wetAt(x, z)) continue; const v = F(x, z); if (v != null && v < bv) { bv = v; best = [x, z]; } } return best; };

  // ---------- places ----------
  const P = { bawali: snap(330, 126), khal: snap(300, -318), mouth: snap(160, -190), camp: snap(-540, 420), cp1: snap(-330, 625), cp2: snap(-690, 318), pstart: snap(-780, 400), pend: snap(-760, 860), fish: snap(60, 850), bazar: [395, 119] };
  const site = (pt, len, people, extra) => { const j = jettyAt(pt[0], pt[1], len); const g = new THREE.Group(); j.g.add(g); g.position.set(0, 1.03, -len + 1.6); const fs = people.map(([cast, col, x, z, s = 1]) => { const f = figure(col[0], col[1], col[2], s); f.position.set(x, 0, z); g.add(f); if (cast) castWant.push([f, cast]); return f; }); extra && extra(j, g); j.g.updateMatrixWorld(true); return { j, g, len, fs }; };
  // Mission 2: a small bawali ghat west of the bazar (axes, golpata bundles), and a bamboo landing at the end of the wood khal
  const sBaw = site(P.bawali, 4, [['villager', ['#6b4a2e', '#d9cdb4', '#c0392b'], 0, -0.6], ['crew1', ['#3f6b45', '#7a4e33', null], -0.6, 0.4], ['crew2', ['#5a4a6e', '#d9772f', null], 0.6, 0.5]], (j, g) => {
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.8, 7), lam({ color: '#8a7a3a' })); b.rotation.z = Math.PI / 2; b.position.set(-1.1, 0.18 + k * 0.3, 1.4); g.add(b); }
    lampPole(j.g, 0.78, -3.2, 2.8); });
  const sKhal = site(P.khal, 2, [], (j, g) => { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.4, 6), lam({ color: '#8a7a52' })); post.position.set(0.8, 0.2, -1.6); j.g.add(post); });
  let sCampFlag = null;
  // Mission 3: a Forest Department camp: a jetty, a tin hut, a flag pole with the green flag, the guard in khaki
  const sCamp = site(P.camp, 5, [['', ['#4d5a32', '#8f8a5a', '#2f3d1e'], 0, -0.8, 1.02], ['', ['#4d5a32', '#8f8a5a', '#2f3d1e'], 1.2, 1.4, 0.98]], (j, g) => {
    const hut = new THREE.Group(); hut.position.set(0, 0, 4.5); g.add(hut); const wall = lam({ color: '#9aa18f' }), tin = new THREE.MeshStandardMaterial({ color: '#7f8a86', metalness: 0.5, roughness: 0.4 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(4, 2.4, 3), wall); box.position.y = 1.2; hut.add(box); const roof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.06, 3.6), tin); roof.position.y = 2.55; roof.rotation.x = 0.1; hut.add(roof);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), lam({ color: '#3e4a2a' })); door.position.set(0, 0.9, -1.51); door.rotation.y = Math.PI; hut.add(door);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 6, 6), lam({ color: '#d8d4c8' })); pole.position.set(2.8, 3, 2.5); g.add(pole);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.72), lam({ color: '#1f6b3a', side: THREE.DoubleSide })); fl.position.set(3.42, 5.5, 2.5); g.add(fl);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), lam({ color: '#c8352a', side: THREE.DoubleSide })); dot.position.set(3.38, 5.5, 2.49); g.add(dot); sCampFlag = fl;
    lampPole(j.g, 0.78, -4.6, 3.0); });
  sCamp.fs.forEach(f => { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), lam({ color: '#2f3d1e' })); cap.position.y = 1.7; f.add(cap); });
  // the deer snare on the west khal bank: stakes and a rope noose, a net hung between them
  const snareG = new THREE.Group(); { const [x, z] = L(...P.cp2); let px = x, pz = z; for (let k = 0; k < 60 && bankD(px, pz) < 1.2; k++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; }
    snareG.position.set(px, 0.9, pz); const st = lam({ color: '#6e5638' }); for (const sx of [-1.2, 1.2]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.6, 5), st); s.position.set(sx, 0.6, 0); snareG.add(s); }
    const net = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.1, 8, 4), new THREE.MeshBasicMaterial({ color: '#cfc6a8', wireframe: true, transparent: true, opacity: 0.7 })); net.position.y = 0.8; snareG.add(net); scene.add(snareG); }
  // Mission 4: a jele (fishing) camp on the big south river: drying racks of shutki, nets, a hut, the elder and a fisherman
  const sFish = site(P.fish, 5, [['elder', ['#3f6b45', '#e8e0cc', null], 0, -0.8], ['fishseller', ['#2e4a6e', '#e8e0cc', null], 1.1, 0.6]], (j, g) => {
    const rack = lam({ color: '#7a6a4a' }), fishM = new THREE.MeshStandardMaterial({ color: '#b39b74', roughness: 0.7 });
    for (let r = 0; r < 2; r++) { const rk = new THREE.Group(); rk.position.set(-2.2 + r * 4.4, 0, 3.2); g.add(rk); for (const sx of [-1.2, 1.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.8, 5), rack); p.position.set(sx, 0.9, 0); rk.add(p); }
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 5), rack); bar.rotation.z = Math.PI / 2; bar.position.y = 1.7; rk.add(bar);
      for (let k = 0; k < 14; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), fishM); f.scale.set(0.6, 3.2, 0.35); f.position.set(-1.1 + k * 0.17, 1.42, 0); rk.add(f); } }
    for (let k = 0; k < 4; k++) { const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.4, 10), lam({ color: '#a08452' })); bk.position.set(-0.9 + (k % 2) * 0.7, 0.2, 1.2 + Math.floor(k / 2) * 0.7); g.add(bk); }
    litLantern(g, 0.6, 1.0, -0.5, 1.5); lampPole(j.g, -0.78, -4.6, 3.0); });
  // Mission 5: the lost jele: clues along narrow khals at rising distance by water from the jele camp, and Kashem on his split boat
  P.kashem = snap(23, 149); // picked once with narrowAt(field(fish), 700..1000); fixed so main.js SITES can clear the forest there
  { // the clues lie on the water route from the camp to Kashem, about a third and two thirds of the way
    const FK = field(P.kashem), tot = FK(...P.fish) ?? 800; let x = P.fish[0], z = P.fish[1];
    for (let k = 0; k < 900; k++) { const n = stepOn(FK, x, z, 5); if (!n) break; x = n[0]; z = n[1]; const r = (FK(x, z) ?? 0) / tot; if (!P.clue1 && r < 0.66) P.clue1 = [x, z]; if (!P.clue2 && r < 0.3) { P.clue2 = [x, z]; break; } }
    P.clue1 = P.clue1 || snap(-120, 760); P.clue2 = P.clue2 || snap(-250, 700); }
  const floatM = new THREE.MeshLambertMaterial({ color: '#e8642a', emissive: '#5a1a08' });
  const clueG = [P.clue1, P.clue2].map((pt, k) => { const g = new THREE.Group(); const [x, z] = L(...pt); g.position.set(x, 0, z); scene.add(g);
    if (k === 0) { for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), floatM); f.position.set(i * 0.9 - 0.9, 0.05, i * 0.3); g.add(f); } glow(g, 0, 0.5, 0, 2.2, 0.6, false, '#ffb070'); }
    else { let px = x, pz = z; for (let i = 0; i < 40 && bankD(px, pz) < 0.6; i++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; } g.position.set(px, 0.7, pz); const gm = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.1), new THREE.MeshLambertMaterial({ color: '#c0392b', side: THREE.DoubleSide })); gm.rotation.set(0.2, 0.6, 0.15); gm.position.y = 0.4; g.add(gm); }
    g.visible = false; return g; });
  const sKash = (() => { const g = new THREE.Group(); const [x, z] = L(...P.kashem); let px = x, pz = z; for (let i = 0; i < 60 && bankD(px, pz) < -0.4; i++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; }
    const [nx, nz] = bankN(px, pz); g.position.set(px, 0.15, pz); g.rotation.y = Math.atan2(nx, nz) + Math.PI / 2; scene.add(g);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.4, 4.6), hullM2()); hull.rotation.z = 0.28; hull.position.y = -0.05; g.add(hull);
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 2.4), lam({ color: '#5b4733' })); plank.position.set(0.9, 0.05, 1.2); plank.rotation.y = 0.5; g.add(plank);
    const f = figure('#2e4a6e', '#d9cdb4', '#e8e0cc', 1); f.position.set(0, 0.2, 0.6); g.add(f); castWant.push([f, 'boatman']);
    litLantern(g, 0.3, 0.3, -1.2, 1.2); g.visible = false; g.updateMatrixWorld(true); return { g, f, fs: [f] }; })();
  function hullM2() { return lam({ color: '#2a211a' }); }
  // Mission 6: Bonbibi's shrine (thaan) at the end of a quiet khal: a thatched hut, clay figures, lamps and marigolds
  const sThaanFig = {};
  P.thaan = snap(767, -157); // narrowAt(field(bawali), 520..800), fixed for the forest clearing
  const sThaan = site(P.thaan, 3, [], (j, g) => { const hut = new THREE.Group(); hut.position.set(0, 0, 3.4); g.add(hut);
    for (const [sx, sz] of [[-1, -0.8], [1, -0.8], [-1, 0.8], [1, 0.8]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.8, 6), lam({ color: '#8a7a52' })); p.position.set(sx, 0.9, sz); hut.add(p); }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.0, 4), lam({ color: '#9c8648' })); roof.rotation.y = Math.PI / 4; roof.position.y = 2.25; hut.add(roof);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 1.2), lam({ color: '#b9a27a' })); plinth.position.y = 0.17; hut.add(plinth);
    const idol = new THREE.Group(); idol.position.set(0, 0.35, 0.1); hut.add(idol); const clayW = lam({ color: '#d8b48a' }), red = lam({ color: '#b3261e' });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 10), red); body.position.y = 0.35; idol.add(body); const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), clayW); head.position.y = 0.78; idol.add(head);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 6), lam({ color: '#d9a42c' })); crown.position.y = 0.92; idol.add(crown);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI - Math.PI; const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), lam({ color: k % 2 ? '#f2a516' : '#e8681e' })); m.position.set(Math.cos(a) * 0.55, 0.38, -0.35 + Math.sin(a) * 0.1); hut.add(m); }
    for (const sx of [-0.45, 0.45]) flame(hut, sx, 0.36, -0.45, 1.4);
    sThaanFig.g = g; sThaanFig.hut = hut; });
  // the pilgrims: grandfather (jele elder model) and two women (community sari models)
  const pilg = [['elder', ['#3f6b45', '#e8e0cc', null]], ['sareew', ['#b0263a', '#e9c46a', null]], ['ghomta', ['#2f6e5a', '#e8d9b5', null]]];
  P.pilg = snap(307, 131);
  const sPilg = site(P.pilg, 3, pilg.map(([c, col], k) => [c, col, (k - 1) * 0.7, k === 0 ? -0.7 : 0.3]), (j) => lampPole(j.g, 0.78, -2.6, 2.6));
  sPilg.fs.forEach(f => f.visible = false);
  sThaan.fs = sPilg.fs; // the same people stand at the shrine during the offering (moved there)
  const bonbibi = { g: null };
  // Mission 8: crab traps (chai) in narrow mudflat khals round the village: a bamboo stake with an orange float
  const trapPts = (() => { const F = field(P.bawali), cand = []; for (let gz = 4; gz < N - 4; gz += 3) for (let gx = 4; gx < N - 4; gx += 3) { const x = gx * cell - half + 1, z = gz * cell - half + 1; if (!wetAt(x, z) || MAP.hwAt(x, z) > 13 || Math.abs(x) > half - 60 || Math.abs(z) > half - 60) continue; const d = F(x, z); if (d != null && d > 120 && d < 800) cand.push([x, z, d]); }
    cand.sort((a, b) => MAP.hwAt(a[0], a[1]) - MAP.hwAt(b[0], b[1]) || a[2] - b[2]); const out = [], avoid = [P.thaan, P.pilg, P.khal, P.bazar]; for (const c of cand) { if (out.length >= 5) break; if (out.some(o => Math.hypot(o[0] - c[0], o[1] - c[1]) < 110) || avoid.some(o => Math.hypot(o[0] - c[0], o[1] - c[1]) < 60)) continue; out.push(c); } return out; })();
  const traps = trapPts.map(pt => { const g = new THREE.Group(); const [x, z] = L(pt[0], pt[1]); g.position.set(x, 0, z); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.2, 5), lam({ color: '#8a7a52' })); st.position.y = 0.7; st.rotation.z = 0.12; g.add(st);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), floatM); fl.position.set(0.35, 0.06, 0.2); g.add(fl); const rag = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), new THREE.MeshLambertMaterial({ color: '#c0392b', side: THREE.DoubleSide })); rag.position.set(0.18, 1.7, 0); g.add(rag); glow(g, 0, 1.2, 0, 2.0, 0.5, false, '#ffb070'); g.visible = false; scene.add(g); return { g, pt }; });
  P.hide = snap(P.pend[0], P.pend[1]);
  // cargo in the boat: three bawalis (squatting), golpata bundles, or shutki baskets
  const cargo = new THREE.Group(); boat.add(cargo); cargo.visible = false;
  const bawaliInBoat = [0, 1, 2].map(k => { const f = figure(['#6b4a2e', '#3f6b45', '#5a4a6e'][k], ['#d9cdb4', '#7a4e33', '#d9772f'][k], k ? null : '#c0392b', 0.95); f.scale.y = 0.62; f.position.set(k === 1 ? 0.18 : -0.12, -0.42, -0.9 - k * 0.95); f.rotation.y = Math.PI; f.visible = false; cargo.add(f); return f; });
  const guardInBoat = (() => { const f = figure('#4d5a32', '#8f8a5a', '#2f3d1e', 1.0); f.scale.y = 0.62; f.position.set(0, -0.42, -1.2); f.rotation.y = Math.PI; f.visible = false; cargo.add(f); return f; })();
  const wood = new THREE.Group(); for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.2, 7), lam({ color: k % 2 ? '#8a7a3a' : '#6f6a30' })); b.rotation.x = Math.PI / 2; b.position.set((k % 3 - 1) * 0.28, -0.3 + Math.floor(k / 3) * 0.24, -1.6); wood.add(b); } wood.visible = false; cargo.add(wood);
  const baskets = new THREE.Group(); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 10), lam({ color: '#a08452' })); b.position.set(k % 2 ? 0.2 : -0.2, -0.3, -0.9 - Math.floor(k / 2) * 0.55); baskets.add(b); } baskets.visible = false; cargo.add(baskets);
  const kashemInBoat = (() => { const f = figure('#2e4a6e', '#d9cdb4', '#e8e0cc', 1.0); f.scale.y = 0.62; f.position.set(0, -0.42, -1.3); f.rotation.y = Math.PI; f.visible = false; cargo.add(f); return f; })();
  const pilgInBoat = pilg.map(([, col], k) => { const f = figure(col[0], col[1], col[2], k ? 0.93 : 1.0); f.scale.y = 0.62; f.position.set(k === 1 ? 0.16 : -0.12, -0.42, -0.9 - k * 0.9); f.rotation.y = Math.PI; f.visible = false; cargo.add(f); return f; });
  const showCargo = () => { const q = S.q || {}; cargo.visible = S.stage === 'quest'; bawaliInBoat.forEach(f => f.visible = q.id === 'wood' && (q.step === 1 || q.step === 3 || q.step === 4)); wood.visible = q.id === 'wood' && q.step >= 3; guardInBoat.visible = q.id === 'guard' && q.step >= 1 && q.step <= 5; baskets.visible = (q.id === 'block' && q.step >= 1) || (q.id === 'crab' && q.n > 0); kashemInBoat.visible = (q.id === 'lost' && q.step === 4) || (q.id === 'ransom' && (q.step === 2 || q.step === 3)); pilgInBoat.forEach(f => f.visible = q.id === 'shrine' && (q.step === 1 || q.step === 2)); };

  // ---------- boats that move: the poachers' dinghy (Mission 3) and Monir's blockade (Mission 4) ----------
  const hullM = lam({ color: '#1c1713' });
  const mkBoat = (crew, dakait) => { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 6), hullM); h.position.y = 0.05; g.add(h); const bow = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.4, 4), hullM); bow.rotation.x = -Math.PI / 2; bow.position.set(0, 0.1, -3.6); bow.scale.set(1, 1, 0.4); g.add(bow);
    const fs = crew.map(([cast, col], k) => { const f = figure(col[0], col[1], col[2], 1); f.position.set(0, 0.25, -1.4 + k * 1.6); f.rotation.y = Math.PI; g.add(f); if (cast) castWant.push([f, cast]); return f; });
    let beam = null; if (dakait) { const M = makeMashal(THREE, { h: 1.6 }); M.g.position.set(-0.45, 0.2, -3.3); g.add(M.g); glow(g, -0.45, 1.9, -3.3, 2.6, 0.9);
      beam = new THREE.Mesh(new THREE.ConeGeometry(5, 36, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff1c8', transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.rotation.x = Math.PI / 2; beam.position.set(0, 1.2, -20); g.add(beam);
      glow(g, 0, 1.4, -2.9, 1.6, 1); }
    g.visible = false; scene.add(g); return { g, fs, beam, x: 0, z: 0, psi: 0, spd: 0 }; };
  const poach = mkBoat([['', ['#2b2b2b', '#5a4a3a', null]], ['', ['#3a2a20', '#6a6a6a', '#202020']]], false);
  const dak = [mkBoat([['monir', ['#1a1a1a', '#3a1a1a', '#8a1a1a']], ['pcrew', ['#202020', '#4a3a2a', '#6a2a2a']]], true), mkBoat([['pcrew', ['#202020', '#4a3a2a', '#6a2a2a']]], true)];
  const place = (Bt, mx, mz, psi) => { Bt.x = mx; Bt.z = mz; Bt.psi = psi; const [x, z] = L(mx, mz); Bt.g.position.set(x, 0.15, z); Bt.g.rotation.y = psi; };
  const moveTo = (Bt, tx, tz, spd, dt) => { // straight at a point, sliding round the banks
    const a0 = Math.atan2(-(tx - Bt.x), -(tz - Bt.z)); for (const off of [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]) { const a = a0 + off, nx = Bt.x - Math.sin(a) * spd * dt, nz = Bt.z - Math.cos(a) * spd * dt; if (wetAt(nx, nz)) { let da = a - Bt.psi; da = Math.atan2(Math.sin(da), Math.cos(da)); Bt.psi += da * Math.min(1, dt * 3); place(Bt, nx, nz, Bt.psi); return true; } } return false; };

  // ---------- flow ----------
  let lineT = 0; const sayNow = ([bn, en, who], d = 4) => { ui.subtitle(bn, en, who); lineT = d; };
  const kick = t => { const k = document.querySelector('#obj .kick'); if (k) k.innerHTML = '<i></i>' + t; };
  const fmtT = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const distTxt = (F, mx, mz, pt) => { const d = F(mx, mz); const m = d ?? Math.hypot(mx - pt[0], mz - pt[1]); return (m > 950 ? (m / 1000).toFixed(1) + ' km' : Math.round(m) + ' m') + (d == null ? '' : ' by water'); };
  const scene2 = (st, lines, fin, est) => { const s = getMoor() ? getMoor().side : 1, len = st.len;
    faceBoat(st.fs, st.g); const sp = st.fs; const who = n => sp[Math.min(sp.length - 1, n)];
    const shots = [{ dur: 4.2, cam: [[s * 11, 3.4, -len - 11], [s * 7.5, 2.6, -len - 7]], at: [[0, 1.8, -1]], start: est }];
    for (const [ln, k] of lines) shots.push(ln[1] === 'Majhi' ? majhiShot(ln, 3.2, headOf(who(0))) : faceShot(who(k || 0), ln, 3.8));
    runScene(shots, st.j.g, () => { const m = getMoor(); if (m && !m.release) m.release = true; fin && fin(); }); };
  const go = (step) => { S.q.step = step; S.q.t = 0; save(); showCargo(); };
  const PAY = { wood: 1200, guard: 900, block: 1500, lost: 1300, shrine: 800, ransom: 1800, crab: 1250 };
  function start(id) { clueG.forEach(g => g.visible = false); sKash.g.visible = false; traps.forEach(T => { T.g.visible = false; T.got = false; }); S.stage = 'quest'; S.q = { id, step: 0, t: 0, tg: 0, pay: PAY[id], hurt: 0, seen: 0 }; S.t = 0; save(); showCargo(); }
  function jumpFor(id) { const st = id === 'wood' || id === 'crab' ? sBaw : id === 'guard' ? sCamp : id === 'shrine' ? sPilg : sFish; st.j.g.updateMatrixWorld(true); const tip = st.j.g.localToWorld(new V3(0, 0, -st.len - 9)), at = st.j.g.localToWorld(new V3(0, 0, -st.len));
    return { mx: tip.x + OX, mz: tip.z + OZ, psi: Math.atan2(-(at.x - tip.x), -(at.z - tip.z)), state: { stage: 'quest', pots: 0, cracked: 0, t: 0, q: { id, step: 0, t: 0, tg: 0, pay: PAY[id], hurt: 0, seen: 0 } }, time: QUESTS[id].time }; }
  let tgt = null, lastSay = 0;
  function target() { return tgt; }
  function nearMoor(st, mx, mz, B) { const tip = st.j.g.localToWorld(new V3(0, 0, -st.len)); return Math.hypot(B.x - tip.x, B.z - tip.z) < 26; }
  function update(dt, B, spd, env, res) { const q = S.q; if (!q) return; q.t += dt; S.t += dt; kick(QUESTS[q.id].title); showCargo(); if (sCampFlag) sCampFlag.rotation.y = Math.sin(env.t * 2) * 0.2;
    if (lineT > 0 && (lineT -= dt) <= 0) ui.subtitle(null);
    const mx = B.x + OX, mz = B.z + OZ, busy = isScene() || getMoor();
    { const m = getMoor(); window._qdbg = { scn: isScene(), moor: m ? { rel: m.release, rt: m.rt, ph: m.phase, tied: m.tied } : null, step: q.step, t: q.t }; }
    const obj = (txt, pt, extra) => { tgt = pt; if (busy) return; const F = pt ? field(pt) : null; ui.objective(txt, (extra ? extra + (pt ? ' · ' : '') : '') + (pt ? distTxt(F, mx, mz, pt) : ''), null); };
    const moorAt = (st, txt, pt, then) => { obj(txt, pt); if (!busy && nearMoor(st, mx, mz, B)) startMoor({ j: st.j, len: st.len }, then); };
    if (q.id === 'wood') {
      if (q.step === 0) moorAt(sBaw, 'Pick up the bawalis at their ghat', P.bawali, () => scene2(sBaw, [[LN.w1, 0], [LN.w2], [LN.w3, 1]], () => go(1), () => sBaw.fs.forEach(f => f.visible = true)));
      else if (q.step === 1) { if (q.t < 0.3) sBaw.fs.forEach(f => f.visible = false); moorAt(sKhal, 'Take them up the north khal to the cutting ground', P.khal, () => runScene([majhiShot(LN.w5, 2.8), { dur: 3.5, cam: [[2.6, 2.4, -5.5], [2.8, 2.6, -4]], at: [[0, 1.2, 3]], start: () => { ui.subtitle(LN.w4[2], LN.w4[3], LN.w4[1]); } }], sKhal.j.g, () => { const m = getMoor(); if (m && !m.release) m.release = true; go(2); })); }
      else if (q.step === 2) { const T = 80, left = T - q.t; tgt = null; if (!busy) ui.objective('Keep watch while the bawalis cut golpata', 'They\u2019re back in ' + fmtT(Math.max(0, left)) + (q.tg === 1 ? ' · press H to shout!' : ''), null);
        if (q.t > 28 && !q.tg) { q.tg = 1; q.tgT = q.t; sayNow(SAY.tiger, 6); sfx.roar ? sfx.roar() : sfx.hiss && sfx.hiss(); }
        if (q.tg === 1 && q.t - q.tgT > 9) { q.tg = 3; q.hurt = 1; sayNow(SAY.hurt, 4.5); q.t = Math.max(q.t, T - 6); }
        if (left <= 0) { go(3); sayNow([LN.w6[2], LN.w6[3], LN.w6[1]], 4); q.exit = 110; } }
      else if (q.step === 3) { q.exit -= dt; obj('Get out of the khal before the ebb strands you', P.mouth, 'water falling · ' + fmtT(Math.max(0, q.exit)));
        if (Math.hypot(mx - P.mouth[0], mz - P.mouth[1]) < 30) go(4); else if (q.exit <= 0) return res.fail('The khal ran dry', 'The boat sat in the mud until the next tide. The golpata was late and the bawalis lost a day.'); }
      else if (q.step === 4) moorAt(sBaw, 'Bring the bawalis and the golpata home', P.bawali, () => { sBaw.fs.forEach(f => f.visible = true); scene2(sBaw, [[LN.w7, 0]], () => res.pass(q.hurt ? 700 : q.pay, 'Golpata brought home', q.hurt ? 'The tiger chased the bawalis off early, so the load was light. Shout sooner next time (H).' : 'Every bundle home before the ebb, and the tiger sent packing.')); });
    } else if (q.id === 'guard') {
      if (q.step === 0) moorAt(sCamp, 'Report to the forest camp', P.camp, () => scene2(sCamp, [[LN.g1, 0], [LN.g2], [LN.g3, 0]], () => { sCamp.fs[0].visible = false; go(1); }));
      else if (q.step === 1) { obj('Patrol the east khal', P.cp1); if (Math.hypot(mx - P.cp1[0], mz - P.cp1[1]) < 28) { sayNow(SAY.cp1); go(2); } }
      else if (q.step === 2) { obj('Patrol the west khal', P.cp2); if (Math.hypot(mx - P.cp2[0], mz - P.cp2[1]) < 30) { sayNow(SAY.snare, 4.5); go(3); } }
      else if (q.step === 3) { tgt = null; if (q.t > 3 && !poach.g.visible) { place(poach, P.pstart[0], P.pstart[1], 0); poach.g.visible = true; sayNow(SAY.pboat, 4.5); }
        if (snareG.visible && q.t > 2) snareG.visible = false; if (poach.g.visible) { q.follow = 0; go(4); } }
      else if (q.step === 4) { const F = field(P.pend), nxt = stepOn(F, poach.x, poach.z, 8), d = Math.hypot(mx - poach.x, mz - poach.z);
        const want = d < 40 ? 5.4 : d > 110 ? 2.2 : 4.2; poach.spd += (want - poach.spd) * Math.min(1, dt); if (nxt) moveTo(poach, nxt[0], nxt[1], poach.spd, dt); tgt = [poach.x, poach.z];
        if (d < 70) q.follow += dt; else if (d > 90 && q.t - lastSay > 8) { lastSay = q.t; sayNow(SAY.close, 3); }
        if (!busy) ui.objective('Follow the poachers\u2019 boat so the guard can read its number', Math.round(d) + ' m away · ' + Math.min(100, Math.round(q.follow / 25 * 100)) + '%', null);
        if (q.follow >= 25) { sayNow(SAY.gotit, 4); poach.g.visible = false; go(5); } else if (d > 220 || (!nxt && q.t > 5 && d > 60)) { poach.g.visible = false; return res.fail('The poachers got away', 'Stay within 70 m of their boat. The engine (Shift) helps you catch up.'); } }
      else if (q.step === 5) moorAt(sCamp, 'Take the guard back to camp', P.camp, () => { sCamp.fs[0].visible = true; scene2(sCamp, [[LN.g8, 0]], () => res.pass(q.pay, 'Patrol done, poachers reported', 'The snare is gone and the poachers\u2019 boat number is with the forest office.')); });
    } else if (q.id === 'block') {
      if (q.step === 0) moorAt(sFish, 'Collect the shutki at the jele camp', P.fish, () => scene2(sFish, [[LN.f1, 0], [LN.f2, 1], [LN.f3], [LN.f4, 0]], () => { go(1); setupBlock(); }));
      else if (q.step >= 1 && q.step <= 2) { if (!dak[0].g.visible) setupBlock(); const lampOn = !res.lampOff(), eng = res.engine(); let near = 1e9;
        for (const D of dak) { const d = Math.hypot(mx - D.x, mz - D.z); near = Math.min(near, d); if (D.beam) D.beam.rotation.z = Math.sin(env.t * 0.6 + D.ph) * 0.5; }
        if (q.step === 1) { const R = (lampOn ? 85 : 30) + (eng ? 45 : 0); if (near < R) { go(2); sayNow(SAY.seen, 3); sfx.duck && sfx.duck(0.4, 2); } }
        else { for (const D of dak) { const d = Math.hypot(mx - D.x, mz - D.z); if (d < 220) moveTo(D, mx, mz, 6.4, dt); }
          if (near < 7) { go(5); setupCaught(B, res); return; } if (near > 170 && q.t > 4) { sayNow(SAY.lost, 3); for (const D of dak) place(D, D.hx, D.hz, D.psi); go(1); } }
        res.setAlarm(q.step === 2 ? { lamp: lampOn, eng: !eng } : near < 160 && lampOn ? { lamp: true } : null);
        moorAt({ j: C.bazarJ(), len: 6, fs: [] }, q.step === 2 ? 'Dakaits! Lantern out, engine, lose them!' : 'Take the shutki to Modhu Bazar, past Monir\u2019s boats', P.bazar, () => { for (const D of dak) D.g.visible = false; res.setAlarm(null); C.bazarScene(LN.f5, () => res.pass(q.pay, 'Shutki delivered past the blockade', 'Monir\u2019s boats never saw a thing.')); });
        if (q.step === 2 && !busy) ui.objective('Dakaits! Lantern out (L), engine (Shift), lose them!', Math.round(near) + ' m behind you', null); }
    } else if (q.id === 'lost') {
      clueG[0].visible = q.step >= 1; clueG[1].visible = q.step >= 2; sKash.g.visible = q.step === 3; if (q.step === 3) sKash.f.visible = true;
      if (q.step === 0) moorAt(sFish, 'Go to the jele camp: a fisherman is missing', P.fish, () => scene2(sFish, [[LN.l1, 0], [LN.l2], [LN.l3, 0]], () => go(1)));
      else if (q.step === 1) { obj('Search the khals for Kashem\u2019s net floats', P.clue1, 'look for orange floats'); if (Math.hypot(mx - P.clue1[0], mz - P.clue1[1]) < 32) { sayNow(SAY.float1, 4); go(2); } }
      else if (q.step === 2) { obj('Follow the khal further in', P.clue2); if (Math.hypot(mx - P.clue2[0], mz - P.clue2[1]) < 34) { sayNow(SAY.gamcha, 4); go(3); q.callT = 3; } }
      else if (q.step === 3) { const kp = sKash.g.getWorldPosition(new V3()), d = Math.hypot(B.x - kp.x, B.z - kp.z); obj('Follow Kashem\u2019s calls', P.kashem, d < 120 ? 'he\u2019s close' : 'listen');
        if (!busy && (q.callT -= dt) <= 0) { q.callT = 8 + Math.random() * 3; q.callK = (q.callK || 0) + 1; sayNow(q.callK % 3 === 0 ? SAY.shout2 : d < 260 ? SAY.call : SAY.callFar, 3); }
        if (!busy && d < 24) { const f = sKash.f; faceBoat([f], sKash.g); sfx.scene && sfx.scene('relief');
          runScene([{ dur: 3.6, cam: [[7, 3.2, -9], [5, 2.4, -6.5]], at: [[0, 0.8, 0]] }, faceShot(f, LN.l4, 4.2), majhiShot(LN.l5, 2.8, headOf(f))], sKash.g, () => { f.visible = false; go(4); }); } }
      else if (q.step === 4) moorAt(sFish, 'Bring Kashem home to the jele camp', P.fish, () => scene2(sFish, [[LN.l6, 0]], () => res.pass(q.pay, 'Kashem brought home alive', S.t < 420 ? 'Home before his family lost hope. The jele will remember your boat.' : 'Home at last. The whole camp waited up on the bank.')));
    } else if (q.id === 'shrine') {
      if (q.step === 0) { if (q.t < 0.3) sPilg.fs.forEach(f => { sPilg.g.add(f); f.visible = true; }); moorAt(sPilg, 'Pick up the pilgrims at the village ghat', P.pilg, () => scene2(sPilg, [[LN.o1, 0], [LN.o2]], () => { sPilg.fs.forEach(f => f.visible = false); go(1); })); }
      else if (q.step === 1) { if (!bonbibi.g) makeBb();
        moorAt(sThaan, 'Row the pilgrims to Bonbibi\u2019s thaan', P.thaan, () => { sPilg.fs.forEach(f => { sThaan.g.add(f); f.visible = true; }); shrineScene(() => { sPilg.fs.forEach(f => f.visible = false); go(2); }); }); }
      else if (q.step === 2) moorAt(sPilg, 'Take the pilgrims home', P.pilg, () => { sPilg.fs.forEach(f => { sPilg.g.add(f); f.visible = true; }); scene2(sPilg, [], () => res.pass(q.pay, 'The offering is made', 'Bonbibi showed herself at the thaan. The jungle will be kind to this family.')); });
      if (bonbibi.g && bonbibi.op > 0) { bonbibi.lg.material.opacity = bonbibi.op * (0.85 + 0.15 * Math.sin(env.t * 9)); if (bonbibi.fx && bonbibi.div > 0) bonbibi.fx.tick(dt, env.t); if (bonbibi.R && bonbibi.R.mix) bonbibi.R.mix.update(dt); /* her idle and walk play (she is not in the mission's cast list) */ if (bonbibi.R && bonbibi.R.g) bonbibi.R.g.position.y = bonbibi.lift + Math.sin(env.t * 1.3) * 0.04 * bonbibi.div; const dr = bonbibi.deer; if (dr) { dr.tail.rotation.z = Math.sin(env.t * 5) * 0.15; dr.head.rotation.x = Math.sin(env.t * 0.9) * 0.05; dr.neck.rotation.x = -0.15 + Math.sin(env.t * 0.6) * 0.04; const wk = bonbibi.walk || 0; dr.legs.forEach((L, i) => { L.rotation.x = Math.sin(env.t * 7.5 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.42 * wk; }); } }
    } else if (q.id === 'ransom') {
      if (q.step === 0) moorAt(sFish, 'Go to the jele camp: Monir has taken a fisherman', P.fish, () => scene2(sFish, [[LN.r1, 0], [LN.r2], [LN.r3, 0]], () => { go(1); setupRansom(); }));
      else if (q.step === 1) { if (!dak[0].g.visible) setupRansom(); const lampOn = !res.lampOff(), eng = res.engine(), D = dak[0], dG = Math.hypot(mx - D.x, mz - D.z), dC = Math.hypot(mx - poach.x, mz - poach.z);
        for (const d of dak) if (d.beam) d.beam.rotation.z = Math.sin(env.t * 0.5 + d.ph) * 0.4;
        obj(lampOn ? 'Take the ransom to Monir\u2019s boat' : 'Lantern out: slip past Monir\u2019s boat to Jamal', lampOn ? [D.x, D.z] : [poach.x, poach.z], lampOn ? 'or put the lantern out (L) and steal him back' : 'keep 30 m clear, no engine');
        if (!busy) { if (lampOn && dG < 26) runScene([faceShot(D.fs[0], LN.r4, 4.2), majhiShot(null, 2.2, headOf(D.fs[0]))], D.g, () => { q.paid = 1; poach.fs[0].visible = false; go(3); });
          else if ((!lampOn && dG < (eng ? 80 : 26)) || (lampOn && dC < 14)) { sayNow(SAY.rseen, 3); go(5); ransomCaught(res); return; }
          else if (!lampOn && dC < 9) runScene([faceShot(poach.fs[0], LN.r5, 3.8)], poach.g, () => { poach.fs[0].visible = false; go(2); }); } }
      else if (q.step === 2) { let near = 1e9; for (const d of dak) near = Math.min(near, Math.hypot(mx - d.x, mz - d.z));
        if (q.t < 7) obj('Slip away with Jamal before they notice', P.fish);
        else { if (!q.ch) { q.ch = 1; sayNow(SAY.rseen, 3); sfx.duck && sfx.duck(0.4, 2); } for (const d of dak) moveTo(d, mx, mz, 6.4, dt); res.setAlarm({ lamp: !res.lampOff(), eng: !res.engine() }); tgt = P.fish;
          if (!busy) ui.objective('Dakaits! Engine (Shift), lose them!', Math.round(near) + ' m behind you', null);
          if (near < 7) { go(5); ransomCaught(res); return; } if (near > 170 && q.t > 14) { sayNow(SAY.lost, 3); for (const d of dak) d.g.visible = false; res.setAlarm(null); go(3); } } }
      else if (q.step === 3) moorAt(sFish, 'Bring Jamal home to the jele camp', P.fish, () => { for (const d of dak) d.g.visible = false; poach.g.visible = false; res.setAlarm(null); scene2(sFish, [[LN.r6, 0]], () => res.pass(q.paid ? 500 : q.pay, q.paid ? 'Jamal ransomed and home' : 'Jamal freed, the ransom saved', q.paid ? 'Monir kept the five thousand. Next time try it with the lantern out.' : 'Not a taka paid. The camp keeps its season\u2019s money, and Monir is furious.')); });
    } else if (q.id === 'crab') {
      for (const T of traps) T.g.visible = q.step === 1 && !T.got;
      if (q.step === 0) { if (q.t < 0.3) sBaw.fs.forEach(f => f.visible = true); moorAt(sBaw, 'Meet the crab catcher at the village ghat', P.bawali, () => scene2(sBaw, [[LN.k1, 0], [LN.k2]], () => { traps.forEach(T => T.got = false); q.n = 0; q.left = 360; go(1); })); }
      else if (q.step === 1) { if (q.left == null) { q.left = 360; q.n = q.n || 0; } q.left -= dt; let best = null, bd = 1e9; for (const T of traps) { if (T.got) continue; const d = Math.hypot(mx - T.pt[0], mz - T.pt[1]); if (d < bd) { bd = d; best = T; } }
        if (best) obj('Lift the crab traps before the flood: ' + q.n + ' of ' + traps.length, best.pt, 'flood in ' + fmtT(Math.max(0, q.left)));
        if (best && bd < 9 && spd < 2.2) { best.got = true; q.n++; sayNow(SAY.trap, 2.2); showCargo(); sfx.coin && sfx.coin(1); }
        if (!best || q.left <= 0) { if (q.left <= 0) sayNow(SAY.flood, 3.5); go(2); } }
      else if (q.step === 2) moorAt(sBaw, q.n ? 'Bring the traps back to the ghat' : 'The flood has covered the traps: go back', P.bawali, () => { sBaw.fs.forEach(f => f.visible = true); const n = q.n || 0, all = n === traps.length; if (!n) return res.fail('No traps lifted', 'The flood covered every trap. Slow down beside a stake (under 8 km/h) and the trap comes up.');
        scene2(sBaw, [[LN.k3, 0]], () => res.pass(n * 250, n + ' of ' + traps.length + ' crab traps brought in', all ? 'Every trap up before the flood. The catcher will send for you again.' : 'The flood took the rest. The engine (Shift) saves time on the open river.')); });
    }
  }
  // Bonbibi for the offering: the Meshy figure (her face photo) with a warm glow, faded in at the thaan
  function makeBb() { const g = new THREE.Group(), mats = []; const R = window.castClone && window.castClone('bonbibi');
    const glowUp = (root, list) => root.traverse(o => { if (o.isMesh) { const m = o.material; m.transparent = true; m.opacity = 0; m.fog = false; m.emissive = new THREE.Color('#ffd9a0'); m.emissiveMap = m.map; m.emissiveIntensity = 0.5; m.needsUpdate = true; list.push(m); o.castShadow = false; } });
    if (R) { R.g.rotation.y = Math.PI; g.add(R.g); R.play && R.play('idle', 0); glowUp(R.g, mats); const W = window.warmObj && window.castClone('bonbibi'); if (W) { glowUp(W.g, []); window.warmObj(W.g); } } // warmObj takes a throwaway copy (it keeps it behind the camera for a few frames)
    else { const m = new THREE.MeshStandardMaterial({ color: '#f6ecd6', emissive: '#ffcf86', emissiveIntensity: 1.1, transparent: true, opacity: 0, fog: false }); mats.push(m); const b = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.5, 14), m); b.position.y = 0.75; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 9), m); h.position.y = 1.6; g.add(h); }
    const ss = (size, col) => { const m = new THREE.SpriteMaterial({ map: C.glowTex || null, color: col, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 }); const sp = new THREE.Sprite(m); sp.scale.setScalar(size); g.add(sp); return sp; };
    const aura = ss(6, '#ffe2ad'); aura.position.y = 0.95; const lg = ss(1.4, '#ffcf80'); lg.position.set(0.3, 1.4, 0.35);
    // Dec 22 (Shawon): a deer with Bonbibi. A chital stag stands at her side, glowing with her, and lifts its head to her
    let deer = null; if (window.makeChital) { deer = window.makeChital(true); deer.g.traverse(o => { if (o.isMesh) { const m = o.material.clone(); m.transparent = true; m.opacity = 0; m.fog = false; if ('emissive' in m) { m.emissive = new THREE.Color('#ffd9a0'); m.emissiveIntensity = 0.25; if (m.map) m.emissiveMap = m.map; } o.material = m; mats.push(m); o.castShadow = false; } });
      deer.g.position.set(1.05, 0, -0.15); deer.g.rotation.y = 0.25; deer.g.scale.multiplyScalar(0.85); deer.neck.rotation.x = -0.1; deer.head.rotation.y = 0.35; g.add(deer.g); }
    const fx = mkBbFx(); g.add(fx.g); if (window.warmObj) window.warmObj(mkBbFx().g); // warm the new shaders on a throwaway copy so the reveal does not stall
    g.traverse(o => o.userData.noGround = true); sThaanFig.g.add(g); g.position.set(1.5, 0, 2.2); g.visible = false;
    Object.assign(bonbibi, { g, mats, aura, lg, R, op: 0, fx, div: 0, lift: 0, deer }); }
  // Dec 22 (Shawon: "Bonbibi visible properly in a heavenly way for at least 6-7 seconds that will feel divine"):
  // a shaft of light from the canopy, a halo behind her head, a glowing ring at her feet and golden motes rising round her
  function mkBbFx() { const g = new THREE.Group(), add = m => { m.blending = THREE.AdditiveBlending; m.transparent = true; m.depthWrite = false; m.fog = false; m.opacity = 0; return m; };
    const cv = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const shaftT = cv(128, (x, n) => { const gr = x.createLinearGradient(0, 0, 0, n); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.35, 'rgba(255,236,190,.55)'); gr.addColorStop(0.92, 'rgba(255,220,160,.9)'); gr.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, n, n);
      const h = x.createLinearGradient(0, 0, n, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = h; x.fillRect(0, 0, n, n); });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.5, 16, 24, 1, true), add(new THREE.MeshBasicMaterial({ map: shaftT, color: '#ffe6b8', side: THREE.DoubleSide }))); shaft.position.y = 7.6; g.add(shaft);
    const ringT = cv(256, (x, n) => { const c = n / 2; for (let k = 0; k < 48; k++) { const a = k / 48 * 6.283, l = k % 2 ? 0.34 : 0.46; x.strokeStyle = `rgba(255,226,160,${k % 2 ? 0.35 : 0.6})`; x.lineWidth = k % 2 ? 1.5 : 2.5; x.beginPath(); x.moveTo(c + Math.cos(a) * c * 0.2, c + Math.sin(a) * c * 0.2); x.lineTo(c + Math.cos(a) * c * l * 2, c + Math.sin(a) * c * l * 2); x.stroke(); }
      const gr = x.createRadialGradient(c, c, c * 0.3, c, c, c * 0.62); gr.addColorStop(0, 'rgba(255,230,170,0)'); gr.addColorStop(0.55, 'rgba(255,236,190,.95)'); gr.addColorStop(0.7, 'rgba(255,214,140,.4)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gr; x.beginPath(); x.arc(c, c, c * 0.62, 0, 6.283); x.fill(); });
    const halo = new THREE.Sprite(add(new THREE.SpriteMaterial({ map: ringT, color: '#ffe2a8' }))); halo.scale.setScalar(1.25); halo.position.set(0, 1.5, 0.32); g.add(halo);
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2), add(new THREE.MeshBasicMaterial({ map: ringT, color: '#ffd98f' }))); disc.position.y = 0.03; g.add(disc);
    const N = 160, pos = new Float32Array(N * 3), sd = []; for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, r = 0.3 + Math.random() * 1.3; sd.push([a, r, Math.random() * 3.2, 0.25 + Math.random() * 0.5]); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const motes = new THREE.Points(pg, add(new THREE.PointsMaterial({ map: C.glowTex || null, color: '#ffd889', size: 0.11, sizeAttenuation: true }))); motes.frustumCulled = false; g.add(motes);
    const tick = (dt, t) => { for (let i = 0; i < N; i++) { const s = sd[i]; s[2] = (s[2] + dt * s[3]) % 3.2; const a = s[0] + t * 0.25; pos[i * 3] = Math.cos(a) * s[1]; pos[i * 3 + 1] = s[2]; pos[i * 3 + 2] = Math.sin(a) * s[1]; } pg.attributes.position.needsUpdate = true;
      halo.material.rotation = t * 0.15; disc.rotation.y = -t * 0.2; };
    tick(0, 0); return { g, shaft, halo, disc, motes, tick }; }
  // how strongly the light is on her: d 0..1 (shaft, halo, ring, motes), plus her own glow
  const setDiv = d => { const f = bonbibi.fx; if (!f) return; bonbibi.div = d; f.shaft.material.opacity = 0.42 * d; f.halo.material.opacity = 0.95 * d; f.disc.material.opacity = 0.75 * d; f.motes.material.opacity = d; for (const m of bonbibi.mats) if (m.emissive && m.emissiveMap) m.emissiveIntensity = (m.userData.e0 ?? (m.userData.e0 = m.emissiveIntensity)) + 0.45 * d; };
  // turn her to face the boat (her model looks down her group's -z)
  const bbFaceBoat = () => { const b = getB ? getB() : null, g = bonbibi.g; if (!b || !g || !g.parent) return; g.parent.updateMatrixWorld(true); const L = g.parent.worldToLocal(new THREE.Vector3(b.x, 0, b.z)); g.rotation.y = Math.atan2(L.x - g.position.x, L.z - g.position.z) + Math.PI; };
  // Dec 22 (Shawon: "Bonbibi can come walking with the deer and go away walking and vanish"): she walks a path in her shrine's space, facing the way she goes
  const bbDir = () => { const b = getB ? getB() : null, g = bonbibi.g; g.parent.updateMatrixWorld(true); const L = g.parent.worldToLocal(new THREE.Vector3(b.x, 0, b.z)); const dx = L.x - bonbibi.home.x, dz = L.z - bonbibi.home.z, d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; };
  const bbPath = (a, b, u) => { const g = bonbibi.g, e = u * u * (3 - 2 * u) * 0.35 + u * 0.65; g.position.set(a[0] + (b[0] - a[0]) * e, 0, a[1] + (b[1] - a[1]) * e); const want = Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI; let da = want - g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); g.rotation.y += da * Math.min(1, 0.12 + u * 2); };
  const bbAnim = k => { const R = bonbibi.R; if (R && R.play) R.play(k, 0.5); bonbibi.walk = k === 'walking' ? 1 : 0; };
  const setBb = o => { bonbibi.op = o; for (const m of bonbibi.mats) m.opacity = o; bonbibi.aura.material.opacity = o * 0.5; bonbibi.lg.material.opacity = o; bonbibi.g.visible = o > 0.005; };
  function shrineScene(fin) { const st = sThaan, len = st.len, s = getMoor() ? getMoor().side : 1; faceBoat(st.fs, st.g); const gp = st.fs[0];
    // the pilgrims turn to face the shrine while they pray
    const toShrine = () => st.fs.forEach(f => { f.rotation.y = Math.atan2(0 - f.position.x, 3.4 - f.position.z); });
    const bbAt = () => bonbibi.g.getWorldPosition(new V3()).add(_up);
    // camera spots in front of her: dist ahead along the way she faces, at height h, a little to the side
    const bbFw = () => { const q = bonbibi.g.getWorldQuaternion(new THREE.Quaternion()), f = new V3(0, 0, -1).applyQuaternion(q); f.y = 0; return f.normalize(); };
    const bbCam = (dist, h, side) => () => { const p = bonbibi.g.getWorldPosition(new V3()), f = bbFw(); return p.add(f.clone().multiplyScalar(dist)).add(new V3(-f.z, 0, f.x).multiplyScalar(side * dist)).add(new V3(0, h, 0)); };
    // a camera spot fixed by her shrine place: dist toward the boat from where she stood, a little to the side (for watching her walk away)
    const bbHome = (dist, h, side) => () => { const [fx, fz] = bbDir(), hm = bonbibi.home, L = new V3(hm.x + fx * dist - fz * side * dist, h, hm.z + fz * dist + fx * side * dist); return bonbibi.g.parent.localToWorld(L); };
    const bbPt = h => () => bonbibi.g.getWorldPosition(new V3()).add(new V3(0, h + (bonbibi.lift || 0), 0));
    const shots = [{ dur: 4.4, cam: [[s * 9, 3.2, -len - 9], [s * 6, 2.6, -len - 6]], at: [[0, 2.0, 3]], start: () => { sfx.scene && sfx.scene('calm'); toShrine(); } },
      faceShot(gp, LN.o3, 4.2), { dur: 2.6, cam: [[s * 2.2, 2.6, -len + 0.4], [s * 2.0, 2.5, -len + 1.0]], at: [[0, 1.6, 5]], start: toShrine },
      // she appears: the light comes down first, then she forms inside it and rises a hand's breadth off the ground
      // she comes walking out of the forest with the deer, inside the light, and stops facing the boat
      { dur: 6.4, cam: [bbCam(5.2, 1.1, 0.45), bbCam(3.6, 1.0, 0.3)], at: [bbPt(1.0), bbPt(1.2)], start: () => { if (!bonbibi.g || (!bonbibi.R && window.castClone && window.castClone('bonbibi'))) { if (bonbibi.g) bonbibi.g.removeFromParent(); makeBb(); }
          bonbibi.home = new V3(-s * 1.5, 0, 2.2); const [fx, fz] = bbDir(), sx = -fz * s, sz = fx * s; bonbibi.from = [bonbibi.home.x - fx * 3.2 + sx * 3.0, bonbibi.home.z - fz * 3.2 + sz * 3.0]; bonbibi.to = [bonbibi.home.x, bonbibi.home.z];
          bonbibi.g.position.set(bonbibi.from[0], 0, bonbibi.from[1]); bonbibi.g.rotation.y = Math.atan2(bonbibi.to[0] - bonbibi.from[0], bonbibi.to[1] - bonbibi.from[1]) + Math.PI; bonbibi.lift = 0; bbAnim('walking'); sfx.scene && sfx.scene('wonder'); sfx.bell && sfx.bell(0.8); },
        act: u => { setDiv(Math.min(1, u * 1.6)); setBb(Math.max(0, Math.min(1, u * 2.4))); const w = Math.min(1, u / 0.82); bbPath(bonbibi.from, bonbibi.to, w); if (u > 0.82 && bonbibi.walk) bbAnim('idle'); if (u > 0.82) { const g = bonbibi.g, r0 = g.rotation.y; bbFaceBoat(); const want = g.rotation.y; let da = want - r0; da = Math.atan2(Math.sin(da), Math.cos(da)); g.rotation.y = r0 + da * 0.08; } } },
      // the divine shot, 7.5 s: fully seen, the camera low and slowly closing from her whole figure to her face
      { dur: 7.5, cam: [bbCam(4.8, 0.55, 0.42), bbCam(2.2, 1.25, 0.12)], at: [bbPt(0.95), bbPt(1.5)], start: () => { setBb(1); bbAnim('idle'); bbFaceBoat(); setTimeout(() => sfx.bell && sfx.bell(1), 400); setTimeout(() => sfx.bell && sfx.bell(0.7), 3200); }, act: u => { setDiv(1); setBb(1); bonbibi.lift = 0.12 * Math.min(1, u * 1.5); } },
      majhiShot(LN.o4, 3.0, bbAt),
      // she turns and walks back into the forest with the deer; the light lifts and she fades into the trees
      { dur: 6.5, cam: [bbHome(2.6, 1.5, 0.5), bbHome(3.2, 1.7, 0.6)], at: [bbPt(1.1)], start: () => { const [fx, fz] = bbDir(), sx = -fz * s, sz = fx * s, h = bonbibi.home; bonbibi.from = [bonbibi.g.position.x, bonbibi.g.position.z]; bonbibi.to = [h.x - fx * 4.2 - sx * 2.6, h.z - fz * 4.2 - sz * 2.6]; bbAnim('walking'); },
        act: u => { bonbibi.lift = 0.12 * Math.max(0, 1 - u * 5); bbPath(bonbibi.from, bonbibi.to, Math.min(1, u * 1.05)); setBb(1 - Math.max(0, Math.min(1, (u - 0.4) / 0.5))); setDiv(Math.max(0, 1 - u * 1.2)); } },
      faceShot(gp, LN.o5, 3.8)];
    runScene(shots, st.j.g, () => { setBb(0); setDiv(0); bonbibi.lift = 0; bbAnim('idle'); const m = getMoor(); if (m && !m.release) m.release = true; fin(); }); }
  const _up = new THREE.Vector3(0, 1.1, 0);
  function setupBlock() { const F = field(P.bazar), d0 = F(...P.fish) ?? 2000; let x = P.fish[0], z = P.fish[1];
    for (let k = 0; k < 600; k++) { const n = stepOn(F, x, z, 6); if (!n) break; x = n[0]; z = n[1]; if ((F(x, z) ?? 0) < d0 * 0.5) break; }
    const n2 = stepOn(F, x, z, 30) || [x + 20, z]; const psi = Math.atan2(-(n2[0] - x), -(n2[1] - z));
    [[x, z], snap(n2[0], n2[1])].forEach(([px, pz], i) => { const D = dak[i]; place(D, px, pz, psi + Math.PI + (i ? 0.6 : -0.4)); D.hx = px; D.hz = pz; D.ph = i * 2; D.g.visible = true; }); }
  // Mission 7: Monir's boat lies against the bank on the way in, the second boat beside it, and Jamal sits tied in a dinghy at the end of the khal
  function setupRansom() { const F = field(P.fish); let x = P.hide[0], z = P.hide[1]; for (let k = 0; k < 9; k++) { const n = stepOn(F, x, z, 6); if (!n) break; x = n[0]; z = n[1]; }
    const [lx, lz] = L(x, z); let px = lx, pz = lz; for (let k = 0; k < 80 && bankD(px, pz) < -5; k++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; } const gx = px + OX, gz = pz + OZ, psi = Math.atan2(-(P.fish[0] - gx), -(P.fish[1] - gz));
    place(dak[0], gx, gz, psi); const s2 = snap(gx + Math.cos(psi) * 7, gz - Math.sin(psi) * 7); place(dak[1], s2[0], s2[1], psi + 0.5); dak.forEach((D, i) => { D.hx = D.x; D.hz = D.z; D.ph = i * 2; D.g.visible = true; });
    place(poach, P.hide[0], P.hide[1], psi + 1.2); poach.g.visible = true; poach.fs[0].visible = true; if (poach.fs[1]) poach.fs[1].visible = false; }
  function ransomCaught(res) { const D = dak[0], f = D.fs[0]; res.setAlarm(null);
    runScene([faceShot(f, LN.r7, 4), majhiShot(null, 2.2, headOf(f))], D.g, () => { for (const d of dak) d.g.visible = false; poach.g.visible = false; res.fail('Monir caught you', 'He took the ransom and kept Jamal. Lantern out, no engine, and stay well clear of his boat, or simply pay.'); }); }
  function setupCaught(B, res) { const D = dak[0], f = D.fs[0]; for (const d of dak) d.spd = 0; res.setAlarm(null);
    runScene([faceShot(f, LN.c1, 3.6), majhiShot(null, 2.2, headOf(f)), faceShot(f, LN.c2, 3.6)], D.g, () => { for (const d of dak) d.g.visible = false; res.fail('Monir\u2019s men took the shutki', 'Put the lantern out early, keep to the khals, and run on the engine the moment they see you.'); }); }
  function shout() { const q = S.q; if (!q || q.id !== 'wood' || q.step !== 2) return; sayNow(SAY.shout, 2.2); if (q.tg === 1) { q.tg = 2; setTimeout(() => sayNow(SAY.gone, 3.5), 2300); } }
  return { start, jumpFor, update, target, field, showCargo, shout, places: P, traps, _dbg: { makeBb, setDiv, bbFaceBoat, bonbibi, sThaan, sPilg, sKash, shrineScene, setBb, dak, poach, hw: (x, z) => MAP.hwAt(x, z) } };
}
