#!/usr/bin/env python3
"""Crisp a clip FRAME BY FRAME without touching its motion: the silhouette (alpha) stays exactly as it is, only the inside shading changes.
Each pixel goes to one of a few hard tones of its material (RAMP), after its local contrast is raised so soft shading breaks into clean
clusters; specks join their neighbours; and every patch keeps the tone it had a frame earlier unless it really changed (the patch is found in
the frame before by matching), so nothing shimmers. The loop runs round twice so its last frame meets its first.
  crisp-frames.py <in folder> <out folder> [once]     (once: a blow, not a loop)"""
import colorsys, glob, os, sys
import numpy as np
from PIL import Image
hx = lambda s: [tuple(int(t[i:i + 2], 16) for i in (0, 2, 4)) for t in s.split()]
lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
RAMP = {"brown": hx("231e2a 3f2b2b 5c3d31 7e543e a2704f c4906a e4b78c"), "steel": hx("26242e 6b6a71 838288 b8b6ba f6f5f5"), "blue": hx("55667f 7f9cbd"),
        "red": hx("5a1c1e 9c3122 cb4a27"), "bone": hx("a5866d dcc0a4 fbf2e4")}
SHARP, HOLD = .55, 11      # how much local contrast is added; how far past a tone's border a pixel may drift before it changes tone
NAMES = list(RAMP); LUM = [np.array([lum(c) for c in RAMP[n]]) for n in NAMES]
def mat(c):
    h, s, v = colorsys.rgb_to_hsv(*[x / 255 for x in c]); h *= 360; l = lum(c)
    if l < 52: return "red" if s > .55 and (h < 12 or h > 340) else "brown"
    if 190 < h < 240 and s > .19: return "blue"
    if s < .13 or (s < .2 and 60 < h < 345): return "steel" if l < 236 or s < .04 else "bone"
    if (h < 14 or h > 350) and s > .6: return "red"
    if l > 158 and s < .4 and h > 20: return "bone" if s < .31 else "brown"
    return "brown"
def shift(a, dy, dx, fill=0):
    o = np.full_like(a, fill); H, W = a.shape[:2]
    o[max(0, dy):H + min(0, dy), max(0, dx):W + min(0, dx)] = a[max(0, -dy):H + min(0, -dy), max(0, -dx):W + min(0, -dx)]; return o
def box(a, r):
    o = np.zeros_like(a)
    for i in range(-r, r + 1):
        for j in range(-r, r + 1): o += shift(a, i, j)
    return o
def flow(A, B, R=6):   # for every pixel of B: where its 5x5 patch was in A, and how well it matches
    best = np.full(B.shape[:2], 1e9); at = np.zeros(B.shape[:2] + (2,), int)
    for dy, dx in sorted(((i, j) for i in range(-R, R + 1) for j in range(-R, R + 1)), key=lambda k: k[0] ** 2 + k[1] ** 2):
        d = box(np.minimum(np.abs(shift(A, dy, dx) - B).sum(2), 200.), 2) / 25 + .15 * (abs(dy) + abs(dx)); m = d < best - .01
        best[m] = d[m]; at[m] = (dy, dx)
    return best, at
def prep(im):
    a = np.array(im.convert("RGBA")).astype(float); on = a[:, :, 3] >= 128; rgb = a[:, :, :3]; Lm = rgb @ np.array([.3, .59, .11])
    M = np.full(on.shape, -1)
    for y, x in zip(*np.where(on)): M[y, x] = NAMES.index(mat(rgb[y, x]))
    S = Lm.copy()
    for k in range(len(NAMES)):   # local contrast inside one material
        m = (M == k) & on & (Lm > 58); w = m.astype(float); mean = box(Lm * w, 2) / np.maximum(1, box(w, 2)); S[m] = (Lm + np.clip(SHARP * (Lm - mean), -12, 16))[m]
    n = np.stack([shift(on, i, j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))]); edge = on & ~n.all(0)
    w = on.astype(float); peak = on & ~edge & (Lm >= box(Lm * w, 1) / np.maximum(1, box(w, 1))); S[peak] = np.maximum(S, Lm + 7)[peak]   # a thin part keeps its lit middle
    S[edge & (Lm < 84) & (M == 0)] = 0                                       # the outline: always the darkest tone
    return dict(im=im, on=on, M=M, S=S, F=np.dstack([rgb, on * 160.]))
def tones(f, prev=None, fl=None):
    T = np.full(f["on"].shape, -1); S = f["S"]; H, W = S.shape
    for y, x in zip(*np.where(f["on"])):
        k = f["M"][y, x]; d = np.abs(LUM[k] - S[y, x]); t = int(d.argmin())
        if prev is not None and fl[0][y, x] < 60:
            dy, dx = fl[1][y, x]; q = (y - dy, x - dx)
            if 0 <= q[0] < H and 0 <= q[1] < W and prev[q] // 10 == k and prev[q] >= 0:
                p = prev[q] % 10
                if d[p] - d[t] < HOLD: t = p
        T[y, x] = k * 10 + t
    n8 = [(i, j) for i in (-1, 0, 1) for j in (-1, 0, 1) if i or j]
    for _ in range(2):   # specks: a pixel with no like neighbour joins the commonest of its own material
        O = T.copy()
        for y, x in zip(*np.where(f["on"])):
            near = [O[y + i, x + j] for i, j in n8 if 0 <= y + i < H and 0 <= x + j < W]
            if near.count(O[y, x]) >= 1: continue
            own = [t for t in near if t >= 0 and t // 10 == O[y, x] // 10] or [t for t in near if t >= 0]
            if own: T[y, x] = max(set(own), key=lambda t: (own.count(t), -abs(t - O[y, x])))
    return T
def paint(f, T):
    a = np.array(f["im"].convert("RGBA"))
    for y, x in zip(*np.where(f["on"])): a[y, x, :3] = RAMP[NAMES[T[y, x] // 10]][T[y, x] % 10]
    return Image.fromarray(a)
if __name__ == "__main__":
    src, out = sys.argv[1:3]; loop = "once" not in sys.argv; ps = sorted(glob.glob(src + "/frame_*.png")); fs = [prep(Image.open(p)) for p in ps]; n = len(fs)
    fl = [flow(fs[i - 1]["F"], fs[i]["F"]) if i or loop else None for i in range(n)]
    T = [None] * n
    for r in range(3 if loop else 1):
        for i in range(n): T[i] = tones(fs[i], T[i - 1] if (i or loop) and T[i - 1] is not None else None, fl[i])
    os.makedirs(out, exist_ok=True); ch = tot = 0
    for i, p in enumerate(ps):
        o = paint(fs[i], T[i]); assert (np.array(o)[:, :, 3] == np.array(fs[i]["im"].convert("RGBA"))[:, :, 3]).all(); o.save(out + "/" + os.path.basename(p))
        if fl[i] is not None:
            for y, x in zip(*np.where(fs[i]["on"] & (fl[i][0] < 40))):
                q = (y - fl[i][1][y, x][0], x - fl[i][1][y, x][1])
                if 0 <= q[0] < T[0].shape[0] and 0 <= q[1] < T[0].shape[1]: tot += 1; ch += T[i - 1][q] != T[i][y, x]
    print(out, "silhouettes identical; tone changed on", round(100 * ch / max(1, tot)), "% of matched pixels a frame")
