#!/usr/bin/env python3
"""Casters who keep WALKING while they cast (owner, 2026-12-23: "can you keep him walking while he does his chant ... have a
stopped version for when he does it while engaged with a foe, and a walking one for when hes on the move"). No generations:
the approved cast's upper body over the approved walk's legs / hem, joined frame by frame.
  17 frames over the cast's own length: two whole walk cycles, first and last on the walk's contact frame, and the cast's
  peak on the same fraction as in the standing clip. Writes frames/<foe>/<clip>-walk/<dir>/ and the game json's
  <clip>Walk, <clip>Walk_front, <clip>Walk_back.    python3 art/hordes/rime/scripts/cast-walk.py"""
import json, glob, shutil
from pathlib import Path
import numpy as np
from PIL import Image
R = Path("art/hordes/rime"); N = 17; K0 = 2
load = lambda d: [np.array(Image.open(p).convert("RGBA")) for p in sorted(glob.glob(f"{d}/frame_*.png"))]
def put(a, off, size=80):
    o = np.zeros((size, size, 4), np.uint8); dx, dy = off; h, w = a.shape[:2]
    for y in range(h):
        for x in range(w):
            if a[y, x, 3] and 0 <= y + dy < size and 0 <= x + dx < size: o[y + dy, x + dx] = a[y, x]
    return o
teal = lambda p: p[3] > 0 and int(p[2]) > int(p[0]) + 14 and p[2] > 45
def runs(row):   # solid runs of a row
    xs = np.where(row[:, 3] > 0)[0]; return [] if not len(xs) else np.split(xs, np.where(np.diff(xs) > 1)[0] + 1)
def body(row, near):  # the run that holds the body
    rs = runs(row); return max(rs, key=len) if rs else None

def seer(cast, walk, w0, v):
    """above SEAM the cast (its robe leaning with the hem's sway), below it the walk's hem; the staff never touched"""
    SEAM = {"south-east": 56, "south": 58, "north": 56}[v]; BELT = 42
    mid = lambda a: np.mean([body(a[y], 40).mean() for y in range(59, 63)])
    dx = mid(walk) - mid(w0); o = cast.copy()
    for y in range(BELT, SEAM):
        b = body(cast[y], 40); s = int(round(dx * (y - BELT) / (SEAM - BELT)))
        if b is None or s == 0: continue
        o[y, b[0]:b[-1] + 1] = 0; seg = cast[y, b[0]:b[-1] + 1]
        for i, x in enumerate(b):
            if o[y, x + s, 3] == 0: o[y, x + s] = seg[i]
    for y in range(SEAM, 80):
        b = body(cast[y], 40)
        if b is not None: o[y, b[0]:b[-1] + 1] = 0
        b = body(walk[y], 40)
        if b is not None: o[y, b[0]:b[-1] + 1] = walk[y, b[0]:b[-1] + 1]
    return o

LINE = np.array([20, 18, 32, 255], np.uint8)
def skald_side(cast, walk, ci):
    SEAM = 48; o = cast.copy(); o[SEAM:] = 0
    for y in range(SEAM, 80):
        row = walk[y].copy()
        if 2 < ci < 10 and y < 58:   # the beater is up in his hand: the walk's hanging one goes, the robe gets its line back
            t = [x for x in range(16, 40) if teal(row[x])]
            if t: row[:t[0]] = 0; row[t[0] - 1] = LINE
        o[y] = row
    for y in range(SEAM, 57):   # what the cast holds in FRONT of the robe (the beater coming through)
        for x in range(80):
            p = cast[y, x]
            if ci == 3 and p[3] and 35 <= x <= 40 and y <= 52: o[y, x] = p
    return o
def skald_end(cast, walk, v):
    SEAM = 48 if v == "south" else 46; o = cast.copy(); o[SEAM:] = 0
    for y in range(SEAM, 80):
        row = walk[y].copy()
        if y < 52:   # the walk's drum hangs lower than the seam: not this one's
            if v == "south": row[47:] = 0 if y < 50 and not teal(row[47]) else row[47:]
            else:
                t = [x for x in range(20, 40) if teal(row[x])]
                if t: row[:t[0] - 1] = 0
        o[y] = row
        for x in (range(46, 80) if v == "south" else range(0, 36)):   # the cast's own drum below the seam
            if cast[y, x, 3] and not o[y, x, 3] and y < 50: o[y, x] = cast[y, x]
    return o

for foe, clip, ms, off in (("rimeseer", "freeze", 1200, (1, 0)), ("skald", "chant", 1300, (6, 6))):
    gp = R / f"game/{foe}.json"; M = json.loads(gp.read_text()); C = M["clips"]
    for v, suf in (("south-east", ""), ("south", "_front"), ("north", "_back")):
        W = load(R / f"frames/{foe}/walk/{v}"); A = load(R / f"frames/{foe}/{clip}/{v}")
        if foe == "skald": A = A[:12]
        A = [put(a, off if v == "south-east" else (0, 0)) for a in A]
        out = R / f"frames/{foe}/{clip}-walk/{v}"; shutil.rmtree(out, ignore_errors=True); out.mkdir(parents=True)
        for i in range(N):
            ci = int(i / (N - 1) * (len(A) - 1) + 0.5); w = W[(K0 + i) % 8]
            f = seer(A[ci], w, W[0], v) if foe == "rimeseer" else skald_side(A[ci], w, ci) if v == "south-east" else skald_end(A[ci], w, v)
            Image.fromarray(f).save(out / f"frame_{i:03d}.png")
        st = C[clip + suf]; o = off if v == "south-east" else (0, 0)
        C[f"{clip}Walk{suf}"] = {"dir": f"{clip}-walk/{v}", "ms": ms, "ox": round(st["ox"] + o[0], 2), "oy": st["oy"] + o[1]}
    gp.write_text(json.dumps(M, indent=1))
