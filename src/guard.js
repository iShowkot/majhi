// Phones and tablets close a page that takes too much memory and load it again. Nothing is told to the page, so it keeps a small sign of life in localStorage while it is on
// screen and takes it away when it is left in the ordinary way (closed, reloaded, sent to the background). A fresh sign found at the start means: the last visit was cut off.
const RUN = 'majhi-run', LIGHT = 'majhi-safe', DAYS = 14 * 864e5;
export function createGuard(on) {
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const say = t => { const d = document.createElement('div'); d.setAttribute('role', 'status'); d.textContent = t; d.style.cssText = 'position:fixed;left:50%;top:calc(16px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:70;max-width:min(560px,86vw);box-sizing:border-box;padding:12px 22px;background:#14110e;color:#f3ece0;border:2px solid rgba(243,236,224,.45);font:600 17px/1.35 "Barlow Condensed",sans-serif;text-align:center'; d.addEventListener('click', () => d.remove()); document.body.appendChild(d); setTimeout(() => d.remove(), 12000); };
  if (/[?&]safe=0/.test(location.search)) { set(LIGHT, null); set(RUN, null); }
  const last = +get(RUN) || 0, cut = on && Date.now() - last < 864e5 /* a day: Safari gives up after two tries, and people come back later */, was = Date.now() - (+get(LIGHT) || 0) < DAYS;
  if (cut) set(LIGHT, Date.now());
  const safe = /[?&]safe\b(?!=0)/.test(location.search) || (on && (cut || was));
  if (cut) say(was ? 'The device closed the game again. Closing other tabs and apps gives it more room.' : 'The device ran out of room and closed the game. It now runs in a lighter form.');
  if (on) {
    const beat = () => { if (!document.hidden) set(RUN, Date.now()); }, bye = () => set(RUN, null);
    beat(); setInterval(beat, 5000); addEventListener('pagehide', bye); addEventListener('pageshow', beat); document.addEventListener('visibilitychange', () => document.hidden ? bye() : beat());
  }
  // the graphics chip can be taken away as well: a black picture with sound. Start again, lighter; a second time only say so
  const watch = canvas => canvas.addEventListener('webglcontextlost', e => { if (!on) return; e.preventDefault(); const again = safe; set(LIGHT, Date.now()); set(RUN, null);
    const go = () => { if (again) say('The graphics stopped. Please close other tabs and apps, then open the game again.'); else location.reload(); };
    if (document.hidden) document.addEventListener('visibilitychange', function f() { if (!document.hidden) { document.removeEventListener('visibilitychange', f); location.reload(); } }); else go(); });
  return { safe, cut, watch };
}
