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
  let flash = 0, rhyK = 0, shownK = -1;

  // compass strip: 3 copies of 0..360 so it can scroll without seams; 2.6 px per degree
  const cmp = $('cmp'), strip = cmp && cmp.querySelector('.strip'), PX = 2.6;
  if (strip) { let h = ''; const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
    for (let d = -360; d <= 720; d += 15) { const n = ((d % 360) + 360) % 360, x = (d + 360) * PX; if (names[n]) h += `<b class="${n % 90 ? 's' : ''}" style="left:${x}px">${names[n]}</b>`; else h += `<i class="${n % 45 ? '' : 'm'}" style="left:${x}px"></i>`; }
    strip.innerHTML = h; const m0 = cmp.querySelector('.mk'); if (m0) m0.remove(); }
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
      const kmh = speed * 3.6; spd.textContent = kmh.toFixed(1);
      const k = Math.min(1, kmh / 30); if (Math.abs(k - shownK) > 0.004) { shownK = k; setBar('bSpd', k); }
      flash = Math.max(0, flash - dt * 1.6);
      rhyK += ((phase === 'idle' ? 0 : 0.25 + 0.55 * p01) + flash * 0.45 - rhyK) * Math.min(1, dt * 8); setBar('bRhy', rhyK);
      setBar('bCur', flow.speed / 1.2);
      cur.textContent = flow.state === 'slack' ? 'Slack water' : `${flow.state === 'flood' ? 'Flood' : 'Ebb'} · ${flow.speed.toFixed(1)} m/s`;
      arrow.style.transform = `rotate(${relAngle}rad)`; arrow.style.opacity = flow.state === 'slack' ? 0.3 : 1;
      warn.textContent = shallow > 0.35 ? 'Low tide shallows' : '';
    },
    // head: the camera's bearing in degrees (0 = north, 90 = east); list: [{deg, label}] place markers
    compass(head, list) {
      if (!strip) return; const W = cmp.clientWidth, half = W / 2;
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
