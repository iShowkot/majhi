// Dec 23 (Shawon): the crossing in Mission 12 is a rough journey. The storm shoves the boat, spins it or holds it back, lightning drops trees
// across the way so he has to steer round them, crocodiles come for the boat, and what people say changes all the way.
// quests.js calls step() on every frame of the crossing. What has already happened is kept in q (saved), so a map reload goes on from there.
import { logGeo } from './logs.js?v=220';

export const FEVER_SAY = {
  // gusts: said just before the wind hits, and true about where it comes from
  ngl: ['বাঁ দিক থাইকা দমকা আইতেছে! নিচু হইয়া বসেন!', 'A gust from the left! Sit low!', 'Majhi'],
  ngl2: ['বাঁ পাশে পানি সাদা হইয়া গেছে! ধইরা থাকেন!', 'The water’s gone white on the left! Hold on!', 'Majhi'],
  ngl3: ['বাঁ দিক দিয়া আবার আইতেছে! মাথা নামান!', 'From the left again! Heads down!', 'Majhi'],
  ngr: ['ডাইন দিক থাইকা বাতাস! নাও কাইত হইবো!', 'Wind from the right! She’s going to heel!', 'Majhi'],
  ngr2: ['ডাইনে দেখেন, গাছ নুইয়া পড়ছে! আইলো দমকা!', 'Look right, the trees are bending! Here it comes!', 'Majhi'],
  ngr3: ['ডাইনের বাতাসটা জোর বাড়ছে! কিনারা ধরেন!', 'That right-hand wind is getting up! Grab the side!', 'Majhi'],
  nsp: ['বাতাস ঘুরতেছে! নাওয়ের মাথা ঘুরায়া দিবো!', 'The wind is turning! It’ll swing the bow round!', 'Majhi'],
  nsp2: ['ঘূর্ণি বাতাস! হাল শক্ত কইরা ধরছি!', 'A whirlwind! I’ve got the helm!', 'Majhi'],
  nsp3: ['বাতাসের ঠিক নাই! নাও পাক খাইবো!', 'This wind’s gone wild! She’s going to spin!', 'Majhi'],
  nhd: ['উল্টা বাতাস! নাও পিছে ঠেলতেছে!', 'It’s against us now! It’s pushing us back!', 'Majhi'],
  nhd2: ['সামনে থাইকা ঢেউ! মাইয়াডারে চাইপা ধরেন!', 'Waves from ahead! Hold her tight!', 'Majhi'],
  nhd3: ['বাতাস মুখের উপর! জোরে বাইতে হইবো!', 'Wind right in my face! I’ll have to row hard!', 'Majhi'],
  nok: ['পার হইছি। আবার পথে ফিরি।', 'We’re through. Back on course.', 'Majhi'],
  nok2: ['গেছে দমকাটা। পানি উঠে নাই তো, আপা?', 'That one’s gone. No water in the boat, apa?', 'Majhi'],
  nok3: ['নাও ঘুইরা গেছিল। ঠিক আছে, চলতেছি।', 'She got turned round. All right, we’re moving.', 'Majhi'],
  nok4: ['কোন দিকে মুখ হইয়া গেল! আবার ঘুরাই।', 'Which way are we facing now! I’ll bring her round.', 'Majhi'],
  nok5: ['পথ ছাইড়া সইরা গেছি। ফিরা যাইতেছি।', 'We’ve been blown off our way. Going back to it.', 'Majhi'],
  // the talk on the way, in this order
  t1: ['কয়দিন ধইরা জ্বর, আপা?', 'How long has she had the fever, apa?', 'Majhi'],
  t2: ['তিন দিন। আইজ সন্ধ্যা থাইকা চোখ মেলে না।', 'Three days. Since this evening she won’t open her eyes.', 'Mother'],
  t3: ['মাইয়ার নাম কী?', 'What’s her name?', 'Majhi'],
  t4: ['ময়না। আমার একটাই মাইয়া।', 'Moyna. She’s my only one.', 'Mother'],
  t5: ['ময়না মা, আর একটু সবুর করো। আমি আছি।', 'Moyna, little one, just a bit longer. I’m here.', 'Majhi'],
  t6: ['মা… পানি খামু…', 'Ma… water…', 'Child'],
  t7: ['এই যে মা, একটু একটু কইরা খাও।', 'Here, my love. Little sips.', 'Mother'],
  t8: ['ওর বাপও এই গাঙে মাছ ধরতে গেছিল। আর ফিরে নাই।', 'Her father went fishing on this river too. He never came back.', 'Mother'],
  t9: ['এই গাঙ আমি চিনি, আপা। আইজ কাউরে নিতে দিমু না।', 'I know this river, apa. Tonight it takes no one.', 'Majhi'],
  // crocodiles
  nc1: ['কুমির! পানিতে দুইটা চোখ! হাত ভিতরে রাখেন!', 'Crocodile! Two eyes in the water! Keep your hands in!', 'Majhi'],
  nc2: ['আবার কুমির! নাওয়ের দিকেই আইতেছে!', 'Another one! It’s coming right at us!', 'Majhi'],
  nc3: ['ওই যে আরেকটা! ঝড়ে সব পাগল হইয়া গেছে!', 'There’s one more! The storm’s driven them mad!', 'Majhi'],
  ncm: ['আল্লাহ! নাওয়ের তলে কী বাড়ি মারলো?', 'God! What hit the bottom of the boat?', 'Mother'],
  ncm2: ['আবার বাড়ি দিলো! আল্লাহ, মাইয়াডারে বাঁচাও!', 'It hit us again! God, save my girl!', 'Mother'],
  nch: ['নাও উল্টায়া যাইবো! মাঝি ভাই!', 'We’ll go over! Majhi bhai!', 'Mother'],
  ncg: ['ভাগছে! বৈঠার বাড়ি খাইছে!', 'It’s off! It got a taste of the oar!', 'Majhi'],
  ncg2: ['গেছে। আর ভয় নাই, আপা।', 'It’s gone. No need to fear, apa.', 'Majhi'],
  // fallen trees
  ntl: ['গাছ পড়ছে! পথ বন্ধ! বাঁ দিক দিয়া ঘুইরা যাই!', 'A tree’s down! The way’s blocked! We’ll go round to the left!', 'Majhi'],
  ntr: ['গাছ পড়ছে! পথ বন্ধ! ডাইন দিক দিয়া ঘুইরা যাই!', 'A tree’s down! The way’s blocked! We’ll go round to the right!', 'Majhi'],
  ntg: ['পার হইছি! আল্লাহ বাঁচাইছে।', 'We’re past it! God saved us.', 'Majhi'],
  // the same news about the girl and the lantern, in other words
  mlamp2: ['আন্ধার! কিছু দেখি না, মাঝি ভাই!', 'It’s dark! I can’t see a thing, majhi bhai!', 'Mother'],
  mlamp3: ['বাতিটা আবার নিভছে! জ্বালান, ভাই!', 'The lantern’s gone again! Light it, bhai!', 'Mother'],
  mhot2: ['কপাল পুইড়া যাইতেছে! কাপড়টা ভিজান!', 'Her forehead is burning! Wet the cloth!', 'Mother'],
  mhot3: ['মাইয়াডা কাঁপতেছে! জলদি পানিপট্টি দেন!', 'She’s shivering! The cloth, quickly!', 'Mother'],
  mcool2: ['চোখ মেলছে… ময়না, মা আমার…', 'She opened her eyes… Moyna, my darling…', 'Mother'],
  mcool3: ['গা একটু নরম হইছে। আপনে মানুষ না, ফেরেশতা।', 'The heat’s easing. You’re no man, you’re an angel.', 'Mother']
};
// which lines tell the same news; one is not heard again before the others were
const POOL = { gl: ['ngl', 'ngl2', 'ngl3'], gr: ['ngr', 'ngr2', 'ngr3'], spin: ['nsp', 'nsp2', 'nsp3'], head: ['nhd', 'nhd2', 'nhd3'], ok: ['nok', 'nok2'], turned: ['nok3', 'nok4', 'nok5'], hit: ['ncm', 'ncm2'], croc: ['nc1', 'nc2', 'nc3'], gone: ['ncg', 'ncg2'], lamp: ['mlamp', 'mlamp2', 'mlamp3'], hot: ['mhot', 'mhot2', 'mhot3'], cool: ['mcool', 'mcool2', 'mcool3'] };
const TALK = [['t1', 't2'], ['t3', 't4'], ['t5'], ['t6', 't7'], ['t8', 't9']];
const CROC_T = 6.5, SLAPS = 3; // seconds beside the boat before it strikes; strokes that drive it off

export function makeFeverNight({ THREE, scene, glowTex, SAY, sayNow, vdur, ui, sfx, bankD, OX, OZ, gY, routeStep, save, keep }) {
  const V3 = THREE.Vector3, rnd = (a, b) => a + Math.random() * (b - a);
  let croc = null, tree = null, look = null, lookT = 0, sayT = 0, queue = [], gust = null, warn = null, gale = [0, 0], knock = 0, last = null;
  const rings = [], ringG = new THREE.RingGeometry(0.93, 1, 36).rotateX(-Math.PI / 2);
  const ring = (x, z, y) => { let r = rings.find(r => r.t >= 1.4); if (!r) { if (rings.length > 23) return; r = { m: new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: '#dfe6ea', transparent: true, depthWrite: false })) }; scene.add(r.m); rings.push(r); } r.t = 0; r.m.visible = true; r.m.position.set(x, y + 0.04, z); };
  const ringStep = dt => { for (const r of rings) { if (r.t >= 1.4) continue; r.t += dt; r.m.visible = r.t < 1.4; r.m.scale.setScalar(0.2 + r.t * 1.9); r.m.material.opacity = 0.34 * Math.max(0, 1 - r.t / 1.4); } };
  const say = (k, d = 3) => { sayNow(SAY[k], d); sayT = Math.max(d, vdur(SAY[k][3]) + 0.4); };
  // the next line of a pool: every line once before any is heard again
  const pick = (q, name) => { const P = POOL[name], U = q.said || (q.said = {}), used = U[name] || []; let left = P.filter(k => !used.includes(k)); if (!left.length) { left = P.filter(k => k !== used[used.length - 1]); U[name] = []; } const k = name === 'croc' || name === 'hit' || used.length < 1 ? left[0] : left[Math.floor(Math.random() * left.length)]; (U[name] = U[name] || []).push(k); return k; };
  const tell = (q, name, d) => { queue.length = 0; say(pick(q, name), d); };
  const focus = (x, y, z, t) => { look = new V3(x, y, z); lookT = t; };

  // ---------- the night's plan: two crocodiles and one tree always come, a third crocodile and a second tree only sometimes ----------
  const plan = () => { const e = [['croc', rnd(0.1, 0.16)], ['tree', rnd(0.29, 0.36)], ['croc', rnd(0.47, 0.53)]]; if (Math.random() < 0.6) e.push(['tree', rnd(0.64, 0.69)]); if (Math.random() < 0.6) e.push(['croc', rnd(0.79, 0.84)]); return e; };
  const ahead = (B, m) => { let p = [B.x + OX, B.z + OZ], pr = p; for (let k = 0; k < Math.ceil(m / 6); k++) { const n = routeStep(p[0], p[1]); if (!n) return null; pr = p; p = n; } return { x: p[0] - OX, z: p[1] - OZ, ux: (p[0] - pr[0]) / 6, uz: (p[1] - pr[1]) / 6 }; };

  // ---------- the crocodile ----------
  function crocStart(q, B, tide) { const a = ahead(B, 36), R = a && window.crocClone && (croc && croc.R || window.crocClone()); if (!R) return false;
    let x = a.x, z = a.z; const s = Math.random() < 0.5 ? 1 : -1; for (const [sg, o] of [[s, 5], [-s, 5], [s, 2], [-s, 2]]) { const px = a.x - a.uz * o * sg, pz = a.z + a.ux * o * sg; if (bankD(px, pz) < -2) { x = px; z = pz; break; } }
    if (!croc) { croc = { R, g: R.g }; const em = new THREE.MeshBasicMaterial({ color: '#ffcf5a', toneMapped: false }); // the eyes catch the light; a little light of its own keeps the body readable in the dark
      R.g.traverse(o => { if (o.isMesh && o.material.emissive) { o.material.emissive.set('#2a3123'); o.material.emissiveIntensity = 1; } });
      for (const sx of [-0.075, 0.075]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), em); e.position.set(sx, 0.19, -1.54); R.g.add(e); if (glowTex) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffc04a', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0.8 })); sp.scale.setScalar(0.55); sp.position.copy(e.position); R.g.add(sp); } }
      R.g.traverse(o => o.userData.noGround = true); scene.add(R.g); }
    Object.assign(croc, { mode: 'eyes', t: 0, at: 0, dep: 0, slaps: 0, bub: 0 }); croc.g.visible = true; croc.g.rotation.order = 'YXZ'; croc.g.rotation.set(0, Math.atan2(-(B.x - x), -(B.z - z)), 0); croc.g.position.set(x, tide + 0.08, z); croc.g.scale.setScalar(1.15);
    tell(q, 'croc', 3.2); sfx.hiss && sfx.hiss(0.9); ring(x, z, tide); focus(x, tide + 0.3, z, 2.6); return true; }
  function crocStep(dt, q, B, spd, tide, t) { const c = croc, g = c.g, p = g.position, dx = B.x - p.x, dz = B.z - p.z, dd = Math.hypot(dx, dz) || 1; c.t += dt; c.at += dt;
    const m = c.mode; c.R.pose(c.at, m === 'under' ? 0.32 : m === 'beside' ? 0.42 : m === 'gone' ? 0.35 : 0.08, m === 'under' ? 8 : m === 'beside' ? 9 : m === 'gone' ? 7 : 1.4, m === 'beside' ? 0.25 + 0.4 * Math.max(0, Math.sin(t * 3.4 + 0.5)) : 0);
    if (m === 'eyes') { p.y = tide + 0.08 + Math.sin(t * 1.3) * 0.02; if (dd < 22 || c.t > 5) { c.mode = 'under'; c.t = 0; g.rotation.x = g.rotation.z = 0; sfx.plop && sfx.plop(0.9); ring(p.x, p.z, tide); } }
    else if (m === 'under') { c.dep = Math.min(0.75, c.dep + dt * 0.7); p.y = tide - 0.12 - c.dep; const sp = Math.min(6.4, Math.max(3.8, spd + 1.6)); p.x += dx / dd * sp * dt; p.z += dz / dd * sp * dt; g.rotation.y = Math.atan2(-dx, -dz); // the engine can outrun it
      if ((c.bub -= dt) < 0) { c.bub = 0.28; ring(p.x + rnd(-0.3, 0.3), p.z + rnd(-0.3, 0.3), tide); if (Math.random() < 0.4) sfx.plop && sfx.plop(Math.max(0.1, 0.7 - dd / 40)); }
      if (dd < 3) { c.mode = 'beside'; c.t = 0; c.slaps = 0; c.side = (dx * Math.cos(B.psi) - dz * Math.sin(B.psi)) > 0 ? -1 : 1; sfx.bump && sfx.bump(1.1); sfx.splash && sfx.splash(1.1); sfx.bellow && sfx.bellow(0.8); B.r += 0.45 * c.side; B.vx *= 0.6; B.vz *= 0.6; B.roll += 0.1 * c.side; tell(q, 'hit', 2.6); }
      else if (c.t > 16 || dd > 60) { c.mode = 'gone'; c.t = 0; } }
    else if (m === 'beside') { const rx = Math.cos(B.psi), rz = -Math.sin(B.psi), fx = -Math.sin(B.psi), fz = -Math.cos(B.psi), k = Math.min(1, dt * 5), snap = Math.max(0, Math.sin(t * 3.4)), off = 3.5 - snap * 0.75, tx = B.x + rx * off * c.side + fx * 0.5, tz = B.z + rz * off * c.side + fz * 0.5; // it comes at the gunwale head first, jaws out of the water
      p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; p.y += (tide + 0.3 + snap * 0.22 - p.y) * k; g.rotation.set(0.2 + snap * 0.2, B.psi + 1.25 * c.side + Math.sin(t * 5) * 0.1, Math.sin(t * 7) * 0.1);
      const drag = Math.max(0, 1 - dt * 0.9); B.vx *= drag; B.vz *= drag; B.r += Math.sin(t * 3.1) * 0.5 * dt; B.roll += Math.sin(t * 6) * 0.12 * dt; if ((c.bub -= dt) < 0) { c.bub = 0.7; ring(p.x + rnd(-1, 1), p.z + rnd(-1, 1), tide); }
      window._watch = { label: 'Strike the water!', p: c.slaps / SLAPS, txt: c.slaps + '/' + SLAPS, hi: true };
      if (c.slaps >= SLAPS) { c.mode = 'gone'; c.t = 0; sfx.splash && sfx.splash(1.3); for (let i = 0; i < 4; i++) ring(p.x + rnd(-1, 1), p.z + rnd(-1, 1), tide); tell(q, 'gone', 2.8); }
      else if (c.t > CROC_T) { c.mode = 'gone'; c.t = 0; sfx.splash && sfx.splash(1.5); sfx.bump && sfx.bump(1.4); ui.flash && ui.flash(); B.vx -= rx * c.side * 2.6; B.vz -= rz * c.side * 2.6; B.r += 1.1 * c.side; B.roll -= 0.16 * c.side; q.fv = Math.min(0.97, q.fv + 0.09); queue.length = 0; say('nch', 3); } }
    else if (m === 'gone') { p.y -= dt * 0.8; p.x -= dx / dd * 2 * dt; p.z -= dz / dd * 2 * dt; if (c.t > 2.6) { c.mode = ''; g.visible = false; } } }

  // ---------- the tree: lightning strikes the bank ahead, it comes down across the near side of the river and he goes round its crown ----------
  function crownGeo(geo) { const P = [], I = [], N = []; let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, L = geo.userData.L;
    for (let c = 0; c < 26; c++) { const f = 0.52 + 0.5 * r(), a = r() * 6.283, o = (0.25 + r() * 1.05) * (1.15 - Math.abs(f - 0.75)), cx = L * f, cy = Math.cos(a) * o * 0.75, cz = Math.sin(a) * o;
      for (let k = 0; k < 34; k++) { const x = cx + (r() - 0.5) * 0.95, y = cy + (r() - 0.5) * 0.7, z = cz + (r() - 0.5) * 0.95, w = 0.045 + r() * 0.035, u = r() * 6.283, v = (r() - 0.5) * 2.2, ax = Math.cos(u) * Math.cos(v), ay = Math.sin(v), az = Math.sin(u) * Math.cos(v), bx = -Math.sin(u), bz = Math.cos(u), n = P.length / 3; // one pointed leaf
        P.push(x, y, z, x + ax * w * 1.4 + bx * w * 0.5, y + ay * w * 1.4, z + az * w * 1.4 + bz * w * 0.5, x + ax * w * 3, y + ay * w * 3, z + az * w * 3, x + ax * w * 1.4 - bx * w * 0.5, y + ay * w * 1.4, z + az * w * 1.4 - bz * w * 0.5); for (let j = 0; j < 4; j++) N.push(0, 0.8, 0.6); I.push(n, n + 1, n + 2, n, n + 2, n + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
  function treeMesh() { if (tree) return tree; const geo = logGeo(THREE, 2), g = new THREE.Group(), body = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: '#7a6854', emissive: '#2a241c' })), leaf = new THREE.Mesh(crownGeo(geo), new THREE.MeshLambertMaterial({ color: '#5d7f3e', emissive: '#16210f', side: THREE.DoubleSide }));
    g.add(body, leaf); g.traverse(o => { o.userData.noGround = true; o.frustumCulled = false; }); body.castShadow = true; g.visible = false; scene.add(g); if (window.warmObj) { const w = g.clone(); w.visible = true; window.warmObj(w); } return tree = { g, L: geo.userData.L, X: new V3(1, 0, 0), d: new V3(), fall: 1 }; }
  // the bank nearest to the way, at right angles to it; the trunk covers most of the width and always leaves at least 9 m
  function treeSpot(B) { const a = ahead(B, 66); if (!a || keep.some(k => Math.hypot(k[0] - a.x - OX, k[1] - a.z - OZ) < 60)) return null; // never across a jetty
    const far = sg => { for (let k = 0; k < 80; k++) if (bankD(a.x - a.uz * k * sg, a.z + a.ux * k * sg) > 0.4) return k; return 99; }, l = far(-1), r = far(1), w = l + r; if (w < 20 || w > 74) return null;
    const sg = l < r ? -1 : 1, k = Math.min(l, r) + 1, x = a.x - a.uz * k * sg, z = a.z + a.ux * k * sg, len = Math.min(26, w - 11, Math.max(12, Math.min(l, r) + 13)); if (len < 9) return null; // sg 1: it falls from the right bank, so the way round is on the left
    return [x + OX, z + OZ, a.uz * sg, -a.ux * sg, len, sg]; }
  function treePut(q) { const T = treeMesh(); T.on = q.tr; T.x = q.tr[0] - OX; T.z = q.tr[1] - OZ; T.dx = q.tr[2]; T.dz = q.tr[3]; T.len = q.tr[4]; T.y0 = Math.max(0.6, gY(T.x, T.z) + 0.35); T.g.scale.set(T.len / T.L, 2.5, 2.5); T.g.visible = true;
    window._block = { x: q.tr[0], z: q.tr[1], dx: T.dx, dz: T.dz, len: T.len }; } // the small map bends the way round it
  function treeStart(q, B) { const s = treeSpot(B); if (!s) return false; q.tr = s; treePut(q); tree.fall = 0; tree.said = 0; tree.t = 0; ui.bolt && ui.bolt(); sfx.thunder && sfx.thunder(1.7); focus(tree.x + tree.dx * tree.len * 0.4, 2.5, tree.z + tree.dz * tree.len * 0.4, 3.4); save(); return true; }
  function treeStep(dt, q, B, tide) { if (!q.tr) { if (tree && tree.on) treeHide(); return; } if (!tree || tree.on !== q.tr) { treePut(q); tree.fall = 1; tree.said = 1; }
    const T = tree; T.t = (T.t ?? 99) + dt; if (T.fall < 1) { const was = T.fall; T.fall = Math.min(1, T.fall + dt * (0.12 + T.fall * 1.1)); if (T.fall > 0.12 && !T.said) { T.said = 1; queue.length = 0; say(q.tr[5] < 0 ? 'ntr' : 'ntl', 3.6); sfx.creak && sfx.creak(1.4); }
      if (was < 1 && T.fall >= 1) { sfx.splash && sfx.splash(1.6); sfx.bump && sfx.bump(1.2); for (let i = 0; i < 9; i++) ring(T.x + T.dx * T.len * (0.3 + i * 0.08), T.z + T.dz * T.len * (0.3 + i * 0.08), tide); } }
    const lie = Math.atan2(tide - 0.1 - T.y0, T.len), an = Math.PI * 0.47 * (1 - T.fall) + lie * T.fall; T.g.position.set(T.x, T.y0, T.z); T.g.quaternion.setFromUnitVectors(T.X, T.d.set(T.dx * Math.cos(an), Math.sin(an), T.dz * Math.cos(an)));
    if (T.fall < 0.9) return;
    // it is solid: the hull is pushed off the trunk and off the crown, never through it
    knock -= dt; let w = null; const fx = -Math.sin(B.psi), fz = -Math.cos(B.psi);
    for (const a of [3.1, 1.6, 0, -1.6, -3.1]) { const px = B.x + fx * a, pz = B.z + fz * a, u = (px - T.x) * T.dx + (pz - T.z) * T.dz, c = Math.max(0, Math.min(T.len, u)), ox = px - T.x - T.dx * c, oz = pz - T.z - T.dz * c, d = Math.hypot(ox, oz) || 1e-3, R = c > T.len * 0.5 ? 2.0 : 1.15; if (d < R && (!w || R - d > w.pen)) w = { nx: ox / d, nz: oz / d, pen: R - d, lx: fx * a, lz: fz * a }; }
    if (w) { const p = Math.min(0.3, w.pen); B.x += w.nx * p; B.z += w.nz * p; const vn = (B.vx + B.r * w.lz) * w.nx + (B.vz - B.r * w.lx) * w.nz; if (vn < 0) { B.vx -= 1.15 * vn * w.nx; B.vz -= 1.15 * vn * w.nz; B.r += 0.3 * -vn * (w.lz * w.nx - w.lx * w.nz) / 3.6; B.r *= 0.9; if (vn < -0.7 && knock <= 0) { knock = 1.2; sfx.bump && sfx.bump(Math.min(1.3, -vn * 0.6)); sfx.rustle && sfx.rustle(0, 0.9); } } } }
  function treeHide() { tree.g.visible = false; tree.on = null; window._block = null; }

  // ---------- gusts: from the side, a whirl that swings the bow, or a headwind that holds the boat ----------
  function gustStep(dt, q, B, dark, res, calm) {
    if (gust) { const G = gust; G.t -= dt; const k = Math.min(1, G.t / 0.8, (G.T - G.t) / 0.4), rx = Math.cos(B.psi), rz = -Math.sin(B.psi), bx = Math.sin(B.psi), bz = Math.cos(B.psi); let gx, gz;
      if (G.kind === 'head') { gx = bx; gz = bz; B.vx += bx * 2.3 * k * dt; B.vz += bz * 2.3 * k * dt; B.pitch -= 0.1 * k * dt * Math.sin(G.t * 5); }
      else { gx = rx * G.s; gz = rz * G.s; const a = G.kind === 'spin' ? 1.6 : 3.8; B.vx += gx * a * k * dt; B.vz += gz * a * k * dt; B.r -= G.s * (G.kind === 'spin' ? 0.8 : 0.3) * k * dt; B.roll += -G.s * 0.45 * k * dt; }
      gale = [gx * k, gz * k]; if (G.t <= 0) { gust = null; if (sayT <= 0 && Math.abs(B.psi - G.psi) > 0.6) tell(q, 'turned', 2.8); else if (sayT <= 0 && Math.random() < 0.5) tell(q, 'ok', 2.8); } }
    else { gale = [gale[0] * Math.max(0, 1 - dt * 2), gale[1] * Math.max(0, 1 - dt * 2)];
      if (!calm && !warn) return; q.gu -= dt;
      if (q.gu < 3 && !warn) { const P = ['side', 'spin', 'head', 'side'].filter(k => k !== q.gk || k === 'side'), kind = P[Math.floor(Math.random() * P.length)], s = Math.random() < 0.5 ? -1 : 1; warn = { kind, s }; q.gk = kind; q.gu = 3; tell(q, kind === 'side' ? (s > 0 ? 'gl' : 'gr') : kind, 2.6); }
      if (warn && q.gu <= 0) { const T = warn.kind === 'head' ? 4.2 : 3; gust = { ...warn, t: T, T, psi: B.psi }; warn = null; q.gu = rnd(26, 42); ui.bolt && ui.bolt(); sfx.thunder && sfx.thunder(1.4); q.fv += 0.03; if (!dark) { res.setLamp(true); q.lm = 3.4; } save(); } } }

  function step(dt, { q, B, spd, env, res, left, dark }) { last = q; if (!q.ev) q.ev = plan(); if (!tree) treeMesh(); const p = 1 - left / q.d0, tide = env.tide; if (sayT > 0) sayT -= dt; if (lookT > 0 && (lookT -= dt) <= 0) look = null;
    ringStep(dt); treeStep(dt, q, B, tide); const crocOn = !!(croc && croc.mode);
    if (crocOn) crocStep(dt, q, B, spd, tide, env.t); // may end it: the tests below still use this frame's crocOn
    let nearTree = false; if (q.tr) { const F = q.trL ?? (q.trL = left - 66); nearTree = left > F - 14; if (!nearTree && !q.trP) { q.trP = 1; queue.length = 0; say('ntg', 2.8); } if (left < F - 120) { q.tr = null; q.trL = undefined; q.trP = 0; save(); } }
    // the next thing on the plan, when nothing else is going on
    const E = q.ev[0]; if (E && p > E[1] && !crocOn && !gust && !warn && !nearTree && left > 130) { if (p > E[1] + 0.12) { q.ev.shift(); save(); } else if ((q.et = (q.et || 0) - dt) <= 0) { q.et = 0.7; if (E[0] === 'croc' ? crocStart(q, B, tide) : !q.tr && treeStart(q, B)) { q.ev.shift(); q.gu = Math.max(q.gu, 9); save(); } } }
    gustStep(dt, q, B, dark, res, !crocOn && !nearTree && left > 90); window._gale = gale;
    // talk fills the quiet stretches
    if (sayT <= 0) { if (queue.length) say(queue.shift(), 3); else if (!crocOn && !gust && !warn && !nearTree && q.gu > 7 && (q.tk || 0) < TALK.length) { if ((q.tw = (q.tw ?? 6) - dt) <= 0) { q.tw = 13; queue = [...TALK[q.tk || 0]]; q.tk = (q.tk || 0) + 1; say(queue.shift(), 3); } } }
    const ask = croc && croc.mode === 'beside' ? null : gust && gust.kind === 'spin' ? (gust.s > 0 ? 'windA' : 'windD') : gust && gust.kind === 'head' ? 'windW' : nearTree && tree && tree.t > 1 && tree.t < 9 && !q.trP ? (q.tr[5] < 0 ? 'treeD' : 'treeA') : null; // the big instruction (prompt.js)
    return { ask, croc: !!(croc && croc.mode === 'beside'), tree: nearTree && tree && tree.fall >= 1 && !q.trP ? (q.tr[5] < 0 ? 'right' : 'left') : null, head: !!(gust && gust.kind === 'head'), danger: crocOn }; }
  // called on every frame the crossing is not running
  function idle() { if (!last) return; last = null; if (croc && croc.mode) { croc.mode = ''; croc.g.visible = false; } if (tree && tree.on) treeHide(); gust = warn = look = null; lookT = sayT = 0; queue = []; window._gale = null; for (const r of rings) { r.t = 9; r.m.visible = false; } }
  return { step, idle, tell: (q, n, d) => tell(q, n, d), line: (k, d) => { queue.length = 0; say(k, d); }, stroke() { if (croc && croc.mode === 'beside') { croc.slaps++; sfx.splash && sfx.splash(0.9); ring(croc.g.position.x, croc.g.position.z, croc.g.position.y); } }, get talking() { return sayT > 0; }, get look() { return look; }, get dbg() { return { croc, tree, gust, warn, queue }; } };
}
