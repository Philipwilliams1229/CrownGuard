#!/usr/bin/env python3
"""Takes the painted motion streaks beside the axe out of attack frame 6 (run once, after jarl-fill.py, from the repo root)."""
import numpy as np
from PIL import Image, ImageDraw
p = "art/hordes/rime/frames/rimejarl/attack/south-east/frame_006.png"; a = np.array(Image.open(p)); o = a.copy()
m = Image.new("1", (256, 256)); d = ImageDraw.Draw(m)
for q in ([(80,153),(86,153),(91,176),(84,176)], [(86,163),(91,163),(95,175),(95,187),(99,192),(92,192)], [(92,162),(100,162),(99,176),(95,176)], [(95,187),(105,193),(113,195),(126,212),(124,218),(112,212)]): d.polygon(q, fill=1)
c = a[:, :, :3].astype(int); hot = np.array(m) & (c.min(2) > 118) & (a[:, :, 3] > 0)
for y, x in zip(*np.where(hot)):
    for s in (3, 4, 5, 6, 7, 8):
        if not hot[y, x - s] and o[y, x - s, :3].min() < 110: a[y, x] = o[y, x - s]; break
Image.fromarray(a).save(p); print(int(hot.sum()), "pixels")
