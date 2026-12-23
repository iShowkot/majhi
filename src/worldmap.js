// The real map: a distance field built from Sentinel-2 (see tools/build_map.py).
// map-a.png: R,G = distance to the bank in game metres (16-bit, <0 is water), B = bed depth * 60
// map-b.png: R,G = distance to the sea along the water (16-bit), B = real half-width of the channel (m)
// south-a.png, south-b.png: 510 more rows below them, down to the open sea (tools/extend_map.py). Rows 0..N-1 are the old square map, untouched.
async function pixels(url) {
  const blob = await (await fetch(url)).blob();
  const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0);
  return g.getImageData(0, 0, bmp.width, bmp.height).data;
}
export async function loadMap(base) {
  const meta = await (await fetch(base + 'map.json?m=4')).json();
  const [A, Bp, As, Bs] = await Promise.all(['map-a.png?m=4', 'map-b.png?m=4', 'south-a.png?m=1', 'south-b.png?m=1'].map(f => pixels(base + f)));
  const N = meta.cells, no = N * N, n2 = no + As.length / 4, NZ = n2 / N, bank = new Float32Array(n2), bed = new Float32Array(n2), geo = new Float32Array(n2), hw = new Float32Array(n2);
  const [blo, bhi] = meta.bankRange, [glo, ghi] = meta.geoRange;
  const read = (A, B, o) => { for (let i = 0; i < A.length / 4; i++) {
    const k = i * 4;
    bank[o + i] = ((A[k] << 8 | A[k + 1]) / 65535) * (bhi - blo) + blo;
    bed[o + i] = A[k + 2] / meta.bedScale;
    geo[o + i] = ((B[k] << 8 | B[k + 1]) / 65535) * (ghi - glo) + glo;
    hw[o + i] = B[k + 2];
  } };
  read(A, Bp, 0); read(As, Bs, no);
  const half = meta.size / 2, cell = meta.cell;
  const sample = (arr, x, z, out) => {
    let gx = (x + half) / cell - 0.5, gz = (z + half) / cell - 0.5;
    if (gz > N - 1) { gx = Math.max(0, Math.min(N - 1.001, gx)); gz = Math.min(NZ - 1.001, gz); } // the sea goes on past the edge of the picture
    else if (gx < 0 || gz < 0 || gx > N - 1.001) return out;
    const ix = gx | 0, iz = gz | 0, fx = gx - ix, fz = gz - iz, i = iz * N + ix;
    return (arr[i] * (1 - fx) + arr[i + 1] * fx) * (1 - fz) + (arr[i + N] * (1 - fx) + arr[i + N + 1] * fx) * fz;
  };
  // Distance by water to a point: a flood over the grid. For a goal on the old map the old rows are filled exactly as before the map grew, and
  // the south only when somebody asks from there, running on from the last old row.
  const DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1];
  const flood = target => {
    const clamp = (v, m) => Math.min(m - 1, Math.max(0, Math.floor((v + half) / cell))), ti = clamp(target[0], N), tj = clamp(target[1], NZ), d = new Float32Array(n2).fill(1e9);
    const run = (seeds, j0, j1) => { const q = new Int32Array(n2), inQ = new Uint8Array(n2); let h = 0, tl = 0, cnt = 0; for (const s of seeds) { q[tl++] = s; inQ[s] = 1; cnt++; }
      while (cnt > 0) { const c = q[h]; h = (h + 1) % n2; cnt--; inQ[c] = 0; const ci = c % N, cj = (c / N) | 0, dc = d[c];
        for (let k = 0; k < 8; k++) { const ni = ci + DI[k], nj = cj + DJ[k]; if (ni < 0 || nj < j0 || ni >= N || nj >= j1) continue;
          const n = nj * N + ni; if (bank[n] > 0.5) continue; const nd = dc + (k < 4 ? 1 : 1.4142) * cell; if (nd < d[n]) { d[n] = nd; if (!inQ[n]) { inQ[n] = 1; q[tl] = n; tl = (tl + 1) % n2; cnt++; } } } } };
    d[tj * N + ti] = 0; let whole = tj >= N; run([tj * N + ti], 0, whole ? NZ : N);
    const south = () => { whole = true; const s = []; for (let i = 0; i < N; i++) if (d[no - N + i] < 1e8) s.push(no - N + i); s.sort((a, b) => d[a] - d[b]); run(s, N, NZ); };
    return (mx, mz) => { const i = Math.floor((mx + half) / cell), j = Math.floor((mz + half) / cell); if (i < 0 || j < 0 || i >= N || j >= NZ) return null; if (!whole && j >= N) south(); const e = whole ? NZ : N; let b = d[j * N + i];
      if (b > 1e8) for (let r = 1; r < 4 && b > 1e8; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { const ii = i + a, jj = j + c; if (ii >= 0 && jj >= 0 && ii < N && jj < e) b = Math.min(b, d[jj * N + ii]); }
      return b > 1e8 ? null : b; };
  };
  const M = {
    meta, N, NZ, zMax: NZ * cell - half, cell, half, flood, bank, bed, geo, hw,
    bankD: (x, z) => sample(bank, x, z, 60),
    bedAt: (x, z) => sample(bed, x, z, 0.6),
    geoAt: (x, z) => sample(geo, x, z, 2000),
    hwAt: (x, z) => sample(hw, x, z, 0),
    grad(fn, x, z, e = 1.5) { return [(fn(x + e, z) - fn(x - e, z)) / (2 * e), (fn(x, z + e) - fn(x, z - e)) / (2 * e)]; }
  };
  return M;
}
