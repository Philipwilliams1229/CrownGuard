#!/usr/bin/env python3
"""The Trapsmith's set: cuts the nine picked smithies (art/halls/pixellab-forms/picked/trapsmith_*.png), takes the waving
pennants, the forge's fire and the Aerostat Yard's balloon off them (they move in the game), cuts the little traps of the
ready charges, and writes hall.json. Run it, then scripts/build-newhalls.py trapsmith.
Units: art px; the anchor (tower.x, tower.y) is (OX, OY) on the picture. src/: PixelLab's raw pieces (frames)."""
import json, os, sys, glob, re
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../pixellab-forms/picked/'
num = lambda p: int(re.findall(r'(\d+)\.png$', p)[0])
OX, OY = 60, 126
def op(p):
    a = np.array(Image.open(p).convert('RGBA')); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; return a
raw = lambda n: [op(p) for p in sorted(glob.glob(f'{H}/src/{n}/*.png'), key=num)]
def put(name, frames):
    d = f'{H}/clips/{name}'; os.makedirs(d, exist_ok=True); [os.remove(p) for p in glob.glob(d + '/*.png')]
    for i, a in enumerate(frames): Image.fromarray(a).save(f'{d}/{i:02d}.png')
def warm(a): r, g, b = (a[..., i].astype(int) for i in range(3)); return (a[..., 3] > 0) & (r > 140) & (r - b > 70)
F9 = '1 2 3 a aa ab b ba bb'.split(); IM = {f: op(P + f'trapsmith_{f}.png') for f in F9}
forms, clips = {}, {}
smith = op(P + 'man_smith.png')
# ---- the ready charges, one small picture each: the jaw trap she carries, a caltrop, a round bomb
j = smith[30:48, 21:39].copy(); sys.path.insert(0, H + '/../../../../scripts'); from importlib import import_module; pcs = import_module('newhall-frames').pieces(j[..., 3] > 0)
for q in pcs[1:]:                      # (the corner of her boot)
    for y, x in q: j[y, x] = 0
put('jaw', [j]); clips['stock.jaw'] = dict(dir='clips/jaw', ms=1000, ox=9, oy=16)
c = IM['ab'][130:142, 33:43].copy(); put('caltrop', [c]); clips['stock.caltrop'] = dict(dir='clips/caltrop', ms=1000, ox=5, oy=11)
B = IM['b']; yy, xx = np.mgrid[:B.shape[0], :B.shape[1]]; d = np.hypot(xx - 43.5, yy - 116.5); b = B.copy(); b[d > 5.2] = 0
b[(d > 4.2) & (d <= 5.2)] = (8, 8, 12, 255); b = b[110:123, 37:51]; put('bomb', [b]); clips['stock.bomb'] = dict(dir='clips/bomb', ms=1000, ox=7, oy=12)
STOCK = lambda f: 'bomb' if f[0] == 'b' else 'caltrop' if f == 'ab' else 'jaw'
# ---- the balloon and its bomb (the Aerostat Yard): their own picture, the roof behind them from the Blastworks
a = IM['bb']; yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
bal = (a[..., 3] > 0) & (((yy < 34) & (xx < 66)) | ((np.hypot((xx - 48.5) / 11.5, (yy - 41.5) / 10) <= 1)) | ((yy < 36) & (xx > 38) & (xx < 58)))
q = a.copy(); q[~bal] = 0; put('balloon', [q[0:54, 30:70]]); clips['balloon.fly'] = dict(dir='clips/balloon', ms=1000, ox=18, oy=51)
z = (yy < 52) & (xx > 33) & (xx < 74); a[z] = IM['b'][z]
# ---- the pennants
FL = dict(b=('fl_tb', 36, 12, (56, 30, 80, 47)), ba=('fl_tba', 40, 2, (56, 10, 80, 34))); FL['bb'] = FL['b']
for k, (n, cx, cy, box) in FL.items():
    m = np.zeros((64, 64), bool); m[box[1] - cy:box[3] - cy, box[0] - cx:box[2] - cx] = 1; fr = []
    for g in raw(n)[:8]: g = g.copy(); g[~m] = 0; fr.append(g)
    put('flag_' + k, fr); clips['flag.' + k] = dict(dir='clips/flag_' + k, ms=900, loop=True, ox=0, oy=0)
def uncloth(a, f):
    """the painted cloth off the pole"""
    box = FL[f][3]; r, g, b = (a[..., i].astype(int) for i in range(3)); s = np.zeros(a.shape[:2], bool); s[box[1]:box[3], 59:box[2]] = 1
    top = 47 if f != 'ba' else 34
    s[top:] = 0; a[s & ((r - b > 25) | (r + g + b < 200)) & (np.mgrid[:a.shape[0], :a.shape[1]][0] < (45 if f != 'ba' else 34))] = 0
for f in FL: uncloth(IM[f], f)
# ---- the forge's fire: PixelLab's flicker, laid only where this form's own doorway glows
def fire(f, n, cx, cy, box):
    S = IM[f]; w = warm(S); m = np.zeros(w.shape, bool); m[box[1]:box[3], box[0]:box[2]] = 1; m &= w; fr = []
    for g in raw(n)[:8]:
        o = np.zeros((64, 64, 4), np.uint8); s = S[cy:cy + 64, cx:cx + 64]; mm = m[cy:cy + 64, cx:cx + 64]; h = warm(g) & mm; o[mm] = s[mm]; o[h] = g[h]; fr.append(o)
    put('fire_' + f, fr); clips['fire.' + f] = dict(dir='clips/fire_' + f, ms=800, loop=True, ox=0, oy=0); return dict(kind='clip', clip='fire.' + f, x=cx - OX, y=cy - OY)
for f in F9:
    L = [fire(f, 'forge1', 22, 66, (46, 94, 60, 112)) if f == '1' else fire(f, 'forge3', 54, 72, (74, 102, 97, 133))]
    if f in FL: L.append(dict(kind='clip', clip='flag.' + f, x=FL[f][1] - OX, y=FL[f][2] - OY, wind=True))
    Image.fromarray(IM[f]).save(f'{H}/pics/{f}_back.png')
    fx, fy = (53, 104) if f == '1' else (85, 119)
    F = dict(ox=OX, oy=OY, back=f'pics/{f}_back.png', shadow=dict(rx=42, ry=9, dx=6, dy=8), live=L, lights=[dict(key='forge', x=fx - OX, y=fy - OY, r=24, col='#ffa040', a=.75)],
             smith=[-20, 22] if f[0] != "b" else [-26, 22], stock=STOCK(f), spots=[[16, 15], [34, 14], [24, 22], [42, 21]] if f != 'aa' else [[14, 15], [30, 14], [22, 22], [38, 21]])
    if f not in '12': F['smoke'] = [40 - OX, (54 if f[0] != 'b' else 56) - OY]
    if f == 'aa': F['glint'] = [103 - OX, 72 - OY]
    if f == 'bb': F['balloon'] = [48 - OX, 51 - OY]
    forms[f] = F
clips['smith.hammer'] = dict(dir='clips/smith_hammer', order=[12, 13, 14, 15, 0, 1, 2, 3, 4, 5, 6, 8], ms=1000, ox=32, oy=62, hit=7 / 11, marks=dict(strike=[11, -23])); clips['smith.idle'] = dict(dir='clips/smith_idle', ms=2200, loop=True, ox=32, oy=62)
extra = json.load(open(H + '/tune.json')) if os.path.exists(H + '/tune.json') else {}
for k, v in extra.get('clips', {}).items(): clips[k].update(v)
json.dump(dict(forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1)
