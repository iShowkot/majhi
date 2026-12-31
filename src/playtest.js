// Playtest kit (Dec 20, Shawon chose "Playtest kit first").
// - A small frame-rate meter in the corner: average FPS over the last second and the slowest frame.
// - Only with ?dev in the address (main.js, DEV); players never see it.
// - Press P (or the "Note" button) to mark a moment: it grabs a small picture of the screen, where you are and what is
//   happening, and lets you type a short note. Notes are kept in this browser (localStorage).
// - "Notes" opens the list; "Save all" downloads one HTML file with every note and picture, to send back.
// - Every 20 s the frame rate and place are logged too, so slow stretches show up even without a note.
export function createPlaytest({ canvas, getState, on }) {
  const KEY = 'majhi-playtest-1';
  let notes = []; try { notes = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  const perf = []; let acc = 0, n = 0, worst = 0, fps = 0, logT = 0, want = false, open = false;
  const css = document.createElement('style'); css.textContent = `
  #pt{position:fixed;left:14px;bottom:86px;z-index:30;font:12px/1.3 system-ui,sans-serif;color:#efe4cc;display:flex;gap:6px;align-items:center;opacity:.85}
  #pt .m{background:rgba(20,14,8,.62);border:1px solid rgba(230,190,120,.25);border-radius:8px;padding:4px 8px;font-variant-numeric:tabular-nums}
  #pt button{background:rgba(20,14,8,.62);color:#efe4cc;border:1px solid rgba(230,190,120,.35);border-radius:8px;padding:4px 9px;font:inherit;cursor:pointer}
  #pt button:hover{border-color:#ffc27a;color:#fff}
  #ptBox{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:40;background:rgba(24,17,10,.94);border:1px solid rgba(230,190,120,.4);border-radius:14px;padding:14px;width:min(520px,90vw);color:#efe4cc;font:14px system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.5)}
  #ptBox img{width:100%;border-radius:8px;display:block;margin-bottom:8px}
  #ptBox textarea{width:100%;box-sizing:border-box;height:70px;background:#120c07;color:#f4ead6;border:1px solid #5a4630;border-radius:8px;padding:8px;font:inherit}
  #ptBox .row{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}
  #ptBox button{background:#3a2a18;color:#f4ead6;border:1px solid #8a6a3c;border-radius:8px;padding:6px 12px;font:inherit;cursor:pointer}
  #ptBox .list{max-height:60vh;overflow:auto}#ptBox .it{display:flex;gap:8px;margin:6px 0;border-bottom:1px solid #3a2a18;padding-bottom:6px}#ptBox .it img{width:120px;margin:0}
  #ptBox small{opacity:.7}`;
  document.head.appendChild(css);
  const bar = document.createElement('div'); bar.id = 'pt'; bar.innerHTML = '<span class="m" title="frames per second · slowest frame">– fps</span><button class="note" title="Mark this moment (P)">Note · P</button><button class="all">Notes (0)</button>';
  document.body.appendChild(bar); const meter = bar.querySelector('.m'), allB = bar.querySelector('.all');
  const count = () => { allB.textContent = 'Notes (' + notes.length + ')'; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) { notes.forEach((x, i) => { if (i < notes.length - 8) x.img = ''; }); try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e2) {} } count(); };
  count();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function box(html) { close(); const b = document.createElement('div'); b.id = 'ptBox'; b.innerHTML = html; document.body.appendChild(b); open = true; return b; }
  function close() { const b = document.getElementById('ptBox'); b && b.remove(); open = false; }
  function grab() { // called right after a frame is drawn, so the canvas still holds it
    let img = ''; try { const c = document.createElement('canvas'), w = 480, h = Math.round(w * canvas.height / canvas.width); c.width = w; c.height = h; c.getContext('2d').drawImage(canvas, 0, 0, w, h); img = c.toDataURL('image/jpeg', 0.7); } catch (e) {}
    const st = getState(), N = { when: new Date().toLocaleString(), fps, worst: Math.round(worst), img, note: '', ...st };
    const b = box(`${img ? `<img src="${img}">` : ''}<small>${esc(N.when)} · ${esc(st.where || '')} · ${fps} fps</small><textarea placeholder="What did you notice here? (optional)"></textarea><div class="row"><button class="x">Cancel</button><button class="ok">Save note</button></div>`);
    const ta = b.querySelector('textarea'); ta.focus(); ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); b.querySelector('.ok').click(); } if (e.key === 'Escape') close(); });
    b.querySelector('.x').onclick = close; b.querySelector('.ok').onclick = () => { N.note = ta.value.trim(); notes.push(N); save(); close(); }; }
  function list() { const b = box(`<b>Playtest notes (${notes.length})</b><div class="list">${notes.map((x, i) => `<div class="it">${x.img ? `<img src="${x.img}">` : ''}<div><small>${esc(x.when)} · ${esc(x.where || '')} · ${x.fps} fps</small><br>${esc(x.note || '(no text)')}</div></div>`).join('') || '<p>No notes yet. Press P during play to mark a moment.</p>'}</div><div class="row"><button class="clr">Clear all</button><button class="x">Close</button><button class="dl">Save all as a file</button></div>`);
    b.querySelector('.x').onclick = close; b.querySelector('.clr').onclick = () => { if (b.dataset.sure) { notes = []; save(); close(); } else { b.dataset.sure = 1; b.querySelector('.clr').textContent = 'Click again to clear'; } };
    b.querySelector('.dl').onclick = download; }
  function download() { const html = `<!doctype html><meta charset="utf-8"><title>Majhi playtest notes</title><body style="font:14px system-ui;background:#1a120a;color:#eee;max-width:900px;margin:auto"><h1>Majhi playtest notes</h1><p>${esc(navigator.userAgent)} · screen ${screen.width}x${screen.height} · ${devicePixelRatio}x</p>`
      + notes.map(x => `<div style="margin:18px 0;border-top:1px solid #444;padding-top:10px">${x.img ? `<img src="${x.img}" style="width:100%;max-width:640px">` : ''}<p><b>${esc(x.note || '(no text)')}</b><br>${esc(x.when)} · ${esc(x.where || '')} · ${x.fps} fps (slowest frame ${x.worst} ms)<br><small>${esc(JSON.stringify(Object.fromEntries(Object.entries(x).filter(([k]) => !['img', 'note'].includes(k)))))}</small></p></div>`).join('')
      + `<h2>Frame rate log</h2><pre>${esc(perf.map(p => p.join('  ')).join('\n'))}</pre></body>`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = 'majhi-playtest-' + Date.now() + '.html'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 1000); }
  bar.querySelector('.note').onclick = () => { want = true; }; allB.onclick = list;
  addEventListener('keydown', e => { if (open) { if (e.key === 'Escape') close(); return; } if (on() && e.key.toLowerCase() === 'p' && !e.repeat && !/INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) want = true; });
  return {
    get open() { return open; },
    tick(dt) { acc += dt; n++; worst = Math.max(worst, dt * 1000);
      if (acc >= 1) { fps = Math.round(n / acc); meter.textContent = fps + ' fps · ' + Math.round(worst) + ' ms'; meter.style.color = fps < 24 ? '#ff9a7a' : fps < 40 ? '#ffd27a' : '#cfe8b0';
        if ((logT += acc) >= 20) { logT = 0; const st = getState(); perf.push([new Date().toLocaleTimeString(), fps + ' fps', Math.round(worst) + ' ms', st.where || '']); if (perf.length > 400) perf.shift(); }
        acc = 0; n = 0; worst = 0; } },
    afterDraw() { if (want) { want = false; grab(); } } };
}
