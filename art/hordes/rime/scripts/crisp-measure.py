#!/usr/bin/env python3
"""How smooth is a figure? The share of its colour steps (neighbouring pixels of different colour) under 14 of brightness apart,
and its lone pixels. Aldric and the thrall ~16%, a foe that reads "too smooth" ~28%.   crisp-measure.py <png or folder> ..."""
import sys, glob, os
import numpy as np
from PIL import Image
def measure(f):
    a = np.array(Image.open(f).convert("RGBA")).astype(int); L = a[:, :, :3] @ np.array([.3, .59, .11]); on = a[:, :, 3] > 0; soft = n = 0
    same = np.zeros(on.shape, int)
    for dy, dx in ((0, 1), (1, 0)):
        A = a[:a.shape[0] - dy, :a.shape[1] - dx, :3]; B = a[dy:, dx:, :3]; o = on[:a.shape[0] - dy, :a.shape[1] - dx] & on[dy:, dx:]
        d = (A != B).any(2) & o; dl = np.abs(L[:a.shape[0] - dy, :a.shape[1] - dx] - L[dy:, dx:]); n += d.sum(); soft += (d & (dl < 14)).sum()
        e = (~(A != B).any(2)) & o; same[:a.shape[0] - dy, :a.shape[1] - dx] += e; same[dy:, dx:] += e
    return 100 * soft / n, 100 * ((same == 0) & on).sum() / on.sum(), len({tuple(c) for c in a[on][:, :3]})
if __name__ == "__main__":
    for p in sys.argv[1:]:
        fs = sorted(glob.glob(p + "/*.png")) if os.path.isdir(p) else [p]; m = np.mean([measure(f) for f in fs], 0)
        print(f"{p}: soft {m[0]:.0f}%  lone {m[1]:.0f}%  colours {m[2]:.0f}")
