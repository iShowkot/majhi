// TEST ONLY, for now (Shawon, Dec 24: "Add a few cheat codes for now all missions complete and de complete state so that the reward can be tested").
// Open the box: in the pause menu tap the word Missions above the list (beside "0 of 30 done") five times, or add ?cheats to the address. On a keyboard: type ALLDONE, or UNDO.
// To remove: delete this file, the lines with CHEATS or makeCheats in main.js.
const KEEP = ['majhi-done', 'majhi-lit', 'majhi-tried', 'majhi-gold'], KEY = 'majhi-cheat', L = localStorage;
export const cheating = () => L.getItem(KEY) != null;
export function makeCheats({ all, refresh, play, say }) {
  const real = () => { try { return JSON.parse(L.getItem(KEY)); } catch (e) { return null; } };
  const on = () => { if (!cheating()) L.setItem(KEY, JSON.stringify(Object.fromEntries(KEEP.map(k => [k, L.getItem(k)])))); L.setItem('majhi-done', JSON.stringify(all)); L.setItem('majhi-lit', JSON.stringify(all)); L.removeItem('majhi-gold'); refresh(); say('All 30 missions marked done. Your real progress is kept.'); };
  const off = () => { const R = real(); if (!R) { say('Nothing to undo: this is your real progress.'); return; } for (const k of KEEP) R[k] == null ? L.removeItem(k) : L.setItem(k, R[k]); L.removeItem(KEY); refresh(); say('Your real progress is back.'); };
  // a mission really passed while the cheat is on still counts
  const passed = id => { const R = real(); if (!R || id === 'party') return; const D = new Set(JSON.parse(R['majhi-done'] || '[]')); D.add(id); R['majhi-done'] = JSON.stringify([...D]); L.setItem(KEY, JSON.stringify(R)); };
  const box = document.createElement('div'); box.id = 'cheats'; box.hidden = true; box.innerHTML = '<b>Test cheats</b><button data-c="on">Mark all 30 missions done</button><button data-c="play">Play the ending now</button><button data-c="off">Back to my real progress</button>';
  const s = document.createElement('style'); s.textContent = '#cheats{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 6px 12px;padding:10px 12px;border:2px dashed var(--amber)}#cheats[hidden]{display:none}#cheats b{font:700 14px/1 var(--hud-f);letter-spacing:.1em;color:var(--amber)}#cheats button{min-height:44px;padding:8px 12px;border:0;background:rgba(243,236,224,.14);color:var(--chalk);font:600 16px/1.2 var(--hud-f);cursor:pointer;touch-action:manipulation}#cheats button:hover,#cheats button:focus-visible{background:rgba(196,98,40,.9);outline:none}'; document.head.append(s);
  const h = document.querySelector('#menu .pane[data-p="mis"] .mh'); h.after(box); let n = 0, t0 = 0; h.style.cursor = 'default'; h.addEventListener('click', () => { const t = performance.now(); n = t - t0 < 900 ? n + 1 : 1; t0 = t; if (n >= 5) { n = 0; box.hidden = !box.hidden; } });
  box.addEventListener('click', e => { const c = e.target.dataset && e.target.dataset.c; if (c === 'on') on(); else if (c === 'off') off(); else if (c === 'play') { if (!cheating()) on(); play(); } });
  let typed = ''; addEventListener('keydown', e => { if (!/^[a-z]$/i.test(e.key || '')) return; typed = (typed + e.key.toLowerCase()).slice(-12); if (typed.endsWith('alldone')) { typed = ''; on(); } else if (typed.endsWith('undo')) { typed = ''; off(); } });
  if (/[?&]cheats\b/.test(location.search)) box.hidden = false; return { on, off, passed };
}
