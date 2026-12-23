#!/usr/bin/env python3
"""The Barrow Archer shoots as he walks (owner, 2026-12-23): the approved shot's body over the approved walk's legs.
Writes frames/bonearcher/shootWalk/{south-east,south,north}: 12 frames, 1100 ms, the loose at frame 7 as when he stands; the
legs take one and a half strides (three steps), the walk's own cadence. Everything above CUT is the shot's, moved with the
walk's bob; below it the walk's legs (its bow, which hangs lower, is left out)."""
import glob, json
from pathlib import Path
from PIL import Image
F = Path(__file__).resolve().parents[4] / "art/hordes/hollow/frames/bonearcher"
VIEWS = {   # start: the walk frame a foot lands on; cut: first row taken from the walk (canvas rows of the shot); legs: x range
    "south-east": dict(start=4, cut=39, legs=(20, 38)),
    "south": dict(start=3, cut=39, legs=(20, 38)),
    "north": dict(start=3, cut=39, legs=(24, 44)),
}
def load(d): return [Image.open(f).convert("RGBA") for f in sorted(glob.glob(str(F / d / "frame_*.png")))]
def top(im, x0, x1):   # the hood's top row
    a = im.getchannel("A").crop((x0, 0, x1, 64)); return a.getbbox()[1]
def loose(q, y0):   # specks of the walk's bow and its outline left by the legs: lone pieces under 14 px go
    seen = set()
    for y in range(y0, 64):
        for x in range(64):
            if (x, y) in seen or q[x, y][3] < 128: continue
            st, c = [(x, y)], []; seen.add((x, y))
            while st:
                a, b = st.pop(); c.append((a, b))
                for i, j in ((a + dx, b + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
                    if 0 <= i < 64 and y0 <= j < 64 and (i, j) not in seen and q[i, j][3] > 127: seen.add((i, j)); st.append((i, j))
            if len(c) < 14:
                for k in c: q[k] = (0, 0, 0, 0)
def brown(p): r, g, b, a = p; return a > 127 and r - b > 14 and r > g + 7
eyes = json.loads((F / "eyes.json").read_text())
for v, o in VIEWS.items():
    S, W = load(f"shoot/{v}"), load(f"walk/{v}"); hx = (24, 34) if v != "north" else (30, 36)
    out = F / "shootWalk" / v; out.mkdir(parents=True, exist_ok=True); ey = []
    base = top(S[3], *hx)
    for i in range(12):
        s, w = S[i], W[(o["start"] + i) % 8]
        dy = top(w, *hx) - base + (0)
        im = Image.new("RGBA", (64, 64)); q = im.load(); wp, sp = w.load(), s.load(); x0, x1 = o["legs"]
        for y in range(o["cut"] + dy, 64):
            for x in range(x0, x1):
                if wp[x, y][3] > 127 and not brown(wp[x, y]): q[x, y] = wp[x, y]
        loose(q, 0)
        if v == "south-east":   # the outline of the bow's lower tip, stuck to the front thigh
            blk = lambda x, y: q[x, y][3] < 128 or sum(q[x, y][:3]) < 12
            for x, y in [(x, y) for y in range(40, 46) for x in range(37, 44) if q[x, y][3] > 127 and blk(x, y) and all(blk(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]: q[x, y] = (0, 0, 0, 0)
        for y in range(64):
            for x in range(64):
                if sp[x, y][3] > 127 and (y < o["cut"] or not (x0 <= x < x1)) and 0 <= y + dy < 64 and (y < 46): q[x, y + dy] = sp[x, y]
        im.save(out / f"frame_{i:03d}.png")
        if v != "north": ey.append([[x, y + dy] for x, y in eyes[f"shoot/{v}"][i]])
        print(v, i, "bob", dy, end=" | ")
    if ey: eyes[f"shootWalk/{v}"] = ey
    print()
(F / "eyes.json").write_text(json.dumps(eyes))
