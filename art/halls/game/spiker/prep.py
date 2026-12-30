#!/usr/bin/env python3
"""The Bladewheel's set (nine forms), from the picked stills and PixelLab's frames kept in raw/ (one strip a job). Each building is cut
into what stands (`back`, the holes behind the wheel, the sails and the flag filled with the stone, post and mast beside them) and what
turns: `wheel.<1|aa|ab|b|ba|bb>` (levels 1-3 and the Razor Gale share one wheel; the Wildheart's is its whole burning crown), `sails.a`,
the pennant `flag.*`, the furnace mouth `fire.*`. The operator is the Pedaller, centred in front.
Run this, then scripts/build-newhalls.py spiker.   Units: art px from the anchor (64, 129) of the 128 x 152 stills."""
import json, os, shutil
import numpy as np
from PIL import Image
import scipy.ndimage as N
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H); P = '../../pixellab-forms/picked/spiker_%s.png'; OX, OY = 64, 129
def hard(a): a = a.copy(); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; return a
op = lambda f: hard(np.array(Image.open(P % f).convert('RGBA')))
def raw(n):
    a = hard(np.array(Image.open(f'raw/{n}.png').convert('RGBA'))); w, k = json.load(open('raw/sizes.json'))[n]; return [a[:, i * w:(i + 1) * w].copy() for i in range(k)]
def keep(a, k):
    L, n = N.label(a[..., 3] > 0, np.ones((3, 3)))
    for i, v in enumerate(N.sum(a[..., 3] > 0, L, range(1, n + 1)), 1):
        if v < k: a[L == i] = 0
    return a
yy, xx = np.mgrid[:152, :128]
def base(f):
    a = op(f); r, g, b = (a[..., i].astype(int) for i in range(3)); A = a[..., 3] > 0; sail = np.zeros_like(A); red = A & (r > g + 45) & (r > b + 40)
    if f[0] == 'a': sail = A & ((xx - 101) ** 2 + (yy - 27) ** 2 <= 27 ** 2) & ~((xx >= 97) & (xx <= 103) & (yy >= 48))
    w = A & ~sail & (yy >= {'aa': 40}.get(f, 50)) & (yy <= 87) & (xx <= (93 if f[0] == 'a' else 102)) & (xx >= 27)
    tips = A & (yy >= 88) & (yy <= 90) & (((xx >= 52) & (xx <= 56)) | ((xx >= 72) & (xx <= 76))) & (((r > 150) & (b > 120)) | (r + g + b < 70) if f[0] != 'b' else (yy <= 89))
    o = a.copy()
    if f == 'bb': o[:84] = 0; return o
    w |= tips; o[w | sail] = 0
    for y in (88, 89, 90):
        for x in range(50, 80):
            if w[y, x]: k = next((k for k in range(1, 6) if not w[y, x - k] and a[y, x - k, 3]), 0); o[y, x] = a[y, x - k] if k else o[y, x]
    if f != '1':
        for y in range(83, 88): o[y, 52 + 87 - y:77 - 87 + y] = o[88 + 87 - y, 52 + 87 - y:77 - 87 + y]
        if f != 'ab':
            for y in range(74, 88): o[y, 60 if f != 'aa' else 61:67 if f != 'aa' else 66] = o[89, 60 if f != 'aa' else 61:67 if f != 'aa' else 66]
        o[30:63, 82:97 if f[0] == 'a' else 104] = 0; o[62:86, 84:88] = op('3')[56, 84:88]; o[:60, :82] = 0
    else:
        for y in range(74, 88): o[y, 53:75] = o[89 + (87 - y) % 4, 53:75]
    if f[0] == 'a':
        for y in range(27, 48): o[y, 97:103] = a[52, 97:103]
        o[:62, 103:] = 0
    return keep(o, 12)
def tint(a, col):
    """the red pennant in another colour, by brightness"""
    a = a.copy(); r, g, b = (a[..., i].astype(int) for i in range(3)); m = (a[..., 3] > 0) & (r > 110) & (r - g > 50); m[:, :11] = 0; v = r / 180.
    for i in range(3): a[..., i][m] = np.clip(v[m] * col[i], 0, 255)
    return a
def save(name, fr):
    d = f'clips/{name}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    for i, a in enumerate(fr): Image.fromarray(a).save(f'{d}/{i:02d}.png')
clips, forms = {}, {}
def clip(name, fr, x0, y0, ms, **o): save(name.replace('.', '_'), fr); clips[name] = dict(dir='clips/' + name.replace('.', '_'), ms=ms, loop=True, ox=OX - x0, oy=OY - y0, **o)
for f in ('1', 'aa', 'ab', 'b', 'ba'): clip('wheel.' + f, [keep(a, 3 if f[0] == 'b' else 8) for a in raw('w' + f)[:8]], 16, 40, 700)
C = raw('wbb')[:8]
for a in C: a[84 - 26:] = 0
clip('wheel.bb', C, 12, 26, 700); clip('sails.a', [keep(a, 9) for a in raw('sails')[:8]], 69, -5, 700)
FL = []
for a in raw('fls')[:8]: a[24:, 10:] = 0; a[31:] = 0; FL.append(keep(a, 12))
clip('flag.a', FL, 78, 32, 900); clip('flag.b', [tint(a, (244, 118, 30)) for a in FL], 78, 32, 900); clip('flag.ba', [tint(a, (250, 200, 40)) for a in FL], 78, 32, 900)
for k in clips: 
    if k.startswith('flag'): clips[k].update(ox=8, oy=31)          # by the pole's foot
for f in ('b', 'ba', 'bb'):
    fr = raw('fu' + f)[:8]
    for a in fr: k = np.zeros(a.shape[:2], bool); k[15:33, 20:45] = 1; a[~k] = 0
    clip('fire.' + f, fr, 33, 102, 800)
for f in ('1', '2', '3', 'a', 'aa', 'ab', 'b', 'ba', 'bb'):
    Image.fromarray(base(f)).save(f'pics/{f}_back.png'); fire = f[0] == 'b'
    F = forms[f] = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png', shadow=dict(rx=30, ry=9, dx=3, dy=6), crew=[dict(fig='man', x=0, y=20)], live=[], lights=[], wheel='wheel.' + (f if f in ('aa', 'ab', 'b', 'ba', 'bb') else '1'), hub=[0, -58], r=33)
    if f != '1': F['live'].append(dict(kind='clip', clip='flag.' + {'b': 'b', 'bb': 'b', 'ba': 'ba'}.get(f, 'a'), x=86 - OX, y=63 - OY, wind=True))
    if f[0] == 'a': F['sails'] = 'sails.a'
    if f not in '12': F['lights'].append(dict(key='torch', x=-32, y=-20, r=18, col='#ffb050', a=.6))
    if fire:
        F['live'].append(dict(kind='clip', clip='fire.' + f, x=0, y=0)); F['lights'] += [dict(key='ring', x=0, y=-56, r=24, col='#ff8a30', a=.7), dict(key='forge', x=1, y=-4, r=22, col='#ff8a30', a=.6)]
# the Pedaller (owner's pick, 2026-12-30: "This is the one he's great lol", "Centered"): the man, his stool and his treadle wheel are one
# picture, PixelLab's frames in ../../bladewheel-operator/frames/pedal. `wind` = pedalling (two turns). `idle`: PixelLab's resting frames
# keep his feet pumping, so only the head and hood are taken from them, laid on the still: he sits, looks round at us, looks back.
PD = '../../bladewheel-operator/frames/pedal/%s/%02d.png'; pd = lambda c, i: hard(np.array(Image.open(PD % (c, i)).convert('RGBA')))
def look(i, dy=0):
    o, a = pd('work', 0), np.roll(pd('rest', i), dy, 0); o[:28, :32] = a[:28, :32]; return keep(o, 6)
ST, HALF, FULL = keep(pd('work', 0), 6), look(2, 1), look(8)
clip('man.wind', [keep(pd('work', i), 6) for i in range(16)], 0, 0, 1400); clip('man.idle', [ST, HALF, FULL], 0, 0, 4200, order=[0] * 9 + [1] + [2] * 6 + [1] + [0] * 4)
for n in ('wind', 'idle'): clips['man.' + n].update(ox=38, oy=58)
shutil.rmtree('clips/man_set', ignore_errors=True)
json.dump(dict(forms=forms, clips=clips), open('hall.json', 'w'), indent=1)
