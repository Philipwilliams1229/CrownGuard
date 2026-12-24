#!/usr/bin/env python3
"""PixelLab's frames of a tower's crew or moving piece, cleaned and put in place:
   newhall-frames.py <folder of numbered PNGs> <art/halls/game/<kind>/clips/<name>> [flag] [specks=N] [crop=x0,y0,x1,y1] [keep=lo-hi]
Cleaning only (hard edges, loose specks under `specks` px, default 4, dropped); `flag`: only the biggest piece is kept, and
crop to the cloth's box. Our hands only clean: PixelLab draws every pose (CLAUDE.md, "PixelLab draws the figures")."""
import sys, os, re, glob
import numpy as np
from PIL import Image
num = lambda p: int(re.findall(r'(\d+)\.png$', p)[0])
def pieces(m):
    lab = np.zeros(m.shape, int); n = 0; out = []
    for y, x in zip(*np.where(m)):
        if lab[y, x]: continue
        n += 1; st = [(y, x)]; lab[y, x] = n; c = []
        while st:
            a, b = st.pop(); c.append((a, b))
            for p in range(a - 1, a + 2):
                for q in range(b - 1, b + 2):
                    if 0 <= p < m.shape[0] and 0 <= q < m.shape[1] and m[p, q] and not lab[p, q]: lab[p, q] = n; st.append((p, q))
        out.append(c)
    return sorted(out, key=len, reverse=True)
def clean(im, specks=4, flag=False, crop=None):
    a = np.array(im.convert('RGBA')); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255
    if crop:
        k = np.zeros(a.shape[:2], bool); k[crop[1]:crop[3], crop[0]:crop[2]] = 1; a[~k] = 0
    for i, c in enumerate(pieces(a[..., 3] > 0)):
        if i and (flag or len(c) < specks):
            for y, x in c: a[y, x] = 0
    return Image.fromarray(a)
if __name__ == '__main__':
    src, dst = sys.argv[1:3]; o = dict(a.split('=') for a in sys.argv[3:] if '=' in a); fl = 'flag' in sys.argv[3:]
    lo, hi = map(int, o['keep'].split('-')) if 'keep' in o else (0, 999)
    fs = [f for f in sorted(glob.glob(src + '/*.png'), key=num) if lo <= num(f) <= hi]
    os.makedirs(dst, exist_ok=True)
    for i, f in enumerate(fs): clean(Image.open(f), int(o.get('specks', 4)), fl, tuple(map(int, o['crop'].split(','))) if 'crop' in o else None).save(f'{dst}/{i:02d}.png')
    print(dst, len(fs))
