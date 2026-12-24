"""Shared by pl-sergeant.py and pl-unseated.py: paste PixelLab's pixels through a mask, colours snapped to the foe's own; strips; checks."""
import os
from PIL import Image


def palette(frames):
    return sorted({p[:3] for im in frames for p in im.getdata() if p[3] == 255})


def snap(c, pal, memo={}):
    key = (c[:3], tuple(pal))
    if key not in memo:
        r, g, b = c[:3]
        def d(q):
            m = (r + q[0]) / 2; a, e, f = r - q[0], g - q[1], b - q[2]
            return (2 + m / 256) * a * a + 4 * e * e + (2 + (255 - m) / 256) * f * f
        memo[key] = min(pal, key=d)
    return memo[key] + (255,)


def paste(base, src, m, off, pal, hole=None):
    """base: today's frame; src: PixelLab's crop; off: board point of the crop's corner. Returns frame, holes PixelLab left clear"""
    im = base.copy(); q = im.load(); s = src.load(); holes = []
    for x, y in sorted(m):
        c = s[x - off[0], y - off[1]]
        if c[3] >= 128: q[x, y] = snap(c, pal)
        else:
            holes.append((x, y))
            if hole == "clear": q[x, y] = (0, 0, 0, 0)
    return im, holes


def strip(a, b, path, z=4):
    n = len(a); W, H = a[0].size
    bb = [i.getbbox() for i in a + b]; x0 = max(0, min(t[0] for t in bb) - 2); y0 = max(0, min(t[1] for t in bb) - 2)
    x1 = min(W, max(t[2] for t in bb) + 2); y1 = min(H, max(t[3] for t in bb) + 2); w, h = x1 - x0, y1 - y0
    s = Image.new("RGBA", (w * n, h * 2 + 2), (120, 140, 100, 255))
    for r, row in enumerate((a, b)):
        for i, im in enumerate(row):
            c = im.crop((x0, y0, x1, y1)); s.alpha_composite(c, (i * w, r * (h + 2)))
    s.resize((s.width * z, s.height * z), 0).save(path)


def check(a, b, m, pal, tag):
    """the difference against today lies inside the mask, no new colour, no loose pixel that today's frame has not"""
    A, B = a.load(), b.load(); W, H = a.size
    diff = {(x, y) for x in range(W) for y in range(H) if A[x, y] != B[x, y]}
    out = diff - m; new = {B[p][:3] for p in diff if B[p][3] and B[p][:3] not in pal}
    def lone(P): return {(x, y) for x in range(1, W - 1) for y in range(1, H - 1) if P[x, y][3] and not any(
        P[x + i, y + j][3] for i in (-1, 0, 1) for j in (-1, 0, 1) if i or j)}
    cut = sum(1 for p in diff if A[p][3] and not B[p][3])
    print(f"{tag}: {len(diff)} of {len(m)} mask px changed, outside {len(out)}, new colours {len(new)}, loose {len(lone(B) - lone(A))}, cleared {cut}")
