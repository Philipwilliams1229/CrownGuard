#!/usr/bin/env python3
"""The Gold Works' set: the nine picked houses (art/halls/pixellab-forms/picked/goldworks_*.png), their flags taken off (they wave in
the game), and the pieces PixelLab made move laid over them: the furnace fire, the sleeping dragon, the cauldron, the crystal and
the Midas Cannon. Writes pics/ and hall.json.
   prep.py [take=<folder of PixelLab's frames>]   take: also cleans the frames into clips/ (only when new ones came)
Then scripts/build-newhalls.py goldworks.   Units: art px; the anchor (tower.x, tower.y) is (62, 140) on the 128 x 164 canvas."""
import json, os, sys, glob, importlib.util
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../pixellab-forms/picked/goldworks_%s.png'; os.makedirs(H + '/pics', exist_ok=True)
sp = importlib.util.spec_from_file_location('nf', H + '/../../../../scripts/newhall-frames.py'); nf = importlib.util.module_from_spec(sp); sp.loader.exec_module(nf)
OX, OY = 62, 140; FORMS = ['1', '2', '3', 'a', 'aa', 'ab', 'b', 'ba', 'bb']
def hard(p): a = np.array(Image.open(p).convert('RGBA')); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; return a
still = {f: hard(P % f) for f in FORMS}
S = still['ab']                                                                    # two empty pixels inside the crystal: its own pink beside them
for y in range(84, 108):
    for x in range(95, 107):
        if not S[y, x, 3]: S[y, x] = S[y, x - 1] if S[y, x - 1, 3] else S[y, x + 1]
o = dict(a.split('=') for a in sys.argv[1:])
grid = lambda a: np.mgrid[:a.shape[0], :a.shape[1]]
def frames(src, n, k=99): return [hard(f) for f in sorted(glob.glob(f'{src}/{n}/*.png'), key=nf.num)[:k]]
def put(n, A): os.makedirs(f'{H}/clips/{n}', exist_ok=True); [Image.fromarray(a).save(f'{H}/clips/{n}/{i:02d}.png') for i, a in enumerate(A)]
# the moving pieces: name -> (PixelLab's folder, where its crop lies on the canvas, the part of it that may move)
PIECES = {'fire': ('fire', (28, 88), 'fire', lambda x, y: (x >= 18) & (x <= 35) & (y >= 25) & (y <= 44)), 'gfire': ('gfire', (28, 88), 'b', lambda x, y: (x >= 18) & (x <= 35) & (y >= 25) & (y <= 44)),
          'dragon': ('dragon', (2, 98), 'aa', lambda x, y: (x < 54) & (y > 10) & (y < 50) & ~((x > 40) & (y < 22))), 'cauldron': ('cauldron', (58, 90), 'bb', lambda x, y: (x >= 22) & (x <= 51) & (y >= 17) & (y <= 33)),
          'crystal': ('crystal3', (64, 64), 'ab', lambda x, y: (x >= 22) & (y >= 6) & (y <= 52)), 'gun': ('cannon3', (62, 96), 'ba', lambda x, y: (x >= 12) & (y >= 6) & ~((x < 34) & (y < 22)))}
def take(src):
    for n, (d, _, _, box) in PIECES.items():
        A = frames(src, d); y, x = grid(A[0]); D = np.zeros(A[0].shape[:2], bool)
        if n == 'crystal':
            for a in A:
                for q in range(18, 46):
                    for p in range(30, 44):
                        if not a[q, p, 3] and a[q, p - 1, 3] and a[q, p + 1:p + 4, 3].any(): a[q, p] = a[q, p - 1]
        for a in A[1:]: D |= (np.abs(a.astype(int) - A[0].astype(int)).max(2) > 26)
        D &= box(x, y); E = D.copy()
        for _ in range(1): E |= np.roll(E, 1, 0) | np.roll(E, -1, 0) | np.roll(E, 1, 1) | np.roll(E, -1, 1)
        E &= box(x, y)
        for a in A: a[~E] = 0
        put(n, A[:-1] if n != 'gun' else A)
        gone = E & np.any([a[..., 3] == 0 for a in A], 0); Image.fromarray((gone * 255).astype(np.uint8)).save(f'{H}/src/{n}_gone.png')   # what the still must leave to the clip
    CUT = {('p_cl', 3): '(x>40)&(y<33)&(a[...,0]>180)&(a[...,2]<90)'}
    for n in ('i_cl', 'w_cl', 'p_cl', 'n_cl', 'a_al', 's_al', 'i_al'):
        A = frames(src, n); y, x = grid(A[0])
        for i, a in enumerate(A):
            if n == 'a_al' and i in (6, 7): a[:] = np.array(nf.clean(Image.fromarray(a), 1, True)); a[(y < (14 if i == 6 else 0)) & (a[..., 0] > 215) & (a[..., 1] > 150) & (a[..., 2] < 110)] = 0
            if (n, i) in CUT: a[eval(CUT[n, i])] = 0
        put(n, [np.array(nf.clean(Image.fromarray(a), 1 if n == 'i_al' else 7 if n == 's_al' else 3, n in ('n_cl', 'w_cl', 'i_cl'))) for a in A])
    for n in ('yflag', 'bflag'):                                                   # the cloth, up to the pole
        A = frames(src, n, 8); y, x = grid(A[0])
        for i, a in enumerate(A): a[~FLAG(x, y)] = 0; A[i] = np.array(nf.clean(Image.fromarray(a), 4, True))
        for k in (('2', '3', 'b') if n == 'yflag' else ('a', 'aa', 'ab')): put('flag_' + k, [recol(a, k, n) for a in A])
def cloth(k): a = still[k].copy(); y, x = grid(a); a[~FLAG(x - 10, y - 34)] = 0; return a
FLAG = lambda x, y: (x < 35) & (y > 10) & (y < 48) & ~((x >= 21) & (y >= 38))            # the flag's part of its 64 x 64 crop (the pole and the ivy stay)
def tones(k):
    a = cloth(k); m = (a[..., 3] > 0) & (a[..., :3].max(2) > 40)
    if k in ('a', 'aa', 'ab'): m &= ~gold(a)
    r, g, b = (a[..., i].astype(int) for i in range(3)); m &= {'a': b > r + 15, 'aa': r > 2.2 * g, 'ab': (b >= r) & (b - g > 50)}.get(k, r > 0)
    return sorted({tuple(map(int, c[:3])) for c in a[m]}, key=sum)
def gold(a): r, g, b = (a[..., i].astype(int) for i in range(3)); return (r - b > 50) & (g - b > 25)
def recol(a, k, base):
    """one flutter in each house's own cloth, tone for tone by brightness; the gold hem stays gold"""
    b0 = '3' if base == 'yflag' else 'a'
    if k in (b0, '2'): return a
    a = a.copy(); T = np.array(tones(k)); B = [sum(c) for c in tones(b0)]; m = (a[..., 3] > 0) & (a[..., :3].max(2) > 40)
    if base == 'bflag': m &= ~gold(a)
    s = a[..., :3].astype(int).sum(2)[m]; lo, hi = np.percentile(B, 4), np.percentile(B, 96)
    a[m, :3] = T[np.clip(((s - lo) / (hi - lo) * (len(T) - 1)).round().astype(int), 0, len(T) - 1)]; return a
if 'take' in o: take(o['take'])
forms, clips = {}, {}
MAN = {'aa': (43, 22, -1)}                                                             # the Dragon's Hoard fills the left side: its clerk stands at the press, facing the gold
for f in FORMS:
    a = still[f].copy(); live, lights = [], []; y, x = grid(a)
    if f != '1':
        k = f if f in ('2', '3', 'a', 'aa', 'ab') else 'b'; a[FLAG(x - 10, y - 34)] = 0
        live.append(dict(kind='clip', clip='flag.' + k, x=10 - OX, y=34 - OY, wind=True))
    for n, (d, at, g, box) in PIECES.items():
        if not (n == 'fire' and f in '123' or n == 'gfire' and f[0] == 'b' or g == f and n not in ('fire', 'gfire')): continue
        m = np.array(Image.open(f'{H}/src/{n}_gone.png')) > 0; sub = a[at[1]:at[1] + 64, at[0]:at[0] + 64]; m = m[:sub.shape[0], :sub.shape[1]]; sub[m] = 0
        if n != 'gun': live.append(dict(kind='clip', clip=n, x=at[0] - OX, y=at[1] - OY))
    Image.fromarray(a).save(f'{H}/pics/{f}_back.png')
    fx, fy = 55 - OX, 125 - OY
    if f in '123': lights.append(dict(key='furnace', x=fx, y=fy, r=24, col='#ff8a30', a=.8))
    if f[0] == 'b': lights.append(dict(key='furnace', x=fx, y=fy, r=20, col='#9aea4a', a=.6))
    if f in ('a', 'aa'): lights.append(dict(key='window', x=57 - OX, y=82 - OY, r=11, col='#ffc060', a=.5))
    if f == 'ab': lights.append(dict(key='stone', x=101 - OX, y=97 - OY, r=18, col='#ff5ae8', a=.7))
    if f == 'bb': lights.append(dict(key='vat', x=92 - OX, y=118 - OY, r=18, col='#8cf05a', a=.7))
    mx, my, md = MAN.get(f, (-41, 20, 1)); al = f[0] == 'b'
    F = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png', shadow=dict(rx=46, ry=11, dx=8, dy=7), live=live, lights=lights,
             man=dict(fig='al' if al else 'cl', x=mx, y=my, dir=md), smoke=[84 - OX, (54 if f == '1' else 44) - OY], fire=[fx, fy], coins=[(20 if f == 'aa' else 33) - OX, (134 if f != 'aa' else 140) - OY])
    if al: F['man']['hand'] = [15, -46]
    if f == 'ba': F['gun'] = dict(x=62 - OX, y=96 - OY, mouth=[114 - OX, 121 - OY])
    forms[f] = F
for k in ('2', '3', 'a', 'aa', 'ab', 'b'): clips['flag.' + k] = dict(dir='clips/flag_' + k, ms=1000, loop=True, ox=0, oy=0)
for n, ms, od in (('fire', 760, None), ('gfire', 900, None), ('dragon', 3600, [0, 0, 1, 2, 3, 3, 2, 1]), ('cauldron', 1300, [0, 1, 2, 3, 4, 3, 2, 1]), ('crystal', 2400, None), ('gun', 900, None)):
    clips[n] = dict(dir='clips/' + n, ms=ms, loop=n != 'gun', ox=0, oy=0, **(dict(order=od) if od else {}))
c = dict(ox=32, oy=60)
clips['cl.idle'] = dict(dir='clips/i_cl', order=list(range(8)), ms=2600, loop=True, **c); clips['cl.write'] = dict(dir='clips/w_cl', ms=3000, **c); clips['cl.count'] = dict(dir='clips/n_cl', ms=3000, **c)
clips['cl.pay'] = dict(dir='clips/p_cl', ms=2000, hit=4 / 16, marks=dict(coin=[14, -53]), **c)
clips['al.idle'] = dict(dir='clips/i_al', order=list(range(8)), ms=2200, loop=True, **c)
od = [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 15, 16]; clips['al.throw'] = dict(dir='clips/a_al', order=od, ms=1400, hit=5 / 13, **c)
clips['al.order'] = dict(dir='clips/s_al', ms=1700, hit=5 / 16, **c)
json.dump(dict(forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1)
