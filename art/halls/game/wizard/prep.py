#!/usr/bin/env python3
"""The Wizard Spire's set: cuts the nine picked towers (art/halls/pixellab-forms/picked/wizard_*.png) into the picture behind
the mage and the parapet before him, takes the painted brazier flames, coil dots and bolt sparks off (they move in the game) and
writes hall.json. Run it, then scripts/build-newhalls.py wizard. Units: art px; the anchor (tower.x, tower.y) is (56, 174)."""
import json, os
import numpy as np, scipy.ndimage as N
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../pixellab-forms/picked/wizard_%s.png'; os.makedirs(H + '/pics', exist_ok=True)
OX, OY, FEET = 56, 174, 84                                    # his soles' line on the tallest deck
DY = lambda f: {'1': 28, '2': 14}.get(f, 0)                   # each deck's drop below the tallest
MAGE = {'1': 'm1', '2': 'm2', '3': 'm3', 'a': 'ma', 'aa': 'maa', 'ab': 'mab', 'b': 'mb', 'ba': 'mba', 'bb': 'mbb'}
def rail(a, f):
    """the near parapet, its merlons and finials: drawn again over his hem (the gap in the middle shows it)"""
    a = a.copy(); yy, x = np.mgrid[:a.shape[0], :a.shape[1]]; y = yy - DY(f)
    R = (y >= 81) & ~((x >= 56) & (x <= 61) & (y < 87)); R |= ((x <= 45) | (x >= 70 if f == '1' else x >= 77)) & (y >= (79 if f == '1' else 78))
    if f != '1': R |= (((x >= 42) & (x <= 47)) | ((x >= 70) & (x <= 75))) & (y >= 78) | (((x >= 43) & (x <= 46)) | ((x >= 71) & (x <= 74))) & (y >= 72) | ((x >= 41) & (x <= 48) & (y >= 76)) & (y <= 79) | ((x >= 70) & (x <= 76) & (y >= 76) & (y <= 79))
    a[~(R & (y < 92))] = 0; return a
def fire(a): r, g, b = (a[..., i].astype(int) for i in range(3)); return (a[..., 3] > 0) & (r > 200) & (r - b > 90)
def cut(a, m):
    """takes painted flames off a wall: filled from the nearest lit stone"""
    ok = ~m & (a[..., 3] > 0) & (a[..., :3].max(-1) > 90); i = N.distance_transform_edt(~ok, return_distances=False, return_indices=True, sampling=(1, .8))
    a[m] = a[i[0][m], i[1][m]]
def pieces(a, y1, keep=60):
    """the loose painted specks above row y1 (sparks, dots)"""
    L, n = N.label(a[..., 3] > 0, np.ones((3, 3))); s = N.sum(a[..., 3] > 0, L, range(1, n + 1)); m = np.zeros(L.shape, bool)
    for i, k in enumerate(s, 1):
        if k < keep: m |= L == i
    m[y1:] = 0; return m
forms, clips = {}, {}
for f, who in MAGE.items():
    a = np.array(Image.open(P % f).convert('RGBA')); a[a[..., 3] < 128] = 0; live, lights = [], []; X = lambda x: x - OX; Y = lambda y: y - OY
    if f in ('a', 'aa'):
        for x0, x1, cx in ((24, 40, 33.5), (74, 92, 82) if f == 'a' else (74, 92, 81.5)):
            m = np.zeros(a.shape[:2], bool); m[44:62, x0:x1] = 1; a[m & (a[..., 3] > 0) & (fire(a) | (a[..., 0] > 120) & (a[..., 1] < 100) & (a[..., 2] < 70) & (np.arange(a.shape[0])[:, None] < 62) | (a[..., 0] > 190) & (a[..., 2] < 120) | (a[..., 0] > 240))] = 0
            live.append(dict(kind='flame', x=X(cx), y=Y(62), w=9, h=13)); lights.append(dict(key='torch', x=X(cx), y=Y(57), r=22, col='#ffa040', a=.8))
    if f == 'aa':
        for x0, x1, cx in ((37, 47, 41.5), (71, 80, 75.5)):
            m = np.zeros(a.shape[:2], bool); m[158:172, x0:x1] = 1; hot = (a[..., 0] > 235) & (a[..., 1] > 150) & m & (np.arange(a.shape[0])[:, None] >= 163); m &= (fire(a) | hot) & N.binary_dilation(hot, np.ones((5, 5)), 2); cut(a, m)
            live.append(dict(kind='flame', x=X(cx), y=Y(172), w=7, h=11)); lights.append(dict(key='torch', x=X(cx), y=Y(167), r=19, col='#ffa040', a=.7))
    if f == 'ab':
        for x, y in ((26, 60), (87, 60)): lights.append(dict(key='skull', x=X(x), y=Y(y), r=16, col='#ff8a2a', a=.7))
    if f in ('ba', 'bb'):
        m = pieces(a, 48); sp = np.zeros_like(a); sp[m] = a[m]; a[m] = 0
        if f == 'bb':                                         # the bolts' sparks: shown only when the cloud strikes them
            os.makedirs(H + '/clips/spark', exist_ok=True); Image.fromarray(sp[:44]).save(H + '/clips/spark/00.png')
            clips['spark.flash'] = dict(dir='clips/spark', ms=100, ox=OX, oy=OY)
    if True:
        w = {'a': '#ffa040', 'aa': '#ffb050', 'ab': '#ff8a2a', 'b': '#8ce8f0', 'ba': '#a8f0f8', 'bb': '#f8d868'}.get(f, '#ffc060')
        lights.append(dict(key='window', x=X(57), y=Y({'1': 144, '2': 134}.get(f, 122)), r=13, col=w, a=.5))
    dy = FEET + DY(f) - OY; col = {'a': '#f0903a', 'aa': '#ff8a2a', 'ab': '#f8b040', 'b': '#8ce8f0', 'ba': '#a8f0f8', 'bb': '#f0e070'}.get(f, '#b08ad8')
    lights += [dict(key='orb', x=14, y=dy - 38, r=20, col=col, a=.6), dict(key='orbW', x=-14, y=dy - 38, r=20, col=col, a=.6)]
    if f == 'ba': lights += [dict(key='coil', x=X(x), y=Y(31), r=18, col='#a8f0f8', a=.8) for x in (33.5, 80.5)]
    if f == 'bb': lights += [dict(key='crown', x=X(x), y=Y(30), r=18, col='#f0e070', a=.8) for x in (26, 86)]
    if f == '3': lights.append(dict(key='charm', x=X(79), y=Y(49), r=12, col='#b08ad8', a=.5))
    Image.fromarray(a).save(f'{H}/pics/{f}_back.png'); Image.fromarray(rail(a, f)).save(f'{H}/pics/{f}_front.png')
    F = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png', front=f'pics/{f}_front.png', crew=[dict(fig=who, x=0, y=dy)], shadow=dict(rx=36, ry=8, dx=5, dy=10), live=live, lights=lights)
    if f == 'aa': F['balls'] = [[X(x), Y(y)] for x, y in ((42, 38), (46.5, 29), (57, 20), (68.5, 29), (73, 38))]
    if f == 'ab': F['eyes'] = [[X(x), Y(y), s] for x, y, s in ((22, 61, -1), (29.5, 60.5, -1), (84.5, 60, 1), (92, 60.5, 1))]
    if f == 'ba': F['coils'] = [[X(33.5), Y(31)], [X(80.5), Y(31)]]
    if f == 'bb': F['tips'] = [[X(23.5), Y(21)], [X(88.5), Y(21)]]
    forms[f] = F
S = json.load(open(H + '/tune.json')) if os.path.exists(H + '/tune.json') else {}
clips.update(S.get('clips', {}))
for f, v in S.get('forms', {}).items(): forms[f].update(v)
json.dump(dict(forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1)
