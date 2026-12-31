#!/usr/bin/env python3
"""The Iron Hobgoblin, look A: the Walking Fortress (mock-up, drawn by hand in code, no PixelLab).
    python3 art/hordes/greenwood/ironhob/a.py        writes a-full.png and a-bare.png beside this file
Art pixels on a 168 x 168 canvas, soles on y = 160. Every surface is one hard ramp; every part is a mask, puffed up into a
relief, lit from the upper left and cut to 3-5 flat tones; faces, fists and the helm's front are placed pixel by pixel."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
S = 168
hx = lambda s: [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in s.split()]
INK = hx('131325')[0]
R = {'steel': hx('2a2d38 444956 636a78 8a919d b6bcc4 e2e6e8'), 'skin': hx('2b3420 434d31 656e39 8b943e b0b653'),
     'red': hx('4a0f1c 7d1626 aa1e28 d31f24'), 'lea': hx('2f1c1c 49312b 76513a 9f693b'),
     'bone': hx('7a6248 b89a6c e6d2b0 f8f5e0'), 'rust': hx('5a2a1c 8f4524 c06a34'), 'eye': hx('ebe21b f09a30')}
TARN = hx('2b3434 465048 6a7060 8f9680')      # the one ramp added: green-grey tarnish, as bright as the steel it lies on
STEP = {}
for r in R.values():
    for i, c in enumerate(r): STEP[c] = (r[max(0, i - 1)], r[min(len(r) - 1, i + 1)])
STEP[R['eye'][0]] = STEP[R['eye'][1]] = (R['eye'][1], R['eye'][0])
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
def lit(m, bev=99, soft=1.3, tilt=(0, 0)):
    """light 0..1 on the mask puffed up; bev caps how far the rounding goes in, tilt leans the whole face"""
    d = depth(m); r = min(d.max(), bev) or 1; q = np.clip(d / r, 0, 1); h = r * np.sqrt(1 - (1 - q) ** 2)
    h = blur(h, soft); gy, gx = np.gradient(h); nx, ny = -gx + tilt[0], -gy + tilt[1]; n = np.sqrt(nx * nx + ny * ny + 1)
    return np.clip((nx * L0[0] + ny * L0[1] + L0[2]) / n, 0, 1)
def tidy(k, m, times=2):
    for _ in range(times):
        K = np.where(m, k, -9); P = np.pad(K, 1, constant_values=-9); nb = np.stack([P[:-2, 1:-1], P[2:, 1:-1], P[1:-1, :-2], P[1:-1, 2:]])
        same = (nb == K).sum(0); v = np.where(nb < 0, 99, nb); near = np.take_along_axis(v, np.abs(v - k).argmin(0)[None], 0)[0]
        k = np.where(m & (same == 0) & (near < 99), near, k)
    return k

def tarnish(f, spots):
    for x, y, rx, ry, seed in spots:
        a = np.arctan2(Y - y, X - x); m = np.hypot((X - x) / rx, (Y - y) / ry) < .8 + .22 * np.sin(3 * a + seed) + .14 * np.sin(5 * a + 2 * seed)
        for c, t in zip(R['steel'][:4], TARN): f.put(m & f.a & (f.c == np.array(c, np.uint8)).all(-1), t)

def ys_mid(m):
    y = np.where(m)[0]; return y.min() + (y.max() - y.min()) * .62

class Fig:
    def __init__(s): s.c = np.zeros((S, S, 3), np.uint8); s.a = np.zeros((S, S), bool)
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
    def image(s): return Image.fromarray(np.dstack([s.c, s.a.astype(np.uint8) * 255]), 'RGBA')

ST = [.20, .42, .64, .84]            # steel: 5 tones, the 6th kept for rims and glints
SD = [.30, .54, .80]                # the far limbs: a tone down
SK = [.24, .46, .70, .90]
RE = [.36, .58, .80]
LE = [.34, .58, .84]

# ---------------------------------------------------------------- the great axe: haft from his belly to the road
EY = np.array([118., 140.]); U = np.array([.447, .894]); V = np.array([.894, -.447])
at = lambda u, v: tuple(EY + U * u + V * v)
def axe(f):
    f.part(tube([at(-51, 0), at(16, 0)], [2.1, 2.1], False), 'lea', [.40, .60, .80], soft=.8)
    f.part(poly([at(-54, -3), at(-54, 3), at(-48, 3.4), at(-48, -3.4)]), 'steel', ST, soft=.8, lo=1)
    big = poly(curve([at(-5, 3), at(-7, 10), at(-13, 18), at(-19, 22)], False) + curve([at(-19, 22), at(-10, 27.5), at(0, 29), at(10, 27), at(18, 21)], False)
               + curve([at(18, 21), at(11, 17), at(6, 10), at(5, 3)], False))
    small = poly(curve([at(-5, -3), at(-6, -8), at(-11, -14)], False) + curve([at(-11, -14), at(-5, -18), at(3, -19), at(11, -17), at(16, -12)], False) + curve([at(16, -12), at(8, -9), at(5, -3)], False))
    v = (X - EY[0]) * V[0] + (Y - EY[1]) * V[1]; u = (X - EY[0]) * U[0] + (Y - EY[1]) * U[1]
    for m, sg, r0 in ((big, 1, 29), (small, -1, 19)):
        w = v * sg; edge = w > r0 - 5.0 - (u / 6.0) ** 2 * .72   # the ground edge follows the curve
        f.part(m, 'steel', ST, t=np.where(edge, .80, np.where(w < 9, .42, .60)) - .12 * (u > 7) + .06 * (u < -9))
        f.put(m & edge & ~shift(edge, int(sg), 0), R['steel'][1]) if 0 else None
        f.put(m & ~shift(m, -1, 0) & (sg > 0), R['steel'][5])
        f.put(m & ~shift(m, 0, 1), R['steel'][4])
    f.part(poly([at(-8, -4.5), at(-8, 4.5), at(8, 4.5), at(8, -4.5)]), 'steel', ST, bev=3, soft=.8, rim=4)
    f.rivets([at(-4, 0), at(4, 0)])
    f.part(poly([at(9, -3), at(9, 3), at(19, 0)]), 'steel', ST, soft=.8, lo=1)
    x, y = at(-10.5, 0)
    for q in ([(x - 1, y), (x - 6, y + 3), (x - 9, y + 11), (x - 11, y + 8), (x - 14, y + 13), (x - 13, y + 5), (x - 8, y - 2)],): f.part(poly(q), 'red', RE, soft=.8)
    f.part(poly([at(-13, -3.4), at(-13, 3.4), at(-8.5, 3.4), at(-8.5, -3.4)]), 'red', RE, soft=.8, lo=1)
    # rust and old notches
    f.put(poly([at(-3, 9), at(3, 8), at(6, 13), at(1, 15), at(-2, 13)]) & big, R['rust'][0]); f.put(poly([at(-1, 10), at(2, 10), at(2, 13)]) & big, R['rust'][1])
    f.put(line([at(-9, 15), at(-3, 21)]) & big, R['steel'][1])

def fist(f, u, bare, ang=1):
    """a closed hand round the haft: fingers over it, the thumb beneath"""
    m = poly([at(u - 5.5, -5), at(u - 5.5, 4.5), at(u - 3, 6.2), at(u + 4, 6.2), at(u + 6, 4), at(u + 6, -4.5), at(u + 3, -6.5), at(u - 3, -6.5)], False)
    f.part(m, 'skin' if bare else 'steel', SK if bare else ST, bev=4, soft=1, tilt=(-.12, -.15))
    for k in (-2.7, .2, 3.1): f.put(line([at(u + k, -1), at(u + k, 6)]) & m, R['skin'][0] if bare else R['steel'][0])
    return m

# ================================================================ the whole man, every plate on
def leg(f, hip, knee, ank, toe, w=1.0, far=0, bare=False):
    st = SD if far else ST; k = knee; x, y = ank; tx = toe
    shin = poly([(k[0] - 7.5 * w, k[1] + 2), (k[0] + 7.5 * w, k[1] + 2), (x + 8 * w, y - 8), (x + 6.5 * w, y + 1), (x - 6.5 * w, y + 1), (x - 8 * w, y - 8)], True)
    shoe = poly([(x - 7.5 * w, y - 1), (x + 5, y - 1), (tx - 3, y + 2), (tx, y + 5), (tx, 159.6), (x - 8.5 * w, 159.6), (x - 9 * w, y + 4)])
    if bare:
        f.part(tube([hip, knee], [10 * w, 8 * w], False), 'skin', [.34, .60, .86] if far else SK, soft=1.4)
        f.part(ell(k[0] + 1, k[1] + 1, 6 * w, 5.5 * w), 'skin', [.30, .55, .85] if far else SK, soft=1, ink=False, cast=None)
        f.put(line([(k[0] - 4, k[1] + 5), (k[0] + 1, k[1] + 6), (k[0] + 6, k[1] + 3)], True), R['skin'][0]); f.put(line([(k[0] - 5, k[1] - 5), (k[0] - 1, k[1] - 6)]), R['skin'][1])
        f.part(tube([(k[0], k[1] + 8), (x, y)], [7.4 * w, 7.0 * w], False), 'lea', [.24, .5, .8], soft=1.3)
        f.part(shoe, 'lea', LE, bev=5, soft=1); f.put(line([(x - 9, 157), (tx, 157)]) & shoe, R['lea'][0])
        f.part(tube([(x - 6.5, y - 2.5), (x + 7, y - 2.5)], [1.0, 1.0], False), 'lea', [.3, .6], soft=.5, lo=1, cast=(0, 1))
        a, b = k[0], k[1] + 3
        cu = poly([(a - 8.5, b), (a + 8, b - 1), (a + 9, b + 3), (a + 6.5, b + 6.5), (a + 3, b + 4), (a, b + 7), (a - 3.5, b + 4.2), (a - 6.5, b + 7), (a - 9.5, b + 3)])
        f.part(cu, 'bone', [.24, .46, .82], bev=4, soft=.8, cast=(0, 1))                   # a fur cuff
        for q in (-5, 0, 5): f.put(line([(a + q, b + 1), (a + q - 1, b + 3)]) & cu, R['bone'][1])
        return
    f.part(tube([hip, knee], [10 * w, 8.5 * w], False), 'steel', st, soft=1.4)
    f.part(shin, 'steel', st, soft=1.2)
    f.put(line([(k[0] + 3, k[1] + 5), (x + 3, y)]) & shin, R['steel'][5 - far]); f.put(line([(k[0] + 4, k[1] + 5), (x + 4, y)]) & shin, R['steel'][1])
    f.part(shoe, 'steel', st, bev=5, soft=1, rim=4)
    for q in (.40, .66):
        xx = x + (tx - x) * q; f.put(line([(xx, y + 1), (xx + 2, 160)]) & shoe & (Y > y + 1), R['steel'][0]); f.put(line([(xx + 1, y + 1), (xx + 3, 160)]) & shoe & (Y > y + 2) & (Y < 157), R['steel'][4 - far])
    f.part(ell(k[0] + 1, k[1], 8.5 * w, 7 * w), 'steel', st, soft=1, rim=5 - far); f.rivets([(k[0] + 2, k[1])])

def cloth(f, pts, folds, cuts=RE, cast=(1, 2)):
    m = poly(pts); f.part(m, 'red', cuts, bev=5, soft=1, cast=cast)
    for a, b, k in folds: f.put(line([a, b]) & m, R['red'][k])
    return m

def pauldron(f, c, w, flip=1):
    """three lames under a riveted cap; the cap is the smallest, so each lame shows as a full crescent"""
    x, y = c; st = ST if flip > 0 else SD
    for i, (dx, dy, rx, ry) in enumerate(((-3, 12, 15.5, 11), (-2, 6.5, 17, 11), (0, 0, 17, 11.5))):
        m = ell(x + dx * flip, y + dy, rx * w, ry * w, -.20 * flip)
        f.part(m, 'steel', st, soft=1.4, rim=5 if flip > 0 else 4, cast=(1, 2))
        # the lower edge of every lame turns out: a light lip over a dark line
        lip = m & ~shift(m, 0, -2) & shift(m, 0, -1); f.put(lip & (X * flip < (x + 7 * w * flip) * flip), R['steel'][3])
    q = lambda a, r=.80: (x + 17 * w * r * np.cos(a), y + 11.5 * w * r * np.sin(a))
    f.rivets([q(a) for a in (2.75, 2.1, 1.45, .8)])
    return m

def skirt(f, bare):
    cloth(f, [(48, 112), (92, 112), (98, 126), (95, 148), (90, 140), (86, 152), (80, 142), (73, 154), (66, 143), (60, 151), (55, 141), (47, 150), (42, 134)], [], [.5, .8, 2], None)

def front_cloth(f):
    cloth(f, [(58, 113), (87, 113), (89, 125), (87, 139), (82, 134), (80, 147), (76, 141), (72, 152), (67, 142), (64, 146), (60, 135), (57, 138)],
          [((66, 115), (64, 143), 0), ((75, 115), (75, 140), 0), ((83, 115), (82, 133), 0), ((70, 116), (70, 143), 3), ((71, 116), (71, 143), 3), ((78, 116), (79, 137), 3), ((61, 116), (61, 133), 3)])

def full():
    f = Fig(); skirt(f, 0)
    leg(f, (81, 117), (87, 136), (87, 152), 103, .90, 1)
    leg(f, (54, 117), (51, 136), (49, 152), 68, .96)
    front_cloth(f)
    for q, rm in ((poly([(81, 111), (94, 110), (98, 120), (95, 128), (88, 126), (83, 120)], True), 4), (poly([(41, 111), (59, 112), (62, 120), (57, 129), (47, 130), (39, 124)], True), 5)):
        f.part(q, 'steel', ST if rm == 5 else SD, bev=6, soft=1.1, rim=rm, cast=(1, 3))
        f.put(line([(38, 120), (63, 119)]) & q, R['steel'][0]); f.put(line([(38, 121), (63, 120)]) & q, R['steel'][4])
        f.put(line([(80, 119), (99, 118)]) & q, R['steel'][0]); f.put(line([(80, 120), (99, 119)]) & q, R['steel'][3])
    f.rivets([(44, 125), (56, 124), (45, 116), (56, 116), (92, 115), (92, 122)])
    move(0, -5)
    br = poly([(48, 84), (90, 84), (96, 96), (95, 109), (88, 119), (69, 121), (50, 119), (43, 108), (43, 94)], True)
    f.part(br, 'steel', [.12, .30, .52, .78], soft=2.4, cast=(0, 3))
    f.put(line([(80, 88), (83, 100), (80, 118)], True) & br, R['steel'][5]); f.put(line([(81, 88), (84, 100), (81, 118)], True) & br, R['steel'][1]); f.put(line([(82, 90), (85, 100), (82, 116)], True) & br, R['steel'][1])
    bl = poly([(45, 116), (69, 120), (92, 116), (92, 121), (69, 125.5), (45, 121)]); f.part(bl, 'lea', LE, bev=3, soft=.8)
    f.rivets([(50, 119), (57, 120), (64, 121), (84, 121), (89, 119)], hi=4)
    f.part(ell(75, 122, 6, 5.5), 'steel', ST, soft=.9, rim=5); f.part(ell(75, 122, 2.2, 2.0), 'rust', [.4, .7], soft=.7, cast=None)
    move(0, -1); f.part(tube([(96, 94), (114, 109)], [8, 6.5], False), 'steel', SD, soft=1.2)
    f.part(tube([(115, 109), (112, 122)], [7, 6], False), 'steel', ST, soft=1.2)
    f.part(ell(116, 108, 7, 6.5), 'steel', ST, soft=1, rim=5); f.rivets([(116, 108)])
    move(0, -3); pauldron(f, (96, 91), .76, -1)
    move(); axe(f); fist(f, -19.5, False); move(0, -1)
    f.part(tube([(49, 98), (68, 115)], [8.5, 7.5], False), 'steel', ST, soft=1.3, cast=(1, 3))
    va = poly([(68, 108), (80, 106.5), (94, 107), (97, 111), (95, 117), (82, 121), (69, 122)], True)
    f.part(va, 'steel', ST, bev=7, soft=1.1, rim=5, cast=(1, 3))
    f.put(line([(89, 107), (90, 120)]) & va, R['steel'][0]); f.put(line([(90, 107), (91, 120)]) & va, R['steel'][5]); f.rivets([(86, 110), (86, 116), (78, 118)])
    f.part(ell(68, 115, 7.5, 7), 'steel', ST, soft=1, rim=5); f.rivets([(68, 115)])
    move(); fist(f, -34.5, False); move(0, -3)
    pauldron(f, (43, 91), .96)
    move(0, 0); f.part(poly([(56, 84), (64, 88), (78, 92), (90, 86), (92, 92), (80, 98), (64, 96), (55, 91)], True), 'steel', [.12, .34, .58, .8], soft=1, rim=5, cast=(0, 1))
    move(); helm(f)
    tarnish(f, [(34, 92, 6, 4, 0), (50, 88, 8, 5, 1), (40, 107, 9, 4, 2), (57, 104, 8, 7, 3), (76, 102, 7, 4, 4), (82, 116, 7, 4, 5), (62, 118, 5, 4, 6), (48, 128, 7, 3, 1), (57, 116, 5, 4, 2), (92, 122, 5, 4, 3),
                (50, 142, 6, 3, 4), (47, 149, 5, 4, 5), (60, 156, 8, 3, 0), (90, 148, 6, 6, 1), (94, 156, 8, 3, 2), (98, 90, 7, 4, 3), (119, 112, 4, 6, 4), (69, 74, 6, 4, 5), (70, 91, 5, 3, 1), (150, 129, 5, 8, 1), (112, 148, 5, 6, 2)])
    # old iron: rust running down from the seams, a few long scratches
    for q in ([(33, 99), (37, 100), (37, 103), (35, 107), (34, 103)], [(51, 97), (55, 96), (54, 99), (53, 103)], [(43, 126), (47, 127), (46, 129), (44, 128)], [(58, 155), (63, 156), (62, 158), (59, 157)], [(47, 142), (50, 143), (49, 149), (48, 146)]):
        m = poly(q) & f.a; f.put(m, R['rust'][0]); f.put(m & ~shift(m, 1, 0), R['rust'][1])
    f.put(line([(59, 98), (66, 102)]), R['steel'][1]); f.put(line([(59, 99), (65, 102)]), R['steel'][5])
    f.put(line([(35, 86), (39, 82)]), R['steel'][1])
    return f

def horn(f, pts, w, ring):
    """a bull's horn out of an iron socket: ring = the two ends of the band round its root"""
    m = tube(pts, w); f.part(m, 'bone', [.36, .62, .88], soft=1)
    p = np.array(pts[-1]); d = np.hypot(X - p[0], Y - p[1]); f.put(m & (d < 9), R['bone'][0]); f.put(m & (d < 5), R['lea'][1])
    if ring: f.part(tube(ring, [2.5, 2.5], False), 'steel', ST, soft=.6, cast=None, rim=5)

def helm(f):
    s = R['steel']; k = .84; dy = 12.3
    horn(f, [(84, 75), (93, 75), (102, 71), (105, 58.4)], [4.4, 4.4, 3.5, .8], None)
    move(12, dy, k); y0 = 82 * k + dy; xr = 80 * k + 12
    dome = poly([(61, 80), (61, 73), (65, 68), (73, 65.5), (81, 67), (86, 72), (88, 80), (88, 88), (81, 96), (77, 96), (62, 90)], True)
    f.part(dome, 'steel', [.16, .36, .58, .80], soft=1.8, cast=(1, 3))
    f.put(dome & (X > xr) & (Y > y0), s[1])                                                   # the far cheek turns from the sun
    for q, c in ((0, 5), (1.2, 4), (2.4, 1)): f.put(line([(74 + q, 64), (78 + q, 73), (80 + q, 82)], True) & dome, s[c])   # the comb
    br = poly([(60, 76), (80, 80.5), (91, 76), (91, 81), (80, 86), (60, 81.5)]); f.part(br, 'steel', ST, t=np.where(X < xr, .70, .50), rim=5, cast=None)
    f.rivets([(65, 79.5), (72, 81), (86, 80.5)])
    move(); g = {str(n): c for n, c in enumerate(s)}; g.update(K=INK, O=R['eye'][1], E=R['eye'][0], q=R['rust'][1], r=R['rust'][0])
    f.grid(64, 81, [
        "KKK..................KKK",
        "KKKKKKK............KKKKK",
        "KqOEEEOOKKKKK..KKKOEEOqK",
        "K4KKqOOEEEEOKKKKOEEOKK1K",
        "K5444KKKKKOOqKKrOOKK221K",
        "K444443333KKKK5KKK22221K",
        "K34444333333335122222211",
        "K333KKKKKKKK335112KKKK1K",
        "K2333444444K225112111K0K",
        "K2222KKKKKKK225111KKK00K",
        ".K222233333K22511111100K",
        "..KK11111111115111000KK.",
        "....KKKKKKKKKKKKKKKKK..."], g)
    f.part(tube([(87.5, 72), (88.5, 79)], [1.9, 1.9], False), 'steel', ST, soft=.6, cast=None, rim=5)
    horn(f, [(59, 77), (50, 77), (41, 71), (39, 58)], [5.4, 5.4, 4.4, .8], [(61.5, 71.5), (61, 82.5)])

# ================================================================ the last stage: iron gone, the man under it
def strap(f, a, b, w=1.8):
    m = tube([a, b], [w, w], False); f.part(m, 'lea', [.45, .7, .95], soft=.6, lo=1, cast=(0, 1)); return m

def bare():
    f = Fig(); skirt(f, 1)
    leg(f, (81, 117), (87, 136), (87, 152), 103, .86, 1)              # one leg still wears its iron
    leg(f, (55, 117), (52, 136), (50, 152), 67, .92, 0, True)
    front_cloth(f)
    move(0, -5)
    co = poly([(50, 86), (90, 86), (94, 97), (92, 110), (87, 119), (69, 122), (51, 119), (46, 108), (46, 95)], True)
    for a in (44, 52, 86):                                            # its hem, cut into flaps over the hips
        fl = poly([(a, 116), (a + 8, 116), (a + 8.5, 129), (a + 4, 131.5), (a - .5, 129)]); f.part(fl, 'lea', [.18, .44, .78], bev=3, soft=.8); f.rivets([(a + 4, 127)], hi=4)
    f.part(co, 'lea', [.14, .40, .74], soft=2.2, cast=(0, 3))                     # the padded coat, quilted down
    for q in ([(55, 90), (53, 104), (55, 119)], [(62, 92), (60, 106), (62, 121)], [(70, 92), (68, 104), (72, 121)]):
        f.put(line(q, True) & co, R['lea'][0]); f.put(line([(x + 1, y) for x, y in q], True) & co, R['lea'][3])
    ch = poly([(74, 90), (92, 90), (91, 102), (87, 113), (81, 114), (77, 104)]); f.part(ch, 'skin', [.14, .34, .60, .85], bev=6, soft=1.6)   # torn open on the chest
    f.put(line([(77, 104), (82, 105), (84, 99)], True) & ch, R['skin'][0]); f.put(line([(85, 105), (89, 105), (91, 102)], True) & ch, R['skin'][0])
    for q in ((75, 96), (77, 101), (79, 106)): f.put(line([q, (q[0] + 3, q[1] - 1)]), R['bone'][1])          # the lacing left across the tear
    bl = poly([(46, 116), (69, 120), (91, 116), (91, 121), (69, 125.5), (46, 121)]); f.part(bl, 'lea', LE, bev=3, soft=.8)
    f.rivets([(50, 119), (57, 120), (64, 121), (84, 121), (88, 119)], hi=4)
    f.part(ell(75, 122, 6, 5.5), 'steel', ST, soft=.9, rim=5); f.part(ell(75, 122, 2.2, 2.0), 'rust', [.4, .7], soft=.7, cast=None)
    f.part(tube([(96, 95), (113, 108)], [8.5, 6.5], False), 'skin', [.34, .60, .86], soft=1.2)
    f.part(tube([(114, 107), (114, 113), (111, 121)], [6.0, 6.6, 4.6]), 'skin', SK, soft=1.1)
    f.part(ell(95, 93, 9.5, 9), 'skin', [.30, .55, .82], soft=1.3)
    strap(f, (89, 88), (100, 101)); f.rivets([(95, 95)])
    move(); axe(f); fist(f, -19.5, True); move(0, -1)
    f.part(tube([(49, 98), (67, 114)], [9.5, 7.5], False), 'skin', [.10, .30, .56, .84], soft=1.3, cast=(1, 3))
    f.part(tube([(68, 114), (78, 113), (98, 112)], [7, 7.6, 4.8]), 'skin', SK, soft=1.2, cast=(1, 3))
    wr = tube([(86, 113), (94, 112.4)], [6.8, 6.0], False); f.part(wr, 'lea', LE, bev=4, soft=.8); f.put(line([(90, 104), (91, 121)]) & wr, R['lea'][0]); f.rivets([(88, 111), (93, 111)])
    move(); fist(f, -34.5, True); move(0, -2)
    f.part(tube([(58, 89), (47, 97)], [7.5, 11], False), 'skin', [.10, .30, .58, .84], soft=1.6)
    f.put(line([(50, 107), (56, 104), (58, 97)], True), R['skin'][0])
    # the band the shoulder plates were buckled to, its end torn loose; pale marks where the rivets sat
    ba = tube([(58, 86), (50, 89), (44, 96), (42, 107)], [2.1, 2.1, 2.1, 2.1]); f.part(ba, 'lea', [.40, .62, .86], soft=.6, lo=1, cast=(1, 1))
    f.part(poly([(45, 90), (50, 87.5), (52, 92), (47, 94.5)]), 'steel', ST, bev=2, soft=.6, rim=5, cast=None); f.put(line([(48, 91), (49, 91)]), R['lea'][0])
    f.part(tube([(42, 107), (40, 113), (42, 119)], [1.9, 1.6, 1.4]), 'lea', LE, soft=.6, lo=1)
    for x, y in ((40, 92), (54, 97), (50, 103)): f.put(line([(x, y), (x + 1, y)]), R['bone'][1])
    f.put(line([(74, 109), (80, 115)]), R['skin'][0]); f.put(line([(75, 109), (81, 115)]), R['bone'][1])
    f.part(poly([(54, 88), (62, 82), (86, 82), (93, 89), (86, 94), (76, 96), (62, 95)], True), 'skin', [.06, .26, .56, .84], soft=1.4, cast=(0, 1))
    move(0, 1); head(f); move()
    tarnish(f, [(90, 148, 6, 6, 1), (94, 156, 8, 3, 2), (150, 129, 5, 8, 1), (112, 148, 5, 6, 2)])
    return f

def head(f):
    k = R['skin']; leg_ = dict(K=INK, a=k[0], b=k[1], c=k[2], d=k[3], e=k[4], W=R['bone'][3], w=R['bone'][2], T=R['bone'][1], E=R['eye'][0], O=R['eye'][1], R=R['red'][0], r=R['red'][1])
    f.part(poly([(84, 76), (95, 70), (94, 77), (86, 83)]), 'skin', SK, soft=.8)
    sk = poly([(63, 77), (64, 71), (69, 67.5), (75, 66.5), (81, 68), (85, 72), (86, 78), (86, 86), (82, 91), (75, 92), (67, 90), (63, 84)], True)
    f.part(sk, 'skin', SK, soft=1.8, cast=(1, 3))
    er = poly([(66, 77), (59, 74), (48, 70), (52, 75), (51, 77), (55, 79), (59, 83), (66, 85)]); f.part(er, 'skin', SK, soft=.8, cast=None)
    f.put(poly([(64, 79), (56, 76), (60, 80), (64, 82)]), k[0])
    f.grid(66, 71, [
        "...dee......dd........",
        "..cdddddc.ccdddcc.....",
        "..ccddddccccdddbb.....",
        "..KKKcccccKcccKKKK....",
        "..aaKKKKcbacKKKKaa....",
        "..baaEEOKbccKEEOab....",
        "..cbbaaabcdcbaaabb....",
        "..dccbbbcddddbbbcc....",
        "..dWcccbdeedcbbcWb....",
        "..cWwKacccccaKcwWb....",
        "..KWwKKaKaaKaKKwWK....",
        "..KWwWKWWKWWKWKwWK....",
        "..KRwWKWWKWWKWKwRK....",
        "..bKRKRRKRRKRRKRKb....",
        "..bKWWKWWKWWKWWKKb....",
        "..cbKKKKKKKKKKKKbb....",
        "..dccdddddddcccbbb....",
        "...ccccdddccbbbb......"], leg_)
    # the scar down through his near brow, and the band the helm wore into his scalp
    for a, b in ([(70, 67), (71, 71)], [(71, 72), (71, 73)], [(72, 78), (73, 80)]): f.put(line([a, b]) & sk, R['bone'][1]); f.put(line([(a[0] + 1, a[1]), (b[0] + 1, b[1])]) & sk, k[1])

if __name__ == '__main__':
    here = Path(__file__).parent
    full().image().save(here / 'a-full.png'); bare().image().save(here / 'a-bare.png')
