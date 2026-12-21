# fix-rider-attack.py <in_dir> <out_dir>: the wolf-rider's attack (take 2, job 7bbe472b, 12 frames): erase the painted
# slash arcs on frames 3 and 4 and the sand-coloured dust the generator threw at the wolf's feet (frames 3-7), then drop
# loose islands. Boxes are this take's own coordinates (112x96 canvas).
import sys, glob, os
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
def islands(im, keep=60):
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
        if len(comp) < keep:
            for p in comp: px[p] = (0, 0, 0, 0)
for f in sorted(glob.glob(src + "/frame_*.png")):
    n = int(f[-7:-4]); im = Image.open(f).convert("RGBA"); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a == 0: continue
            if n == 3 and ((x < 36 and y < 30) or (x < 24 and y < 34)):
                px[x, y] = (0, 0, 0, 0)
            elif n == 4 and ((x >= 66 and y < 44) or (x >= 90 and y < 74) or (x >= 89 and 60 <= y < 78 and r > 120)
                             or (x >= 85 and 62 <= y < 78 and r > 150) or (x >= 89 and y < 62) or (x >= 86 and y >= 78 and r > 150 and r >= b) or (y >= 82 and r > 150 and r >= b)):
                px[x, y] = (0, 0, 0, 0)
            elif y >= 74 and r > 150 and r > g + 10 and g > b + 15:          # sand-coloured dust on the ground
                px[x, y] = (0, 0, 0, 0)
    islands(im)
    im.save(os.path.join(dst, os.path.basename(f)))
