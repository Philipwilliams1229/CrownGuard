#!/usr/bin/env python3
"""The Falconry's set: the nine picked roosts (art/halls/pixellab-forms/picked/falconry_*.png), the falconer in her three
coats, her falcons (brown; white for the Royal Aviary and the storm birds; gold for the King's Eagle) and the Skyknight on the
war-eagle. Run with the folder of PixelLab's raw frames to rebuild clips/ (prep.py <raw folder>), without it for pics/ and
hall.json only; then scripts/build-newhalls.py falconry.   Units: art px; the anchor is (64, 186)."""
import json, os, sys, glob
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../../scripts')
from importlib import import_module
clean = import_module('newhall-frames').clean
P = H + '/../../pixellab-forms/picked/falconry_%s.png'; OX, OY = 64, 186
hard = lambda p: (lambda a: (a.__setitem__(a[..., 3] < 128, 0), a.__setitem__((a[..., 3] > 0, 3), 255), a)[2])(np.array(Image.open(p).convert('RGBA')))
RAW = sys.argv[1] if len(sys.argv) > 1 else None
def save(name, frames):
    d = f'{H}/clips/{name}'; os.makedirs(d, exist_ok=True)
    for f in glob.glob(d + '/*.png'): os.remove(f)
    for i, a in enumerate(frames): Image.fromarray(a).save(f'{d}/{i:02d}.png')
raw = lambda n, i, **k: np.array(clean(Image.open(f'{RAW}/{n}/{i}.png'), **k))
# the plumages: the brown bird's tones -> white, gold (by lightness, the outline and the yellow of beak and feet kept)
RAMP = {'white': [(0, (10, 8, 12)), (30, (44, 46, 58)), (52, (112, 114, 124)), (72, (166, 166, 172)), (95, (212, 210, 212)), (130, (246, 244, 242)), (255, (255, 253, 248))],
        'gold': [(0, (18, 8, 6)), (30, (78, 46, 18)), (52, (140, 92, 30)), (72, (190, 136, 48)), (95, (226, 178, 74)), (130, (248, 218, 126)), (255, (255, 240, 180))]}
def plume(a, kind, m=None, yb=75):
    a = a.copy(); c = a[..., :3].astype(float); v = c @ (.4, .45, .15); r, g, b = (c[..., i] for i in range(3)); on = (a[..., 3] > 0) & ~((r > 170) & (g > 120) & (b < yb)); on = on if m is None else on & m
    xs = [p[0] for p in RAMP[kind]]
    for i in range(3): a[..., i] = np.where(on, np.interp(v, xs, [p[1][i] for p in RAMP[kind]]).round(), a[..., i])
    return a
FLAG = {'a': ((56, 16), (67, 16, 104, 56)), 'ab': ((56, 16), (67, 27, 104, 56)), 'b': ((58, 24), (69, 24, 106, 60)), 'ba': ((58, 24), (69, 24, 106, 56)), 'bb': ((58, 24), (69, 24, 106, 57)), 'aa': ((76, 14), (76, 14, 124, 66))}
CAST = [0, 3, 4, 5, 6, 7, 8, 9, 13, 13, 14, 15, 16]          # (10-12, the bird already away, are left out: the game flies it)
def spear(a, x0, y0):       # the nest's flag: the slanting spear stays with the building, only the cloth moves
    y, x = np.mgrid[:a.shape[0], :a.shape[1]]; X, Y = x + x0, y + y0; k = (X > 96 + (30 - Y) * .27) & (Y >= 29) & ((Y < 57) | (X >= 101)); a = a.copy(); a[~k] = 0; return a
def perch(a, x0, y0):       # the court's flag passes in front of a perch: the perch stays with the building
    y, x = np.mgrid[:a.shape[0], :a.shape[1]]; X, Y = x + x0, y + y0; a = a.copy(); a[(X < 89) & (Y >= 52)] = 0; return a
if RAW:
    for f, ((cx, cy), (x0, y0, x1, y1)) in FLAG.items():
        fr = [raw('ff_' + ('b' if f == 'ba' else f), i, specks=3, crop=(x0 - cx, y0 - cy, x1 - cx, y1 - cy)) for i in range(1, 9)]
        save('flag_' + f, [spear(a, cx, cy) if f == 'aa' else perch(a, cx, cy) if f[0] == 'b' else a for a in fr])
    for k in ('', '_a', '_b'):
        save(f'falc{k}_idle', [raw('f_idle' + k, i) for i in range(8)]); save(f'falc{k}_bare', [raw('f_bare' + k, i) for i in range(8)]); save(f'falc{k}_cast', [raw('f_cast' + k, i) for i in CAST])
    save('falc_a_call', [raw('f_call', i, flag=True) for i in range(17)])
    y, x = np.mgrid[:64, :64]
    for c, n in (('idle', 8), ('cast', 8)):                    # Kingsight's falconer: the King's Eagle on her glove is gold
        out = []
        for i in range(n):
            a = hard(f'{H}/clips/falc_b_{c}/{i:02d}.png'); r, g, b = (a[..., j].astype(int) for j in range(3))
            m = (x >= 34) & (y <= (20 if (c, i) == ('cast', 7) else 27))
            if c == 'cast':
                for x0, y0, x1, y1 in {2: [(30, 13, 64, 25)], 3: [(25, 0, 64, 9), (31, 0, 64, 14)], 4: [(29, 12, 64, 19)], 5: [(31, 8, 64, 25)], 6: [(28, 5, 64, 19)]}.get(i, []): m |= (x >= x0) & (y >= y0) & (x < x1) & (y < y1)
            out.append(plume(a, 'gold', m & ~((b > r + 4) & (b > 60) & (r < 110)), 110))
        if c == 'cast': out += [hard(f'{H}/clips/falc_b_cast/{i:02d}.png') for i in range(8, len(CAST))]
        save(f'falc_k_{c}', out)
    birds = {'flap': [raw('n_flap', i) for i in range(8)], 'dive': [raw(n, 0) for n in ('n_d20', 'n_d45', 'n_d70')], 'strike': [raw('n_st', 0)]}
    def sit(i):      # frames 0-2 thin the tail to a thread: they wear frame 5's (the body does not move between them)
        a = raw('n_sitidle', i).copy()
        if i < 3: a[38:] = raw('n_sitidle', 5)[38:]
        return a
    save('bird_perch', [sit(i) for i in (0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 0, 0, 0)])      # sits, looks back over its shoulder, sits (the Hawkeye's crow's nest, halls/archer.js)
    for n, A in birds.items(): save('bird_' + n, A); save('birdw_' + n, [plume(a, 'white') for a in A]); save('birdk_' + n, [plume(a, 'gold') for a in A])
    save('sky_fly', [raw('y_fly', i) for i in range(12)]); save('sky_strike', [raw('y_atk', i) for i in range(17)])
DROP = lambda f: {'1': 40, '2': 22}.get(f, 0)
def fence(a, f):            # the low fence in front, over her ankles
    a = a.copy(); y, x = np.mgrid[:a.shape[0], :a.shape[1]]; r = y - DROP(f)
    if f == 'aa': a[~((y >= 82 - ((x - 60) / 40.) ** 2 * 10) & (y < 104) & (x > 24) & (x < 98))] = 0; return a
    a[~(((r >= 97) & (r <= 100) & (x > 46) & (x < 82)) | ((r >= 95) & (r <= 104) & ((abs(x - 50.5) < 2) | (x >= 62) & (x <= 64) | (x >= 73) & (x <= 75))))] = 0; return a
forms, clips = {}, {}
for f in ('1', '2', '3', 'a', 'aa', 'ab', 'b', 'ba', 'bb'):
    a = hard(P % f); F = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png', front=f'pics/{f}_front.png', shadow=dict(rx=32, ry=8, dx=5, dy=9), live=[], lights=[])
    if f in FLAG:
        c, (x0, y0, x1, y1) = FLAG[f]
        if f == 'aa': k = spear(a, 0, 0); k[y1:] = 0; k[:, :x0] = 0; a[k[..., 3] > 0] = 0
        elif f[0] == 'b': a[y0:52, x0:x1] = 0; a[52:y1, 89:x1] = 0
        else: a[y0:y1, x0:x1] = 0
        F['live'].append(dict(kind='clip', clip='flag.' + f, x=0, y=0, wind=True)); clips['flag.' + f] = dict(dir='clips/flag_' + f, ms=950, loop=True, ox=OX - c[0], oy=OY - c[1])
    Image.fromarray(a).save(f'{H}/pics/{f}_back.png'); Image.fromarray(fence(a, f)).save(f'{H}/pics/{f}_front.png')
    k = '_a' if f[0] == 'a' else '_b' if f[0] == 'b' else ''
    F['crew'] = [dict(fig='falc' + ('_k' if f == 'ba' else k), rest='falc' + k, x=11 if f == 'aa' else -5, y=(90 if f == 'aa' else 100 + DROP(f)) - OY)]
    F['bird'] = 'birdw' if f in ('a', 'ab') else 'bird'
    if f == 'ab': F['lights'].append(dict(key='rod', x=64 - OX, y=23 - OY, r=18, col='#7ae0ff', a=.7)); F['rod'] = [64 - OX, 23 - OY]
    if f == 'ba': F['lights'].append(dict(key='eye', x=0, y=125 - OY, r=18, col='#8ac8ff', a=.6)); F['eye'] = [0, 125 - OY]; F['hawk'] = [49 - OX, 34 - OY]
    if f in ('3', 'a', 'aa', 'b', 'ba', 'bb'): F['lights'].append(dict(key='window', x=79 - OX, y=138 - OY, r=13, col='#ffb050', a=.5))
    if f == 'ab': F['lights'] += [dict(key='rod', x=x - OX, y=138 - OY, r=13, col='#7ae0ff', a=.6) for x in (47, 80)]
    forms[f] = F
for k in ('', '_a', '_b', '_k'):
    c = dict(ox=26, oy=60)
    clips[f'falc{k}.idle'] = dict(dir=f'clips/falc{k}_idle', ms=2400, loop=True, **c); clips[f'falc{k}.cast'] = dict(dir=f'clips/falc{k}_cast', ms=1050, hit=8 / 12, **c)
    if k != '_k': clips[f'falc{k}.bare'] = dict(dir=f'clips/falc{k}_bare', ms=2400, loop=True, **c)
clips['falc_a.call'] = dict(dir='clips/falc_a_call', ms=2600, loop=True, ox=26, oy=60)
def mid(p): a = hard(p); ys, xs = np.where(a[..., 3] > 0); return int(xs.mean().round()), int(ys.mean().round())
g = mid(f'{H}/clips/bird_flap/02.png')
for b in ('bird', 'birdw', 'birdk'):
    clips[b + '.flap'] = dict(dir=f'clips/{b}_flap', ms=560, loop=True, ox=g[0], oy=g[1])
    d = mid(f'{H}/clips/bird_dive/01.png'); clips[b + '.dive'] = dict(dir=f'clips/{b}_dive', ms=300, ox=d[0], oy=d[1])
    s = mid(f'{H}/clips/bird_strike/00.png'); clips[b + '.strike'] = dict(dir=f'clips/{b}_strike', ms=100, ox=s[0], oy=s[1])
clips['bird.perch'] = dict(dir='clips/bird_perch', ms=5200, loop=True, ox=31, oy=38)
clips['sky.fly'] = dict(dir='clips/sky_fly', ms=760, loop=True, ox=72, oy=92); clips['sky.strike'] = dict(dir='clips/sky_strike', ms=720, hit=7 / 16, ox=72, oy=92)
# the glove: where the bird leaves her fist on the throw (art px from her feet, facing right)
json.dump(dict(glove=[24, -42], forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1)
