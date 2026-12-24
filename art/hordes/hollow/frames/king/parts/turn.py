"""Turn a stamp without blurring it: 8x by Scale2x three times, turned, read back by the commonest colour in each 8x8 cell.
    from turn import turn; im, (ax, ay) = turn('sword.png', pivot=(x, y), lean=40)   # lean: degrees from vertical, + = tip to the right"""
import math
from pathlib import Path
import numpy as np
from PIL import Image
DRAWN = 19.3   # the lean sword.png is drawn at
def scale2(a):
    p = np.pad(a, 1, constant_values=0); E = p[1:-1, 1:-1]; B, D, F, H = p[:-2, 1:-1], p[1:-1, :-2], p[1:-1, 2:], p[2:, 1:-1]
    ok = (B != H) & (D != F); o = np.zeros((a.shape[0] * 2, a.shape[1] * 2), a.dtype)
    o[::2, ::2] = np.where(ok & (D == B), D, E); o[::2, 1::2] = np.where(ok & (B == F), F, E)
    o[1::2, ::2] = np.where(ok & (D == H), D, E); o[1::2, 1::2] = np.where(ok & (H == F), F, E); return o
def turn(src, pivot, lean, flip=False, drawn=DRAWN):
    im = src if isinstance(src, Image.Image) else Image.open(src if Path(src).exists() else Path(__file__).parent / src)
    a = np.array(im.convert("RGBA")).astype(np.uint32); a[a[..., 3] < 128] = 0
    c = (a[..., 0] << 16 | a[..., 1] << 8 | a[..., 2]) + 1; c[a[..., 3] == 0] = 0; c = c.astype(np.int64); px, py = pivot
    if flip: c = c[:, ::-1]; px = c.shape[1] - 1 - px; drawn = -drawn
    if abs(lean - drawn) < .5: o = c; ax, ay = round(px), round(py)
    else:
        b = scale2(scale2(scale2(c))); R = int(math.hypot(*c.shape)) + 3; n = 2 * R + 1; t = math.radians(lean - drawn); cs, sn = math.cos(t), math.sin(t)
        s = (np.arange(n * 8) + .5) / 8 - R - .5; X, Y = np.meshgrid(s, s)
        u = np.floor((cs * X + sn * Y + px + .5) * 8).astype(int); v = np.floor((-sn * X + cs * Y + py + .5) * 8).astype(int)
        good = (u >= 0) & (v >= 0) & (u < b.shape[1]) & (v < b.shape[0]); big = np.where(good, b[v.clip(0, b.shape[0] - 1), u.clip(0, b.shape[1] - 1)], 0)
        cells = big.reshape(n, 8, n, 8).transpose(0, 2, 1, 3).reshape(n, n, 64); o = np.zeros((n, n), np.int64)
        for y, x in zip(*np.where(cells.any(-1))):
            k, m = np.unique(cells[y, x], return_counts=True); e = m[k == 0].sum()
            if e <= 32: k, m = k[k > 0], m[k > 0]; o[y, x] = k[m.argmax()]
        ax = ay = R
    out = np.zeros(o.shape + (4,), np.uint8); q = o - 1; on = o > 0
    out[on] = np.stack([q >> 16 & 255, q >> 8 & 255, q & 255, np.full_like(q, 255)], -1)[on]
    r = Image.fromarray(out); bb = r.getbbox(); return r.crop(bb), (ax - bb[0], ay - bb[1])
