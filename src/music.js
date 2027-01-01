// Soft generative background music, made in the browser (no files, nothing to license).
// A slow warm pad in D major pentatonic, with an occasional bansuri-like flute phrase
// and a rare dotara-like pluck. Long rests on purpose: it should sit under the river, not over it.
const D3 = 146.83, hz = s => D3 * Math.pow(2, s / 12);
// chord voicings in semitones from D3: D, Bm(add11), G6, Asus4
const CHORDS = [[-12, 0, 7, 16], [-15, -3, 4, 14], [-7, 5, 9, 14], [-5, 2, 7, 12]];
const ORDER = [0, 1, 2, 0, 3, 1, 2, 0];
const SCALE = [12, 14, 16, 19, 21, 24, 26, 28]; // flute notes, D4 pentatonic up to F#5

export function createMusic(ctx, dest) {
  const out = ctx.createGain(); out.gain.value = 0; out.connect(dest);
  // a soft hall made from decaying noise
  const len = ctx.sampleRate * 3.5, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
  const rev = ctx.createConvolver(); rev.buffer = ir; const wet = ctx.createGain(); wet.gain.value = 0.6; rev.connect(wet).connect(out);
  const dry = ctx.createGain(); dry.gain.value = 0.45; dry.connect(out);
  const padF = ctx.createBiquadFilter(); padF.type = 'lowpass'; padF.frequency.value = 750; padF.Q.value = 0.3; const padG = ctx.createGain(); padG.gain.value = 0; padF.connect(padG); padG.connect(dry); padG.connect(rev);
  // tension layer: a low drone (D1/A1, slow tremolo) and a soft heartbeat. Silent unless the scene asks for it.
  const tens = ctx.createGain(); tens.gain.value = 0; tens.connect(out); const dF = ctx.createBiquadFilter(); dF.type = 'lowpass'; dF.frequency.value = 180; dF.Q.value = 0.7; const trem = ctx.createGain(); trem.gain.value = 0.7; dF.connect(trem).connect(tens);
  for (const [f, ty, a] of [[36.71, 'sawtooth', 0.05], [55.0, 'sine', 0.09], [73.4, 'triangle', 0.025]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = ty; o.frequency.value = f; o.detune.value = Math.random() * 8 - 4; g.gain.value = a; o.connect(g).connect(dF); o.start(); }
  { const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.18; lg.gain.value = 0.3; lfo.connect(lg).connect(trem.gain); lfo.start(); }
  const beatG = ctx.createGain(); beatG.gain.value = 0; beatG.connect(out);
  function thump(t0, a) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(70, t0); o.frequency.exponentialRampToValueAtTime(38, t0 + 0.18); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(a, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.3); o.connect(g).connect(beatG); o.start(t0); o.stop(t0 + 0.35); }
  let scene = 'calm', nextBeat = 0, nextArp = 0, arpI = 0;
  function bell(semi, t0, amp) { // a soft glassy note with a long tail, for the moments of wonder
    for (const [m, a, ty] of [[1, 1, 'sine'], [2, 0.25, 'sine'], [3.01, 0.08, 'triangle']]) { const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(); o.type = ty; o.frequency.value = hz(semi) * m; p.pan.value = Math.random() * 1.2 - 0.6;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(amp * a, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0004, t0 + 3.2 / m); o.connect(g).connect(p); p.connect(dry); p.connect(rev); o.start(t0); o.stop(t0 + 3.4); } }
  const SCENES = { // pad level, drone level, heartbeat level, beats per minute, flute chance
    calm: [0, 0, 0, 0, 0], wonder: [1.1, 0, 0, 0, 0.5], tense: [0, 0, 0.05, 58, 0], danger: [0, 0.6, 0.1, 92, 0], sad: [0.6, 0, 0.05, 0, 0], relief: [0.6, 0, 0, 0, 0.5], storm: [0, 0, 0, 0, 0] }; // flute (sine glide + vibrato) read as a sharp 'woooo' once the pad was gone: now only at wonder/relief, half as often // Dec 20: Shawon found the held pad/drone a constant siren-like 'woooo'; the pad now only swells for wonder/relief, the drone only under real danger
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }

  let nextPad = ctx.currentTime + 0.5, step = 0, nextMel = ctx.currentTime + 7, idx = 2, mood = 'dusk', on = true, level = 3.5; // voices are quiet by design; this lifts the whole bed to sit just under the water sound

  function padNote(semi, t0, dur) {
    for (const det of [-4, 4]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = hz(semi); o.detune.value = det;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.035, t0 + 3.5);
      g.gain.setValueAtTime(0.035, t0 + dur - 4); g.gain.linearRampToValueAtTime(0, t0 + dur);
      o.connect(g).connect(padF); o.start(t0); o.stop(t0 + dur + 0.1);
    }
  }
  function pluck(semi, t0, amp) { // dotara-ish: bright attack, quick decay
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner();
    o.type = 'sawtooth'; o.frequency.value = hz(semi); f.type = 'lowpass'; f.frequency.setValueAtTime(2400, t0); f.frequency.exponentialRampToValueAtTime(400, t0 + 0.6);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(amp, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.6);
    p.pan.value = Math.random() * 0.8 - 0.4; o.connect(f).connect(g).connect(p); p.connect(dry); p.connect(rev); o.start(t0); o.stop(t0 + 1.7);
  }
  function phrase(t0) { // one breath of flute: a few notes, gliding between them (meend), ending long
    const n = 3 + Math.floor(Math.random() * 4), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
    const vib = ctx.createOscillator(), vg = ctx.createGain(), p = ctx.createStereoPanner();
    o.type = 'sine'; o2.type = 'triangle'; g2.gain.value = 0.18; vib.frequency.value = 5.2; vg.gain.value = 0;
    vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
    p.pan.value = Math.random() * 0.6 - 0.3; o.connect(g); o2.connect(g2).connect(g); g.connect(p); p.connect(dry); p.connect(rev);
    const br = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain(); br.buffer = noise; br.loop = true; bf.type = 'bandpass'; bf.Q.value = 1.5; br.connect(bf).connect(bg).connect(p);
    let t = t0; g.gain.setValueAtTime(0, t); bg.gain.setValueAtTime(0, t);
    for (let k = 0; k < n; k++) {
      idx = Math.max(0, Math.min(SCALE.length - 1, idx + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
      const f = hz(SCALE[idx]), last = k === n - 1, dur = last ? 2.4 + Math.random() * 1.4 : [0.5, 0.75, 1, 1.5][Math.floor(Math.random() * 4)];
      if (k === 0) { o.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * 2, t); bf.frequency.setValueAtTime(f * 2, t); g.gain.linearRampToValueAtTime(0.05, t + 0.18); bg.gain.linearRampToValueAtTime(0.006, t + 0.1); }
      else { o.frequency.exponentialRampToValueAtTime(f, t + 0.09); o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.09); bf.frequency.exponentialRampToValueAtTime(f * 2, t + 0.09); g.gain.linearRampToValueAtTime(0.042, t + 0.05); g.gain.linearRampToValueAtTime(0.05, t + 0.25); }
      vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * (last ? 0.008 : 0.004), t + Math.min(0.5, dur * 0.6));
      t += dur;
    }
    g.gain.setValueAtTime(0.05, t - 0.6); g.gain.linearRampToValueAtTime(0, t + 0.3); bg.gain.linearRampToValueAtTime(0, t + 0.2);
    for (const s of [o, o2, vib, br]) { s.start(t0); s.stop(t + 0.4); }
    return t;
  }
  function tick() {
    const now = ctx.currentTime; if (ctx.state !== 'running') return;
    if (now + 1 > nextPad) { const ch = CHORDS[ORDER[step % ORDER.length]]; ch.forEach(s => padNote(s, nextPad, 12)); if (Math.random() < 0.35) pluck(ch[1] + 12, nextPad + 0.4, 0.05); nextPad += 9; step++; }
    if (scene === 'wonder' && now + 0.4 > nextArp) { const t0 = Math.max(now + 0.05, nextArp), ch = CHORDS[ORDER[(step + 7) % ORDER.length]], seq = [0, 1, 2, 3, 2, 1]; bell(ch[seq[arpI % 6]] + 12 + (arpI % 12 >= 6 ? 12 : 0), t0, 0.03); arpI++; nextArp = t0 + 0.46 + (arpI % 6 === 0 ? 0.5 : 0); }
    const sc = SCENES[scene]; if (sc[3] && now + 0.5 > nextBeat) { const t0 = Math.max(now + 0.05, nextBeat); thump(t0, 1); thump(t0 + 0.24, 0.6); nextBeat = t0 + 60 / sc[3]; }
    if (now + 1 > nextMel) {
      const play = Math.random() < sc[4] * (mood === 'rain' ? 0.75 : 1);
      const end = play ? phrase(nextMel) : nextMel;
      nextMel = end + 6 + Math.random() * 10;
    }
  }
  const timer = setInterval(tick, 250);
  const M = {
    get on() { return on; },
    set(v) { on = v; out.gain.setTargetAtTime(v ? level : 0, ctx.currentTime, 1.5); },
    mood(t) { mood = t; padF.frequency.setTargetAtTime(t === 'noon' ? 950 : t === 'rain' ? 520 : 750, ctx.currentTime, 2); },
    // the scene the story is in: calm (soothing), tense (something is near), danger, relief (a flute answers), storm
    scene(n) { if (!SCENES[n] || n === scene) return; scene = n; const sc = SCENES[n], c = ctx.currentTime, k = n === 'danger' ? 0.8 : 2.5;
      padG.gain.setTargetAtTime(sc[0], c, k); padF.frequency.setTargetAtTime(n === 'wonder' ? 1250 : mood === 'noon' ? 950 : mood === 'rain' ? 520 : 750, c, 3); tens.gain.setTargetAtTime(sc[1], c, n === 'danger' ? 0.6 : 3); beatG.gain.setTargetAtTime(sc[2] * 4, c, 1);
      if (n === 'relief' || n === 'calm' || n === 'wonder') { if (nextMel > c + 3) nextMel = c + 1.5 + Math.random(); } },
    get sceneName() { return scene; },
    stop() { clearInterval(timer); }
  };
  return M;
}
