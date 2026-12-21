# despeck.py dir...: drop loose pieces under 8 px (painted sparks / blast flecks) from every frame, in place.
import sys, glob, os
from PIL import Image
for d in sys.argv[1:]:
  for f in sorted(glob.glob(os.path.join(d, "frame_*.png"))):
    im = Image.open(f).convert("RGBA"); p = im.load(); W, H = im.size; seen = set(); n = 0
    for y in range(H):
      for x in range(W):
        if p[x, y][3] and (x, y) not in seen:
          comp = []; st = [(x, y)]; seen.add((x, y))
          while st:
            c = st.pop(); comp.append(c)
            for dx in (-1, 0, 1):
              for dy in (-1, 0, 1):
                q = (c[0]+dx, c[1]+dy)
                if 0 <= q[0] < W and 0 <= q[1] < H and q not in seen and p[q][3]: seen.add(q); st.append(q)
          if len(comp) < 8:
            for c in comp: p[c] = (0, 0, 0, 0); n += 1
    im.save(f)
    if n: print(os.path.basename(f), n)
