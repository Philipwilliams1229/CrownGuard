# north-kilt-red.py src_dir out_dir: the Warchief's back view kilt drawn as one plain red cloth skirt (the side view's
# own reds, sampled from attack/south-east), gentle folds, a curved hem lower in the middle that tilts a pixel with the
# step, edged in dark brown. Only the kilt box (x 54..78, y 73..94) is touched; the sash rows above stay.
import sys, glob, os, math
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
LIGHT, MID, FOLD, SHADE, DEEP = (222, 30, 39), (198, 20, 39), (171, 4, 34), (145, 10, 35), (109, 5, 30)
BROWN = (54, 31, 48)                                # the kilt's outline (dark brown of his palette)
OFF = [(0, 0), (0, 0), (0, -1), (0, -1), (-1, 0), (-1, 0), (-1, -1), (-1, -1)]   # body offset per frame
L0, R0, TOP0, SIDE0, MIDDLE0 = 55, 76, 73, 90, 93
for k, f in enumerate(sorted(glob.glob(os.path.join(src, "frame_*.png")))):
    im = Image.open(f).convert("RGBA"); p = im.load()
    dx, dy = OFF[k]
    L, R, top = L0, R0, TOP0 + dy                    # the kilt hangs straight: only the bob moves it
    cx = (L + R) / 2; hw = (R - L) / 2
    tilt = 1 if (k // 2) % 2 == 0 else -1           # the hem swings a pixel with each step
    for x in range(L - 1, R + 2):
        u = max(-1.0, min(1.0, (x - cx) / hw))
        hem = SIDE0 + dy + round((MIDDLE0 - SIDE0) * (1 - u * u)) + round(0.6 * tilt * u)
        for y in range(top, hem + 2):
            if x == L - 1 or x == R + 1:            # the side edges: keep the figure's own outline
                p[x, y] = BROWN + (255,)
                continue
            if y == hem + 1: p[x, y] = BROWN + (255,); continue
            if y == top: c = DEEP                    # shadow under the sash
            elif y >= hem - 1: c = SHADE if y == hem else FOLD
            elif x >= R - 1: c = SHADE              # far (right) side in shadow
            elif x <= L + 1: c = MID
            elif (x - L) % 6 == 4: c = FOLD         # a soft fold every few pixels
            elif (x - L) % 6 in (1, 2) and y < hem - 4: c = LIGHT
            else: c = MID
            p[x, y] = c + (255,)
    im.save(os.path.join(dst, os.path.basename(f)))
print("ok")
