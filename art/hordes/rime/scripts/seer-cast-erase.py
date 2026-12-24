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
# second step: drop loose specks (components of <80 px that do not touch the main figure, joined over a 2-px gap)
def comps(m, W, H):
    # 8-connected components of pixels joined across gaps of up to 2 px (5x5 neighbourhood)
    seen = {}; out = []
    for y in range(H):
        for x in range(W):
            if m[y][x] and (x, y) not in seen:
                st = [(x, y)]; seen[(x, y)] = len(out); cur = []
                while st:
                    cx, cy_ = st.pop(); cur.append((cx, cy_))
                    for j in range(cy_ - 2, cy_ + 3):
                        for i2 in range(cx - 2, cx + 3):
                            if 0 <= i2 < W and 0 <= j < H and m[j][i2] and (i2, j) not in seen:
                                seen[(i2, j)] = len(out); st.append((i2, j))
                out.append(cur)
    return out
for f in sorted(glob.glob(b + '/frame_*.png')):
    im = Image.open(f).convert('RGBA'); p = im.load(); W, H = im.size
    m = [[p[x, y][3] > 0 for x in range(W)] for y in range(H)]
    cs = comps(m, W, H); cs.sort(key=len, reverse=True); k = 0
    for c in cs[1:]:
        for x, y in c: p[x, y] = (0, 0, 0, 0); k += 1
    im.save(f); print(os.path.basename(f), 'specks', k, end='; ')
