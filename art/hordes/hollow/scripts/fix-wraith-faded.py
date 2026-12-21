#!/usr/bin/env python3
"""wraith-r2-3b: the purple washed out toward grey (owner liked A's 'faded purple'). Teal, bone, outline kept.
  python3 scripts/fix-wraith-faded.py [amount=0.45]"""
import sys, colorsys
from PIL import Image
R = "/home/user/CrownGuard/art/hordes/hollow/pass1"
k = float(sys.argv[1]) if len(sys.argv) > 1 else 0.45
im = Image.open(f"{R}/wraith-r2-3b.png").convert("RGBA"); P = im.load(); n = 0
for y in range(im.height):
    for x in range(im.width):
        r, g, b, a = P[x, y]
        if not a: continue
        h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        if 0.68 < h < 0.92 and s > 0.15 and l > 0.12:   # purples / violets only
            s2 = s * (1 - k); l2 = l + (0.5 - l) * k * 0.25
            r2, g2, b2 = colorsys.hls_to_rgb(h, l2, s2)
            P[x, y] = (round(r2 * 255), round(g2 * 255), round(b2 * 255), a); n += 1
im.save(f"{R}/wraith-r2-3b-faded.png"); print("ok", n)
