#!/usr/bin/env python3
"""The Iron Hobgoblin, round 2, look E: the High Commander (mock-up, drawn by hand in code, no PixelLab).
    python3 art/hordes/greenwood/ironhob/e.py        writes e-full.png beside this file and prints his measured widths
The Warchief's own colours, line and far fist; everything else drawn new and leaner. Soles on y = 160."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
S = 168
hx = lambda s: [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in s.split()]
INK = hx('060304')[0]            # the Warchief's own line and ramps, read off frames/hobgoblin-big/stills/W_se.png
R = {'steel': hx('1b1a24 2b2c35 444755 696d74 878c93 b6babd f7f8f7'), 'skin': hx('2f2910 463e14 6c631a 83741c ad9822 c2ac27 ddc634'),
     'red': hx('27030d 54101f 8d0c22 b81422 d31f24'), 'lea': hx('1c0c10 41201a 5f3123 7a4831 9f693b b98447 d9a75f'),
     'gold': hx('503820 955732 bf7d14 e3a01e fbd542'), 'hair': hx('3d3534 665f59 9c948a cfc6b8')}
STEP = {}
for r in R.values():
    for i, c in enumerate(r): STEP[c] = (r[max(0, i - 1)], r[min(len(r) - 1, i + 1)])
Y, X = np.mgrid[0:S, 0:S].astype(float)

# ---------------------------------------------------------------- where the shapes land: a part drawn at (x, y) goes to (x, y) * k + (dx, dy)
T = [1.0, 0.0, 0.0]
def move(dx=0, dy=0, k=1.0): T[:] = [k, dx, dy]
def tr(p): return [(x * T[0] + T[1], y * T[0] + T[2]) for x, y in p]
# ---------------------------------------------------------------- masks
def curve(pts, closed=True, n=8):
    """a smooth line through the points (Catmull-Rom)"""
    P = np.array(pts, float); N = len(P); out = []
    for i in range(N if closed else N - 1):
        g = (lambda k: P[k % N]) if closed else (lambda k: P[min(max(k, 0), N - 1)])
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for t in np.arange(n) / n:
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(P[-1])
    return [tuple(p) for p in out]
def poly(pts, smooth=False):
    p = tr(curve(pts) if smooth else pts); m = np.zeros((S, S), bool); n = len(p)
    for i in range(n):
        (x0, y0), (x1, y1) = p[i], p[(i + 1) % n]
        if y0 == y1: continue
        m ^= ((y0 > Y) != (y1 > Y)) & (X < (x1 - x0) * (Y - y0) / (y1 - y0) + x0)
    return m
def ell(cx, cy, rx, ry, rot=0):
    (cx, cy), = tr([(cx, cy)]); rx, ry = rx * T[0], ry * T[0]; c, s = np.cos(rot), np.sin(rot); u, v = (X - cx) * c + (Y - cy) * s, -(X - cx) * s + (Y - cy) * c
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1
def tube(pts, w, smooth=True):
    p = tr(curve(pts, False) if smooth else pts); w = [q * T[0] for q in w]; m = np.zeros((S, S), bool); N = len(p) - 1
    W = np.interp(np.linspace(0, 1, N + 1), np.linspace(0, 1, len(w)), w)
    for i in range(N):
        (x0, y0), (x1, y1) = p[i], p[i + 1]; dx, dy = x1 - x0, y1 - y0; L = dx * dx + dy * dy or 1
        t = np.clip(((X - x0) * dx + (Y - y0) * dy) / L, 0, 1); m |= np.hypot(X - x0 - t * dx, Y - y0 - t * dy) <= W[i] + (W[i + 1] - W[i]) * t
    return m
def line(pts, smooth=False):
    im = Image.new('1', (S, S)); ImageDraw.Draw(im).line([(round(x), round(y)) for x, y in tr(curve(pts, False) if smooth else pts)], fill=1)
    return np.array(im)
def grow(m):
    g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; return g
def shift(m, dx, dy):
    o = np.zeros_like(m); ys, xs = np.where(m); ys, xs = ys + dy, xs + dx; k = (ys >= 0) & (ys < S) & (xs >= 0) & (xs < S); o[ys[k], xs[k]] = True; return o

# ---------------------------------------------------------------- the relief and the light
def depth(m):
    d = np.zeros((S, S)); ys, xs = np.where(m); ey, ex = np.where(grow(m) & ~m)
    if len(ys): d[ys, xs] = np.sqrt(((ys[:, None] - ey) ** 2 + (xs[:, None] - ex) ** 2).min(1))
    return d
def blur(h, s):
    r = int(3 * s) + 1; k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * s * s)); k /= k.sum()
    for ax in (0, 1): h = np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), ax, h)
    return h
L0 = np.array([-.52, -.66, .54])
_r = np.random.default_rng(5).normal(size=(S, S)); GRAIN = blur(_r, 1.1); GRAIN *= .045 / GRAIN.std()      # his surfaces are worn: the tone borders wander a little
def lit(m, bev=99, soft=1.3, tilt=(0, 0)):
    """light 0..1 on the mask puffed up; bev caps how far the rounding goes in, tilt leans the whole face"""
    d = depth(m); r = min(d.max(), bev) or 1; q = np.clip(d / r, 0, 1); h = r * np.sqrt(1 - (1 - q) ** 2)
    h = blur(h, soft); gy, gx = np.gradient(h); nx, ny = -gx + tilt[0], -gy + tilt[1]; n = np.sqrt(nx * nx + ny * ny + 1)
    return np.clip((nx * L0[0] + ny * L0[1] + L0[2]) / n + GRAIN, 0, 1)
def tidy(k, m, times=2):
    for _ in range(times):
        K = np.where(m, k, -9); P = np.pad(K, 1, constant_values=-9); nb = np.stack([P[:-2, 1:-1], P[2:, 1:-1], P[1:-1, :-2], P[1:-1, 2:]])
        same = (nb == K).sum(0); v = np.where(nb < 0, 99, nb); near = np.take_along_axis(v, np.abs(v - k).argmin(0)[None], 0)[0]
        k = np.where(m & (same == 0) & (near < 99), near, k)
    return k

def ys_mid(m):
    y = np.where(m)[0]; return y.min() + (y.max() - y.min()) * .62

class Fig:
    def __init__(s): s.c = np.zeros((S, S, 3), np.uint8); s.a = np.zeros((S, S), bool); s.body = np.zeros((S, S), bool)
    def put(s, m, col): s.c[m] = col; s.a |= m
    def cast(s, m, dx=1, dy=2, n=1, only=None):
        """the part m throws a shadow: what lies there goes down its own ramp"""
        t = shift(m, dx, dy) & s.a & ~m
        if only is not None: t &= only
        for _ in range(n): s.step(t, 0)
    def step(s, m, up):
        for y, x in zip(*np.where(m & s.a)):
            c = tuple(int(v) for v in s.c[y, x])
            if c in STEP: s.c[y, x] = STEP[c][up]
    def part(s, m, ramp, cuts, bev=99, soft=1.3, tilt=(0, 0), ink=True, cast=(1, 2), rim=False, lo=0, t=None):
        """cuts: rising light levels between the tones; the first tone is ramp[lo]"""
        if cast: s.cast(grow(m) if ink else m, *cast)
        if ink: s.put(grow(m) & ~m, INK)
        l = lit(m, bev, soft, tilt) if t is None else t; k = np.digitize(l, cuts) + lo; k = tidy(np.clip(k, 0, len(R[ramp]) - 1), m)
        s.c[m] = np.array(R[ramp], np.uint8)[k][m]; s.a |= m
        if rim:   # a hammered edge: a bright line where the plate's upper-left edge turns, a dark one under its lower right
            hi = m & ~shift(m, 0, 1) ; hi2 = m & ~shift(m, 1, 0) & (Y < ys_mid(m)); lo2 = m & ~shift(m, 0, -1)
            s.put(hi | hi2, R[ramp][min(len(R[ramp]) - 1, rim)]); s.step(lo2 & ~hi, 0)
        return m
    def dots(s, pts, col):
        for x, y in pts: s.c[round(y), round(x)] = col; s.a[round(y), round(x)] = True
    def rivets(s, pts, ramp='steel', hi=5, dk=0):
        for x, y in tr(pts):
            x, y = round(x), round(y)
            if s.a[y, x]: s.dots([(x, y)], R[ramp][hi]); s.dots([(x + 1, y), (x, y + 1)] if s.a[y + 1, x + 1] else [], R[ramp][dk + 1])
    def grid(s, x, y, rows, leg):
        (x, y), = tr([(x, y)]); x, y = round(x), round(y)
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch != '.': s.dots([(x + i, y + j)], leg[ch])
    def lift(s, box, x, y):
        """pixels of the Warchief's own still, box in his picture, to (x, y) here"""
        im = np.array(Image.open(Path(__file__).parent.parent / 'frames/hobgoblin-big/stills/W_se.png').convert('RGBA'))[box[1]:box[3], box[0]:box[2]]
        for j, i in zip(*np.where(im[..., 3] > 127)): s.c[y + j, x + i] = im[j, i, :3]; s.a[y + j, x + i] = True
    def image(s): return Image.fromarray(np.dstack([s.c, s.a.astype(np.uint8) * 255]), 'RGBA')


ST = [.14, .30, .50, .68, .86]            # iron: 6 tones
LE = [.16, .32, .50, .68, .84]
RE = [.22, .42, .62, .82]
GO = [.25, .45, .65, .85]
SK = [.12, .26, .42, .58, .74, .92]

def lames(f, m, x0, slope, y0, h=5, w=4, cuts=ST, rows=None, cord=True, down=0):
    """small overlapping iron plates in rows, each row tied to the next with crimson cord. slope: how a row bends round him"""
    f.cast(grow(m), 1, 2); f.put(grow(m) & ~m, INK)
    l = lit(m, 99, 1.6) - down; u = X - x0; yy = Y - y0 - slope * (u / 10.0) ** 2; r = np.floor(yy / h); fy = yy - r * h
    c = np.floor((u + 200 + (r % 2) * w / 2) / w); fx = (u + 200 + (r % 2) * w / 2) - c * w
    t = l + np.where(fy < 1, -.30, np.where(fy < 2, .16, 0)) + np.where(fx < 1, -.14, 0) + np.where(fy >= h - 1, -.10, 0)
    k = np.clip(np.digitize(t, cuts), 0, 5); f.c[m] = np.array(R['steel'], np.uint8)[k][m]; f.a |= m
    if cord: 
        q = m & (fy < 1) & (np.floor(u + 200) % w < 2) & (r > 0); f.put(q, R['red'][2]); f.put(q & (l > .52), R['red'][4])
    return m

def edge(f, m, pts, n=3, smooth=True):
    q = line(pts, smooth) & m; f.put(q, R['gold'][n]); f.put(q & (GRAIN > .05), R['gold'][4]); f.put(shift(q, 0, 1) & m, R['gold'][0])

def full():
    f = Fig(); B = []
    P = lambda m, *a, **k: (B.append(m), f.part(m, *a, **k))[1]
    # the cape, off one shoulder, straight down behind him
    cp = poly(curve([(66, 87), (58, 91), (54, 104), (52, 122), (49, 147)], False) + [(53, 145), (57, 149), (62, 146), (67, 149), (72, 146), (76, 118), (76, 90)])
    f.part(cp, 'red', [.30, .52, .72, .90], bev=9, soft=1.4, cast=None)
    for a, b, k in (([(60, 96), (57, 120), (55, 146)], 0, 0), ([(66, 118), (64, 132), (63, 146)], 0, 0), ([(58, 98), (55, 122), (52, 144)], 0, 4)): f.put(line(a, True) & cp, R['red'][k])
    f.put(cp & ~shift(cp, 0, -2) & shift(cp, 0, -1) & (Y > 140), R['gold'][2])
    # legs: long, dark leather, iron shins
    for hip, kn, an, toe, dk in (((84, 116), (87, 136), (87, 152), 97, .06), ((72, 116), (69.5, 137), (67.5, 153), 78, 0)):
        c = [v + dk for v in LE]; s = [v + dk for v in ST]
        P(tube([hip, kn], [5.8, 4.6], False), 'lea', c, soft=1.2)
        P(poly([(an[0] - 4, 149), (an[0] + 4, 149), (an[0] + 4.5, 152), (toe - 4, 154), (toe - 1, 156), (toe, 158), (toe - 1, 159.6), (an[0] - 4, 159.6), (an[0] - 4.5, 155)]), 'lea', c, bev=5, soft=1)
        f.put(line([(an[0] - 4, 159), (toe - 1, 159)]), R['lea'][0]); f.put(line([(an[0] + 5, 154), (toe - 3, 156)]), R['lea'][5 if not dk else 4])
        g = poly([(kn[0] - 4.5, kn[1] + 1), (kn[0] + 5, kn[1] + 1), (an[0] + 5, 145), (an[0] + 4, 152), (an[0] + 1, 154), (an[0] - 4, 152), (an[0] - 5, 145)], True)
        P(g, 'steel', s, soft=1.1); f.put(line([(kn[0] + 2, kn[1] + 3), (an[0] + 2, 152)]) & g, R['steel'][6 if not dk else 5]); f.put(line([(kn[0] + 3, kn[1] + 3), (an[0] + 3, 152)]) & g, R['steel'][1])
        for y in (145,): f.put(line([(an[0] - 6, y), (an[0], y + 1)]) & g, R['red'][3]); f.put(line([(an[0] - 6, y + 1), (an[0], y + 2)]) & g, R['red'][0])
        k = ell(kn[0] + .5, kn[1], 5, 4.2); P(k, 'steel', s, soft=.8); f.put(k & ~shift(k, 0, 1), R['gold'][3]); f.put(k & ~shift(k, 0, -1), R['gold'][1])
    # the iron skirt: a panel over each thigh, the sash hanging clean between
    fp = poly([(82, 110), (91, 109), (96, 126), (92, 128), (83, 128)]); B.append(fp); lames(f, fp, 86, .3, 108, down=.08); edge(f, fp, [(80, 127), (92, 127), (97, 125)])
    np_ = poly([(64, 109), (78, 110), (79, 128), (68, 129), (60, 126)]); B.append(np_); lames(f, np_, 72, .3, 108); edge(f, np_, [(59, 125), (68, 128), (80, 127)])
    # the cuirass
    cu = poly([(66, 86), (90, 86), (93, 91), (92, 99), (89, 105), (88, 112), (68, 112), (66, 105), (63, 98), (63, 90)], True); B.append(cu)
    lames(f, cu, 81, .5, 86, cuts=[.05, .18, .36, .55, .78])
    # sash
    sa = poly([(66, 107), (78, 109.5), (90, 107), (90, 111), (78, 114), (66, 111)]); f.part(sa, 'red', RE, bev=3, soft=.8); f.put(line([(67, 110), (78, 112), (89, 110)]) & sa, R['red'][1])
    tl = poly([(77, 113), (84, 112), (85, 124), (84, 138), (82, 142), (80, 137), (78, 140), (77, 126)]); f.part(tl, 'red', RE, bev=4, soft=1); f.put(line([(80, 114), (80, 136)]) & tl, R['red'][1]); f.put(line([(82, 114), (82, 138)]) & tl, R['red'][4])
    kn = ell(80.5, 111.5, 3.6, 3); f.part(kn, 'gold', GO, soft=.7)
    # far arm, out to the pole
    P(tube([(91.5, 92), (95, 103)], [4.6, 4.0], False), 'lea', [v + .06 for v in LE], soft=1)
    P(tube([(95, 103.5), (99.5, 98)], [4.0, 2.8], False), 'steel', ST, soft=.9); f.put(line([(97, 97), (101, 102)]), R['gold'][2])
    pad(f, 92, 91, .80, -1)
    move(-4, 0); glaive(f); move()
    f.lift((82, 87, 93, 95), 99, 93)                       # the Warchief's own fist round the pole
    # the sheathed sword on his near hip
    f.part(tube([(66, 115), (54, 144)], [2.3, 1.7], False), 'lea', [.24, .50, .74, .95], soft=.8); f.part(tube([(55, 141.5), (53.6, 145)], [1.9, 1.2], False), 'gold', GO, soft=.6)
    f.part(tube([(63, 121.5), (62.6, 122.5)], [2.3, 2.3], False), 'gold', GO, soft=.6)
    f.part(tube([(66.5, 113.5), (72, 104.5)], [1.4, 1.4], False), 'lea', LE, soft=.6); f.part(tube([(63, 112), (70, 116)], [1.2, 1.2], False), 'gold', GO, soft=.5); f.part(ell(72.5, 103.5, 2.1, 2.1), 'gold', GO, soft=.5)
    # near arm, easy, the hand lying on the hilt
    P(tube([(62, 93), (61, 105)], [4.6, 3.9], False), 'lea', LE, soft=1, cast=(1, 2))
    fa = tube([(61, 106), (67, 110)], [4.0, 3.3], False); P(fa, 'steel', ST, soft=.9); f.put(line([(62, 103), (60, 112)]) & fa, R['red'][3]); f.put(line([(65, 105), (63, 114)]) & fa, R['gold'][3])
    h = poly([(66, 106), (70, 105), (73, 107), (73, 111), (70, 113.5), (66, 113)], True); P(h, 'skin', SK, soft=.7)
    for y in (108, 110): f.put(line([(69, y), (72, y + 1)]) & h, R['skin'][0])
    # the cape's fold over the breast, and its brooch
    fo = poly([(63, 88), (68, 86), (80, 88), (89, 89), (88, 93), (80, 95.5), (70, 95), (63, 95)], True); f.part(fo, 'red', [.12, .30, .52, .76], bev=4, soft=1); f.put(line([(65, 91), (75, 93), (87, 91)], True) & fo, R['red'][1])
    f.part(ell(86.5, 91.5, 2.6, 2.6), 'gold', GO, soft=.6)
    pad(f, 62.5, 91, .95, 1)
    f.part(poly([(70, 83), (86, 83), (88, 87), (79, 89.5), (69, 87)], True), 'steel', ST, soft=.8); f.put(line([(69, 86), (79, 88), (88, 86)], True), R['gold'][3])
    move(0, 1); head(f); move()
    f.body = np.any(B, 0); return f

def pad(f, x, y, w, flip):
    """a small shoulder guard: three rows of plates, gold along the hem"""
    m = poly([(x + a * w * flip, y + b * w) for a, b in ((5, -7), (0, -8), (-5, -5), (-7.5, 2), (-8, 8), (-2, 9.5), (4, 8), (6.5, 0))], True)
    lames(f, m, x + 3 * flip, .9, y - 8 * w, h=5, w=4, cuts=ST if flip > 0 else [v + .06 for v in ST])
    lo = m & ~shift(m, 0, -1) & (Y > y + 3); f.put(lo, R['gold'][3]); f.put(shift(lo, 0, -1) & m, R['gold'][1])

def glaive(f):
    f.part(poly([(106.5, 66), (109.5, 66), (109.5, 159.6), (106.5, 159.6)]), 'lea', LE, t=np.where(X < 103.5, .72, np.where(X < 104.5, .52, .24)) + GRAIN * 1.6, cast=None)
    for y in (84, 118, 122): f.part(poly([(106.2, y), (110, y), (110, y + 2.2), (106.2, y + 2.2)]), 'gold', GO, soft=.5, cast=None)
    f.part(poly([(106, 153), (110, 153), (109.5, 159.6), (106.5, 159.6)]), 'steel', ST, soft=.6, cast=None)
    f.part(poly([(105, 68), (110, 68), (109, 74), (107, 81), (105, 76), (103, 79), (103, 72)]), 'red', RE, bev=3, soft=.7)
    bl = poly(curve([(106, 65), (105, 56), (105.5, 47), (109, 38)], False) + curve([(109, 38), (113.5, 46), (114, 55), (110, 65)], False))
    f.part(bl, 'steel', ST, t=np.where(X < 104.5 + (Y < 46) * (46 - Y) * .15, .46, .74) + .14 * (np.abs(X - 109) < .6) + GRAIN * 1.6 - .16 * (Y > 61), cast=None)
    f.put(bl & ~shift(bl, -1, 0), R['steel'][6]); f.put(line([(108, 63), (108, 50), (109, 43)], True) & bl, R['steel'][2])
    f.part(poly([(105, 64), (111, 64), (111, 68), (105, 68)]), 'gold', GO, soft=.6, cast=None)

def head(f):
    # the horsetail, from the crown back over his shoulder
    ht = poly(curve([(78, 66), (73, 62), (67, 65), (63.5, 73), (62, 81), (59, 89)], False) + curve([(59, 89), (65, 86), (68, 80), (71, 73), (78, 68)], False))
    f.part(ht, 'red', RE, bev=4, soft=1); f.put(line([(74, 65), (68, 70), (65, 78), (62, 86)], True) & ht, R['red'][1]); f.put(line([(72, 64), (66, 69), (63, 79)], True) & ht, R['red'][4])
    for p, w in (([(84, 73), (88, 72), (91, 67), (91.2, 61.4), (89.5, 55.4)], [2.1, 2.0, 1.7, 1.2, .4]), ([(73, 73), (69, 72), (65.5, 67), (65, 61), (67, 55.4)], [2.4, 2.2, 1.9, 1.3, .4])):
        h = tube(p, w); f.part(h, 'lea', [.10, .22, .36, .50, .68], soft=.7, lo=1, cast=(0, 1)); f.put(h & (Y < 59), R['lea'][2])
    c = dict(K=INK, O=(255, 154, 20), W=(245, 234, 208)); c.update({str(i): v for i, v in enumerate(R['steel'])}); c.update(zip('tuvyY', R['gold'])); c.update(zip('abcdefh', R['skin'])); c.update(zip('pqrs', R['hair']))
    f.grid(70, 66, [
        "......KKKKK......",
        "....KK45543KK....",
        "...K45544vY32K...",
        "..K4555443yY22K..",
        "..K45544333yy21K.",
        ".K44544433 2vy21K".replace(" ", ""),
        ".K3443333222vv11K",
        ".KvyyyYYYyyyyyyvK",
        ".KuvvyyyyyyyYyvuK",
        ".K2KKKaaKKKKaKK..",
        ".K32KcKKOKdeKaK..",
        ".K32KdecdbfeabK..",
        ".K32KpeffdffabK..",
        ".K32KpefedhhabK..",
        ".K31KpqdecbaaqK..",
        "..KKKpqWKKKKWpK..",
        "....KpqqdeccqpK..",
        "....KppqrrqqpK...",
        ".....KpqrrqpK....",
        "......KpqqpK.....",
        ".......KKKK......"], c)

if __name__ == '__main__':
    f = full(); f.image().save(Path(__file__).parent / 'e-full.png')
    w = lambda m: np.ptp(np.where(m.any(0))[0]) + 1; b = f.body
    print('body', w(grow(b)), 'px (outline in; shoulder guards, cape, weapons, far hand out)   everything', w(f.a), '  top', np.where(f.a.any(1))[0][0], '  crown', np.where(f.a[:, 77:80].any(1))[0][0], '  sole', np.where(f.a.any(1))[0][-1])
