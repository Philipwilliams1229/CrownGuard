# One clean horn: erase the thin far (blue) horn that sticks up behind the near white horn,
# then close the near horn's top edge with the sprite's own navy line (grown outward, 1 px).
import sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGBA"); p = im.load()
lum = lambda c: (c[0]*3+c[1]*6+c[2])/10
NAVY = (26, 30, 62, 255)
# navy = most common dark opaque colour in the sprite
from collections import Counter
cnt = Counter(p[x,y] for x in range(im.width) for y in range(im.height) if p[x,y][3] > 200 and lum(p[x,y]) < 70)
if cnt: NAVY = cnt.most_common(1)[0][0]
# far horn: a diagonal band, tip (66,17) to root (73,22): for row y, columns from 66+(y-17) - 1 rightwards
erased = []
for y in range(16, 23):
    x0 = 65 + (y - 17) + (1 if y >= 20 else 0)
    for x in range(x0, 76):
        if p[x,y][3] > 0:
            p[x,y] = (0,0,0,0); erased.append((x,y))
# outline: transparent pixels in the horn area that touch a light opaque pixel get the navy line
add = []
for y in range(17, 24):
    for x in range(56, 78):
        if p[x,y][3] == 0:
            for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                q = p[x+dx,y+dy]
                if q[3] > 200 and lum(q) > 110: add.append((x,y)); break
for x,y in add: p[x,y] = NAVY
im.save(dst); print("erased", len(erased), "outlined", len(add), "navy", NAVY)
