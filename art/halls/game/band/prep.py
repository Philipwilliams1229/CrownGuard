#!/usr/bin/env python3
"""The King's Band's set: the nine picked bandstands (art/halls/pixellab-forms/picked/band_*.png) without their waving
pennant, torch flames and bonfire (they move in the game), the canopy of the Royal Fanfare as the FRONT picture, the players'
spots (the approved scenes', art/halls/pixellab-forms/tools/e3sc.py BD / STAGE) and hall.json. Every `play` clip lasts 1200 or
2400 ms with a stroke on frame 0 and every 600 ms (engine/band.js BEAT_MS). Run it, then scripts/build-newhalls.py band.
Units: art px; the anchor (tower.x, tower.y) is (64, 134) on the picture."""
import json, os, glob, re
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../pixellab-forms/picked/band_%s.png'
num = lambda p: int(re.findall(r'(\d+)\.png$', p)[0]); OX, OY, STAGE = 64, 134, 108
def op(p):
    a = np.array(Image.open(p).convert('RGBA')); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; return a
raw = lambda n: [op(p) for p in sorted(glob.glob(f'{H}/src/{n}/*.png'), key=num)]
def put(name, frames):
    d = f'{H}/clips/{name}'; os.makedirs(d, exist_ok=True); [os.remove(p) for p in glob.glob(d + '/*.png')]
    for i, a in enumerate(frames): Image.fromarray(a).save(f'{d}/{i:02d}.png')
D, B, W, M, K, T, N = 'drummer', 'bass', 'fife', 'major', 'kettle', 'herald', 'warhorn'
BD = {'1': [(D, -12, 6), (W, 14, 8)], '2': [(D, -19, 4), (W, 19, 6), (D, 0, 12)], '3': [(D, -20, 3), (W, 20, 4), (B, -2, 13)], 'a': [(B, -19, 3), (D, 20, 4), (D, 2, 14)],
      'aa': [(B, -13, -15), (D, 13, -14), (D, -22, 9), (M, 0, 11), (D, 22, 9)], 'ab': [(K, 0, 16)], 'b': [(T, -9, 5), (T, 21, 8)], 'ba': [(T, -9, 1), (T, 23, 1), (T, 7, 13)], 'bb': [(N, 6, 11)]}
forms, clips = {}, {}
for f, men in BD.items():
    a = op(P % f); L, lights = [], []
    if f == '1':
        m = np.zeros((64, 64), bool); m[24:38, 20:50] = 1; fr = []          # the cloth alone (the pole stays painted): crop at (62, 46)
        for g in raw('fl_band1')[:8]:
            g = g.copy(); r, gg, b = (g[..., i].astype(int) for i in range(3)); m2 = m.copy(); m2[:, :23] &= (b > r)[:, :23]; g[~m2] = 0; fr.append(g)
        put('flag_1', fr); clips['flag.1'] = dict(dir='clips/flag_1', ms=900, loop=True, ox=0, oy=0); L.append(dict(kind='clip', clip='flag.1', x=62 - OX, y=46 - OY, wind=True)); a[70:86, 85:108] = 0
    if f == 'aa':
        r, g, b = (a[..., i].astype(int) for i in range(3)); s = (r > 190) & (r - b > 90)
        for x0, x1 in ((18, 34), (92, 110)):
            q = np.zeros(s.shape, bool); q[55:77, x0:x1] = 1; a[q] = 0; cx = (27 if x0 < 50 else 101)
            L.append(dict(kind='flame', x=cx - OX, y=77 - OY, w=6, h=11)); lights.append(dict(key='torch', x=cx - OX, y=72 - OY, r=20, col='#ffa040', a=.75))
    if f == 'bb':
        fr = [g.copy() for g in raw('bonfire')[:8]]; 
        for g in fr: g[54:] = 0
        put('fire', fr); clips['fire.bb'] = dict(dir='clips/fire', ms=720, loop=True, ox=0, oy=0); L.append(dict(kind='clip', clip='fire.bb', x=12 - OX, y=34 - OY)); a[40:82, 28:56] = 0
        lights.append(dict(key='fire', x=38 - OX, y=72 - OY, r=24, col='#ff9038', a=.85))
    if f in ('3', 'b', 'ba'):
        for x in (38, 90): lights.append(dict(key='lamp', x=x - OX, y=98 - OY, r=11, col='#ffd070', a=.55))
    Image.fromarray(a).save(f'{H}/pics/{f}_back.png')
    F = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png', shadow=dict(rx=38, ry=8, dx=5, dy=9), live=L, lights=lights, crew=[dict(fig=w, x=x, y=y + STAGE - OY) for w, x, y in men])
    if f == 'ba': Image.fromarray(op(P % 'ba_front')).save(f'{H}/pics/ba_front.png'); F['front'] = 'pics/ba_front.png'
    forms[f] = F
c = dict(ox=32, oy=60)
PLAY = {D: ([9, 10, 11, 12, 13, 14, 15, 16, 2, 3, 5, 8], 1200), B: ([5, 7, 8, 0, 2, 3, 13, 14, 15, 16, 10, 11], 1200), W: (list(range(16)), 2400), M: ([14, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13], 1200), K: ([2, 3, 4, 5, 0, 6, 8, 9, 10, 11, 16, 1], 1200), T: (list(range(16)), 2400), N: (list(range(16)), 2400)}
tune = json.load(open(H + '/tune.json')) if os.path.exists(H + '/tune.json') else {}
for w, (o, ms) in PLAY.items():
    clips[w + '.play'] = dict(dir=f'clips/{w}_play', order=o, ms=ms, loop=True, **c); clips[w + '.idle'] = dict(dir=f'clips/{w}_idle', order=list(range(8)), ms=2400, loop=True, **c)
clips[K + '.play']['marks'] = dict(left=[-12, -23], right=[11, -23]); clips[N + '.play']['marks'] = clips[N + '.idle']['marks'] = dict(bell=[14, -55])
BL = {10: 5, 5: 5, 6: 2, 7: 1, 8: 1, 9: 2, 11: 11}; o = [10, 5, 6, 7, 8, 9, 8, 7, 6, 5, 10, 11]        # the blast (frames 1-3 had a painted trumpet flare: left out)
clips[N + '.blast'] = dict(dir=f'clips/{N}_blast', order=o, ms=1300, marks=dict(bell=[[BL[i], -55] for i in o]), **c)
for k, v in tune.get('clips', {}).items(): clips[k].update(v)
json.dump(dict(forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1)
