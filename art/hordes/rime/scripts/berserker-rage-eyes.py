#!/usr/bin/env python3
"""The raging berserker's red eyes and the smoke that streams from them (owner, 2026-12-23: "add some red eyes once he starts
berserkin ... a little light trail almost like smoke so you could see it even from behind"). berserkerRage only; the calm man
is untouched. Hard pixels in four reds, drawn on the frames, so it shows with Lighting effects off.
  rage/<dir> is redrawn from orig/rage-plain; the raging attack is a clip of its own, attack-rage (from attack, in play order).
  python3 art/hordes/rime/scripts/berserker-rage-eyes.py
It writes SMOOTH frames: since 2026-12-24 the game wears the crisp ones. After a change here, move its rage/ and attack-rage/ to
orig/smooth/ and run berserker-crisp.py (its attack is read from frames/berserker/attack: copy orig/smooth/attack back first)."""
import glob, json, math, os, shutil
import numpy as np
from PIL import Image
F = "art/hordes/rime/frames/berserker"; G = "art/hordes/rime/game/berserkerRage.json"
CORE, EYE = (255, 90, 60), (196, 20, 28)
R1, R2, R3, R4 = (255, 138, 90), (232, 56, 44), (160, 20, 32), (90, 15, 28)
PLAY = [0, 2, 3, 4, 5, 7, 8, 9, 10, 11]
def skull(im):   # the biggest cream blob: the mask
    a = np.array(im).astype(int); r, g, b, al = (a[:, :, i] for i in range(4))
    m = (al > 0) & (r > 200) & (g > 180) & (b > 140) & (r - b > 8) & (r - b < 75)
    best = []; seen = np.zeros(m.shape, bool)
    for y, x in zip(*np.where(m)):
        if seen[y, x]: continue
        st = [(y, x)]; blob = []
        while st:
            p, q = st.pop()
            if 0 <= p < m.shape[0] and 0 <= q < m.shape[1] and m[p, q] and not seen[p, q]:
                seen[p, q] = True; blob.append((q, p)); st += [(p + i, q + j) for i in (-1, 0, 1) for j in (-1, 0, 1)]
        if len(blob) > len(best): best = blob
    xs = [p[0] for p in best]; ys = [p[1] for p in best]
    return min(xs), min(ys), max(xs), max(ys)
lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
def smoke(size, x0, y0, d, t, L, amp, side, bright=0):
    """one ribbon: from (x0, y0) along d, waving with t (0..1, loops), thick at the eye, breaking into wisps to the tip"""
    o = {}; n = math.hypot(*d); d = (d[0] / n, d[1] / n); p = (-d[1], d[0])
    for k in range(int(L * 3)):
        s = k / 3; u = s / L
        w = amp * u ** .8 * math.sin(2 * math.pi * (s / 13 - t) + side) + side * 1.2 * u
        x, y = x0 + d[0] * s + p[0] * w, y0 + d[1] * s + p[1] * w - 2.2 * u * u      # smoke lifts as it goes
        if u > .55 and math.sin(2 * math.pi * (s / 7.5 - 2 * t) + side) < -1 + 1.9 * (u - .55): continue   # the wisps
        th = 3 if u < .5 else 2 if u < .86 else 1
        c = [R1, R2, R3, R4]; i = 0 if u < .16 + bright * .14 else 1 if u < .48 + bright * .2 else 2 if u < .8 + bright * .08 else 3
        for j in range(th):
            q = j - (th - 1) / 2; X, Y = int(round(x + p[0] * q)), int(round(y + p[1] * q))
            edge = th == 3 and j != 1
            col = c[min(3, i + (1 if edge else 0))]
            if 0 <= X < size[0] and 0 <= Y < size[1] and ((X, Y) not in o or lum(col) > lum(o[X, Y])): o[X, Y] = col
    return o
def draw(im, v, t, move=(0, 0)):
    x0, y0, x1, y1 = skull(im); W = im.size; src = im.load(); front, back, eyes = {}, {}, []
    if v == "south-east":
        ex, ey = x0 + 4, y0 + 9; d = (-.72 - max(-1.5, min(5, move[0])) * .16, min(-.75, -1 - move[1] * .2))
        front.update(smoke(W, ex - 2, ey - 1, d, t, 29, 2.8, .6)); back.update(smoke(W, x1 - 1, y0 + 2, (d[0] * .75, d[1] * 1.1), t + .4, 24, 2.4, -.7, 1))
        eyes = [[(x, y) for y in range(y0 + 8, y0 + 12) for x in range(x0 + 1, x0 + 7) if src[x, y][3] and lum(src[x, y]) < 60]]
        eyes[0] = [(x, y) for x, y in eyes[0] if ey - 1 <= y <= ey + 1] or [(ex, ey)]
        cores = [(ex, ey), (ex - 1, ey), (ex + 1, ey)]; rims = [(ex - 2, ey), (ex + 2, ey), (ex, ey - 1), (ex - 1, ey - 1), (ex + 1, ey + 1), (ex, ey + 1)]
    elif v == "south":
        cores, rims = [], []
        for sx, ex in ((-1, x0), (1, x1)):
            ey = y0 + 8; front.update(smoke(W, ex + sx, ey - 1, (sx * .06, -1), t + (.5 if sx > 0 else 0), 28, 2.6, sx * .7, 1))
            cores += [(ex, ey), (ex + sx, ey)]; rims += [(ex + 2 * sx, ey), (ex + sx, ey - 1), (ex, ey + 1), (ex - sx, ey + 1), (ex + sx, ey + 1)]
        eyes = [[]]
    else:
        cores, rims, eyes = [], [], [[]]
        for sx, ex in ((-1, x0), (1, x1)):
            front.update(smoke(W, ex, y0 + 2, (sx * .1, -1), t + (.5 if sx > 0 else 0), 25, 3.4, sx * .8, 2))
    o = Image.new("RGBA", W); q = o.load()
    for k, c in back.items(): q[k] = c + (255,)
    o.alpha_composite(im); q = o.load()
    for k, c in front.items(): q[k] = c + (255,)
    for k in rims + eyes[0]: q[k] = EYE + (255,)
    for k in cores: q[k] = CORE + (255,)
    return o
def mass(fs): return round(float(np.mean([np.where(np.array(f)[:, :, 3] > 0)[1].mean() + .5 for f in fs])), 2)
def feet(fs):
    P = []
    for f in fs:
        m = np.array(f)[:, :, 3] >= 128; gy = np.where(m.any(1))[0][-1]; P.append((np.argwhere(m[gy - 2:gy + 1])[:, 1].mean() + .5, gy + 1))
    return round(float(np.mean([p[0] for p in P])), 2), int(max(p[1] for p in P))
load = lambda d: [Image.open(p).convert("RGBA") for p in sorted(glob.glob(d + "/frame_*.png"))]
if not os.path.isdir(F + "/orig/rage-plain"): shutil.copytree(F + "/rage", F + "/orig/rage-plain")
M = json.load(open(G)); C = M["clips"]
for v, name in (("south-east", "walk"), ("south", "front"), ("north", "back")):
    fs = load(f"{F}/orig/rage-plain/{v}")
    PAD = 8 if v == "north" else 0   # room over the antlers for the smoke
    if PAD: fs = [Image.merge("RGBA", im.split()).transform((im.width, im.height + PAD), Image.AFFINE, (1, 0, 0, 0, 1, -PAD)) for im in fs]
    for i, im in enumerate(fs): draw(im, v, i / len(fs)).save(f"{F}/rage/{v}/frame_{i:03d}.png")
    ox, oy = feet(fs); C[name] = {"dir": "rage/" + v, "ms": 560, "ox": ox if name == "walk" else mass(fs), "oy": oy}   # (the plain man's anchor: smoke has no weight)
A = load(F + "/attack/south-east"); A = [A[i] for i in PLAY]; D = F + "/attack-rage/south-east"; shutil.rmtree(F + "/attack-rage", ignore_errors=True); os.makedirs(D)
pos = [skull(a)[:2] for a in A]
for i, im in enumerate(A):
    j = max(0, i - 1); draw(im, "south-east", i / len(A), (pos[i][0] - pos[j][0], pos[i][1] - pos[j][1])).save(f"{D}/frame_{i:03d}.png")
C["attack"] = {"dir": "attack-rage/south-east", "ms": 900, "ox": C["attack"]["ox"], "oy": C["attack"]["oy"]}
json.dump(M, open(G, "w"), indent=1)
