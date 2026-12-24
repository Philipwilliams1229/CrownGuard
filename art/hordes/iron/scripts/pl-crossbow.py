# pl-crossbow.py: PixelLab redraws the Crossbowman's left arm (screen right) in the view toward us (../pixellab-redraw-brief.md).
# His upper body is the same drawing in every one of these frames, only moved, so PixelLab's ONE arm is stamped where each frame stands.
#   python3 pl-crossbow.py guide <out dir>       the figure and its mask for PixelLab (arm.png, blank.png, mask.png)
#   python3 pl-crossbow.py paste <a|b>          -> frames/crossbow/pl/<take>/
import os, sys
import numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
F = R + 'frames/crossbow/'
AT = [('walk/south', k, d) for k, d in enumerate([(0, 0), (-1, 1), (-1, 1), (0, 0), (0, 0), (0, 1), (0, 1), (0, 0)])] + [
    ('shoot/south', 10, (0, 0)), ('shoot/south', 11, (0, 0)), ('shootWalk/south', 10, (-1, 1)), ('shootWalk/south', 11, (0, 0))]
load = lambda c, k: np.array(Image.open(f'{F}{c}/frame_{k:03d}.png').convert('RGBA'))
MASK1 = [(27, 28, 45, 52), (29, 30, 45, 54), (31, 35, 46, 56), (36, 36, 47, 57), (37, 37, 48, 57), (38, 39, 49, 57), (40, 42, 50, 56)]
def mask(rows=MASK1):
    m = np.zeros((84, 84), bool)
    for y0, y1, x0, x1 in rows:
        m[y0:y1 + 1, x0:x1 + 1] = True
    a = load('walk/south', 0).astype(int)                      # the crossbow itself is not touched
    for y in range(36, 43):
        for x in range(45, 53):
            c = a[y, x]
            if c[3] and max(c[:3]) - min(c[:3]) < 12 and max(c[:3]) > 60: m[y, x] = False
    return m
MASK2 = [(30, 30, 47, 54), (31, 35, 46, 56), (36, 36, 47, 57), (37, 37, 48, 57), (38, 39, 49, 57), (40, 42, 50, 56)]   # the shoulder's top left alone
def guide(out):
    os.makedirs(out, exist_ok=True); a = load('walk/south', 0); m = mask()
    Image.fromarray(a).save(out + '/arm.png'); b = a.copy(); b[m] = 0; Image.fromarray(b).save(out + '/blank.png')
    k = np.zeros((84, 84, 3), 'uint8'); k[m] = 255; Image.fromarray(k).save(out + '/mask.png')
    m = mask(MASK2); b = a.copy(); b[m] = 0; Image.fromarray(b).save(out + '/blank2.png')
    k = np.zeros((84, 84, 3), 'uint8'); k[m] = 255; Image.fromarray(k).save(out + '/mask2.png')
if __name__ == '__main__' and sys.argv[1] == 'guide': guide(sys.argv[2])
INK = (22, 20, 31, 255)
TAKE = {'a': ('b-arm-s2.png', MASK1, 29, []),        # raw, its mask, the first row used, the holes in the outline closed after PixelLab
        'b': ('c-blank2-s3.png', MASK2, 30, [(53, 39), (51, 43), (52, 43)])}
def arm(take):
    """PixelLab's arm for walk frame 0, in the figure's own colours: {(x, y): colour}"""
    raw, rows, top, holes = TAKE[take]; r = np.array(Image.open(F + 'pl/raw/' + raw).convert('RGBA')); a = load('walk/south', 0)
    pal = np.array(sorted({tuple(p) for p in a[a[..., 3] == 255].tolist()})); o = {}
    for y, x in zip(*np.nonzero(mask(rows))):
        if y < top: continue
        p = r[y, x].astype(int); o[x, y] = pal[((pal[:, :3] - p[:3]) ** 2).sum(1).argmin()] if p[3] > 127 else np.zeros(4, int)
    for x, y in holes: o[x, y] = np.array(INK)
    return o
def paste(take):
    o = arm(take)
    for c in ('shoot/south', 'shootWalk/south'):                 # the frames that hold the crossbow up: today's own
        d = f'{F}pl/{take}/{c}'; os.makedirs(d, exist_ok=True)
        for k in range(10): Image.fromarray(load(c, k)).save(f'{d}/frame_{k:03d}.png')
    for c, k, (dx, dy) in AT:
        f = load(c, k)
        for (x, y), p in o.items(): f[y + dy, x + dx] = p
        d = f'{F}pl/{take}/{c}'; os.makedirs(d, exist_ok=True); Image.fromarray(f).save(f'{d}/frame_{k:03d}.png')
if __name__ == '__main__' and sys.argv[1] == 'paste': paste(sys.argv[2])
