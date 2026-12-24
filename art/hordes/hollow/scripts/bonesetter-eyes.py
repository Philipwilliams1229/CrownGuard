#!/usr/bin/env python3
"""The Bonesetter's flame eyes and the thin smoke that rises from them (owner, 2026-12-24: "give him the blue flame smoke eyes like
what we did for the berserker on rimewater. A little less thick than what we had there though"). After the Rime's
berserker-rage-eyes.py: one pixel thick, the flame itself two at the eye, half as long, in the army's flame teal; hard pixels on the frames, every
clip and view. Reads frames/bonesetter/orig/no-smoke/ (the approved frames, copied on the first run); eyes.json says where the eyes are.
The anchors are fixed from the plain frames, so the smoke has no weight.   python3 art/hordes/hollow/scripts/bonesetter-eyes.py"""
import json, math, shutil
from pathlib import Path
import numpy as np
from PIL import Image
R = Path(__file__).resolve().parents[4]; F = R / "art/hordes/hollow/frames/bonesetter"; G = R / "art/hordes/hollow/game/bonesetter.json"
SRC = F / "orig/no-smoke"; CORE, HOT, MID, LOW, TAIL = (196, 255, 244), (92, 246, 226), (22, 206, 196), (12, 140, 146), (14, 84, 98)
M = json.load(open(G)); C = M["clips"]; EY = json.load(open(F / "eyes.json"))

def smoke(x0, y0, d, t, L, amp, ph):
    """one strand from the eye: waves with t (0..1 loops), one px thick, breaking into wisps"""
    n = math.hypot(*d); d = (d[0] / n, d[1] / n); p = (-d[1], d[0]); o = {}
    for k in range(int(L * 3)):
        s = k / 3; u = s / L; w = amp * min(1, .35 + u) * math.sin(2 * math.pi * (s / 9 - t) + ph)
        if u > .38 and math.sin(2 * math.pi * (s / 6 - 2 * t) + ph) < -1 + 1.9 * (u - .38): continue
        x, y = round(x0 + d[0] * s + p[0] * w), round(y0 + d[1] * s + p[1] * w - 1.5 * u * u)
        c = MID if u < .4 else LOW if u < .75 else TAIL
        o.setdefault((x, y), c)
    return o

def crown(im):                                                        # from behind: the bald top over the hood
    a = np.array(im).astype(int); m = (a[..., 3] > 0) & (a[..., 0] > 165) & (a[..., 0] - a[..., 2] > 8) & (a[..., 0] - a[..., 2] < 75)
    m[:, :a.shape[1] // 2 - 11] = 0; m[:, a.shape[1] // 2 + 11:] = 0
    y0 = np.where(m.any(1))[0][0]; xs = np.where(m[y0:y0 + 4].any(0))[0]; return xs[0], xs[-1], y0

def draw(im, view, eyes, t):
    front, back, glow = {}, {}, {}
    if view == "south-east":
        (x, y) = eyes[0]; fx, fy = eyes[2] if len(eyes) > 2 else (x + 3, y - 1)
        front = smoke(x - 3, y - 2, (-.5, -1), t, 16, 2.1, .4); back = smoke(fx, fy - 6, (-.35, -1), t + .14, 9, 1.8, -.6)
        glow = {(x, y): HOT, (x + 1, y): CORE, (x - 1, y): MID, (x - 2, y - 1): MID, (x, y - 1): TAIL, (x + 1, y - 1): TAIL, (x, y + 1): LOW}
        if len(eyes) > 2: glow[fx, fy] = HOT
    elif view == "south":
        xs = [e[0] for e in eyes]; mid = (min(xs) + max(xs)) / 2
        for sx in (-1, 1):
            side = [e for e in eyes if (e[0] - mid) * sx > 0]; x = (min if sx < 0 else max)(e[0] for e in side); y = min(e[1] for e in side if e[0] == x)
            front.update(smoke(x + 2 * sx, y - 1, (-.2, -1), t + (.14 if sx > 0 else 0), 15 if sx < 0 else 12, 2, .4))
            glow.update({(x, y - 1): TAIL, (x - sx, y - 1): TAIL, (x, y): CORE, (x - sx, y + (1 if (x - sx, y + 1) in [tuple(e) for e in eyes] else 0)): HOT, (x + sx, y): MID})
    else:
        x0, x1, y = crown(im)
        for sx, x in ((-1, x0), (1, x1)): front.update(smoke(x + sx, y, (.2, -1), t + (.14 if sx > 0 else 0), 13 if sx < 0 else 10, 2, .4))
    o = Image.new("RGBA", im.size); W, H = im.size
    put = lambda D: [o.putpixel(k, c + (255,)) for k, c in D.items() if 0 <= k[0] < W and 0 <= k[1] < H]
    put(back); o.alpha_composite(im); put(front); put(glow); return o

on = lambda f: np.array(f)[:, :, 3] >= 128
def feet(f):
    m = on(f); g = np.where(m.any(1))[0][-1]; return np.where(m[g - 2:g + 1])[1].mean() + .5, int(g) + 1
if __name__ == "__main__":
    dirs = sorted({c["dir"] for c in C.values()})
    if not SRC.exists():
        for d in dirs: shutil.copytree(F / d, SRC / d)
    for name, c in C.items():
        P = sorted((SRC / c["dir"]).glob("frame_*.png")); order = c.get("order", list(range(len(P)))); fs = [Image.open(P[i]).convert("RGBA") for i in order]
        if c.get("anchor"):
            ft = [feet(f) for f in fs]
            c["ox"] = round(float(np.mean([np.where(on(f))[1].mean() + .5 for f in fs] if c["anchor"] == "mass" else [q[0] for q in ft])), 2); c["oy"] = max(q[1] for q in ft); del c["anchor"]
        ev = EY.get(c["dir"])
        for k, i in enumerate(order): draw(fs[k], c["dir"].split("/")[1], ev and ev[i], 2 * k / len(order)).save(F / c["dir"] / P[i].name)
    json.dump(M, open(G, "w"), indent=1)
