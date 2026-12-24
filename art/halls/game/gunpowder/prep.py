#!/usr/bin/env python3
"""The Powder Works' set: cuts the nine picked stores (art/halls/pixellab-forms/picked/gunpowder_*.png) into the picture behind the
men and the fence before them, takes the pennant, banner and torch flame off (they move in the game), and writes hall.json.
   prep.py [take=<folder of PixelLab's frames>]   take: also cleans the frames into clips/ (only when new ones came)
Then scripts/build-newhalls.py gunpowder.   Units: art px; the anchor (tower.x, tower.y) is (64, 142) on the 128 x 160 canvas."""
import json, os, sys, glob, importlib.util
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../pixellab-forms/picked/gunpowder_%s.png'; os.makedirs(H + '/pics', exist_ok=True)
sp = importlib.util.spec_from_file_location('nf', H + '/../../../../scripts/newhall-frames.py'); nf = importlib.util.module_from_spec(sp); sp.loader.exec_module(nf)
OX, OY = 64, 142
FORMS = ['1', '2', '3', 'a', 'aa', 'ab', 'b', 'ba', 'bb']
# ---- the frames: PixelLab's, cleaned (the painted muzzle flash, the sparks after it and the throw's smear are the game's to draw)
CUT = {('a_m', 8): 'x>53', ('a_m', 9): 'x>50', ('a_m', 10): 'x>51', ('a_mb', 9): 'x>66', ('a_mb', 10): 'x>63', ('a_mb', 11): 'x>66', ('a_mb', 12): 'x>70',
       ('a_mba', 9): 'x>66', ('a_mba', 10): 'x>64', ('a_mba', 11): 'x>71', ('a_mba', 12): 'x>74', ('a_mbb', 9): '(x>52)&(y<30)'}
SMEAR = '((y<9)&(x<43))|((x<21)&(y<14))|((y<11)&(x>38)&(x<43))'
CUT[('a_bo', 5)] = SMEAR; CUT[('a_boa', 5)] = 'BALL'
def take(src):
    for n in ('a_m', 'i_m', 'a_mb', 'i_mb', 'a_mba', 'i_mba', 'a_mbb', 'i_mbb', 'a_bo', 'i_bo', 'a_boa', 'i_boa', 'a_bof', 'i_bof', 'bofU', 'bofL'):
        fs = sorted(glob.glob(f'{src}/{n}/*.png'), key=nf.num)
        if not fs: print('no frames yet:', n); continue
        d = f'{H}/clips/{n}'; os.makedirs(d, exist_ok=True)
        for i, f in enumerate(fs):
            a = np.array(Image.open(f).convert('RGBA'))
            if CUT.get((n, i)) == 'BALL': a = np.array(nf.clean(Image.fromarray(a), 1, True))          # the ball in the air and its smear: loose pieces
            elif (n, i) in CUT: y, x = np.mgrid[:a.shape[0], :a.shape[1]]; a[eval(CUT[n, i])] = 0
            nf.clean(Image.fromarray(a), 3 if n[2:4] == 'bo' and n[0] == 'i' else 4).save(f'{d}/{i:02d}.png')
    # the Flak Crew's man, one clip of three: the rocket up over his head, dropped into the tube, ears covered, a new one taken
    d = f'{H}/clips/bof_feed'; os.makedirs(d, exist_ok=True); seq = [('bofU', i) for i in range(8)] + [('bofL', i) for i in (2, 3, 4, 5)] + [('a_bof', i) for i in (11, 13, 14, 15, 16, 17, 18, 20)]
    for i, (n, k) in enumerate(seq):
        im = Image.open(f'{H}/clips/{n}/{k:02d}.png'); o = Image.new('RGBA', (64, 80)); o.alpha_composite(im, (0, 80 - im.height)); o.save(f'{d}/{i:02d}.png')
    # the pennant and the banner: the cloth alone, off the pole
    for n, box in (('gflag', (15, 7, 64, 30)), ('gbanner', (16, 12, 40, 52))):
        fs = sorted(glob.glob(f'{src}/{n}/*.png'), key=nf.num)[:8]
        for i, f in enumerate(fs):
            c = nf.clean(Image.open(f), 4, True, box)
            if n == 'gbanner': os.makedirs(f'{H}/clips/banner', exist_ok=True); c.save(f'{H}/clips/banner/{i:02d}.png'); continue
            for k, ramp in PEN.items():
                os.makedirs(f'{H}/clips/pen_{k}', exist_ok=True); recol(c, ramp).save(f'{H}/clips/pen_{k}/{i:02d}.png')
def cloth(f): a = np.array(Image.open(P % f).convert('RGBA')); a[a[..., 3] < 128] = 0; return a[22:42, 44:72]
def tones(a): c = [tuple(map(int, p[:3])) for p in a.reshape(-1, 4) if p[3] and max(p[:3]) > 40]; return sorted(set(c), key=sum)
def recol(im, ramp):
    """PixelLab's one waving pennant in each store's own colours, tone for tone by brightness"""
    a = np.array(im); m = (a[..., 3] > 0) & (a[..., :3].max(2) > 40); s = a[..., :3].astype(int).sum(2); v = s[m]
    if not len(v): return im
    lo, hi = LOHI; R = np.array(ramp); k = np.clip(((s - lo) / (hi - lo) * (len(R) - 1)).round().astype(int), 0, len(R) - 1); a[m, :3] = R[k[m]]; return Image.fromarray(a)
PEN = {k: tones(cloth(k)) for k in ('3', 'a', 'b', 'ba', 'bb')}; LOHI = (sum(PEN['a'][0]), sum(PEN['a'][-1]))
o = dict(a.split('=') for a in sys.argv[1:])
if 'take' in o: take(o['take'])
# ---- the store
def fence(a, f):
    """the near fence and all below it (one deck for all nine): drawn again over the men's shins (tools/e3sc.py rail3)"""
    a = a.copy(); y, x = np.mgrid[:a.shape[0], :a.shape[1]]
    c = np.where(x < 53, 77 + (x - 36) * .42, np.where(x < 58, 81, np.where(x < 74, 84.4 - (x - 58) * .15, np.where(x < 77, 78, 81 - (x - 77) * .12)))); c = np.where((x >= 43) & (x <= 47), 75, c); c = np.where(x >= 91, 74, c)
    a[~((y >= c) & (y < 104))] = 0; return a
def torch(a):
    """the painted flame -> the stone beside it; returns its foot (the top of the iron)"""
    r, g, b = (a[..., i].astype(int) for i in range(3)); m = (r > 150) & (r - b > 70) & (a[..., 3] > 0); m[:106] = 0; m[121:] = 0; m[:, :58] = 0; m[:, 69:] = 0
    if m.sum() < 6: return None
    ys, xs = np.where(m); foot = (float(xs.mean()) + .5, int(ys.max()) + 1, int(xs.max() - xs.min()) + 1, int(ys.max() - ys.min()) + 1); d = m.copy()
    d |= np.roll(d, 1, 0) | np.roll(d, -1, 0) | np.roll(d, 1, 1) | np.roll(d, -1, 1); d[foot[1]:] = 0; src = a.copy()
    for y, x in zip(*np.where(d)):
        for k in range(1, 14):
            c = [q for q in (x - k, x + k) if not d[y, q] and src[y, q, 3]]
            if c: a[y, x] = src[y, c[0]]; break
    return foot
MU = {'b': 'mb', 'ba': 'mba', 'bb': 'mbb'}; BO = {'a': 'boa', 'aa': 'boa', 'ab': 'bof'}
GUN = {'m': [26, -38], 'mb': [28, -38], 'mba': [28, -37], 'mbb': [25, -38]}                                 # each gun's muzzle on the shot, from his feet
MOUTH = {'a': [[38, 120]], 'aa': [[22, 117], [39, 122]], 'ab': [[25, 89]]}                                   # the mortars' mouths on the canvas
forms, clips = {}, {}
for f in FORMS:
    a = np.array(Image.open(P % f).convert('RGBA')); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255
    live = []
    if f in ('3', 'a', 'b', 'ba', 'bb'): a[22:42, 44:72] = 0; live.append(dict(kind='clip', clip='pen.' + f, x=42 - OX, y=23 - OY, wind=True))
    if f == 'ab': a[50:63, 45:72] = 0; live.append(dict(kind='clip', clip='pen.a', x=43 - OX, y=49 - OY, wind=True))
    if f == 'aa': a[14:44, 45:56] = 0; live.append(dict(kind='clip', clip='banner', x=28 - OX, y=2 - OY, wind=True))
    t = torch(a) if f != '1' else None
    Image.fromarray(a).save(f'{H}/pics/{f}_back.png'); Image.fromarray(fence(a, f)).save(f'{H}/pics/{f}_front.png')
    mu, bo = MU.get(f, 'm'), BO.get(f, 'bo')
    F = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png', front=f'pics/{f}_front.png', shadow=dict(rx=44, ry=11, dx=4, dy=5), live=live, lights=[],
             # x of the men: toward the road the store watches (the musketeer's side, muzzles.js powderHome)
             musk=dict(fig=mu, x=15, y=86 - OY, gun=GUN[mu]), bomb=dict(fig=bo, x=-12, y=86 - OY, hand=[17, -48]))
    if f == 'ab': F['musk'].update(x=0, y=88 - OY); F['bomb'] = dict(fig=bo, x=-50, y=1, ground=True)
    if f in MOUTH: F['mouths'] = [[x - OX, y - OY] for x, y in MOUTH[f]]
    if t:
        F['live'].append(dict(kind='flame', x=round(t[0] - OX), y=t[1] - OY, w=min(6, t[2]), h=max(8, min(11, t[3]))))
        F['lights'] += [dict(key='torch', x=round(t[0] - OX), y=t[1] - OY - 3, r=20, col='#ffa040', a=.75), dict(key='lamp', x=75 - OX, y=107 - OY, r=11, col='#ffc060', a=.5)]
    forms[f] = F
for k in PEN: clips['pen.' + k] = dict(dir='clips/pen_' + k, ms=900, loop=True, ox=14, oy=8)
clips['banner'] = dict(dir='clips/banner', ms=1400, loop=True, ox=0, oy=0)
SH = {'m': ([0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 21, 22, 23, 24], 6, 27), 'mb': ([0, 1, 2, 3, 4, 5, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24], 6, 38),
      'mba': ([0, 1, 2, 3, 4, 5, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24], 6, 38), 'mbb': ([0, 1, 2, 3, 4, 5, 10, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24], 6, 27)}
for m, (od, hit, fx) in SH.items():
    clips[m + '.shot'] = dict(dir='clips/a_' + m, order=od, ms=2600, hit=hit / (len(od) - 1), ox=fx, oy=60); clips[m + '.idle'] = dict(dir='clips/i_' + m, order=list(range(8)), ms=2600, loop=True, ox=fx, oy=60)
for m in ('bo', 'boa'):
    od, hit = ([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16], 6) if m == 'bo' else ([*range(15), 16], 5)
    clips[m + '.throw'] = dict(dir='clips/a_' + m, order=od, ms=1500, hit=hit / (len(od) - 1), ox=32, oy=60); clips[m + '.idle'] = dict(dir='clips/i_' + m, order=list(range(8)), ms=1300, loop=True, ox=32, oy=60)
clips['bof.throw'] = dict(dir='clips/bof_feed', ms=2200, hit=8 / 19, ox=32, oy=76); clips['bof.idle'] = dict(dir='clips/i_bof', order=list(range(8)), ms=2600, loop=True, ox=32, oy=60)
extra = json.load(open(H + '/tune.json')) if os.path.exists(H + '/tune.json') else {}
for k, v in extra.get('clips', {}).items(): clips[k].update(v)
json.dump(dict(forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1)
