# islands.py dir : drop opaque pieces (8-connected) smaller than MIN px that are not the main body; in place
import sys, glob
from PIL import Image
MIN = 30
for f in sorted(glob.glob(sys.argv[1] + '/frame_*.png')):
    im = Image.open(f).convert('RGBA'); w, h = im.size; px = im.load(); seen = set(); comps = []
    for x in range(w):
        for y in range(h):
            if px[x, y][3] and (x, y) not in seen:
                st = [(x, y)]; seen.add((x, y)); c = []
                while st:
                    p = st.pop(); c.append(p)
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            q = (p[0] + dx, p[1] + dy)
                            if 0 <= q[0] < w and 0 <= q[1] < h and q not in seen and px[q][3]: seen.add(q); st.append(q)
                comps.append(c)
    comps.sort(key=len, reverse=True); n = 0
    for c in comps[1:]:
        if len(c) < MIN:
            for p in c: px[p] = (0, 0, 0, 0); n += len(c) and 1
    im.save(f); print(f.split('/')[-1], 'pieces dropped', n, 'sizes', [len(c) for c in comps[:4]])
