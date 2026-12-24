#!/usr/bin/env python3
"""The big frost giant with his far lower leg redrawn by PixelLab (leg/frostgiant-leg-still.png), the clips that show it: leg/walk (8 frames, 1200 ms) and
leg/attack (the stomp, 12 frames, 1200 ms), on today's 200 x 200 canvas and in today's play order. NOT WIRED. Cleaning only, as giant-big-clean.py does it:
loose specks, the extra white knuckle on the club's butt. Also leg/compare.gif, today | new.     (repo root)"""
import os, re
import numpy as np
from PIL import Image
R = "art/hordes/rime/"; src = open(R + "scripts/giant-big-clean.py").read(); G = {"__file__": R + "scripts/x.py"}; exec(src[:src.index("for (clip, d), O in ORDER.items():")], G)
def solid(p): a = np.array(Image.open(p).convert("RGBA")); a[a[:, :, 3] < 128] = 0; a[a[:, :, 3] > 0, 3] = 255; return a
def out(clip, fs):
    os.makedirs(R + "leg/" + clip, exist_ok=True)
    for n, a in enumerate(fs):
        G["specks"](a, 12); im = Image.fromarray(a)
        if im.width == 152: c = Image.new("RGBA", (200, 200)); c.paste(im, (24, 40)); im = c
        im.save(f"{R}leg/{clip}/frame_{n:03d}.png"); fs[n] = im
    return fs
W = out("walk", [solid(f"{R}leg/orig/walk-{c}/frame_{i:03d}.png") for c, i in (("a", 1), ("a", 3), ("a", 5), ("a", 7), ("a", 8), ("b", 4), ("b", 5), ("b", 7))])
from PIL import ImageDraw
# the white knuckle PixelLab puts on the club's butt only while it is up (he has none at rest): off, and the cut end outlined
KNOB = {1: ((100, 95), [(11,15),(20,15),(20,20),(26,20),(26,18),(31,19),(31,29),(11,29)]), 2: ((110, 40), [(23,25),(33,24),(33,42),(16,42),(16,32),(23,32)]),
        3: ((105, 35), [(20,11),(31,11),(31,31),(18,31),(18,23),(20,21)]), 4: ((105, 35), [(20,11),(31,11),(31,31),(18,31),(18,23),(20,21)]), 5: ((115, 40), [(17,19),(20,15),(28,15),(28,34),(13,34),(13,24),(17,24)])}
S = []
for i in (0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12):
    a = solid(f"{R}leg/orig/stomp/frame_{i:03d}.png")
    if i in KNOB:
        (ox, oy), q = KNOB[i]; m = Image.new("1", (200, 200)); ImageDraw.Draw(m).polygon([(x + ox, y + oy) for x, y in q], fill=1, outline=1); m = np.array(m)
        t = (a[:, :, 3] > 0) & (a[:, :, 0].astype(int) - a[:, :, 2] > 40) & (a[:, :, :3].mean(2) > 90); a[m & ~t] = 0
        n = np.zeros_like(t); near = np.zeros_like(m); ys, xs = np.where(m); near[ys.min() - 8:ys.max() + 1, xs.min():xs.max() + 1] = True; T = t & near; n[1:] |= T[:-1]; n[:-1] |= T[1:]; n[:, 1:] |= T[:, :-1]; n[:, :-1] |= T[:, 1:]; a[n & (a[:, :, 3] == 0)] = G["NAVY"]
    S.append(a)
S = out("attack", S); old = lambda c, n: [Image.open(f"{R}frames/frostgiant/{c}/south-east/frame_{k:03d}.png").convert("RGBA") for k in range(n)]
OW, OS = old("walk", 8), old("attack", 12); fr, ms = [], []
def add(l, r, t):
    o = Image.new("RGBA", (400, 176), (187, 200, 214, 255)); o.alpha_composite(l.crop((0, 14, 200, 190))); o.alpha_composite(r.crop((0, 14, 200, 190)), (200, 0)); fr.append(o.convert("RGB").resize((1200, 528), 0)); ms.append(t)
for _ in range(2):
    for k in range(8): add(OW[k], W[k], 150)
for k in range(12): add(OS[k], S[k], 100)
fr[0].save(R + "leg/compare.gif", save_all=True, append_images=fr[1:], duration=ms, loop=0)
w = Image.new("RGB", (150 * 8, 128 * 5), (125, 176, 86))
for r, row in enumerate((OW, W, OS[:8], S[:8], S[8:])):
    for k, f in enumerate(row): c = f.crop((38, 50 if r < 2 else 48, 188, 178)); w.paste(c, (k * 150, r * 128), c)
w.resize((1800, 960), 0).save(R + "leg/compare.png")
