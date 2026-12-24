# fix-wolf-eyes.py <file_or_dir> ...: the straight-on wolf came out of the reference edit with glowing teal eyes; the
# approved side picture has dark eyes. Each glowing eye pixel (g > 120, g - r > 35) turns to the outline navy, and the
# teal glow spilled under it (teal pixels within 3 px) turns to the fur's shade. Saddle teal sits far from the eyes.
# Runs in place; safe to run twice.
import sys, glob, os
from PIL import Image
NAVY = (20, 23, 39, 255); SHADE = (69, 85, 111, 255)
for arg in sys.argv[1:]:
    files = sorted(glob.glob(arg + "/frame_*.png")) if os.path.isdir(arg) else [arg]
    for f in files:
        im = Image.open(f).convert("RGBA"); p = im.load(); n = 0
        cores = [(x, y) for y in range(im.height) for x in range(im.width)
                 if p[x, y][3] and p[x, y][1] > 120 and p[x, y][1] - p[x, y][0] > 35]
        for x, y in cores:
            p[x, y] = NAVY; n += 1
            for dy in range(-1, 4):
                for dx in range(-2, 3):
                    X, Y = x + dx, y + dy
                    if 0 <= X < im.width and 0 <= Y < im.height:
                        r, g, b, a = p[X, Y]
                        if a and g - r > 30 and b - r > 30 and r < 80:
                            p[X, Y] = SHADE; n += 1
        im.save(f); print(f, "eye pixels changed", n)
