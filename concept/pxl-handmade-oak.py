#!/usr/bin/env python3
"""An oak drawn wholly in code (a test against a PixelLab picture used as a reference only).

Nothing here reads the reference: only its look and its colours (the two ramps below, typed in) were
taken from it. Everything is shapes, noise and small leaf stamps from a fixed seed, on hard tones.
  python3 concept/pxl-handmade-oak.py [out.png]
"""
import math, os, random, sys
import numpy as np
from PIL import Image

W = H = 128
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "art/maps/greenwood/round1/handmade/oak.png")

LEAF = ["#061208", "#0d2f19", "#113a1c", "#1c4a24", "#2c622c", "#3e772f", "#51893a", "#64983d", "#7cab47", "#90b953", "#a3c667"]
BARK = ["#0c0706", "#1f110f", "#2f1c1b", "#40281f", "#543426", "#6b4731", "#87603f", "#a27a52"]
rgb = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
NL = len(LEAF)
PAL = np.array([rgb(c) for c in LEAF + BARK], np.uint8)

img = np.full((H, W), -1, int)      # palette index a pixel; -1 = nothing there
rnd = random.Random(7)
Y, X = np.mgrid[0:H, 0:W].astype(float)


def h2(x, y, s):
    n = (np.asarray(x).astype(np.int64) * 374761393 + np.asarray(y).astype(np.int64) * 668265263 + s * 982451653) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65535.0


def noise(x, y, s):
    xi, yi = np.floor(x), np.floor(y)
    fx, fy = x - xi, y - yi
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a = h2(xi, yi, s) * (1 - fx) + h2(xi + 1, yi, s) * fx
    b = h2(xi, yi + 1, s) * (1 - fx) + h2(xi + 1, yi + 1, s) * fx
    return a * (1 - fy) + b * fy


def spline(pts, n=14):
    P = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = (np.array(p, float) for p in P[i - 1:i + 3])
        for k in range(n):
            t = k / n
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [np.array(P[-1], float)])


def limb(pts, seed, dark=0, rough=1.0, kink=1.0):
    """A strand of wood: pts are (x, y, half width). Round, lit from the left, ridged along its grain."""
    C = spline(pts)
    n = np.arange(len(C)) / 9.0                      # crooked, as wood grows; the two ends stay put
    amp = np.minimum(1, np.minimum(np.arange(len(C)), np.arange(len(C))[::-1]) / 6) * 1.5 * kink
    C[:, 0] += (noise(n, n * 0, seed + 60) - .5) * 2 * amp; C[:, 1] += (noise(n, n * 0, seed + 61) - .5) * 2 * amp
    C[:, 2] *= 1 + (noise(n * 1.3, n * 0, seed + 62) - .5) * .12 * min(kink, 1)
    best = np.full((H, W), 1e9); U = np.zeros((H, W)); S = np.zeros((H, W)); R = np.ones((H, W)); NX = np.zeros((H, W)); NY = np.zeros((H, W))
    s0 = 0
    for a, b in zip(C[:-1], C[1:]):
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1e-6
        t = np.clip(((X - a[0]) * dx + (Y - a[1]) * dy) / (L * L), 0, 1)
        px, py = X - a[0] - t * dx, Y - a[1] - t * dy
        r = a[2] + (b[2] - a[2]) * t
        d = np.hypot(px, py)
        q = d / np.maximum(r, 0.3)
        m = q < best
        side = np.sign(px * -dy + py * dx)
        best[m] = q[m]; U[m] = (d * side)[m]; S[m] = (s0 + t * L)[m]; R[m] = r[m]
        NX[m] = (px / np.maximum(r, .3))[m]; NY[m] = (py / np.maximum(r, .3))[m]
        s0 += L
    inside = best <= 1
    v = 0.50 - 0.36 * NX - 0.20 * NY - 0.14 * best ** 3 - np.clip((X - 68) / 80, -.12, .25) * np.clip((R - 1.5) / 2, 0, 1)
    lane = U / 1.12 + 40 + (noise(S / 14, S * 0, seed + 5) - .5) * 2.6      # the bark's ridges, wavering along the grain
    li = np.floor(lane)
    g = 0.62 * h2(li, np.floor(S / 12 + h2(li, 0, seed + 8) * 3), seed) + 0.38 * noise(li, S / 5.5, seed + 9)
    big = np.clip((R - 1.3) / 1.6, 0, 1) * rough
    v = v + (g - 0.45) * 0.85 * big
    crease = (g < 0.27) & (R > 1.9)
    k = np.clip(np.floor(1.3 + v * 6.4), 1, 7).astype(int) - dark
    k = np.where(crease, np.minimum(k, 2) - (g < .2), k)
    k = np.clip(k, 1, 7)
    edge = inside & (best > 1 - 0.95 / np.maximum(R, 1)) & (NX + NY * 0.5 > 0.15)
    k = np.where(edge, 1, k)
    img[inside] = NL + k[inside]


STAMPS = [((0, 0), (1, 0), (1, -1)), ((0, 0), (1, -1), (2, -1)), ((0, 0), (1, 0), (2, -1)), ((0, 0), (0, 1), (1, 0)),
          ((0, 0), (1, 0)), ((0, 0), (1, 0), (0, 1), (-1, 1)), ((0, 0), (1, -1)), ((0, 0), (1, 0), (2, 0), (1, 1))]


def pad(cx, cy, rx, ry, seed, lit=0.0, top=10):
    """A leaf mass: a dome with a ragged hem, its lit top built of small leaf stamps."""
    th = np.arctan2((Y - cy) / ry, (X - cx) / rx)
    wob = 1 + 0.17 * (noise(np.cos(th) * 1.7 + 9, np.sin(th) * 1.7 + 9, seed) - .5) * 2 + 0.05 * (h2(np.floor((th + 4) * (rx + ry) / 5), 0, seed + 3) - .5) * 2
    ex, ey = (X - cx) / (rx * wob), (Y - cy) / (ry * wob)
    ey = np.where(ey > 0, ey * 1.06, ey)
    q = np.hypot(ex, ey)
    tooth = h2(np.floor((X + Y) / 2), np.floor((X - Y) / 2), seed + 6) - .5          # leaves sticking out of the hem
    q = q + tooth * np.where(ey > 0, 2.6, 1.7) / min(rx, ry) * 1.0
    m = q <= 1
    # the shade it throws on what stands behind it
    sh = np.zeros_like(m)
    for ox, oy in ((0, 1), (1, 1), (1, 2), (0, 2), (2, 2), (1, 0), (0, 3), (-1, 1)):
        sh |= np.roll(np.roll(m, oy, 0), ox, 1)
    behind = sh & ~m & (img >= 0) & (img < NL)
    img[behind] = np.maximum(1, np.minimum(img[behind] - 2, 4))
    wood = sh & ~m & (img >= NL)
    img[wood] = np.maximum(NL + 1, img[wood] - 1)
    rim = np.zeros_like(m)
    for ox, oy in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        rim |= np.roll(np.roll(m, oy, 0), ox, 1)
    rim &= ~m & (img >= 0)
    img[rim] = np.where(h2(X, Y, seed)[rim] < .55, 1, 2)
    z = np.sqrt(np.clip(1 - q * q, 0, 1))
    v = -0.42 * ex - 0.88 * ey + 0.34 * z + lit
    v = v + (noise(X / 4.5, Y / 3.2, seed + 1) - .5) * 0.42
    tone = lambda a: np.clip(np.floor(3.7 + a * 7.0), 1, top).astype(int)
    k = tone(v)
    img[m] = k[m]
    r = random.Random(seed)
    ys, xs = np.where(m)
    order = list(range(len(xs))); r.shuffle(order)
    for i in order[:int(len(xs) * 0.42)]:
        x, y = int(xs[i]), int(ys[i])
        base = k[y, x]
        d = r.choice((1, 1, -1, -1, 2, -2)) if base > 4 else r.choice((1, 0, -1, 1, 0))
        t = int(np.clip(base + d, 1, top))
        for ox, oy in r.choice(STAMPS):
            a, b = x + ox, y + oy
            if 0 <= a < W and 0 <= b < H and m[b, a] and abs(k[b, a] - base) <= 1:
                img[b, a] = t


def back(cx, cy, rx, ry, seed):
    """The dark inside of the crown."""
    q = np.hypot((X - cx) / rx, (Y - cy) / ry) + (noise(X / 5, Y / 5, seed) - .5) * .5 + (h2(np.floor(X / 2), np.floor(Y / 2), seed + 4) - .5) * .16
    m = q <= 1
    k = np.where(noise(X / 3.4, Y / 2.4, seed + 1) > .62, 2, 1)
    k = np.where(noise(X / 2.6, Y / 1.9, seed + 2) > .83, 3, k)
    img[m] = k[m]


# ---- the crown's inside ----
for a in ((42, 45, 26, 16, 1), (84, 44, 27, 17, 2), (64, 30, 28, 16, 3), (28, 58, 12, 8, 4), (102, 57, 13, 8, 5), (66, 53, 10, 8, 6)):
    back(*a)
pad(44, 38, 9, 7, 91, -.40, 6); pad(89, 35, 10, 7, 92, -.42, 6); pad(63, 50, 9, 6, 93, -.5, 5); pad(97, 52, 11, 7, 94, -.42, 5)
pad(29, 57, 9, 6, 95, -.45, 5)

# ---- boughs, far to near; each strand runs down into the trunk and out as a root ----
limb([(33, 33, .9), (39, 39, 1.3), (45, 47, 2)], 11, 1)
limb([(45, 31, .8), (45, 39, 1.2), (47, 47, 1.6)], 10, 0)
limb([(57, 26, .9), (59, 34, 1.4), (58, 44, 2), (57, 56, 3), (60, 72, 3.6)], 12, 1)
limb([(66, 27, .8), (63, 33, 1.1), (60, 38, 1.4)], 13, 0)
limb([(97, 40, .9), (89, 45, 1.5), (83, 51, 2.1), (75, 60, 3), (69, 72, 3.6)], 14, 0)
limb([(84, 33, .8), (85, 40, 1.2), (84, 49, 1.6)], 18, 1)
limb([(111, 67, .8), (103, 70, 1.2), (96, 67, 1.6), (91, 69, 1.9)], 15)
limb([(15, 63, .8), (26, 67, 1.3), (35, 69, 2)], 16, 1)
limb([(35, 55, .8), (37, 62, 1.1), (41, 69, 1.7)], 17, 1)
# roots that pass behind
limb([(70, 93, 3.6), (77, 101, 2.8), (85, 106, 2), (93, 107, 1.5), (99, 111, 1), (105, 111, .5)], 21, 1, 1, 1.1)
limb([(57, 95, 3.6), (50, 99, 2.2), (44, 101, 1.5), (39, 101, 1.1), (34, 104, .5)], 22, 1, 1, 1.5)
limb([(62, 100, 3), (64, 109, 2), (63, 114, 1.2), (65, 118, .5)], 29, 1, 1, 1.4)
# the trunk's own strands
limb([(100, 56, 1), (96, 61, 1.6), (91, 69, 2.4), (82, 74, 3.1), (75, 84, 3.4), (73, 98, 3.4), (78, 107, 2.2), (84, 112, 1.6), (90, 115, 1.1), (94, 120, .5)], 23)
limb([(25, 60, 1), (33, 65, 2), (43, 71, 2.9), (52, 78, 3.6), (56, 89, 3.7), (52, 101, 3.3), (44, 107, 2.3), (36, 109, 1.7), (29, 114, 1.2), (24, 115, .5)], 24)
limb([(101, 37, .9), (94, 42, 1.3), (87, 47, 1.9), (80, 54, 2.8), (74, 63, 3.8), (69, 74, 4), (69, 90, 3.8), (70, 102, 3.2), (73, 110, 2.1), (72, 116, 1.4), (75, 122, .5)], 25)
limb([(97, 51, .8), (89, 56, 1.4), (82, 58, 1.8), (76, 63, 2.2)], 33)
limb([(74, 47, 1.2), (74, 53, 1.6), (72, 61, 2)], 30, 1)
limb([(47, 47, 2.2), (51, 57, 3.3), (57, 67, 3.8), (61, 77, 3.8), (60, 90, 3.6), (59, 102, 3.4), (57, 110, 2.4), (57, 116, 1.6), (51, 119, 1.3), (45, 124, .5)], 26)
limb([(61, 45, 1), (60, 53, 1.6), (59, 63, 2.3)], 31, 1)
limb([(66, 72, 2), (65, 84, 2.8), (65, 97, 2.8), (66, 107, 2)], 32)
limb([(48, 105, 1.8), (44, 111, 1.1), (41, 116, .4)], 27)
limb([(74, 111, 1.4), (79, 115, 1), (83, 121, .4)], 28, 1)

# ---- the leaf masses, back to front ----
for p in ((67, 15, 20, 12, 31, .02), (93, 24, 16, 11, 32, -.1), (35, 20, 17, 11, 33, .0), (107, 39, 13, 9, 34, -.02),
          (18, 41, 14.5, 9.5, 35, 0), (113, 55, 11.5, 9.5, 36, -.16), (13, 55, 10.5, 8, 37, -.1), (76, 26, 13, 8, 38, .08),
          (105, 71, 14, 9, 41, .0), (22, 71, 14, 8.5, 42, .0), (32, 53, 10, 6.5, 43, .05), (97, 54, 9, 6.5, 44, .02),
          (46, 48, 13, 8.5, 45, .06), (72, 41, 13.5, 9.5, 46, .08)):
    pad(*p)

# ---- the one-pixel line, tinted by what it goes round, and loose pixels swept off ----
solid = img >= 0
nb = sum(np.roll(np.roll(solid, oy, 0), ox, 1).astype(int) for ox in (-1, 0, 1) for oy in (-1, 0, 1)) - solid
img[solid & (nb <= 2) & (img < NL)] = -1
solid = img >= 0
for y in range(1, H - 1):
    for x in range(1, W - 1):
        if solid[y, x]:
            continue
        n = [img[y + b, x + a] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if solid[y + b, x + a]]
        if n:
            # broken where the light falls: a darker leaf there, not the black line
            lit = max(n) < NL and max(n) > 5 and h2(x, y, 77) < .4
            img[y, x] = NL if max(n) >= NL else 3 if lit else 0 if h2(x // 2, y // 2, 78) < .6 else 1

out = np.zeros((H, W, 4), np.uint8)
on = img >= 0
out[on, :3] = PAL[img[on]]; out[on, 3] = 255
os.makedirs(os.path.dirname(OUT), exist_ok=True)
Image.fromarray(out).save(OUT)
