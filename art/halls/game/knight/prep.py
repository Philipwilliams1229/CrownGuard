#!/usr/bin/env python3
"""The Knight Garrison's set: takes the painted pennants and the campfire's flame off the nine picked buildings
(art/halls/pixellab-forms/picked/knight_*.png; both move in the game) and writes pics/ and hall.json. Run it, then
scripts/build-newhalls.py knight. No crew stands on this hall: one BACK picture a form, and only the Basilica has a FRONT
(its dome, laid over the flag that flies behind it).   Units: art px; the anchor (tower.x, tower.y) is (56, 117): the house's
footing stands at +11 as the old hall's did, the yard runs on to +29, inside the hall's footing (data/hallfoot.js)."""
import json, os
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../pixellab-forms/picked/knight_%s.png'; os.makedirs(H + '/pics', exist_ok=True)
OX, OY = 56, 117
FORMS = '1 2 3 a aa ab b ba bb'.split()
R = lambda f: (lambda a: (a.__setitem__(a[..., 3] < 128, 0), a)[1])(np.array(Image.open(P % f).convert('RGBA')))
# each pennant: (colour, the cloth's box, a pixel in it), then where its clip's pole stands: pole column, top row
FLAG = {'1': ('blue', (61, 59, 74, 70), (62, 63), 60, 55), '2': ('blue', (60, 58, 74, 68), (61, 62), 59, 53), '3': ('blue', (60, 58, 74, 68), (61, 62), 59, 53),
        'a': ('gold', (60, 58, 74, 68), (61, 62), 59, 53), 'aa': ('gold', (60, 58, 74, 68), (61, 62), 59, 53), 'ab': ('gold', (60, 57, 76, 66), (59, 67), 59, 53),
        'b': ('green', (61, 51, 78, 60), (55, 64), 60, 47), 'ba': ('green', (61, 51, 78, 60), (55, 64), 60, 47), 'bb': ('green', (61, 51, 78, 60), (55, 64), 60, 47)}
CLIP = {'aa': 'a', 'ab': 'a', 'ba': 'b', 'bb': 'b'}
nb = lambda c: np.roll(c, 1, 0) | np.roll(c, -1, 0) | np.roll(c, 1, 1) | np.roll(c, -1, 1)
def cloth(a, f):
    k, (x0, y0, x1, y1), (sy, sx), _, _ = FLAG[f]; r, g, b = (a[..., i].astype(int) for i in range(3)); yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
    box = (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1) & (a[..., 3] > 0)
    m = {'blue': (b - r > 40) & (b > 60), 'gold': (r - b > 90) & (r > 150) & (g > 90), 'green': (g - r > 12) & (g > 35) | (r - b > 70) & (r > 120)}[k] & box
    if f == 'ab': m &= ~dome(a)
    c = np.zeros_like(m); st = [(sy, sx)] if m[sy, sx] else [tuple(p) for p in np.argwhere(m)[:1]]
    while st:
        y, x = st.pop()
        if m[y, x] and not c[y, x]: c[y, x] = 1; st += [(y + i, x + j) for i in (-1, 0, 1) for j in (-1, 0, 1)]
    return c | (nb(c) & ((a[..., :3].max(-1) < (60 if k != 'gold' else 45)) | (a[..., 3] > 0) & (yy < 58) & (k == 'green')) & box & ~(dome(a) if f == 'ab' else box & False))
def dome(a): yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; return (((xx + .5 - 59) / 15) ** 2 + ((yy - 83) / 21) ** 2 <= 1) & (yy < 83)
def specks(a, n=14):
    """what is left of a cloth's outline in the air: loose bits under n px"""
    seen = np.zeros(a.shape[:2], bool)
    for y, x in np.argwhere(a[..., 3] > 0):
        if seen[y, x] or y > 95: continue
        st, c = [(y, x)], []
        while st:
            p, q = st.pop()
            if 0 <= p < a.shape[0] and 0 <= q < a.shape[1] and a[p, q, 3] and not seen[p, q]: seen[p, q] = 1; c.append((p, q)); st += [(p + i, q + j) for i in (-1, 0, 1) for j in (-1, 0, 1)]
        if len(c) < n:
            for p, q in c: a[p, q] = 0
def fire(a):
    """the painted flame and its sparks -> the ground and stones beside them; returns the flame's foot"""
    r, g, b = (a[..., i].astype(int) for i in range(3)); m = (r > 165) & (r - b > 75) & (a[..., 3] > 0); m[:125] = 0; m[142:] = 0; m[:, :49] = 0; m[:, 63:] = 0
    if m.sum() < 8: return None
    ys, xs = np.where(m); body = ys >= 129; src = a.copy(); d = m | nb(m) & (r > 120) & (r - b > 60) & (np.mgrid[:a.shape[0], :a.shape[1]][0] >= 125)
    for y, x in zip(*np.where(d)):
        for k in range(1, 14):
            c = [q for q in (x - k, x + k) if not d[y, q] and src[y, q, 3]]
            if c: a[y, x] = src[y, c[0]]; break
    return float(xs[body].mean()) + .5, int(ys.max()) + 1
if __name__ == '__main__':
    forms, clips = {}, {}; B = R('b'); lean = cloth(B, 'b')
    for f in FORMS:
        a = R(f); raw = a.copy(); m = cloth(a, f); k, _, _, px, top = FLAG[f]; front = None
        a[m] = 0
        if f in ('3', 'a', 'aa', 'ab'): h = m & ~lean; a[h] = B[h]                          # the palisade behind the cloth (the same stakes stand bare in "b")
        if f in ('3', 'a', 'aa', 'ab'): z = np.zeros_like(m); z[57:66, 62:78] = 1; a[z & (B[..., 3] == 0) & ~(dome(a) if f == 'ab' else z & False)] = 0
        t = fire(a); live, lights = [], []
        if f == 'ba': a[40:72, 83:107] = 0; live.append(dict(kind='clip', clip='flag.ba2', x=83 - OX, y=40 - OY, wind=True))   # the two lances' heads and pennons, cut whole
        live.insert(0, dict(kind='clip', clip='flag.' + CLIP.get(f, f), x=px - OX, y=top - OY, wind=True))
        if f == 'ab':
            yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; front = raw.copy(); front[~((dome(raw) | (yy < 66) & (abs(xx - 58) < 9)) & ~m)] = 0; specks(front)
        if t:
            live.append(dict(kind='flame', x=round(t[0] - OX), y=t[1] - OY, w=6, h=11)); lights.append(dict(key='torch', x=round(t[0] - OX), y=t[1] - OY - 5, r=24, col='#ffa040', a=.7))
        if f == 'ab': lights += [dict(key='dome', x=x - OX, y=112 - OY, r=15, col='#ffd45a', a=.5) for x in (42, 74)] + [dict(key='dome', x=58 - OX, y=50 - OY, r=18, col='#ffd45a', a=.6)]
        specks(a); Image.fromarray(a).save(f'{H}/pics/{f}_back.png'); o = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png')
        if front is not None: Image.fromarray(front).save(f'{H}/pics/{f}_front.png'); o['front'] = f'pics/{f}_front.png'
        o.update(shadow=dict(rx=40, ry=15, dx=3, dy=15), live=live, lights=lights)
        if f != 'ab': o['smoke'] = [69.5 - OX, (70 if f == '1' else 72) - OY]
        else: o['ring'] = dict(x=56.5 - OX, y=127 - OY, rx=35, ry=15.5)
        forms[f] = o
    for f in '123ab': clips['flag.' + f] = dict(dir=f'clips/flag_{f}', ms=900, order=list(range(8)), loop=True, ox=14, oy=18)
    clips['flag.ba2'] = dict(dir='clips/flag_ba2', ms=900, order=list(range(8)), loop=True, ox=14, oy=14)
    for f, src in (('base', '2'), ('a', 'a'), ('b', 'b')):                              # the rally flag: the hall's own pennant on a longer pole
        os.makedirs(f'{H}/clips/rally_{f}', exist_ok=True)
        for i in range(8):
            a = np.array(Image.open(f'{H}/clips/flag_{src}/{i:02d}.png')); ys = np.where(a[..., 3])[0]; bot = ys.max(); s = {'base': 4, 'a': 2, 'b': 2}[f]
            for k in range(1, 12): a[bot + k] = a[bot - s + (k % s if s > 2 else 0)]
            Image.fromarray(a).save(f'{H}/clips/rally_{f}/{i:02d}.png')
        clips['rally.' + f] = dict(dir=f'clips/rally_{f}', ms=900, loop=True, ox=14, oy=bot + 12)
    json.dump(dict(forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1, default=lambda v: v.item())
