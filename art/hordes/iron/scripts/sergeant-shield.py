#!/usr/bin/env python3
"""sergeant-shield.py [out_root]
The Knight-Sergeant's shield (owner, 2026-12-24: "His shield emblem is all over the place. Let's make it
the tower. Like on Marshalls cloak. But silver here").

Reads the untouched frames in frames/sergeant/old-emblem/<clip>/<view>/ (copied there on the first run) and
writes the played ones, so it can be rerun. No generator.
- side walk and attack: the old "T" is wiped back to the shield's own red, then a hand-placed silver tower is
  stamped, its grid picked by how wide the red field stands in that frame, its place read from that field.
- toward us: the oval becomes the side's kite, one drawing (KITE) stamped at each frame's shield position.
- from behind: the oval back becomes a kite's back; his arm stays in front of it.
Only the shield's pixels change; every colour is one the sergeant already has.
"""
import os, shutil, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
FR = os.path.join(HERE, "..", "frames", "sergeant")
OLD = os.path.join(FR, "old-emblem")
OUT = sys.argv[1] if len(sys.argv) > 1 else FR

CLIPS = {"walk/south-east": 8, "walk/south": 8, "walk/north": 8, "attack/south-east": 12}
for v in CLIPS:
    if not os.path.isdir(os.path.join(OLD, v)):
        shutil.copytree(os.path.join(FR, v), os.path.join(OLD, v))

C = {
    "R": (166, 24, 40), "r": (119, 7, 29), "d": (101, 11, 25), "k": (35, 7, 9),  # the field, its shade, deepest red
    "#": (6, 5, 6),
    "1": (45, 48, 57), "2": (85, 90, 99), "3": (111, 116, 122), "4": (122, 128, 135),
    "5": (170, 177, 182), "6": (196, 200, 205),
    "L": (196, 200, 205), "M": (159, 167, 171), "D": (122, 128, 135),            # the tower's three silvers
}

# The tower, one grid a shield angle: L light, M middle, D shade, # dark line, "." = the red field shows.
FULL = ["L#M#D",
        "LLMMD",
        "LLMMD",
        "#LMD#",
        "dL#Dd",
        "dLMDd",
        "dLMDd",
        "dL#Dd",
        "#L#D#",
        "LL#MD"]
NARROW = ["L#D",
          "LMD",
          "LMD",
          ".M.",
          ".M.",
          ".M.",
          ".M.",
          "L#D",
          "L#D",
          "L#D"]
HALF = ["L#",
        "LM",
        "LM",
        ".M",
        ".M",
        ".M",
        ".M",
        "L#",
        "L#",
        "L#"]


def rgba(ch): return C[ch] + (255,)
def dark(p): return p[3] > 0 and max(p[:3]) < 48
def red(p): return p[3] > 0 and p[0] > 90 and p[0] > 1.9 * p[1] and p[0] > 1.9 * p[2]


def stamp(px, grid, x0, y0):
    for j, row in enumerate(grid):
        for i, ch in enumerate(row):
            if ch != ".": px[x0 + i, y0 + j] = rgba(ch)


# ---- the side view: frame -> (field's left x, field's right x, first field row, last field row, tower top)
WALK = {0: (56, 58, 32, 48, 35), 1: (55, 60, 32, 50, 35), 2: (54, 60, 32, 51, 36), 3: (54, 60, 32, 52, 37),
        4: (54, 60, 33, 51, 37), 5: (55, 59, 32, 50, 36), 6: (56, 58, 32, 50, 35), 7: (56, 57, 33, 50, 35)}
S3 = (55, 60, 31, 48, 35)                          # the attack's own shield, carried by fix-sergeant-shield.py
def carried(dx, dy): return (S3[0] + dx, S3[1] + dx, S3[2] + dy, S3[3] + dy, S3[4] + dy)
ATTACK = {0: (55, 59, 33, 49, 36), 1: (54, 60, 32, 50, 36), 2: (54, 60, 31, 49, 35), 3: S3,
          4: carried(4, 4), 5: carried(3, 3), 6: carried(3, 2), 7: carried(3, 2), 8: carried(3, 2),
          9: carried(3, 2), 10: carried(2, 1), 11: (56, 57, 33, 50, 35)}
# nicks the generator left in the shield itself: an orange crumb of the old emblem on the outline, a hole in the rim
PATCH = {("walk", 4): {(61, 44): "#", (61, 45): "#", (59, 51): "4", (59, 52): "4"}, ("attack", 3): {(59, 48): "4"}}
for _k, (_dx, _dy) in {4: (4, 4), 5: (3, 3), 6: (3, 2), 7: (3, 2), 8: (3, 2), 9: (3, 2), 10: (2, 1)}.items():
    PATCH[("attack", _k)] = {(59 + _dx, 48 + _dy): "4"}
RIM_KEPT = {("walk", 2, 49)}                       # here the last grey before the outline is the rim, not the old T


def side(im, clip, k):
    px = im.load()
    a, b, y0, y1, top = (WALK if clip == "walk" else ATTACK)[k]
    for y in range(y0, y1 + 1):
        # the field on this row: between the shield's own dark lines, found from its middle outward
        mid = next((x for x in sorted(range(a, b + 1), key=lambda x: abs(x - (a + b) / 2)) if red(px[x, y])), None)
        if mid is None:
            mid = next((x for x in range(a, b + 1) if not dark(px[x, y]) and px[x, y][3]), None)
            if mid is None: continue
        l = r = mid
        while l - 1 >= a and not dark(px[l - 1, y]): l -= 1
        while r + 1 <= b and not dark(px[r + 1, y]): r += 1
        if (clip, k, y) in RIM_KEPT: r -= 1
        for x in range(l, r + 1):
            if not red(px[x, y]) or px[x, y][1] > 45: px[x, y] = rgba("R")
        if y > 46 and red(px[r, y]) and not px[r + 1, y][3]: px[r, y] = rgba("#")   # the foot's outline, closed
    for (x, y), ch in PATCH.get((clip, k), {}).items(): px[x, y] = rgba(ch)
    w = b - a + 1
    grid = FULL if w >= 5 else NARROW if w == 3 else HALF
    stamp(px, grid, a + (w - len(grid[0])) // 2, top)


# ---- toward us: the side's kite full face, at (49, 29) in frame 0
KITE = ["..##########..",
        ".#5566666554#.",
        "#265######554#",
        "#26#RRRRRRR#4#",
        "#26#RRRRRRR#4#",
        "#26#RRRRRRR#4#",
        "#26#RRRRRRR#4#",
        "#26#RRRRRRR#4#",
        "#26#RRRRRRR#4#",
        "#26#RRRRRRR#4#",
        "#26#RRRRRRR#4#",
        "#26#RRRRRRR#4#",
        "#26#RRRRRRR#4#",
        "#26#RRRRRRR#4#",
        "#26#RRRRRRR#4#",
        "#25#RRRRRRR#4#",
        "#25#RRRRRRr#4#",
        "#25#RRRRRRr#4#",
        ".#25#RRRRr#4#.",
        ".#25#RRRRr#4#.",
        "..#25#RRr#4#..",
        "..#25#RRr#4#..",
        "...#25#r#4#...",
        "....#25#4#....",
        ".....#44#.....",
        "......##......"]
KITE_TOWER = (4 + 1, 6)
# the oval it replaces, row by row (frame 0's rows 29-54)
OVAL = [(56, 59), (54, 60), (52, 61), (51, 61), (50, 61), (49, 61), (49, 61), (49, 61)] + [(49, 62)] * 10 + \
       [(49, 61), (50, 61), (50, 61), (51, 60), (52, 60), (53, 60), (54, 59), (54, 58)]
FRONT_DY = [0, -1, -1, 0, 1, 1, 0, -1]


def front(im, k):
    px = im.load(); dy = FRONT_DY[k]
    for j, (l, r) in enumerate(OVAL):
        y = 29 + j + dy
        # left of the kite's foot his tabard shows again: its shaded red, and its own dark edge; the rest is air
        for x in range(l, r + 1):
            if KITE[j][x - 49:x - 48].strip(".") if 0 <= x - 49 < 14 else False: continue
            if x < 56 and j >= 17 and red(px[x - 1, y]):
                px[x, y] = rgba("r") if j < 21 else rgba("#")
            else:
                px[x, y] = (0, 0, 0, 0)
    if k == 2: px[54, 54] = (0, 0, 0, 0)            # a loose crumb that hung under the old oval
    stamp(px, KITE, 49, 29 + dy)
    stamp(px, FULL, 49 + KITE_TOWER[0], 29 + dy + KITE_TOWER[1])


# ---- from behind: (left edge, top row, bottom row)
BACK = [(22, 27, 53), (23, 27, 54), (23, 28, 55), (23, 28, 55), (22, 28, 54), (22, 27, 53), (23, 26, 52), (23, 27, 53)]
KBACK = [".########...",
         "#5555444####",
         "#52#########"] + ["#52#########"] * 12 + [
         "#52#########",
         "#42#########",
         "#42#########",
         ".#42#######.",
         ".#42######..",
         "..#42####2#.",
         "..#42###2#..",
         "...#42##2#..",
         "...#42#2#...",
         "....#422#...",
         ".....#2#....",
         "......#....."]
STRAIGHT = 8


def back(im, k):
    px = im.load(); x0, t, b = BACK[k]
    rows = list(KBACK)
    while len(rows) < b - t + 1: rows.insert(STRAIGHT, KBACK[STRAIGHT])
    for j, row in enumerate(rows):
        y = t + j
        edge = next((x for x in range(x0 + 6, 44) if red(px[x, y]) or (j >= 20 and px[x, y][0] > 1.3 * max(px[x, y][2], 60))), 36) - 1
        # ^ the tabard's own dark edge (its hem is orange)
        for i in range(12):
            x = x0 + i; ch = row[i]; p = px[x, y]
            shield = i <= 3 or (j <= 3 and i <= 6) or j >= 20
            if j > 4 and x >= edge: continue
            if j <= 4 and i > 6 and p[3]: continue
            if not shield and p[3] and not dark(p): continue                     # his arm, in front of the shield
            if ch != ".": px[x, y] = rgba(ch)
            elif shield: px[x, y] = (0, 0, 0, 0)


for v, n in CLIPS.items():
    clip, view = v.split("/")
    os.makedirs(os.path.join(OUT, v), exist_ok=True)
    for k in range(n):
        im = Image.open(os.path.join(OLD, v, f"frame_{k:03d}.png")).convert("RGBA")
        if view == "south": front(im, k)
        elif view == "north": back(im, k)
        else: side(im, clip, k)
        im.save(os.path.join(OUT, v, f"frame_{k:03d}.png"))
print("sergeant's shield ->", os.path.normpath(OUT))
