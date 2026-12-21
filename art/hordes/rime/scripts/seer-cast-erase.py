"""Rime seer cast: erase PixelLab's painted frost (spray / arc) from the cast frames. Bright cyan pixels (the ice) are kept only
inside a 6-px box round the crystal as it is in frame 0; everything else bright cyan is deleted. Usage: <in_dir> <out_dir>"""
import sys, os, glob
from PIL import Image
a, b = sys.argv[1:3]; os.makedirs(b, exist_ok=True)
def cy(c): return c[3] and c[2] > 170 and c[1] > 120 and c[0] < 170 and c[2] - c[0] > 60
fs = sorted(glob.glob(a + '/frame_*.png'))
f0 = Image.open(fs[0]).convert('RGBA'); p0 = f0.load()
pts = [(x, y) for y in range(f0.height) for x in range(f0.width) if cy(p0[x, y])]
x0, x1, y0, y1 = min(p[0] for p in pts) - 7, max(p[0] for p in pts) + 7, min(p[1] for p in pts) - 7, max(p[1] for p in pts) + 7
for f in fs:
    im = Image.open(f).convert('RGBA'); p = im.load(); n = 0
    for y in range(im.height):
        for x in range(im.width):
            if cy(p[x, y]) and not (x0 <= x <= x1 and y0 <= y <= y1): p[x, y] = (0, 0, 0, 0); n += 1
    im.save(b + '/' + os.path.basename(f)); print(os.path.basename(f), n, end='; ')
