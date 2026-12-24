#!/usr/bin/env python3
"""The Keening Widow's scream from behind: PixelLab spread her veil as one flat sheet, so its folds are painted here, fanning out from
her shoulders to the torn hem and swaying a little from frame to frame. From orig/wail/north (raw) into orig-soft/wail/north; then run
scripts/crisp-foe.py widow and scripts/build-hollow-horde.sh.   python3 art/hordes/hollow/scripts/widow-wail-back.py"""
import math, shutil
from pathlib import Path
import numpy as np
from PIL import Image
F = Path(__file__).resolve().parents[1] / "frames/widow"; RAW = F / "orig/wail/north"; OUT = F / "orig-soft/wail/north"
if not RAW.exists(): shutil.copytree(OUT, RAW)
DARK, BASE, LIT = (41, 29, 57), (65, 42, 78), (92, 58, 104)
FOLDS = [(-78, .30), (-60, .16), (-43, .34), (-27, .20), (-11, .42), (6, .26), (21, .38), (38, .18), (54, .32), (72, .22)]   # degrees from straight down, where each starts
for p in sorted(RAW.glob("*.png")):
    n = int(p.stem[-3:]); a = np.array(Image.open(p).convert("RGBA"))
    if n >= 5:
        r, g, b = (a[..., i].astype(int) for i in range(3)); L = .3 * r + .59 * g + .11 * b
        veil = (a[..., 3] > 0) & (r > g + 9) & (L > 27) & (L < 88); ys, xs = np.where(veil)
        cx = 38; top = min(y for y, x in zip(ys, xs) if abs(x - cx) < 5); ox, oy = cx, top + 7; hem = max(ys)
        for y, x in zip(ys, xs):
            if y < oy + 1: continue                                   # her head and the arms' upper edge stay as drawn
            d = math.hypot(x - ox, y - oy); th = math.degrees(math.atan2(x - ox, y - oy)); reach = min(1, d / (hem - oy)); c = BASE
            for k, (deg, start) in enumerate(FOLDS):
                if reach < start: continue
                bend = 5 * math.sin(d / 7 + k * 1.9 + (n - 5) * .8) * reach; off = (th - deg - bend) * math.pi / 180 * d       # px off the fold's line
                w = .6 + 1.1 * reach
                if abs(off) < w: c = DARK; break
                if -w - 1.3 - .6 * reach < off <= -w and reach > start + .12: c = LIT
            a[y, x, :3] = c
        if n == 5: a[15:17, 34:42] = 0; a[17, 36:42] = (15, 17, 34, 255)      # a stray knob on the hood in the first flung frame
    Image.fromarray(a).save(OUT / p.name)
