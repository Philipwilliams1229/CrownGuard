#!/usr/bin/env python3
"""The Goblin Slinger throws in three views, standing and as he walks (owner, 2026-12-23: a foe who doesn't stop for his shot
keeps walking). From the approved side throw (attack/south-east) and PixelLab's front / back throws (orig/throw):
  attack/south, attack/north      the standing throws, flying stones and swooshes taken out, 11 frames, loose at 6 (as the side)
  shootWalk/{south-east,south,north}  21 frames, loose at 12 (the same 0.6): the throw's upper body on the approved walk's sack, hips
                                  and legs, placed by the sack's stones; one and a half strides, the walk's own cadence."""
import glob
from pathlib import Path
from PIL import Image, ImageDraw
F = Path(__file__).resolve().parents[1] / "frames/slinger"
load = lambda d: [Image.open(f).convert("RGBA") for f in sorted(glob.glob(str(F / d / "frame_*.png")))]
ORDER = [0, 1, 2, 3, 4, 4, 6, 8, 10, 11, 12]   # frame 5 (the swoosh) is left out; the loose is 6
def save(ims, d):
    p = F / d; p.mkdir(parents=True, exist_ok=True)
    for i, im in enumerate(ims): im.save(p / f"frame_{i:03d}.png")
def pieces(im):
    q, seen, out = im.load(), set(), []
    for y in range(im.height):
        for x in range(im.width):
            if (x, y) in seen or q[x, y][3] < 128: continue
            st, c = [(x, y)], []; seen.add((x, y))
            while st:
                a, b = st.pop(); c.append((a, b))
                for i, j in ((a + s, b + t) for s in (-1, 0, 1) for t in (-1, 0, 1)):
                    if 0 <= i < im.width and 0 <= j < im.height and (i, j) not in seen and q[i, j][3] > 127: seen.add((i, j)); st.append((i, j))
            out.append(c)
    return out
def keep(im, cs):
    o = Image.new("RGBA", im.size); r = o.load()
    q = im.load()
    for c in cs:
        for k in c: r[k] = q[k]
    return o
biggest = lambda im: keep(im, [max(pieces(im), key=len)])   # the figure alone: a stone in the air or a loose streak goes
tidy = lambda im: keep(im, [c for c in pieces(im) if len(c) >= 14 or min(y for _, y in c) < 30])   # crumbs of the walk's free arm go (the sling overhead stays)
INK, CORD = (0, 0, 16, 255), (110, 118, 96, 255)
def wipe(im, test):
    q = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if q[x, y][3] and test(x, y): q[x, y] = (0, 0, 0, 0)
def stamp(im, src, test, dx, dy):
    q, s = im.load(), src.load()
    for y in range(src.height):
        for x in range(src.width):
            if s[x, y][3] > 127 and test(x, y): q[x + dx, y + dy] = s[x, y]
def heads(L):   # from behind: PixelLab lost his skull as he bent, and tangled it with the arm as he drew back
    for n, dy in ((3, 1), (4, 0)):   # drawn back: the clear head and arm of frame 2, the sling hanging on from it to this frame's stone
        im = L[n]; wipe(im, lambda x, y: y < 33 + dy and (x >= 24 or y < 30))
        stamp(im, L[2], lambda x, y: y < 33 and x >= 24, 0, dy)
        d = ImageDraw.Draw(im); c = [(24, 24 + dy), (22, 28), (21, 32)]
        for k in (-1, 1): d.line([(x + k, y) for x, y in c], fill=INK)
        d.line(c, fill=CORD)
    for n, dy in ((6, 5), (8, 5), (10, 3)):   # bent over: frame 11's skull, band and ears, low on the shoulders
        im = L[n]; wipe(im, lambda x, y: y < 34 and x < 44 or y < 38 and (x < 26 or 41 < x < 45) if n < 10 else y < 33 and x < 46)
        stamp(im, L[11], lambda x, y: y < 32 or (y == 32 and 28 <= x <= 38), 0, dy)
def stones(L, N):   # from the front: a grey stone (the back view's) up to the loose, the open empty pouch after it
    for n, x, y in ((1, 42, 16), (2, 32, 19), (3, 20, 20), (4, 15, 16)):
        wipe(L[n], lambda a, b: abs(a - x) <= 4 and abs(b - y) <= 4 and b < 24 and (a - x) ** 2 + (b - y) ** 2 <= 18)
        stamp(L[n], N[1], lambda a, b: 16 <= a <= 22 and 16 <= b <= 22, x - 19, y - 19)
    for n, x, y, w, h in ((6, 58, 64, 3, 2), (8, 54, 66, 3, 2), (10, 46, 66, 2, 3), (11, 39, 64, 2, 3), (12, 30, 56, 3, 3)):
        if n < 12: wipe(L[n], lambda a, b: b >= 60 and abs(a - x) <= 4 and abs(b - y) <= 4)
        d = ImageDraw.Draw(L[n]); j = {6: (50, 59), 8: (48, 59), 10: (45, 59), 11: (39, 58)}.get(n)
        if j:   # the cord runs on into it
            for k, m in ((-1, 0), (1, 0), (0, -1), (0, 1)): d.line((j[0] + k, j[1] + m, x + k, y + m), fill=INK)
            d.line((*j, x, y), fill=CORD)
        d.ellipse((x - w, y - h, x + w, y + h), fill=(138, 87, 81, 255), outline=INK)
        d.line((x - w + 2, y, x + w - 2, y) if w > h else (x, y - h + 2, x, y + h - 2), fill=INK)
RAW = {k: load(f"orig/throw/{k}") for k in ("south", "north")}
stones(RAW["south"], RAW["north"]); heads(RAW["north"])
def clean(k):
    out = []
    for n, im in enumerate(RAW[k]):
        im = im.copy(); q = im.load()
        if n >= 5:
            if k == "north":   # the white streak beside the sling
                for y in range(44, 56):
                    for x in range(53, 68):
                        if q[x, y][3] and min(q[x, y][:3]) > 180: q[x, y] = (0, 0, 0, 0)
            im = biggest(im)
        out.append(im)
    return [out[i] for i in ORDER]
def sack(im, box):   # the pale stones showing in the sack: where the hips are
    q = im.load(); p = [(x, y) for y in range(box[1], box[3]) for x in range(box[0], box[2]) if q[x, y][3] > 127 and min(q[x, y][:3]) > 140]
    return (min(x for x, _ in p) + max(x for x, _ in p)) / 2, min(y for _, y in p)
side = load("attack/south-east")[:11]; south, north = clean("south"), clean("north")
save(south, "attack/south"); save(north, "attack/north")
def up_side(i, x, y):
    if i < 6: return y < 44 or (x >= 42 and y < 47)
    if i == 10: return (y < 46 and x > 33) or (x >= 41 and y >= 44)
    return (y < 46 and (x > 35 or y < 44)) or x > 40 + (y - 46)
def up_south(i, x, y):
    n = ORDER[i]
    if n <= 4: return y < 41 or (x > 33 and y < 45) or (x >= 43 and y < 48)
    if n == 6: return (y < 46) or (x > 38 + (y - 46) * .7 and y < 54) or (x >= 50 and y >= 56)
    if n == 8: return y < 46 or (x > 38 + (y - 46) * .7 and y < 53 and x < 48) or (y >= 60 and x >= 50)
    if n == 10: return y < 46 or (36 <= x < 47 and y < 50) or y >= 61
    if n == 11: return y < 45 or (34 <= x < 42 and y < 47) or (y >= 60 and x < 45) or (x >= 43 and y < 49)
    return (y < 45 and (x > 34 or y < 43)) or (27 <= x < 35 and 34 <= y < 60) or (x >= 43 and y < 49)
def up_north(i, x, y): return y < 47 or x >= 45 or (x < 26 and y < 50)
# seen from the front the stones are lost among the straps, so his hips were read by eye: the walk frames' row, each throw frame's (x, row)
WS = [43, 44, 44, 43, 42, 42]
TS = [(30, 43), (30, 43), (30, 43), (29, 43), (31, 43), (31, 43), (35, 47), (35, 47), (34, 47), (33, 46), (32, 45)]
VIEWS = {   # start: the walk frame a foot lands on; n: its loop; walk(x, y): what is the walk's (its free arm is left out)
    "south-east": dict(T=side, up=up_side, box=(26, 40, 38, 52), start=2, n=12, walk=lambda x, y: (x <= 37 and y >= 43) or y >= 47),
    "south": dict(T=south, up=up_south, box=(26, 38, 37, 54), start=1, n=12, walk=lambda x, y: (x <= 33 and y >= 41) or (y >= 41 and x < 43) or y >= 48),
    "north": dict(T=north, up=up_north, box=(38, 34, 47, 48), start=0, n=10, walk=lambda x, y: y >= (44 if 27 < x < 46 else 46) and x > 23),
}
CORDS = {("south", 7): [(45, 51), (50, 60)], ("south", 6): [(46, 52), (51, 58)], ("south", 8): [(42, 49), (45, 61)], ("south", 9): [(38, 46), (39, 60)]}
for v, o in VIEWS.items():
    W, out = load(f"walk/{v}"), []
    for i in range(21):
        t = min(10, i // 2 if i < 12 else (i + 1) // 2 if i > 12 else 6); s, w = o["T"][t], W[(o["start"] + int(i * o["n"] * 1.5 / 21)) % o["n"]]
        k = (o["start"] + int(i * o["n"] * 1.5 / 21)) % o["n"]
        a, b = ((30, WS[k % 6]), TS[t]) if v == "south" else (sack(w, o["box"]), sack(s, o["box"])); dx, dy = round(a[0] - b[0]), a[1] - b[1]
        im = Image.new("RGBA", w.size); q, wp, sp = im.load(), w.load(), s.load()
        for y in range(im.height):
            for x in range(im.width):
                if wp[x, y][3] > 127 and o["walk"](x, y): q[x, y] = wp[x, y]
        for y in range(im.height):
            for x in range(im.width):
                if sp[x, y][3] > 127 and o["up"](t, x, y) and 0 <= x + dx < im.width and 0 <= y + dy < im.height: q[x + dx, y + dy] = sp[x, y]
        c = CORDS.get((v, t))
        if c:
            c = [(x + dx, y + dy) for x, y in c]; d = ImageDraw.Draw(im)
            for k in (-1, 1): d.line([(x + k, y) for x, y in c], fill=INK)
            d.line(c, fill=CORD)
        out.append(tidy(im)); print(v, i, t, dx, dy, end=" | ")
    save(out, f"shootWalk/{v}"); print()
