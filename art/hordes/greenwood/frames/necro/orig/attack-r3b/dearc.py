# dearc.py src_dir out_dir : erase painted green trails: green pixels farther than R from any non-green opaque pixel
import sys, glob, os
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; R = 4
os.makedirs(out, exist_ok=True)
def green(p): return p[3] > 0 and p[1] > 130 and p[1] > p[0] + 30 and p[1] > p[2] + 50
for f in sorted(glob.glob(src + '/frame_*.png')):
    im = Image.open(f).convert('RGBA'); w, h = im.size; px = im.load()
    solid = [(x, y) for x in range(w) for y in range(h) if px[x, y][3] > 0 and not green(px[x, y])]
    near = set()
    for x, y in solid:
        for dx in range(-R, R + 1):
            for dy in range(-R, R + 1): near.add((x + dx, y + dy))
    n = 0
    for x in range(w):
        for y in range(h):
            if green(px[x, y]) and (x, y) not in near: px[x, y] = (0, 0, 0, 0); n += 1
    im.save(out + '/' + os.path.basename(f)); print(os.path.basename(f), 'erased', n)
