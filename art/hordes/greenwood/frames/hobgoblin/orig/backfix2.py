# backfix2.py src_dir out_dir: the Warchief's back view (north walk) paints over PixelLab's skull-face on his kilt
# with shaded cloth strips: red strips lit on the left and folded dark on the right, two hide-brown strips, a shadow
# under the sash, and a ragged hem that swings with the step (each strip's end rises and falls through the cycle).
import sys, glob, os, math
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
RED = [(214, 40, 52), (198, 20, 39), (170, 22, 40), (122, 16, 44)]       # light, mid, shade, fold
HIDE = [(166, 114, 75), (138, 88, 56), (117, 70, 54), (84, 50, 44)]
SASH = (84, 16, 40); NAV = (8, 3, 38)
def bone(r, g, b): return (r > 170 and g > 150 and b > 120) or (r > 150 and r - g > 35 and g > 90 and b < 90)
WID = [4, 3, 5, 3, 4, 5, 3]
SLOT = [(j, c if c < w - 1 else 3) for j, w in enumerate(WID) for c in range(w)]
files = sorted(glob.glob(os.path.join(src, "frame_*.png")))
for i, f in enumerate(files):
    im = Image.open(f).convert("RGBA"); p = im.load(); W, H = im.size
    pts = [(x, y) for y in range(70, 91) for x in range(54, 75) if p[x, y][3] and bone(*p[x, y][:3])]
    if pts:
        x0 = min(x for x, y in pts) - 1; x1 = max(x for x, y in pts) + 1
        y0 = min(y for x, y in pts) - 1; y1 = max(y for x, y in pts) + 1
        ph = 2 * math.pi * i / len(files)
        for x in range(x0, x1 + 1):
            k = x - x0; strip, col = SLOT[k] if k < len(SLOT) else (k // 4, k % 4)
            hide = strip in (1, 4)
            ramp = HIDE if hide else RED
            hem = y1 + round(1.2 * math.sin(ph + strip * 1.3))          # the strip's end, swinging
            for y in range(y0, max(y1, hem) + 1):
                if not p[x, y][3] and y <= y1: continue
                edge = any(not p[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0))) and y <= y1
                if edge: continue
                if y > hem:                                            # above the old hem but this strip is shorter
                    if y <= y1: p[x, y] = p[x, y] if False else (0, 0, 0, 0) if not any(p[x, y + d][3] for d in (1, 2)) else ramp[3] + (255,)
                    continue
                if y > y1 and not p[x, y][3]:
                    if y == hem: p[x, y] = NAV + (255,)
                    continue
                t = y - y0
                if t == 0: c = SASH
                elif t == 1: c = ramp[3]                                # shadow under the sash
                elif y == hem: c = NAV
                elif y == hem - 1: c = ramp[2]
                else: c = ramp[0] if col == 0 else ramp[1] if col == 1 else ramp[2] if col == 2 else ramp[3]
                p[x, y] = c + (255,)
    im.save(os.path.join(dst, os.path.basename(f)))
    print(os.path.basename(f), (x0, y0, x1, y1) if pts else "none")
