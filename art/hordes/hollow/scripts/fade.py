#!/usr/bin/env python3
"""Fade the purple of every frame in the given dirs, the same formula as fix-wraith-2b.py / fix-ghast-b.py.
python3 fade.py <k> <dir> [dir...]  (in place; originals must be kept by the caller in frames/<foe>/orig/)"""
import sys, glob, colorsys
from PIL import Image
k = float(sys.argv[1])
for d in sys.argv[2:]:
    for f in sorted(glob.glob(d + "/frame_*.png")):
        im = Image.open(f).convert("RGBA"); P = im.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b, a = P[x, y]
                if not a: continue
                h, l, s = colorsys.rgb_to_hls(r/255, g/255, b/255)
                if 0.68 < h < 0.92 and s > 0.15 and l > 0.12:
                    r2, g2, b2 = colorsys.hls_to_rgb(h, l + (0.5 - l)*k*0.25, s*(1 - k))
                    P[x, y] = (round(r2*255), round(g2*255), round(b2*255), a)
        im.save(f)
print("ok")
