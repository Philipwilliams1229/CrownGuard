import numpy as np, sys
from kit import *
SQ = 0.30; W, H, OX, OY = 132, 204, 66, 184
DECK = -89; FEET = -86
def art(): return Art(W, H, OX, OY)

def lip(A, cx, R): u = np.clip((A.X - cx) / R, -1, 1); return np.sqrt(1 - u * u) * R * SQ

# ---- pieces ---------------------------------------------------------------------------------
def crown(back, front, R=30, sR=22, n=11, ph=0.25, mh=7, wall=7, band=9, seed=5, under=True):
    """the open crown the mage stands in: the far wall and floor go to `back`, the near wall to `front`"""
    A = back; u = np.clip((A.X) / R, -0.999, 0.999); w = np.sqrt(1 - u * u); L = w * R * SQ; ins = np.abs(A.X) <= R
    ang = np.arcsin(u)
    on = lambda a: np.mod(a * n / (2 * np.pi) + ph, 1) < 0.56
    # the far wall, its inside face turned to us
    far = np.pi - ang; top = DECK - L - wall
    body = ins & (A.Y >= top) & (A.Y <= DECK - L + 3)
    mer = ins & (np.abs(u) < 0.90) & on(far) & (A.Y >= top - mh) & (A.Y < top + 1)
    t, _ = masonry(A, 0, R, -SQ, 5, 8, seed, DECK); t = t * 0.72 + 0.02
    cap = grow(mer) & ~mer & ins & (A.Y < top) & (np.roll(mer, -1, 0))
    A.part(body | mer, t, 'stone')
    capm = mer & (A.Y < top - mh + 2.2); A.part(capm, 0.62 - 0.28 * u, 'trim', line=False)
    low = body & ~on(far) & (A.Y < top + 1.6); A.part(low, 0.52 - 0.25 * u, 'trim', line=False)
    # the floor: flagstones in rings round a gilt inlay, shaded by the west wall
    m = A.ell(0, DECK, R - 1.5, (R - 1.5) * SQ); rr = np.hypot(A.X, (A.Y - DECK) / SQ); a = np.arctan2((A.Y - DECK) / SQ, A.X)
    jt = (np.abs(np.mod(rr, 8) - 4) < 0.9) | (np.mod(a * 10 / np.pi + np.floor(rr / 8) * 0.5, 1) < 0.07)
    f = 0.52 + A.noise(4, 1.6, 31) * 0.22 + 0.10 * (A.X / R) - 0.22 * np.clip((rr - R * 0.72) / 8, 0, 1)
    A.part(m, np.where(jt, f - 0.2, f), 'stone', line=False)
    g = m & (np.abs(rr - 17) < 1.7); A.part(g, 0.50 - 0.2 * u + A.noise(3, 2, 8) * 0.3, 'gold', line=False)
    # the near wall, outside face: merlons, wall, a gilt band, a bold lip
    B = front; u2 = u; base = DECK + L
    top = base - wall; bot = base + band
    face = ins & (B.Y >= top) & (B.Y <= bot); mer = ins & on(ang) & (B.Y >= top - mh) & (B.Y < top + 1)
    t, _ = masonry(B, 0, R, SQ, 5.3, 9, seed + 2, DECK - wall + 1)
    edge = np.mod(ang * n / (2 * np.pi) + ph, 1)                     # each merlon's own lit west cheek
    t = t + np.where(mer & (edge < 0.10), 0.12, 0) - np.where(mer & (edge > 0.47), 0.10, 0)
    B.part(face | mer, t, 'stone')
    ct = mer & (B.Y < top - mh + 3); B.part(ct, 0.80 - 0.34 * u + B.noise(3, 2, 17) * 0.2, 'trim', line=False)
    ln = mer & (B.Y >= top - mh + 3) & (B.Y < top - mh + 4); B.part(ln, 0.30 - 0.1 * u, 'stone', line=False, clean=False)
    ct = face & ~on(ang) & (B.Y < top + 2.2); B.part(ct, 0.72 - 0.34 * u, 'trim', line=False)
    gm = ins & (B.Y >= bot - 4.6) & (B.Y <= bot - 1.4)
    B.part(gm, 0.62 - 0.42 * u - 0.1 * (B.Y - bot + 3) + B.noise(4, 2, 21) * 0.30 + 0.25 * np.exp(-((u + 0.5) / 0.14) ** 2), 'gold', line=False)
    B.part(ins & (B.Y > bot - 1.4) & (B.Y <= bot), 0.18, 'gold', line=False)
    B.part(ins & (B.Y >= bot - 5.6) & (B.Y < bot - 4.6), 0.10, 'stone', line=False)
    return bot

def corbels(A, R, r, top, n=7, col='trim', h=12):
    """brackets under the walk, each its own chunk with a lit cheek and black between"""
    u = np.clip(A.X / (r + 1), -1, 1); L = np.sqrt(1 - u * u) * R * SQ
    dark = (np.abs(A.X) <= r + 5) & (A.Y > DECK + L * 0.9) & (A.Y <= top + np.sqrt(1 - u * u) * r * SQ + 5)
    A.part(dark, 0.4, 'dark', line=False)
    order = sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2))
    for i in order:
        a = (i - (n - 1) / 2) / ((n - 1) / 2) * 1.32; s, c = np.sin(a), np.cos(a); w = 1.0 + 1.9 * c
        x0, y0 = s * (R - 2), top + c * R * SQ - 2; x1, y1 = s * (r + 0.5), top + c * r * SQ + h - 1
        m = A.poly([(x0 - w, y0 - 3), (x0 + w + 0.6, y0 - 3), (x0 + w + 0.6, y0 + h * 0.36), (x1 + w * 0.8, y1), (x1 - w * 0.8, y1), (x0 - w, y0 + h * 0.36)])
        t = 0.60 - 0.34 * s - 0.20 * (A.X - (x0 + x1) / 2) / (w + 1) - 0.42 * (A.Y - y0) / h + A.noise(2.5, 2.5, 60 + i) * 0.25
        A.part(m, t, col)

def shaft(A, rf, top, bot, seed=3, course=7.5, stone_w=12):
    r = rf(A.Y); u = np.clip(A.X / r, -1, 1); L = np.sqrt(1 - u * u) * r * SQ
    m = (np.abs(A.X) <= r) & (A.Y >= top) & (A.Y <= bot + L)
    t, u = masonry(A, 0, r, SQ, course, stone_w, seed); t = t * 1.10 - 0.02
    A.part(m, t, 'stone'); return m, u

def foot(A, r, y, h=8, seed=9, n=9):
    """the footing: big field boulders set round the base, each modelled as a lump"""
    for i in sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2)):
        a = (i - (n - 1) / 2) / ((n - 1) / 2) * 1.45; s, c = np.sin(a), np.cos(a); k = rnd(i, 2, seed)
        x, yy = s * r, y + c * r * SQ - h * 0.45 + k * 1.2; w = 1.6 + 4.0 * c + 1.0 * (k - 0.5); hh = h * (0.40 + 0.22 * k)
        q = ((np.abs(A.X - x) / w) ** 2.6 + (np.abs(A.Y - yy) / hh) ** 2.6)
        t = 0.60 - 0.26 * s - 0.24 * (A.X - x) / w - 0.32 * (A.Y - yy) / hh + A.noise(2.6, 2.0, seed + i) * 0.28
        A.part(q <= 1, t, 'stone')

def door(A, x, sill, w=8, h=23, ramp='oak'):
    """oversized, as PixelLab draws them: pale arch stones, planks, straps, a ring, two steps"""
    y0 = sill - h + w; arch = lambda k: (A.rect(x - w - k, y0, x + w + k, sill)) | (A.ell(x, y0, w + k, w + k) & (A.Y <= y0))
    out = arch(4.6); inn = arch(0.4); a = np.arctan2(A.Y - y0, A.X - x); st = np.where(A.Y > y0, np.floor((A.Y - y0) / 5.2) + 20 * (A.X > x), np.floor((a + np.pi) / (np.pi / 7)))
    f = np.where(A.Y > y0, np.mod(A.Y - y0, 5.2) / 5.2, np.mod((a + np.pi) / (np.pi / 7), 1)); d = np.where(A.Y > y0, np.abs(A.X - x), np.hypot(A.X - x, A.Y - y0)) - w
    t = 0.66 - 0.012 * (A.X - x) * 1.6 + (rnd(st, 1, 4) - 0.5) * 0.18 - 0.05 * (d - 2) + np.where(d > 3.6, 0.10, 0) * (A.X < x + 3) - np.where((A.X < x) & (d < 1.4), 0.12, 0)
    A.part(out, np.where(f < 0.17, 0.12, t), 'trim')
    p = np.floor((A.X - x + w) / 4.1); fx = np.mod(A.X - x + w, 4.1); wood = 0.50 + (rnd(p, 5, 2) - 0.5) * 0.2 + np.where(fx < 1, -0.42, np.where(fx < 2, 0.16, 0)) + A.noise(1.5, 6, 41) * 0.34
    A.part(inn, wood - 0.24 * np.clip((y0 - A.Y) / w + 0.35, 0, 1), ramp)
    for yy in (y0 - 0.5, sill - 5):
        s = inn & (np.abs(A.Y - yy) <= 1.2); A.part(s, 0.55 - 0.04 * (A.X - x) - 0.25 * (A.Y - yy), 'iron', line=False); A.part(inn & (np.abs(A.Y - yy - 2) < 0.6), 0.05, ramp, line=False)
        A.dots([(x - w + 1, yy - 1), (x - 1, yy - 1), (x + w - 3, yy - 1)], RAMP['iron'][5])
    A.stamp([".kkk.", "kggGk", "kgkgk", "kgkok", "koook", ".kkk."], int(x) + 2, int(y0) + 2, {'k': (18, 10, 12), 'g': ('gold', 5), 'G': ('gold', 6), 'o': ('gold', 3)})
    for k, (ww, yy) in enumerate([(w + 2, sill + 1), (w + 5, sill + 4)]):
        m = A.rect(x - ww, yy, x + ww, yy + 2.4); A.part(m, np.where(A.Y < yy + 1, 0.93, 0.46) - 0.010 * (A.X - x) + A.noise(4, 9, 50 + k) * 0.2, 'trim')

def window(A, x, y, w=3, h=9, frame='trim', skew=0):
    """a lamplit arched window with a deep stone frame"""
    Y = A.Y - skew * (A.X - x); arch = lambda k: ((np.abs(A.X - x) <= w + k) & (Y >= y) & (Y <= y + h + k)) | ((((A.X - x) / (w + k)) ** 2 + ((Y - y) / (w + k)) ** 2 <= 1) & (Y <= y))
    A.part(arch(2.1), 0.72 - 0.045 * (A.X - x) - np.where(np.mod(Y - y, 4) < 1, 0.22, 0), frame)
    g = arch(-0.4); A.part(g, 0.78 - 0.05 * (Y - y - h * 0.55) * np.sign(Y - y - h * 0.55) * 1.4 - 0.06 * np.abs(A.X - x), 'glass')
    A.part(g & (np.abs(A.X - x) < 0.6), 0.1, 'glass', line=False); A.part(g & (np.abs(Y - y - h * 0.42) < 0.6), 0.1, 'glass', line=False)
    s = (np.abs(A.X - x) <= w + 3) & (np.abs(Y - y - h - 2.6) <= 1.1); A.part(s, 0.85 - 0.04 * (A.X - x) - 0.2 * (Y - y - h - 2.6), frame)

STAR = ["....#....", "....#....", "...o##...", "ooooo####", ".ooo###d.", "..oo##d..", "..oo##d..", ".oo...dd.", ".o.....d."]
def banner(A, x, y, w=7, h=30, cloth='cloth', star=True):
    """a hanging with a gilt border, folds, a swallow point, and the spire's star"""
    d = np.abs(A.X - x) / w; bot = y + h + 6 * (1 - d); m = (np.abs(A.X - x) <= w) & (A.Y >= y) & (A.Y <= bot)
    fold = 0.56 - 0.18 * (A.X - x) / w + 0.13 * np.sin((A.X - x) * 0.95 + 0.6 + (A.Y - y) * 0.05) - 0.10 * (A.Y - y) / h + A.noise(2.5, 6, 71) * 0.16
    A.part(m, fold, cloth)
    b = m & ~(shrink(shrink(m)))
    b = m & ((np.abs(A.X - x) > w - 1.6) | (A.Y > bot - 2.6)); A.part(b, 0.62 - 0.35 * (A.X - x) / w + A.noise(2, 4, 73) * 0.35, 'gold', line=False)
    i = m & ~b & ((np.abs(A.X - x) > w - 2.6) | (A.Y > bot - 3.7)); A.part(i, 0.05, cloth, line=False)
    rod = A.rect(x - w - 2, y - 2, x + w + 2, y); A.part(rod, 0.75 - 0.05 * (A.X - x) - 0.2 * (A.Y - y + 1), 'gold')
    if star:
        A.stamp(STAR, int(x) - 4, int(y) + 8, {'#': ('gold', 4), 'o': ('gold', 5), 'd': ('gold', 3)})
        A.dots([(x - 3, y + 21), (x + 3, y + 23), (x, y + 26)], RAMP['gold'][4])

def moss(A, wall, cx, cy, rx, ry, seed):
    d = ((A.X - cx) / rx) ** 2 + ((A.Y - cy) / ry) ** 2 + A.noise(3, 2.4, seed) * 1.5 + A.noise(1.5, 1.5, seed + 1) * 0.5
    m = wall & (d < 0.85); t = 0.52 - 0.02 * (A.Y - cy) + A.noise(2, 1.6, seed + 2) * 0.8
    sh = np.roll(m, 1, 0) & ~m & wall; A.shade(sh, 0.45)
    A.part(m, t, 'moss', line=False)

def crystal(A, x, y, h=11, w=3.6, claw=True):
    """a cut stone in a gilt claw: facets, a hot core"""
    if claw:
        m, s, _ = A.tube([(x, y + 9), (x, y + 2)], 1.4); A.part(m, 0.5 - 0.4 * np.sign(A.X - x), 'gold')
        m = A.poly([(x - 4.4, y - 2), (x - 2.6, y - 1), (x, y + 1), (x + 2.6, y - 1), (x + 4.4, y - 2), (x + 3, y + 3.4), (x - 3, y + 3.4)]); A.part(m, 0.62 - 0.1 * (A.X - x), 'gold')
    m = A.poly([(x, y - h - 0.6), (x + w + 0.4, y - h * 0.55), (x + w * 0.7, y + 0.6), (x - w * 0.7, y + 0.6), (x - w - 0.4, y - h * 0.55)])
    t = np.where(A.X < x - 1.0, 0.60, np.where(A.X > x + 1.0, 0.10, 0.36)) + np.where(A.Y < y - h * 0.55, 0.17, 0)
    A.part(m, t, 'gem', clean=False, ink=(34, 10, 62)); A.dots([(x - 1, y - h * 0.62), (x - 1, y - h * 0.62 + 1), (x - 2, y - h * 0.5)], RAMP['gem'][5])

def torch(A, x, y):
    m, s, _ = A.tube([(x + 1.4, y + 10), (x, y + 1)], [1.0, 1.7]); A.part(m, 0.45 + 0.3 * s, 'oak')
    A.part(A.rect(x - 2.6, y - 1, x + 2.6, y + 1.4), 0.6 - 0.1 * (A.X - x), 'iron')
def flame(A, x, y, ramp='glass', f=0):
    k = [0, 1, -1, 0.5][f % 4]
    A.part(A.poly([(x - 3, y), (x - 3.4, y - 4), (x - 1.5 + k, y - 7), (x + 0.6 + k * 1.6, y - 11.5), (x + 1.6, y - 7), (x + 3.4, y - 4.4), (x + 2.8, y)]), 0.26 + 0.09 * (y - A.Y < 5) , ramp, ink=RAMP[ramp][0])
    A.part(A.poly([(x - 1.8, y), (x - 2, y - 3), (x + k * 0.8, y - 7.5), (x + 2, y - 3), (x + 1.6, y)]), 0.66, ramp, line=False)
    A.part(A.ell(x, y - 1.8, 1.2, 2), 0.95, ramp, line=False)

def crescent(A, cx, cy, R, ramp='gold', tip=True):
    a = np.arctan2(A.Y - cy, A.X - cx); k = np.mod(a - 2.2, 2 * np.pi) / 3.2; w = 0.9 + 2.9 * np.sin(np.clip(k * 1.06, 0, 1) * np.pi) ** 0.7
    d = np.hypot(A.X - cx, A.Y - cy) - R; m = (k <= 1) & (np.abs(d) <= w)
    ny = -np.cos(a + 2.35); t = 0.50 + 0.26 * ny * np.sign(d) - 0.18 * d / w * np.sin(a) * -1 + A.noise(3, 3, 91) * 0.22 + 0.22 * np.exp(-((np.mod(a - 3.9 + np.pi, 2 * np.pi) - np.pi) / 0.22) ** 2)
    A.part(m, t, ramp)
    # notches engraved on it, like an instrument's marks
    nt = m & (np.abs(d) < 0) & (np.mod(a * 9, 2 * np.pi) < 0.9); A.part(nt, 0.12, ramp, line=False)

def tufts(A, r, y, seed=4):
    for i in range(15):
        a = -1.5 + i * 0.215; x, yy = np.sin(a) * (r + 1.5), y + np.cos(a) * r * SQ + 1.5; k = rnd(i, 1, seed)
        if k < 0.35 or abs(x) < 13: continue
        for j in range(3):
            h = 2 + int(3 * rnd(i, j + 4, seed)); xx = x + (j - 1) * 1.6
            A.dots([(xx + (j - 1) * 0.35 * q, yy - q) for q in range(h)], RAMP['moss'][1 + (j + i) % 3])

def slates(A, cx, top, bot, r0, r1, seed=2, power=1.0, row=4.6, ramp='slate', lean=0.0, wide=5.2):
    """a round slate roof, courses of scalloped slates each with a lit nose and a dark lap:
    from radius r0 at `top` to r1 at `bot` (r0 = 0: a cone). lean: how far the top leans east"""
    H_ = bot - top; v = np.clip((A.Y - top) / H_, 0, 1); rad = lambda v: r0 + (r1 - r0) * np.clip(v, 0, 1) ** power
    for _ in range(12):
        R = np.maximum(rad(v), 0.6); u = (A.X - cx - lean * (1 - v)) / R; w = np.sqrt(np.clip(1 - u * u, 0, 1)); v = 0.5 * v + 0.5 * (A.Y - top - (w * R - (0 if r0 < 1 else 0)) * SQ) / H_
    R = np.maximum(rad(v), 0.6); u = (A.X - cx - lean * (1 - v)) / R; w = np.sqrt(np.clip(1 - u * u, 0, 1))
    m = (np.abs(u) <= 1) & (v <= 1) & (v >= (-0.2 if r0 < 1 else 0)); th = np.arcsin(np.clip(u, -1, 1))
    q = v * H_ / row; rw = np.floor(q); n = np.maximum(5, np.round(2 * np.pi * rad((rw + 0.6) * row / H_) / wide)); c = th * n / (2 * np.pi) + 0.5 * np.mod(rw, 2) + 50
    ci = np.floor(c); f = c - ci; fy = q - rw; pw = 2 * np.pi * R / n                      # pw: one slate's width in pixels
    t = round_light(u) * 0.98 + (rnd(ci, rw, seed) - 0.5) * 0.16 + A.noise(3.2, 2.4, seed + 3) * 0.08
    t = t + np.where(fy > 0.60, 0.13, 0) + np.where((f * pw < 2) & (fy < 0.75), 0.05, 0)
    lap = (fy < 1.05 / row) | ((f * pw * np.maximum(w, 0.35) < 1.0) & (fy < 0.99)) | ((fy > 0.78) & ((f * pw < 1.8) | (f * pw > pw - 0.9)))
    t = np.where(lap, round_light(u) * 0.42 - 0.02, t)
    A.part(m, t, ramp); return m

def rose(A, x, y, r):
    """a round lamplit window: a stone ring, gilt bars set as a sunburst"""
    d = np.hypot(A.X - x, A.Y - y); a = np.arctan2(A.Y - y, A.X - x); k = np.mod(a * 12 / (2 * np.pi), 1)
    A.part(d <= r + 2.9, 0.60 - 0.040 * (A.X - x) - 0.040 * (A.Y - y) - np.where(k < 0.15, 0.3, 0), 'trim')
    g = d <= r; A.part(g, 0.95 - d / r * 0.55 + (rnd(np.floor(a * 8 / (2 * np.pi) + 8), np.floor(d / 3.4), 3) - 0.5) * 0.25, 'glass')
    b = g & ((np.mod(a * 8 / (2 * np.pi) + 0.5, 1) < 0.13 + 0.9 / (d + 1)) & (d > 2.6) | (np.abs(d - 3.0) < 0.75)); A.part(b, 0.08, 'glass', line=False, clean=False)

def shard(A, x, y, h=8, w=3):
    m = A.poly([(x, y - h), (x + w, y - 1), (x, y + h * 0.8), (x - w, y - 1)])
    A.part(m, np.where(A.X < x, np.where(A.Y < y - 1, 0.66, 0.40), np.where(A.Y < y - 1, 0.36, 0.08)), 'gem', clean=False, ink=(34, 10, 62)); A.dots([(x - 1, y - h * 0.4), (x - 1, y - h * 0.4 - 1)], (255, 255, 255))
def spark(A, x, y, col=(211, 163, 255)): A.dots([(x, y), (x + 1, y + 1)], col); A.dots([(x + 1, y), (x, y + 1)], (255, 255, 255))

def blossoms(A, pts):
    for x, y in pts: A.dots([(x, y), (x + 1, y), (x, y + 1)], RAMP['cloth'][5]); A.dots([(x, y)], RAMP['cloth'][6]); A.dots([(x + 1, y + 1)], RAMP['cloth'][3])

def pulse(f): return 0.40 + 0.18 * np.sin(f * np.pi / 4)
