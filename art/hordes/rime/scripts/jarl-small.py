#!/usr/bin/env python3
"""The Rime Jarl, A, with a smaller man (owner, 2026-12-24: "make him a bit smaller, like max 1.5 the size of aldric ... The mammoth can stay
big. And then just make it crispy"). The mammoth is A's own (jarl/A.png) with his rider cut away and hard tones; the rider is A's shrunk to 0.73
and redrawn crisp by PixelLab at that size (jarl/A-small-rider-raw.png).  -> jarl/A-small.png     (repo root) python3 <this>"""
import colorsys, importlib.util, sys
import numpy as np
from PIL import Image, ImageDraw
J = "art/hordes/rime/jarl/"; sys.argv = sys.argv[:1]
sp = importlib.util.spec_from_file_location("cf", "art/hordes/rime/scripts/crisp-foe.py"); cf = importlib.util.module_from_spec(sp); sp.loader.exec_module(cf)
hx = cf.hx; lum = cf.lum
cf.RAMP = {"fur": hx("14131f 35231f 5f3625 8a5234 b57a50 dcab7c"), "cream": hx("8a6f5c c9ab8c ecd9c0 fdf8ec"), "teal": hx("12303a 1d5458 28706f 3f918a"),
           "gold": hx("7a4a20 c08430 eebb52"), "steel": hx("2a2a34 5e5e68 8f9098 c4c6cc fafafa"), "skin": hx("8a4f30 bd7a4a e6ab78"), "ice": hx("58b8d8 e4f8ff")}
cf.NAMES = list(cf.RAMP); cf.LUM = [np.array([lum(c) for c in cf.RAMP[n]]) for n in cf.NAMES]
def mat(c):
    h, s, v = colorsys.rgb_to_hsv(*[x / 255 for x in c]); h *= 360; l = lum(c)
    if l < 34: return "fur"
    if 185 < h < 215 and s > .25 and l > 130: return "ice"
    if 150 < h < 205 and s > .22: return "teal"
    if s < .13: return "steel" if l < 235 else "cream"
    if l > 128 and s < .42: return "cream"
    if 30 <= h < 52 and s > .5 and l > 95: return "gold"
    return "fur"
cf.mat = mat
def crisp(im): f = cf.prep(im); return cf.paint(f, cf.tones(f))
P = lambda X, Y: (29 + (X - 212) / 6, 16 + Y / 6)      # (points read off a 6x sheet)
im = Image.open(J + "A.png").convert("RGBA")
poly = [P(*q) for q in [(200, -10), (1010, -10), (1010, 195), (880, 335), (835, 348), (800, 347), (765, 365), (735, 385), (700, 425), (665, 455), (640, 500), (603, 518), (603, 578), (522, 578), (522, 520), (380, 520), (380, 412), (215, 315)]]
def mask(p, k=4): m = Image.new("L", (240 * k, 240 * k)); ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in p], fill=255); return np.array(m.resize((240, 240), Image.BOX)) > 127
a = np.array(im); cut = mask(poly); a[cut] = 0
hole = mask([P(*q) for q in [(395, 522), (430, 497), (520, 470), (600, 452), (680, 425), (765, 362), (765, 420), (690, 520), (603, 580), (520, 580)]]) & (a[:, :, 3] == 0)
src = np.array(im); ys, xs = np.where(hole)
for y, x in zip(ys, xs):
    if y >= P(0, 520)[1] and x < P(597, 0)[0]: a[y, x] = (40, 112, 111, 255)       # the blanket, where his old boot hung
    elif x < P(520, 0)[0]: a[y, x] = src[y + 78, x - 6]     # rump fur over his back
    else: a[y, x] = src[min(239, y + 46), x + 8] if src[min(239, y + 46), x + 8][3] and mat(src[min(239, y + 46), x + 8][:3]) == "fur" else (95, 54, 37, 255)
top = [(x, ys[xs == x].min()) for x in np.unique(xs) if x < P(560, 0)[0]]
for x, y in top: a[y, x] = (20, 19, 31, 255)                                          # his back's outline
body = crisp(Image.fromarray(a)); b = np.array(body)
keep = (mask([P(*k) for k in [(607, 545), (690, 545), (692, 610), (850, 740), (825, 760), (670, 640), (612, 650)]]) & (a[:, :, 3] > 0))   # harness and eye: A's own pixels
eye = mask([P(*k) for k in [(866, 552), (904, 552), (904, 584), (866, 584)]]); keep |= eye
b[keep] = a[keep]; body = Image.fromarray(b)
r = Image.open(J + "A-small-rider-raw.png").convert("RGBA"); q = r.load()
cloth = q[27, 66][:3]
for y in range(54, 63):      # the banner's scribble -> a plain gold diamond
    for x in range(24, 35):
        if q[x, y][3]: d = abs(x - 29) + abs(y - 58); q[x, y] = ((238, 187, 82) if d in (4, 0) else cloth) + (255,)
o = body.copy(); o.alpha_composite(r, (42, 3))      # (PixelLab's own hard tones: the face needs them)
p = o.load()                 # loose single pixels off the edge go
for y in range(1, 239):
    for x in range(1, 239):
        if p[x, y][3] and sum(p[x + i, y + j][3] > 0 for i in (-1, 0, 1) for j in (-1, 0, 1)) <= 2: p[x, y] = (0, 0, 0, 0)
o.save(J + "A-small.png"); print(o.getbbox(), len(o.getcolors(99999)), "colours")
# front and back (PixelLab, brought to the side's size by hand: jarl/parts/): the beast's tones hardened the same way, the man left as drawn
for v, row in (("s", 74), ("n", 112)):
    im = Image.open(J + f"parts/A-small-{v}-soft.png").convert("RGBA"); a = np.array(im); c = np.array(crisp(im)); L_ = a[:, :, :3] @ np.array([.3, .59, .11])
    keep = np.zeros(a.shape[:2], bool); keep[:row] = True
    for y, x in zip(*np.where(a[:, :, 3] > 0)):      # the ice-blue eyes stay
        if v == "s" and 100 < y < 122 and mat(a[y, x][:3]) in ("ice", "steel"): keep[y, x] = True
    c[keep] = a[keep]
    if v == "s":     # (PixelLab drew them white from the front; the side's are ice-blue)
        for y in range(110, 113):
            for x in (*range(103, 108), *range(133, 138)):
                if c[y, x, 3] and L_[y, x] > 120 and mat(a[y, x][:3]) != "fur": c[y, x, :3] = (228, 248, 255) if L_[y, x] > 225 else (88, 184, 216)
    Image.fromarray(c).save(J + f"A-small-{v}.png")
