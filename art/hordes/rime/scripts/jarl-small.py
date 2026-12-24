#!/usr/bin/env python3
"""The Rime Jarl, A, with a smaller man (owner, 2026-12-24: "make him a bit smaller, like max 1.5 the size of aldric ... The mammoth can stay
big. And then just make it crispy"). The mammoth is A's own (jarl/A.png) with his rider cut away and hard tones; the rider is A's shrunk to 0.73
and redrawn crisp by PixelLab at that size (jarl/A-small-rider-raw.png).  -> jarl/A-small.png     (repo root) python3 <this>"""
import sys
import numpy as np
from PIL import Image, ImageDraw
J = "art/hordes/rime/jarl/"; sys.path.insert(0, "art/hordes/rime/scripts"); from jarl_kit import cf, mat, hx, lum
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
o.alpha_composite(Image.open(J + "parts/tail-side.png"))      # his tail (PixelLab drew it in the first walk; the still had none)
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
# ---- small matters settled before animating (2026-12-24) ----
H = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
F = Image.open(J + "A-small-s.png").convert("RGBA"); N = Image.open(J + "A-small-n.png").convert("RGBA"); f = F.load(); n = N.load()
# back: the front's axe mirrored (its steel and glint), its whites on the mantle and horns, its steel on the helmet
for y in range(38, 74):
    for x in range(60, 93): n[x, y] = (0, 0, 0, 0)
for y in range(30, 60):
    for x in range(136, 167):
        if f[x, y][3] and not (y > 52 and not 142 <= x <= 149): n[231 - x, y + 14] = f[x, y]
WHITE = {"f1e6c7": "f7f6f4", "c4a16f": "ccab8c", "a57443": "bb9474", "8b5b3a": "907459", "7d4c30": "6b6561"}
hexs = lambda c: "%02x%02x%02x" % c[:3]
old = N.copy().load()
for y in range(50, 90):
    for x in range(93, 133):
        c = hexs(old[x, y]) if old[x, y][3] else None
        if c in WHITE and y < 84: n[x, y] = H(WHITE[c])
        if c == "f1e6c7":
            low = old[x, y + 1][3] and hexs(old[x, y + 1]) != "f1e6c7"; n[x, y] = H("edd9c0" if low or x > 124 else "fefefe" if (x * 3 + y) % 11 < 3 and x < 116 else "f7f6f4")
helm = [(x, y) for y in range(50, 68) for x in range(96, 122) if old[x, y][3] and hexs(old[x, y]) in ("747474", "393939")]
hx0, hx1 = min(p[0] for p in helm), max(p[0] for p in helm); hy0, hy1 = min(p[1] for p in helm), max(p[1] for p in helm)
for x, y in helm:
    u, v = (x - hx0) / (hx1 - hx0), (y - hy0) / (hy1 - hy0)
    if hexs(old[x, y]) == "393939": n[x, y] = H("a9aaaa" if v < .55 and x % 3 == hx0 % 3 else "6b6561")
    else: n[x, y] = H("544e4c" if v > .86 else "ebebeb" if .14 < u < .3 and .3 < v < .5 else "a9aaaa" if u < .36 and v < .66 else "92908d" if u < .5 or v < .3 else "7f7e7e" if u < .8 else "6b6561")
# back: an ordinary tail with a hanging tuft of dark strands
for y in range(143, 184):
    for x in range(113, 128): n[x, y] = old[x - 15 if x < 120 else x + 9, y]
D, d1, d2, d3, d4 = (H(c) for c in ("14131f", "35231f", "5f3625", "8a5234", "b57a50"))
for y in range(144, 199):
    t = (y - 144) / 54; cx = 120 + round(1.6 * np.sin(t * 2.6))
    if y < 182: w = [(-2, D), (-1, d4 if y % 5 else d3), (0, d3), (1, d2), (2, D)] if y > 146 else [(-1, d4), (0, d3), (1, d2)]
    else:
        k = y - 182; r = (1, 2, 3, 3, 4, 4, 4, 4, 3, 3, 3, 2, 2, 1, 1, 1, 0)[k]; w = [(-r - 1, D)] + [(i, (d4, d1, d2, D)[(i + 8 - k // 6) % 4]) for i in range(-r, r + 1)] + [(r + 1, D)]
    for i, c in w: n[cx + i, y] = c
for i, c in ((0, D),): n[121, 199] = c
N.save(J + "A-small-n.png")
# front: the trunk ends in a curled lip, lit along its edge
LIP = ["   ####    ", "  #hhhm#   ", " #hmmmmm#  ", " #hmmmmmm# ", " #mmm#kkm# ", " #mmm##km# ", " #dmmmmm#  ", "  #dddd#   ", "   ####    "]
for j, r in enumerate(LIP):
    for i, c in enumerate(r):
        if c != " ": f[131 + i, 181 + j] = {"#": D, "h": H("dcab7c"), "m": d4, "d": d2, "k": H("dcab7c")}[c]
for x in range(114, 134):      # and a lighter edge along its underside
    col = [y for y in range(176, 200) if f[x, y][3] and hexs(f[x, y]) == "14131f" and hexs(f[x, y - 1]) != "14131f"]
    if col and hexs(f[x, col[0] - 1]) in ("35231f", "5f3625", "8a5234"): f[x, col[0] - 1] = d4
F.save(J + "A-small-s.png")
