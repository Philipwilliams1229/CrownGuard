# hornfix.py dir: erase PixelLab's painted horn blast / sparkles (frames 4, 5) by comparing with frame 3,
# then drop any loose specks (pieces under 8 px not joined to the figure). Originals in orig/horn-se/.
import sys, os
from PIL import Image
d = sys.argv[1]
ref = Image.open(os.path.join(d, "frame_003.png")).convert("RGBA"); rp = ref.load()
for k in (4, 5):
    f = os.path.join(d, "frame_%03d.png" % k)
    im = Image.open(f).convert("RGBA"); p = im.load(); W, H = im.size; n = 0
    for y in range(H):
        for x in range(W):
            r, g, b, a = p[x, y]
            if a and not rp[x, y][3] and (r + g + b) / 3 > 140 and x > 60:
                p[x, y] = (0, 0, 0, 0); n += 1
    seen = set()
    for y in range(H):
        for x in range(W):
            if p[x, y][3] and (x, y) not in seen:
                comp = []; st = [(x, y)]; seen.add((x, y))
                while st:
                    c = st.pop(); comp.append(c)
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            q = (c[0] + dx, c[1] + dy)
                            if 0 <= q[0] < W and 0 <= q[1] < H and q not in seen and p[q][3]:
                                seen.add(q); st.append(q)
                if len(comp) < 8:
                    for c in comp: p[c] = (0, 0, 0, 0); n += 1
    im.save(f); print(f, n)
