# fix-levy-thrust.py [frames_root] [out_dir]
# The levy's spear thrust (south-east) jumped from standing straight to full reach: PixelLab's
# in-betweens (frames 4-7) crouch with his back to us and were cut. This builds the missing beat
# from the full-reach frame itself (frame 8): the same lunge, the spear drawn BACK by PULL px
# (head and pennant slid back over the shield, the butt run out behind him) and his weight
# 2 px back. Written as frame_010.png beside the ten; the manifest plays 0,2,3,10,8,9.
import sys, os
from PIL import Image
root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "frames")
RAW = os.path.join(root, "levy/orig_attack/south-east")   # the played frames as they were, copied there first
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, "levy/attack/south-east")
assert os.path.isdir(RAW), "first: cp -r levy/attack/south-east into levy/orig_attack/south-east"
os.makedirs(OUT, exist_ok=True)
PULL, BACK = 13, 2
src = Image.open(f"{RAW}/frame_008.png").convert("RGBA")
im = src.copy(); px = im.load(); sp = src.load(); C = (0, 0, 0, 0)
# 1. the spear in front of the shield (x >= 64, rows 46..57): lift it off
head = {(x, y): sp[x, y] for x in range(64, 96) for y in range(46, 58) if sp[x, y][3]}
for x, y in head: px[x, y] = C
# the shield's own right edge had the shaft over it: close the outline again
for y in range(50, 54):
    if not px[63, y][3]: px[63, y] = sp[63, 49]
# 2. the head and pennant (x >= 70) slid back, over the shield
for (x, y), c in head.items():
    if x >= 70: px[x - PULL, y] = c
# 3. the butt: the free tail (x < 29) slides back, the gap is more shaft
tail = {(x, y): sp[x, y] for x in range(0, 29) for y in range(50, 58) if sp[x, y][3]}
for x, y in tail: px[x, y] = C
for (x, y), c in tail.items():
    if x - PULL >= 0: px[x - PULL, y] = c
for x in range(29 - PULL, 29):
    for y in range(50, 58):
        if sp[30, y][3]: px[x, y] = sp[30, y]
# 4. his weight a little back
out = Image.new("RGBA", im.size, C); out.alpha_composite(im.crop((BACK, 0, im.width, im.height)), (0, 0))
for i in range(10):
    Image.open(f"{RAW}/frame_{i:03d}.png").save(f"{OUT}/frame_{i:03d}.png")
out.save(f"{OUT}/frame_010.png")
print("levy: drawn-back beat written as frame_010 ->", OUT)
