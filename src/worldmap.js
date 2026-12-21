// The real map: a distance field built from Sentinel-2 (see tools/build_map.py).
// map-a.png: R,G = distance to the bank in game metres (16-bit, <0 is water), B = bed depth * 60
// map-b.png: R,G = distance to the sea along the water (16-bit), B = real half-width of the channel (m)
async function pixels(url) {
  const blob = await (await fetch(url)).blob();
  const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0);
  return g.getImageData(0, 0, bmp.width, bmp.height).data;
}
export async function loadMap(base) {
  const meta = await (await fetch(base + 'map.json?m=4')).json();
  const [A, Bp] = await Promise.all([pixels(base + 'map-a.png?m=4'), pixels(base + 'map-b.png?m=4')]);
  const N = meta.cells, n2 = N * N, bank = new Float32Array(n2), bed = new Float32Array(n2), geo = new Float32Array(n2), hw = new Float32Array(n2);
  const [blo, bhi] = meta.bankRange, [glo, ghi] = meta.geoRange;
  for (let i = 0; i < n2; i++) {
    const k = i * 4;
    bank[i] = ((A[k] << 8 | A[k + 1]) / 65535) * (bhi - blo) + blo;
    bed[i] = A[k + 2] / meta.bedScale;
    geo[i] = ((Bp[k] << 8 | Bp[k + 1]) / 65535) * (ghi - glo) + glo;
    hw[i] = Bp[k + 2];
  }
  const half = meta.size / 2, cell = meta.cell;
  const sample = (arr, x, z, out) => {
    const gx = (x + half) / cell - 0.5, gz = (z + half) / cell - 0.5;
    if (gx < 0 || gz < 0 || gx > N - 1.001 || gz > N - 1.001) return out;
    const ix = gx | 0, iz = gz | 0, fx = gx - ix, fz = gz - iz, i = iz * N + ix;
    return (arr[i] * (1 - fx) + arr[i + 1] * fx) * (1 - fz) + (arr[i + N] * (1 - fx) + arr[i + N + 1] * fx) * fz;
  };
  const M = {
    meta, N, cell, half, bank, bed, geo, hw,
    bankD: (x, z) => sample(bank, x, z, 60),
    bedAt: (x, z) => sample(bed, x, z, 0.6),
    geoAt: (x, z) => sample(geo, x, z, 2000),
    hwAt: (x, z) => sample(hw, x, z, 0),
    grad(fn, x, z, e = 1.5) { return [(fn(x + e, z) - fn(x - e, z)) / (2 * e), (fn(x, z + e) - fn(x, z - e)) / (2 * e)]; }
  };
  return M;
}
