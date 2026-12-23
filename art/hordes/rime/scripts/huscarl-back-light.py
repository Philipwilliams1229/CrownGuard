#!/usr/bin/env python3
"""The huscarl from behind (owner: "looks like the lights turned down a bit or something on the walk away"): his cream back to the
side view's ramp, and soft folds on the empty cloak that sway with it. Source orig/walk-north-dim/, safe to re-run."""
import glob, os, shutil
from PIL import Image
D = "art/hordes/rime/frames/huscarl/walk/north"; O = "art/hordes/rime/frames/huscarl/orig/walk-north-dim"
if not os.path.isdir(O): shutil.copytree(D, O)
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
M = {hx(a): hx(b) for a, b in (("c2a98f", "f6e7d0"), ("b8aca3", "eadbc3"), ("c6bfba", "fafafa"), ("b39a80", "dac4aa"), ("9a816d", "c2a98f"),
     ("897361", "a78e77"), ("a78e77", "cfb79a"), ("968c85", "c2a98f"), ("887f7b", "a78e77"), ("756356", "897361"))}
GREY = {hx(a) for a in ("c6bfba", "968c85", "887f7b", "b8aca3")}   # the shield rim wears these too
CLOAK, LIT, MID, DEEP = hx("eadbc3"), hx("f6e7d0"), hx("dac4aa"), hx("cfb79a")
#        where across the cloak, how far down it starts, how wide at the hem
FOLDS = ((.20, .16, 3), (.50, .34, 4), (.77, .08, 4))
lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
for f in sorted(glob.glob(O + "/frame_*.png")):
    im = Image.open(f).convert("RGBA"); p = im.load(); W, H = im.size; rows = {}
    cx = sum(im.getbbox()[::2]) // 2 + 5; bx = im.getbbox()[0]
    def edge(y):   # the cloak's left line: what lies beyond it is the shield, whose steel stays
        x = cx
        while x > 0 and (p[x, y][3] == 0 or lum(p[x, y]) > 45): x -= 1
        return x
    E = [edge(y) for y in range(H)]
    for y in range(H):
        for x in range(W):
            c = p[x, y][:3]
            if p[x, y][3] and c in M and (c not in GREY or x >= E[y] or x > bx + 17):
                p[x, y] = M[c] + (255,)
                if c == hx("b8aca3"): rows.setdefault(y, []).append(x)
    ys = [y for y in rows if len(rows[y]) > 14]; y0, y1 = min(ys), max(ys)
    raw = {y: (min(rows[y]), max(rows[y])) for y in ys}
    def smooth(y, k):
        q = sorted(raw[j][k] for j in range(y - 5, y + 6) if j in raw); return q[len(q) // 2]
    for y in ys:
        l, r = smooth(y, 0), smooth(y, 1); w = r - l; t = (y - y0) / (y1 - y0); own = set(rows[y])
        for u, start, wide in FOLDS:
            if t < start: continue
            k = (t - start) / (1 - start); x0 = l + u * w + (u - .5) * 4 * k; n = max(1, round(wide * k))
            for i in range(-1 if k > .35 else 0, n + 1):
                x = int(round(x0)) + i
                if x not in own: continue
                p[x, y] = (LIT if i < 0 else DEEP if i == n and n > 1 and k > .5 else MID) + (255,)
        for x in range(r - (1 + (t > .45)), r + 1):   # the side turned from the sun
            if x in own: p[x, y] = MID + (255,)
    im.save(D + "/" + os.path.basename(f))
