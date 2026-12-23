// Pause means silence (Dec 23, Shawon: "When paused no sound or game should run"). The pause menu stops the loop, but sound lives outside it: the audio engine and
// every music track, voice and song play on by themselves. hold(why, true) freezes all of it where it is; hold(why, false) lets it go on from the same place.
// Reasons add up ('menu', 'away'): sound returns only when none is left. Whatever is asked to play while held waits its turn; whatever is stopped while held stays stopped.
const why = new Set(), waiting = new Set(), P = typeof HTMLMediaElement === 'undefined' ? null : HTMLMediaElement.prototype, live = new Set();
const play0 = P && P.play, pause0 = P && P.pause;
if (P) {
  P.play = function () { if (why.size) { waiting.add(this); return Promise.resolve(); } live.add(this); return play0.call(this); };
  P.pause = function () { waiting.delete(this); live.delete(this); return pause0.call(this); };
}
export const held = () => why.size > 0;
export function makeHold(getCtx, onBlocked) {
  return (name, on) => { const was = why.size; on ? why.add(name) : why.delete(name); if (!was === !why.size) return; const ctx = getCtx();
    if (why.size) { for (const a of live) if (!a.paused && !a.ended) { waiting.add(a); pause0.call(a); } live.clear(); if (ctx) ctx.suspend().catch(() => {}); return; }
    const L = [...waiting]; waiting.clear(); const go = () => { for (const a of L) if (a.paused) a.play().catch(() => {}); }; go(); if (!ctx) return;
    ctx.resume().catch(() => {}); setTimeout(() => { if (!why.size && ctx.state !== 'running') onBlocked(go); }, 400); }; // an iPhone may want a touch before sound returns
}
