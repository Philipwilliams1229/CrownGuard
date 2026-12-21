# Erase the bat's tail membrane hanging between its legs in the back view (owner: reads badly).
# Reads orig/fly-north-tail/, writes fly/north/. A pixel is cut if it lies in the narrow centre band below the body's grey belly.
import colorsys, glob, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
import sys
DIR = sys.argv[1] if len(sys.argv) > 1 else 'north'
DIRSRC = 'fly-' + DIR + '-tail'
def grey(p): r,g,b,a=p; return a and abs(r-g)<14 and abs(g-b)<20 and 90<r<200
for f in sorted(glob.glob(os.path.join(HERE, DIRSRC, "*.png"))):
    im = Image.open(f).convert("RGBA"); px = im.load(); w, h = im.size
    xs = [x for y in range(h) for x in range(w) if grey(px[x, y])]
    cx = round(sum(xs) / len(xs))
    yb = max(y for y in range(h) for x in range(cx - 1, cx + 2) if grey(px[x, y]))
    for y in range(yb + 2, h):
        for x in range(cx - 3, cx + 4):
            if px[x, y][3]: px[x, y] = (0, 0, 0, 0)
    # close the belly with the figure's own dark outline under each cut column
    ink = min((px[x, y] for y in range(h) for x in range(w) if px[x, y][3]), key=lambda p: sum(p[:3]))
    for x in range(cx - 3, cx + 4):
        if px[x, yb + 1][3] and not px[x, yb + 2][3]: px[x, yb + 2] = ink
    im.save(os.path.join(HERE, "..", "fly", DIR, os.path.basename(f)))
