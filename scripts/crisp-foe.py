#!/usr/bin/env python3
"""Crisper shading for a foe's APPROVED frames, by script (art/briefs/pixellab-hordes.md, "One finish for every foe"): every pixel
goes to its material, a material keeps 2-4 hard tones (one table for every clip, so a tone never shifts between frames), small
islands of a tone melt into what is round them. Silhouette, outline, poses, frame count and canvas stay exactly as they were.
    python3 scripts/crisp-foe.py tusker|widow [out=<dir>]
Reads <frames>/orig-soft/ (the approved frames, copied there on the first run) and writes over the clips. Measure: crisp-measure.py."""
import shutil, sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
N8 = [(j, i) for j in (-1, 0, 1) for i in (-1, 0, 1) if j or i]
N24 = [(j, i) for j in range(-2, 3) for i in range(-2, 3) if j or i]
lum = lambda c: .3 * float(c[0]) + .59 * float(c[1]) + .11 * float(c[2])

def tusker_mat(c):
    r, g, b = map(int, c); l = lum(c)
    if l < 36: return "line"
    if g > r + 24 and g > b - 22 and r < 60: return "cloth"
    if r > b + 26:
        if l > 168 and b > 95: return "ivory"
        return "gold" if r > 215 and b < 85 else "strap"
    if l > 183: return "white"
    return "hide"
# material: [(tones, dark to light)], [cuts between them], smallest island kept
TUSKER = dict(dir="art/hordes/rime/frames/tusker", clips=["crawl", "tusk-blow"], mat=tusker_mat, smooth={"hide"}, near=N24, crease=15, glint=26, glints=("white", "hide"), parts=("hide", "white"), tones={
    "line": ([(9, 13, 34)], [], 0),
    "hide": ([(40, 46, 80), (72, 82, 116), (117, 128, 154), (170, 182, 200)], [66, 108, 150], 7),
    "cloth": ([(23, 64, 79), (20, 102, 102), (42, 163, 156)], [66, 106], 4),
    "strap": ([(78, 42, 33), (121, 71, 45), (176, 106, 52)], [66, 104], 3),
    "gold": ([(226, 147, 50)], [], 0),
    "ivory": ([(207, 162, 122), (241, 224, 195)], [198], 2),
    "white": ([(200, 203, 210), (242, 241, 233)], [214], 2)})

def widow_mat(c):
    r, g, b = map(int, c); l = lum(c)
    if l < 27: return "line"
    if g > r + 45 and l > 80: return "glow"
    if l >= 88: return "bone"
    if r > g + 9: return "veil"
    return "dress"
WIDOW = dict(dir="art/hordes/hollow/frames/widow", clips=["walk", "attack", "wail"], mat=widow_mat, smooth={"veil", "dress"}, near=N8, crease=0, glint=0, fold=1.2, parts=("dress",), part=12, tones={
    "line": ([(15, 17, 34)], [], 0),
    "veil": ([(36, 25, 52), (65, 42, 78), (100, 62, 112)], [44, 62], 3),
    "dress": ([(28, 36, 46), (50, 66, 64), (80, 101, 82)], [48, 74], 3),
    "glow": ([(6, 135, 120), (12, 218, 200)], [125], 0),
    "bone": ([(124, 119, 115), (183, 175, 166), (221, 215, 205)], [150, 198], 2)})
FOES = {"tusker": TUSKER, "widow": WIDOW}

def crisp(a, F):
    H, W = a.shape[:2]; on = a[..., 3] > 0; memo = {}
    M = np.full((H, W), "", dtype=object); L = np.zeros((H, W))
    for y, x in zip(*np.nonzero(on)):
        c = tuple(a[y, x, :3]); memo.setdefault(c, F["mat"](c)); M[y, x] = memo[c]; L[y, x] = lum(c)
    if "glints" in F:                                                 # a lone white pixel or two on the bare hide twinkles in the walk
        g, h = F["glints"]; W_ = {q for q in zip(*np.nonzero(M == g))}
        while W_:
            st = [W_.pop()]; c = list(st)
            while st:
                y, x = st.pop()
                for j, i in N8:
                    if (y + j, x + i) in W_: W_.remove((y + j, x + i)); st.append((y + j, x + i)); c.append((y + j, x + i))
            if len(c) < 4 and all(M[y + j, x + i] in (g, h) for y, x in c for j, i in N8):
                for q in c: M[q] = h; L[q] = min(L[q], 160)
    small = np.zeros((H, W), bool)                                    # a small part cut off by the outline (a tusk's steel cap, a stud) keeps its detail
    left = {q for q in zip(*np.nonzero(on)) if M[q] in F.get("parts", ())}
    while left:
        st = [left.pop()]; c = list(st)
        while st:
            y, x = st.pop()
            for q in ((y, x + 1), (y, x - 1), (y + 1, x), (y - 1, x)):
                if q in left: left.remove(q); st.append(q); c.append(q)
        if len(c) < F.get("part", 45):
            for q in c: small[q] = True
    T = np.full((H, W), -1)
    for y, x in zip(*np.nonzero(on)):
        m = M[y, x]; v = L[y, x]
        if m in F["smooth"] and not small[y, x]:                                          # weigh the pixel with its own material round it
            nb = [L[y + j, x + i] for j, i in F["near"] if 0 <= y + j < H and 0 <= x + i < W and M[y + j, x + i] == m]
            md = float(np.median(nb + [v, v])) if len(nb) >= 4 else v
            if md - F.get("crease", 99) < v < md + F.get("glint", 99): v = md                   # a fold or a finger's line, darker than its surroundings, stays
            if "fold" in F:                                           # hanging cloth: smooth ALONG the fold, sharpen ACROSS it
                runs = [[L[y + k * j, x + k * i] for k in (-2, -1, 0, 1, 2) if 0 <= y + k * j < H and 0 <= x + k * i < W and M[y + k * j, x + k * i] == m]
                        for j, i in ((1, 0), (0, 1), (1, 1), (1, -1))]   # the way the fold runs here: where the shade changes least
                near = min((r for r in runs if len(r) > 2), key=np.std, default=[v])
                wide = [L[y + j, x + i] for j in (-1, 0, 1) for i in range(-3, 4) if 0 <= y + j < H and 0 <= x + i < W and M[y + j, x + i] == m]
                v = float(np.mean(near)); v += F["fold"] * (v - float(np.mean(wide)))
        T[y, x] = sum(v >= k for k in F["tones"][m][1])
    for _ in range(3):                                                # small islands melt into the tone beside them
        seen = np.zeros((H, W), bool); moved = 0
        for y, x in zip(*np.nonzero(on)):
            if seen[y, x]: continue
            m, t = M[y, x], T[y, x]; st, c, edge = [(y, x)], [], {}; seen[y, x] = True
            while st:
                q = st.pop(); c.append(q)
                for j, i in N8:                                  # diagonals count: a finger's line is a diagonal thread
                    r = (q[0] + j, q[1] + i)
                    if not (0 <= r[0] < H and 0 <= r[1] < W) or M[r] != m: continue
                    if T[r] == t:
                        if not seen[r]: seen[r] = True; st.append(r)
                    else: edge[T[r]] = edge.get(T[r], 0) + 1
            if len(c) < F["tones"][m][2] and edge and not small[c[0]]:
                n = max(edge, key=lambda k: (edge[k], -abs(k - t))); moved += 1
                for q in c: T[q] = n
        if not moved: break
    o = np.zeros_like(a); o[..., 3] = a[..., 3]
    for y, x in zip(*np.nonzero(on)): o[y, x, :3] = F["tones"][M[y, x]][0][T[y, x]]
    return o

if __name__ == "__main__":
    kw = dict(x.split("=") for x in sys.argv[2:]); F = FOES[sys.argv[1]]; base = ROOT / F["dir"]; src = base / "orig-soft"
    if not src.exists():
        for c in F["clips"]: shutil.copytree(base / c, src / c)
    out = Path(kw["out"]) if "out" in kw else base; n = 0
    for p in sorted(src.rglob("*.png")):
        a = np.array(Image.open(p).convert("RGBA")); o = crisp(a, F); assert (o[..., 3] == a[..., 3]).all()
        q = out / p.relative_to(src); q.parent.mkdir(parents=True, exist_ok=True); Image.fromarray(o).save(q); n += 1
    print(sys.argv[1], n, "frames")
