#!/usr/bin/env python3
"""wraith-r2-2b-fix -> -hand3b: try 3b's clawed hand grafted on as drawn (owner: "maybe 3b hand is what i want").
   python3 scripts/fix-wraith-hand3b.py [dx dy]"""
import sys
from PIL import Image
R = "/home/user/CrownGuard/art/hordes/hollow/pass1"
dx, dy = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (-2, 3)
dst = Image.open(f"{R}/wraith-r2-2b-fix.png").convert("RGBA"); D = dst.load()
src = Image.open(f"{R}/wraith-r2-3b.png").convert("RGBA"); S = src.load()
for y in range(15, 25):            # 2b's own small hand, off
    for x in range(31, 40):
        D[x, y] = (0, 0, 0, 0)
D[30, 23] = (0, 0, 0, 0)            # a stray speck under the sleeve
for y in range(11, 24):            # 3b's hand box
    for x in range(33, 44):
        p = S[x, y]
        if p[3] < 128: continue
        tx, ty = x + dx, y + dy
        if tx >= 31 or D[tx, ty][3] == 0:
            D[tx, ty] = p
dst.save(f"{R}/wraith-r2-2b-hand3b.png"); print("ok", dx, dy)
