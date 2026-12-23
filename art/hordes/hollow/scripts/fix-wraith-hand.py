#!/usr/bin/env python3
"""wraith-r2-2b-fix -> -hand: try 1b's splayed clawed hand grafted on (owner: "make it more like 1b").
   Its greys are mapped by brightness onto 2b's own pale hand ramp so the arm and hand match.
   python3 scripts/fix-wraith-hand.py [dx dy]"""
import sys
from PIL import Image
R = "/home/user/CrownGuard/art/hordes/hollow/pass1"
dx, dy = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (2, 5)
dst = Image.open(f"{R}/wraith-r2-2b-fix.png").convert("RGBA"); D = dst.load()
src = Image.open(f"{R}/wraith-r2-1b.png").convert("RGBA"); S = src.load()
lum = lambda p: 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]
# 2b's own hand: clear it (the pale pixels right of the sleeve and their outline)
for y in range(15, 25):
    for x in range(31, 40):
        D[x, y] = (0, 0, 0, 0)
RAMP = [(0x0c, 0x0d, 0x1c), (0x2a, 0x57, 0x50), (0x7b, 0x86, 0x86), (0x89, 0x9d, 0x9a), (0x92, 0xb3, 0x9f), (0xb8, 0xcc, 0xbe)]
# 1b's hand: the box right of its hood (x 29..41, y 3..18)
for y in range(3, 19):
    for x in range(29, 42):
        p = S[x, y]
        if p[3] < 128: continue
        l = lum(p)
        c = RAMP[0] if l < 40 else RAMP[min(5, 1 + int((l - 40) / 28))]
        tx, ty = x + dx, y + dy
        if 0 <= tx < dst.width and 0 <= ty < dst.height and (D[tx, ty][3] == 0 or x >= 31):
            D[tx, ty] = c + (255,)
D[30, 23] = (0, 0, 0, 0)   # a stray speck left under the sleeve
dst.save(f"{R}/wraith-r2-2b-hand.png"); print("ok", dx, dy)
