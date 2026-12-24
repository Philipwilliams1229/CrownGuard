#!/usr/bin/env python3
"""levy-tower.py [out_root] [--strips]
The Levy spearman's shield tower in his SIDE clips: PixelLab turned it into a sliver that read as a "1", different
every frame. Here it is one hand-placed tower, the front view's squeezed to the turned shield.

Reads the untouched frames in frames/levy/old-tower/<clip>/south-east/ (copied there on the first run) and writes
the played ones, so it can be rerun. No generator. Only the shield's red face changes, in the colours that frame has.
--strips also writes the before | after strips, pass6/levy-tower-<clip>.png (4x).
"""
import os, shutil, sys
from collections import Counter
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
FR = os.path.join(HERE, "..", "frames", "levy")
OLD = os.path.join(FR, "old-tower")
args = [a for a in sys.argv[1:] if not a.startswith("--")]
OUT = args[0] if args else FR
CLIPS = {"walk/south-east": 8, "attack/south-east": 11}
for v in CLIPS:
    if not os.path.isdir(os.path.join(OLD, v)):
        shutil.copytree(os.path.join(FR, v), os.path.join(OLD, v))

# The tower, one grid a width of the red face: L light silver, D its shaded side, # the door, "." the red shows.
GRIDS = {
    5: ["L.L.D", "LLLLD", "LLLLD", ".LLD.", ".LLD.", ".LLD.", ".LLD.", ".LLD.", ".LLD.", "LL#LD", "LL#LD"],
    4: ["L..D", "LLLD", "LLLD", ".LD.", ".LD.", ".LD.", ".LD.", "LLLD", "LLLD", "LL#D", "LL#D"],
    2: ["LD", "LD", "LD", "L.", "L.", "L.", "L.", "L.", "L.", "LD", "LD"],
}
INK = {"L": (183, 199, 204, 255), "D": (131, 146, 155, 255), "#": (0, 0, 0, 255)}    # the front view's own
# frame -> (face's left x, right x, tower's top row for an 11-row tower)
WALK = {0: (58, 62, 45), 1: (57, 61, 45), 2: (55, 59, 44), 3: (54, 58, 43), 6: (56, 59, 43), 7: (58, 61, 43)}
ATTACK = {0: (56, 59, 40), 1: (55, 59, 38), 2: (54, 58, 36), 3: (58, 59, 38), 8: (58, 62, 45), 9: (55, 59, 44),
          10: (56, 60, 45)}
# where the levelled spear and its pennant lie over the shield
SPEAR = {8: lambda x, y: 51 <= y <= 53,
         10: lambda x, y: (y == 49 and x > 58) or 50 <= y <= 53 or (y == 54 and x < 60) or (y > 55 and x < 58)}


def dark(p): return p[3] > 0 and max(p[:3]) < 48
def red(p): return p[3] > 0 and p[0] > 1.7 * max(p[1], p[2]) and p[0] >= 96


def side(im, clip, k):
    a, b, top = (WALK if clip == "walk" else ATTACK)[k]
    px = im.load()
    over = SPEAR.get(k, lambda x, y: False) if clip == "attack" else (lambda x, y: False)
    face = [(x, y) for y in range(top - 4, top + 15) for x in range(a, b + 1) if not over(x, y)]
    R = Counter(px[c] for c in face if red(px[c])).most_common(1)[0][0]
    for x, y in face:                                   # the old sliver back to the shield's own red
        if not dark(px[x, y]) and (px[x, y][1] > 45 or (x > a and top - 1 <= y <= top + 12)): px[x, y] = R
    if clip == "walk" and k == 7:                       # crumbs of the sliver that had eaten into the outline
        for y in range(top, top + 11):
            if not dark(px[62, y]): px[62, y] = px[63, y]
    for j, row in enumerate(GRIDS[b - a + 1]):
        for i, ch in enumerate(row):
            if ch != "." and not over(a + i, top + j): px[a + i, top + j] = INK[ch]


for v, n in CLIPS.items():
    clip = v.split("/")[0]
    os.makedirs(os.path.join(OUT, v), exist_ok=True)
    ims = []
    for k in range(n):
        old = Image.open(os.path.join(OLD, v, f"frame_{k:03d}.png")).convert("RGBA")
        im = old.copy()
        if k in (WALK if clip == "walk" else ATTACK): side(im, clip, k)
        im.save(os.path.join(OUT, v, f"frame_{k:03d}.png"))
        ims.append((old, im))
    if "--strips" in sys.argv:
        x0, y0, x1, y1 = (24, 13, 68, 86) if clip == "walk" else (2, 11, 96, 84)
        w, h, z = x1 - x0, y1 - y0, 4
        per = 8 if clip == "walk" else 6
        bands = (n + per - 1) // per
        sheet = Image.new("RGBA", (per * w * z, bands * 2 * (h + 2) * z), (110, 130, 90, 255))
        for k, pair in enumerate(ims):                  # each band: before above, after below
            for r, im in enumerate(pair):
                sheet.alpha_composite(im.crop((x0, y0, x1, y1)).resize((w * z, h * z), 0),
                                      (k % per * w * z, (k // per * 2 + r) * (h + 2) * z))
        sheet.save(os.path.join(HERE, "..", "pass6", f"levy-tower-{clip}.png"))
print("levy's tower ->", os.path.normpath(OUT))
