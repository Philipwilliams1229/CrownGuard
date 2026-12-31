# The Warchief's plain spear (owner, 2026-12-31: "give the warchief a plain spear without the ribbons and skull"; the skull banner is the
# Goblin King's). PixelLab drew the spear (redo/warchief-spear/still.png); this takes its head and cord and sets them on the pole he already
# holds in every frame, in place of the skull and cloth. Reads the frames with the banner from redo/warchief-spear/banner/ (kept on the first
# run) and writes frames/hobgoblin-big/, so it is safe to run again. After it: scripts/build-greenwood-horde.sh.
import glob, os, shutil
from collections import Counter
from PIL import Image
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT, KEEP = f"{HERE}/frames/hobgoblin-big", f"{HERE}/redo/warchief-spear/banner"
CLIPS = ["walk/south-east", "walk/south", "walk/north", "attack/south-east", "horn/south-east", "horn/south", "horn/north"]
for c in CLIPS:
    if not os.path.isdir(f"{KEEP}/{c}"): shutil.copytree(f"{OUT}/{c}", f"{KEEP}/{c}")
# the pole's middle at y 80 and at y 115, read off each frame (front: at y 124, the pole leans 0.06 a pixel)
SE = [(88.5, 87), (88.5, 87.3), (91.5, 91), (93.5, 92.3), (94.5, 93.5), (94.5, 93.5), (92.7, 92), (90.5, 89)]
AT = [(88.5, 87), (87.3, 86.5), (84.3, 85.3), (83, 85), (95, 91), (94, 91), (92.7, 89), (91.3, 88.5), (89.3, 88), (88.4, 87)]
S = [97, 96.5, 95.5, 96, 97.5, 98.5, 99, 99.5]
N = [(46.5, 47.5), (45.5, 46.5), (44.5, 45.5), (45.5, 46.5), (47.5, 48.5), (49.5, 50.5), (49.5, 50.5), (48.5, 48.7)]
INK = (5, 3, 4, 255)
def axis(clip, i):
    v = clip.split("/")[1]
    if clip.startswith("horn"): i = 0
    if v == "south": return lambda y: S[i] + (124 - y) * 0.06
    a, b = (AT if clip.startswith("attack") else SE if v == "south-east" else N)[i]
    return lambda y: a + (80 - y) * (a - b) / 35
def red(p): return p[3] and p[0] > 45 and p[0] > 2.1 * p[1] and p[0] > 2 * p[2] and p[1] < 60
def olive(p): return p[3] and p[1] >= p[0] * 0.8 and p[2] < p[1] * 0.55 and p[1] > 50
def dark(p): return max(p[:3]) < 34
# the spear's head and cord, stood upright: {(dx from the pole's middle, y above the cord's foot): colour}
st = Image.open(f"{HERE}/redo/warchief-spear/still.png").convert("RGBA").load()
HEAD = {}
for y in range(30, 62):
    for x in range(88, 106):
        if st[x, y][3]: HEAD[(x - 95 - round((61 - y) * 0.075), 61 - y)] = st[x, y]
TIP = {"south-east": 38, "south": 38, "north": 38}
SHAFT = [INK, (115, 64, 47, 255), (150, 96, 57, 255), (71, 35, 41, 255), INK]
def region(v, ax, x, y, fist):
    a = ax(y)
    if v == "north":
        if y < 62: return x <= a + 13
        if y < 67: return x < a + 9
        return (x <= a + 2.5 and y < fist) or (x < a - 5 and y < 108)
    if y < (65 if v == "south-east" else 67): return x > a - 17
    if v == "south" and y < 73: return x > a - 7
    if y < fist: return x >= a - 2.5
    return v == "south" and x >= a + 4 and y < 110
def work(clip):
    v = clip.split("/")[1]; fs = sorted(glob.glob(f"{KEEP}/{clip}/*.png")); ims = [Image.open(f).convert("RGBA") for f in fs]
    ban = None
    if clip.startswith("horn"):            # the banner stands still while he blows: what differs from it there is his arm or the horn
        px = [ims[k].copy().load() for k in (1, 2, 3, 14, 15)]
        ban = lambda x, y: Counter(p[x, y] for p in px).most_common(1)[0][0]
    for i, im in enumerate(ims):
        raw = im.copy().load(); p = im.load(); ax = axis(clip, i); W, H = im.size
        fist = next((y for y in range(86, 112) if any(olive(p[round(ax(y)) + d, y]) for d in (-1, 0, 1))), 95)
        if clip.startswith("horn"): fist = {"south-east": 95, "south": 98, "north": 94}[v]
        over, gone = {}, set()
        for y in range(26, 112):
            for x in range(W):
                if not p[x, y][3]: continue
                # scraps of the cloth that show on the pole's near side, and their outline
                d = (x - ax(y)) * (1 if v == "north" else -1); near = 2 < d < 9 and y < fist - 2
                scrap = near and (red(p[x, y]) or (y < 82 and d < 7 and dark(p[x, y]) and any(red(p[x + a, y + b]) for a in (-1, 0, 1) for b in (-1, 0, 1))))
                if not scrap and not region(v, ax, x, y, fist): continue
                if y >= fist and olive(p[x, y]): continue
                if ban and i not in (0, 16) and p[x, y] != ban(x, y): over[(x, y)] = p[x, y]; continue
                gone.add((x, y))
        if over and v != "north":          # the cloth stirs a little: over the pole keep only the horn (between its gold rims, row by row) and his hand
            gold = lambda c: c[0] > 170 and 90 < c[1] < 215 and c[2] < 110 and c[0] > c[2] + 90
            keep = set()
            for y in range(72, 112):
                g = [x for x in range(round(ax(y)) - 14, round(ax(y)) + 16) if raw[x, y][3] and gold(raw[x, y]) and raw[x, y] != ban(x, y)]
                for x in range(min(g) - 1, max(g) + 2) if g else ():
                    if raw[x, y][3] and ((x, y) in over or (min(g) < x < max(g) and x > ax(y) - 9)): over[(x, y)] = raw[x, y]; keep.add((x, y)); gone.discard((x, y))
            hand = {q for q, c in over.items() if olive(c) and q[1] > 72}
            keep |= {q for q in over if any((q[0] + a, q[1] + b) in hand for a in (-1, 0, 1) for b in (-1, 0, 1))}
            for q in list(over):
                if q not in keep: del over[q]; gone.add(q)
        if v == "south":                   # leave the fist its own outline
            gone = {(x, y) for x, y in gone if y < fist or not any(olive(p[x + a, y + b]) for a in (-1, 0, 1) for b in (-1, 0, 1))}
        for q in gone: p[q] = (0, 0, 0, 0)
        new = set()
        def put(x, y, c):
            if (x, y) not in over: p[x, y] = c; new.add((x, y))
        foot = TIP[v] + 29
        for y in range(foot - 2, fist):
            m = round(ax(y))
            for k, c in enumerate(SHAFT): put(m - 2 + k, y, c)
        for (dx, up), c in HEAD.items():
            y = foot - up; put(round(ax(y)) + dx, y, c)
        # a cut edge gets its one-pixel line back; loose dark crumbs of the cloth's own outline go
        for x, y in gone:
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + a, y + b)
                if q in gone or q in new or not p[q][3] or p[x, y][3]: continue
                if not dark(p[q]): p[q] = INK
        for _ in range(4):                 # one-pixel whiskers left where an outline was cut
            for y in range(28, 114):
                for x in range(2, W - 2):
                    if not p[x, y][3] or (x, y) in new or (x, y) in over: continue
                    if not any((x + a, y + b) in gone for a in (-1, 0, 1) for b in (-1, 0, 1)): continue
                    if sum(1 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if p[x + a, y + b][3]) <= 1: p[x, y] = (0, 0, 0, 0); gone.add((x, y))
        for x, y in list(gone):            # pinholes in the horn's rim
            if not p[x, y][3] and all(p[x + a * k, y + b * k][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) for k in ((1,) if p[x + a, y + b][3] else (2,))) and over: p[x, y] = raw[x, y]
        seen = set(); parts = []
        for y in range(H):
            for x in range(W):
                if p[x, y][3] and (x, y) not in seen:
                    st_, part = [(x, y)], []; seen.add((x, y))
                    while st_:
                        cx, cy = st_.pop(); part.append((cx, cy))
                        for a in (-1, 0, 1):
                            for b in (-1, 0, 1):
                                q = (cx + a, cy + b)
                                if 0 <= q[0] < W and 0 <= q[1] < H and q not in seen and p[q][3]: seen.add(q); st_.append(q)
                    parts.append(part)
        parts.sort(key=len)
        for part in parts[:-1]:
            if len(part) < 40:
                for q in part: p[q] = (0, 0, 0, 0)
            else: print("loose piece", clip, i, len(part))
        im.save(f"{OUT}/{clip}/{os.path.basename(fs[i])}")
for c in CLIPS: work(c)
print("done")
