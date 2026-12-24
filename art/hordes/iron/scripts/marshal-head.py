#!/usr/bin/env python3
"""marshal-head.py in.png out.png: Take 1's head redrawn by hand at 22 rows (owner: "its too big. But i do want this
one"). Crown and helm are the grid below, 3-4 hard steel tones; the slanted jaw is EDGE (last helm row per column)."""
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGBA"); W, H = im.size
hx = lambda s: tuple(bytes.fromhex(s)) + (255,)
PAL = {"K": hx("050505"), "o": hx("6b3a16"), "g": hx("b96d37"), "G": hx("e2962e"), "Y": hx("fac87d"), "R": hx("b91826"), "b": hx("3a1a0c"),
       "1": hx("313336"), "2": hx("494c50"), "3": hx("5f636a"), "4": hx("757b83"), "L": hx("969da4"), "e": hx("f29237"), "E": hx("ffc25a"),
       "s": hx("141416"), "S": hx("26282b"), "c": hx("650b19"), "C": hx("8d0718"), "D": hx("b91826")}
X0, Y0 = 85, 75
CROWN = """
........K......
.K..K..KRK..KK.
KoK.gK.KgK.KogK
KRKKGoKKgoKKoGK
.KoKGgKoGoKKgGK
.KgGYGKGYGoRGGK
.KgGYGGGYGGGGGK
.KbooooooooobbK""".strip("\n").split("\n")
HELM = """
.K122233344332K
.K12223KKKKKKKK
.K122233KeEEEEK
.K1222334443eeK
.K122233344443K
.K112223334443K
.K112223334443K
.K112223334443K
.K112223334443K
.K112223334443K
.K112223334443K
.K112223334443K
.K112223334443K
.K112223334443K""".strip("\n").split("\n")
EDGE = {2: 88, 3: 88, 4: 89, 5: 90, 6: 90, 7: 91, 8: 92, 9: 92, 10: 93, 11: 94, 12: 95, 13: 95}
put = lambda x, y, k: im.putpixel((x, y), PAL[k] if k else (0, 0, 0, 0))
# 1. lift the old head off: everything right of the banner's tail and the pole
for y in range(69, 88):
    for x in range(82, 106):
        if y <= 69 and x <= 86: continue
        put(x, y, None)
for y, row in {70: "44559K", 71: "KK599K", 72: "..K59K", 73: "...KK."}.items():
    for i, k in enumerate(row):
        put(81 + i, y, {"4": "K", "5": "C", "9": "D", "K": "K", ".": None}[k])
# 2. the neck: a dark scarf under the jaw, B's red collar showing behind it
for y in range(86, 97):
    for x in range(82, 101):
        c = x - X0
        top = 88 + max(0, (x - 84)) * 0.0
        if y < 88 and x < 86: put(x, y, None); continue
        put(x, y, "s")
for x in range(82, 92):
    t = 88 + (x - 82) * 0.75
    for y in range(86, 97):
        d = y - round(t)
        if x < 87 and d < 0: put(x, y, None)
        elif d == 0 and x < 87: put(x, y, "K")
        elif 0 < d <= 4 or (x >= 87 and 1 <= d <= 4): put(x, y, "KDDCc"[d] if x < 88 else "KCCcc"[d])
        elif d == 5: put(x, y, "K")
for x in range(90, 100):                                   # two scarf folds that run with the jaw
    y = EDGE.get(x - X0, 95) + 3
    if y < 97: put(x, y, "S")
# 3. crown and helm
for r, row in enumerate(CROWN):
    for c, k in enumerate(row):
        if k != ".": put(X0 + c, Y0 + r, k)
for r, row in enumerate(HELM):
    y = Y0 + len(CROWN) + r
    for c, k in enumerate(row):
        if k == ".": continue
        if c == 1:
            if y <= 88: put(X0 + c, y, "K")
        elif c >= 14:
            if y <= 95: put(X0 + c, y, "K")
        elif y <= EDGE[c]:
            put(X0 + c, y, k if y < EDGE[c] else ("L" if c > 7 else "4"))   # a lit rim along the jaw's slant
for c, y in EDGE.items():
    put(X0 + c, y + 1, "K")
    if c + 1 in EDGE and EDGE[c + 1] > y: pass
put(X0 + 13, 96, "K")
for y in range(85, 92): put(100, y, None); put(101, y, None)
im.save(sys.argv[2])
