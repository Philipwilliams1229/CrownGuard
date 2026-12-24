# rider_paste.py: build the wolf-rider frames from the riderless wolf's frames, so the pair stays the same wolf.
# usage: rider_paste.py <rider.png> <wolf.png> <ox> <oy> <wolf_frames_dir> <out_wolf_dir> <out_rider_dir> [steady]
#   rider/wolf.png: the approved stills (same canvas); ox,oy: where that still sits on the frames' canvas (frame 0).
#   Each frame: islands (painted dust, speed lines) dropped; the saddle found by matching the still's saddle;
#   with "steady" the frame is shifted sideways so the saddle never drifts (a run in place); the rider (the pixels
#   where rider and wolf stills differ) is laid on at the saddle's offset.
import sys, glob, os
from PIL import Image
rp, wp, ox, oy, src, ow, orr = sys.argv[1:8]; ox, oy = int(ox), int(oy)
steady = len(sys.argv) > 8 and sys.argv[8] == "steady"
R = Image.open(rp).convert("RGBA"); Wst = Image.open(wp).convert("RGBA")
def saddle(c):
    r, g, b, a = c
    if a < 128: return False
    if g - r > 25 and b - r > 25 and r < 70: return True          # teal cloth
    if r > g + 12 and r > b + 20 and r > 70: return True           # leather / gold trim
    return False
rider = [(x, y, R.getpixel((x, y))) for y in range(R.height) for x in range(R.width)
         if R.getpixel((x, y)) != Wst.getpixel((x, y)) and R.getpixel((x, y))[3] > 0]
S0 = {(x + ox, y + oy) for y in range(Wst.height) for x in range(Wst.width) if saddle(Wst.getpixel((x, y)))}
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
    im = islands(Image.open(f).convert("RGBA"))
    S = {(x, y) for y in range(im.height) for x in range(im.width) if saddle(im.getpixel((x, y)))}
    best = None
    for dx in range(-16, 17):
        for dy in range(-8, 9):
            sc = sum(1 for (x, y) in S0 if (x + dx, y + dy) in S)
            if best is None or sc > best[0]: best = (sc, dx, dy)
    sc, dx, dy = best
    if steady:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.alpha_composite(im, (-dx, 0)); im = sh; dx = 0
    im.save(os.path.join(ow, os.path.basename(f)))
    out = im.copy(); px = out.load()
    for x, y, c in rider:
        X, Y = x + ox + dx, y + oy + dy
        if 0 <= X < out.width and 0 <= Y < out.height: px[X, Y] = c
    out.save(os.path.join(orr, os.path.basename(f)))
    print(os.path.basename(f), "saddle match", sc, "/", len(S0), "dx", best[1], "dy", dy)
