# strokes.py <BalooDa2[wght].ttf> <out.json>: the way a hand writes every word of the mission names (and what else index.html's loading screen shows).
# Each letter of the font is thinned to its middle line, the line is cut into strokes (straight on at a crossing), and the strokes are put in the order of a hand:
# letter by letter, the body first, the line on top (মাত্রা) last. A new mission: run this, then words.cjs. Needs uharfbuzz, fonttools, scikit-image, numpy
import sys, re, json, math, io
import numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from skimage.morphology import skeletonize
from scipy.ndimage import distance_transform_edt, convolve
from PIL import Image, ImageDraw
FS, PAD = 200, 24
f = instantiateVariableFont(TTFont(sys.argv[1]), {'wght': 800}); b = io.BytesIO(); f.save(b)
face = hb.Face(b.getvalue()); font = hb.Font(face); GS = f.getGlyphSet(); order = f.getGlyphOrder(); UPM = f['head'].unitsPerEm; S = FS / UPM; ASC = f['hhea'].ascent * S; H = int(math.ceil((f['hhea'].ascent - f['hhea'].descent) * S)) + 2 * PAD
html = open(__file__.rsplit('/', 3)[0] + '/index.html' if '/' in __file__ else '../../index.html').read()
names = [m[1] for m in re.finditer(r'class="t"[^>]*>([^<]+)<', html)] + ['মাঝি নাম্বার ওয়ান', 'মধু বাজারের ডাক']; words = []
for n in names:
    for w in n.split():
        if w not in words: words.append(w)

def flat(name, ox, oy):  # outline -> polygons in pixels
    p = DecomposingRecordingPen(GS); GS[name].draw(p); out = []; cur = []; last = None; P = lambda q: (PAD + ox + q[0] * S, PAD + ASC - oy - q[1] * S)
    for op, a in p.value:
        if op == 'moveTo': cur = [a[0]]; last = a[0]
        elif op == 'lineTo': cur.append(a[0]); last = a[0]
        elif op == 'qCurveTo':
            pts = list(a); on = [];
            for i in range(len(pts) - 1): c = pts[i]; e = pts[-1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); on.append((c, e))
            for c, e in on:
                for k in range(1, 9): t = k / 8; cur.append(((1 - t) ** 2 * last[0] + 2 * t * (1 - t) * c[0] + t * t * e[0], (1 - t) ** 2 * last[1] + 2 * t * (1 - t) * c[1] + t * t * e[1]))
                last = e
        elif op == 'curveTo':
            c, d, e = a
            for k in range(1, 9): t = k / 8; u = 1 - t; cur.append(tuple(u ** 3 * last[i] + 3 * u * u * t * c[i] + 3 * u * t * t * d[i] + t ** 3 * e[i] for i in (0, 1)))
            last = e
        else:
            if len(cur) > 2: out.append([P(q) for q in cur])
            cur = []
    return out
def raster(polys, W):  # non-zero winding, 1 px
    wn = np.zeros((H, W), int)
    for p in polys:
        im = Image.new('1', (W, H)); ImageDraw.Draw(im).polygon(p, fill=1); a = sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))); wn += np.array(im, int) * (1 if a > 0 else -1)
    return wn != 0

def graph(mask):
    sk = skeletonize(mask); D = distance_transform_edt(mask); K = np.ones((3, 3)); K[1, 1] = 0; nb = convolve(sk.astype(int), K, mode='constant') * sk
    pts = set(map(tuple, np.argwhere(sk))); node = {p for p in pts if nb[p] != 2}; comp = {}; nodes = []
    for p in node:
        if p in comp: continue
        st = [p]; g = []; comp[p] = len(nodes)
        while st:
            q = st.pop(); g.append(q)
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    r = (q[0] + dy, q[1] + dx)
                    if r in node and r not in comp: comp[r] = len(nodes); st.append(r)
        nodes.append(np.mean(g, 0))
    N8 = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]; edges = []; seen = set()
    for p in sorted(node):
        for d in N8:
            r = (p[0] + d[0], p[1] + d[1])
            if r not in pts or r in node or r in seen: continue
            path = [r]; seen.add(r); end = None
            while end is None:
                c = path[-1]; nx = [(c[0] + e[0], c[1] + e[1]) for e in N8]; a = [q for q in nx if q in node and (len(path) > 2 or comp[q] != comp[p] )]; nn = [q for q in nx if q in pts and q not in node and q not in seen]
                if a: end = comp[a[0]]
                elif nn: seen.add(nn[0]); path.append(nn[0])
                else: end = -1
            if end >= 0: edges.append([comp[p], end, np.array([nodes[comp[p]]] + path + [nodes[end]], float)])
    left = [p for p in pts if p not in node and p not in seen]  # a ring without a crossing
    while left:
        L = set(left); s = min(left); path = [s]; L.discard(s)
        while True:
            c = path[-1]; n = [q for q in ((c[0] + e[0], c[1] + e[1]) for e in N8) if q in L]
            if not n: break
            path.append(n[0]); L.discard(n[0])
        if len(path) > 8: nodes.append(np.array(s, float)); edges.append([len(nodes) - 1] * 2 + [np.array(path + [s], float)])
        left = list(L)
    return nodes, edges, D
plen = lambda p: float(np.hypot(*np.diff(p, axis=0).T).sum()) if len(p) > 1 else 0
def prune(nodes, edges, D):
    while True:
        deg = [0] * len(nodes)
        for a, b_, _ in edges: deg[a] += 1; deg[b_] += 1
        bad = None
        for i, (a, b_, p) in enumerate(edges):
            for u, v in ((a, b_), (b_, a)):
                if deg[u] == 1 and deg[v] > 2:
                    r = D[tuple(np.clip(np.round(nodes[v]).astype(int), 0, np.array(D.shape) - 1))]
                    if plen(p) < r * 1.25 + 3 and (bad is None or plen(p) < plen(edges[bad][2])): bad = i
        if bad is None: return edges
        edges.pop(bad)
def way(p, at0, L=16):  # direction in which the edge leaves its end
    q = p if at0 else p[::-1]; acc = 0; k = 1
    while k < len(q) - 1 and acc < L: acc += np.hypot(*(q[k] - q[k - 1])); k += 1
    d = q[k] - q[min(3, k - 1)] if k > 4 else q[-1] - q[0]; n = np.hypot(*d); return d / n if n else d
def strokes(mask):  # every separate piece of a letter by itself; a dot is one small round
    from skimage.measure import label
    lab = label(mask, connectivity=2); out = []; T = distance_transform_edt(mask).max()
    for k in range(1, lab.max() + 1):
        m = lab == k; q = np.argwhere(m)
        if len(q) < 30: continue
        if np.ptp(q, axis=0).max() < T * 3.2:
            c = q.mean(0)[::-1]; r = math.sqrt(len(q) / math.pi) * .45; out.append(np.array([[c[0] + math.cos(t) * r, c[1] + math.sin(t) * r] for t in np.linspace(-2.2, 4.5, 30)]))
        else: out += strokes1(m)
    return out, None
def strokes1(mask):
    nodes, edges, D = graph(mask); edges = prune(nodes, edges, D); ends = {}
    for i, (a, b_, p) in enumerate(edges): ends.setdefault(a, []).append((i, 0)); ends.setdefault(b_, []).append((i, 1))
    link = {}
    for n, E in ends.items():
        c = sorted(((float(np.dot(way(edges[i][2], s == 0), way(edges[j][2], t == 0))), (i, s), (j, t)) for x, (i, s) in enumerate(E) for (j, t) in E[x + 1:]), key=lambda q: q[0]); used = set()
        for d, u, v in c:
            if u in used or v in used or (d > -0.55 and len(E) > 2): continue
            used |= {u, v}; link[u] = v; link[v] = u
    out = []; done = set(); start = [(i, s) for i in range(len(edges)) for s in (0, 1) if (i, s) not in link] + [(i, 0) for i in range(len(edges))]
    for i, s in start:
        if i in done: continue
        path = []; e = (i, s)
        while e and e[0] not in done:
            done.add(e[0]); p = edges[e[0]][2]; path.append(p if e[1] == 0 else p[::-1]); e = link.get((e[0], 1 - e[1]))
        out.append(np.concatenate(path)[:, ::-1])
    return out
def smooth(p, n=5, step=6):
    if len(p) > 12:
        q = np.pad(p, ((n, n), (0, 0)), 'edge'); q = np.stack([np.convolve(q[:, k], np.ones(2 * n + 1) / (2 * n + 1), 'valid') for k in (0, 1)], 1); q[0] = p[0]; q[-1] = p[-1]; p = q
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; m = max(2, int(s[-1] / step) + 1); t = np.linspace(0, s[-1], m); return np.stack([np.interp(t, s, p[:, k]) for k in (0, 1)], 1)
def shape(w):
    bf = hb.Buffer(); bf.add_str(w); bf.guess_segment_properties(); hb.shape(font, bf); x = 0; g = []
    for i, p in zip(bf.glyph_infos, bf.glyph_positions): g.append((order[i.codepoint], x + p.x_offset, p.y_offset, i.cluster, p.x_advance)); x += p.x_advance
    return g, x
kk = raster(flat(shape('ক')[0][0][0], 100, 0), 600); r = kk.sum(1); top = int(np.argmax(r > r.max() * .8)); bot = top
while r[bot] > r.max() * .8: bot += 1
MATRA = (top, bot)
def run(w):
    G, adv = shape(w); W = int(math.ceil(adv * S)) + 2 * PAD; res = []; full = np.zeros((H, W), bool)
    for name, x, y, cl, a in G:
        m = raster(flat(name, x * S, y * S), W); full |= m
        if m.sum() < 30: continue
        st, D = strokes(m); body = []; line = []
        for p in st:
            q = smooth(p); h = np.ptp(q[:, 0]); v = np.ptp(q[:, 1]); mid = (MATRA[0] + MATRA[1]) / 2
            onl = np.abs(q[:, 1] - mid) < (MATRA[1] - MATRA[0]) * .7
            isl = onl.mean() > .8 and h > v * 1.5
            if plen(q) < 5: continue
            if q[0][1] * 1.0 + q[0][0] * .6 > q[-1][1] * 1.0 + q[-1][0] * .6: q = q[::-1]
            (line if isl else body).append(q)
        body.sort(key=lambda q: q[:, 0].min() + .35 * q[0][1]); line.sort(key=lambda q: q[0][0]); res += body + line
    return {'w': W, 'h': H, 'adv': adv * S, 's': [[[round(float(a), 1) for a in p] for p in q] for q in res]}, full
if __name__ == '__main__':
    J = {'fs': FS, 'pad': PAD, 'asc': ASC, 'words': {}}; pics = []
    for w in words: r_, m = run(w); J['words'][w] = r_; pics.append((w, r_, m))
    json.dump(J, open(sys.argv[2], 'w'), ensure_ascii=False); print(len(names), 'names', len(words), 'words', 'line', MATRA, 'H', H)
    if len(sys.argv) > 3:
        cols = 5; C = 460; im = Image.new('RGB', (cols * C, (len(pics) // cols + 1) * 180), 'black'); d = ImageDraw.Draw(im); import colorsys
        for k, (w, r_, m) in enumerate(pics):
            z = min(C / r_['w'], 180 / r_['h']); ox, oy = k % cols * C, k // cols * 180; a = Image.fromarray((m * 70).astype('uint8')).resize((int(r_['w'] * z), int(r_['h'] * z))); im.paste(a, (ox, oy)); n = len(r_['s'])
            for i, s in enumerate(r_['s']): d.line([(ox + x * z, oy + y * z) for x, y in s], fill=tuple(int(255 * v) for v in colorsys.hsv_to_rgb(i / n * .8, 1, 1)), width=2); d.text((ox + s[0][0] * z - 3, oy + s[0][1] * z - 5), str(i + 1), fill='white')
        im.save(sys.argv[3])
