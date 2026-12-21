# Build Majhi's game map from real Sentinel-2 data (free, Copernicus/ESA, via AWS open data).
# Input: bands.npz (B03 green, B08 NIR at 10 m) for 89.48-89.62E, 22.32-22.45N (Chandpai range, west of the Pasur).
# Output (game metres, 2 m cells): map-a.png (R,G = bank distance 16-bit, B = bed depth), map-b.png (R,G = distance to sea 16-bit, B = real half-width)
import numpy as np, json, sys
from PIL import Image
from scipy import ndimage as ndi
from skimage.morphology import skeletonize, remove_small_objects, binary_closing, disk
from skimage.graph import MCP_Geometric
src, outdir = sys.argv[1], sys.argv[2]
N = int(sys.argv[3]) if len(sys.argv) > 3 else 500   # window size in 10 m pixels (500 = the Dec 18 5 km map)
R0, C0 = 850 - N // 2, 470 - N // 2  # kept centred on the Dec 18 window so every game coordinate stays put (N <= 940 fits the scene)
SCALE = 0.2                         # real metres -> game metres (5 km -> 1000 m)
d = np.load(src); g = d['g'].astype(float); n = d['n'].astype(float)
ndwi = ((g - n) / (g + n + 1e-6))[R0:R0 + N, C0:C0 + N]
up = ndi.zoom(ndwi, 2, order=3)     # 5 m real pixels, smoother banks
PX = 5.0
from skimage.filters import apply_hysteresis_threshold
LOW = float(sys.argv[4]) if len(sys.argv) > 4 else -0.22
water = apply_hysteresis_threshold(up, LOW, -0.22) if LOW < -0.22 else up > -0.22   # Dec 21: hysteresis keeps faint khals that touch real water, so side branches join up
water = water | ndi.binary_closing(water, structure=disk(3)) if LOW < -0.22 else water
water = ndi.binary_closing(water, structure=disk(1))
water = remove_small_objects(water, max_size=60)
water = ndi.binary_fill_holes(water) & water | (ndi.binary_fill_holes(water) & (ndi.binary_erosion(water, iterations=3)))
skel = skeletonize(water)
if LOW < -0.22:  # Dec 21: bridge the broken khals: join each skeleton end to the nearest other piece within ~150 m real, so side branches can be rowed
    from scipy.spatial import cKDTree
    from skimage.draw import line as dline
    for it in range(3):
        lab, nl = ndi.label(skel, structure=np.ones((3, 3)))
        nb = ndi.convolve(skel.astype(int), np.ones((3, 3), int), mode='constant') - skel
        ends = np.argwhere(skel & (nb == 1)); pts = np.argwhere(skel); tree = cKDTree(pts); plab = lab[pts[:, 0], pts[:, 1]]; added = 0
        for (y, x) in ends:
            L = lab[y, x]; ds, ix = tree.query([y, x], k=60, distance_upper_bound=30)
            for dd, ii in zip(ds, ix):
                if not np.isfinite(dd): break
                if plab[ii] != L:
                    yy, xx = dline(y, x, *pts[ii]); skel[yy, xx] = True; water[yy, xx] = True; added += 1; break
        print('bridges', it, added)
        if not added: break
inside = ndi.distance_transform_edt(water) * PX          # real metres to nearest bank, inside water
h_sk = np.where(skel, np.maximum(inside, 3.0), 0)         # real half-width along the centreline
dc, (iy, ix) = ndi.distance_transform_edt(~skel, return_indices=True)
dc = dc * PX                                               # real metres to nearest centreline
h = h_sk[iy, ix]
H = np.maximum(0.26 * h, (3.0 if LOW < -0.22 else 2.4) + 0.10 * h)                 # game half-width: narrow khals widened so a nouka fits
H = ndi.gaussian_filter(H, 4)
bank = ndi.gaussian_filter(SCALE * dc - H, 1.2)                                      # game metres: <0 water, >0 land
bed = np.clip(0.45 + 0.075 * h, 0.6, 4.0)                  # metres below mean tide: narrow khals dry out at low tide
# distance to sea along the water: seeds = wide water on the window edge
edge = np.zeros_like(water); edge[:3, :] = edge[-3:, :] = edge[:, :3] = edge[:, -3:] = True
seeds = np.argwhere(edge & water & (h > 15))
cost = np.where(bank < 2.0, 1.0, 1e4)
geo, _ = MCP_Geometric(cost).find_costs([tuple(s) for s in seeds])
geo = np.minimum(geo, 9000) * PX * SCALE                   # game metres
print('seeds', len(seeds), 'water frac', water.mean().round(3), 'geo max', geo[bank < 0].max().round(1))
def ds(a): return a.reshape(N, 2, N, 2).mean(axis=(1, 3))  # 5 m real px -> 2 game m cells
bank2, bed2, geo2, h2 = ds(bank), ds(bed), ds(geo), ds(h)
def enc16(v, lo, hi):
    q = np.clip((v - lo) / (hi - lo), 0, 1) * 65535; q = q.round().astype(np.uint32); return (q >> 8).astype(np.uint8), (q & 255).astype(np.uint8)
r, gg = enc16(bank2, -40, 210); b = np.clip(bed2 * 60, 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([r, gg, b])).save(f'{outdir}/map-a.png', optimize=True)
GEO = 2000 if N <= 500 else 5000
r, gg = enc16(geo2, 0, GEO); b = np.clip(h2, 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([r, gg, b])).save(f'{outdir}/map-b.png', optimize=True)
# start: a wide-river point near the middle-left
cand = np.argwhere(skel & (h > 22))
cy, cx_ = N, N - 240
k = cand[np.argmin(((cand - [cy, cx_]) ** 2).sum(1))]
# direction along the channel at the start (toward lower distance-to-sea = seaward)
meta = {'cells': N, 'cell': 2.0, 'size': 2 * N, 'bankRange': [-40, 210], 'geoRange': [0, GEO], 'bedScale': 60,
        'scale': SCALE, 'bbox_real': [89.48 + 0, 22.45], 'window_px': [R0, C0, N],
        'start': [float(k[1] - N), float(k[0] - N)], 'source': 'Sentinel-2 L2A S2B_45QYE_20260120 (Copernicus), NDWI water mask'}
json.dump(meta, open(f'{outdir}/map.json', 'w'), indent=1)
# preview
pv = np.dstack([np.where(bank2 < 0, 60, 20 + np.clip(bank2, 0, 40) * 2), np.where(bank2 < 0, 120, 60 + np.clip(bank2, 0, 40)), np.where(bank2 < 0, 200, 30)]).astype(np.uint8)
Image.fromarray(pv).save(f'{outdir}/preview.png')
print(json.dumps(meta['start']))
