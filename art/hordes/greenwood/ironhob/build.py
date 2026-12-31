#!/usr/bin/env python3
# The Goblin King's clips from the PixelLab rolls (raw/<roll>/NN.png): one palette, PixelLab's swoosh, dust and sparkle wiped (the game draws
# its own effects), frames chosen. Nothing is redrawn.   python3 art/hordes/greenwood/ironhob/build.py
import os, sys, json, shutil
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); RAW, OUT = H + "/raw/", H + "/frames/"
sys.path.insert(0, H + "/../warlord"); from build import comps, lab
load = lambda r, i: np.asarray(Image.open(f"{RAW}{r}/{i:02d}.png").convert("RGBA")).copy()
S = np.asarray(Image.open(H + "/pick/side.png").convert("RGBA")); q, n = np.unique(S[S[..., 3] > 127][:, :3], axis=0, return_counts=True)
P = q[n >= 2]; LP = lab(P)                                 # every colour of the side still
def snap(a):
    a = a.copy(); on = a[..., 3] > 127; L = lab(a[on][:, :3]); a[on, :3] = P[((L[:, None] - LP[None]) ** 2).sum(-1).argmin(1)]; a[on, 3] = 255; a[~on] = 0; return a
def wipe(*boxes):
    def f(a):
        for x0, y0, x1, y1 in boxes: a[y0:y1, x0:x1] = 0
        return a
    return f
def patch(src, x0, y0, x1, y1):                            # a still part from a clean frame of the same roll
    def f(a): a[y0:y1, x0:x1] = load("atk1", src)[y0:y1, x0:x1]; return a
    return f
def then(*fs):
    def f(a):
        for g in fs: a = g(a)
        return a
    return f
def edge(a):                                               # the axe's back edge, where the swoosh was cut from it
    c = a[0:60, 88]; c[c[:, 3] > 127] = [0, 0, 0, 255]; return a
def sliver(a):                                             # a thread of the swoosh caught between the two ribbons
    b = a[84:114, 139:160]; r, g, u = (b[..., k].astype(int) for k in range(3)); b[(abs(r - g) < 28) & (g > 60) & (u > 60)] = 0; return a
CLIPS = {
    "walk/south-east": ("walk1", range(12), 1100, {}),
    "walk/south": ("walks1", range(12), 1100, {}),
    "walk/north": ("walkn1", range(12), 1100, {}),
    # the chop lands on frame 4, the spear on frame 10 (roll frame 12)
    "attack": ("atk1", (0, 1, 2, 3, 5, 6, 7, 8, 9, 11, 12, 13, 15, 17, 19, 20, 21, 22, 23), 1900, {"hit": 4, "hit2": 10, "cut": {
3: then(wipe((0, 0, 88, 60)), edge), **{k: then(sliver, patch(7, 124, 155, 240, 184), wipe((188, 100, 240, 184))) for k in (5, 6)}, 7: wipe((188, 100, 240, 184))}}),
}
if __name__ == "__main__":
    meta = {}
    for name, (roll, idx, ms, ex) in CLIPS.items():
        if not os.path.isdir(RAW + roll): print("no roll", roll); continue
        d = OUT + name; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); info = []
        for k, i in enumerate(idx):
            a = load(roll, i)
            if i in ex.get("cut", {}): a = ex["cut"][i](a)
            a = snap(a); c = 0
            for p in comps(a[..., 3] > 0)[1:]:
                if len(p) < 60:
                    for y, x in p: a[y, x] = 0; c += 1
            info.append(c); Image.fromarray(a).save(f"{d}/frame_{k:03d}.png")
        meta[name] = {"roll": roll, "from": list(idx), "ms": ms, **{k: v for k, v in ex.items() if k != "cut"}}; print(name, len(idx), "specks", info)
    json.dump(meta, open(H + "/clips.json", "w"))
