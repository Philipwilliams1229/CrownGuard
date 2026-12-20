# hob-helm.py <dir> ...: recolour the Warchief's blue helm lining to the greys of pass1/hobgoblin-A-fix.png,
# in place, every frame_*.png under each dir. The mapping is read off the diff of hobgoblin-A.png / -fix.png.
import sys, glob, os
from PIL import Image
MAP = {(88,162,228):(128,130,142), (106,132,168):(128,130,142), (70,110,177):(92,94,106), (47,67,120):(58,58,66)}
def blueish(r, g, b): return b > r + 35 and b > g + 12
n = 0
for d in sys.argv[1:]:
    for f in sorted(glob.glob(os.path.join(d, "**", "frame_*.png"), recursive=True)):
        im = Image.open(f).convert("RGBA"); px = im.load(); ch = 0
        for y in range(im.height):
            for x in range(im.width):
                r, g, b, a = px[x, y]
                if a and blueish(r, g, b):
                    k = min(MAP, key=lambda c: (c[0]-r)**2 + (c[1]-g)**2 + (c[2]-b)**2)
                    px[x, y] = MAP[k] + (a,); ch += 1
        im.save(f); n += ch
print("recoloured", n, "pixels")
