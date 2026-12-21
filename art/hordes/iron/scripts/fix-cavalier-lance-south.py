# fix-cavalier-lance-south.py [frames_root] [out_dir]
# The cavalier galloping toward us: the lance was a one-pixel banded stick (drawn on the still by
# fix-cavalier-front-lance.py, then animated), reading like a second rein. This takes the stick off
# each frame and draws a real couched lance in its place, riding the rider's own bob: a shaft that
# THICKENS toward us (2 px at the fist, 3 px at the head), banded red and steel like the side view's,
# a steel vamplate at the fist, a pale leaf point with a dark line, and the red pennant behind the head.
import sys, os
from PIL import Image
root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "frames")
RAW = os.path.join(root, "cavalier/orig_gallop/south")   # the played frames as they were, copied there first
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, "cavalier/gallop/south")
assert os.path.isdir(RAW), "first: cp -r cavalier/gallop/south into cavalier/orig_gallop/south"
os.makedirs(OUT, exist_ok=True)
LINE = (11, 5, 4, 255); RED = (157, 26, 26, 255); RDK = (104, 16, 18, 255); RLT = (196, 44, 36, 255)
ST = (182, 186, 189, 255); STL = (238, 240, 240, 255); STD = (115, 125, 134, 255); C = (0, 0, 0, 0)
G0, T0 = (58.0, 28.0), (48.0, 44.0)       # the old stick in frame 0: fist end, far end
GRIP, TIP = (57.0, 28.0), (44.5, 50.0)    # the new lance in frame 0
tops = []
ims = [Image.open(f"{RAW}/frame_{i:03d}.png").convert("RGBA") for i in range(8)]
for im in ims: tops.append(im.getbbox()[1])
for i, im in enumerate(ims):
    px = im.load(); dy = tops[i] - tops[0]; W, H = im.size
    # 1. the old stick off: pixels within 1.7 px of its line, left of the rider, and its end at x 48
    ax, ay, bx, by = G0[0], G0[1] + dy, T0[0] - 1.5, T0[1] + dy + 2.5
    L = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
    for x in range(44, 57):
        for y in range(int(ay) - 2, int(by) + 3):
            t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L / L
            d = abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L
            if -0.05 <= t <= 1.08 and d <= 1.7 and px[x, y][3]: px[x, y] = C
    # 2. the new lance
    gx, gy, tx, ty = GRIP[0], GRIP[1] + dy, TIP[0], TIP[1] + dy
    n = 60; core = {}
    for k in range(n + 1):
        t = k / n; x = gx + (tx - gx) * t; y = gy + (ty - gy) * t
        w = 2 if t < 0.45 else 3
        band = int(t * 7)                       # seven bands down the shaft
        for a in range(w):
            col = (ST if a == 0 else STD) if band % 2 else (RLT if a == 0 else (RED if a == 1 else RDK))
            if t > 0.86: col = STL if a == 0 else ST          # the steel socket and point
            core[(round(x) + a, round(y))] = col
    # the leaf point: three rows narrowing past the shaft's end
    ex, ey = round(tx), round(ty)
    for (a, b, col) in ((0, 1, STL), (1, 1, ST), (2, 1, STD), (0, 2, STL), (1, 2, ST), (0, 3, ST)):
        core[(ex + a, ey + b)] = col
    # the pennant: a short red swallowtail streaming back up the outside of the shaft
    fx, fy = round(gx + (tx - gx) * 0.80), round(gy + (ty - gy) * 0.80)
    flap = (i % 4) in (1, 2)
    for (a, b, col) in ((-1, 0, RED), (-2, 0, RED), (-3, 0, RDK), (-1, -1, RLT), (-2, -1, RED), (-3, -1, RED), (-4, -1, RDK),
                        (-2, -2, RED), (-3, -2, RED), (-4, -2 if flap else -1, RDK), (-3, -3, RDK)):
        core[(fx + a, fy + b)] = col
    # the vamplate: a steel guard round the fist
    vx, vy = round(gx), round(gy)
    for (a, b, col) in ((-1, 0, STD), (0, 0, ST), (1, 0, STL), (2, 0, ST), (0, 1, STD), (1, 1, ST), (2, 1, STD), (0, -1, ST), (1, -1, ST)):
        core[(vx + a, vy + b)] = col
    for (x, y) in list(core):                    # the dark line round it, never over the lance itself
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + a, y + b)
            if q not in core and 0 <= q[0] < W and 0 <= q[1] < H: px[q] = LINE
    for (x, y), col in core.items():
        if 0 <= x < W and 0 <= y < H: px[x, y] = col
    im.save(f"{OUT}/frame_{i:03d}.png")
print("cavalier south: lance redrawn on 8 frames ->", OUT)
