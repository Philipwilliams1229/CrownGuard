#!/usr/bin/env python3
"""Crop crypt-A's head+torso and recolour orange-gold trim to verdigris -> pass1/crypt-style.png (<=34x46)."""
import colorsys
from PIL import Image
im = Image.open("pass1/crypt-A.png").convert("RGBA")
bb = im.getbbox(); x0, y0 = bb[0], bb[1]
crop = im.crop((x0, y0, x0 + 34, y0 + 46))
px = crop.load()
for y in range(crop.height):
    for x in range(crop.width):
        r, g, b, a = px[x, y]
        if a == 0: continue
        h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
        if 0.05 < h < 0.18 and s > 0.35 and v > 0.25:   # orange / gold
            nh = 0.46
            nr, ng, nb = colorsys.hsv_to_rgb(nh, min(1, s*0.85), v)
            px[x, y] = (int(nr*255), int(ng*255), int(nb*255), a)
crop.save("pass1/crypt-style.png"); print(crop.size)
