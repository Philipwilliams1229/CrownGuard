#!/usr/bin/env python3
"""The Icequake's body frames: the dust PixelLab painted round the stamping feet (12-16) taken off, the feet put back from the clean frame 17/16.
  jarl-icequake.py <folder after jarl-fill.py> <out folder>      (repo root)"""
import glob, os, sys
import numpy as np
from PIL import Image
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); A = [np.array(Image.open(p)) for p in sorted(glob.glob(src + "/frame_*.png"))]
D = A[16].copy(); D[228:, 76:83] = 0
FEET = [(138, 236, 173, 252), (170, 230, 190, 245), (83, 229, 114, 243)]      # near fore, far fore, far hind, in frame 16
def big(a):     # only the figure itself
    on = a[:, :, 3] > 0; seen = np.zeros(on.shape, bool); best = []
    for s in zip(*np.where(on)):
        if seen[s]: continue
        st = [s]; seen[s] = True; b = []
        while st:
            p = st.pop(); b.append(p)
            for i in (-1, 0, 1):
                for j in (-1, 0, 1):
                    q = (p[0] + i, p[1] + j)
                    if 0 <= q[0] < 256 and 0 <= q[1] < 256 and on[q] and not seen[q]: seen[q] = True; st.append(q)
        if len(b) > len(best): best = b
    r = np.zeros_like(a)
    for q in best: r[q] = a[q]
    return r
HIND = A[12][225:245, 58:83].copy()          # the near hind foot, clean in frame 12, stands still through these frames
D[229:234, 88:94][D[229:234, 88:94, :3].min(2) > 120] = D[231, 86]
for k in range(12, 17):
    a = big(A[k]); near = np.zeros((256, 256), bool); put = []
    for x0, y0, x1, y1 in FEET:
        T = D[y0:y1, x0:x1].astype(int)
        dy, dx = min(((dy, dx) for dy in range(-4, 5) for dx in range(-8, 9)), key=lambda q: np.abs(A[k][y0 + q[0]:y1 + q[0], x0 + q[1]:x1 + q[1]].astype(int) - T).sum())
        put.append((x0 + dx, y0 + dy, D[y0:y1, x0:x1])); near[y0 + dy - 3:y1 + dy + 4, x0 + dx - 14:x0 + dx] = True; near[y0 + dy - 3:y1 + dy + 4, x1 + dx:x1 + dx + 10] = True; near[y0 + dy + 2:y1 + dy + 4, x0 + dx:x1 + dx] = True
    a[near & (a[:, :, :3].min(2) > 95)] = 0                     # dust touching the feet: pale and near the ground
    a[229:, 113:138] = 0; a[243:, :138] = 0; a[245:, 192:] = 0; a[245:, 173:193] = 0   # chips under the belly, behind the heel, before the trunk
    a[225:245, 58:83] = HIND; a[225:, 83] = 0
    for x, y, f in put: m = f[:, :, 3] > 0; b = a[y:y + f.shape[0], x:x + f.shape[1]]; b[f.shape[0] // 2:] = f[f.shape[0] // 2:] if x > 160 else np.where(m[f.shape[0] // 2:, :, None], f[f.shape[0] // 2:], b[f.shape[0] // 2:]); b[m] = f[m]
    t = a[225:240, 200:222]; c = t[:, :, :3].min(2) > 200; t[c] = a[232, 198]
    a[250:] = 0; w = a[228:238, 138:146]; w[(w[:, :, :3].min(2) > 170) & (w[:, :, 3] > 0)] = a[233, 150]
    for y in range(224, 240):                                    # pinholes that leaves in the fore leg
        for x in range(150, 168):
            if not a[y, x, 3] and a[y, x - 1, 3]: a[y, x] = a[y, x - 1]
    A[k] = big(a)
for k, a in enumerate(A): Image.fromarray(a).save(f"{out}/frame_{k:03d}.png")
