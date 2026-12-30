// Who plays Majhi (Dec 31, Shawon: "track how many people plays majhi, from which country, how long"). Google Analytics, in a property of its own:
// nothing here is shared with any other site. Counted: visits, play time, country and device (worked out by Google), and each mission's start, pass, fail and exit.
// Nobody is counted: in previews and tests (only the public address counts), when the browser asks not to be tracked, after "Off" in Settings,
// and in Europe until the player says yes. ?nocount in the address switches it off on this browser for good (for whoever builds the game).
const ID = 'G-JS7TZGLFRC', KEY = 'majhi-count', Q = location.search, N = navigator;
const get = (s, k) => { try { return s.getItem(k); } catch (e) { return null; } }, put = (s, k, v) => { try { s.setItem(k, v); } catch (e) {} };
if (/[?&]nocount\b/.test(Q)) put(localStorage, KEY, 'off');
const TEST = /[?&]counttest\b/.test(Q); // a trial on a local copy: everything runs, tests catch what would be sent
const PUBLIC = (location.hostname === 'ishowkot.github.io' && !N.webdriver && !/[?&](shot|cheats)\b/.test(Q)) || TEST;
const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })();
const ASK = !zone || /^(Europe\/|Arctic\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta)/.test(zone); // the clock tells the region; no address is looked up for it
const BLOCK = N.globalPrivacyControl === true || N.doNotTrack === '1';
const on = () => PUBLIC && !BLOCK && (get(localStorage, KEY) || (ASK ? 'ask' : 'on')) === 'on';
let live = false, asked = false, t0 = 0, now = get(sessionStorage, 'majhi-now') || null, whole = false; /* whole: the mission began on this page, so its seconds are known */ const early = [];
const utm = [...new URLSearchParams(Q)].filter(([k]) => /^utm_/.test(k)).map(a => a.map(encodeURIComponent).join('=')).join('&'); // where a shared link was posted; the rest of the address stays here
function gtag() { window.dataLayer.push(arguments); }
function begin() {
  if (live || !on()) return; live = true; window['ga-disable-' + ID] = false; if (asked) return; asked = true; window.dataLayer = window.dataLayer || [];
  gtag('js', new Date());
  // cookies of its own name, only on this address, and only for the folder of the game: they never meet another site's
  gtag('config', ID, { cookie_prefix: 'majhi', cookie_domain: location.hostname, cookie_path: new URL('.', location.href).pathname, cookie_flags: 'SameSite=Lax' + (location.protocol === 'https:' ? ';Secure' : ''), cookie_expires: 34128000, allow_google_signals: false, allow_ad_personalization_signals: false, send_page_view: false, page_title: 'Majhi', page_location: location.origin + location.pathname + (utm ? '?' + utm : '') });
  if (!get(sessionStorage, 'majhi-seen')) { put(sessionStorage, 'majhi-seen', '1'); gtag('event', 'page_view'); } // every mission loads the page anew: one visit is still one view
  early.splice(0).forEach(a => gtag('event', ...a));
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s); } // offline or blocked: it stays away and the game goes on
const send = (name, data) => { if (live) gtag('event', name, data); else if (PUBLIC && early.length < 20) early.push([name, data]); };
// "04 জলদস্যুর অবরোধ": number and name from the mission list in the menu, so a new mission needs nothing here
const title = id => { if (id === 'party') return '31 ending'; const b = document.querySelector(`#menu [data-q="${id}"]`), n = b && b.querySelector('b'), t = b && b.querySelector('.t'); return t ? (n.textContent + ' ' + t.textContent).trim().slice(0, 90) : id; };
let played = 0, last = 0; // seconds with the game in front, not the hours a tab lies forgotten
setInterval(() => { const t = Date.now(); if (!document.hidden && last && t - last < 5000) played += (t - last) / 1000; last = t; }, 1000);
const is = id => { now = id; id ? put(sessionStorage, 'majhi-now', id) : (() => { try { sessionStorage.removeItem('majhi-now'); } catch (e) {} })(); };
const about = id => ({ mission: title(id), ...(whole && now === id ? { seconds: Math.round(played - t0) } : {}) });
export const count = {
  start(id) { is(id); whole = true; t0 = played; send('mission_start', { mission: title(id) }); },
  end(id, ok) { send(ok ? 'mission_pass' : 'mission_fail', about(id)); is(null); },
  exit() { if (now) send('mission_exit', about(now)); is(null); }, // the menu's Exit, or another mission chosen half way
  explore() { is(null); send('free_rowing', {}); } };
{ let told = 0; setInterval(() => { if (played - told >= 300) { told = played; send('still_playing', {}); } }, 5000); } // a quiet half hour on the river would otherwise be taken for the end of the visit
begin();

// Settings: a row of its own under the controls
{ const foot = document.querySelector('#menu [data-p="set"] .mf'); if (foot) { const row = document.createElement('div'); row.className = 'sv'; foot.before(row); const d = document.createElement('div'); d.className = 'vr gq'; d.id = 'cntR';
  d.innerHTML = '<span class="vl" id="cntL">Player count</span><div class="gr" role="group" aria-labelledby="cntL" aria-describedby="cntN"><button data-c="on">On</button><button data-c="off">Off</button></div><span class="cn" id="cntN">Counts visits, country and play time. No name, no email. <a href="https://github.com/iShowkot/majhi/blob/main/PRIVACY.md" target="_blank" rel="noopener">Privacy</a></span>';
  const c = document.createElement('style'); c.textContent = `#cntR .gr{display:flex;gap:0 10px;margin-left:-9px}#cntR button{min-height:44px;min-width:44px;padding:0 9px;font:700 21px/1 var(--hud-f);letter-spacing:.03em;opacity:.6;filter:url(#chalk)}#cntR button[aria-pressed=true]{opacity:1;text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:7px;text-decoration-color:var(--amber)}#cntR a{color:inherit;text-decoration:underline;text-underline-offset:3px}#cntR a:hover{color:var(--amber)}
#cntA{position:fixed;z-index:40;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%);box-sizing:border-box;width:min(640px,calc(100% - 28px));padding:14px 20px;display:flex;align-items:center;gap:8px 18px;isolation:isolate;color:var(--chalk);font:600 18px/1.3 var(--hud-f);letter-spacing:.02em;text-align:left}#cntA::before{content:'';position:absolute;inset:0;z-index:-1;background:url(brand/crack.svg) 0 0/220px 56px,#26312f;filter:url(#rough)}#cntA p{margin:0;flex:1}#cntA a{color:inherit;text-underline-offset:3px}#cntA button{min-height:46px;min-width:58px;padding:0 12px;border:0;background:none;color:var(--chalk);font:700 22px/1 var(--hud-f);letter-spacing:.03em;text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:7px;text-decoration-color:var(--amber);cursor:pointer}#cntA button:hover{color:#ff9168}#cntA button:focus-visible,#cntR button:focus-visible{outline:2.5px solid var(--chalk);outline-offset:2px}
@media(max-height:460px),(max-width:560px){#cntA{font-size:16px;padding:8px 14px}#cntA button{font-size:20px;min-width:48px;padding:0 8px}}`; document.head.append(c); row.append(d);
  const mark = () => d.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', (b.dataset.c === 'on') === (BLOCK ? false : (get(localStorage, KEY) || (ASK ? 'off' : 'on')) === 'on')); b.disabled = BLOCK; });
  if (BLOCK) d.querySelector('#cntN').firstChild.textContent = 'Off, because this browser asks sites not to track. ';
  const set = v => { put(localStorage, KEY, v); if (v === 'on') begin(); else { live = false; early.length = 0; window['ga-disable-' + ID] = true;
    const p = new URL('.', location.href).pathname; for (const k of document.cookie.split(';').map(x => x.split('=')[0].trim())) if (/^majhi_ga/.test(k)) document.cookie = `${k}=;path=${p};domain=${location.hostname};max-age=0`; } mark(); const a = document.getElementById('cntA'); if (a) a.remove(); };
  d.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) set(b.dataset.c); }); mark();
  // Europe: ask first, on the title only, in a strip that never stands in the way of Play
  if (PUBLIC && !BLOCK && ASK && !get(localStorage, KEY)) { const a = document.createElement('div'); a.id = 'cntA'; a.setAttribute('role', 'region'); a.setAttribute('aria-label', 'Player count'); a.hidden = true;
    a.innerHTML = '<p>May we count your visit? It uses a cookie and Google Analytics. <a href="https://github.com/iShowkot/majhi/blob/main/PRIVACY.md" target="_blank" rel="noopener">Privacy</a></p><button data-c="on">Yes</button><button data-c="off">No</button>';
    a.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-c]'); if (b) set(b.dataset.c); }); document.body.append(a);
    const look = setInterval(() => { if (!a.isConnected) return clearInterval(look); a.style.display = document.body.classList.contains('poster') && !document.getElementById('load') ? '' : 'none'; a.hidden = false; }, 400); a.style.display = 'none'; } } }
