# pl-levy.py: PixelLab redraws the silver tower on the Levy's shield in the side clips (../pixellab-redraw-brief.md).
#   python3 pl-levy.py sheet <out dir>          the 64 px crops, the 256 px sheet and its mask, for PixelLab
#   python3 pl-levy.py one <take> <sheet>        one PixelLab tower stamped in every frame (take b)
#   python3 pl-levy.py paste <take> <raw...>    cells of a raw result back into the frames, through the mask -> frames/levy/pl/<take>/
# The mask is the red face inside the shield's rim; the rim, the outline and the spear that crosses it stay today's.
import os, sys
import numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
F = R + 'frames/levy/'
W, A = 'walk/south-east', 'attack/south-east'
# clip, frame, seeds on the face, its first column, first and last row of the mask (the tower's zone and two rows round it)
FACE = [(W, 0, [(59, 48)], 58, 42, 58), (W, 1, [(59, 48)], 57, 42, 58), (W, 2, [(57, 48)], 55, 41, 57), (W, 3, [(55, 48)], 53, 40, 56),
        (W, 6, [(57, 46)], 56, 39, 56), (W, 7, [(59, 48)], 58, 40, 56), (A, 0, [(57, 45)], 55, 37, 53), (A, 1, [(56, 45)], 55, 35, 51),
        (A, 2, [(55, 42)], 54, 33, 49), (A, 3, [(59, 44)], 58, 36, 50), (A, 8, [(59, 45), (60, 57)], 58, 41, 57),
        (A, 9, [(56, 47)], 55, 41, 57), (A, 10, [(57, 45), (58, 56)], 56, 41, 57)]
load = lambda c, k: np.array(Image.open(f'{F}{c}/frame_{k:03d}.png').convert('RGBA'))
dark = lambda p: p[3] == 0 or int(p[:3].max()) < 48
def mask(i):
    c, k, seeds, x0, y0, y1 = FACE[i]; a = load(c, k); m = np.zeros(a.shape[:2], bool); todo = list(seeds)
    while todo:
        x, y = todo.pop()
        if x < x0 or y < y0 or y > y1 or m[y, x] or dark(a[y, x]): continue
        if (c, k) == (A, 10) and 50 <= y <= 54: continue      # the spear's pennant
        m[y, x] = True; todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return m
CELL = 64
REF = ('walk/south', 0, 64, 52)                 # the design, seen from the front: the sheet's first cell, never masked
def corner(i): c, k, s, *_ = FACE[i]; return s[0][0] - 36, (FACE[i][3] + FACE[i][4]) // 2 - 32
def crop(a, x, y): return np.array(Image.fromarray(a).crop((x, y, x + CELL, y + CELL)))
def sheet(out):
    os.makedirs(out, exist_ok=True)
    big = np.zeros((256, 256, 4), 'uint8'); mk = np.zeros((256, 256, 3), 'uint8')
    cells = [crop(load(*REF[:2]), REF[2] - 32, REF[3] - 32)]
    for i in range(len(FACE)):
        x, y = corner(i); a = load(*FACE[i][:2]); cells.append(crop(a, x, y))
        n = i + 1; b = cells[-1].copy(); m = crop((mask(i) * 255).astype('uint8'), x, y) > 0
        b[m] = (150, 23, 36, 255); X, Y = n % 4 * 64, n // 4 * 64
        big[Y:Y + 64, X:X + 64] = b; mk[Y:Y + 64, X:X + 64][m] = 255
    big[:64, :64] = cells[0]
    for n, c in enumerate(cells): Image.fromarray(c).save(f'{out}/c{n:02d}.png')
    Image.fromarray(big).save(out + '/sheet.png'); Image.fromarray(mk).save(out + '/mask.png')
# his own colours: the face's red, the front tower's silver, its window's grey
TONE = {'r': (150, 23, 36, 255), 'S': (183, 199, 204, 255), 'w': (128, 124, 121, 255)}
MORE = dict(TONE, s=(159, 179, 185, 255), d=(131, 146, 155, 255))      # and the silver's two shades, for the towers left as drawn
ONE = (2, 3, 13)        # the tower stamped in every frame by "one": PixelLab's in the sheet's cell 2 (walk frame 1), its first row and height
def letters(cell, i, T=TONE):   # PixelLab's drawing under the mask, snapped to the three tones
    m = mask(i); x0, y0 = corner(i); o = {}
    for y, x in zip(*np.nonzero(m)):
        p = cell[y - y0, x - x0, :3].astype(int)
        o[x, y] = min(T, key=lambda t: ((np.array(T[t][:3]) - p) ** 2).sum())
    return o
def paste(take, raws, one=False):
    """raws: the 256 px sheet, or the 14 single cells in order. one: the same PixelLab tower in every frame, cut by the shield's edge"""
    big = [np.array(Image.open(r).convert('RGBA')) for r in raws]
    cells = big if len(big) > 1 else [big[0][n // 4 * 64:n // 4 * 64 + 64, n % 4 * 64:n % 4 * 64 + 64] for n in range(14)]
    if one:
        n, r0, h = ONE; src = letters(cells[n], n - 1); fx, fy = FACE[n - 1][3:5]
        tower = {(x - fx, y - fy - r0): t for (x, y), t in src.items() if r0 <= y - fy < r0 + h}
    for i, (c, k, seeds, fx, fy, _) in enumerate(FACE):
        a = load(c, k); out = a.copy(); got = letters(cells[i + 1], i, MORE)
        dx = 1 if (c, k) == (W, 3) else 0; dy = 1 if (c, k) == (A, 0) else 0         # where the face starts a pixel later
        for (x, y), t in got.items():
            if one: t = tower.get((x - fx - dx, y - fy - ONE[1] - dy), 'r')
            p = a[y, x].astype(int)
            if t == 'r' and p[0] > 100 and p[1] < 30 and p[2] < 45: continue             # red stays today's red
            out[y, x] = MORE[t]
        d = f'{F}pl/{take}/{c}'; os.makedirs(d, exist_ok=True); Image.fromarray(out).save(f'{d}/frame_{k:03d}.png')
    for c, ks in ((W, (4, 5)), (A, (4, 5, 6, 7))):              # edge-on, or the shield's inside: today's own
        for k in ks: Image.fromarray(load(c, k)).save(f'{F}pl/{take}/{c}/frame_{k:03d}.png')
if __name__ == '__main__' and sys.argv[1] == 'one': paste(sys.argv[2], sys.argv[3:], True)
if __name__ == '__main__' and sys.argv[1] == 'paste': paste(sys.argv[2], sys.argv[3:])
if __name__ == '__main__' and sys.argv[1] == 'sheet': sheet(sys.argv[2])
