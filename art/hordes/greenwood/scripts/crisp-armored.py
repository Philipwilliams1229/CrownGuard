#!/usr/bin/env python3
"""The Ironclad, crisp (owner, 2026-12-24: "Crispier pls"; the rule: "One finish for every foe" in art/briefs/pixellab-hordes.md).
His own approved frames, nothing redrawn: every material's ramp of in-betweens is cut into a few hard tones by ONE fixed table over every clip
(a tone can't change from frame to frame), specks join the plate round them, the eyes and tusks stay as painted. Silhouettes identical (checked).
    python3 art/hordes/greenwood/scripts/crisp-armored.py [out=<dir>]
Needs scipy (pip install scipy). Second pass the same day: the steel came out flat, so `plates` lights each plate (light | mid | dark | line, a near-white glint).
Reads frames/armored-big-smooth (the frames as they were), writes frames/armored-big."""
import sys, colorsys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
F = Path(__file__).resolve().parents[1] / "frames"
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
DIAL = dict(mid=108, own=1.35, tone=.55, sun=34)
LINE = "0a0c1c"
#          (brightness up to, painted as)
RAMP = {
 "steel": [(26, LINE), (62, "262a3c"), (100, "4d4e5e"), (138, "807e88"), (186, "b8b5bd"), (256, "ecf0f6")],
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
def plates(L, M, on, chest):   # every plate lit as a rounded thing of its own: light | mid | dark | line, its glint at the upper left, always where the plate is
    st = (M == "steel") & on; body = st & (L > 30); o = L.copy()
    blade = np.zeros_like(on); lab, n = nd.label(st & (L > 100), np.ones((3, 3)))   # the falchion is right already
    for k in range(1, n + 1):
        p = np.argwhere(lab == k)
        if len(p) > 60:
            w = np.sort(np.linalg.eigvalsh(np.cov(p.T))); blade |= (lab == k) & (w[1] > 9 * w[0] + 1)
    blade = nd.binary_dilation(blade, iterations=1) & st
    w = nd.gaussian_filter(body.astype(float), 5) + 1e-6; mean = nd.gaussian_filter(L * body, 5) / w
    d = np.minimum(nd.distance_transform_edt(np.pad(body, 1))[1:-1, 1:-1], 11); z = nd.gaussian_filter(np.sqrt(d) * 3.2, .9)
    gy, gx = np.gradient(z); lit = -(gx * .55 + gy * .85) / np.sqrt(gx ** 2 + gy ** 2 + .35)    # toward the sun, upper left
    q = body & ~blade
    o[q] = np.clip(DIAL["mid"] + DIAL["own"] * (L - mean)[q] + DIAL["tone"] * (mean - 95)[q] + DIAL["sun"] * lit[q], 31, 250)
    for cx, cy, rx, ry, low in chest:       # the breastplate, too faintly painted to hold still: one light for it, moved with his body
        Y, X = np.mgrid[:L.shape[0], :L.shape[1]]; u, v = (X - cx) / rx, (Y - cy) / ry; r = u * u + v * v
        if not low: o[body] = np.clip(o + 62 * np.exp(-2.6 * r), 31, 250)[body]; continue       # (0: only a glint, laid on the pauldron as it is)
        k = body & (r < 1) & (v < low); dot = -.5 * u - .58 * v + .64 * np.sqrt(np.clip(1 - r, 0, 1)); o[k] = (46 + 162 * np.clip(dot, 0, 1) ** 2.3)[k]
    return o
def cut(a, front, chest):
    on = a[..., 3] > 0; h, w = on.shape; L = a[..., :3] @ [.3, .59, .11]
    M = np.full((h, w), "", object); T = np.full((h, w), -1)
    for y, x in zip(*np.where(on)): M[y, x] = material(tuple(int(v) for v in a[y, x, :3]))
    S = L.copy()                  # a broad plate's faint mottling (steel all round, nothing sharp in it) is averaged before the cut: big calm patches
    for y, x in zip(*np.where(M == "steel")):
        b = (slice(max(0, y - 1), y + 2), slice(max(0, x - 1), x + 2)); q = L[b]
        if (M[b] == "steel").all() and on[b].all() and q.min() > 40 and np.ptp(q) < 60:
            b = (slice(max(0, y - 2), y + 3), slice(max(0, x - 2), x + 3)); q = L[b][(M[b] == "steel") & (abs(L[b] - L[y, x]) < 34)]; S[y, x] = q.mean()
    L = plates(S, M, on, chest)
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
    if front:       # by hand, the view toward us: pale flecks on the thigh's edge
        for y in range(54, 68):
            for x in range(63, 68):
                if on[y, x] and T[y, x] > 0 and sum(not on[y + j, x + i] for j, i in ((0, 1), (1, 0), (0, -1), (-1, 0))) >= (1 if T[y, x] > 3 else 2): M[y, x], T[y, x] = "steel", 0
    o = a.copy()
    for m, r in RAMP.items():
        for i, (_, c) in enumerate(r): o[(M == m) & (T == i), :3] = rgb(c)
    assert (o[..., 3] == a[..., 3]).all(); return o
ATTACK = {1: [(54.5, 45.5, 13, 9.5, .6)], 2: [(55.5, 45, 13, 9.5, .6)], 3: [(55.5, 45.5, 13, 9.5, .6)], 8: [(59.5, 45.5, 12, 9.5, .6)], 9: [(58.5, 47, 12, 9.5, .6)]}      # by hand; bent over, his arm hides it
CHEST = {"walk/south": [(46, 39.5, 15, 9.5, .6)], "walk/south-east": [(59, 46.5, 12, 9.5, .6), (40, 37, 8, 7, 0)]}      # in frame 2: middle and half size
def follow(fs, c):       # how far his chest stands from where it is in frame 2, by the best match of the frames as painted
    A = [np.array(Image.open(f).convert("RGBA")).astype(int)[..., :3] for f in fs]; cx, cy, rx, ry = (int(v) for v in c[:4]); b = (cy - ry - 4, cy + ry + 6, cx - rx, cx + rx); P = A[2][b[0]:b[1], b[2]:b[3]]
    return [min((abs(a[b[0] + j:b[1] + j, b[2] + i:b[3] + i] - P).mean(), i, j) for i in range(-7, 8) for j in range(-6, 7))[1:] for a in A]
if __name__ == "__main__":
    q = dict(a.split("=", 1) for a in sys.argv[1:]); out = Path(q.get("out", F / "armored-big")); src = F / "armored-big-smooth"; s = set()
    for d in sorted({f.parent for f in src.rglob("frame_*.png")}):
      fs = sorted(d.glob("frame_*.png")); key = d.relative_to(src).as_posix(); c = CHEST.get(key, []); mv = [follow(fs, e) for e in c]
      if c: print(key, mv)
      for n, f in enumerate(fs):
        lit = [(e[0] + m[n][0], e[1] + m[n][1]) + e[2:] for e, m in zip(c, mv)] or (ATTACK.get(n, []) if "attack" in key else [])
        o = cut(np.array(Image.open(f).convert("RGBA")), key == "walk/south", lit); g = out / f.relative_to(src); g.parent.mkdir(parents=True, exist_ok=True)
        Image.fromarray(o).save(g); s |= set(map(tuple, o[o[..., 3] > 0][:, :3].tolist()))
    print(len(s), "colours")
