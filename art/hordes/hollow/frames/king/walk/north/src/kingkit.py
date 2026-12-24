"""Shared by the Hollow King's front and back walks: the flame, the cape cloth, saving and checking.
Everything is his own still (king/pick/*.png) cut up and set per frame; no pixel is blended or rescaled."""
import math, json
from pathlib import Path
import numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent
HOL = HERE.parents[4]                      # art/hordes/hollow
KING = HOL / 'frames' / 'king'
N, MS = 8, 1400
def hx(s): return (int(s[:2], 16), int(s[2:4], 16), int(s[4:], 16), 255)
INK, DEEP = hx('15151d'), hx('0a0b12')
PURP = {hx(c) for c in ('6a2f97', '502278', '381a58', '241336')}
BROWN = {hx(c) for c in ('6b5f32', '433b24', '302c22')}
TEAL = {hx(c) for c in ('00c6b3', '2cf0e6', '0a7f7c', 'e8ffff')}
GREEN = hx('22493f')
NONE = (0, 0, 0, 0)
def load(p):
    im = Image.open(p).convert('RGBA'); return {(x, y): im.getpixel((x, y)) for y in range(im.height) for x in range(im.width) if im.getpixel((x, y))[3]}
def S(t): return math.sin(2 * math.pi * t)
def rnd(v): return int(math.floor(v + .5))

# ---- the flame: one tongue drawn by hand, 20 rows, climbing the blade 2.5 px a frame (20 rows a loop, so no seam)
TONGUE = """
dm..m.
dmb.m.
dmb.mb
dmbmmb
dbbmb.
mbbbm.
mbwbm.
mbbm..
dmbbm.
dmbm..
dmb..m
dmb.mm
dbb.mb
dbbmm.
mbbm..
mbm...
dmb...
dm....
dm....
dm...."""
TONGUE = TONGUE.split()
KEY = {'d': hx('0a7f7c'), 'm': hx('00c6b3'), 'b': hx('2cf0e6'), 'w': hx('e8ffff')}
def flame(edge, k, side=1, keep=(), top=-3):
    """edge: {row: x of the first flame pixel}; side +1 = the flame streams to the right; keep = pixels it must cover."""
    out = {}; rows = sorted(edge); y0, y1 = rows[0], rows[-1]
    for y in range(y0 + top, y1 + 1):
        e = edge.get(y, edge[y0] + side * 0); r = TONGUE[(y + rnd(k * 20 / N)) % 20]
        wide = 6 if y < y1 - 26 else 5 if y < y1 - 9 else 3 if y < y1 - 1 else 2
        for d, c in enumerate(r[:wide]):
            if y < y0 and d < 1: continue                    # above the tip only the loose tongue
            if c != '.': out[e + side * d, y] = KEY[c]
    for p in keep:
        if p not in out: out[p] = KEY['m'] if (p[0] + p[1] + k) % 3 else KEY['d']
    # no pixel hanging alone
    for p in [p for p in out if p not in keep and not any((p[0] + a, p[1] + b) in out for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b)]: del out[p]
    return out

# ---- cloth: rows sheared by whole pixels, the lower the later
def cloth(src, k, y0, y1, amp, sx, bob, lag=.12, late=.22, flare=0, mid=None, ripple=1.0, hem=1.3, wide=None):
    """src: {(x,y): colour}. t: his weight goes left / right as S(t); the hem follows late."""
    # wide(x) = how many px the hem stands further out (+) at column x
    t = k / N; out = {}; xs = [p[0] for p in src]; bx0, bx1 = min(xs) - 8, max(xs) + 9
    if mid is None: mid = (bx0 + bx1) / 2
    for y in range(y0 - 4, y1 + 5):
        u = min(1, max(0, (y - y0) / (y1 - y0)))
        base = sx * (1 - u) + amp * u ** 1.25 * S(t - lag - late * u)
        for x in range(bx0, bx1):
            rip = ripple * u * S(t - x / 26 - .4 * u)
            fl = flare * u * S(2 * t - .1 - .2 * u) * (1 if x > mid else -1)
            if wide: fl += wide(x) * u
            dy = bob * (1 - u) + hem * u ** 3 * S(t + x / 34)
            q = (x - rnd(base + rip * .8 + fl), y - rnd(dy))
            if q in src: out[x, y] = src[q]
    for (x, y), c in list(out.items()):                       # the ink line round it stays closed
        if c in PURP and any((x + a, y + b) not in out for a, b in ((1, 0), (-1, 0), (0, 1))): out[x, y] = INK
    return out

def clean(fr):
    """nothing loose: every speck not joined to him goes (torn tongues of flame of 3 px or more may fly)"""
    left = set(fr); parts = []
    while left:
        st = [left.pop()]; part = list(st)
        while st:
            x, y = st.pop()
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    q = (x + a, y + b)
                    if q in left: left.discard(q); st.append(q); part.append(q)
        parts.append(part)
    parts.sort(key=len)
    for part in parts[:-1]:
        if len(part) < 3 or not all(fr[p] in TEAL for p in part):
            for p in part: del fr[p]
    return fr
def finish(frames, out, W, H, ox, oy, off, ground):
    out = Path(out); (out / 'src').mkdir(parents=True, exist_ok=True); ims = []
    for k, f in enumerate(frames):
        im = Image.new('RGBA', (W, H))
        for (x, y), c in f.items():
            X, Y = x + off[0], y + off[1]
            assert 0 <= X < W and 0 <= Y < H, (k, X, Y)
            im.putpixel((X, Y), c)
        im.save(out / f'frame_{k:03}.png'); ims.append(im)
    json.dump({'ox': ox, 'oy': oy, 'ms': MS, 'hit': None, 'ground_row': ground}, open(out / 'anchor.json', 'w'))
    bg = (90, 120, 80, 255); st = Image.new('RGBA', (W * N, H), bg)
    for k, im in enumerate(ims): st.alpha_composite(im, (W * k, 0))
    st.resize((st.width * 3, H * 3), 0).save(out / 'strip.png')
    gs = []
    for im in ims:
        g = Image.new('RGBA', (W, H), bg); g.alpha_composite(im); gs.append(g.resize((W * 3, H * 3), 0).convert('P', palette=Image.ADAPTIVE))
    gs[0].save(out / 'loop.gif', save_all=True, append_images=gs[1:], duration=MS // N, loop=0)
    return ims
