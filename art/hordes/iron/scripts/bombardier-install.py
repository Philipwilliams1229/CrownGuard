#!/usr/bin/env python3
"""The Siege Bombardier's clips (owner's pick: pass5/bombardier-1), from PixelLab's raw frames in frames/bombardier/orig/ into play order.
  walk     side: PixelLab always shortened the near leg's step, so its one good step plays for each leg in turn; front / back as drawn.
  lob      the mortar swings up, a spark at the touch-hole, THUMP on frame 8 of 13, the kick sits him down 2 px, smoke, back to the walk pose.
           One flash and one puff for all three views (the side view's own), so the shot looks the same whichever way he faces.
  attack   the shove with the mortar, painted sparks erased.        bomb   the iron ball in flight, 8 frames turning, its fuse lit.
Everywhere: the army's red and gold (off the levy) and the levy's skin (his face came out bright yellow). No re-shading: he is crisp as made.
  python3 art/hordes/iron/scripts/bombardier-install.py"""
import json, math, shutil
from pathlib import Path
import numpy as np
from PIL import Image
R = Path(__file__).resolve().parents[4]; F = R / "art/hordes/iron/frames/bombardier"; O = F / "orig"
lum = lambda c: .3 * int(c[0]) + .59 * int(c[1]) + .11 * int(c[2])
RED = [(28, (71, 7, 22)), (44, (110, 12, 26)), (52, (150, 23, 36)), (70, (184, 24, 38)), (255, (210, 52, 62))]
GOLD = [(140, (183, 119, 39)), (168, (222, 138, 43)), (192, (242, 158, 55)), (212, (246, 190, 72)), (255, (252, 214, 110))]
SKIN = [(200, (210, 148, 95)), (255, (240, 198, 154))]
pick = lambda T, v: next(c for k, c in T if v <= k)
def load(d, i): return np.array(Image.open(O / d / f"frame_{i:03d}.png").convert("RGBA"))
def army(a):
    a = a.copy(); H, W = a.shape[:2]; r, g, b = (a[..., i].astype(int) for i in range(3)); on = a[..., 3] > 0
    red = on & (r - g > 70) & (r - b > 40) & (g < 90); yel = on & (r > 170) & (g > 120) & (r - b > 95) & (r >= g); face = on & (r > 235) & (g > 200) & (b < 150)
    rows, cols = np.where(red); seen = np.zeros_like(on); skin = np.zeros_like(on)
    for y, x in zip(*np.where(face)):                                 # the face = a flat bright patch with the red scarf under it and iron over it
        if seen[y, x]: continue
        st, c = [(y, x)], []; seen[y, x] = True
        while st:
            q = st.pop(); c.append(q)
            for d in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                p = (q[0] + d[0], q[1] + d[1])
                if face[p] and not seen[p]: seen[p] = True; st.append(p)
        ys = [q[0] for q in c]; xs = [q[1] for q in c]
        if len(c) >= 2 and max(xs) - min(xs) <= 8 and max(ys) - min(ys) <= 5 and red[max(ys):max(ys) + 5, min(xs) - 2:max(xs) + 3].sum() >= 3:
            y0, y1, x0, x1 = min(ys), max(ys), min(xs), max(xs)
            for q in zip(*np.where(yel)):
                if y0 - 1 <= q[0] <= y1 + 1 and x0 - 2 <= q[1] <= x1 + 2: skin[q] = True
    for q in zip(*np.where(on)):
        v = lum(a[q])
        if skin[q]: a[q][:3] = pick(SKIN, v)
        elif red[q]: a[q][:3] = pick(RED, v)
        elif yel[q]: a[q][:3] = pick(GOLD, v)
    return a
def fx(i, y1, cx, cy):                                                # the side view's own flash / smoke, cut out: { (dx, dy): colour } round its middle
    a = load("lob-b/south-east", i); return {(x - cx, y - cy): tuple(a[y, x]) for y in range(y1) for x in range(48, a.shape[1]) if a[y, x, 3] and lum(a[y, x]) > 40}
FLASH, BALL, PUFF = fx(9, 27, 60, 26), fx(10, 28, 59, 26), fx(11, 25, 58, 25)
def put(a, sp, x0, y0):
    for (dx, dy), c in sp.items():
        if 0 <= y0 + dy < a.shape[0] and 0 <= x0 + dx < a.shape[1]: a[y0 + dy, x0 + dx] = c
SPARK = {(0, 0): (255, 250, 225, 255), (1, 0): (252, 214, 110, 255), (-1, 0): (252, 214, 110, 255), (0, -1): (252, 214, 110, 255), (0, 1): (242, 138, 43, 255), (1, -1): (242, 138, 43, 255), (0, -3): (242, 138, 43, 255), (2, -2): (252, 214, 110, 255)}
WISP = {(x, y): (142, 148, 163, 255) for x, y in ((-3, -9), (-2, -9), (-2, -10), (2, -12), (3, -12), (3, -13), (0, -15), (1, -6), (2, -6))}
def sink(a, hem, n):                                                  # the kick: everything above the hem drops n px over the legs, the boots stay
    b = a.copy(); b[:hem + n] = 0; b[hem + n:] = a[hem + n:]; b[:hem + n][:] = 0; up = np.zeros_like(a); up[n:hem + n] = a[:hem]; m = up[..., 3] > 0; b[m] = up[m]; return b
def save(d, fs):
    p = F / d; shutil.rmtree(p, ignore_errors=True); p.mkdir(parents=True)
    for k, a in enumerate(fs): Image.fromarray(a).save(p / f"frame_{k:03d}.png")
C = {}
STEP = [1, 2, 3, 4, 5, 6, 7]
save("walk/south-east", [army(load("walk-d/south-east", i)) for i in STEP * 2]); save("walk/south", [army(load("walk-b/south", i)) for i in range(1, 9)]); save("walk/north", [army(load("walk-b/north", i)) for i in range(1, 9)])
S = [army(load("lob-b/south-east", i)) for i in (0, 2, 3, 4, 5, 6, 7, 8)]; put(S[7], SPARK, 49, 33)
for k, (i, y1, m) in enumerate(((9, 28, (60, 26)), (10, 29, (59, 26)), (11, 26, (58, 25)))):
    a = army(load("lob-b/south-east", i)); put(a, fx(i, y1, *m), *m); S.append(a)      # (the fire keeps its own colours)
t = army(load("lob-b/south-east", 3)); put(t, WISP, 55, 20); S += [t, army(load("lob-b/south-east", 1))]; save("lob/south-east", S)
def lob(view, idx, tip, hem, muzzle, hole, back):
    fs = [army(load(f"lob-b/{view}", i)) for i in idx]; T = army(load(f"lob-b/{view}", tip)); s = T.copy(); put(s, SPARK, *hole); fs.append(s)
    for sp, n in ((FLASH, 2), (BALL, 2), (PUFF, 1)): a = sink(T, hem, n); put(a, sp, muzzle[0], muzzle[1] + n); fs.append(a)
    w = army(load(f"lob-b/{view}", back)); put(w, WISP, *muzzle); fs += [w, army(load(f"lob-b/{view}", 1))]; save(f"lob/{view}", fs)
lob("south", (0, 1, 2, 3, 4, 5, 6), 6, 58, (49, 22), (43, 33), 4)
lob("north", (0, 1, 2, 2, 3, 4, 5), 5, 58, (33, 18), (37, 31), 2)
def despeck(a, n=6):
    on = a[..., 3] > 0; seen = np.zeros_like(on)
    for y, x in zip(*np.where(on)):
        if seen[y, x]: continue
        st, c = [(y, x)], []; seen[y, x] = True
        while st:
            q = st.pop(); c.append(q)
            for j in (-1, 0, 1):
                for i in (-1, 0, 1):
                    p = (q[0] + j, q[1] + i)
                    if 0 <= p[0] < on.shape[0] and 0 <= p[1] < on.shape[1] and on[p] and not seen[p]: seen[p] = True; st.append(p)
        if len(c) < n and min(q[1] for q in c) > 66:
            for q in c: a[q] = 0
    return a
save("attack/south-east", [despeck(army(load("shove-b/south-east", i)), 12) for i in range(8)])
B = []                                                                # the bomb: iron lit from the upper left, a brass collar and a burning fuse going round it
for k in range(8):
    a = np.zeros((17, 17, 4), np.uint8); th = k * math.pi / 4 - math.pi / 2; ux, uy = math.cos(th), math.sin(th)
    for y in range(17):
        for x in range(17):
            d = math.hypot(x - 8, y - 8)
            if d < 4.9:
                l = 1 - math.hypot(x - 6.2, y - 6) / 6.5; a[y, x] = ((9, 9, 4) if d > 3.95 else (200, 205, 216) if l > .82 else (117, 121, 134) if l > .55 else (81, 82, 93) if l > .25 else (47, 49, 57)) + (255,)
    for s, c in ((4, (242, 158, 55)), (5, (100, 69, 51))):
        a[int(round(8 + uy * s)), int(round(8 + ux * s))] = c + (255,)
    y, x = int(round(8 + uy * 6.4)), int(round(8 + ux * 6.4))         # the burning end: a small star, turning every frame (never a bare cord: it read as a stick)
    for j, i in ((0, 1), (1, 0), (0, -1), (-1, 0)) if k % 2 else ((1, 1), (1, -1), (-1, 1), (-1, -1)):
        if 0 <= y + j < 17 and 0 <= x + i < 17: a[y + j, x + i] = (242, 138, 43, 255)
    a[y, x] = (255, 250, 225, 255)
    B.append(a)
save("bomb", B)
on = lambda a: a[..., 3] >= 128
def anch(d, how):
    fs = [np.array(Image.open(p)) for p in sorted((F / d).glob("*.png"))]; ft = []
    for f in fs: g = np.where(on(f).any(1))[0][-1]; ft.append((np.where(on(f)[g - 2:g + 1])[1].mean() + .5, int(g) + 1))
    return round(float(np.mean([np.where(on(f))[1].mean() + .5 for f in fs] if how == "mass" else [p[0] for p in ft])), 2), max(p[1] for p in ft)
def rest(d, i):                                                       # where the rest pose's body stands in a raw clip
    a = load(d, i); return np.where(a[..., 3] > 0)[1].mean(), np.where(a[..., 3].any(1))[0][-1] + 1
wk = {v: anch(f"walk/{d}", h) for v, d, h in (("walk", "south-east", "cycle"), ("front", "south", "mass"), ("back", "north", "mass"))}
for v, d in (("walk", "south-east"), ("front", "south"), ("back", "north")): C[v] = {"dir": f"walk/{d}", "ms": 900, "ox": wk[v][0], "oy": wk[v][1]}
raw = {"walk": "walk-d/south-east", "front": "walk-b/south", "back": "walk-b/north"}
def like(v, d):                                                       # a standing clip's anchor: the walk's, moved by where the same rest picture lies in each canvas
    a, b = rest(raw[v], 0), rest(d, 0); return {"ox": round(float(wk[v][0] + b[0] - a[0]), 2), "oy": int(wk[v][1] + b[1] - a[1])}
C["attack"] = {"dir": "attack/south-east", "ms": 800, **like("walk", "shove-b/south-east")}
for n, v, d in (("lob", "walk", "south-east"), ("lob_front", "front", "south"), ("lob_back", "back", "north")): C[n] = {"dir": f"lob/{d}", "ms": 1400, **like(v, f"lob-b/{d}")}
json.dump({"base": "art/hordes/iron/frames/bombardier", "note": "Game clips for the Siege Bombardier (scripts/build-pixellab-hero.mjs --manifest); made by scripts/bombardier-install.py. walk = the side view (mirrored facing left), front = south, back = north. lob: the bomb is away at frame 8 of 13.", "clips": C}, open(R / "art/hordes/iron/game/bombardier.json", "w"), indent=1)
json.dump({"character_id": "40bb21ac-6cc9-4d67-862d-0891d5e70ebc", "groups": {"walk side": "52e62e4d-219b-4aa2-9d3c-75ea0303a1f3", "walk front / back": "bf6034f3-5461-40b9-bfae-c8b28ec9aed4", "lob": "c2cf343c-c19b-428c-ac6c-49160f7c923c", "shove": "7c9870fa-36c6-45ac-a458-34da57a3cace"}, "peak": {"lob": 8, "attack": 4}}, open(F / "manifest.json", "w"), indent=1)
print({k: (c["ox"], c["oy"]) for k, c in C.items()})
