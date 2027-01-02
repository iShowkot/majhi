// Game HUD (Dec 20, Shawon's chalk-and-paint reference): big chalk speed number with three painted, cracked,
// segmented bars beside the map (speed, stroke rhythm, tidal current), a compass strip at the top with place markers,
// and the tuning panel for the test tools.
export function createHud(TUNE) {
  const el = document.getElementById('hud');
  const oar = '<svg viewBox="0 0 20 16"><path d="M2 14 L13 3 M12 2 Q17 0 18 2 Q19 4 15 6 Q13 6 12 4"/></svg>';
  const beat = '<svg viewBox="0 0 20 16"><path d="M1 9 H6 L8 3 L11 14 L13 7 L14.5 9 H19"/></svg>';
  const wave = '<svg viewBox="0 0 20 16"><path d="M1 6 Q4 3 7 6 T13 6 T19 6 M1 12 Q4 9 7 12 T13 12 T19 12"/></svg>';
  const bar = (cls, id) => `<div class="bar ${cls}"><i class="t"></i><i class="f" id="${id}"></i><i class="mk" id="${id}M"></i></div>`;
  el.innerHTML = `<div class="warn" id="hWarn"></div><div class="spd"><b id="hSpd">0.0</b><small>KM/H</small></div>
    <div class="row" title="Speed">${oar}${bar('or', 'bSpd')}</div>
    <div class="row x" title="Stroke rhythm">${beat}${bar('gr thin', 'bRhy')}</div>
    <div class="row x" title="Tidal current">${wave}${bar('bl thin', 'bCur')}</div>
    <div class="cur"><span id="hArrow" class="arrow">↑</span><span id="hCur">Slack water</span></div>`;
  const $ = id => document.getElementById(id);
  const spd = $('hSpd'), cur = $('hCur'), arrow = $('hArrow'), warn = $('hWarn');
  const setBar = (id, k) => { const p = (Math.max(0, Math.min(1, k)) * 100).toFixed(1) + '%'; $(id).style.width = p; $(id + 'M').style.left = p; };
  let flash = 0, rhyK = 0, shownK = -1, spdT = 0, spdS = '';

  // compass strip: 3 copies of 0..360 so it can scroll without seams; 2.6 px per degree
  const cmp = $('cmp'), strip = cmp && cmp.querySelector('.strip'), PX = 2.6;
  if (strip) { let h = ''; const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
    for (let d = -360; d <= 720; d += 15) { const n = ((d % 360) + 360) % 360, x = (d + 360) * PX; if (names[n]) h += `<b class="${n % 90 ? 's' : ''}" style="left:${x}px">${names[n]}</b>`; else h += `<i class="${n % 45 ? '' : 'm'}" style="left:${x}px"></i>`; }
    strip.innerHTML = h; const m0 = cmp.querySelector('.mk'); if (m0) m0.remove(); }
  // Dec 23: the compass as a picture. The chalk look is made once per word, then the pieces are only moved.
  const CV = strip && (() => { const c = document.createElement('canvas'), x = c.getContext('2d'); if (!x) return null; const FX = typeof x.filter === 'string'; // Safari has no filters on a canvas: there the chalk is worked out by hand, once a word (rough below)
    const src = $('chalk'); if (!src) return null; const cs = getComputedStyle(cmp), ink = cs.getPropertyValue('--chalk').trim() || '#f3ece0', amber = cs.getPropertyValue('--amber').trim() || '#ffb24a', fam = cs.getPropertyValue('--hud-f').trim() || 'sans-serif';
    let D = 0, W = 0, tape = null, frame = null, fade = null, last = '', labels = new Map(); cmp.classList.add('cv'); cmp.appendChild(c);
    const chalk = src.cloneNode(true); chalk.id = 'chalkC'; src.parentNode.appendChild(chalk);
    // the same two things as the chalk filter: the edges wander by a pixel or so, and grains are missing
    const rnd = new Float32Array(4096).map(() => Math.random()), at = (X, Y) => rnd[(X * 73 + Y * 179) & 4095], noise = (X, Y) => { const i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j; return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
    const rough = (a, g) => { const w = a.width, h = a.height; if (!w || !h) return; g.setTransform(1, 0, 0, 1, 0, 0); const I = g.getImageData(0, 0, w, h), O = g.createImageData(w, h), s = new Uint32Array(I.data.buffer), o = new Uint32Array(O.data.buffer), px = O.data, f = 0.9 / D, m = 1.5 * D;
      for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) { const p = Math.max(0, Math.min(w - 1, Math.round(X + (noise(X * f, Y * f) - 0.5) * m))), q = Math.max(0, Math.min(h - 1, Math.round(Y + (noise(X * f + 31, Y * f + 57) - 0.5) * m))), c = s[q * w + p], i = Y * w + X; if (!(c >>> 24)) continue; o[i] = c; px[i * 4 + 3] *= Math.min(1, 1.35 - 0.75 * noise(X * 1.7 / D + 9, Y * 1.7 / D)); }
      g.putImageData(O, 0, 0); };
    const piece = (w, h, draw) => { const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = Math.ceil(w * D); a.height = b.height = Math.ceil(h * D); const g = a.getContext('2d'); g.scale(D, D); g.fillStyle = ink; draw(g); const q = b.getContext('2d'); if (!FX) { rough(a, g); q.shadowColor = 'rgba(0,0,0,.7)'; q.shadowBlur = 3 * D; q.shadowOffsetY = D; q.drawImage(a, 0, 0); return b; } q.filter = `url(#chalkC) drop-shadow(0 ${D}px ${3 * D}px rgba(0,0,0,.7))`; q.drawImage(a, 0, 0); return b; };
    const text = (g, t, px, sp) => { g.font = `700 ${px}px ${fam}`; if ('letterSpacing' in g) g.letterSpacing = (px * sp).toFixed(2) + 'px'; g.textAlign = 'center'; g.textBaseline = 'middle'; };
    const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' }, M = 40, T = 360 * PX;
    const scale = () => Math.min(3, (devicePixelRatio || 1) * (cmp.currentCSSZoom || 1)); // big screens zoom the HUD
    const bake = () => { D = scale(); W = cmp.clientWidth; c.width = Math.round(W * D); c.height = Math.round(54 * D); labels.clear(); last = '';
      const f = src.querySelectorAll('feTurbulence'), F = chalk.querySelectorAll('feTurbulence'); f.forEach((e, i) => F[i].setAttribute('baseFrequency', e.getAttribute('baseFrequency') / D)); chalk.querySelector('feDisplacementMap').setAttribute('scale', 2.2 * D);
      tape = piece(T + M * 2, 40, g => { for (let d = -30; d <= 390; d += 15) { const n = (d + 360) % 360, X = M + d * PX; if (names[n]) { const s = n % 90; g.globalAlpha = s ? 0.7 : 1; text(g, names[n], s ? 11 : 15, 0.04); g.fillText(names[n], X, s ? 10.5 : 9.5); } else { g.globalAlpha = n % 45 ? 0.75 : 1; g.fillRect(X, 18, 1.6, 8); } } });
      frame = piece(W, 54, g => { g.globalAlpha = 0.85; g.fillRect(0, 27, W, 1.6); g.globalAlpha = 1; g.beginPath(); g.moveTo(W / 2 - 4, 37); g.lineTo(W / 2 + 4, 37); g.lineTo(W / 2, 31); g.fill(); });
      fade = x.createLinearGradient(0, 0, c.width, 0); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(0.18, '#000'); fade.addColorStop(0.82, '#000'); fade.addColorStop(1, 'rgba(0,0,0,0)'); };
    const label = t => { let L = labels.get(t); if (!L) { if (labels.size > 40) labels.clear(); L = piece(200, 54, g => { g.fillStyle = amber; g.save(); g.translate(100, 26); g.rotate(Math.PI / 4); g.shadowColor = 'rgba(255,190,90,.8)'; g.shadowBlur = 8 * D; g.fillRect(-5, -5, 10, 10); g.restore(); g.globalAlpha = 0; }); { const q = L.getContext('2d'); q.save(); q.filter = 'none'; q.shadowColor = 'transparent'; q.setTransform(D, 0, 0, D, 0, 0); text(q, t, 13, 0.08); q.lineJoin = 'round'; q.lineWidth = 3; q.strokeStyle = 'rgba(16,11,7,.62)'; q.strokeText(t, 100, 43.5); q.fillStyle = '#ffc36b'; q.fillText(t, 100, 43.5); q.restore(); } // Jan 1: the words without grains and with a dark edge: over a bright sky nobody could read them
      labels.set(t, L); } return L; };
    document.fonts && document.fonts.ready.then(() => { D = 0; });
    let look = 0; return (head, list) => { if (!D || look-- <= 0 ? (look = 20, cmp.clientWidth !== W || !D || D !== scale()) : false) { /* asking for the width makes the browser lay the whole page out: 20 times less often */ if (!cmp.clientWidth) return; bake(); }
      const h = ((head % 360) + 360) % 360, half = W / 2, foot = document.body.classList.contains('onfoot'), ms = foot ? [] : list.map(L => { const d = ((L.deg - head + 540) % 360) - 180, p = d * PX; return [Math.max(-half + 95, Math.min(half - 95, p)), Math.abs(p) > half - 95 ? 0.7 : 1, L.label]; }); if (ms.length > 1) { const near = [...ms].sort((m, n) => Math.abs(m[0]) - Math.abs(n[0])), kept = []; for (const m of near) { if (kept.some(k => Math.abs(k[0] - m[0]) < 185)) m[2] = ''; else kept.push(m); } } // Jan 2: two places in nearly one direction: the one he looks at keeps its name, the other only its mark
      const key = Math.round(h * PX * D) + '|' + ms.map(m => m[0].toFixed(1) + m[1] + m[2]).join('|'); if (key === last) return; last = key;
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, c.width, c.height); const o = Math.round((half - h * PX) * D);
      for (const k of [-1, 0, 1]) { const a = o + k * Math.round(T * D); if (a < c.width && a + T * D > 0) x.drawImage(tape, M * D, 0, T * D, tape.height, a, 0, T * D, tape.height); }
      x.drawImage(frame, 0, 0); for (const [p, a, t] of ms) { x.globalAlpha = a; x.drawImage(label(t), Math.round((half + p - 100) * D), 0); }
      x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.fillStyle = fade; x.fillRect(0, 0, c.width, c.height); }; })();
  const marks = [];
  const markEl = (i) => { while (marks.length <= i) { const m = document.createElement('div'); m.className = 'mk hide'; m.innerHTML = '<b></b><span></span>'; cmp.appendChild(m); marks.push(m); } return marks[i]; };

  const panel = $('tune');
  const sliders = [['thrust', 'Stroke power', 200, 3000, 10], ['dragF', 'Water drag', 10, 80, 1], ['rudder', 'Haal steering', 10, 120, 1], ['scull', 'Turn when slow', 20, 300, 5], ['mass', 'Boat weight', 200, 800, 10], ['current', 'Tide current', 0, 1.5, 0.05]];
  const def = { ...TUNE };
  try { Object.assign(TUNE, JSON.parse(localStorage.getItem('majhi-tune-3') || '{}')); } catch (e) {}
  panel.querySelector('.sl').innerHTML = sliders.map(([k, label, a, b, st]) => `<label>${label}<span id="tv-${k}"></span><input type="range" id="t-${k}" min="${a}" max="${b}" step="${st}" value="${TUNE[k]}"></label>`).join('');
  const save = () => { try { localStorage.setItem('majhi-tune-3', JSON.stringify(Object.fromEntries(sliders.map(([k]) => [k, TUNE[k]])))); } catch (e) {} };
  const show = () => sliders.forEach(([k]) => { $('tv-' + k).textContent = (+TUNE[k]).toFixed(TUNE[k] < 2 ? 2 : 0); $('t-' + k).value = TUNE[k]; });
  panel.addEventListener('input', e => { const k = e.target.id.slice(2); if (k in TUNE) { TUNE[k] = +e.target.value; show(); save(); } });
  $('tReset').addEventListener('click', () => { sliders.forEach(([k]) => TUNE[k] = def[k]); show(); save(); });
  $('tuneBtn').addEventListener('click', e => { const open = panel.hidden; panel.hidden = !open; e.currentTarget.setAttribute('aria-pressed', open); });
  show();
  return {
    pulse(good) { flash = good ? 1 : 0.5; },
    update(dt, { speed, flow, relAngle, p01, phase, shallow }) {
      const kmh = speed * 3.6; if ((spdT -= dt) <= 0) { const s = kmh.toFixed(1); if (s !== spdS) { spdS = s; spd.textContent = s; spdT = 0.1; } } // ten changes a second read the same as sixty
      const k = Math.min(1, kmh / 30); if (Math.abs(k - shownK) > 0.004) { shownK = k; setBar('bSpd', k); }
      flash = Math.max(0, flash - dt * 1.6);
      rhyK += ((phase === 'idle' ? 0 : 0.25 + 0.55 * p01) + flash * 0.45 - rhyK) * Math.min(1, dt * 8);
      const w = shallow > 0.35 && !window._fixCam ? 'Low tide shallows' : ''; if (warn.textContent !== w) warn.textContent = w;
      if (!document.body.classList.contains('dev')) return; // the rest is only shown with the test tools
      setBar('bRhy', rhyK);
      setBar('bCur', flow.speed / 1.2);
      cur.textContent = flow.state === 'slack' ? 'Slack water' : `${flow.state === 'flood' ? 'Flood' : 'Ebb'} · ${flow.speed.toFixed(1)} m/s`;
      arrow.style.transform = `rotate(${relAngle}rad)`; arrow.style.opacity = flow.state === 'slack' ? 0.3 : 1;
    },
    // head: the camera's bearing in degrees (0 = north, 90 = east); list: [{deg, label}] place markers
    compass(head, list) {
      if (!strip) return; if (CV) return CV(head, list || []); const W = cmp.clientWidth, half = W / 2;
      strip.style.transform = `translateX(${(half - (head + 360) * PX).toFixed(1)}px)`;
      list = list || [];
      for (let i = 0; i < Math.max(list.length, marks.length); i++) { const m = markEl(i), L = list[i];
        if (!L) { m.style.opacity = 0; continue; }
        const d = ((L.deg - head + 540) % 360) - 180, x = Math.max(-half + 95, Math.min(half - 95, d * PX));
        m.classList.remove('hide'); m.style.left = (half + x).toFixed(1) + 'px'; m.style.opacity = Math.abs(d * PX) > half - 95 ? 0.7 : 1;
        const sp = m.querySelector('span'); if (sp.textContent !== L.label) sp.textContent = L.label; }
    }
  };
}
