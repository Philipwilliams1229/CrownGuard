#!/usr/bin/env python3
"""unseated-feather.py: takes the stray orange feather off the Unseated Knight's helm, front and back (owner: "What is that
orange thing sticking out of his head"). Reads frames/unseated/old-feather/<view>, writes walk/<view>. Only the plume stays."""
import glob, os
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frames", "unseated")
INK, RED, SHADE, NONE = (14, 14, 31, 255), (101, 11, 25, 255), (49, 21, 35, 255), (0, 0, 0, 0)
warm = lambda p: p[3] > 127 and p[0] > 110 and p[1] > 60 and p[0] - p[2] > 60
red = lambda p: p[3] > 127 and p[0] > 60 and p[1] < 53 and p[0] - p[2] > 45
for v in ("south", "north"):
    for f in sorted(glob.glob(f"{D}/old-feather/{v}/frame_*.png")):
        im = Image.open(f).convert("RGBA"); W, H = im.size; t = im.getbbox()[1]
        g = lambda x, y: im.getpixel((x, y)); put = lambda x, y, c: im.putpixel((x, y), c)
        if v == "south":
            c = next(x for x in range(W) if warm(g(x, t + 5)))         # the warm pixel under the plume
            for y in range(t, t + 7):
                keep = c + 3 if y < t + 5 else c + 1 if y == t + 5 else c + 2
                for x in range(keep + 1, W): put(x, y, NONE)
            for y in range(t, t + 5):
                if warm(g(c + 3, y)) : put(c + 3, y, INK)
                if warm(g(c + 2, y)) and g(c + 2, y)[1] > 90: put(c + 2, y, RED)
            put(c + 3, t + 4, INK); put(c, t + 5, SHADE); put(c + 2, t + 6, INK)
        else:
            L = {}
            for y in range(t + 1, t + 8):
                x = next(x for x in range(1, W) if red(g(x, y)))
                L[y] = x - 1
                put(x - 1, y, INK)
                for k in range(0, x - 1): put(k, y, NONE)
            y = t + 5
            if L[y] > L[y - 1]: put(L[y] - 1, y, INK); put(L[y], y, RED)
        im.save(f"{D}/walk/{v}/{os.path.basename(f)}")
