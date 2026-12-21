#!/usr/bin/env python3
"""colormap2.py <orig.png> <final.png> <dir-or-png> [...]  (in place)
Pair each colour of the original rotation with the colour at the same pixel of the final picture (the most common
pairing wins), then map every pixel of the given frames to the nearest original colour's partner."""
import sys, glob, os
from collections import Counter, defaultdict
from PIL import Image
o = Image.open(sys.argv[1]).convert("RGBA"); f = Image.open(sys.argv[2]).convert("RGBA")
assert o.size == f.size
O, F = o.load(), f.load(); pairs = defaultdict(Counter)
for y in range(o.height):
    for x in range(o.width):
        if O[x, y][3] and F[x, y][3]: pairs[O[x, y][:3]][F[x, y][:3]] += 1
cmap = {k: v.most_common(1)[0][0] for k, v in pairs.items()}
keys = list(cmap); cache = {}
def m(c):
    if c not in cache:
        cache[c] = cmap[min(keys, key=lambda k: sum((a-b)**2 for a, b in zip(k, c)))]
    return cache[c]
files = []
for a in sys.argv[3:]:
    files += sorted(glob.glob(a + "/frame_*.png")) if os.path.isdir(a) else [a]
for fn in files:
    im = Image.open(fn).convert("RGBA"); P = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = P[x, y]
            if p[3]: P[x, y] = m(p[:3]) + (p[3],)
    im.save(fn)
print("ok", len(cmap), "colours,", len(files), "files")
