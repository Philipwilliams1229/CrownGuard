# fix-sergeant-shield.py [frames_root] [out_dir]
# The sergeant's chop (south-east): from the blow on (frames 4-10) PixelLab swung his shield
# edge-on behind him, so it reads as a dark hoop on his back. This puts the wind-up's own shield
# (frame 3, face on, the tower showing) back on his left arm in those frames, lowered a
# little with the lean of the blow. Reads orig_attack/ (the played frames as they were), writes the played clip folder. No redraw.
import sys, os
from PIL import Image
root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "frames")
RAW = os.path.join(root, "sergeant/orig_attack/south-east")   # the played frames as they were, copied there first
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, "sergeant/attack/south-east")
assert os.path.isdir(RAW), "first: cp -r sergeant/attack/south-east into sergeant/orig_attack/south-east"
os.makedirs(OUT, exist_ok=True)
def load(i): return Image.open(f"{RAW}/frame_{i:03d}.png").convert("RGBA")
def dark(p): return p[3] > 0 and max(p[:3]) < 48

# the shield out of frame 3: x 51..62, y 26..53, left edge found row by row
src = load(3); sp = src.load()
shield = {}
for y in range(26, 54):
    x0 = 55 if y < 30 else (51 if y < 45 else 53)
    while x0 < 62 and not dark(sp[x0, y]): x0 += 1
    for x in range(x0, 63):
        if sp[x, y][3] > 0: shield[(x, y)] = sp[x, y]
sx1 = max(x for x, y in shield); sy0 = min(y for x, y in shield)

# frame: (dx, dy) of the shield against frame 3. Tuned by eye on the 3x strip.
PLACE = {4: (4, 4), 5: (3, 3), 6: (3, 2), 7: (3, 2), 8: (3, 2), 9: (3, 2), 10: (2, 1)}
for i in range(12):
    im = load(i)
    if i in PLACE:
        px = im.load(); dx, dy = PLACE[i]
        # take the edge-on hoop off: everything right of the body between shoulder and hip
        # (the sword is lower, the helm further left)
        for y in range(24, 50):
            # the body's right edge on this row = last red / steel pixel before the hoop
            for x in range(56, 88):
                if px[x, y][3] and y < 48: px[x, y] = (0, 0, 0, 0)
        for (x, y), c in shield.items():
            X, Y = x + dx, y + dy
            if 0 <= X < im.width and 0 <= Y < im.height: px[X, Y] = c
    if i == 4:
        # the painted slash arc: the big flat pale-grey patch right of the blade (the game draws its own effects)
        px = im.load(); ARC = (196, 200, 205, 255); seen = set()
        for x0 in range(60, im.width):
            for y0 in range(30, im.height):
                if px[x0, y0] != ARC or (x0, y0) in seen: continue
                comp = []; todo = [(x0, y0)]; seen.add((x0, y0))
                while todo:
                    x, y = todo.pop(); comp.append((x, y))
                    for a, b in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
                        if 0 <= a < im.width and 0 <= b < im.height and (a, b) not in seen and px[a, b] == ARC:
                            seen.add((a, b)); todo.append((a, b))
                if len(comp) > 8:
                    for x, y in comp: px[x, y] = (0, 0, 0, 0)
        # what is left of it: any loose speck (a piece under 8 px touching nothing else)
        seen = set()
        for x0 in range(im.width):
            for y0 in range(im.height):
                if not px[x0, y0][3] or (x0, y0) in seen: continue
                comp = []; todo = [(x0, y0)]; seen.add((x0, y0))
                while todo:
                    x, y = todo.pop(); comp.append((x, y))
                    for a in (-1, 0, 1):
                        for b in (-1, 0, 1):
                            q = (x + a, y + b)
                            if 0 <= q[0] < im.width and 0 <= q[1] < im.height and q not in seen and px[q][3]:
                                seen.add(q); todo.append(q)
                if len(comp) < 8:
                    for q in comp: px[q] = (0, 0, 0, 0)
    im.save(f"{OUT}/frame_{i:03d}.png")
print("sergeant shield put back on frames", sorted(PLACE), "->", OUT)
