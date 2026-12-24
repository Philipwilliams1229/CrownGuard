#!/usr/bin/env python3
"""The Archer Tower's set: cuts the nine picked buildings (art/halls/pixellab-forms/picked/archer_*.png) into the picture
behind the men and the fence before them, takes the flag and the torch flame off (both move in the game), and writes
hall.json. Run it, then scripts/build-newhalls.py archer.   Units: art px; the anchor (tower.x, tower.y) is (56, 174)."""
import json, os, glob
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../pixellab-forms/picked/archer_%s.png'; os.makedirs(H + '/pics', exist_ok=True)
OX, OY = 56, 174
TOP = {'1': 79, '2': 67, '3': 51, 'a': 51, 'aa': 51, 'ab': 3, 'b': 13, 'ba': 13, 'bb': 13}          # the flagpole's top
DY = lambda f: {'1': 68, '2': 56}.get(f, 40 if f[0] in '3a' else 0)                                # each deck's drop below the tallest
def rail(a, f):
    """the near fence and its posts (one geometry for all nine decks): drawn again over the men's shins"""
    a = a.copy(); yy, x = np.mgrid[:a.shape[0], :a.shape[1]]; y = yy - DY(f)
    cv = np.where((x >= 44) & (x <= 50) | (x >= 66) & (x <= 70), 46, np.where((x > 50) & (x < 66), 49, np.where(x < 33, 44, np.where(x < 44, 45 + (x - 33) * .4, np.where(x < 80, 45 + (79 - x) * .4, 44)))))
    R = y >= cv
    if f == 'aa': R = (y >= 59) | (R & ((x >= 44) & (x <= 50) | (x >= 66) & (x <= 71) | (x <= 35) | (x >= 77))) | ((y >= 44) & (((x >= 44) & (x <= 50)) | ((x >= 66) & (x <= 70))))
    if f == '2': R |= (x >= 69) & (y >= 38)
    if f == 'a': R |= (x >= 74) & (y >= 36)
    a[~(R & (y < 74))] = 0; return a
def flag(a, f):
    t = TOP[f]; a[t + 2:t + 18, 47 if f == 'ab' else 44:{'ab': 92, 'bb': 62}.get(f, 65)] = 0
def torch(a):
    """the painted flame -> the stone beside it; returns its foot (the top of the iron)"""
    r, g, b = (a[..., i].astype(int) for i in range(3)); m = (r > 150) & (r - b > 60) & (a[..., 3] > 0)
    m[:128] = 0; m[146:] = 0; m[:, :71] = 0; m[:, 86:] = 0
    if m.sum() < 6: return None
    ys, xs = np.where(m); d = m.copy()
    for _ in range(1): d |= np.roll(d, 1, 0) | np.roll(d, -1, 0) | np.roll(d, 1, 1) | np.roll(d, -1, 1)
    foot = (float(xs.mean()) + .5, int(ys.max()) + 1, int(xs.max() - xs.min()) + 1, int(ys.max() - ys.min()) + 1)
    d[foot[1]:] = 0; src = a.copy()
    for y, x in zip(*np.where(d)):
        for k in range(1, 14):
            c = [q for q in (x - k, x + k) if 0 <= q < a.shape[1] and not d[y, q] and src[y, q, 3]]
            if c: a[y, x] = src[y, c[0]]; break
    return foot
T3 = lambda m: [dict(fig=m[1], x=-17, y=0), dict(fig=m[2], x=17, y=0), dict(fig=m[0], x=0, y=-8)]   # (order = the engine's spots: left, right, back)
G, B, K = ['g1', 'g2', 'g3'], ['briar1', 'briar2', 'briar3'], ['hawk1', 'hawk2', 'hawk3']
MEN = {'1': [dict(fig='g2', x=2, y=0)], '2': [dict(fig='g2', x=-14, y=0), dict(fig='g3', x=12, y=0)], '3': T3(G), 'a': T3(G), 'aa': T3(B), 'ab': T3(K),
       'b': [dict(fig='longbow', x=4, y=-1)], 'ba': [dict(fig='gunner', x=-17, y=-3)], 'bb': [dict(fig='dragon', x=2, y=-1)]}
forms, clips = {}, {}
for f in TOP:
    a = np.array(Image.open(P % f).convert('RGBA')); a[a[..., 3] < 128] = 0; flag(a, f); t = torch(a) if f != '1' else None
    Image.fromarray(a).save(f'{H}/pics/{f}_back.png'); Image.fromarray(rail(a, f)).save(f'{H}/pics/{f}_front.png')
    deck = 55 + 5 + DY(f) - OY                                                                       # the front men's feet
    F = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png', front=f'pics/{f}_front.png', crew=[{**m, 'y': m['y'] + deck} for m in MEN[f]],
             shadow=dict(rx=36, ry=8, dx=5, dy=10), live=[dict(kind='clip', clip=f'flag.{f}', x=(42 if f == 'ab' else 39) - OX, y=TOP[f] - OY, wind=True)], lights=[])
    clips[f'flag.{f}'] = dict(dir=f'clips/flag_{f}', ms=900, loop=True, order=list(range(8)), ox=8 if f == 'ab' else 10, oy=20)
    if t:
        F['live'].append(dict(kind='flame', x=round(t[0] - OX), y=t[1] - OY, w=min(6, t[2]), h=max(8, min(11, t[3]))))
        F['lights'].append(dict(key='torch', x=round(t[0] - OX), y=t[1] - OY - 3, r=19, col='#ffa040', a=.75))
    F['fist'] = [16, -34]
    if f == 'ba': F['siege'] = dict(x=12, y=3 + deck, nose=[24, -20])
    if f == 'aa': F['brew'] = dict(x=44, y=-19); F['lights'].append(dict(key='brew', x=44, y=-19, r=16, col='#8ce05a', a=.6))
    if f in ('b', 'ba'): F['lights'].append(dict(key='window', x=0, y=-54, r=12, col='#ffb050', a=.5))
    forms[f] = F
for w in G + B + K + ['longbow', 'dragon']:
    L = 12 if w == 'dragon' else 13          # the frame the arrow flies on: left out (the engine draws the arrow)
    c = dict(ox=32, oy=60)
    clips[w + '.shoot'] = dict(dir=f'clips/{w}_shoot', order=[i for i in range(17) if i != L], ms=1900, hit=L / 15, **c); clips[w + '.idle'] = dict(dir=f'clips/{w}_idle', order=list(range(8)), ms=2400, loop=True, **c)
clips['gunner.idle'] = dict(dir='clips/gunner_idle', order=list(range(8)), ms=2600, loop=True, ox=32, oy=60)
clips['gunner.wind'] = dict(dir='clips/gunner_wind', ms=1600, ox=32, oy=60); clips['siege.shoot'] = dict(dir='clips/siege', order=[3, 4, 5, 6, 7, 8, 9, 10, 12], ms=1600, hit=0, ox=32, oy=60)
extra = json.load(open(H + '/tune.json')) if os.path.exists(H + '/tune.json') else {}
for k, v in extra.get('clips', {}).items(): clips[k].update(v)
json.dump(dict(forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1)
