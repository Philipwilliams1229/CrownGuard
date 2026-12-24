#!/usr/bin/env python3
"""The Barrow Archer's bowstring and nocked arrow (owner, 2026-12-24: "No bowstring"), drawn by script on every frame.
The bow's two tips are found in each frame; at rest the string runs straight between them behind his arm; through the pull it runs
tip -> drawing hand -> tip with an arrow on it; on the loose (frame 7) the arrow is gone and the string twangs 1 px.
    python3 art/hordes/hollow/scripts/bowstring.py
Reads frames/bonearcher/nostring/<clip>/<view> (copied there on the first run), writes frames/bonearcher/<clip>/<view>."""
import shutil
from pathlib import Path
from PIL import Image
F = Path(__file__).resolve().parents[1] / "frames/bonearcher"
STRING, SHAFT, SHADE, HEAD = (212, 206, 190, 255), (152, 110, 70, 255), (58, 37, 28, 255), (206, 204, 192, 255)
LOOSE = 7
# the nock (his drawing hand) in the standing shot, frames 1-6, and the arrow's row at the bow
PULL = {
 "south-east": {1: (31, 28, 28), 2: (31, 26, 26), 3: (31, 25, 25), 4: (30, 25, 25), 5: (29, 25, 25), 6: (27, 24, 24)},
 "south": {1: (31, 27, 27), 2: (30, 26, 26), 3: (29, 26, 26), 4: (29, 25, 25), 5: (28, 25, 25), 6: (27, 24, 24)},
 "north": {1: (31, 24, 24), 2: (32, 22, 22), 3: (33, 22, 21), 4: (33, 22, 22), 5: (34, 22, 22), 6: (35, 22, 21)},
}
def brown(p): r, g, b, a = p; return a > 127 and r - b > 14 and r > g + 7 and r < 175
def line(a, b):
    n = max(abs(a[0] - b[0]), abs(a[1] - b[1])) or 1
    return [(int(a[0] + (b[0] - a[0]) * i / n + .5), int(a[1] + (b[1] - a[1]) * i / n + .5)) for i in range(n + 1)]
def bow(q, v):
    s = {(x, y) for x in (range(30, 64) if v != "north" else range(0, 31)) for y in range(64) if brown(q[x, y])}
    seen, best = set(), []
    for k in s:   # the longest pieces: the hand cuts the bow in two, lone specks are not the bow
        if k in seen: continue
        st, c = [k], []; seen.add(k)
        while st:
            a, b = st.pop(); c.append((a, b))
            for n in ((a + i, b + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
                if n in s and n not in seen: seen.add(n); st.append(n)
        if len(c) > 5: best += c
    in_ = max if v == "north" else min   # the string side
    t, b = min(y for _, y in best), max(y for _, y in best)
    return set(best), (in_(x for x, y in best if y in (t, t + 1)), t + 1), (in_(x for x, y in best if y in (b, b - 1)), b - 1)
def frame(im, v, i, ref):
    q = im.load(); wood, top, bot = bow(q, v); d = -1 if v == "north" else 1; n = PULL[v].get(i) if ref else None
    src = im.copy().load()
    def put(k, c, over=False):
        if k in wood and not over: return
        p = src[k]
        if p[3] > 127 and not over: return
        q[k] = c
    if not n:
        L = line(top, bot); m = len(L) // 2
        for j, (x, y) in enumerate(L):
            if ref and i == LOOSE and abs(j - m) < len(L) // 4: x += d   # the twang: its middle 1 px toward the bow
            put((x, y), STRING, v != "north" and y > bot[1] - 9 and (x, y) not in wood)
        return im
    dy = top[1] - ref[1]; dx = top[0] - ref[0]; nx, ny, ay = n[0] + dx, n[1] + dy, n[2] + dy
    for a in (top, bot):
        for x, y in line(a, (nx, ny)): put((x, y), STRING, v != "north" and y > 23 + dy and (x, y) not in wood)
    grip = max(x for x, _ in wood) if d > 0 else min(x for x, _ in wood); tip = grip + 3 * d
    A = line((nx, ny), (tip, ay))
    for x, y in A:
        out = (x - grip) * d > 0
        put((x, y), HEAD if (tip - x) * d < 2 else SHAFT, v != "north")
        if out: put((x, y + 1), SHADE)
    return im
for c in ("walk", "shoot", "shootWalk"):
    for v in PULL:
        s = F / "nostring" / c / v
        if not s.exists(): shutil.copytree(F / c / v, s)
        for f in sorted(s.glob("frame_*.png")):
            i = int(f.stem[-3:]); ref = None
            if c != "walk": ref = bow(Image.open(F / "nostring/shoot" / v / f.name).convert("RGBA").load(), v)[1]
            frame(Image.open(f).convert("RGBA"), v, i, ref).save(F / c / v / f.name)
