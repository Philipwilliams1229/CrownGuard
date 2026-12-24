# Clean-up after build.py: frame 10's stray cape fold (in front of him, under the hammer) goes, and the cape behind him comes
# from frame 11 (PixelLab's own pixels, laid only where frame 10 is empty). Run once after build.py: python3 fold.py
import numpy as np
from PIL import Image
from pathlib import Path
D = Path(__file__).parent.parent
a, b = (np.array(Image.open(D / f"frame_{k:03d}.png").convert("RGBA")) for k in (10, 11))
H, W = a.shape[:2]
near = lambda y, x, r=1: [(yy, xx) for yy in range(y - r, y + r + 1) for xx in range(x - r, x + r + 1) if 0 <= yy < H and 0 <= xx < W and (yy, xx) != (y, x)]
seed = tuple(a[98, 107]); fold, todo = set(), [(98, 107)]
while todo:
    p = todo.pop()
    if p in fold or tuple(a[p]) != seed: continue
    fold.add(p); todo += near(*p)
print("fold", seed, len(fold))
edge = {(y, x) for y in range(91, 108) for x in range(104, 116)} - fold
for p in fold: a[p] = 0
ink = lambda p: a[p][3] > 0 and max(a[p][:3]) < 46
gone = 1
while gone:   # its outline: ink that no longer borders any painted part
    out = [p for p in edge if ink(p) and not any(a[q][3] and not ink(q) for q in near(*p))]
    gone = len(out)
    for p in out: a[p] = 0
a[98:107, 107:118] = 0   # its tip
n = 0
for y in range(80, 118):   # the cape behind him, left of his body
    for x in range(40, 78):
        if b[y, x][3] and not a[y, x][3]: a[y, x] = b[y, x]; n += 1
print("cape", n)
Image.fromarray(a).save(D / "frame_010.png")
