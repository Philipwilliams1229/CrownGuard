#!/usr/bin/env python3
"""The River Watch's set: the nine picked jetties (art/halls/pixellab-forms/picked/riverwatch_*.png), the watchman, the seven
skiffs. Run with the folder of PixelLab's raw frames to rebuild clips/ from them (prep.py <raw folder>), without it for
pics/ and hall.json only; then scripts/build-newhalls.py riverwatch.   Units: art px; the anchor is (72, 166).
A skiff is two layers laid at one spot: `row` (the hull, the rower and his oar, 8 frames) and the man in the bow (`gun`: a
shot and its reload; `hold`: standing ready while the oars work), cut along the gunwale; the navy's flag is a third."""
import json, os, sys, glob, re
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../../scripts')
from importlib import import_module
clean = import_module('newhall-frames').clean
P = H + '/../../pixellab-forms/picked/riverwatch_%s.png'; OX, OY = 72, 166
hard = lambda p: (lambda a: (a.__setitem__(a[..., 3] < 128, 0), a.__setitem__((a[..., 3] > 0, 3), 255), a)[2])(np.array(Image.open(p).convert('RGBA')))
RAW = sys.argv[1] if len(sys.argv) > 1 else None
def save(name, frames):
    d = f'{H}/clips/{name}'; os.makedirs(d, exist_ok=True)
    for f in glob.glob(d + '/*.png'): os.remove(f)
    for i, a in enumerate(frames): Image.fromarray(a).save(f'{d}/{i:02d}.png')
raw = lambda n, i, **k: np.array(clean(Image.open(f'{RAW}/{n}/{i}.png'), **k))
# what moves on the building: (form, raw clip, its crop's corner, the box that is lifted off the still and played, frames)
MOVE = {'a': [('flag', 'rf_a', (84, 76), (98, 78, 132, 124), range(1, 9))], 'aa': [('flag', 'rf_aa', (84, 76), (98, 78, 132, 124), (3, 4, 5, 6, 7, 6, 5, 4))],
        'ab': [('flag', 'rf_ab', (84, 76), (98, 78, 132, 115), range(1, 9))], 'b': [('flag', 'rf_b', (16, 72), (16, 87, 39, 120), range(1, 9))],
        'ba': [('flag', 'rf_ba', (16, 72), (16, 89, 39, 120), range(1, 9)), ('fire', 'fire_ba', (26, 44), (32, 44, 74, 86), range(1, 9))],
        'bb': [('flag', 'rf_b', (16, 72), (16, 87, 39, 120), range(1, 9))]}
for f in ('b', 'ba'): MOVE[f].append(('pot', 'pot_' + f, (82, 128), (87, 130, 108, 157), range(1, 7)))
def nobits(a, X):       # loose dark crumbs of a thrown pot (its sparks, the orange ones, stay)
    m = a[..., 3] > 0; seen = np.zeros_like(m); a = a.copy()
    for y0, x0 in zip(*np.where(m)):
        if seen[y0, x0]: continue
        st, c = [(y0, x0)], []; seen[y0, x0] = 1
        while st:
            y, x = st.pop(); c.append((y, x))
            for Y in range(max(0, y - 1), min(m.shape[0], y + 2)):
                for X in range(max(0, x - 1), min(m.shape[1], x + 2)):
                    if m[Y, X] and not seen[Y, X]: seen[Y, X] = 1; st.append((Y, X))
        if len(c) < 14 and (max(p[1] for p in c) < X + 6 and len(c) < 4 or not any(int(a[p][0]) > 190 for p in c)):
            for p in c: a[p] = 0
    return a
def grey(a):          # the Chain Boom's banner is the Fireship Wharf's in grey (its own frames came back with holes)
    m = a[..., 3] > 0; v = a[..., 0].astype(int) * .52 + 28; k = a[..., :3].max(-1) > 40
    for c in range(3): a[..., c] = np.where(m & k, np.clip(v, 0, 255), a[..., c])
    return a
# the skiffs: canvas corner of the still, the bow man's cut (x from, y to), his clip, the loose
SK = {'': ((16, 16), 35, 29), '_a': ((16, 16), 35, 29), '_aa': ((14, 15), 44, 52), '_ab': ((18, 16), 35, 29), '_b': ((16, 17), 33, 36), '_ba': ((16, 8), 35, 45), '_bb': ((16, 16), 35, 29)}
LEAN = {'_aa': (35, 40), '_b': (25, 24), '_ba': (26, 32)}      # above the rower's hands the cut stands further left: the man in the bow leans back over it
GUN = {'': ('t_gun_s5', range(3, 17)), '_a': ('t_gun_a', range(2, 17)), '_aa': ('t_gun_aa', range(2, 17)), '_ab': ('t_gun_ab_s3', (1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16)),
       '_b': ('t_gun_b', (0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15)), '_ba': ('t_gun_ba', (0, 1, 2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15)), '_bb': ('t_gun_bb_s6', range(2, 17))}
HIT = {'_b': 2, '_ba': 3}                 # the frame the pot is away; the guns' clips begin at the shot
BLADE = {}
if RAW:
    for f, L in MOVE.items():
        for n, r, (cx, cy), (x0, y0, x1, y1), fr in L:
            out = []
            for i in fr:
                a = raw(r, i, specks=1 if n == 'fire' else 3, crop=(x0 - cx, y0 - cy, x1 - cx, y1 - cy)); out.append(grey(a) if f == 'bb' else a)
            save(f'{n}_{f}', out)
    for k in ('', '_a', '_b'):
        save('watch' + k + '_idle', [raw('w_idle' + k, i) for i in range(8)]); save('watch' + k + '_look', [raw('w_look3' + k, i, flag=True) for i in range(17)])
    for k, ((ox, oy), X, Y) in SK.items():
        rows = [raw('t_row' + k, i, specks=1 if k in ('_b', '_ba') else 8) for i in range(8)]; hh, ww = rows[0].shape[:2]; y, x = np.mgrid[:hh, :ww]
        X2, Y2 = LEAN.get(k, (26, 17)); G = (y <= oy + Y) & ((x >= ox + X) | (x >= ox + X2) & (y < oy + Y2)); F = (y < 41) & (x < ox + 34) if k == '_aa' else np.zeros_like(G)
        cut = lambda a, m: np.where(m[..., None], a, 0).astype(np.uint8)
        save('skiff' + k + '_row', [cut(a, ~G & ~F) for a in rows]); save('skiff' + k + '_hold', [cut(a, G) for a in rows])
        same = np.logical_and.reduce([a[..., 3] > 0 for a in rows])      # where the blade is in the water, frame by frame
        for a in rows:
            by, bx = np.where((a[..., 3] > 0) & ~same & ~G & ~F); low = by >= by.max() - 2; BLADE.setdefault(k, []).append([int(bx[low].mean()), int(by.max())])
        if k == '_ba': save('skiff_ba_rest', [np.where((((x < ox + 4) | (x > ox + 38)) & ~G)[..., None], a, cut(rows[0], ~G)).astype(np.uint8) for a in rows])
        if k == '_aa': save('skiff_aa_flag', [cut(a, F) for a in rows])
        if k == '_ba': G = G | ((y < oy + 13) & (x >= ox + 12))
        n, fr = GUN[k]; shot = lambda a, i: cut(a, ~((x >= 88) & (y >= 21) & (y < 31))) if k == '_ab' and i < 12 else a      # the harpoon is gone from the gun until he slides the next one in
        save('skiff' + k + '_gun', [nobits(cut(shot(raw(n, i, flag=k not in ('_b', '_ba', '_ab') or 4 <= i <= 10 and k != '_ab', specks=2), i), G), ox + X) for i in fr])
BJ = H + '/src/blades.json'
if RAW: json.dump(BLADE, open(BJ, 'w'))
BLADE = json.load(open(BJ))
MAN = lambda f: [dict(fig='watch' + ('_' + f[0] if f[0] in 'ab' else ''), x=(24 if f in '123a' else -5) - 3, y=(-11 if f in '123a' else -28))]
forms, clips = {}, {}
WARM = '#ffb050'
for f in ('1', '2', '3', 'a', 'aa', 'ab', 'b', 'ba', 'bb'):
    a = hard(P % f); F = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png', crew=MAN(f), shadow=None, live=[], lights=[])
    for n, r, c, (x0, y0, x1, y1), fr in MOVE.get(f, []):
        a[y0:y1, x0:x1] = 0; F['live'].append(dict(kind='clip', clip=f'{n}.{f}', x=0, y=0, **({'wind': True} if n == 'flag' else {})))
        clips[f'{n}.{f}'] = dict(dir=f'clips/{n}_{f}', ms={'flag': 1000, 'fire': 720, 'pot': 620}[n], loop=True, ox=OX - c[0], oy=OY - c[1])
    Image.fromarray(a).save(f'{H}/pics/{f}_back.png')
    lamp = (53, 103) if f in '12' else (50, 68) if f == 'ba' else (52, 93)
    F['lights'].append(dict(key='lamp', x=lamp[0] - OX, y=lamp[1] - OY, r=24 if f not in '12' else 18, col='#ffa040' if f == 'ba' else WARM, a=.75))
    if f in ('b', 'ba'): F['lights'].append(dict(key='torch', x=98 - OX, y=149 - OY, r=15, col='#ff9a3a', a=.7)); F['smoke'] = [98 - OX, 138 - OY]
    if f == 'ba': F['beacon'] = [50 - OX, 50 - OY]
    if f == '2': F['bell'] = [84 - OX, 104 - OY]
    if f == 'aa': F['gold'] = [105 - OX, 146 - OY]
    if f == 'bb': F['chain'] = [106 - OX, 170 - OY]
    F['piles'] = [[x - OX, y - OY] for x, y in ((50, 162), (69, 170), (79, 174), (88, 178), (104, 168), (37, 154))]
    forms[f] = F
for k in ('', '_a', '_b'):
    c = dict(ox=29, oy=60); clips[f'watch{k}.idle'] = dict(dir=f'clips/watch{k}_idle', ms=2600, loop=True, **c); clips[f'watch{k}.look'] = dict(dir=f'clips/watch{k}_look', ms=3400, **c)
boats = {}
for k, ((ox, oy), X, Y) in SK.items():
    im = Image.open(f'{H}/src/skiff{k}.png'); c = dict(ox=ox + (38 if k == '_aa' else 32), oy=im.getbbox()[3] - 12)
    clips[f'skiff{k}.row'] = dict(dir=f'clips/skiff{k}_row', ms=1050, loop=True, **c); clips[f'skiff{k}.hold'] = dict(dir=f'clips/skiff{k}_hold', ms=900, loop=True, **c)
    n = len(GUN[k][1]); clips[f'skiff{k}.gun'] = dict(dir=f'clips/skiff{k}_gun', ms=1100, hit=HIT.get(k, 0) / (n - 1), **c)
    if k == '_ba': clips['skiff_ba.rest'] = dict(dir='clips/skiff_ba_rest', ms=720, loop=True, **c)
    if k == '_aa': clips['skiff_aa.flag'] = dict(dir='clips/skiff_aa_flag', ms=900, loop=True, **c)
    boats[k[1:] or 'base'] = dict(c=[c['ox'], c['oy']])
# where each ball, harpoon or pot leaves, art px from the skiff's anchor, facing right (read off the frames); ease: the frame of
# the `gun` clip he stands easy in when there is nothing to shoot
AT = {'': (62, 14), '_a': (63, 12), '_aa': (71, 31), '_ab': (74, 9), '_b': (54, 17), '_ba': (63, 26), '_bb': (62, 13)}
EASE = {'': 5, '_a': 10, '_aa': 6, '_bb': 10}
for k, (x, y) in AT.items():
    (ox, oy), b = SK[k][0], boats[k[1:] or 'base']; b['muzzle'] = [ox + x - b['c'][0], oy + y - b['c'][1]]; b['blade'] = [[X - b['c'][0], Y - b['c'][1]] for X, Y in BLADE[k]]; del b['c']
    if k in EASE: b['ease'] = EASE[k]
json.dump(dict(boats=boats, forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1)
