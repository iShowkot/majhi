// The score (Dec 21): real recorded music instead of the synthesised pad. Free tracks from Pixabay (Pixabay Content License,
// free for games, no attribution required; credits kept in music/CREDITS.md anyway). Each scene picks from its own list.
// Calm music plays a piece, then rests (only the river) before the next one, so it never becomes a constant bed.
// Same API as music.js: set(on), mood(time), scene(name), sceneName, on, stop(); plus duck(k) under voices.
const SC = {
  title:   { list: ['title'], vol: 0.55, loop: true },
  calm:    { list: ['calm1', 'calm2', 'calm3', 'calm4', 'dotara', 'bansuri'], vol: 0.3, rest: [35, 80] },
  night:   { list: ['night', 'calm4', 'rain', 'bansuri'], vol: 0.3, rest: [40, 90] },
  explore: { list: ['explore', 'calm1', 'dotara', 'calm2', 'calm3'], vol: 0.3, rest: [30, 70] },
  wonder:  { list: ['bansuri', 'dotara'], vol: 0.4, soft: true },
  relief:  { list: ['dotara', 'bansuri'], vol: 0.38, soft: true },
  tense:   { list: ['tense2', 'tense1'], vol: 0.34, loop: true },
  danger:  { list: ['danger'], vol: 0.5, loop: true },
  caught:  { list: ['danger'], vol: 0.72, loop: true }, // Mission 1: Monir has the boat. The war drums of the chase go on and swell, loud enough to be felt under the voices
  sad:     { list: ['sad'], vol: 0.55, loop: true }, // Mission 27: the gunboat fires (Shawon, Jan 2: "On gunboat firing there will be fear, scream and sad music")
  storm:   { list: ['storm'], vol: 0.42, loop: true },
  bazar:   { list: ['bazar'], vol: 0.36, loop: true },
  pat:     { list: ['gazi'], vol: 0.42, loop: true }, // Mission 26: the scroll singer's drum and dotara (our own)
  hush:    { list: [], vol: 0 }, // silence, for a song of a mission's own (song below)
  feast:   { list: ['feast'], vol: 0.6, loop: true }, // Mission 7: the pirates' party song (our own)
};
const CALMISH = new Set(['calm', 'night', 'explore', 'wonder', 'relief']);

export function createScore(ctx, dest, base = 'music/', ver = '4') {
  const out = ctx.createGain(); out.gain.value = 0; out.connect(dest);
  const duckG = ctx.createGain(); duckG.gain.value = 1; duckG.disconnect(); out.disconnect(); const userG = ctx.createGain(); userG.gain.value = 1; userG.connect(dest); duckG.connect(userG); out.connect(duckG); /* Dec 22: the player's music slider */
  const tracks = {}, songs = {}; let on = true, mood = 'dusk', scene = '', cur = null, restUntil = 0, explore = false; const idx = {};
  const now = () => ctx.currentTime;
  const spare = []; // Dec 30: an iPhone plays an element by itself only if a finger once touched it. Empty ones are made ready under every touch (kick), and a new piece takes one of them
  function T(n) { let t = tracks[n]; if (t) return t;
    const a = spare.pop() || new Audio(); a.preload = 'auto'; a.src = base + n + '.mp3?v=' + ver; const g = ctx.createGain(); g.gain.value = 0;
    try { ctx.createMediaElementSource(a).connect(g); } catch (e) {} g.connect(out);
    t = tracks[n] = { n, a, g }; a.addEventListener('ended', () => { if (cur === t) { cur = null; const r = (SC[listName()] || SC.calm).rest || [30, 60]; restUntil = now() + r[0] + Math.random() * (r[1] - r[0]); } });
    return t; }
  let feastK = 0.12; // how near the party is (Mission 7), so it never starts loud out on the water
  function fadeOut(t, sec = 2.5) { if (!t) return; t.g.gain.cancelScheduledValues(now()); t.g.gain.setTargetAtTime(0, now(), sec / 3); setTimeout(() => { if (cur !== t) t.a.pause(); }, sec * 1000 + 400); }
  function play(n, vol, loop, fade = 3) { const t = T(n); if (cur === t) { t.g.gain.setTargetAtTime(vol, now(), fade / 3); t.a.loop = loop; return; }
    fadeOut(cur, fade * 0.8); cur = t; t.a.loop = loop; try { t.a.currentTime = 0; } catch (e) {} if (on) t.a.play().catch(() => {});
    t.g.gain.cancelScheduledValues(now()); t.g.gain.setValueAtTime(0, now()); t.g.gain.setTargetAtTime(vol, now() + 0.05, fade / 3); }
  const listName = () => scene === 'calm' ? (explore ? 'explore' : mood === 'rain' || mood === 'night' ? 'night' : 'calm') : scene;
  function next(name) { const s = SC[name]; const i = idx[name] = ((idx[name] ?? Math.floor(Math.random() * s.list.length)) + 1) % s.list.length; return s.list[i]; }
  function apply() { const name = listName(), s = SC[name]; if (!s) return; if (!s.list.length) { fadeOut(cur, 1.5); cur = null; return; }
    if (s.soft) { if (cur && SC.calm.list.concat(SC.night.list, SC.explore.list).includes(cur.n) && !cur.a.paused) return; play(next(name), s.vol, false, 2.5); return; } // a moment of wonder: a flute, unless calm music is already playing
    if (s.rest) { if (cur && CALMISH.has(scene) && !cur.a.loop && !cur.a.paused) { cur.g.gain.setTargetAtTime(s.vol, now(), 1.5); return; } fadeOut(cur, 3); cur = null; restUntil = now() + 6; return; } // back to calm: let the river breathe first
    play(next(name), name === 'feast' ? s.vol * feastK : s.vol, !!s.loop, name === 'danger' || name === 'caught' || name === 'sad' ? 1 : 3); }
  let want = scene, wantT = 0; const HOLD = { danger: 0.9, tense: 1.6, relief: 1.6, storm: 1.6, calm: 3, wonder: 0.6 }; setInterval(() => { if (want !== scene && now() - wantT >= (HOLD[want] || 0)) { scene = want; apply(); } }, 200);
  const timer = setInterval(() => { if (!on || cur || !SC[listName()] || !SC[listName()].rest || now() < restUntil) return; const name = listName(); play(next(name), SC[name].vol, false, 4); }, 1000);
  const M = {
    get on() { return on; },
    set(v) { on = v; out.gain.cancelScheduledValues(now()); out.gain.setTargetAtTime(v ? 1 : 0, now(), v ? 0.6 : 0.5); if (cur) { if (v) cur.a.play().catch(() => {}); else setTimeout(() => { if (!on && cur) cur.a.pause(); }, 1500); } },
    mood(t) { const was = listName(); mood = t; if (scene === 'calm' && listName() !== was && cur && !cur.a.loop) { /* the next piece follows the new time of day */ } },
    explore(v) { explore = !!v; },
    scene(n) { if (!SC[n] && n !== 'calm') return; if (n === want) return; want = n; wantT = now(); if (n === scene) return; if (!(HOLD[n] > 0)) { scene = n; apply(); } }, // Jan 2: a crocodile's bump asked for the danger music for 0.6 s and the tense piece then began again from its first bar, time after time. A new mood must now be asked for a moment before the music follows
    user(v) { userG.gain.setTargetAtTime(Math.max(0, Math.min(1, v)), now(), 0.08); },
    vol(v) { feastK = v; if (cur && scene === 'feast') cur.g.gain.setTargetAtTime(SC.feast.vol * v, now(), 0.4); },
    duck(k) { duckG.gain.setTargetAtTime(k ? 0.45 : 1, now(), k ? 0.15 : 0.8); }, // under a spoken line
    // a song played from memory, so its beats are known to the hundredth of a second (the boat race). pos() = what is heard now, or null while it is silent
    songLoad(n) { return songs[n] || (songs[n] = fetch(base + n + '.mp3?v=' + ver).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => (songs[n].buf = b)).catch(() => null)); },
    song(n) { const w = M.songLoad(n), g = ctx.createGain(); g.gain.value = 0.62; g.connect(out); let src = null, t0 = 0, late = 0; const cut = () => { if (src) { try { src.stop(); } catch (e) {} src.disconnect(); src = null; } };
      return { get on() { return !!src; }, start(at) { if (!songs[n].buf || ctx.state !== 'running' || at < 0) return; cut(); src = ctx.createBufferSource(); src.buffer = songs[n].buf; src.connect(g); t0 = now() - at; late = ctx.outputLatency || ctx.baseLatency || 0; src.start(0, at); }, pos() { return src && ctx.state === 'running' ? now() - t0 - late : null; }, fade(v) { g.gain.setTargetAtTime(0.62 * v, now(), 0.6); }, stop(sec = 0.5) { g.gain.setTargetAtTime(0, now(), sec / 3); const s0 = src; src = null; if (s0) setTimeout(() => { try { s0.stop(); } catch (e) {} }, sec * 1000 + 200); } }; },
    get sceneName() { return scene; },
    kick() { while (spare.length < 3) spare.push(new Audio()); for (const a of spare) try { a.load(); } catch (e) {} /* every time: a finger that lands does not count yet, one that lifts does */ if (on && cur && cur.a.paused) cur.a.play().catch(() => {}); },
    preload(list) { for (const n of list) T(n); },
    stop() { clearInterval(timer); for (const t of Object.values(tracks)) t.a.pause(); }
  };
  return M;
}
