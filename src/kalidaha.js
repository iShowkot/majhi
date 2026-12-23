// কালীদহ (Mission 25): sandbanks in the open water of the south-east that show only at the lowest tide of the year.
// They are pressed into the map while the page loads, and only when that mission is being played, so no other mission ever meets them.
export const KALI = [[610, 1768, 50, 24], [700, 1762, 16, 34], [775, 1790, 18, 45], [640, 1840, 72, 14], [518, 1802, 14, 40]]; // x, z, half length east-west, half length north-south (map metres)
export const kaliOn = (() => { try { const m = JSON.parse(sessionStorage.getItem('majhi-mission') || 'null'); return !!(m && m.stage === 'quest' && m.q && m.q.id === 'dinga'); } catch (e) { return false; } })();
// metres inside the edge of the nearest bank, below 0 in the water. The edge wanders a little, so no bank is an egg
export function kaliD(x, z) { let d = -99; for (const [cx, cz, rx, rz] of KALI) { const u = (x - cx) / rx, v = (z - cz) / rz, a = Math.atan2(v, u), q = Math.hypot(u, v) / (1 + 0.05 * Math.sin(a * 3 + cx) + 0.035 * Math.sin(a * 5 + cz)); d = Math.max(d, (1 - q) * Math.min(rx, rz) * (q > 1 ? 1.25 : 1)); } return d; }
export function stampKali(MAP) { if (!kaliOn) return; const { N, cell, half, bank } = MAP; for (let j = Math.floor((1680 + half) / cell); j < Math.min(MAP.NZ, (1880 + half) / cell); j++) for (let i = Math.floor((470 + half) / cell); i < (830 + half) / cell; i++) { const d = kaliD((i + 0.5) * cell - half, (j + 0.5) * cell - half), k = j * N + i; if (d > bank[k]) bank[k] = d; } }
// 1 on the banks: sand, no trees, and a low flat top that the ordinary high tide covers
export const kaliK = (x, z) => { if (!kaliOn || z < 1690 || z > 1870 || x < 480 || x > 820) return 0; const t = Math.min(1, Math.max(0, (kaliD(x, z) + 1) / 2)); return t * t * (3 - 2 * t); };
