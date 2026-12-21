# fix-r3.py: erase PixelLab's painted swing hook (attack frame 5), smoke wisp (attack frame 6) and the gold drip
# down the banner pole while the horn is up (horn frames 8-14). Originals in orig/attack-se, orig/horn-se.
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)) + "/.."
def erase(f, box, test=lambda c: True):
    im = Image.open(f).convert("RGBA"); p = im.load(); n = 0
    x0, y0, x1, y1 = box
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if p[x, y][3] and test(p[x, y]): p[x, y] = (0, 0, 0, 0); n += 1
    im.save(f); return n
print(erase(D + "/attack/south-east/frame_005.png", (90, 64, 94, 75)))
print(erase(D + "/attack/south-east/frame_006.png", (80, 39, 82, 43)))
gold = lambda c: c[0] > 180 and c[1] > 120 and c[2] < 100
for k in range(8, 13):
    f = D + "/horn/south-east/frame_%03d.png" % k
    im = Image.open(f).convert("RGBA"); p = im.load(); n = 0
    for y in range(58, 105):
        for x in range(60, 76):
            if p[x, y][3] and gold(p[x, y]): p[x, y] = (79, 45, 53, 255); n += 1
    im.save(f); print(k, n)
