// Touch controls for phones and tablets.
// Left thumb: a stick that appears where the thumb lands (up = row / walk, sideways = steer / turn, down = back-water,
// pushed right out on foot = run). Right thumb: chalk buttons for the lantern, the engine, stepping ashore, buying oil
// and shouting. Dragging anywhere else turns the camera (handled by the canvas in main.js).
// The stick writes into the same `keys` table the keyboard fills, so the game code does not know the difference.

const ICON = {
  foot: '<svg viewBox="0 0 30 30"><path d="M4 22 H26"/><path d="M9 17 L15 9 L21 17"/><path d="M15 9 V20"/></svg>',
  boat: '<svg viewBox="0 0 30 30"><path d="M3 14 Q15 25 27 14"/><path d="M6 14 H24"/><path d="M15 14 V6"/></svg>',
  buy: '<svg viewBox="0 0 30 30"><text x="15" y="22" text-anchor="middle" font-size="20" font-weight="700" stroke="none" fill="currentColor">৳</text></svg>',
  bail: '<svg viewBox="0 0 30 30"><path d="M4 12 H22 Q22 22 13 22 Q4 22 4 12Z"/><path d="M22 14 H27"/><path d="M9 7 Q10 4 12 6 M15 8 Q16 5 18 7"/></svg>',
  shout: '<svg viewBox="0 0 30 30"><path d="M5 12 V18 H9 L17 23 V7 L9 12Z"/><path d="M21 11 Q24 15 21 19"/><path d="M24 8 Q29 15 24 22"/></svg>',
  pause: '<svg viewBox="0 0 30 30"><path d="M11 8 V22 M19 8 V22"/></svg>',
  eng: '<svg viewBox="0 0 30 30"><path d="M8 10 H22 V26 H8Z"/><path d="M11 10 V6 H17 V10"/><path d="M11.5 14 L18.5 22 M18.5 14 L11.5 22" opacity=".45"/></svg>',
  lamp: '<svg viewBox="0 0 30 34"><path d="M10 7.5 Q15 1.5 20 7.5"/><path d="M11 7.6 H19 V10 H11Z"/><path d="M10.6 10.4 Q8.2 16.5 10.6 23.5 H19.4 Q21.8 16.5 19.4 10.4Z"/><path class="fl" d="M15 13 Q18 17.5 15 21 Q12 17.5 15 13Z"/><path d="M8.6 23.6 H21.4 L20.6 28.4 H9.4Z"/></svg>'
};

// Text written for a keyboard, reworded for touch. Used by every place that shows a hint.
export function touchText(s) {
  if (!s) return s;
  return String(s)
    .replace(/Walk down to your boat.*$/, 'Walk down to your boat · push the stick')
    .replace(/^<kbd>W<\/kbd> row.*$/, 'Stick up to row · sideways to steer').replace(/^<kbd>W<\/kbd> walk.*$/, 'Stick to walk · push it right out to run')
    .split(' · ').filter(p => !/<kbd>/.test(p)).join(' · ')
    .replace(/press H to shout!/, 'tap Shout!').replace(/Lantern · L\s+Engine · Shift/, 'Lantern out · Engine').replace(/Engine · Shift/, 'Engine')
    .replace(/ ?\((L|H|B|F|Shift)\)/g, '');
}

export function createTouch({ keys, actions }) {
  const root = document.createElement('div'); root.id = 'tc';
  root.innerHTML = '<div id="tZone"><div id="tStick"><i></i></div></div>' +
    '<button id="tPause" aria-label="Pause">' + ICON.pause + '</button>' +
    '<div id="tBtns">' +
    '<button data-a="bail" hidden>' + ICON.bail + '<span>Bail</span></button>' +
    '<button data-a="shout" hidden>' + ICON.shout + '<span>Shout</span></button>' +
    '<button data-a="buy" hidden>' + ICON.buy + '<span>Buy oil</span></button>' +
    '<button data-a="foot" hidden>' + ICON.foot + '<span>Ashore</span></button>' +
    '<button data-a="lamp">' + ICON.lamp + '<span>Lantern</span></button>' +
    '<button data-a="engine" class="big">' + ICON.eng + '<span>Engine</span><em>2</em></button>' +
    '</div>';
  document.body.appendChild(root); document.body.classList.add('touch');

  // ---- stick
  const zone = root.querySelector('#tZone'), stick = root.querySelector('#tStick'), knob = stick.firstChild, R = 54;
  let pid = null, cx = 0, cy = 0, home = null;
  const clear = () => { keys.w = keys.s = keys.a = keys.d = keys.shift = false; };
  const place = (x, y) => { const r = zone.getBoundingClientRect(); stick.style.left = (x - r.left) + 'px'; stick.style.top = (y - r.top) + 'px'; };
  const move = e => { let dx = (e.clientX - cx) / R, dy = (e.clientY - cy) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
    knob.style.transform = 'translate(' + (dx * R).toFixed(1) + 'px,' + (dy * R).toFixed(1) + 'px)';
    keys.w = dy < -0.3; keys.s = dy > 0.5; keys.a = dx < -0.34; keys.d = dx > 0.34; keys.shift = m > 0.93 && dy < -0.55; };
  const end = e => { if (e.pointerId !== pid) return; pid = null; clear(); knob.style.transform = ''; stick.classList.remove('on'); if (home) { stick.style.left = home[0]; stick.style.top = home[1]; } };
  zone.addEventListener('pointerdown', e => { if (pid != null) return; e.preventDefault(); pid = e.pointerId; try { zone.setPointerCapture(pid); } catch (x) {}
    if (!home) home = [stick.style.left, stick.style.top]; cx = e.clientX; cy = e.clientY; place(cx, cy); stick.classList.add('on'); move(e); });
  zone.addEventListener('pointermove', e => { if (e.pointerId === pid) move(e); });
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end); zone.addEventListener('lostpointercapture', end);
  addEventListener('blur', () => { pid = null; clear(); knob.style.transform = ''; });

  // ---- buttons
  const B = {}; root.querySelectorAll('#tBtns button').forEach(b => { B[b.dataset.a] = b;
    if (b.dataset.a === 'bail') { const up = () => { keys.bail = false; b.classList.remove('down'); }; b.addEventListener('pointerdown', e => { e.preventDefault(); keys.bail = true; b.classList.add('down'); }); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); return; }
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('down'); const f = actions[b.dataset.a]; f && f(); });
    const up = () => b.classList.remove('down'); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); });
  root.querySelector('#tPause').addEventListener('click', () => actions.pause && actions.pause());
  root.addEventListener('contextmenu', e => e.preventDefault());

  let last = '';
  return {
    // st: { foot, fKind: null | 'foot' | 'boat', shop, shout, lamp, lampAlert, cans, engOn, engAlert }
    update(st) { const k = JSON.stringify(st); if (k === last) return; last = k;
      B.foot.hidden = !st.fKind; if (st.fKind) { B.foot.firstChild.outerHTML = ICON[st.fKind]; B.foot.querySelector('span').textContent = st.fKind === 'boat' ? 'Get in' : 'Ashore'; }
      B.buy.hidden = !st.shop; B.shout.hidden = !st.shout; B.bail.hidden = !st.bail; if (st.bail) B.bail.querySelector('span').textContent = st.bail; if (!st.bail) keys.bail = false; B.engine.hidden = !!st.foot;
      B.lamp.classList.toggle('on', !!st.lamp); B.lamp.classList.toggle('alert', !!st.lampAlert);
      B.engine.classList.toggle('on', !!st.engOn); B.engine.classList.toggle('alert', !!st.engAlert); B.engine.classList.toggle('empty', !st.cans && !st.engOn);
      B.engine.querySelector('em').textContent = st.cans; },
    release() { pid = null; clear(); knob.style.transform = ''; }
  };
}
