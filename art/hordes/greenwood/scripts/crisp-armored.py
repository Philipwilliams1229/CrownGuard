#!/usr/bin/env python3
"""The Ironclad, crisp (owner, 2026-12-24: "Crispier pls"; the rule: "One finish for every foe" in art/briefs/pixellab-hordes.md).
His own approved frames, nothing redrawn: every material's ramp of in-betweens is cut into a few hard tones by ONE fixed table over every clip
(a tone can't change from frame to frame), specks join the plate round them, the eyes and tusks stay as painted. Silhouettes identical (checked).
    python3 art/hordes/greenwood/scripts/crisp-armored.py [out=<dir>]
Reads frames/armored-big-smooth (the frames as they were), writes frames/armored-big."""
import sys, colorsys
from pathlib import Path
import numpy as np
from PIL import Image
F = Path(__file__).resolve().parents[1] / "frames"
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
LINE = "0a0c1c"
#          (brightness up to, painted as)
RAMP = {
 "steel": [(26, LINE), (58, "2e2b38"), (99, "57525b"), (145, "8b838a"), (215, "c4bdc1"), (256, "f8f6f6")],
 "skin":  [(20, LINE), (45, "232c0c"), (78, "464f12"), (106, "6f7122"), (256, "9a9648")],
 "red":   [(20, LINE), (44, "44101a"), (62, "7a1c1f"), (256, "a83029")],
}
def material(c):
    h, s, v = colorsys.rgb_to_hsv(*[x / 255 for x in c]); h *= 360; L = c[0] * .3 + c[1] * .59 + c[2] * .11
    if L < 5: return "steel"
    if s > .45 and (h < 6 or h > 345): return "red"
    if 30 <= h < 62 and L > 90 and s > .28 and not (h > 55 and s > .45 and L < 160): return "gold"
    if 45 <= h < 100 and s > .3: return "skin"
    return "steel"
def cut(a, front):
    on = a[..., 3] > 0; h, w = on.shape; L = a[..., :3] @ [.3, .59, .11]
    M = np.full((h, w), "", object); T = np.full((h, w), -1)
    for y, x in zip(*np.where(on)): M[y, x] = material(tuple(int(v) for v in a[y, x, :3]))
    S = L.copy()                  # a broad plate's faint mottling (steel all round, nothing sharp in it) is averaged before the cut: big calm patches
    for y, x in zip(*np.where(M == "steel")):
        b = (slice(max(0, y - 1), y + 2), slice(max(0, x - 1), x + 2)); q = L[b]
        if (M[b] == "steel").all() and on[b].all() and q.min() > 40 and np.ptp(q) < 60:
            b = (slice(max(0, y - 2), y + 3), slice(max(0, x - 2), x + 3)); q = L[b][(M[b] == "steel") & (abs(L[b] - L[y, x]) < 34)]; S[y, x] = q.mean()
    L = S
    for m, r in RAMP.items():
        q = M == m; T[q] = np.digitize(L[q], [t for t, _ in r][:-1], right=True)
    for size in (1, 3, 2):        # specks: a patch of one or two pixels joins the tone most of its neighbours of the same material wear
        N = T.copy(); seen = np.zeros_like(on)
        for y, x in zip(*np.where(T > 0)):
            if seen[y, x]: continue
            p = [(y, x)]; seen[y, x] = True; i = 0; rim = []
            while i < len(p):
                for d in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                    v, u = p[i][0] + d[0], p[i][1] + d[1]
                    if not (0 <= v < h and 0 <= u < w) or M[v, u] != M[y, x]: continue
                    if T[v, u] == T[y, x]:
                        if not seen[v, u]: seen[v, u] = True; p.append((v, u))
                    elif 0 in d: rim.append(T[v, u])
                i += 1
            top = len(RAMP[M[y, x]]) - 1
            if len(p) <= size and len(rim) >= 3 * len(p) - 1 and not (T[y, x] == top and M[y, x] == "steel" and len(p) == 2):
                k = max(sorted(set(rim)), key=rim.count)
                if k > 0:
                    for v, u in p: N[v, u] = k
        T = N
    if front:       # by hand, the view toward us: the breastplate's faint muscle lines cut into a scribble that crawled; and pale flecks on the thigh's edge
        for _ in range(3):
            N = T.copy()
            for y in range(35, 50):
                for x in range(35, 60):
                    b = (slice(y - 2, y + 3), slice(x - 2, x + 3)); q = T[b][(M[b] == "steel") & (T[b] > 0)]
                    if M[y, x] == "steel" and T[y, x] in (2, 3) and (T[y-1:y+2, x-1:x+2] > 0).all(): N[y, x] = 3 if (q >= 3).sum() * 2 > len(q) else 2
            T = N
        for y in range(54, 68):
            for x in range(63, 68):
                if on[y, x] and T[y, x] > 0 and sum(not on[y + j, x + i] for j, i in ((0, 1), (1, 0), (0, -1), (-1, 0))) >= (1 if T[y, x] > 3 else 2): M[y, x], T[y, x] = "steel", 0
    o = a.copy()
    for m, r in RAMP.items():
        for i, (_, c) in enumerate(r): o[(M == m) & (T == i), :3] = rgb(c)
    assert (o[..., 3] == a[..., 3]).all(); return o
if __name__ == "__main__":
    q = dict(a.split("=", 1) for a in sys.argv[1:]); out = Path(q.get("out", F / "armored-big")); src = F / "armored-big-smooth"; s = set()
    for f in sorted(src.rglob("frame_*.png")):
        o = cut(np.array(Image.open(f).convert("RGBA")), "south" in f.parts); g = out / f.relative_to(src); g.parent.mkdir(parents=True, exist_ok=True)
        Image.fromarray(o).save(g); s |= set(map(tuple, o[o[..., 3] > 0][:, :3].tolist()))
    print(len(s), "colours")
