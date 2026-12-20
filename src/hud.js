// Minimal HUD: speed, tidal current, stroke rhythm ring, shallows warning. Plus a tuning panel.
export function createHud(TUNE) {
  const el = document.getElementById('hud');
  // Dec 20 (Shawon): speed beside the map, in a modern game style: a 270-degree dial (0-15 km/h) with the number in the middle,
  // a ring that lights on each good stroke, and the tidal current as a small pill underneath
  const R = 46, C = 59, A0 = 135, SPAN = 270, pol = (a, r) => [C + r * Math.cos(a * Math.PI / 180), C + r * Math.sin(a * Math.PI / 180)];
  const arcD = (r) => { const [x0, y0] = pol(A0, r), [x1, y1] = pol(A0 + SPAN, r); return `M${x0} ${y0} A${r} ${r} 0 1 1 ${x1} ${y1}`; };
  let ticks = ''; for (let k = 0; k <= 15; k += 3) { const a = A0 + SPAN * k / 15, [x0, y0] = pol(a, R - 9), [x1, y1] = pol(a, R - 5); ticks += `<line class="tick" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"/>`; }
  el.innerHTML = `<div class="warn" id="hWarn"></div><div class="dial"><svg viewBox="0 0 118 118" width="118" height="118" aria-hidden="true"><defs><linearGradient id="hG" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffcf7a"/><stop offset="1" stop-color="#ff8a3a"/></linearGradient></defs>
    <circle cx="59" cy="59" r="56" class="bg"/><circle cx="59" cy="59" r="55" class="rhy" id="hRhy"/><path d="${arcD(R)}" class="trk"/><path d="${arcD(R)}" class="arc" id="hArc"/>${ticks}</svg>
    <div class="num"><div class="big" id="hSpd">0.0</div><div class="unit">KM/H</div></div></div>
    <div class="cur"><span id="hArrow" class="arrow">↑</span><span id="hCur">Slack water</span></div>`;
  const arc = document.getElementById('hArc'), spd = document.getElementById('hSpd'), cur = document.getElementById('hCur'), arrow = document.getElementById('hArrow'), warn = document.getElementById('hWarn'), rhy = document.getElementById('hRhy');
  const L = Math.PI * 2 * R * SPAN / 360; arc.style.strokeDasharray = L; arc.style.strokeDashoffset = L;
  let flash = 0;
  const panel = document.getElementById('tune');
  const sliders = [['thrust', 'Stroke power', 200, 1400, 10], ['dragF', 'Water drag', 10, 80, 1], ['rudder', 'Haal steering', 10, 120, 1], ['scull', 'Turn when slow', 20, 300, 5], ['mass', 'Boat weight', 200, 800, 10], ['current', 'Tide current', 0, 1.5, 0.05]];
  const def = { ...TUNE };
  try { Object.assign(TUNE, JSON.parse(localStorage.getItem('majhi-tune-2') || '{}')); } catch (e) {}
  panel.querySelector('.sl').innerHTML = sliders.map(([k, label, a, b, st]) => `<label>${label}<span id="tv-${k}"></span><input type="range" id="t-${k}" min="${a}" max="${b}" step="${st}" value="${TUNE[k]}"></label>`).join('');
  const save = () => { try { localStorage.setItem('majhi-tune-2', JSON.stringify(Object.fromEntries(sliders.map(([k]) => [k, TUNE[k]])))); } catch (e) {} };
  const show = () => sliders.forEach(([k]) => { document.getElementById('tv-' + k).textContent = (+TUNE[k]).toFixed(TUNE[k] < 2 ? 2 : 0); document.getElementById('t-' + k).value = TUNE[k]; });
  panel.addEventListener('input', e => { const k = e.target.id.slice(2); if (k in TUNE) { TUNE[k] = +e.target.value; show(); save(); } });
  document.getElementById('tReset').addEventListener('click', () => { sliders.forEach(([k]) => TUNE[k] = def[k]); show(); save(); });
  document.getElementById('tuneBtn').addEventListener('click', e => { const open = panel.hidden; panel.hidden = !open; e.currentTarget.setAttribute('aria-pressed', open); });
  show();
  return {
    pulse(good) { flash = good ? 1 : 0.4; },
    update(dt, { speed, flow, relAngle, p01, phase, shallow }) {
      const kmh = speed * 3.6; spd.textContent = kmh.toFixed(1); arc.style.strokeDashoffset = L * (1 - Math.min(1, kmh / 15));
      cur.textContent = flow.state === 'slack' ? 'Slack water' : `${flow.state === 'flood' ? 'Flood' : 'Ebb'} · ${flow.speed.toFixed(1)} m/s`;
      arrow.style.transform = `rotate(${relAngle}rad)`; arrow.style.opacity = flow.state === 'slack' ? 0.3 : 1;
      warn.textContent = shallow > 0.35 ? 'Low tide shallows' : '';
      flash = Math.max(0, flash - dt * 2.5);
      rhy.style.stroke = `rgba(255,214,150,${(phase === 'idle' ? 0 : 0.12 + 0.25 * p01) + flash * 0.6})`; // the stroke rhythm breathes on the outer ring
    }
  };
}
