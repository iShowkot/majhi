// Minimal HUD: speed, tidal current, stroke rhythm ring, shallows warning. Plus a tuning panel.
export function createHud(TUNE) {
  const el = document.getElementById('hud');
  el.innerHTML = `<svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true"><circle cx="22" cy="22" r="18" class="trk"/><circle cx="22" cy="22" r="18" class="arc" id="hArc"/></svg>
    <div><div class="big" id="hSpd">0.0 km/h</div><div class="row"><span id="hArrow" class="arrow">↑</span><span id="hCur">Slack water</span></div><div class="warn" id="hWarn"></div></div>`;
  const arc = document.getElementById('hArc'), spd = document.getElementById('hSpd'), cur = document.getElementById('hCur'), arrow = document.getElementById('hArrow'), warn = document.getElementById('hWarn');
  const L = 2 * Math.PI * 18; arc.style.strokeDasharray = L;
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
      spd.textContent = (speed * 3.6).toFixed(1) + ' km/h';
      cur.textContent = flow.state === 'slack' ? 'Slack water' : `${flow.state === 'flood' ? 'Flood' : 'Ebb'} · ${flow.speed.toFixed(1)} m/s`;
      arrow.style.transform = `rotate(${relAngle}rad)`; arrow.style.opacity = flow.state === 'slack' ? 0.3 : 1;
      warn.textContent = shallow > 0.35 ? 'Low tide shallows' : '';
      arc.style.strokeDashoffset = L * (1 - (phase === 'idle' ? 0 : p01));
      flash = Math.max(0, flash - dt * 2.5);
      arc.style.stroke = flash > 0.5 ? 'var(--good)' : 'var(--accent)';
      el.style.setProperty('--glow', flash.toFixed(2));
    }
  };
}
