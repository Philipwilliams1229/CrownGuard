# fwdsword.py in.png out.png [ang L box]: on a round-2 Warchief frame (south-east), erase the hanging sword and draw
# it held low and forward from the same fist (blade ahead and down, like Sir Aldric's).
# box = x0,y0,x1,y1 where the old blade hangs (default 28,66,50,100 for the 112 walk canvas).
import sys, math
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
ang = float(sys.argv[3]) if len(sys.argv) > 3 else -50
L = float(sys.argv[4]) if len(sys.argv) > 4 else 22
bx = [int(v) for v in sys.argv[5].split(",")] if len(sys.argv) > 5 else [28, 66, 50, 100]
im = Image.open(src).convert("RGBA"); p = im.load(); W, H = im.size
def kind(px):
    r, g, b, a = px
    if not a: return "."
    if b > r + 12 and b > g and max(r, g, b) < 110 and max(r, g, b) >= 45: return "g"
    if max(r, g, b) < 45: return "n"
    if max(r, g, b) - min(r, g, b) < 28 and r > 50: return "g"
    if g > 110 and r > 100 and b < 70 and abs(r - g) < 40: return "s"
    return "#"
x0, y0, x1, y1 = bx
# fist: the skin cluster at the top of the box
sk = [(x, y) for y in range(y0, y0 + 14) for x in range(x0, x1) if kind(p[x, y]) == "s"]
if not sk: print("no fist", src); sys.exit(1)
fy = max(y for x, y in sk); fist = [(x, y) for x, y in sk if y >= fy - 3]
cx = sum(x for x, y in fist) / len(fist) + 0.5; cy = sum(y for x, y in fist) / len(fist) + 0.5
# 1) erase the old blade: grey pixels below the fist, and the navy lining them, left of the body
greys = set((x, y) for y in range(int(cy) - 2, y1) for x in range(x0, x1) if kind(p[x, y]) == "g")
seeds = [(x, y) for (x, y) in greys if y <= cy + 5 and abs(x - cx) <= 7]
gone = set(seeds); st = list(seeds)
while st:
    c = st.pop()
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1, 2):
            q = (c[0] + dx, c[1] + dy)
            if q in greys and q not in gone: gone.add(q); st.append(q)
# keep only grey pieces near the old blade line (connected to each other, starting under the fist)
# the old blade's dark outline: navy pixels touching the blade that also touch open air
ring = set()
for (x, y) in gone:
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            q = (x + dx, y + dy)
            if q in gone or kind(p[q]) != "n": continue
            if any(kind(p[q[0] + ex, q[1] + ey]) == "." for ex, ey in ((1, 0), (-1, 0), (0, 1), (0, -1))): ring.add(q)
gone |= ring
for (x, y) in gone:
    p[x, y] = (0, 0, 0, 0)
# fill the holes the blade left over the leg: a transparent pixel where the blade was, with 5+ solid neighbours,
# takes the commonest neighbour colour (repeated so the hole closes from its edges)
from collections import Counter
def solid(x, y): return p[x, y][3] and (x, y) not in gone
for (x, y) in sorted(gone, key=lambda q: q[1]):
    if p[x, y][3]: continue
    lft = next((x - k for k in range(1, 7) if solid(x - k, y)), None)
    rgt = next((x + k for k in range(1, 7) if solid(x + k, y)), None)
    up = next((y - k for k in range(1, 7) if solid(x, y - k)), None)
    dn = next((y + k for k in range(1, 7) if solid(x, y + k)), None)
    if lft is not None and rgt is not None: p[x, y] = p[rgt, y]
    elif up is not None and dn is not None: p[x, y] = p[x, dn]
for it in range(8):
    adds = []
    for (x, y) in gone:
        if p[x, y][3]: continue
        nb = [p[x + dx, y + dy] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and p[x + dx, y + dy][3]]
        if len(nb) >= 5: adds.append(((x, y), Counter(nb).most_common(1)[0][0]))
    for q, c in adds: p[q] = c
# re-outline body pixels left bare
NAV = (8, 3, 38, 255)
for y in range(int(cy) + 1, y1):
    for x in range(x0, x1):
        if kind(p[x, y]) in "#s" and kind(p[x - 1, y]) == "." and ((x - 1, y) in gone or (x - 2, y) in gone):
            p[x - 1, y] = NAV
# 2) the forward blade
d = (-math.sin(math.radians(ang)), math.cos(math.radians(ang))); n = (d[1], -d[0])
lit = -1 if (n[0] * -1 + n[1] * -1) < 0 else 1
g = (cx + 3.2 * d[0], cy + 3.2 * d[1])
DK = (52, 54, 66, 255); MID = (98, 102, 116, 255); LT = (150, 156, 170, 255); HI = (188, 192, 200, 255)
GU = (110, 90, 60, 255); GUL = (170, 140, 80, 255)
blade = set(); fistset = set((x, y) for x, y in sk)
for y in range(H):
    for x in range(W):
        px, py = x + 0.5 - g[0], y + 0.5 - g[1]
        u = px * d[0] + py * d[1]; v = px * n[0] + py * n[1]
        if 0.6 <= u <= L:
            w = 1.6 if u < L - 4 else 1.6 * (L - u) / 4 + 0.2
            notch = (8.5 < u < 9.6 or 14.5 < u < 15.6) and v * lit > 0.6
            if abs(v) <= w and not notch:
                s = v * lit
                p[x, y] = HI if s > 0.9 else LT if s > 0.1 else MID if s > -0.8 else DK; blade.add((x, y))
        elif -0.8 <= u < 0.6 and abs(v) <= 3.0 and (x, y) not in fistset:
            p[x, y] = GUL if v * lit > 0 else GU; blade.add((x, y))
for (x, y) in list(blade):
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        q = (x + dx, y + dy)
        if 0 <= q[0] < W and 0 <= q[1] < H and q not in blade and q not in fistset:
            p[q] = NAV
# 3) drop loose specks left from the old blade's outline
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
                        if 0 <= q[0] < W and 0 <= q[1] < H and q not in seen and p[q][3]: seen.add(q); st.append(q)
            if len(comp) < 12:
                for c in comp: p[c] = (0, 0, 0, 0)
im.save(out); print(out, "fist", round(cx, 1), round(cy, 1), "erased", len(gone))
