# The Crypt Warden's hammer gem seen from behind (walk/north) read as a small cross: make it a plain oval stone.
#   python3 r2-crypt-gem.py <in dir> <out dir>
import sys, glob, os
from PIL import Image
T = (0, 198, 179)
src, out = sys.argv[1:3]
for p in sorted(glob.glob(src + "/frame_*.png")):
    im = Image.open(p).convert("RGBA"); px = im.load(); W, H = im.size
    teal = [(x, y) for y in range(H) for x in range(W) if px[x, y][3] > 128 and px[x, y][1] > 140 and px[x, y][2] > 120 and px[x, y][0] < 110]
    if teal:
        x0, x1 = min(x for x, _ in teal), max(x for x, _ in teal); y0, y1 = min(y for _, y in teal), max(y for _, y in teal)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; rx, ry = (x1 - x0) / 2 + 0.6, (y1 - y0) / 2 + 0.6
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0: px[x, y] = (150, 240, 225, 255) if (x, y) == (int(cx), int(cy)) else (*T, 255) if y <= cy + 1 else (0, 140, 135, 255)
        print(os.path.basename(p), len(teal), (x0, y0, x1, y1))
    im.save(os.path.join(out, os.path.basename(p)))
