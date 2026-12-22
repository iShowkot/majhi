// The full map (Dec 22, Shawon: "The map can be still better than the current one"): a painted river chart that fills the screen.
// Zoom (wheel, pinch, + / -), drag, click a place for its card and the way there by water. The sheet is painted once, in small slices, while you play.
// Drawn in the menus' own chalk and paint (Dec 22, Shawon picked "C: full paint" from three sketches): cracked green land, HUD-blue rivers, amber clearings.
const LOOK = { bg: [20, 17, 14], w0: [111, 184, 224], w1: [88, 160, 202], ring: [243, 236, 224], ringA: 0.36, l0: [66, 122, 86], l1: [55, 105, 74], mead: [226, 160, 70] };
// "C but it should reflect the day and night": the light falls on the sheet by the game's own time.
// mul = the light, veil = mist over everything, sun = [side, colour] low sun from the east (1) or west (-1), lamp = how much lanterns and lit ghats glow, edge = darkness at the rim
const LIGHT = {
  noon: { mul: [255, 250, 236], veil: [255, 255, 255, 0], sun: [0, 255, 214, 140, 0], lamp: 0, edge: 0.28 },
  fog: { mul: [214, 220, 216], veil: [206, 214, 210, 0.24], sun: [0, 255, 230, 200, 0], lamp: 0.1, edge: 0.2 },
  rain: { mul: [150, 164, 174], veil: [120, 134, 144, 0.14], sun: [0, 180, 190, 200, 0], lamp: 0.35, edge: 0.45 },
  dawn: { mul: [226, 196, 206], veil: [240, 190, 176, 0.07], sun: [1, 255, 176, 138, 0.42], lamp: 0.25, edge: 0.32 },
  dusk: { mul: [232, 178, 172], veil: [120, 50, 40, 0.06], sun: [-1, 255, 126, 58, 0.27], lamp: 0.5, edge: 0.45 },
  night: { mul: [122, 152, 206], veil: [30, 48, 92, 0.05], sun: [0, 168, 189, 232, 0], lamp: 1, edge: 0.5 } };
const LNAME = { noon: 'Noon', fog: 'Fog', rain: 'Rain', dawn: 'Dawn', dusk: 'Dusk', night: 'Night' };
const INK = '#f3ece0', DARK = '#1a1512', PAPER = LOOK.bg; const crack = new Image(); crack.src = 'brand/crack.svg';
const ICF = { '#c8452f': '#e2643a', '#e9d9b4': 'rgba(243,236,224,.22)', '#efe3c4': 'rgba(243,236,224,.22)', '#8a9a55': '#6fae80', '#d9822b': '#ffbf5a', '#b98d58': '#c98f45', '#4a3824': '#1d2a29', '#5a3a22': '#1d2a29' };
const h2 = (x, y, s = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const mix = (a, b, k) => a + (b - a) * k, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const slow = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(h2(i, j), h2(i + 1, j), u), mix(h2(i, j + 1), h2(i + 1, j + 1), u), v); };

// the noise is read from a small wrapped table (32 x 32 cells, 8 samples each): the sheet has 14 million pixels
const NT = 256, NTAB = new Float32Array(NT * NT); { const w = (a, b) => slow(a, b), n = 32; for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) { const x = i / 8, y = j / 8, u = ss(0, 1, cl((x - n + 4) / 4, 0, 1)), v = ss(0, 1, cl((y - n + 4) / 4, 0, 1)); NTAB[j * NT + i] = mix(mix(w(x, y), w(x - n, y), u), mix(w(x, y - n), w(x - n, y - n), u), v); } }
const vn = (x, y) => { x = x * 8 + 8192; y = y * 8 + 8192; const i = x | 0, j = y | 0, f = x - i, g = y - j, a = i & 255, b = (i + 1) & 255, c = (j & 255) * NT, d = ((j + 1) & 255) * NT; return (NTAB[c + a] * (1 - f) + NTAB[c + b] * f) * (1 - g) + (NTAB[d + a] * (1 - f) + NTAB[d + b] * f) * g; };

export function makeBigMap({ MAP, meadow, places, touch, get }) {
  const H = MAP.half, K = touch ? 1 : 2, BN = Math.round(2 * H * K); // K = painted pixels per game metre
  const $ = id => document.getElementById(id), root = $('mapUI'), cv = $('bigMap'), c = cv.getContext('2d'), card = $('mapCard'), list = $('mapList');
  // ---------- the painted sheet
  const base = document.createElement('canvas'); let row = 0, stage = 0, ready = false, g = null, im = null, t1 = null; const B = MAP.bankD, STRIP = 32;
  const paintRow = j0 => { const d8 = im.data; for (let j = 0; j < STRIP; j++) for (let i = 0; i < BN; i++) { const x = (i + 0.5) / K - H, z = (j + j0 + 0.5) / K - H, d = B(x, z) + (vn(x * 0.35, z * 0.35) - 0.5) * 0.5, k = (j * BN + i) * 4;
      const wash = vn(x * 0.02, z * 0.02) * 0.6 + vn(x * 0.07 + 9, z * 0.07) * 0.4 - 0.5, gr = (NTAB[(i * 7919 + (j + j0) * 104729 + ((i * (j + j0 + 3)) >> 3)) & 65535] - 0.5) * 11; let r, q, b;
      if (d < 0) { const dp = ss(0, 26, -d), A = LOOK.w0, C = LOOK.w1, L = LOOK.ring; r = mix(A[0], C[0], dp); q = mix(A[1], C[1], dp); b = mix(A[2], C[2], dp);
        for (const [at, w, a] of [[3, 0.6, 1], [6.6, 0.5, 0.6], [11, 0.45, 0.35]]) { const e = Math.abs(-d - at + wash * 1.4); if (e < w && gr > -3.5) { const n = a * LOOK.ringA * (1 - e / w); r = mix(r, L[0], n); q = mix(q, L[1], n); b = mix(b, L[2], n); } }
        r += wash * 16; q += wash * 18; b += wash * 18; }
      else { const f = ss(2, 18, d), mk = ss(0.25, 0.6, meadow(x, z) + wash * 0.4), A = LOOK.l0, C = LOOK.l1, M = LOOK.mead; r = mix(mix(A[0], C[0], f), M[0], mk); q = mix(mix(A[1], C[1], f), M[1], mk); b = mix(mix(A[2], C[2], f), M[2], mk); r += wash * 20; q += wash * 24; b += wash * 20; }
      const e = Math.abs(d + (NTAB[((i * 3) & 255) + ((j + j0) * 3 & 255) * NT] - 0.5) * 0.9); if (e < 1.25 && gr > -3.4) { const n = 0.95 * (1 - ss(0.7, 1.25, e)); r = mix(r, 243, n); q = mix(q, 236, n); b = mix(b, 224, n); } // a chalk shoreline, broken where the chalk skips
      const ed = Math.min(H - Math.abs(x), H - Math.abs(z)) + (vn(x * 0.06, z * 0.06) - 0.5) * 22 + (vn(x * 0.5, z * 0.5) - 0.5) * 5, pk = 1 - ss(12, 14, ed); r = mix(r, PAPER[0], pk); q = mix(q, PAPER[1], pk); b = mix(b, PAPER[2], pk); // the paint ends in a rough brushed edge
            d8[k] = r + gr; d8[k + 1] = q + gr; d8[k + 2] = b + gr; d8[k + 3] = 255; } g.putImageData(im, 0, j0); };
  // little mangroves: dabs of paint on stilt roots
  const trees = () => { const out = [], T = ['#17301f', ['#24563a', '#2c623f', '#1f4b33'], 'rgba(170,224,180,.6)']; for (let v = 0; v < 9; v++) { const t = document.createElement('canvas'), S = 40; t.width = t.height = S; const q = t.getContext('2d'), r = s => h2(v, s, 5), w = v < 6 ? 10 : 7; q.lineCap = q.lineJoin = 'round'; q.translate(S / 2, S - 6);
      q.strokeStyle = T[0]; q.lineWidth = 1.7; q.beginPath(); q.moveTo(0, 0); q.lineTo(0, -8); for (const a of [-5, 5]) { q.moveTo(0, -5); q.quadraticCurveTo(a * 0.9, -4, a, 1); } q.stroke();
      const y = -9, k = w * 0.62; q.beginPath(); q.moveTo(-w, y); q.bezierCurveTo(-w - 5, y - 7 - r(2) * 2, -w * 0.7, y - 12, -k * 0.55, y - 9.5); q.bezierCurveTo(-k * 0.5, y - 18 - r(3) * 3, k * 0.8, y - 18 - r(4) * 3, k * 0.75, y - 9.5); q.bezierCurveTo(w * 0.9, y - 12, w + 5, y - 6 - r(5) * 2, w, y); q.closePath();
      q.fillStyle = T[1][v % 3]; q.fill(); q.strokeStyle = T[2]; q.lineWidth = 1.7; q.beginPath(); q.moveTo(-w * 0.55, y - 9); q.quadraticCurveTo(-1, y - 15, k * 0.5, y - 12); q.stroke(); out.push(t); } return out; };
  const paintTrees = j => { const C = 11.5, n = Math.floor(2 * H / C); for (let i = 0; i < n; i++) { const x = (i + h2(i, j, 1)) * C - H, z = (j + h2(i, j, 2)) * C - H, d = B(x, z); if (d < 5.5 || H - Math.abs(x) < 22 || H - Math.abs(z) < 22 || h2(i, j, 3) > 0.45 + 0.5 * ss(0.3, 0.65, vn(x * 0.02 + 4, z * 0.02))) continue; const mk = meadow(x, z), X = (x + H) * K, Z = (z + H) * K;
      if (mk > 0.3) { g.strokeStyle = 'rgba(243,236,224,.4)'; g.lineWidth = 0.6 * K; g.beginPath(); for (const a of [-1.6, 0, 1.6]) { g.moveTo(X + a * 0.4 * K, Z); g.lineTo(X + a * K, Z - 2.6 * K); } g.stroke(); continue; }
      const s = (0.3 + h2(i, j, 4) * 0.13) * K; g.drawImage(t1[Math.floor(h2(i, j, 5) * 9)], X - 20 * s, Z - 34 * s, 40 * s, 40 * s); } return j + 1 < n; };
  const work = ms => { if (ready) return; const e = performance.now() + ms; if (!g) { base.width = base.height = BN; g = base.getContext('2d'); im = g.createImageData(BN, STRIP); t1 = trees(); }
    while (performance.now() < e) { if (stage === 0) { paintRow(row); row += STRIP; if (row >= BN) { stage = 1; row = 0; im = null; } } else if (paintTrees(row)) row++; else { if (crack.complete && crack.naturalWidth) { g.save(); g.globalAlpha = 1; const pt = g.createPattern(crack, 'repeat'); pt.setTransform(new DOMMatrix().scale(0.62 * K)); g.fillStyle = pt; g.fillRect(0, 0, BN, BN); g.restore(); } ready = true; return; } } };
  const idle = setInterval(() => { if (!open) work(3); if (ready) clearInterval(idle); }, 60);

  // ---------- the way by water: a flood from the goal over a 4 m grid that likes the middle of the river
  const RC = 4, RN = Math.floor(2 * H / RC), inW = (i, j) => B((i + 0.5) * RC - H, (j + 0.5) * RC - H); let W = null; const routes = new Map();
  const cellNear = (x, z) => { const ci = Math.floor((x + H) / RC), cj = Math.floor((z + H) / RC); let best = -1, bd = 1e9; for (let j = cj - 14; j <= cj + 14; j++) for (let i = ci - 14; i <= ci + 14; i++) { if (i < 1 || j < 1 || i >= RN - 1 || j >= RN - 1 || !W[j * RN + i]) continue; const d = Math.hypot(i - ci, j - cj); if (d < bd) { bd = d; best = j * RN + i; } } return best; };
  const field = (x, z) => { const key = Math.round(x) + ',' + Math.round(z); let f = routes.get(key); if (f) return f; if (!W) { W = new Uint8Array(RN * RN); for (let j = 0; j < RN; j++) for (let i = 0; i < RN; i++) { const d = inW(i, j); W[j * RN + i] = d < -0.6 ? (d > -3 ? 3 : d > -7 ? 2 : 1) : 0; } }
    const s = cellNear(x, z), from = new Int32Array(RN * RN).fill(-1), D = new Float32Array(RN * RN).fill(1e9), done = new Uint8Array(RN * RN), bk = []; if (s < 0) return null; D[s] = 0; from[s] = s; (bk[0] = [s]); // bucket queue
    for (let b = 0; b < bk.length; b++) { const q = bk[b]; if (!q) continue; for (let k = 0; k < q.length; k++) { const a = q[k]; if (done[a]) continue; done[a] = 1; const ai = a % RN, aj = (a / RN) | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const i = ai + di, j = aj + dj; if (i < 0 || j < 0 || i >= RN || j >= RN) continue; const n = j * RN + i; if (!W[n] || done[n]) continue; const nd = D[a] + (di && dj ? 1.414 : 1) * W[n]; if (nd < D[n] - 1e-6) { D[n] = nd; from[n] = a; const w = Math.ceil(nd); (bk[w] = bk[w] || []).push(n); } } } bk[b] = null; }
    f = { from }; routes.set(key, f); if (routes.size > 14) routes.delete(routes.keys().next().value); return f; };
  const wayTo = (x0, z0, x1, z1) => { const f = field(x1, z1); if (!f) return null; let a = cellNear(x0, z0); if (a < 0 || f.from[a] < 0) return null; let p = [[x0, z0]]; for (let n = 0; n < 9000; n++) { p.push([(a % RN + 0.5) * RC - H, (((a / RN) | 0) + 0.5) * RC - H]); if (f.from[a] === a) break; a = f.from[a]; } p.push([x1, z1]);
    for (let s = 0; s < 4; s++) p = p.map((q, i) => i && i < p.length - 1 ? [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4] : q); let m = 0; for (let i = 1; i < p.length; i++) m += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return { p, m }; };
  const km = m => m > 950 ? (m / 1000).toFixed(1) + ' km' : Math.round(m / 10) * 10 + ' m';

  // ---------- view
  let open = false, vw = 1, vh = 1, dpr = 1, V = { x: 0, z: 0, s: 1 }, G = null, sel = null, way = null, wayKey = '', hits = [], hover = null, L0 = LIGHT.noon;
  const fit = () => Math.min(vw / (2 * H), vh / (2 * H)), side = () => vw > 900 ? 330 : 0;
  const lim = v => { v.s = cl(v.s, fit() * 0.95, 4); const hx = (vw / 2) / v.s, hz = (vh / 2) / v.s, sd = side() / v.s; v.x = 2 * hx - sd > 2 * H ? -sd / 2 : cl(v.x, -H + hx - sd, H - hx); v.z = 2 * hz > 2 * H ? 0 : cl(v.z, -H + hz, H - hz); return v; };
  const X = x => (x - V.x) * V.s + vw / 2, Z = z => (z - V.z) * V.s + vh / 2;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); };
  const frame = pts => { let a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (const [x, z] of pts) { a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, z); f = Math.max(f, z); } const s = cl(Math.min((vw - side() - 200) / (b - a + 1), (vh - 220) / (f - e + 1)), fit(), 1.7); return lim({ x: (a + b) / 2 - side() / 2 / s, z: (e + f) / 2, s }); };
  const zoomAt = (px, pz, k) => { const t = G || { ...V }, s = cl(t.s * k, fit() * 0.95, 4), wx = (px - vw / 2) / t.s + t.x, wz = (pz - vh / 2) / t.s + t.z; G = lim({ s, x: wx - (px - vw / 2) / s, z: wz - (pz - vh / 2) / s }); };

  // ---------- drawing
  const icon = (k, r = 1) => { c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 1.7; const p = (f0, pts, close = true) => { const f = f0 && (ICF[f0] || f0); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r)); if (close) c.closePath(); if (f) { c.fillStyle = f; c.fill(); } c.stroke(); };
    if (k === 'bazar') { p('#e9d9b4', [[-8, 0], [8, 0], [8, 8], [-8, 8]]); p('#c8452f', [[-11, 0], [-7, -8], [7, -8], [11, 0]]); p(null, [[-3, -8], [-4, 0]], false); p(null, [[3, -8], [4, 0]], false); p('#5a3a22', [[-2, 3], [3, 3], [3, 8], [-2, 8]]); }
    else if (k === 'thaan') { p('#efe3c4', [[-7, 8], [-7, 0], [7, 0], [7, 8]]); p('#d9822b', [[-10, 0], [0, -10], [10, 0]]); c.fillStyle = '#e2643a'; c.beginPath(); c.arc(0, 4.5, 2.6, 0, 6.3); c.fill(); p('#c8452f', [[0, -10], [0, -15], [6, -13], [0, -11]]); }
    else if (k === 'camp') { p('#8a9a55', [[-10, 8], [0, -9], [10, 8]]); p('#4a3824', [[-3, 8], [0, 0], [3, 8]]); }
    else if (k === 'oil') { p('#c8452f', [[-6, -6], [6, -6], [6, 9], [-6, 9]]); p('#e9d9b4', [[-3, -6], [-3, -10], [3, -10], [3, -6]]); p(null, [[-3, -1], [3, 5]], false); p(null, [[3, -1], [-3, 5]], false); }
    else { p('#b98d58', [[-3.5, -10], [3.5, -10], [3.5, 5], [-3.5, 5]]); p(null, [[-3.5, -5], [3.5, -5]], false); p(null, [[-3.5, 0], [3.5, 0]], false); p(null, [[-9, 8], [-5, 5], [0, 8], [5, 5], [9, 8]], false); } };
  const disc = (R, s) => { c.beginPath(); for (let k = 0; k <= 18; k++) { const a = k % 18 / 18 * 6.283, q = R * (0.95 + h2(k % 18, s | 0, 8) * 0.1); k ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(q, 0); } c.closePath(); };
  const boat = (x, y, a, L, col) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(L, 0); c.quadraticCurveTo(0, -L * 0.42, -L, 0); c.quadraticCurveTo(0, L * 0.42, L, 0); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#ffbf5a'; c.beginPath(); c.roundRect(-L * 0.35, -L * 0.17, L * 0.55, L * 0.34, 2); c.fill(); c.lineWidth = 1.2; c.stroke(); c.restore(); };
  const text = (t, x, y, f, col = INK, halo = 'rgba(18,15,12,.86)') => { c.font = f; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
  let last = 0; const draw = now => { if (!open) return; requestAnimationFrame(draw); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; if (!ready) work(22);
    if (G) { const k = 1 - Math.exp(-dt * 11); V.s *= Math.pow(G.s / V.s, k); V.x += (G.x - V.x) * k; V.z += (G.z - V.z) * k; if (Math.abs(G.s / V.s - 1) < 1e-3 && Math.hypot(G.x - V.x, G.z - V.z) * V.s < 0.3) G = null; }
    const st = get(), goal = sel ? { x: sel.x, z: sel.z, n: sel.n } : st.target ? { x: st.target[0], z: st.target[1], n: 'Next stop' } : null, key = goal ? [goal.x | 0, goal.z | 0, Math.round(st.x / 25), Math.round(st.z / 25)].join() : '';
    if (key !== wayKey) { wayKey = key; way = goal && wayTo(st.boat.x, st.boat.z, goal.x, goal.z); info(); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = `rgb(${PAPER})`; c.fillRect(0, 0, vw, vh); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; if (g) c.drawImage(base, X(-H), Z(-H), 2 * H * V.s, 2 * H * V.s);
    // the light of the hour (a night that is breaking slides towards dawn)
    { const A = LIGHT[st.time] || LIGHT.noon, D = LIGHT.dawn, k = st.time === 'night' ? st.dawn || 0 : 0, m = (u, v) => Array.isArray(u) ? u.map((n, i) => mix(n, v[i], k)) : mix(u, v, k); L0 = { mul: m(A.mul, D.mul), veil: m(A.veil, D.veil), sun: m(A.sun, D.sun), lamp: m(A.lamp, D.lamp), edge: m(A.edge, D.edge) }; }
    c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${L0.mul.map(Math.round)})`; c.fillRect(0, 0, vw, vh);
    if (L0.sun[4] > 0.01) { const e = L0.sun[0] > 0 ? vw : side(), w = L0.sun[0] > 0 ? side() : vw, gl = c.createLinearGradient(e, 0, w, 0), k = L0.sun; gl.addColorStop(0, `rgba(${k[1]},${k[2]},${k[3]},${k[4]})`); gl.addColorStop(0.65, `rgba(${k[1]},${k[2]},${k[3]},0)`); c.globalCompositeOperation = 'screen'; c.fillStyle = gl; c.fillRect(0, 0, vw, vh); }
    c.globalCompositeOperation = 'source-over'; if (L0.veil[3] > 0.005) { c.fillStyle = `rgba(${L0.veil})`; c.fillRect(0, 0, vw, vh); }
    if (L0.lamp > 0.05) { c.globalCompositeOperation = 'screen'; const lit = (x, y, R, a) => { const gl = c.createRadialGradient(x, y, 0, x, y, R); gl.addColorStop(0, `rgba(255,190,104,${a * L0.lamp})`); gl.addColorStop(0.45, `rgba(240,140,60,${a * 0.4 * L0.lamp})`); gl.addColorStop(1, 'rgba(240,140,60,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, y, R, 0, 6.3); c.fill(); };
      for (const p of places) lit(X(p.x), Z(p.z), 40 + 34 * V.s, 0.55); if (st.lamp) lit(X(st.boat.x), Z(st.boat.z), (70 + 75 * V.s) * (1 + 0.03 * Math.sin(now / 170) * Math.sin(now / 97)), 0.75); c.globalCompositeOperation = 'source-over'; }
    // map grid, every 250 m
    c.strokeStyle = 'rgba(243,236,224,.07)'; c.lineWidth = 1; c.beginPath(); for (let q = -Math.floor(H / 250) * 250; q <= H; q += 250) { c.moveTo(X(q), Z(-H)); c.lineTo(X(q), Z(H)); c.moveTo(X(-H), Z(q)); c.lineTo(X(H), Z(q)); } c.stroke();
    const pathOf = p => { c.beginPath(); p.forEach(([x, z], i) => i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z))); }; c.lineCap = c.lineJoin = 'round';
    if (st.trail.length > 1) { pathOf(st.trail); c.strokeStyle = 'rgba(243,236,224,.55)'; c.lineWidth = 1.8; c.setLineDash([1, 6]); c.stroke(); c.setLineDash([]); }
    if (way) { pathOf(way.p); c.lineCap = 'butt'; c.strokeStyle = 'rgba(18,15,12,.72)'; c.lineWidth = 10; c.stroke(); c.strokeStyle = '#e2643a'; c.lineWidth = 6; c.setLineDash([17, 5]); c.lineDashOffset = -now / 45; c.stroke(); c.setLineDash([]); }
    // places, biggest first; a label that would cover another is left out until you zoom in
    hits = []; const boxes = [], free = (x, y, w, h) => { for (const b of boxes) if (x < b[0] + b[2] && x + w > b[0] && y < b[1] + b[3] && y + h > b[1]) return false; boxes.push([x, y, w, h]); return true; }, pr = cl(0.85 + V.s * 0.35, 0.95, 1.5);
    const L = [...places].sort((a, b) => (b === sel) - (a === sel) || (b.big || 0) - (a.big || 0)); for (const p of L) boxes.push([X(p.x) - 13 * pr, Z(p.z) - 13 * pr, 26 * pr, 26 * pr]);
    for (const p of [...L].reverse()) { const x = X(p.x), y = Z(p.z), on = p === sel || p === hover; hits.push([x, y, 20 * pr, p]); c.save(); c.translate(x, y); disc((on ? 21 : 18) * pr, p.x); c.fillStyle = p === sel ? '#5c2413' : '#1d2a29'; c.fill(); c.lineWidth = on ? 3.4 : 2.4; c.strokeStyle = p === sel ? '#ff8a5c' : INK; c.stroke(); icon(p.k, 0.95 * pr); c.restore(); }
    c.textAlign = 'center'; for (const p of L) { const x = X(p.x), y = Z(p.z) + 34 * pr, f = `700 ${p.big ? 18 : 16}px 'Barlow Condensed',sans-serif`; c.font = f; const w = c.measureText(p.n).width + 8; if (free(x - w / 2, y - 14, w, 18)) text(p.n, x, y, f); }
    const bl = 0.5 + 0.5 * Math.sin(now / 260);
    if (st.target) { const x = X(st.target[0]), y = Z(st.target[1]) - 4; c.fillStyle = `rgba(226,100,58,${0.12 + 0.2 * bl})`; c.beginPath(); c.arc(x, y + 4, 22 + 12 * bl, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(x, y + 4); c.bezierCurveTo(x - 20, y - 20, x - 13, y - 40, x, y - 40); c.bezierCurveTo(x + 13, y - 40, x + 20, y - 20, x, y + 4); c.fillStyle = '#e2643a'; c.fill(); c.strokeStyle = '#f3ece0'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#f3ece0'; c.beginPath(); c.arc(x, y - 25, 5, 0, 6.3); c.fill(); }
    boat(X(st.boat.x), Z(st.boat.z), st.boat.a, 17, '#8a5a34');
    { const x = X(st.x), y = Z(st.z); c.fillStyle = `rgba(255,191,90,${0.18 + 0.14 * bl})`; c.beginPath(); c.arc(x, y, 24 + 5 * bl, 0, 6.3); c.fill(); c.save(); c.translate(x, y); c.rotate(st.a); c.beginPath(); c.moveTo(17, 0); c.lineTo(-11, -10); c.lineTo(-6, 0); c.lineTo(-11, 10); c.closePath(); c.fillStyle = '#ffbf5a'; c.fill(); c.strokeStyle = DARK; c.lineWidth = 2.2; c.stroke(); c.restore(); }
    // the rim of the sheet darkens
    const vg = c.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.35, vw / 2, vh / 2, Math.hypot(vw, vh) * 0.55); vg.addColorStop(0, 'rgba(12,9,7,0)'); vg.addColorStop(1, `rgba(12,9,7,${L0.edge})`); c.fillStyle = vg; c.fillRect(0, 0, vw, vh);
    // compass rose and scale bar
    if (vh > 520) { const x = vw - 78, y = 132; c.save(); c.translate(x, y); for (let k = 0; k < 8; k++) { c.save(); c.rotate(k * Math.PI / 4); const R = k % 2 ? 19 : 34; c.beginPath(); c.moveTo(0, -R); c.lineTo(5, -5); c.lineTo(0, 0); c.fillStyle = INK; c.fill(); c.beginPath(); c.moveTo(0, -R); c.lineTo(-5, -5); c.lineTo(0, 0); c.fillStyle = k ? '#1d2a29' : '#e2643a'; c.fill(); c.lineWidth = 1; c.strokeStyle = INK; c.stroke(); c.restore(); } c.restore(); text('N', x, y - 40, "700 19px 'Barlow Condensed',sans-serif");
      // the hour, in chalk: a sun, a low sun on the river, a moon, a cloud
      if (vh > 640) { const t = st.time === 'night' && st.dawn > 0.6 ? 'dawn' : st.time; c.save(); c.translate(x, y + 74); c.lineCap = c.lineJoin = 'round'; const sun = (R, up) => { c.beginPath(); c.arc(0, 0, R, up ? Math.PI : 0, up ? 0 : 6.3); for (let k = 0; k < 10; k++) { const a = up ? Math.PI + (k + 0.5) / 10 * Math.PI : k * 0.628; if (up && k % 2) continue; c.moveTo(Math.cos(a) * (R + 5), Math.sin(a) * (R + 5)); c.lineTo(Math.cos(a) * (R + 10), Math.sin(a) * (R + 10)); } }, shp = () => { if (t === 'noon') sun(9, false); else if (t === 'dawn' || t === 'dusk') { sun(11, true); c.moveTo(-20, 5); c.lineTo(20, 5); c.moveTo(-12, 11); c.lineTo(12, 11); } else if (t === 'night') { c.beginPath(); c.arc(0, 0, 14, 0.6, 4.4); c.quadraticCurveTo(-2, 2, 11.6, 7.9); } else { c.beginPath(); c.moveTo(-15, 4); c.bezierCurveTo(-22, -5, -11, -11, -7, -7); c.bezierCurveTo(-3, -17, 10, -13, 9, -5); c.bezierCurveTo(19, -7, 20, 4, 13, 4); c.closePath(); for (const u of t === 'rain' ? [-8, 0, 8] : []) { c.moveTo(u, 9); c.lineTo(u - 4, 16); } if (t === 'fog') { c.moveTo(-14, 10); c.lineTo(14, 10); c.moveTo(-8, 16); c.lineTo(17, 16); } } };
        shp(); c.lineWidth = 7; c.strokeStyle = 'rgba(18,15,12,.8)'; c.stroke(); shp(); c.lineWidth = 2.8; c.strokeStyle = t === 'night' || t === 'fog' || t === 'rain' ? INK : '#ffbf5a'; c.stroke(); c.restore(); text(LNAME[t] || '', x, y + 112, "700 17px 'Barlow Condensed',sans-serif"); } }
    { const m = [50, 100, 200, 250, 500].filter(q => q * V.s < 190).pop() || 50, w = m * V.s, x = vw - 28 - w, y = vh - 34; c.fillStyle = 'rgba(20,17,14,.8)'; c.fillRect(x - 10, y - 20, w + 20, 34); c.lineWidth = 1.2; c.strokeStyle = INK; for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? '#1d2a29' : INK; c.fillRect(x + k * w / 4, y, w / 4, 6); c.strokeRect(x + k * w / 4, y, w / 4, 6); } c.textAlign = 'right'; text(m + ' m', x + w, y - 6, "700 14px 'Barlow Condensed',sans-serif"); c.textAlign = 'center'; } };

  // ---------- card and list
  const esc = s => String(s).replace(/[&<>]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[q]));
  const cardOf = (p, dist, st) => p ? `<b>${esc(p.n)}</b><div class="r"><i lang="bn">${esc(p.bn)}</i>${dist ? `<span class="ds">${dist}</span>` : ''}</div><p>${esc(p.d)}</p>${p.q && p.q.length ? `<div class="ms2">${p.q.map(q => { const t = st.title(q); return t ? `<span class="${t.done ? 'done' : ''}">${t.n} ${esc(t.t)}${t.done ? ' ✓' : ''}</span>` : ''; }).join('')}</div>` : ''}`
    : st.objective ? `<b>Next stop</b><p>${esc(st.objective)}</p>${dist ? `<span class="ds">${dist}</span>` : ''}` : '<b>Where to?</b><p>Pick a place to see the way by water.</p>';
  const roomy = () => list.offsetParent !== null; // the list shows beside the map (not on phones)
  // Dec 22 (Shawon: the list jumped when the card changed): the card is always as tall as its longest place, so the list never moves
  const fitCard = () => { card.style.height = ''; if (!roomy()) return; const st = get(), was = card.innerHTML; card.hidden = false; let h = 0; for (const p of [...places, null]) { card.innerHTML = cardOf(p, '1.8 km by water', st); h = Math.max(h, card.offsetHeight); } card.innerHTML = was; card.style.height = h + 'px'; };
  function info() { const st = get(), p = sel, dist = way ? km(way.m) + ' by water' : ''; card.hidden = !p && !st.objective && !roomy(); if (!card.hidden) card.innerHTML = cardOf(p, dist, st); }
  const around = (x, z) => { const st = get(), w = wayTo(st.boat.x, st.boat.z, x, z); return [[st.x, st.z], [x, z], ...(w ? w.p : [])]; };
  const pick = p => { sel = p === sel ? null : p; wayKey = '?'; list.querySelectorAll('button').forEach((b, i) => b.classList.toggle('sel', places[i] === sel)); if (sel) G = frame(around(sel.x, sel.z)); };
  places.forEach(p => { const b = document.createElement('button'), i = document.createElement('canvas'); i.width = i.height = 56; i.style.background = '#1d2a29'; b.append(i, Object.assign(document.createElement('span'), { textContent: p.n })); b.addEventListener('click', () => pick(p)); list.append(b); const t = i.getContext('2d'); p._ic = t; });
  const listIcons = () => { for (const p of places) { const q = p._ic; q.clearRect(0, 0, 56, 56); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 56, 56); c.translate(28, 28); c.scale(2, 2); icon(p.k, 1); c.restore(); q.drawImage(cv, 0, 0, 56, 56, 0, 0, 56, 56); } };

  // ---------- input
  const ptr = new Map(); let moved = 0, pinch = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; else moved = 99; pinch = 0; });
  cv.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) { const h = hits.find(([x, y, r]) => Math.hypot(x - e.clientX, y - e.clientY) < r); hover = h ? h[3] : null; cv.style.cursor = h ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); const all = [...ptr.values()];
    if (all.length > 1) { const d = Math.hypot(all[0][0] - all[1][0], all[0][1] - all[1][1]); if (pinch) { zoomAt((all[0][0] + all[1][0]) / 2, (all[0][1] + all[1][1]) / 2, d / pinch); V = { ...G }; G = null; } pinch = d; } else if (moved > 4) { cv.style.cursor = 'grabbing'; G = null; V.x -= dx / V.s; V.z -= dy / V.s; lim(V); } });
  const up = e => { if (!ptr.delete(e.pointerId)) return; pinch = 0; cv.style.cursor = 'grab'; if (e.type === 'pointerup' && moved < 6 && !ptr.size) { const h = hits.map(q => [Math.hypot(q[0] - e.clientX, q[1] - e.clientY), q]).filter(([d, q]) => d < q[2] + (touch ? 8 : 2)).sort((a, b) => a[0] - b[0])[0]; if (h) pick(h[1][3]); else if (sel) pick(sel); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-cl(e.deltaY, -120, 120) * 0.0035)); }, { passive: false });
  const mid = () => [vw / 2 + side() / 2, vh / 2];
  $('mapIn').addEventListener('click', () => zoomAt(...mid(), 1.6)); $('mapOut').addEventListener('click', () => zoomAt(...mid(), 1 / 1.6)); $('mapMe').addEventListener('click', () => { const st = get(), s = Math.max(1.3, V.s); G = lim({ x: st.x - side() / 2 / s, z: st.z, s }); }); $('mapX').addEventListener('click', () => toggle());
  addEventListener('resize', () => { if (open) { size(); lim(V); fitCard(); } });
  const toggle = () => { if (!open && /poster|cine/.test(document.body.className)) return; open = !open; document.body.classList.toggle('bigmap', open); root.hidden = !open; if (!open) { ptr.clear(); return; } size(); listIcons(); fitCard(); document.fonts && document.fonts.ready.then(() => open && fitCard()); sel = null; wayKey = '?'; list.querySelectorAll('.sel').forEach(b => b.classList.remove('sel')); const st = get(); G = null; V = frame(st.target ? around(st.target[0], st.target[1]) : [[st.x - 350, st.z - 250], [st.x + 350, st.z + 250]]); last = performance.now(); requestAnimationFrame(draw); $('mapX').focus({ preventScroll: true }); };
  addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return; if (e.code === 'KeyM' && !e.repeat) toggle(); else if (open && e.code === 'Escape') { e.stopImmediatePropagation(); toggle(); } else if (open && (e.key === '+' || e.key === '=')) zoomAt(...mid(), 1.3); else if (open && e.key === '-') zoomAt(...mid(), 1 / 1.3); }, true);
  return { toggle, get open() { return open; }, get ready() { return ready; }, wayTo, pick, places };
}
