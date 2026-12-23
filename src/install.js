// Put Majhi on a phone without an app store (Dec 23, Shawon: "No App But can be installed on my phone, for both iOS and Android").
// 1. registers sw.js, which keeps the game's files on the device; 2. the "Install on this phone" button on the title, on the
// turn-your-phone screen and in the menu; 3. a sheet: one tap on Android, three steps on iPhone; 4. once installed, the whole game downloads by itself.
const N = navigator, UA = N.userAgent, LINK = 'https://ishowkot.github.io/majhi/', $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const IPAD = /iPad/.test(UA) || (/Macintosh/.test(UA) && N.maxTouchPoints > 1), IOS = IPAD || /iPhone|iPod/.test(UA), ANDROID = /Android/.test(UA);
const INAPP = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|TikTok|musical_ly|Snapchat|WhatsApp|; wv\)/i.test(UA); // a browser inside another app: it cannot install anything
const IOSOTHER = IOS && /CriOS|EdgiOS|FxiOS/.test(UA), DEV = IPAD ? 'iPad' : IOS ? 'iPhone' : ANDROID ? 'phone' : 'computer';
const INSTALLED = N.standalone === true || matchMedia('(display-mode:standalone)').matches || (!document.fullscreenElement && matchMedia('(display-mode:fullscreen)').matches && (IOS || ANDROID));
const CAN = 'serviceWorker' in N && isSecureContext && (/\.github\.io$/.test(location.hostname) || /[?&]sw\b/.test(location.search)); // only on the public game, not in previews or tests
let done = INSTALLED, prompt = window._bip || null, saving = false, info = null, sheet = null;

const css = $('style'); css.textContent = `
#inT{display:block;margin:2px auto 0;padding:9px 16px 10px;min-height:44px;border:0;background:none;color:#fdf1dc;font:700 19px/1.2 var(--hud-f);letter-spacing:.04em;cursor:pointer;text-shadow:0 1px 8px #000;transition-delay:3.3s!important}#inT[hidden],#inR[hidden],#inM[hidden]{display:none!important}
#inT svg,#inR svg{width:19px!important;height:19px!important;margin-right:9px;vertical-align:-3px;fill:none;stroke:var(--amber)!important;stroke-width:2.6!important;stroke-linecap:round;stroke-linejoin:round;animation:none!important}
#inR{margin-top:16px;min-height:48px;padding:10px 20px;border:0;background:none;color:var(--chalk);font:700 19px/1.2 var(--hud-f);letter-spacing:.04em;text-transform:none}
#inT:focus-visible,#inR:focus-visible,.inC button:focus-visible{outline:2.5px solid var(--chalk);outline-offset:2px}
#inS{position:fixed;inset:0;z-index:70;display:grid;justify-items:center;align-items:center;overflow:auto;overscroll-behavior:contain;padding:calc(16px + env(safe-area-inset-top,0px)) calc(20px + env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) calc(20px + env(safe-area-inset-left,0px));background:rgba(8,6,4,.97);color:var(--chalk);font:600 19px/1.35 var(--hud-f);letter-spacing:.01em;text-align:left;cursor:default}
#inS .c{width:min(860px,100%)}
.inC .ab{display:grid;grid-template-columns:1fr 1fr;gap:26px clamp(26px,4vw,56px);align-items:start;max-width:860px}
#inP .ab{margin:0 6px;font:600 19px/1.35 var(--hud-f);letter-spacing:.01em}
#inS .hd{margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:16px}#inS h2{margin:0;font:700 34px/1.05 var(--hud-f);letter-spacing:.02em;text-transform:uppercase;filter:url(#chalk)}.inC h3.h{display:flex;align-items:center;gap:10px;margin:0 0 10px;font:700 25px/1.1 var(--hud-f);letter-spacing:.02em;color:var(--amber)}.inC h3 svg{width:22px;height:22px;flex:none;fill:none;stroke:var(--paint-gr);stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.inC p{margin:0 0 12px}.inC .q{color:#d9d0c0;font-size:17px}
.inC ol{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-direction:column;gap:12px}.inC li{display:grid;grid-template-columns:34px 1fr;gap:12px;align-items:center}.inC li>b{font:700 32px/1 var(--hud-f);color:var(--paint-or);text-align:center}
.inC li em{font-style:normal;color:#fff}.inC li svg{width:24px;height:24px;vertical-align:-6px;margin:0 3px;fill:none;stroke:var(--chalk);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.inC .go{border:0;background:none;color:var(--chalk);cursor:pointer;font:700 22px/1.1 var(--hud-f);letter-spacing:.03em}
#inP .go,#inS .go{color:#1a0d06}.inC .go{position:relative;isolation:isolate;min-height:56px;width:100%;padding:8px 18px;color:#1a0d06;margin:0 0 12px}.inC .go::before{content:'';position:absolute;inset:0;z-index:-1;background:url(brand/crack.svg) 0 0/150px 38px,var(--paint-or);filter:url(#rough)}.inC .go.g::before{background-color:var(--paint-gr)}.inC .go:disabled{cursor:default}.inC .go:active{transform:scale(.98)}
#inS .x{border:0;background:none;color:var(--chalk);cursor:pointer;width:48px;height:48px;flex:none}#inS .x svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round}
.inC .pb{height:18px;margin:2px 0 10px;background:rgba(243,236,224,.18);filter:url(#rough)}.inC .pb i{display:block;height:100%;width:var(--p,0%);background:url(brand/crack.svg) 0 0/120px 30px,var(--paint-gr);transition:width .3s}
@media(max-width:640px){.inC .ab{grid-template-columns:1fr}#inS .c{max-width:460px}}
@media(max-height:460px){#inS,#inP .ab{font-size:17px}#inS{align-items:start}#inS h2{font-size:27px}.inC h3.h{font-size:21px;margin-bottom:7px}.inC ol{gap:7px;margin-bottom:8px}.inC p{margin-bottom:8px}.inC .q{font-size:16px}.inC .go{min-height:46px}#inS .x{height:44px}.inC .ab{gap:18px 26px}}`;
document.head.append(css);

const DOWN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5v10M5.5 8.5 10 13l4.5-4.5M3 17.3h14"/></svg>';
const I = { share: '<svg viewBox="0 0 24 24" role="img" aria-label="Share"><path d="M12 14V3M8.5 6 12 2.8 15.5 6M8 9.5H5.5V21h13V9.5H16"/></svg>', dots: '<svg viewBox="0 0 24 24" role="img" aria-label="three dots"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="4"/></svg>', vdots: '<svg viewBox="0 0 24 24" role="img" aria-label="three dots"><path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="4"/></svg>', add: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>' };
const step = a => '<ol>' + a.map((s, i) => `<li><b>${i + 1}</b><span>${s}</span></li>`).join('') + '</ol>';

// ---- the storage worker
const ask = (m, wait = 90000) => new Promise(r => { const w = N.serviceWorker && N.serviceWorker.controller; if (!w) return r({ ok: false }); const c = new MessageChannel(), t = setTimeout(() => r({ ok: false }), wait); c.port1.onmessage = e => { clearTimeout(t); r(e.data); }; w.postMessage(m, [c.port2]); });
const status = async () => { info = CAN ? await ask({ ask: 'status' }, 8000) : null; if (info && !info.ok) info = null; labels(); return info; };
async function keepSeen() { // files that arrived before the worker was in charge: keep them too, one by one, from the browser's own cache
  if (N.connection && N.connection.saveData && !done) return; const s = await status(); if (!s) return; const miss = new Set(s.missing), root = new URL('./', location.href).href;
  for (const r of performance.getEntriesByType('resource')) { if (!r.name.startsWith(root)) { if (/fonts\.(gstatic|googleapis)\.com/.test(r.name)) await fetch(r.name).then(x => x.arrayBuffer(), () => {}); continue; }
    const p = decodeURIComponent(new URL(r.name).pathname.slice(new URL(root).pathname.length)); if (!miss.delete(p)) continue; if (saving) return; await ask({ ask: 'keep', path: p, url: r.name }); await new Promise(f => setTimeout(f, 250)); }
  status(); }
if (CAN) { const go = async () => { try { await N.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch (e) { return; }
    if (!N.serviceWorker.controller) await new Promise(r => N.serviceWorker.addEventListener('controllerchange', r, { once: true }));
    if (INSTALLED && N.storage && N.storage.persist) N.storage.persist().catch(() => {});
    status(); setTimeout(async () => { await keepSeen(); auto(); }, INSTALLED ? 4000 : 15000); };
  document.readyState === 'complete' ? go() : addEventListener('load', go);
  N.serviceWorker.addEventListener('message', e => { if (e.data && e.data.majhi === 'new-version') { newer = true; labels(); } }); }
let newer = false, bar = () => {}, have = 0, total = 0;

// installed = the whole game downloads by itself (Shawon, Dec 23: "by default download the whole game. Dont ask separately"), also what a new version changed.
// Two files at a time so the play stays smooth; a lost line pauses it and it goes on by itself, at the latest the next time the game opens.
let stuck = 0, again = 0;
async function auto() {
  if (!done || saving || !CAN) return; clearTimeout(again); saving = true; const s = await status(); if (!s) { saving = false; again = setTimeout(auto, 20000); return; }
  if (!s.missing.length) { saving = false; offline(); labels(); return; }
  if (N.storage && N.storage.persist) N.storage.persist().catch(() => {});
  let left = s.left, bad = 0, i = 0, got = 0; const show = bar = () => { have = s.total - left; total = s.total; views().forEach(count); labels(); };
  offline(); show();
  const one = async () => { while (i < s.missing.length && bad < 4) { const k = i++, r = await ask({ ask: 'keep', path: s.missing[k] }); if (r.ok) { left -= s.sizes[k]; got++; } else bad++; show(); } };
  await Promise.all([one(), one()]); saving = false; await status(); stuck = !info || !info.left ? 0 : got ? 1 : stuck + 1; offline();
  if (info && info.left && stuck < 6) again = setTimeout(auto, 5000 * 2 ** stuck); }
addEventListener('online', () => { stuck = 0; auto(); });

// ---- the two parts, the same everywhere: 1. the icon on the home screen, 2. playing without internet
const OK = '<svg viewBox="0 0 24 24" role="img" aria-label="done"><path d="M4 13l5.5 6L20 5"/></svg>';
const head = (x, ok) => $('h3', 'h', x + (ok ? OK : ''));
const views = () => document.querySelectorAll('.inC .off');
function offline() { views().forEach(fill); if (saving) bar(); }
function fill(o) { o.textContent = ''; const full = info && !info.left && !saving; o.append(head('Play without internet', full));
  if (full) { o.append($('p', '', `Every mission is on this ${DEV}. New versions still arrive by themselves when you are online.`)); return; }
  if (!done || !CAN) { o.append($('p', '', IOS ? `Open Majhi from its new icon on Wi-Fi. The whole game (about ${info ? Math.round(info.total / 1e6) : 70} MB) then downloads by itself, and every mission plays with no internet.` : `The whole game (about ${info ? Math.round(info.total / 1e6) : 70} MB) downloads by itself when you install. After that every mission plays with no internet.`)); return; } // an iPhone keeps the icon's files apart from Safari's
  if (!saving && info) { have = info.total - info.left; total = info.total; }
  o.append($('div', 'pb', '<i></i>'), $('p', 'pn'), $('p', 'q', saving || stuck < 1 ? 'The whole game is downloading by itself. You can go on playing.' : stuck < 4 ? 'Waiting for the connection. It goes on by itself.' : `It stopped. Check the connection and the free space on this ${DEV}. It tries again when you open Majhi.`)); count(o); }
const count = o => { const b = o.querySelector('.pb'); if (b) { b.style.setProperty('--p', total ? 100 * have / total + '%' : '0%'); o.querySelector('.pn').textContent = total ? `${Math.round(have / 1e6)} of ${Math.round(total / 1e6)} MB on this ${DEV}` : 'Getting ready'; } };
function how() { const d = $('div', 'how'); d.append(head('Icon on your home screen'.replace('home screen', IOS || ANDROID ? 'home screen' : 'computer'), done)); if (done) { d.append($('p', '', INSTALLED ? 'Majhi is installed and opens full screen from its own icon.' : 'Installed. Look for the Majhi icon.')); return d; }
  const link = async b => { try { await N.clipboard.writeText(LINK); b.textContent = 'Link copied'; } catch (e) { window.prompt('Copy this link', LINK); } }, copy = () => { const b = $('button', 'go', 'Copy the link'); b.addEventListener('click', () => link(b)); return b; };
  if (prompt) { const b = $('button', 'go', 'Install Majhi'); b.addEventListener('click', async () => { const p = prompt; if (!p) return; prompt = window._bip = null; p.prompt(); const r = await p.userChoice.catch(() => ({})); if (r.outcome === 'accepted') done = true; labels(); refresh(); auto(); });
    d.append($('p', '', 'It gets its own icon and opens full screen. No app store, free.'), b); }
  else if (INAPP) { d.append($('p', '', `This page is open inside another app, which cannot install it. Open it in ${IOS ? 'Safari' : 'Chrome'} first.`));
    if (ANDROID) { const a = $('button', 'go', 'Open in Chrome'); a.addEventListener('click', () => { location.href = 'intent://ishowkot.github.io/majhi/#Intent;scheme=https;package=com.android.chrome;end'; }); d.append(a); }
    d.append(copy()); }
  else if (IOS) d.innerHTML += step([IOSOTHER ? `Tap Share ${I.share} beside the address` : `Tap ${I.dots} by the address, then <span style="white-space:nowrap"><em>Share</em> ${I.share}</span><br><span class="q">On an older ${DEV}, Share is already on the bar</span>`, `Scroll down and tap <em>Add to Home Screen</em> ${I.add}`, 'Tap <em>Add</em>, then open Majhi from its new icon']);
  else if (ANDROID) d.innerHTML += step([`Tap ${I.vdots} at the top of Chrome`, 'Tap <em>Add to Home screen</em> or <em>Install app</em>', 'Tap <em>Install</em>, then open Majhi from its new icon']);
  else d.innerHTML += '<p>Open this page on your phone, or in Chrome or Edge here, and it can be installed with its own icon.</p>';
  return d; }
const parts = () => { const ab = $('div', 'ab'), o = $('div', 'off'), h = how(); INSTALLED ? ab.append(o, h) : ab.append(h, o); fill(o); return ab; };
const refresh = () => { document.querySelectorAll('.inC .ab').forEach(e => e.replaceWith(parts())); if (saving) bar(); };
const peek = () => { if (CAN && !saving) status().then(() => { if (!saving) offline(); }); };
function open() { // from the title and the turn-your-phone screen; in the menu the same two parts are a page of their own
  if (sheet) return; sheet = $('div', 'inC'); sheet.id = 'inS'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'inH'); document.body.append(sheet);
  for (const t of ['click', 'pointerdown', 'touchstart', 'keydown']) sheet.addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Escape') close(); }, { passive: true });
  const c = $('div', 'c'), h = $('div', 'hd', `<h2 id="inH">${INSTALLED ? 'Offline play' : 'Install Majhi'}</h2>`), x = $('button', 'x', '<svg viewBox="0 0 24 24"><path d="M5 5L19 19M19 5L5 19"/></svg>'); x.setAttribute('aria-label', 'Close'); x.addEventListener('click', close); h.append(x); c.append(h, parts()); sheet.append(c); if (saving) bar(); x.focus({ focusVisible: false }); peek(); }
function close() { if (sheet) sheet.remove(); sheet = null; }
const pane = document.getElementById('inP'), bM = document.getElementById('inM');
if (pane) { pane.classList.add('inC'); pane.append($('div', 'mh', '<span></span>'), parts()); bM.addEventListener('click', () => { refresh(); peek(); }); }

// ---- the buttons
const mk = (id, where, before) => { const b = $('button'); b.id = id; b.hidden = true; b.addEventListener('click', e => { e.stopPropagation(); if (newer && id === 'inT') location.reload(); else open(); }); where && where.insertBefore(b, before || null); return b; };
const bT = mk('inT', document.querySelector('#intro .foot'), document.querySelector('#intro .foot .small')), bR = mk('inR', document.getElementById('rot'));
function labels() { const inst = !done && (IOS || ANDROID || !!prompt), save = done && saving && total - have > 1e6;
  bT.hidden = !(inst || save || newer); bT.innerHTML = DOWN + (newer ? 'New version ready. Tap to load it' : inst ? `Install on this ${DEV}` : `Saving the game for offline play · ${Math.round(have / 1e6)} of ${Math.round(total / 1e6)} MB`);
  bR.hidden = !inst; bR.innerHTML = DOWN + `Install on this ${DEV}`;
  if (bM) { bM.hidden = !(inst || CAN); bM.textContent = INSTALLED ? 'Offline play' : 'Install & offline'; pane.querySelector('.mh span').textContent = bM.textContent; } }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = window._bip = e; labels(); refresh(); });
addEventListener('appinstalled', () => { done = true; prompt = window._bip = null; labels(); refresh(); auto(); });
labels();
