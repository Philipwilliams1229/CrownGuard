# carry.py: put the inpainted back-kilt of north frame 0 on all 8 north frames.
# For frame k (the round-2 original with the skull): mask_k = interior opaque pixels in the kilt box (the outline
# stays the frame's own); the frame's offset to frame 0 is found from the body above the kilt; each mask pixel takes
# the inpainted frame 0's colour at the offset position. Writes out/frame_00k.png (112 canvas).
import sys
from PIL import Image
F = "/home/user/CrownGuard/art/hordes/greenwood/frames/hobgoblin/orig/walk-north"
inp = Image.open("in0.png").convert("RGBA").load()       # 96x96 crop of frame 0 at (16,12)
msk = Image.open("mask0.png").convert("RGB").load()      # where frame 0 was inpainted
X0, Y0, X1, Y1 = 51, 71, 78, 92
def get(path): im = Image.open(path).convert("RGBA"); return im, im.load()
f0, p0 = get(F + "/frame_000.png")
def score(pk, dx, dy):
    s = 0
    for y in range(56, 71):
        for x in range(46, 82):
            a = pk[x, y]; b = p0[x - dx, y - dy]
            s += sum(abs(a[i] - b[i]) for i in range(4))
    return s
for k in range(8):
    im, pk = get(F + "/frame_%03d.png" % k)
    dx, dy = min(((dx, dy) for dx in (-1, 0, 1) for dy in (-2, -1, 0, 1, 2)), key=lambda d: score(pk, *d))
    out = im.copy(); po = out.load(); n = 0
    for y in range(Y0, Y1):
        for x in range(X0, X1):
            if pk[x, y][3] and all(pk[x + ex, y + ey][3] for ex, ey in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                sx, sy = x - dx - 16, y - dy - 12
                # take only inpainted pixels: step inward to the nearest one
                for step in range(0, 6):
                    tx = sx - step if sx > 47 else sx + step
                    if msk[tx, sy][0]: sx = tx; break
                c = inp[sx, sy]
                if c[3]: po[x, y] = c; n += 1
    # the kilt's old red side pieces left on the outline: make them outline
    for y in range(Y0, Y1 + 2):
        for x in range(X0 - 2, X1 + 2):
            c = po[x, y]
            if c[3] and c[0] > 110 and c[1] < 80 and c[2] < 90 and any(not po[x + ex, y + ey][3] for ex, ey in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                po[x, y] = (5, 7, 27, 255); n += 1
    out.save("out/frame_%03d.png" % k); print(k, (dx, dy), n)
