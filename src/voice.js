// Spoken lines (Dec 30, Shawon: "On phone the conversation or the voices was not found"). An iPhone or iPad plays an <audio> element only if that very element was once started
// by a finger; every line had an element of its own and began by itself, so each was refused and nobody spoke. What the game's own sound engine plays from memory needs only one
// touch for all. So a line is fetched, unpacked and played there. It answers to the same names as an <audio> element (play, pause, currentTime, ended...), so callers need not know.
// While the engine stands still (the pause menu, the phone's screen off: hush.js) the line stands still with it, and so does currentTime.
import { held } from './hush.js?v=322';
const KEEP = 14, bufs = new Map(); // unpacked lines kept, newest last: about 0.2 MB a second of speech
const drop = () => { for (const k of bufs.keys()) { if (bufs.size <= KEEP) return; bufs.delete(k); } };
function load(ctx, url) { if (!ctx) return Promise.reject(new Error('no sound')); let p = bufs.get(url); if (p) { bufs.delete(url); bufs.set(url, p); return p; }
  p = fetch(url).then(r => { if (!r.ok) throw Object.assign(new Error('no ' + url), { gone: r.status === 404 }); return r.arrayBuffer(); }).then(b => new Promise((ok, bad) => { const q = ctx.decodeAudioData(b, ok, bad); q && q.catch && q.catch(bad); }));
  bufs.set(url, p); p.catch(() => { if (bufs.get(url) === p) bufs.delete(url); }); drop(); return p; }

export class Voice {
  constructor(ctx, url) { this.ctx = ctx; this.url = url; this.out = ctx ? ctx.createGain() : null; this.loop = false; this.paused = true; this.ended = false; this.bad = false; this.ok = false; this.src = null; this.at = 0; this.t0 = 0; this.turn = 0; this.len = 0; }
  fetch() { load(this.ctx, this.url).then(() => { this.ok = true; }, e => { if (e.gone) this.bad = true; }); return this; }
  get volume() { return this.out ? this.out.gain.value : 1; } set volume(v) { if (this.out) this.out.gain.value = v; }
  get duration() { return this.len || NaN; }
  get currentTime() { if (!this.src) return this.at; const t = this.at + Math.max(0, this.ctx.currentTime - this.t0); return this.loop ? t % this.len : Math.min(t, this.len); }
  set currentTime(t) { const on = this.src; this.cut(); this.at = t; if (on && !this.paused) this.begin(on.buffer); }
  cut() { const s = this.src; this.src = null; if (s) { s.onended = null; try { s.stop(); } catch (e) {} s.disconnect(); } }
  begin(b) { this.cut(); const s = this.ctx.createBufferSource(); s.buffer = b; s.loop = this.loop; this.len = b.duration; s.connect(this.out); s.onended = () => { if (this.src !== s) return; this.src = null; s.disconnect(); this.at = this.len; this.paused = this.ended = true; }; if (this.at >= b.duration) this.at = 0; this.src = s; this.t0 = this.ctx.currentTime; s.start(0, this.at); }
  play() { if (this.src) return Promise.resolve(); this.paused = false; this.ended = false; const n = ++this.turn, asked = performance.now();
    return load(this.ctx, this.url).then(b => { this.ok = true; if (n !== this.turn || this.paused) return; const go = () => { if (n !== this.turn || this.paused) return; const late = performance.now() - asked; if (late > 4000) { this.paused = true; return; } /* it came too late: the talk has moved on */
        if (this.ctx.state === 'running' || held()) { this.begin(b); return; } if (late > 1500) { this.paused = true; return; } setTimeout(go, 60); }; go(); /* before the first touch nothing sounds: the lines of that time must not all start at once later */ }, e => { if (n === this.turn) this.paused = true; if (e.gone) this.bad = true; throw e; }); }
  pause() { this.turn++; if (this.src) { const t = this.currentTime; this.cut(); this.at = t; } this.paused = true; }
}
