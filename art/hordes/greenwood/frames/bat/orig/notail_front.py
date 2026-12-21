# Front view: erase the purple tail between the bat's feet (owner: reads badly). Reads orig/fly-south-tail/.
# The tail = purple pixels in a narrow centre band just below the body's lowest grey (low-saturation) pixel.
import colorsys, glob, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
def hsv(p): return colorsys.rgb_to_hsv(*(c / 255 for c in p[:3]))
def purple(p): h, s, v = hsv(p); return p[3] and 0.68 < h < 0.9 and s > 0.22 and v > 0.28
def body(p): h, s, v = hsv(p); return p[3] and s < 0.22 and 0.3 < v < 0.75
for f in sorted(glob.glob(os.path.join(HERE, "fly-south-tail", "*.png"))):
    im = Image.open(f).convert("RGBA"); px = im.load(); w, h = im.size
    cx = w // 2
    band = range(cx - 2, cx + 2)
    yb = max(y for y in range(h) for x in band if body(px[x, y]))   # bottom of the belly in the centre
    cut = []
    for y in range(yb + 1, min(h, yb + 9)):
        for x in band:
            if purple(px[x, y]): cut.append((x, y))
    for x, y in cut: px[x, y] = (0, 0, 0, 0)
    # outline pixels now hanging under the cut, with nothing below or beside but air: drop
    for y in range(min(h - 1, yb + 9), yb, -1):
        for x in band:
            p = px[x, y]
            if p[3] and sum(p[:3]) < 160 and not px[x, y + 1][3] and not px[x - 1, y][3] and not px[x + 1, y][3]:
                px[x, y] = (0, 0, 0, 0)
    # the tail's own outline left hanging in the middle three columns: clear it, then close the belly's line
    for y in range(yb + 2, h):
        for x in range(cx - 1, cx + 2):
            if px[x, y][3] and sum(px[x, y][:3]) < 160: px[x, y] = (0, 0, 0, 0)
    for x in range(cx - 1, cx + 2):
        for y in range(yb + 1, yb + 4):
            if not px[x, y][3]:
                l, r = px[x - 1, y], px[x + 1, y]
                if l[3] and r[3] and sum(l[:3]) < 160 and sum(r[:3]) < 160: px[x, y] = l
                break
    print(os.path.basename(f), "belly", yb, "cut", len(cut))
    im.save(os.path.join(HERE, "..", "fly", "south", os.path.basename(f)))
