"""A small pixel painter that copies the look of the PixelLab sprites, by hand, with no
PixelLab calls. The look, measured off the approved archer tower and the new heroes:
  - a near-black warm outline round every part, one pixel;
  - few flat tones a material (5 to 7), stepping hard, from a coloured dark to a warm light;
  - shapes modelled big and round first, then broken by small clusters (never dither);
  - chunky, oversized features (door, straps, banner) with gold edges that catch the light.
Every part is a mask plus a brightness field (0..1); the field is cut to the material's ramp.
Coordinates are art pixels from the hall's anchor, y down, as src/render/pix/hall-*.js."""
import numpy as np
from PIL import Image

def hexes(s): return [tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) for h in s.split()]
INK = (10, 7, 12)
RAMP = {
 # violet shade to warm light: the spire's own stone, beside the archer tower's plain grey
 'stone': hexes('191624 2b2737 403b4b 5a5462 78717a 9a9292 bdb3a8 ded5c4'),
 'trim':  hexes('26202e 433c49 675f69 8d8587 b3aaa2 d5cbbb f3ecdc'),
 'oak':   hexes('1e110c 331c12 4c2a18 693c20 87502a a9683a cb8a4c'),
 'gold':  hexes('3a1f10 6b3c16 9c5f1f cb8a2c eab548 fbdc82 fff6cc'),
 'cloth': hexes('160e26 26183f 3a2560 523686 6f4fa8 9272c6 b9a0e0'),
 'slate': hexes('150e26 251a42 3c2b66 58418c 755cad 9880c8 c3b2e2'),
 'blue':  hexes('0d1526 17263f 233c60 335686 4d79ad 7ba6cf'),
 'iron':  hexes('0f0f16 23242e 3b3d49 5d606c 8b8f99 c2c6ca'),
 'moss':  hexes('17200f 28361a 3f5423 5b7430 7f9640'),
 'gem':   hexes('4a1f86 7a3cc4 a868ec d3a4ff f6e6ff ffffff'),
 'glass': hexes('7a3410 c0641c f09a30 ffcf62 fff2b4'),
 'skin':  hexes('4d2a1e 7d4a32 b0754f d9a077 f3c79c'),
 'white': hexes('4a4658 7b7688 aca7b0 d5d1d0 f2efe8 ffffff'),
 'dark':  hexes('0c0a14 171423 241f33'),
}

class Art:
    def __init__(s, w, h, ox, oy):
        s.w, s.h, s.ox, s.oy, s.k = w, h, ox, oy, 1.0
        s.rgb = np.zeros((h, w, 3), np.uint8); s.a = np.zeros((h, w), bool)
        y, x = np.mgrid[0:h, 0:w]; s.X, s.Y = x - ox + 0.0, y - oy + 0.0
    def empty(s): return np.zeros((s.h, s.w), bool)
    # ---- noise: smooth patches, the size of a brush dab
    def noise(s, sx, sy, seed, X=None, Y=None):
        X = s.X if X is None else X; Y = s.Y if Y is None else Y
        gx, gy = X / sx + 500, Y / sy + 500; ix, iy = np.floor(gx).astype(int), np.floor(gy).astype(int); fx, fy = gx - ix, gy - iy
        fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
        g = lambda a, b: rnd(a, b, seed)
        return (g(ix, iy) * (1 - fx) + g(ix + 1, iy) * fx) * (1 - fy) + (g(ix, iy + 1) * (1 - fx) + g(ix + 1, iy + 1) * fx) * fy - 0.5
    # ---- lay a part: its ink first (over what stands behind), then its tones
    def part(s, m, tone, ramp, line=True, ink=INK, clean=True, clip=None):
        if clip is not None: m = m & clip
        if not m.any(): return m
        if line:
            r = grow(m) & ~m
            if clip is not None: r &= clip
            s.rgb[r] = ink; s.a |= r
        R = np.array(RAMP[ramp] if isinstance(ramp, str) else ramp, np.uint8); n = len(R)
        t = np.broadcast_to(np.asarray(tone, float), m.shape)
        k = np.clip(np.floor(t * n), 0, n - 1).astype(int)
        if clean: k = tidy(k, m)
        s.rgb[m] = R[k][m]; s.a |= m
        return m
    def dots(s, pts, col):
        for x, y in pts:
            i, j = int(round(x * s.k + s.ox)), int(round(y * s.k + s.oy))
            if 0 <= i < s.w and 0 <= j < s.h: s.rgb[j, i] = col; s.a[j, i] = True
    def shade(s, m, k, tint=(14, 8, 26)):
        """darken what is there toward a coloured dark, in one step (a cast shadow)"""
        m = m & s.a; s.rgb[m] = (s.rgb[m] * (1 - k) + np.array(tint) * k).astype(np.uint8)
    def glow(s, x, y, r, col, k, steps=3, only=None):
        """a light on what is already painted, in flat steps, brighter stone taking more of it"""
        d = np.hypot(s.X - x, s.Y - y) / r; f = np.ceil(np.clip(1 - d, 0, 1) * steps) / steps * k
        if only is not None: f = f * only
        lum = s.rgb.max(axis=2) / 255.0; f = (f * np.clip(lum * 1.5, 0.0, 1))[..., None] * s.a[..., None]
        s.rgb[:] = np.clip(s.rgb + (255 - s.rgb) * (np.array(col) / 255.0) * f, 0, 255).astype(np.uint8)
    def stamp(s, rows, x, y, legend, line=False):
        """a hand-pixelled grid; (x, y) is its top left. legend: letter -> (ramp, step) or a colour"""
        m = s.empty(); cells = []
        for j, r in enumerate(rows):
            for i, c in enumerate(r):
                if c in legend:
                    X, Y = i + x + s.ox, j + y + s.oy
                    if 0 <= X < s.w and 0 <= Y < s.h: m[Y, X] = True; cells.append((Y, X, legend[c]))
        if line: r = grow(m) & ~m; s.rgb[r] = INK; s.a |= r
        for Y, X, v in cells: s.rgb[Y, X] = RAMP[v[0]][v[1]] if isinstance(v[0], str) else v; s.a[Y, X] = True
    def over(s, o):
        m = o.a; s.rgb[m] = o.rgb[m]; s.a |= m
    def image(s): return Image.fromarray(np.dstack([s.rgb, s.a.astype(np.uint8) * 255]), 'RGBA')
    # ---- masks
    def ell(s, cx, cy, rx, ry): return ((s.X - cx) / rx) ** 2 + ((s.Y - cy) / ry) ** 2 <= 1
    def rect(s, x0, y0, x1, y1): return (s.X >= x0) & (s.X <= x1) & (s.Y >= y0) & (s.Y <= y1)
    def poly(s, pts):
        m = s.empty(); n = len(pts)
        for i in range(n):
            (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
            if y0 == y1: continue
            c = (y0 > s.Y) != (y1 > s.Y); m ^= c & (s.X < (x1 - x0) * (s.Y - y0) / (y1 - y0) + x0)
        return m
    def tube(s, pts, w):
        """a stroke through points; w a number or one a point. returns mask, signed side (-1..1), along (0..1)"""
        m = s.empty(); side = np.zeros((s.h, s.w)); al = np.zeros((s.h, s.w)); best = np.full((s.h, s.w), 9e9)
        ws = w if isinstance(w, (list, tuple)) else [w] * len(pts); N = len(pts) - 1
        for i in range(N):
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]; dx, dy = x1 - x0, y1 - y0; L2 = dx * dx + dy * dy or 1
            t = np.clip(((s.X - x0) * dx + (s.Y - y0) * dy) / L2, 0, 1); px, py = s.X - x0 - t * dx, s.Y - y0 - t * dy
            d = np.hypot(px, py); ww = ws[i] + (ws[i + 1] - ws[i]) * t; q = d / ww; hit = q <= 1; nr = q < best
            best = np.where(nr, q, best); m |= hit
            # lit from the upper left: the side field is the offset along that light
            side = np.where(nr, (px * -0.6 + py * -0.8) / ww, side); al = np.where(nr, (i + t) / N, al)
        return m, side, al

def rnd(a, b, seed):
    v = np.sin(np.asarray(a) * 127.1 + np.asarray(b) * 311.7 + seed * 74.7) * 43758.5453
    return v - np.floor(v)
def grow(m):
    g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; return g
def shrink(m): return ~grow(~m)
def tidy(k, m):
    """a lone pixel of a tone joins a neighbour: clusters, not dither"""
    K = np.where(m, k, -1); P = np.pad(K, 1, constant_values=-1)
    nb = np.stack([P[:-2, 1:-1], P[2:, 1:-1], P[1:-1, :-2], P[1:-1, 2:]])
    lone = m & ~(nb == K).any(axis=0); val = np.where(nb < 0, 99, nb); near = np.take_along_axis(val, np.abs(val - k).argmin(axis=0)[None], 0)[0]
    return np.where(lone & (near < 99), near, k)

# ---- light on a round wall: the sun upper left, a core shadow, a little bounce at the far edge
def round_light(u):
    u = np.clip(u, -1, 1); w = np.sqrt(1 - u * u); lam = np.clip(-0.60 * u + 0.72 * w, 0, 1)
    return 0.19 + 0.63 * lam ** 1.15 + 0.10 * np.clip((u - 0.72) / 0.28, 0, 1) - 0.10 * np.clip((-u - 0.93) / 0.07, 0, 1)

def masonry(A, cx, r, sq, course, stone_w, seed, y0=0.0, rough=1.0):
    """brightness of a round wall built of coursed stone. r: number or array (a battered wall)"""
    u = np.clip((A.X - cx) / r, -0.999, 0.999); th = np.arcsin(u); w = np.sqrt(1 - u * u)
    yy = A.Y - w * r * sq - y0 + A.noise(9, 7, seed) * 1.6 * rough
    row = np.floor(yy / course); fy = yy - row * course
    s0 = th * np.mean(r) + rnd(row, 3, seed) * stone_w * 2 + 400; wob = A.noise(5, 3, seed + 3) * 1.4 * rough
    sx = (s0 + wob) / stone_w; col = np.floor(sx); wide = rnd(col, row, seed + 9)   # some joints are dropped: long stones
    f = sx - col; jl = (f * stone_w < 1.0) & (wide > 0.16); jt = fy < 1.0
    idc = np.where(wide > 0.16, col, col - 1); tone = rnd(idc, row, seed + 5) - 0.5
    t = round_light(u) + tone * 0.17 * rough + A.noise(3.2, 2.2, seed + 7) * 0.20 * rough
    t = t + np.where((fy >= 1) & (fy < 2.1), 0.11, 0) - np.where(fy > course - 1.1, 0.06, 0) + np.where((f * stone_w >= 1) & (f * stone_w < 2), 0.05, 0)
    lit = round_light(u)
    return np.where(jt | jl, lit * 0.56 - 0.02 + A.noise(3, 3, seed + 11) * 0.12, t), u
