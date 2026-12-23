"""The southern part of the map (z 940..1960): the river mouth, the coast and the sea round Dublar Char.
Same Sentinel-2 scene as tools/build_map.py (S2B_45QYE_20260120), squeezed to 0.06 of its real size (the old map: 0.2).
  python3 tools/extend_map.py dublar.npz      -> map/south-a.png, map/south-b.png   (same channels as map-a.png and map-b.png)
The old pictures are never touched: every place already in the game stays exactly where it was."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.morphology import remove_small_objects, remove_small_holes
A = np.array(Image.open('map/map-a.png')).astype(int); old = ((A[..., 0] << 8 | A[..., 1]) / 65535 * 250 - 40).astype(np.float32)
d = np.load(sys.argv[1]); g, n = (ndi.zoom(d[k].astype(np.float32), .5, order=1) for k in 'gn')
w = ndi.binary_opening((g - n) / (g + n + 1) > .05, iterations=1); w = remove_small_holes(remove_small_objects(w, 400), 25)
K, ROWS = 1.2, 510; zz = 941 + 2. * np.arange(ROWS); xx = -939 + 2. * np.arange(940); X, Z = np.meshgrid(xx, zz)
up = ndi.gaussian_filter(ndi.map_coordinates(w.astype(np.float32), [(Z - 940) / K + 560, (X + 270) / K + 540], order=1, mode='nearest'), .8) > .5
up = remove_small_holes(remove_small_objects(up, 100), 250)
sd = (ndi.distance_transform_edt(~up) - ndi.distance_transform_edt(up)).astype(np.float32) * 2
wob = 6 * np.sin(Z * .05 + X * .01) + 4 * np.sin(X * .043 + Z * .021)
# the land closes over the first 200 m, where the squeezed coast meets the old map ...
d1 = sd + 250 * np.clip(1 - (Z - 940) / 230, 0, 1) ** 1.6 * (1 + .1 * np.sin(X * .05))
# ... except for the mouth of the big river, which opens like a funnel
t = np.clip((Z - 940) / 150, 0, 1); row = old[-1]; cx = xx[np.argmin(np.where((xx > -420) & (xx < -120), row, 99))]
fun = np.abs(X - (cx + (-230 - cx) * t)) - 40 - t ** 1.6 * np.where(X > -230, 150, 250) - wob + np.clip((Z - 1120) / 60, 0, 1) * 200
d1 = np.minimum(d1, fun)
s = Z - 940; stub = np.repeat(row[None], ROWS, 0) + s * .12 + (s / 40) ** 3 * 14; d1 = np.where(s < 80, np.minimum(d1, stub), d1)   # small khals run on for a few metres and silt up
ch = np.hypot(X + 300, (Z - 1165) / 2.1) - 15 - 3 * np.sin(np.arctan2(Z - 1165, X + 300) * 3); d1 = np.maximum(d1, -ch)          # the sandbank of Mission 15
d1 = ndi.gaussian_filter(d1, 1.2); k = np.clip(s / 30, 0, 1); k = k * k * (3 - 2 * k); bank = (stub * (1 - k) + d1 * k).astype(np.float32)
B = np.array(Image.open('map/map-b.png')).astype(int); hw0 = B[-1, :, 2].astype(np.float32)
hw = np.clip(ndi.maximum_filter(-bank, size=41) * 5, 0, 120); hw = ndi.gaussian_filter(hw, 6); hw = hw0[None] * (1 - k) + hw * k
bed = np.clip(.45 + .075 * hw, .6, 4.2)
q = (np.clip((bank + 40) / 250, 0, 1) * 65535).round().astype(np.uint32)
Image.fromarray(np.dstack([q >> 8, q & 255, np.clip(bed * 60, 0, 255)]).astype(np.uint8)).save('map/south-a.png', optimize=True)
Image.fromarray(np.dstack([hw * 0, hw * 0, hw]).astype(np.uint8)).save('map/south-b.png', optimize=True)   # distance to the sea: none
if len(sys.argv) > 2:
    a = np.concatenate([old[-60:], bank]); im = np.zeros(a.shape + (3,), np.uint8); im[...] = np.where(a[..., None] < 0, [90, 130, 160], [60, 90, 50]); im[(a > 0) & (a < 6)] = [200, 180, 130]; Image.fromarray(im).save(sys.argv[2])
print((bank < 0).mean(), bank.min(), bank.max())
