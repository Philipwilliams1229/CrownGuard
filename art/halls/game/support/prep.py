#!/usr/bin/env python3
"""The Warden Mage's set: cuts the nine picked altars (art/halls/pixellab-forms/picked/support_*.png) into the picture behind the
warden and the lamp post before her, takes off the lamp flames, the ice heart and the bell (they move in the game) and writes
hall.json. Run it, then scripts/build-newhalls.py support. Units: art px; the anchor (tower.x, tower.y) is (56, 158)."""
import json, os
import numpy as np, scipy.ndimage as N
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../pixellab-forms/picked/support_%s.png'; os.makedirs(H + '/pics', exist_ok=True)
OX, OY, FEET = 56, 158, 141                                   # her soles' line on the altar's top
WHO = {'1': 'dark', '2': 'dark', '3': 'dark', 'a': 'a', 'aa': 'aa', 'ab': 'ab', 'b': 'b', 'ba': 'ba', 'bb': 'bb'}
# each form's lamps: left, right, front: [x of the flame, the bowl's rim (first row that stays)]
LAMP = {'2': [(24, 126), (86, 126), (71, 142)], 'a': [(25, 125), (87, 125), (72, 141)], 'aa': [(26, 126), (88, 126), (73, 142)], 'ab': [(24, 125), (86, 125), (71, 141)],
        'b': [(24.5, 126), (86.5, 126), (72, 142)], 'ba': [(24.5, 126), (86.5, 126), (72, 142)], 'bb': [(22, 126), (87, 126), (72, 142)]}; LAMP['3'] = LAMP['2']
COL = {'a': '#b8f0f8', 'aa': '#dff4ff', 'ab': '#8cd8f8', 'b': '#ffb850', 'ba': '#ffb850', 'bb': '#ffb850'}
CLIP = {'2': 'blue', '3': 'blue', 'a': 'ice', 'ab': 'ice', 'aa': 'white'}
AURA = {'a': '#7cd4d4', 'aa': '#b8f0f8', 'ab': '#8cd8f8', 'b': '#8ce08c', 'ba': '#e8d47a', 'bb': '#f0d060'}
def heart(a):
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; hw = np.where(yy < 67, 0, np.where(yy < 84, 16.6, 16.6 - (yy - 84) * 1.1))
    m = (abs(xx - 55.5) <= hw) & (yy < 100) & (a[..., 3] > 0); L, n = N.label(m); k = L == int(np.argmax(N.sum(m, L, range(1, n + 1)))) + 1; return k | (m & (abs(xx - 55.5) < 3) & (yy > 92))
forms, clips = {}, {}
for f, who in WHO.items():
    a = np.array(Image.open(P % f).convert('RGBA')); a[a[..., 3] < 128] = 0; live, lights = [], []; X = lambda x: x - OX; Y = lambda y: y - OY
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; front = np.zeros_like(a)
    if f in LAMP:
        (lx, ly), (rx, ry), (fx, fy) = LAMP[f]
        for x, y, x0, x1 in ((lx, ly, 14, 32), (rx, ry, 81, 98)):          # open air behind the two side lamps
            m = (xx >= x0) & (xx < x1) & (yy < y) & (yy > y - 15) & (abs(xx + .5 - x) <= np.where(yy > y - 9, 5.6, 3.2)); a[m] = 0
            L, n = N.label(a[..., 3] > 0); s = N.sum(a[..., 3] > 0, L, range(1, n + 1)); a[(L > 0) & (np.append(0, s)[L] < 12) & (xx >= x0 - 2) & (xx < x1 + 2) & (yy > 104) & (yy < y)] = 0   # and its loose sparks
        q = a[:, ::-1]; m = (xx >= 66) & (xx <= 78) & (yy >= 126) & (yy < fy); mir = np.zeros_like(a); mir[:, :112] = np.roll(q, 0, 1)
        a[m] = mir[m]                                                        # the altar is the same on both sides: its left half stands in behind the flame
        k = (xx >= 63) & (xx <= 81) & (yy >= fy - 1) & (abs(xx - fx) < 7.6) & (yy < 170); k[fy - 1] = 0; front[k] = a[k]
        for i, (x, y) in enumerate(LAMP[f]):
            lay = dict(layer='front') if i == 2 else {}
            if f in CLIP: live.append(dict(kind='clip', clip='flame.' + CLIP[f], x=X(x), y=Y(y), **lay))
            else: live.append(dict(kind='flame', x=X(x), y=Y(y), w=9, h=13, **lay))
            lights.append(dict(key='torch', x=X(x), y=Y(y - 6), r=20 if f in CLIP else 22, col=COL.get(f, '#5ab4f8'), a=.7))
    if f == 'ab': a[heart(a)] = 0; lights.append(dict(key='heart', x=X(56), y=Y(82), r=26, col='#6ad0f8', a=.8))
    if f == 'bb': lights.append(dict(key='rose', x=X(52), y=Y(78), r=20, col='#f8e8a0', a=.4))
    if f == 'ba': lights.append(dict(key='ward', x=X(56), y=Y(103), r=26, col='#f8e8a0', a=.6))
    if f == 'aa': lights.append(dict(key='spire', x=X(56), y=Y(100), r=30, col='#c8f4ff', a=.4))
    lights.append(dict(key='aura', x=0, y=Y(131), r=26, col=AURA.get(f, '#7cd4d4'), a=.6))
    F = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png', crew=[dict(fig=who, x=0, y=FEET - OY)], shadow=dict(rx=38, ry=10, dx=5, dy=8), live=live, lights=lights)
    if (front[..., 3] > 0).any(): F['front'] = f'pics/{f}_front.png'; Image.fromarray(front).save(f'{H}/pics/{f}_front.png')
    if f == 'ab': F['heart'] = [X(56), Y(98)]
    if f == 'bb': a[28:52, 45:63] = 0; F['bell'] = [X(23), Y(8)]; F['rose'] = [X(52), Y(78)]   # the bell's opening: all of it is in the bell's clip
    if f == 'bb': a[28:52, 45:63] = 0; F['bell'] = [X(23), Y(8)]; F['rose'] = [X(52), Y(78)]   # the bell's opening: all of it is in the bell's clip
    if f == 'bb': a[28:52, 45:63] = 0; F['bell'] = [X(23), Y(8)]; F['rose'] = [X(52), Y(78)]   # the bell's opening: all of it is in the bell's clip
    Image.fromarray(a).save(f'{H}/pics/{f}_back.png'); forms[f] = F
S = json.load(open(H + '/tune.json')) if os.path.exists(H + '/tune.json') else {}
clips.update(S.get('clips', {}))
for f, v in S.get('forms', {}).items(): forms[f].update(v)
json.dump(dict(forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1)
