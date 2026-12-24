# rider_paste_box.py: like rider_paste.py, for the straight-on views: the frame's offset is found by matching a box
# of the riderless still (the wolf's head / shoulders), then the rider layer (pixels where the rider still and the
# riderless still differ) is laid on at that offset. Islands under 60 px (painted dust) are dropped.
# usage: rider_paste_box.py <rider.png> <wolf.png> <x0,y0,x1,y1> <wolf_frames_dir> <out_wolf_dir> <out_rider_dir> [steadyx] [mask=<inpaint mask.png>]
import sys, glob, os
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
rp, wp, box, src, ow, orr = sys.argv[1:7]; extra = sys.argv[7:]
steady = "steadyx" in extra
maskp = next((a[5:] for a in extra if a.startswith("mask=")), None)   # the inpaint mask: every rider pixel inside it is kept
x0, y0, x1, y1 = map(int, box.split(","))
R = Image.open(rp).convert("RGBA"); Wst = Image.open(wp).convert("RGBA")
M = Image.open(maskp).convert("RGB") if maskp else None
rider = [(x, y, R.getpixel((x, y))) for y in range(R.height) for x in range(R.width)
         if R.getpixel((x, y))[3] > 0 and (R.getpixel((x, y)) != Wst.getpixel((x, y)) or (M and M.getpixel((x, y))[0] > 128))]
ref = Wst.load()
def islands(im):
    W, H = im.size; px = im.load(); seen = set(); comps = []
    for y in range(H):
        for x in range(W):
            if px[x, y][3] > 0 and (x, y) not in seen:
                st = [(x, y)]; seen.add((x, y)); comp = []
                while st:
                    p = st.pop(); comp.append(p)
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            q = (p[0] + dx, p[1] + dy)
                            if 0 <= q[0] < W and 0 <= q[1] < H and q not in seen and px[q][3] > 0:
                                seen.add(q); st.append(q)
                comps.append(comp)
    comps.sort(key=len, reverse=True)
    for comp in comps[1:]:
        if len(comp) < 60:
            for p in comp: px[p] = (0, 0, 0, 0)
    return im
os.makedirs(ow, exist_ok=True); os.makedirs(orr, exist_ok=True)
for f in sorted(glob.glob(src + "/frame_*.png")):
    im = islands(Image.open(f).convert("RGBA")); px = im.load()
    best = None
    for dx in range(-6, 7):
        for dy in range(-10, 7):
            s = 0
            for y in range(y0, y1):
                for x in range(x0, x1):
                    X, Y = x + dx, y + dy
                    c = px[X, Y] if 0 <= X < im.width and 0 <= Y < im.height else (0, 0, 0, 0)
                    r = ref[x, y]
                    s += abs(c[0] - r[0]) + abs(c[1] - r[1]) + abs(c[2] - r[2]) + abs(c[3] - r[3])
            if best is None or s < best[0]: best = (s, dx, dy)
    s, dx, dy = best
    if steady:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.alpha_composite(im, (-dx, 0)); im = sh; dx = 0
    im.save(os.path.join(ow, os.path.basename(f)))
    out = im.copy(); op = out.load()
    for x, y, c in rider:
        X, Y = x + dx, y + dy
        if 0 <= X < out.width and 0 <= Y < out.height: op[X, Y] = c
    out.save(os.path.join(orr, os.path.basename(f)))
    print(os.path.basename(f), "box sad", s, "dx", best[1], "dy", dy)
