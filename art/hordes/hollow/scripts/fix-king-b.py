#!/usr/bin/env python3
"""The Hollow King B's last hand touches: points on the crown's spikes (the inpaint cut them flat) and the gold dulled
toward verdigris bronze (the player's gold is bright).  python3 fix-king-b.py in.png out.png  (in = the 120 x 124 inpaint)"""
import sys, colorsys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGBA"); P = im.load(); NAVY = (20, 25, 45, 255)
for y in range(im.height):
    for x in range(im.width):
        r, g, b, a = P[x, y]
        if not a: continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if 0.07 < h < 0.17 and s > 0.5 and v > 0.25:
            h2, s2, v2 = h + 0.008, s * 0.66, v * 0.87
            P[x, y] = tuple(round(c * 255) for c in colorsys.hsv_to_rgb(h2, s2, v2)) + (a,)
G, D = (184, 152, 82, 255), (122, 100, 56, 255)
for c, n, col in [(57, 1, D), (62, 3, G), (67, 2, G), (71, 0, D)]:   # column, gold rows above y = 8, tone
    for k in range(1, n + 1):
        P[c, 8 - k] = col
        for s in (-1, 1):
            if not P[c + s, 8 - k][3]: P[c + s, 8 - k] = NAVY
    P[c, 8 - n - 1] = NAVY
bb = im.getbbox(); im = im.crop(bb); im.save(sys.argv[2]); print(im.size)
