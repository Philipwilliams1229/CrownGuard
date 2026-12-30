#!/usr/bin/env python3
# The Troll Warlord's clips from the PixelLab rolls (raw/<roll>/NN.png): his locked palette, loose bits (dust, streaks, cracks, spit, the
# dug hole) removed, frames chosen. Nothing is redrawn.   python3 art/hordes/greenwood/warlord/build.py
import os, sys, json, shutil
from PIL import Image
import numpy as np
from collections import deque
H = os.path.dirname(os.path.abspath(__file__)); RAW, OUT = H + "/raw/", H + "/frames/"
PAL = "131325 1b1c2f 27324c 3a4a6b 50658c 3f3f31 54523b 6f6d4c 898760 a5a17a 372727 49312b 5d3f30 76513a cbc59f f8f5e0 ebe21b 2a2d38 444956 636a78 8a919d b6bcc4 e2e6e8 4a0f1c 7d1626 ae2a2c d8503c".split()
P = np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for h in PAL])
def lab(c):
    c = np.asarray(c, float) / 255; c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    M1 = np.array([[.4122,.5363,.0514],[.2119,.6807,.1074],[.0883,.2817,.63]]); M2 = np.array([[.2105,.7936,-.0041],[1.978,-2.4286,.4506],[.0259,.7828,-.8087]])
    return np.cbrt(c @ M1.T) @ M2.T
LP = lab(P)
def snap(a):
    a = a.copy(); on = a[..., 3] > 127; L = lab(a[on][:, :3]); a[on, :3] = P[((L[:, None] - LP[None]) ** 2).sum(-1).argmin(1)]; a[on, 3] = 255; a[~on] = 0; return a
def comps(m, eight=True):
    seen = np.zeros_like(m); C = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        q = deque([(y, x)]); seen[y, x] = 1; c = []
        while q:
            a, b = q.popleft(); c.append((a, b))
            for p in (-1, 0, 1):
                for r in (-1, 0, 1):
                    if not eight and p and r: continue
                    u, v = a + p, b + r
                    if 0 <= u < m.shape[0] and 0 <= v < m.shape[1] and m[u, v] and not seen[u, v]: seen[u, v] = 1; q.append((u, v))
        C.append(c)
    return sorted(C, key=len, reverse=True)
def frame(path, cut=None, keep=60, post=None):
    a = np.asarray(Image.open(path).convert("RGBA"))
    if cut: a = cut(a.copy())
    a = snap(a)
    if post: a = post(a)
    C = comps(a[..., 3] > 0); n = 0
    for c in C[1:]:
        if len(c) >= keep: continue
        for p in c: a[p] = 0; n += 1
    return a, n
if __name__ == "__main__":
    from clips import CLIPS
    meta = {}
    for name, (roll, idx, ms, extra) in CLIPS.items():
        d = OUT + name; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); info = []
        for k, i in enumerate(idx):
            a, n = frame(f"{RAW}{roll}/{i:02d}.png", extra.get("cut", {}).get(i), extra.get("keep", 60), extra.get("post", {}).get(i)); info.append(n); Image.fromarray(a).save(f"{d}/frame_{k:03d}.png")
        meta[name] = {"roll": roll, "from": list(idx), "ms": ms, **{k: v for k, v in extra.items() if k not in ("cut", "keep", "post")}}; print(name, len(idx), "specks", info)
    json.dump(meta, open(H + "/clips.json", "w"), indent=1)
