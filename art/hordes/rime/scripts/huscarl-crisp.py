#!/usr/bin/env python3
"""The huscarl, crisp, frame by frame: today's approved frames with the silhouette, moves and design untouched (crisp-frames.py does the
work: hard tones, local contrast, tones that hold from frame to frame). His own: the ramps, greys told apart by what surrounds them (mail /
steel / fur), a head with finer tones that no speck rule may touch, and the ring mail as rows of 2-px dashes that ride with his body.
  huscarl-crisp.py [out folder]    sources frames/huscarl/orig/smooth/, default out frames/huscarl/"""
import colorsys, glob, importlib.util, os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(H, "..", "frames", "huscarl")
sp = importlib.util.spec_from_file_location("cf", H + "/crisp-frames.py"); cf = importlib.util.module_from_spec(sp); sp.loader.exec_module(cf); hx, lum = cf.hx, cf.lum
cf.RAMP = {"dark": hx("0e0d16 1f1a22"), "cream": hx("9a806a c6ab8b dfcaad f1e2ca fdf8ee"), "steel": hx("45434c 6f6e77 94949b c0c2c7 fafafa"), "mail": hx("2b252b 453d41 61585a 7e7370"),
           "leather": hx("2d1a1a 4b291f 6e3b23 975426"), "beard": hx("45170f 73270f a5431a d06b28"), "teal": hx("17323c 245058 3a7078 7aa0a0"), "gold": hx("8d5428 c4803b eaa84f f9d390"),
           "hsteel": hx("45434c 64626b 86858d a9a9af cfd0d4 fafafa"), "hteal": hx("17323c 1f454f 2f5f69 447a82 7aa0a0")}
cf.NAMES = N = list(cf.RAMP); cf.LUM = [np.array([lum(c) for c in cf.RAMP[n]]) for n in N]
MAIL = N.index("mail")
def plain(c):                              # the material a colour is on its own; "?" for the pale greys fur, horn and steel share
    h, s, v = colorsys.rgb_to_hsv(*[x / 255 for x in c]); h *= 360; l = lum(c)
    if l < 31: return "dark"
    if c[2] > c[0] + 5: return "teal"
    if s < .125 and l > 90: return "?"
    if l > 128 and s < .42: return "cream"
    if l > 100 and s > .55 and h > 24: return "gold"
    if h < 21 and s > .62: return "beard"
    if s > .37: return "leather"
    if l > 96: return "cream" if s > .17 else "?"
    return "mail"
def around(P, names, r):                   # how much of the neighbourhood is one of these
    return cf.box(np.isin(P, names).astype(float), r)
def head(P, on):                           # the helm: the teal in the figure's top rows, by its median
    ys = np.where(on.any(1))[0]; ok = np.zeros(on.shape, bool); ok[:, :] = P == "teal"
    best = None
    for y in range(ys[0], ys[0] + 45):
        w = ok[y:y + 12, 40:100]
        if best is None or w.sum() > best[0] + (0 if y < ys[0] + 16 else 1e9): best = (w.sum(), y, 40 + int(np.median(np.where(w)[1])) if w.any() else 64)
    return best[1] + 5, best[2]
def scraps(Q, share):                             # a few stray pixels of one stuff inside another belong to it: rust flecks on steel, grey on fur
    todo = {(y, x) for y, x in zip(*np.where((Q != "") & (Q != "dark")))}
    while todo:
        q = todo.pop(); c, st = [q], [q]; k = Q[q]
        while st:
            y, x = st.pop()
            for i in (-1, 0, 1):
                for j in (-1, 0, 1):
                    n = (y + i, x + j)
                    if n in todo and Q[n] == k: todo.discard(n); st.append(n); c.append(n)
        if len(c) > (30 if k == "steel" else 7): continue
        nb = [Q[y + i, x + j] for y, x in c for i in (-1, 0, 1) for j in (-1, 0, 1) if Q[y + i, x + j] not in ("", k)]; lit = [b for b in nb if b != "dark"]
        if not lit: continue
        m = max(sorted(set(lit)), key=lit.count)
        if k == "steel" and (m != "cream" or lit.count(m) < share * len(lit)) or k != "steel" and (m not in ("steel", "teal", "mail") or lit.count(m) < .6 * len(lit)) or k in ("hsteel", "hteal") or m == "teal" and (k == "cream" or len(c) > 3 or lit.count(m) < 5): continue
        for n in c: Q[n] = m
def prep(im, hd, belt, rim):
    a = np.array(im.convert("RGBA")).astype(float); on = a[..., 3] >= 128; P = np.full(on.shape, "", object)
    for y, x in zip(*np.where(on)): P[y, x] = plain(a[y, x, :3])
    L = a[..., :3] @ np.array([.3, .59, .11]); hy, hxx = hd; Y, X = np.mgrid[:on.shape[0], :on.shape[1]]; low = np.where(on.any(1))[0].max() - 17
    n = np.stack([cf.shift(on, i, j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))]); edge = on & ~n.all(0)
    grey = (P == "?") & (L < 170) & (L > 95); fur, stl = around(P, ["cream"], 2), cf.box(grey.astype(float), 2) + .6 * around(P, ["teal"], 2)
    Q = P.copy(); Q[P == "?"] = np.where(fur > 1.15 * stl + 1, "cream", "steel")[P == "?"]
    inhead = (abs(Y - hy - 3) <= 11) & (abs(X - hxx) <= 8)
    Q[inhead & (P == "teal")] = "hteal"; Q[inhead & (Q == "steel")] = "hsteel"
    Q[(Q == "mail") & (Y >= low)] = "leather"
    Q[(Q == "mail") & (around(Q, ["mail"], 2) < 5)] = "leather"
    Q[(Q == "beard") & (around(Q, ["beard"], 2) < 7)] = "leather"
    Q[(Q == "beard") & (Y > belt - 5)] = "leather"
    Q[(Q == "cream") & (X > hxx + rim)] = "steel"                            # side view: past the far shoulder it is the shield's rim
    scraps(Q, .4 if rim == 10 else .75); Q[(Q == "cream") & (X > hxx + rim)] = "steel"; Q[edge & (L < 84)] = "dark"
    it = iter([Q[y, x] for y, x in zip(*np.where(on))]); cf.mat = lambda c: next(it)
    f = cf.prep(im); f["S"][(f["M"] == N.index("cream"))] -= 9; f["S"][inhead] = np.where(edge, f["S"], L)[inhead]; f["head"], f["L"] = inhead & on, L; return f
def rings(f, T, ay, ax):                   # mail: the shade of a wide patch, then staggered dashes every third row, counted from the belt
    m = (f["M"] == MAIL) & f["on"] & ~f["head"]; w = m.astype(float); mean = cf.box(f["L"] * w, 2) / np.maximum(1, cf.box(w, 2)); body = cf.box(w, 3) > 16
    for y, x in zip(*np.where(m & body)):
        t = int(np.abs(np.array([38, 58, 78, 98]) - mean[y, x] * 1.12).argmin()); r = y - ay
        if r % 3 == 0 and (x - ax + 2 * ((r // 3) % 2)) % 4 < 2: t = t - 1 if t else 1
        T[y, x] = MAIL * 10 + t
def clip(src, out, loop, heads, anchor):
    ps = sorted(glob.glob(src + "/frame_*.png")); n = len(ps); fs = [prep(Image.open(p), heads[i], anchor[i][0] if "north" not in src else 128, 99 if "east" not in src else 10 if heads[i][0] > 46 else 17) for i, p in enumerate(ps)]
    fl = [cf.flow(fs[i - 1]["F"], fs[i]["F"]) if i or loop else None for i in range(n)]; T = [None] * n
    for r in range(3 if loop else 1):
        for i in range(n):
            keep = cf.tones(fs[i], T[i - 1] if (i or loop) and T[i - 1] is not None else None, fl[i]); h = fs[i]["head"]
            for y, x in zip(*np.where(h)): k = fs[i]["M"][y, x]; keep[y, x] = k * 10 + int(np.abs(cf.LUM[k] - fs[i]["S"][y, x]).argmin())
            T[i] = keep
    os.makedirs(out, exist_ok=True)
    for i, p in enumerate(ps):
        rings(fs[i], T[i], *anchor[i]); o = cf.paint(fs[i], T[i])
        assert (np.array(o)[..., 3] == np.array(Image.open(p).convert("RGBA"))[..., 3]).all(), p
        o.save(out + "/" + os.path.basename(p))
    ch = tot = 0
    for i in range(n):
        if fl[i] is None: continue
        for y, x in zip(*np.where(fs[i]["on"] & (fl[i][0] < 40) & (fs[i]["M"] != MAIL))):
            q = (y - fl[i][1][y, x][0], x - fl[i][1][y, x][1])
            if 0 <= q[0] < 128 and 0 <= q[1] < 128 and T[i - 1][q] >= 0: tot += 1; ch += T[i - 1][q] != T[i][y, x]
    print(out, "silhouettes identical; tone changed on %d%% of matched pixels a frame" % round(100 * ch / max(1, tot)))
def track(src, start):   # the buckle (gold patch near where it last was) in every frame
    p, o = start, []
    for f in sorted(glob.glob(src + "/frame_*.png")):
        a = np.array(Image.open(f).convert("RGBA")).astype(int); g = [(y, x) for y in range(p[0] - 7, p[0] + 8) for x in range(p[1] - 9, p[1] + 10) if a[y, x, 3] and plain(a[y, x, :3]) == "gold"]
        if len(g) <= 5: p = start                                          # hidden by the arm in the chop: back where it rests
        else: q = np.array(g); p = (int(round(np.median(q[:, 0]))), int(round(np.median(q[:, 1]))))
        o.append(p)
    return o
if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else F; S = F + "/orig/smooth/"
    for c, loop, start in (("walk/south-east", 1, (66, 72)), ("walk/south", 1, (66, 72)), ("walk/north", 1, (66, 72)), ("attack/south-east", 0, (66, 72))):
        hs = []
        for p in sorted(glob.glob(S + c + "/frame_*.png")):
            a = np.array(Image.open(p).convert("RGBA")).astype(float); on = a[..., 3] > 127; P = np.full(on.shape, "", object)
            for y, x in zip(*np.where(on)): P[y, x] = plain(a[y, x, :3])
            hs.append(head(P, on))
        an = track(S + c, start); print(c, "helm", hs, "belt", an); clip(S + c, out + "/" + c, loop, hs, an)
