// Touch controls for phones and tablets.
// Left thumb: a stick that appears where the thumb lands. It points where to go ON THE SCREEN (Dec 23, Shawon: left and right felt
// reversed): the majhi walks that way, the boat swings that way and rows; pushed past the ring on foot = run. Right thumb: chalk buttons for the lantern, the engine, stepping ashore, buying oil
// and shouting. Dragging anywhere else turns the camera (handled by the canvas in main.js).
// The stick writes keys.sx / sy (-1..1, right and down positive), keys.run and keys.grab (counts new holds); stickDir() in main.js turns that into a direction.

const ICON = {
  foot: '<svg viewBox="0 0 30 30"><path d="M4 22 H26"/><path d="M9 17 L15 9 L21 17"/><path d="M15 9 V20"/></svg>',
  boat: '<svg viewBox="0 0 30 30"><path d="M3 14 Q15 25 27 14"/><path d="M6 14 H24"/><path d="M15 14 V6"/></svg>',
  buy: '<svg viewBox="0 0 30 30"><text x="15" y="22" text-anchor="middle" font-size="20" font-weight="700" stroke="none" fill="currentColor">৳</text></svg>',
  bail: '<svg viewBox="0 0 30 30"><path d="M4 12 H22 Q22 22 13 22 Q4 22 4 12Z"/><path d="M22 14 H27"/><path d="M9 7 Q10 4 12 6 M15 8 Q16 5 18 7"/></svg>',
  hand: '<svg viewBox="0 0 30 30"><path d="M10 17 V8.5 a1.7 1.7 0 0 1 3.4 0 V14 M13.4 13 V6.5 a1.7 1.7 0 0 1 3.4 0 V13.5 M16.8 13.5 V8 a1.7 1.7 0 0 1 3.4 0 V15 M20.2 13 a1.6 1.6 0 0 1 3.2 0 V18 Q23 26 16 26 Q11.5 26 9.5 22.5 L6 17.2 a1.7 1.7 0 0 1 2.8 -1.9 L10 17"/></svg>',
  shout: '<svg viewBox="0 0 30 30"><path d="M5 12 V18 H9 L17 23 V7 L9 12Z"/><path d="M21 11 Q24 15 21 19"/><path d="M24 8 Q29 15 24 22"/></svg>',
  eng: '<svg viewBox="0 0 30 30"><path d="M8 10 H22 V26 H8Z"/><path d="M11 10 V6 H17 V10"/><path d="M11.5 14 L18.5 22 M18.5 14 L11.5 22" opacity=".45"/></svg>',
  lamp: '<svg viewBox="0 0 30 34"><path d="M10 7.5 Q15 1.5 20 7.5"/><path d="M11 7.6 H19 V10 H11Z"/><path d="M10.6 10.4 Q8.2 16.5 10.6 23.5 H19.4 Q21.8 16.5 19.4 10.4Z"/><path class="fl" d="M15 13 Q18 17.5 15 21 Q12 17.5 15 13Z"/><path d="M8.6 23.6 H21.4 L20.6 28.4 H9.4Z"/></svg>'
};

// the ring that fills while something is held; --p (0..1) on the parent sets how far
export const RING = '<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/><circle class="f" cx="50" cy="50" r="45" pathLength="100"/></svg>';

// Text written for a keyboard, reworded for touch. Used by every place that shows a hint.
export function touchText(s) {
  if (!s) return s;
  return String(s)
    .replace(/Walk down to your boat.*$/, 'Walk down to your boat · push the stick')
    .replace(/^<kbd>W<\/kbd> row.*$/, 'Push the stick where you want to go').replace(/^<kbd>W<\/kbd> walk.*$/, 'Push the stick to walk · further to run')
    .split(' · ').filter(p => !/<kbd>/.test(p)).join(' · ')
    
    .replace('Strike the water · W', 'Strike the water · push the stick').replace(/press H to shout!/, 'tap Shout!').replace(/Lantern · L\s+Engine · (hold )?Shift/, 'Lantern out · Engine').replace(/Engine · (hold )?Shift/, 'Engine')
    .replace(/ ?\((L|H|B|F|(hold )?Shift)\)/g, '');
}

export function createTouch({ keys, actions }) {
  const root = document.createElement('div'); root.id = 'tc';
  root.innerHTML = '<div id="tZone"><div id="tStick"><i></i></div></div>' +
    '<div id="tBtns">' +
    '<button data-a="bail" hidden>' + ICON.bail + '<span>Bail</span>' + RING + '<b class="pc"></b></button>' +
    '<button data-a="shout" hidden>' + ICON.shout + '<span>Shout</span>' + RING + '<b class="pc"></b></button>' +
    '<button data-a="buy" hidden>' + ICON.buy + '<span>Buy oil</span></button>' +
    '<button data-a="foot" hidden>' + ICON.foot + '<span>Ashore</span></button>' +
    '<button data-a="lamp">' + ICON.lamp + '<span>Lantern</span></button>' +
    '<button data-a="engine" class="big">' + ICON.eng + '<span>Engine</span><em>2</em>' + RING + '</button>' +
    '</div>';
  document.body.appendChild(root); document.body.classList.add('touch');

  // ---- stick
  const zone = root.querySelector('#tZone'), stick = root.querySelector('#tStick'), knob = stick.firstChild, R = 54;
  let id = null, cx = 0, cy = 0, home = null; // id: the finger (or mouse) that holds the stick
  const DEAD = 0.18, clear = () => { keys.sx = keys.sy = 0; keys.run = false; stick.classList.remove('run'); };
  const place = (x, y) => { const r = zone.getBoundingClientRect(); stick.style.left = (x - r.left) + 'px'; stick.style.top = (y - r.top) + 'px'; };
  const move = (x, y) => { let dx = (x - cx) / R, dy = (y - cy) / R; const m = Math.hypot(dx, dy);
    // the ring follows a thumb that slides far out, so turning back the other way answers at once
    if (m > 1.3) { const k = (1 - 1.3 / m) * R; cx += dx * k; cy += dy * k; place(cx, cy); } if (m > 1) { dx /= m; dy /= m; }
    knob.style.transform = 'translate(' + (dx * R).toFixed(1) + 'px,' + (dy * R).toFixed(1) + 'px)';
    const q = Math.min(1, m), k = q < DEAD ? 0 : (q - DEAD) / (1 - DEAD) / q; keys.sx = dx * k; keys.sy = dy * k; keys.run = m > (keys.run ? 0.95 : 1.12); stick.classList.toggle('run', keys.run); };
  const letGo = () => { if (id == null) return; id = null; clear(); knob.style.transform = ''; stick.classList.remove('on'); if (home) { stick.style.left = home[0]; stick.style.top = home[1]; } };
  const grab = (i, x, y) => { letGo(); id = i; if (!home) home = [stick.style.left, stick.style.top]; keys.grab = (keys.grab || 0) + 1;
    const r = zone.getBoundingClientRect(); cx = Math.max(x, r.left + 36); cy = Math.min(y, r.bottom - 36); /* room to push left and down even when the thumb lands at the edge */ place(cx, cy); stick.classList.add('on'); move(x, y); };
  // Dec 23 (Shawon, iPhone: the stick stuck to the top right and the boat went round and round). iOS sometimes never says that a finger was lifted
  // (long press, edge swipe, a scene cut). Then the old stick kept its direction and refused every new finger. Now: a new finger on the stick always
  // takes it over; every touch anywhere carries the list of fingers really on the glass, and if ours is not in it the stick lets go.
  const TE = 'ontouchstart' in window, holds = []; let seen = 0;
  if (TE) {
    zone.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; if (id != null && performance.now() - seen < 1200 && [...e.touches].some(q => q.identifier === id)) return; /* a second finger beside a live one */ seen = performance.now(); grab(t.identifier, t.clientX, t.clientY); }, { passive: false });
    zone.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === id) { seen = performance.now(); move(t.clientX, t.clientY); } }, { passive: false });
    const check = e => { const T = [...e.touches]; if (id != null && !T.some(t => t.identifier === id)) letGo(); if (!T.length) for (const f of holds) f(); else if (finger != null && e.type !== 'touchstart' && !T.some(t => B.bail.contains(t.target))) holds[0](); };
    for (const n of ['touchstart', 'touchend', 'touchcancel']) addEventListener(n, check, { capture: true, passive: true });
  }
  const mine = e => !(TE && e.pointerType === 'touch'); // a mouse or pen, or a browser without touch events
  zone.addEventListener('pointerdown', e => { if (!mine(e)) return; e.preventDefault(); try { zone.setPointerCapture(e.pointerId); } catch (x) {} grab('p' + e.pointerId, e.clientX, e.clientY); });
  zone.addEventListener('pointermove', e => { if (id === 'p' + e.pointerId) { if (e.pointerType === 'mouse' && !e.buttons) letGo(); else move(e.clientX, e.clientY); } });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, e => { if (id === 'p' + e.pointerId) letGo(); });
  const all = () => { letGo(); for (const f of holds) f(); };
  addEventListener('blur', all); addEventListener('pagehide', all); addEventListener('orientationchange', all); document.addEventListener('visibilitychange', () => { if (document.hidden) all(); });
  // a scene, the title or a menu takes the controls away: whatever was held is let go
  new MutationObserver(() => { const c = document.body.classList; if (c.contains('cine') || c.contains('poster')) all(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // ---- buttons
  let finger = null, again = null; // Jan 2: the boat drifts a hand too far and the button goes for a moment; a finger that still rests there goes on holding when it comes back, as a held E key does
  const B = {}; root.querySelectorAll('#tBtns button').forEach(b => { B[b.dataset.a] = b;
    if (b.dataset.a === 'bail') { const show = on => { b.classList.toggle('down', on); b.parentNode.classList.toggle('holding', on); }, up = () => { keys.bail = false; finger = null; show(false); }, off = e => { if (e.pointerId === finger) up(); }; holds.push(up); again = () => { if (finger != null && !keys.bail) { keys.bail = true; show(true); } };
      b.addEventListener('pointerdown', e => { e.preventDefault(); finger = e.pointerId; keys.bail = true; show(true); }); window.addEventListener('pointerup', off, true); window.addEventListener('pointercancel', e => { if (!b.hidden) off(e); }, true); b.addEventListener('pointerleave', e => { if (!b.hidden) off(e); }); return; }
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('down'); const f = actions[b.dataset.a]; f && f(); });
    const up = () => { b.classList.remove('down'); const g = actions[b.dataset.a + 'Up']; g && g(); }; holds.push(up); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); });
  root.addEventListener('contextmenu', e => e.preventDefault());

  let last = '', lastH = '';
  return {
    // st: { foot, fKind: null | 'foot' | 'boat', shop, shout, lamp, lampAlert, cans, engOn, engAlert }
    update(st) { const k = JSON.stringify(st); if (k === last) return; last = k;
      B.foot.hidden = !st.fKind; if (st.fKind) { B.foot.firstChild.outerHTML = ICON[st.fKind]; B.foot.querySelector('span').textContent = st.fKind === 'boat' ? 'Get in' : 'Ashore'; }
      B.buy.hidden = !st.shop; B.shout.hidden = !st.shout; B.bail.hidden = !st.bail; if (st.bail && B.bail.dataset.l !== st.bail) { B.bail.dataset.l = st.bail; B.bail.querySelector('span').textContent = st.bail; B.bail.firstChild.outerHTML = st.bail === 'Bail' ? ICON.bail : ICON.hand; } if (!st.bail) keys.bail = false; else again(); B.engine.hidden = !!st.foot;
      B.lamp.classList.toggle('on', !!st.lamp); B.lamp.classList.toggle('alert', !!st.lampAlert);
      B.engine.classList.toggle('on', !!st.engOn); B.engine.classList.toggle('alert', !!st.engAlert); B.engine.classList.toggle('empty', !st.cans && !st.engOn);
      B.engine.querySelector('em').textContent = st.cans; },
    // r: { hold, shout: null | { v: 0..1, txt, hi, full }, engine: 0..1 } the rings round the buttons; the number sits in the button and moves above the thumb while pressed
    rings(r) { const s = JSON.stringify([r.hold, r.shout, Math.round(r.engine * 60)]); if (s === lastH) return; lastH = s;
      for (const [b, h] of [[B.bail, r.hold], [B.shout, r.shout]]) { b.classList.toggle('hold', !!h); b.classList.toggle('full', !!h && !!h.full); b.classList.toggle('hi', !!h && !!h.hi); b.classList.toggle('num', !!h && !!h.txt); if (h) { b.style.setProperty('--p', Math.max(0, Math.min(1, h.v)).toFixed(3)); b.lastChild.textContent = h.txt; } }
      B.engine.style.setProperty('--p', r.engine.toFixed(3)); },
    release: all
  };
}
