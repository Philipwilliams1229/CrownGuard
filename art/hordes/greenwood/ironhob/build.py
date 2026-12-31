#!/usr/bin/env python3
# The Goblin King's clips from the PixelLab rolls (raw/<roll>/NN.png): one palette, PixelLab's swooshes, dust and sparks wiped (the game draws its own
# effects), frames chosen. Nothing is redrawn. He is drawn facing RIGHT and facing LEFT (`-w`): never mirrored, so the axe stays in his right hand and the
# spear in his left (owner, 2026-12-31). A pair has the same frame count and the same blow frames.      python3 art/hordes/greenwood/ironhob/build.py
import os, sys, json, shutil
import numpy as np
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); RAW, OUT = H + "/raw/", H + "/frames/"
sys.path.insert(0, H + "/../warlord"); from build import comps, lab
load = lambda r, i: np.asarray(Image.open(f"{RAW}{r}/{i:02d}.png").convert("RGBA")).copy()
P = []
for f in ("side", "front", "back", "left"):
    S = np.asarray(Image.open(f"{H}/pick/{f}.png").convert("RGBA")); q, n = np.unique(S[S[..., 3] > 127][:, :3], axis=0, return_counts=True); P.append(q[n >= 3])
P = np.unique(np.concatenate(P), axis=0); LP = lab(P)      # every colour of the stills
def snap(a):
    a = a.copy(); on = a[..., 3] > 127; L = lab(a[on][:, :3]); a[on, :3] = P[((L[:, None] - LP[None]) ** 2).sum(-1).argmin(1)]; a[on, 3] = 255; a[~on] = 0; return a
def wipe(*boxes):
    def f(a):
        for x0, y0, x1, y1 in boxes: a[y0:y1, x0:x1] = 0
        return a
    return f
def patch(roll, src, *boxes):                              # a still part from a clean frame of the same roll
    def f(a):
        for x0, y0, x1, y1 in boxes: a[y0:y1, x0:x1] = load(roll, src)[y0:y1, x0:x1]
        return a
    return f
def haft(box, dx, dy, *butts):                             # a handle PixelLab stretched: the axe head slides back along it to the still's length, the butt is trimmed
    def f(a):
        x0, y0, x1, y1 = box; p = a[y0:y1, x0:x1].copy(); a[y0:y1, x0:x1] = 0; t = a[y0 + dy:y1 + dy, x0 + dx:x1 + dx]; t[p[..., 3] > 0] = p[p[..., 3] > 0]
        for b in butts: a = wipe(b)(a)
        return a
    return f
def body(a, big=60):                                       # only what is joined to him: a thrown axe, dust and sparks go
    for p in comps(a[..., 3] > 0)[1:]:
        for y, x in p: a[y, x] = 0
    return a
def then(*fs):
    def f(a):
        for g in fs: a = g(a)
        return a
    return f
# The left-facing roll's horn came out half as big again as the right one's (owner, 2026-12-31): PixelLab's own right-hand horn, turned round, goes in its place, under the fist.
def horn_of(i, poly):
    a = snap(load("hornr", i)); m = Image.new("L", (144, 144)); ImageDraw.Draw(m).polygon(poly, fill=255); a[np.asarray(m) == 0] = 0
    r, g, b = (a[..., k].astype(int) for k in range(3)); a[(g > .82 * r) & (b < 60) & (r > 45) & (XX < 84)] = 0; return a      # no fingers with it
YY, XX = np.mgrid[0:144, 0:144]
UP = lambda: horn_of(5, [(79, 48), (85, 47), (92, 38), (98, 38), (101, 42), (101, 50), (96, 51), (90, 55), (80, 55)])
def horn(cut, at, end, turn, fill=None):                   # cut: the old horn's outline; at: where the narrow end goes; end: that point on the turned horn
    def f(a):
        m = Image.new("L", (144, 144)); ImageDraw.Draw(m).polygon(cut, fill=255); hole = np.asarray(m) > 0; a[hole] = 0
        if fill: r, i, dx, dy = fill; g = np.roll(load(r, i), (dy, dx), (0, 1)); a[hole] = g[hole]
        h = np.roll(turn(UP()), (at[1] - end[1], at[0] - end[0]), (0, 1)); on = (hole | (YY >= at[1] if turn is DOWN else hole)) & (h[..., 3] > 0); a[on] = h[on]; return a
    return f
FLIP = lambda h: h[:, ::-1]; DOWN = lambda h: h.transpose(1, 0, 2)      # turned round; turned down-left (its light stays at the upper left)
W7 = patch("atk", 7, (137, 118, 240, 184), (122, 134, 137, 184))
ATK = {("atk", 4): W7, ("atk", 5): W7, ("atk", 6): W7, ("chopw", 1): haft((50, 110, 80, 140), 12, 3), ("chopw", 2): haft((86, 28, 114, 56), 2, 16, (104, 103, 118, 114)),
       ("chopw", 3): haft((133, 18, 163, 46), -9, 9, (104, 84, 115, 98)), ("chopw", 8): haft((55, 150, 82, 178), 12, -3), ("chopw", 9): haft((60, 150, 87, 178), 12, -4),
       ("chopw", 10): haft((72, 150, 99, 179), 9, -4)}
ATK.update({("hornw", i): horn([(0, 0), (48, 0), (48, 63), (40, 70), (0, 70)], (48, 58), (63, 52), FLIP) for i in range(5, 16)})
ATK["hornw", 4] = horn([(0, 0), (46, 0), (46, 66), (0, 66)], (46, 61), (63, 52), FLIP); ATK["hornw", 16] = horn([(0, 0), (47, 0), (47, 71), (0, 72)], (47, 63), (63, 52), FLIP)
ATK["hornw", 3] = horn([(20, 86), (45, 87), (51, 87), (52, 90), (47, 96), (43, 98), (40, 101), (40, 110), (20, 110)], (48, 88), (52, 82), DOWN, ("hornw", 4, -1, 0))
ATK["hornw", 17] = horn([(20, 80), (45, 80), (46, 82), (52, 84), (52, 88), (48, 94), (43, 96), (41, 100), (20, 101)], (49, 85), (52, 82), DOWN, ("hornw", 16, -1, 0))
R = lambda r, *i: [(r, k) for k in i]
CLIPS = {
    "walk/south-east": (R("walk", *range(12)), 1100, {}), "walk/south-west": (R("walkw", *range(12)), 1100, {}),
    "walk/south": (R("walks", *range(12)), 1100, {}), "walk/north": (R("walkn", *range(12)), 1100, {}),
    # the axe lands on frame 3, the spear on frame 11
    "attack": (R("atk", 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 16, 18, 19, 20, 21, 22, 23), 2000, {"hit": 3, "hit2": 11}),
    "attack-w": (R("chopw", 0, 2, 3, 8, 8, 9, 9, 10, 11) + R("atkw", 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23), 2000, {"hit": 3, "hit2": 11}),
    "kick": (R("kick", 0, 1, 3, 5, 6, 7, 8, 9, 10, 11, 15), 1000, {"hit": 4}), "kick-w": (R("kickw", 0, 2, 3, 4, 7, 8, 9, 10, 11, 12, 13), 1000, {"hit": 4}),
    # the axe leaves his hand on frame 3 (the game flies it: axe.png); he draws a spare from under the cloak
    "throw": (R("atk", 0, 1, 2) + R("throw", 9, 10, 11, 12, 13, 14, 15, 16, 17, 22, 23), 1500, {"hit": 3}),
    "throw-w": (R("throww", 0, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15), 1500, {"hit": 3}),
    "horn": (R("hornr", *range(20)), 2200, {"hit": 5}), "horn-w": (R("hornw", *range(20)), 2200, {"hit": 5}),
    "death": (R("death", *range(19)), 2400, {"once": 1}), "death-w": (R("deathw", *range(21)), 2600, {"once": 1}),
}
if __name__ == "__main__":
    meta = {}
    for name, (idx, ms, ex) in CLIPS.items():
        if not os.path.isdir(RAW + idx[0][0]): print("no roll", name); continue
        d = OUT + name; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); info = []
        for k, (r, i) in enumerate(idx):
            a = load(r, i)
            if (r, i) in ATK: a = ATK[r, i](a)
            c = (a[..., 3] > 0).sum()
            if name[:4] in ("walk", "atta", "kick", "thro"): a = body(a)
            info.append(int(c - (a[..., 3] > 0).sum())); Image.fromarray(snap(a)).save(f"{d}/frame_{k:03d}.png")
        meta[name] = {"from": [f"{r}:{i}" for r, i in idx], "ms": ms, **ex}; print(name, len(idx), "wiped", info)
    s = np.asarray(Image.open(H + "/pick/side.png").convert("RGBA")).copy(); Y, X = np.mgrid[0:144, 0:144]; s[~((X <= 40) & (Y >= 109))] = 0      # the axe that flies
    Image.fromarray(s).crop(Image.fromarray(s).getbbox()).save(H + "/axe.png")
    json.dump(meta, open(H + "/clips.json", "w"), indent=0)
