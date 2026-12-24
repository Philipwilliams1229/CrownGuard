# giant-big-clean.py: the BIG frost giant's clips, from frames/frostgiant/orig/ (raw pixminimax frames) into play order.
# Re-runnable, nothing is scaled. Walks are padded from 152 to the attack's 200 canvas (at 24, 40). By script: the attack's
# extra white knuckle on the club's butt trimmed (he has none at rest), three orange specks by the hand in the back walk,
# loose specks under 6 px.
import os, glob
import numpy as np
from PIL import Image
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frames", "frostgiant")
NAVY = (10, 14, 21, 255)
ORDER = {("walk", "south-east"): [1, 2, 4, 5, 6, 7, 8, 0], ("walk", "south"): [1, 2, 3, 4, 5, 6, 7, 8],
         ("walk", "north"): [1, 2, 3, 4, 5, 6, 7, 8], ("attack", "south-east"): [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12]}
KNOB = {1: (111, 107, 128, 122), 2: (128, 50, 142, 70), 3: (124, 38, 138, 60), 4: (124, 38, 138, 60), 5: (140, 65, 159, 85)}
N8 = [(j, i) for j in (-1, 0, 1) for i in (-1, 0, 1) if j or i]
lum = lambda p: .3 * p[0] + .59 * p[1] + .11 * p[2]
tan = lambda p: p[3] and int(p[0]) - int(p[2]) > 40 and lum(p) > 70

def specks(a, n=6):
    on = a[..., 3] > 0; seen = np.zeros_like(on)
    for y, x in zip(*np.nonzero(on)):
        if seen[y, x]: continue
        st, c = [(y, x)], []; seen[y, x] = True
        while st:
            v, u = st.pop(); c.append((v, u))
            for j, i in N8:
                q, r = v + j, u + i
                if 0 <= q < on.shape[0] and 0 <= r < on.shape[1] and on[q, r] and not seen[q, r]: seen[q, r] = True; st.append((q, r))
        if len(c) < n:
            for q in c: a[q] = 0

def knob(a, box):
    x0, y0, x1, y1 = box; C = [(y, x) for y in range(y0, y1) for x in range(x0, x1)]
    pale = lambda p: p[3] and lum(p) > 95 and not tan(p)
    seeds = [q for q in C if a[q][3] and lum(a[q]) > 215]
    K, st = set(seeds), list(seeds)
    while st:
        v, u = st.pop()
        for j, i in N8:
            q = (v + j, u + i)
            if q not in K and y0 <= q[0] < y1 and x0 <= q[1] < x1 and pale(a[q]): K.add(q); st.append(q)
    for q in K: a[q] = 0
    near = {(v + j, u + i) for v, u in K for j in range(-3, 4) for i in range(-3, 4)}
    big = np.zeros(a.shape[:2], bool); body = [q for q in np.ndindex(big.shape) if a[q][3] and lum(a[q]) > 50 and not tan(a[q])]
    left = set(body)                                                  # fist and hem = lit pieces of 12 px and more
    while left:
        st = [left.pop()]; c = list(st)
        while st:
            v, u = st.pop()
            for q in ((v, u + 1), (v, u - 1), (v + 1, u), (v - 1, u)):
                if q in left: left.remove(q); st.append(q); c.append(q)
        if len(c) >= 12:
            for q in c: big[q] = True
    for q in near:                                                    # the knuckle's own outline
        if a[q][3] and not tan(a[q]) and not big[q[0] - 1:q[0] + 2, q[1] - 1:q[1] + 2].any(): a[q] = 0
    for q in near:                                                    # close the bone's cut end
        if a[q][3] == 0 and any(tan(a[q[0] + j, q[1] + i]) for j, i in ((0, 1), (0, -1), (1, 0), (-1, 0))): a[q] = NAVY
    return len(K)

for (clip, d), O in ORDER.items():
    dst = f"{B}/{clip}/{d}"; os.makedirs(dst, exist_ok=True)
    for g in glob.glob(dst + "/frame_*.png"): os.remove(g)
    for n, i in enumerate(O):
        a = np.array(Image.open(f"{B}/orig/{clip}/{d}/frame_{i:03d}.png").convert("RGBA"))
        if clip == "attack" and i in KNOB: print("knuckle", i, knob(a, KNOB[i]))
        if clip == "attack" and i in (3, 4):                          # the notched butt drawn square like frame 2's
            a[42:55, 124:132] = 0
            a[47:52, 122:127] = (228, 185, 127, 255); a[51, 122:127] = (190, 140, 92, 255); a[46, 124:127] = a[52, 122:127] = NAVY; a[47:52, 127] = NAVY
        if d == "north":
            m = (a[..., 3] > 0) & (a[..., 0] > 150) & (a[..., 1] < 130) & (a[..., 2] < 70); a[m] = NAVY; print("orange", i, int(m.sum()))
        specks(a); im = Image.fromarray(a)
        if im.width == 152: c = Image.new("RGBA", (200, 200)); c.paste(im, (24, 40)); im = c
        im.save(f"{dst}/frame_{n:03d}.png")
    print(clip, d, len(O))
