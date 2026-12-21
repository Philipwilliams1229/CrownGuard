"""Frost Giant A: the wrist cuffs recoloured from brown leather to steel (owner, 2026-12-21:
"make the cuffs more obviously steel"). Only warm (brown / tan) pixels inside the two cuff boxes
change; dark outline pixels are kept. A cool grey ramp by brightness, the cuff's top row lit.
usage: python3 fix-giant-cuffs.py [src] [out]"""
import sys, colorsys
from PIL import Image
here = sys.path[0] + "/../pass1/"
src = sys.argv[1] if len(sys.argv) > 1 else here + "frostgiant-A.png"
out = sys.argv[2] if len(sys.argv) > 2 else here + "frostgiant-A-fix.png"
im = Image.open(src).convert("RGBA"); p = im.load()
BOXES = [(11, 40, 23, 52), (45, 33, 59, 43)]  # x0, y0, x1, y1 (exclusive): far wrist, near wrist
RAMP = [(0x3c, 0x42, 0x50), (0x6e, 0x76, 0x84), (0x9e, 0xa7, 0xb4), (0xcd, 0xd4, 0xdc), (0xf4, 0xf7, 0xfa)]
def warm(c):
    r, g, b, a = c
    if a == 0: return False
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    h *= 360
    if v > 0.16 and s > 0.12 and (h < 60 or h > 290): return True   # brown / tan leather
    return 0.15 < v < 0.5 and s > 0.15 and 245 <= h <= 290           # the leather's plum shade (skin is h 220-235)
changed = set()
for x0, y0, x1, y1 in BOXES:
    for y in range(y0, y1):
        for x in range(x0, x1):
            c = p[x, y]
            if not warm(c): continue
            v = max(c[:3]) / 255
            i = 1 if v < 0.36 else 2 if v < 0.6 else 3   # one step lighter than the leather: steel reads bright
            p[x, y] = RAMP[i] + (255,); changed.add((x, y))
# a bright rim on the top pixel of each column of the cuff
for x in {x for x, _ in changed}:
    ys = sorted(y for xx, y in changed if xx == x)
    p[x, ys[0]] = RAMP[4] + (255,)
    if len(ys) > 2: p[x, ys[-1]] = RAMP[0] + (255,)   # shaded lower edge
im.save(out)
print(len(changed), "pixels changed ->", out)
