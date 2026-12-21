#!/usr/bin/env python3
"""colormap.py <original.png> <final.png> <frames dir> [--out DIR] [--recursive]

Repeats a pixel-for-pixel recolour on animation frames. <original.png> is a rotation of the PixelLab character and
<final.png> is the SAME picture after a recolour script (same size, same pixels, only colours changed). Every colour of
the original is paired with the colour the final has at the same pixels (the most common one wins); every frame's
pixels are then mapped through that table. A colour not in the table goes to the nearest original colour (RGB distance),
so shading the animation made up still lands on the army's colours. Alpha is kept (pixels under 128 are cleared).
Frames are rewritten in place unless --out is given; keep the originals in frames/<foe>/orig/ first."""
import sys, os, glob
from collections import Counter, defaultdict
from PIL import Image

def table(orig, final):
    a = Image.open(orig).convert('RGBA'); b = Image.open(final).convert('RGBA')
    if a.size != b.size: raise SystemExit(f'size differs {a.size} {b.size}')
    votes = defaultdict(Counter); pa, pb = a.load(), b.load()
    for y in range(a.height):
        for x in range(a.width):
            p, q = pa[x, y], pb[x, y]
            if p[3] >= 128 and q[3] >= 128: votes[p[:3]][q[:3]] += 1
    return {k: v.most_common(1)[0][0] for k, v in votes.items()}

def apply(im, tab):
    im = im.convert('RGBA'); px = im.load(); keys = list(tab); cache = dict(tab)
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a < 128: px[x, y] = (0, 0, 0, 0); continue
            c = (r, g, b)
            if c not in cache:
                cache[c] = tab[min(keys, key=lambda k: (k[0]-r)**2 + (k[1]-g)**2 + (k[2]-b)**2)]
            px[x, y] = cache[c] + (255,)
    return im

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    out = sys.argv[sys.argv.index('--out')+1] if '--out' in sys.argv else None
    if out: args.remove(out)
    orig, final, d = args
    tab = table(orig, final)
    print(len(tab), 'colours mapped,', sum(1 for k, v in tab.items() if k != v), 'changed')
    files = sorted(glob.glob(os.path.join(d, '**', 'frame_*.png'), recursive=True))
    for f in files:
        dest = f if not out else os.path.join(out, os.path.relpath(f, d))
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        apply(Image.open(f), tab).save(dest)
    print(len(files), 'frames')
