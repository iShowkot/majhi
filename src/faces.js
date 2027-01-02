// Living faces (Dec 25, Shawon: "Face expression like, eye lids on off, facial muscle changes etc." and "Do it for all the characters").
// The people's models have painted faces that cannot move. When somebody comes near the camera, face.js builds a face that can, out of the model itself: lips that part over
// teeth and tongue, eyelids, brows, cheeks. It is made once per model, in a worker, and shared by everybody who wears that model; far away the plain model is drawn as before.
//   voice/talk.json   for every recorded line its mood and the mouth shapes in time with the words (tools/faces/talk.py makes it from the voices)
//   faces.say(id, audio, who)   a line begins; faces.speaker(root) says whose it is (a scene knows); without that the nearest fitting person says it
//   faces.chat(root, k)         chatter without a recording (life.js)
//   faces.expect(roots)         people about to be seen close: their faces are made ahead
// ?faces=0 switches all of it off
import { SHAPES } from './face.js?v=357';
import DATA from './facedata.js?v=357';
const N = SHAPES.length, S = Object.fromEntries(SHAPES.map((s, i) => [s, i])), MOUTH = [S.aa, S.e, S.i, S.o, S.u, S.cons, S.press];
// what a mood does to the face at full strength
const MOODS = { h: { smile: 0.6, browUp: 0.18 }, g: { smile: 0.28, browUp: 0.1, worry: 0.06 }, s: { sad: 0.55, worry: 0.6, blink: 0.14 }, w: { worry: 0.65, browUp: 0.2, sad: 0.12 }, f: { browUp: 0.8, worry: 0.5 }, a: { frown: 0.85, sad: 0.12 }, q: { browUp: 0.42, smile: 0.08 }, t: { frown: 0.25 } };
// how somebody looks who has a part to play (userData.life.role, see life.js), while nobody speaks
const ROLES = { sick: { worry: 0.5, sad: 0.35, blink: 0.42 }, mother: { worry: 0.55, sad: 0.15 }, mob: { frown: 0.8 }, help: { browUp: 0.6, worry: 0.6 }, bound: { worry: 0.6, sad: 0.2 }, tired: { sad: 0.25, blink: 0.25 }, guard: { frown: 0.15 }, sleep: { blink: 1 }, afraid: { worry: 0.85, browUp: 0.6, sad: 0.35 }, drunk: { blink: 0.34, smile: 0.16, sad: 0.12 }, pray: { blink: 0.55 } };
const WOMEN = new Set(['nani', 'mom', 'batik', 'sareew', 'bride', 'behula', 'bonbibi', 'dancer', 'purple', 'rabeya', 'maroon', 'kurta', 'yellow', 'didima', 'shawlw', 'burqa', 'hena', 'scarf', 'spicew']), SHE = /mother|nani|grandmother|woman|wife|bride|ratna|bonbibi|behula|daughter|girl|sister|দিদি|মা$/i, KID = /child|boy|dukhe|^son$|badal/i, KIDS = new Set(['kid', 'dukhe', 'boyb', 'boyt']);
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);

// one line of voice/talk.json: three signs a key: time since the last key (1/50 s, two signs in base 90 would be wasteful: longer waits are split), shape, strength 0-9
const LETTER = { a: S.aa, e: S.e, i: S.i, o: S.o, u: S.u, c: S.cons, p: S.press, '.': -1 };
export function readTrack([mood, str]) { const T = [], K = [], V = [], A = []; let t = 0;
  for (let i = 0; i + 2 < str.length; i += 3) { t += (str.charCodeAt(i) - 35) / 50; const c = str[i + 1], l = c.toLowerCase(); T.push(t); K.push(LETTER[l]); V.push((str.charCodeAt(i + 2) - 48) / 8); if (l !== c) A.push(t); }
  return { mood, T, K, V, A, end: t }; }

export function createFaces({ THREE, camera, boat, touch, warm }) {
  if (/[?&]faces=0/.test(location.search)) return { tick() {}, say() {}, speaker() {}, chat() {}, sing() {}, expect() {}, bare() {}, off: true };
  const FULL = new Map(), people = new Map(), made = new Map(), warmed = new Set(), _v = new THREE.Vector3(), LEAD = 0.03;
  let talk = null, worker, jobN = 0, busy = false, scanT = 0, now = 0, line = null, root = null, choir = null, expected = [], expectT = 0;
  fetch('voice/talk.json?v=357').then(r => r.json()).then(j => { talk = j; }).catch(e => console.warn('talk', e));
  const jobs = new Map();

  // ---------- making a face
  const raw = a => { const d = a.isInterleavedBufferAttribute ? a.data : a; return { a: d.array.slice(), n: a.count, s: a.itemSize, st: d.stride || a.itemSize, o: a.offset || 0, z: !!a.normalized }; }; // the numbers as they are stored; the worker unpacks them
  const plain = () => import('./face.js?v=357').then(M => (g, rest, p) => { try { return M.buildFace(M.unpack(g), rest, p); } catch (e) { console.warn('face', e); return null; } });
  function build(g, rest, p) { const A = g.attributes, d = { pos: raw(A.position), nor: raw(A.normal), uv: raw(A.uv), bones: raw(A.skinIndex), weights: raw(A.skinWeight), index: g.index.array.slice() };
    if (worker === undefined) { try { worker = new Worker(new URL('./faceworker.js?v=357', import.meta.url), { type: 'module' }); worker.onmessage = e => { const f = jobs.get(e.data.id); jobs.delete(e.data.id); f && f(e.data.f); };
      worker.onerror = () => { worker = null; for (const f of jobs.values()) f(undefined); jobs.clear(); }; } catch (e) { worker = null; } } // an old browser without module workers: made on the spot
    const here = () => plain().then(f => f(d, rest, p)); if (!worker) return here();
    return new Promise(ok => { jobs.set(++jobN, ok); worker.postMessage({ id: jobN, g: d, rest, p }); }).then(f => f === undefined ? here() : f); }
  const geoOf = (m, src) => { const g = new THREE.BufferGeometry(), at = (n, a, k) => a && g.setAttribute(n, new THREE.BufferAttribute(a, k)); at('position', m.pos, 3); at('normal', m.nor, 3); at('uv', m.uv, 2); at('color', m.color, 3); at('skinIndex', window._gpu ? Uint32Array.from(m.bones) : m.bones, 4); at('skinWeight', m.weights, 4);
    g.setIndex(new THREE.BufferAttribute(m.index, 1)); g.morphAttributes.position = m.morphs.map(a => new THREE.BufferAttribute(a, 3)); g.morphTargetsRelative = true; g.boundingBox = src.boundingBox; g.boundingSphere = src.boundingSphere; return g; };
  const innerMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.08 }); innerMat.name = 'mouth';
  function make(P) { const c = { n: P.n, st: 'wait', used: now, users: 0 }, d = DATA[P.n]; made.set(P.n, c); busy = true;
    build(P.full, d.r, d).then(f => { busy = false; if (!f) { c.st = 'bad'; return; }
      c.skin = geoOf(f.skin, P.full); c.inside = geoOf(f.inside, P.full); let w = FULL.get(P.full); if (!w) { w = new THREE.BufferGeometry(); for (const k in P.full.attributes) w.setAttribute(k, P.full.attributes[k]); w.setIndex(new THREE.BufferAttribute(f.without, 1)); w.boundingBox = P.full.boundingBox; w.boundingSphere = P.full.boundingSphere; FULL.set(P.full, w); } c.without = w; // kept: it borrows the model's own points
      c.st = 'ready'; c.used = now; }).catch(e => { busy = false; c.st = 'bad'; console.warn('face ' + P.n, e); }); }

  // ---------- putting it on and taking it off
  const meshesOf = (P, c) => { const m = P.mesh, W = P.w; const mk = (g, mat, shadow) => { const s = new THREE.SkinnedMesh(g, mat); s.bind(m.skeleton, m.bindMatrix); s.morphTargetInfluences = W; s.morphTargetDictionary = {}; s.frustumCulled = false; s.castShadow = shadow; s.receiveShadow = m.receiveShadow; s.layers.mask = m.layers.mask; s.renderOrder = m.renderOrder; s.userData.face = true; s.userData.noGround = m.userData.noGround; if (m.customDepthMaterial) s.customDepthMaterial = m.customDepthMaterial; return s; };
    return [mk(c.skin, m.material, m.castShadow), mk(c.inside, innerMat, false)]; };
  function put(P, c) { const key = P.mesh.material.type + '|' + (P.mesh.material.customProgramCacheKey ? P.mesh.material.customProgramCacheKey() : '') + '|' + ['map', 'normalMap', 'roughnessMap', 'metalnessMap'].filter(k => P.mesh.material[k]).join() + (window._gpu ? P.n : ''); // WebGPU: every model's face has its own shader
    if (!P.on) { P.on = meshesOf(P, c); P.c = c; c.users++; if (warm && !warmed.has(key)) { warmed.add(key); const G = new THREE.Group(); G.add(...P.on); warm(G); P.warm = G; P.at = now + (warm.wait || 0.25); return; } P.at = now; } // the first face of its kind is drawn over the old one for a moment, so that its shaders are ready when it counts
    if (now < P.at || P.worn || (P.warm && window._gpu && !P.warm.userData.warmed && now < P.at + 3)) return; P.warm = null; for (const s of P.on) s.userData.must = true; /* a head is never drawn without its face */ P.mesh.add(...P.on); P.worn = true; P.mesh._fullG = P.mesh.geometry = own(P, c); }
  // somebody whose hand is closed round a thing (shyamol27.js grip()) wears his own copy of the model: the same points, other fingers. His face is the model's face, only the body without a face is his own (Shawon, Jan 2: "They have no lip sync")
  const held = P => P.mesh.userData.held, own = (P, c) => { const h = held(P); if (!h) return c.without; if (!h.userData.bare) { const w = h.clone(); w.setIndex(c.without.index); h.userData.bare = w; } return h.userData.bare; };
  function off(P) { if (!P.on) return; for (const s of P.on) s.removeFromParent(); if (P.worn) { const F = held(P) || P.full, w = own(P, P.c); P.mesh._fullG = F; if (P.mesh.geometry === w) P.mesh.geometry = F; } P.on = null; P.worn = false; P.c.users--; P.c.used = now; P.c = null; }
  const tidy = () => { const max = touch() ? 3 : 8; const L = [...made.values()].filter(c => c.st === 'ready' && !c.users).sort((a, b) => a.used - b.used); let k = [...made.values()].filter(c => c.st === 'ready').length; while (k > max && L.length) { const c = L.shift(); c.skin.dispose(); c.inside.dispose(); made.delete(c.n); k--; } };

  // ---------- who is there
  const add = (g, n, mesh, full, R) => { const P = { g, n, mesh, full, R, w: new Array(N).fill(0), on: null, worn: false, bt: rnd(0.5, 4), bk: 9, dbl: false, m: null, mk: 0, mood: null, acc: 0, bab: 0, bph: rnd(0, 9), ph: rnd(0, 50), d: 1e9 }; people.set(g, P); return P; };
  function find() { const LM = window._landMajhi; if (LM && !people.has(LM)) { const L = []; LM.traverse(o => { if (o.isSkinnedMesh) L.push(o); }); const m = L[DATA.majhi.k || 0]; if (m) add(LM, 'majhi', m, m.geometry, null); } /* Mission 27: he comes on foot */ const M = boat.userData.majhi; if (M && !people.has(M)) { const L = []; M.traverse(o => { if (o.isSkinnedMesh) L.push(o); }); const m = L[DATA.majhi.k || 0]; if (m) add(M, 'majhi', m, m.geometry, null); }
    for (const R of window._castAll || []) { if (people.has(R.g) || !DATA[R.n0]) continue; const m = R.meshes.filter(o => o.isSkinnedMesh)[DATA[R.n0].k || 0]; if (m) add(R.g, R.n0, m, R.geo0[R.meshes.indexOf(m)], R); } }
  const inScene = g => { let p = g; for (; p.parent; p = p.parent) if (!p.visible) return false; return p.isScene && p.visible; };
  const whole = P => { const g = P.mesh._fullG || P.mesh.geometry; const h = held(P); return g === P.full || (P.c && g === P.c.without) || (h && (g === h || g === h.userData.bare)); }; // the Nishi and others wear a changed copy of the model: left alone
  function scan() { find(); const T = touch(), max = (T ? 2 : 4) + (choir ? 1 : 0), near = T ? 5 : 9, C = [], sp = line && line.P;
    for (const [g, P] of people) { if (!P.R && !g.parent && g !== boat.userData.majhi) { if (P.on) off(P); people.delete(g); continue; } if (P.R && !P.R.g.parent && !P.on) { if (!(window._castAll || []).includes(P.R)) people.delete(g); continue; }
      if (P.n === 'dukhe' && !P.full.userData.boy) continue; // his head is given a child's shape first (dukhe23.js)
      if (!inScene(P.g) || !whole(P) || (P.R && (P.R.far || P.R.loOn))) { P.d = 1e9; if (P.on) off(P); continue; }
      const hd = P.head || (P.head = P.mesh.skeleton.bones.find(b => /Head$/.test(b.name)) || P.g); _v.setFromMatrixPosition(hd.matrixWorld); const d = _v.distanceTo(camera.position) * camera.fov / 50; _v.project(camera); const out = _v.z > 1 || Math.abs(_v.x) > 1.25 || Math.abs(_v.y) > 1.4;
      P.d = d; const talks = P === sp || P.g === root, ex = P.choir || now < expectT && expected.includes(P.g), lim = talks || ex ? 28 : near * (P.on ? 1.2 : 1); if (d > lim) { if (P.on) off(P); continue; }
      P.rank = (talks ? -100 : ex ? -50 : 0) + d + (out ? 12 : 0) - (P.on ? 1.5 : 0); C.push(P); }
    C.sort((a, b) => a.rank - b.rank); C.forEach((P, i) => { if (i >= max) { if (P.on) off(P); return; } const c = made.get(P.n); if (!c) { if (!busy) make(P); } else if (c.st === 'ready') put(P, c); }); tidy(); }

  // ---------- the line that is spoken
  const known = new Map(); // a name in the subtitles -> who had it last
  const guess = who => { const old = who && known.get(who); if (old && people.get(old.g) === old && inScene(old.g)) return old; if (/majhi/i.test(who || '') && !/other|second|rival/i.test(who)) { const M = people.get(window._landMajhi || boat.userData.majhi); if (M) return M; } let best = null, bd = 30; const she = SHE.test(who || ''), kid = KID.test(who || '');
    for (const P of people.values()) { if (P.n === 'majhi' || !inScene(P.g) || (P.R && P.R.far)) continue; const u = P.R && P.R.life && P.R.life.speaking; _v.setFromMatrixPosition(P.g.matrixWorld); let d = _v.distanceTo(camera.position) * camera.fov / 50; if (kid !== KIDS.has(P.n)) d += 14; else if (!kid && she !== WOMEN.has(P.n)) d += 14; if (u) d -= 20; if (who && P.n === who.toLowerCase()) d -= 25; /* his own model */ if (d < bd) { bd = d; best = P; } } return best; };
  function say(id, audio, who) { find(); const e = talk && talk[id]; stop(); line = { id, audio, who, t: 0, tr: e ? readTrack(e) : null, i: 0, a: 0, P: null, wait: 0.12, ended: false }; line.len = line.tr ? line.tr.end + 0.3 : 4; }
  const stop = () => { if (line && line.P) { line.P.m = null; line.P.keep = now + 1.1; } line = null; };
  function speaker(g) { root = g || null; if (g && line && line.P && line.P.g !== g) { line.P.m = null; line.P = null; } if (g) { find(); if (line) line.wait = 0; scanT = 0; } }
  function runLine(dt) { const L = line; if (!L) return; L.wait -= dt; if (!L.P && L.wait <= 0) { L.P = root ? people.get(root) || null : guess(L.who); if (root && L.P && L.who) known.set(L.who, L.P); if (L.P) { L.P.m = L;  L.P.mood = L.tr ? L.tr.mood : 't'; L.P.keep = 1e9; scanT = 0; } }
    const a = L.audio, live = a && !a.paused && a.currentTime > 0; L.t += dt; if (live) { const e = a.currentTime - L.t; if (Math.abs(e) > 0.12) L.t = a.currentTime; else L.t += e * Math.min(1, dt * 6); L.heard = true; } else if (a && L.heard && a.ended) L.t = Math.max(L.t, L.len); // the sound's own clock, which moves in steps, smoothed
    if (L.t > L.len) stop(); }

  // a song: everyone in it has the same words on the lips, by the clock of the music (Shawon, Jan 2: "All the character should have proper lip sync"). Who is spoken to or speaks a line meanwhile leaves it for so long
  function sing(roots, id, clock) { if (!roots || !roots.length) { if (choir) { for (const P of people.values()) if (P.choir) { if (P.m === P.choir) P.m = null; P.choir = null; } choir = null; } return; } const e = talk && talk[id]; if (!e) return; choir = { tr: readTrack(e), clock, roots }; find(); for (const P of people.values()) { if (P.m && P.m === P.choir) P.m = null; P.choir = roots.includes(P.g) ? { tr: choir.tr, t: 0, i: 0, a: 0 } : null; } scanT = 0; }
  function runChoir() { if (!choir) return; const t = choir.clock(); for (const P of people.values()) { const c = P.choir; if (!c) continue; if (t < c.t - 0.3) c.i = c.a = 0; c.t = t; if (!P.m) { P.m = c; P.mood = 'h'; P.keep = now + 0.5; } else if (P.m === c) P.keep = now + 0.5; } }

  // ---------- the muscles
  const want = new Float32Array(N), mw = new Float32Array(N);
  function mouthAt(L) { mw.fill(0); const { T, K, V } = L.tr, t = L.t + LEAD; while (L.i < T.length && T[L.i] <= t) L.i++; const i = L.i - 1, on = (k, w) => { if (k >= 0 && K[k] >= 0) mw[K[k]] += V[k] * w; };
    if (i < 0) { const g = T.length ? T[0] - t : 1; if (g < 0.1) on(0, ease(1 - g / 0.1)); return; } if (i + 1 >= T.length) { on(i, clamp(1 - (t - T[i]) / 0.18, 0, 1)); return; }
    const gap = T[i + 1] - T[i], x = Math.min(gap, 0.13), u = ease(clamp((t - (T[i + 1] - x)) / x, 0, 1)); on(i, 1 - u); on(i + 1, u); }
  const BAB = [S.aa, S.cons, S.o, S.press, S.e, S.cons, S.aa, S.u, S.cons, S.i, S.press, S.o];
  function babble(k, t) { mw.fill(0); const x = t * 6.2, i = Math.floor(x), u = ease(x - i); mw[BAB[i % 12]] += k * (1 - u); mw[BAB[(i + 1) % 12]] += k * u; }
  function move(P, dt, spMood) { const w = P.w, U = (P.g.parent && P.g.parent.userData.life) || {}, asleep = U.role === 'sleep' && !P.m, stone = U.still && U.mute && U.blind && !P.m; /* the false passenger neither blinks nor stirs */ if (stone) { for (let i = 0; i < N; i++) w[i] *= Math.exp(-dt * 7); return; } want.fill(0); mw.fill(0); const L = P.m, t = now + P.ph; let open = 0;
    if (L && L.tr) { mouthAt(L); const A = L.tr.A; while (L.a < A.length && A[L.a] <= L.t + 0.06) { P.acc = 1; L.a++; } } else if (L) babble(0.7, now * 1.0 + P.bph); else if (P.bab > 0) { babble(P.bab, now + P.bph); P.bab = Math.max(0, P.bab - dt * 2.5); } else if (U.yell) { mw[S.aa] = clamp(0.35 + 0.75 * Math.sin(t * 2.1 + P.ph), 0, 1); mw[S.o] = 0.25 * mw[S.aa]; } // a scream: the mouth wide open, a breath, and again
    // the mood: the speaker's own, a weaker echo on those who listen, and at rest a face that is never quite still
    const big = window._faceGain || 1, feel = U.feel && U.feel !== '-' ? U.feel : null, mood = P.keep > now ? P.mood : null, M = mood ? MOODS[mood] : feel ? MOODS[feel] : spMood && P.d < 12 && !asleep && U.role !== 'sick' ? MOODS[spMood] : null, k = mood ? (0.86 + 0.14 * Math.sin(t * 1.7)) * big : feel ? 0.95 : 0.4 * big;
    if (M) for (const n in M) want[S[n]] += M[n] * k; else if (ROLES[U.role]) { const Q = ROLES[U.role]; for (const n in Q) want[S[n]] += Q[n]; } else { want[S.smile] += 0.07 + 0.05 * Math.sin(t * 0.23); }
    want[S.browUp] += 0.07 * Math.max(0, Math.sin(t * 0.61) * Math.sin(t * 0.37 + 1)) + 0.42 * P.acc; if (asleep) want[S.browUp] = 0; if (big > 1) for (const i of [S.smile, S.sad, S.worry, S.frown, S.browUp]) want[i] = Math.min(1.45, want[i]); want[S.frown] += 0.1 * Math.max(0, Math.sin(t * 0.29 + 2) * Math.sin(t * 0.47)); P.acc = Math.max(0, P.acc - dt * 2.6);
    for (const i of MOUTH) open += mw[i]; open = Math.min(1, open); want[S.smile] *= 1 - 0.35 * open; want[S.sad] *= 1 - 0.4 * open; if (L) { want[S.smile] += 0.1 * mw[S.i]; want[S.worry] += 0.05 * mw[S.aa]; }
    const f = 1 - Math.exp(-dt * 7), q = 1 - Math.exp(-dt * 34), b = 1 - Math.exp(-dt * 16); for (let i = 0; i < N; i++) { if (i === S.blink) continue; if (i <= S.press) w[i] += (mw[i] - w[i]) * q; else if (i === S.browUp) w[i] += (want[i] - w[i]) * b; else w[i] += (want[i] - w[i]) * f; }
    // the lids: down in .07 s, up in .14 s; more often while talking and at the end of a sentence; now and then twice
    P.bt -= dt * (L ? 1.35 : 1); if (P.bt <= 0) { P.bk = 0; P.bt = Math.random() < 0.14 ? 0.32 : rnd(1.8, 5.6); } let lid = 0; if (P.bk < 0.26) { P.bk += dt; const x = P.bk; lid = x < 0.07 ? ease(x / 0.07) : x < 0.11 ? 1 : ease(clamp(1 - (x - 0.11) / 0.14, 0, 1)); }
    P.lid = (P.lid || 0) + ((want[S.blink] - (mood === 'f' ? 0.1 : 0)) - (P.lid || 0)) * f; w[S.blink] = Math.max(Math.max(0, P.lid), lid); }

  return { people, made, MOODS, say, speaker, stop, state: () => ({ line: line && { id: line.id, t: line.t, n: line.P && line.P.n }, on: [...people.values()].filter(P => P.worn).map(P => P.n), made: [...made.values()].map(c => c.n + ':' + c.st) }),
    bare(mesh) { for (const P of people.values()) if (P.mesh === mesh && P.on) off(P); }, // before his hands are made anew
    sing, chat(g, k) { const P = people.get(g); if (P && !P.m) P.bab = k > 0 ? Math.max(P.bab, 0.55) : 0; },
    expect(L, s = 20) { expected = L.filter(Boolean); expectT = now + s; find(); scanT = 0; },
    tick(dt) { dt = Math.min(dt, 0.1); now += dt; runLine(dt); runChoir(); if ((scanT -= dt) <= 0) { scanT = 0.25; scan(); } const sm = line && line.P && line.tr ? line.tr.mood : null; for (const P of people.values()) if (P.on) { if (!P.worn && P.c) put(P, P.c); move(P, dt, sm); } } };
}
