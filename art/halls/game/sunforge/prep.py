#!/usr/bin/env python3
"""The Sunforge's set: the nine picked daises (art/halls/pixellab-forms/picked/sunforge_*.png) with what burns between the
horns taken off, and PixelLab's loop of it (src/s_<form>/, drawn from the crops the masks in src/mask_<form>.png name) laid back
as the live `orb.<form>` clip. Noon Eternal's four small suns are one clip (`sat.shine`) on four spots; its four beams leave
them. Run it, then scripts/build-newhalls.py sunforge.   Units: art px; the anchor (tower.x, tower.y) is (64, 158)."""
import json, os, glob, re
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../pixellab-forms/picked/sunforge_%s.png'
num = lambda p: int(re.findall(r'(\d+)\.png$', p)[0]); OX, OY = 64, 158
def op(p):
    a = np.array(Image.open(p).convert('RGBA')); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; return a
raw = lambda n: [op(p) for p in sorted(glob.glob(f'{H}/src/{n}/*.png'), key=num)]
def put(name, frames):
    d = f'{H}/clips/{name}'; os.makedirs(d, exist_ok=True); [os.remove(p) for p in glob.glob(d + '/*.png')]
    for i, a in enumerate(frames): Image.fromarray(a).save(f'{d}/{i:02d}.png')
G = np.load(H + '/src/gap.npy')            # the empty space between the horns, art px of the 128 x 176 picture
LENS = {'1': (63, 102), '2': (62, 101), '3': (63, 101), 'a': (63, 99), 'aa': (63, 99), 'ab': (62, 19), 'b': (64, 101), 'ba': (65, 102), 'bb': (64, 101)}
SATS = [(50, 57), (76, 57), (32, 71), (94, 71)]
COL = {f: ('#ffc850', '#ffb040') for f in LENS}; COL.update(b=('#a8d0f8', '#80c0ff'), ba=('#b080ff', '#a070f0'), bb=('#ffc070', '#a0c8ff')); COL['1'] = ('#ff9050', '#e08040')
R = {'1': 14, '2': 18, '3': 24, 'a': 27, 'aa': 27, 'b': 17.5, 'ba': 21, 'bb': 19}      # how far what burns reaches: past it the loop is cut (the horns stay still)
forms, clips = {}, {}
for f, (lx, ly) in LENS.items():
    a = op(P % f); y0 = 0 if f == 'ab' else 64 if f == 'ba' else 76; s = op(f'{H}/src/sun_{f}.png'); h = s.shape[0]; own = np.zeros(a.shape[:2], bool); own[y0:y0 + h, 31:95] = s[..., 3] > 0
    if f == 'ab': own[34:] = 0; own[:, :46] = 0; own[:, 80:] = 0; keep = np.zeros((h, 64), bool); keep[:36] = 1
    else:
        own[125:] = 0; keep = G[y0:y0 + h, 31:95].copy(); Y, X = np.mgrid[:h, :64]; dx, dy = X - (lx - 31), Y - (ly - y0); d = np.hypot(dx, dy)
        keep &= (d <= R[f]) | (dy > 12) & (np.abs(dx) < 15) | (dy < 0) & (np.abs(dx) < 4) | (f == 'ba') & (dy < -12) & (np.abs(dx) < 13); own[y0:y0 + h, 31:95] &= keep
        b0 = 126 - y0; bowl = np.zeros_like(keep); yy, xx = np.mgrid[:h, :64]; bowl[np.hypot((xx - 32) / 11.5, (yy - (b0 + 4.5)) / 5.2) <= 1] = 1; keep[125 - y0:] = 0; keep |= bowl
        if f == 'ba': keep[:, 17:53] |= (yy[:, 17:53] < 60)
    a[own] = 0; fr = []
    for g in raw('s_' + f)[:16]:
        g = g.copy(); g[~keep] = 0
        if f != 'ab': lum = g[..., :3].astype(int).sum(2); g[bowl & (lum < 230)] = 0        # the bowl's dark rim stays the still's
        fr.append(g)
    put('orb_' + f, fr); clips['orb.' + f] = dict(dir='clips/orb_' + f, ms=1600, loop=True, ox=lx - 31, oy=ly - y0)
    if f == 'aa':
        for x, y in SATS:
            q = np.zeros(a.shape[:2], bool); q[y - 11:y + 12, x - 11:x + 12] = 1; r, g, b = (a[..., i].astype(int) for i in range(3)); from_horn = G * 0 > 0
            yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; q &= (np.abs(xx - x) + np.abs(yy - y) <= 11) | (np.hypot(xx - x, yy - y) <= 8.5); a[q] = 0
    Image.fromarray(a).save(f'{H}/pics/{f}_back.png'); c1, c2 = COL[f]
    F = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png', shadow=dict(rx=40, ry=9, dx=5, dy=9), live=[], lens=[lx - OX, ly - OY],
             lights=[dict(key='sun', x=lx - OX, y=ly - OY, r=(14 if f == '1' else 30), col=c1, a=.6), dict(key='chan', x=0, y=131 - OY, r=16, col=c2, a=.6)])
    if f == 'aa': F['sats'] = [[x - OX, y - OY] for x, y in SATS]
    forms[f] = F
yy, xx = np.mgrid[:64, :64]; sat = raw('sat')
for g in sat: g[(np.hypot(xx - 32, yy - 31) > 13)] = 0
put('sat', [sat[i] for i in (0, 1, 2, 3, 3, 2, 1, 0)]); clips['sat.shine'] = dict(dir='clips/sat', ms=800, loop=True, ox=32, oy=32)
json.dump(dict(forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1)
