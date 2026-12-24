#!/usr/bin/env python3
"""A raw PixelLab clip of the Jarl in which the axe is swung about, made ready: half-seen pixels solid, loose specks off, and the axe's grey blade,
eaten by PixelLab's background remover, filled again where <fills.json> says.
  jarl-fill.py <raw folder> <out folder> <fills.json> [list]
fills.json: { "<frame>": [ [x0,y0,x1,y1] = fill the shut holes inside this box | [[x,y],[x,y],[x,y]...] = fill what is empty inside this outline ] }
list: only print each frame's shut holes (size, box), to write fills.json from."""
import glob, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
src, out, fj = sys.argv[1:4]; GREY = (127, 126, 126, 255)
F = json.load(open(fj)) if os.path.exists(fj) else {}; os.makedirs(out, exist_ok=True)
def comps(m, eight):
    seen = np.zeros(m.shape, bool); N = [(i, j) for i in (-1, 0, 1) for j in (-1, 0, 1) if (i or j) and (eight or not (i and j))]; r = []
    for s in zip(*np.where(m)):
        if seen[s]: continue
        st = [s]; seen[s] = True; b = []
        while st:
            p = st.pop(); b.append(p)
            for i, j in N:
                q = (p[0] + i, p[1] + j)
                if 0 <= q[0] < m.shape[0] and 0 <= q[1] < m.shape[1] and m[q] and not seen[q]: seen[q] = True; st.append(q)
        r.append(b)
    return r
for k, p in enumerate(sorted(glob.glob(src + "/frame_*.png"))):
    a = np.array(Image.open(p).convert("RGBA")); a[a[:, :, 3] < 128] = 0; a[a[:, :, 3] > 0, 3] = 255
    for b in comps(a[:, :, 3] > 0, True):
        if len(b) < 14 and "keep-specks" not in sys.argv:
            for q in b: a[q] = 0
    holes = [b for b in comps(a[:, :, 3] == 0, False) if not any(y in (0, a.shape[0] - 1) or x in (0, a.shape[1] - 1) for y, x in b)]
    if "list" in sys.argv:
        print(k, [(len(b), min(x for _, x in b), min(y for y, _ in b), max(x for _, x in b), max(y for y, _ in b)) for b in holes if len(b) > 1]); continue
    n = 0
    for f in F.get(str(k), []):
        if isinstance(f[0], (int, float)):
            for b in holes:
                if all(f[0] <= x <= f[2] and f[1] <= y <= f[3] for y, x in b):
                    for q in b: a[q] = GREY; n += 1
        else:
            m = Image.new("1", (a.shape[1], a.shape[0])); ImageDraw.Draw(m).polygon([tuple(c) for c in f], fill=1, outline=1)
            h = np.array(m) & (a[:, :, 3] == 0); a[h] = GREY; n += int(h.sum())
    Image.fromarray(a).save(f"{out}/frame_{k:03d}.png"); print(k, "filled", n)
