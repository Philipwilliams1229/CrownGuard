#!/usr/bin/env python3
"""The big frost giant's far (left) leg: PixelLab gave him a foot with no ankle ("his left foot is kinda effed up"). Built from
his own near leg: the fur wrap and foot, moved back and shaded, behind the kilt's front.  giant-far-leg.py <in> <out>"""
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGBA"); p = im.load(); src = im.copy(); s = src.load()
DX, DY = 24, -8
lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
near = {(x, y) for y in range(109, 136) for x in range(39, 68) if s[x, y][3] and not (x > 63 and y < 119) and not (x > 61 and y < 113)}
# the near leg and everything in front keeps its place; the old far foot and the rag of hem above it go
front = lambda x, y: (x, y) in near or y < 104 or (y - 95) < (75.5 - abs(x - 75.5)) * 0 + max(0, 12 - abs(x - 76) * 0.95)
for y in range(104, 130):
    for x in range(62, 95):
        if (x, y) in near or x > 84 and y < 113: continue
        if front(x, y): continue
        p[x, y] = (0, 0, 0, 0)
def shade(c):
    if lum(c) < 40: return c
    k = 0.8; return (int(c[0] * k), int(c[1] * k), int(c[2] * k + 6), 255)
for (x, y) in near:
    X, Y = x + DX, y + DY
    if (X, Y) in near or p[X, Y][3] and (front(X, Y) or X > 84 and Y < 113): continue
    p[X, Y] = shade(s[x, y])
# between the legs it is dark (the back of the kilt in shade), and the near leg keeps its line there
NAVY = (12, 14, 36, 255); DARK = (46, 28, 30, 255)
for y in range(103, 119):
    row = [x for x in range(56, 80) if p[x, y][3]]
    for x in range(58, 72):
        if p[x, y][3] == 0 and any(q < x for q in row) and any(q > x for q in row): p[x, y] = NAVY if p[x - 1, y][:3] != NAVY[:3] and p[x - 1, y] != DARK else DARK
# stray outline crumbs: keep only the one connected figure
seen = set(); st = [(60, 60)]
while st:
    c = st.pop()
    if c in seen or not (0 <= c[0] < im.width and 0 <= c[1] < im.height) or not p[c][3]: continue
    seen.add(c); st += [(c[0] + 1, c[1]), (c[0] - 1, c[1]), (c[0], c[1] + 1), (c[0], c[1] - 1)]
for y in range(im.height):
    for x in range(im.width):
        if p[x, y][3] and ((x, y) not in seen or 107 <= y <= 114 and 86 <= x <= 93 and lum(p[x, y]) < 60 and sum(p[x + i, y + j][3] > 0 for i in (-1, 0, 1) for j in (-1, 0, 1)) < 6): p[x, y] = (0, 0, 0, 0)
im.save(sys.argv[2])
