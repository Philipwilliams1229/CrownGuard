#!/usr/bin/env python3
"""unseated-shield.py [out_root]
The Unseated Knight carries the Knight-Sergeant's shield (owner, 2026-12-24): red, steel rim, silver tower,
at his own shield's size (11 x 17), place and depth. Same idea as sergeant-shield.py, smaller drawings.
Reads the untouched frames in frames/unseated/old-shield/<clip>/<dir>/ (copied on the first run), writes the
played ones; can be rerun. No generator.
- side: the shield stands BEHIND him: his own pixels (tunic, belt, sword, helm) stay, his black round shield goes,
  the kite is drawn into what it leaves. Its width follows the old shield's swing (11 px face on .. 4 px edge on).
- toward us: one full-face kite stamped at the old shield's place, bobbing with him.
- from behind: the dark inside with its steel rim; his arm stays in front.
"""
import os, shutil, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
FR = os.path.join(HERE, "..", "frames", "unseated")
OLD = os.path.join(FR, "old-shield")
OUT = sys.argv[1] if len(sys.argv) > 1 else FR
CLIPS = {"walk/south-east": 8, "walk/south": 8, "walk/north": 8, "attack/south-east": 10}
for v in CLIPS:
    if not os.path.isdir(os.path.join(OLD, v)): shutil.copytree(os.path.join(FR, v), os.path.join(OLD, v))

C = {"#": (10, 9, 18), "R": (166, 24, 40), "r": (119, 7, 29), "d": (101, 11, 25),   # line, the army's reds
     "2": (69, 70, 79), "4": (112, 111, 115), "5": (152, 152, 152), "6": (185, 182, 180),  # his own steel
     "L": (205, 203, 202), "M": (169, 166, 164), "D": (138, 136, 136)}               # the tower's three silvers

TOWER = ["L#M#D",
         "LLMMD",
         "#LMD#",
         "dL#Dd",
         "dLMDd",
         "dL#Dd",
         "#L#D#",
         "LL#MD"]
NARROW = ["L#D", "LMD", "LMD", "dMd", "dMd", "dMd", "L#D", "L#D"]
HALF = ["L#", "LM", "LM", "dM", "dM", "dM", "L#", "L#"]

FACE = ["..#######..",
        ".#5666654#."] + ["#6RRRRRRR4#"] * 9 + [
        "#6RRRRRRr4#",
        "#5RRRRRRr4#",
        ".#5RRRRr4#.",
        "..#5RRr4#..",
        "...#5r4#...",
        "....###...."]
# side-on, the kite's top slants up away from us as the Sergeant's does; one drawing a width
SIDE = {
 11: ["......###..", "...###554#.", ".##666RRR4#", "#66RRRRRR4#"] + ["#6RRRRRRR4#"] * 7 +
     ["#6RRRRRRr4#", "#5RRRRRRr4#", ".#5RRRRr4#.", "..#5RRr4#..", "...#5r4#...", "....###...."],
 10: ["......###.", "...###554#", ".##666RRR#", "#66RRRRRR#"] + ["#6RRRRRRR#"] * 7 +
     ["#6RRRRRRr#", "#5RRRRRRr#", ".#5RRRRr#.", "..#5RRr#..", "...#54#...", "....##...."],
 9: [".....###.", "..###554#", "##666RRR#"] + ["#6RRRRRR#"] * 8 +
    ["#6RRRRRr#", "#5RRRRRr#", ".#5RRRr#.", "..#5Rr#..", "...#4#...", "....#...."],
 8: ["....###.", "..##554#", "##66RRR#"] + ["#6RRRRR#"] * 8 +
    ["#6RRRRr#", "#5RRRRr#", ".#5RRr#.", "..#5r#..", "...#4#..", "....#..."],
 7: ["...###.", ".##554#", "#66RRR#"] + ["#6RRRR#"] * 8 +
    ["#6RRRr#", "#5RRRr#", ".#5Rr#.", ".#5r#..", "..#4#..", "...#..."],
 6: ["...##.", ".##54#", "#66RR#"] + ["#6RRR#"] * 8 +
    ["#6RRr#", "#5RRr#", ".#5r#.", ".#5r#.", "..#4#.", "...#.."],
 4: [".##.", "#64#", "#6R#"] + ["#6R#"] * 8 + ["#6r#", "#5r#", "#5r#", ".#4#", ".#4#", "..#."],
}
MARK = {11: (TOWER, 3), 10: (TOWER, 3), 9: (TOWER, 3), 8: (NARROW, 3), 7: (NARROW, 3), 6: (HALF, 3), 4: (None, 0)}
MARK_TOP = 4


def rgba(ch): return C[ch] + (255,)
def dark(p): return p[3] > 0 and max(p[:3]) < 34
def cloth(p): return p[3] > 0 and p[0] >= 84 and p[0] > 1.35 * p[2]


def kite(w, mark=True):
    """the finished drawing as {(i, j): colour}"""
    d = {(i, j): ch for j, row in enumerate(SIDE[w]) for i, ch in enumerate(row) if ch != "."}
    g, x = MARK[w]
    if g and mark:
        for j, row in enumerate(g):
            for i, ch in enumerate(row): d[(x + i, MARK_TOP + j)] = ch
    return d


# ---- the side view: frame -> (his body's right line, the kite's width, its top row)
WALK = {0: (45, 11, 34), 1: (45, 10, 34), 2: (45, 8, 33), 3: (45, 7, 33), 4: (47, 4, 34), 5: (47, 6, 34),
        6: (46, 8, 33), 7: (46, 9, 33)}
ATTACK = {0: (44, 10, 30), 1: (43, 11, 29), 2: (43, 10, 29), 3: (44, 10, 30), 8: (45, 8, 32), 9: (45, 8, 32)}
# the lunge: the shield is swung back behind helm, arm and blade. (left, width, top, tower?), and the old shield's
# own pixels row by row, everything else there is him. x given from 34.
LUNGE = {4: (50, 7, 29, False, {32: (20, 20), 33: (18, 21), 34: (17, 22), 35: (19, 22), 36: (19, 22), 37: (18, 22),
                               38: (16, 22), 39: (17, 21), 40: (15, 20)}),
         5: (50, 7, 33, False, {42: (18, 21), 43: (17, 21), 44: (16, 20), 45: (15, 19), 46: (15, 18)}),
         6: (50, 7, 33, False, {42: (19, 21), 43: (17, 21), 44: (17, 20), 45: (16, 19), 46: (15, 18)}),
         7: (48, 8, 32, True, {34: (18, 20), 35: (19, 21), 36: (19, 21), 37: (16, 21), 38: (16, 21), 39: (16, 20),
                               40: (15, 20), 41: (15, 20), 42: (15, 20), 43: (14, 20), 44: (14, 19), 45: (13, 19),
                               46: (13, 18)})}


def side(im, clip, k):
    px = im.load()
    if clip == "attack" and k in LUNGE:
        x0, w, top, mark, rows = LUNGE[k]
        for y, (a, b) in rows.items():
            for x in range(34 + a, 34 + b + 1): px[x, y] = (0, 0, 0, 0)
    else:
        x0, w, top = (WALK if clip == "walk" else ATTACK)[k]; mark = True
        for y in range(top - 3, top + 18):
            last = max([x for x in range(x0 - 6, x0 + 11) if cloth(px[x, y])], default=x0 - 1)
            edge = last + 1
            while edge < last + 3 and px[edge, y][3] and not dark(px[edge, y]) and px[edge, y][0] > px[edge, y][2]: edge += 1
            edge = max(x0, edge)
            p = px[edge, y]                                 # a grey scrap of the old shield on his own outline
            if p[3] and not dark(p) and not cloth(p) and p[0] <= p[2]: px[edge, y] = rgba("#")
            for x in range(edge + 1, x0 + 14):
                if px[x, y][3] and not cloth(px[x, y]): px[x, y] = (0, 0, 0, 0)
    for (i, j), ch in kite(w, mark).items():
        if not px[x0 + i, top + j][3]: px[x0 + i, top + j] = rgba(ch)
    if clip == "attack" and k in LUNGE:                     # beside the kite's foot his dark chest stays closed
        for y, (a, b) in rows.items():
            for x in range(34 + a, x0 + w // 2):
                if not px[x, y][3]: px[x, y] = rgba("#")


FRONT_TOP = [35, 35, 34, 34, 35, 35, 34, 34]
FRONT_X = [44, 44, 44, 44, 45, 45, 45, 44]       # his whole body leans a pixel over in frames 4-6


def front(im, k):
    px = im.load(); x0, top = FRONT_X[k], FRONT_TOP[k]
    for y in range(top - 1, top + 17):
        last = max([x for x in range(38, 56) if cloth(px[x, y])], default=43)
        for x in range(max(45, last + 2), 58):
            if y >= top or x >= 48: px[x, y] = (0, 0, 0, 0)
    for j, row in enumerate(FACE):
        for i, ch in enumerate(row):
            if ch != ".": px[x0 + i, top + j] = rgba(ch)
    for j, row in enumerate(TOWER):
        for i, ch in enumerate(row): px[x0 + 3 + i, top + MARK_TOP + j] = rgba(ch)


BACK = [(23, 32), (23, 33), (23, 34), (23, 34), (24, 35), (24, 35), (24, 34), (23, 33)]
KBACK = [".########",
         "#55544###",
         "#52######"] + ["#52######"] * 7 + [
         "#42######",
         "#42######",
         ".#42#####",
         ".#42###2#",
         "..#42#2#.",
         "...#42#..",
         "....##..."]


def back(im, k):
    px = im.load(); x0, top = BACK[k]
    for y in range(top - 3, top + 20):
        j = y - top
        cape = next((x for x in range(27, 44) if cloth(px[x, y])), 32) - 1       # the cape's own dark line
        for x in range(x0 - 2, min(cape, x0 + 9)):
            i = x - x0; p = px[x, y]
            ch = KBACK[j][i] if 0 <= j < len(KBACK) and i >= 0 else "."
            arm = p[3] and not dark(p) and i >= (4 if j > 3 else 6) and j <= 12  # in front of the shield
            if arm: continue
            if ch != ".":
                if not (j < 2 and i > 5 and p[3]): px[x, y] = rgba(ch)
            elif i <= 5 or j > 12: px[x, y] = (0, 0, 0, 0)


for v, n in CLIPS.items():
    clip, view = v.split("/")
    os.makedirs(os.path.join(OUT, v), exist_ok=True)
    for k in range(n):
        im = Image.open(os.path.join(OLD, v, f"frame_{k:03d}.png")).convert("RGBA")
        if view == "south": front(im, k)
        elif view == "north": back(im, k)
        else: side(im, clip, k)
        im.save(os.path.join(OUT, v, f"frame_{k:03d}.png"))
print("unseated knight's shield ->", os.path.normpath(OUT))
