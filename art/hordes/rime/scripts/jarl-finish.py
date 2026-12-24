#!/usr/bin/env python3
"""A raw PixelLab clip of the Jarl made ready. Made from his crisp stills the clips come back crisp (8% soft steps), so the tones are left alone
(hardening them again only made the fur noisy). Done here: half-seen pixels to solid, loose specks off, the axe blade filled where PixelLab's
background remover ate its grey, and the beast's eye kept ice-blue.
  (repo root)  jarl-finish.py <raw folder> <out folder> side|front|back [drop-last]
drop-last: the clip ends on its first frame again (a loop pinned at both ends): that frame is left out."""
import glob, os, sys
import numpy as np
from PIL import Image
src, out, view = sys.argv[1:4]; ps = sorted(glob.glob(src + "/frame_*.png"))
if "drop-last" in sys.argv: ps = ps[:-1]
STILL = np.array(Image.open("art/hordes/rime/jarl/A-small%s.png" % {"side": "", "front": "-s", "back": "-n"}[view]).convert("RGBA")).astype(int)
def track(a, box, near, r=10):      # where a patch of the still sits in a frame, searched round where it was
    x0, y0, x1, y1 = box; T = STILL[y0:y1, x0:x1]; best = None
    for dy in range(near[1] - r, near[1] + r + 1):
        for dx in range(near[0] - r, near[0] + r + 1):
            if y0 + dy < 0 or x0 + dx < 0 or y1 + dy > a.shape[0] or x1 + dx > a.shape[1]: continue
            d = np.abs(a[y0 + dy:y1 + dy, x0 + dx:x1 + dx] - T).sum() + 40 * (abs(dx - near[0]) + abs(dy - near[1]))
            if best is None or d < best[0]: best = (d, dx, dy)
    return best[1:]
def flood(on, seeds, eight):
    seen = np.zeros(on.shape, bool); st = [s for s in seeds if on[s]]
    for s in st: seen[s] = True
    b = []; N = [(i, j) for i in (-1, 0, 1) for j in (-1, 0, 1) if (i or j) and (eight or not (i and j))]
    while st:
        p = st.pop(); b.append(p)
        for i, j in N:
            q = (p[0] + i, p[1] + j)
            if 0 <= q[0] < on.shape[0] and 0 <= q[1] < on.shape[1] and on[q] and not seen[q]: seen[q] = True; st.append(q)
    return seen, b
def tidy(im):           # half-seen pixels to solid, loose specks off
    a = np.array(im.convert("RGBA")); a[a[:, :, 3] < 128] = 0; a[a[:, :, 3] > 0, 3] = 255; on = a[:, :, 3] > 0
    seen = np.zeros(on.shape, bool)
    for y, x in zip(*np.where(on)):
        if seen[y, x]: continue
        st, b = [(y, x)], []; seen[y, x] = True
        while st:
            p, q = st.pop(); b.append((p, q))
            for i in (-1, 0, 1):
                for j in (-1, 0, 1):
                    r, c = p + i, q + j
                    if 0 <= r < on.shape[0] and 0 <= c < on.shape[1] and on[r, c] and not seen[r, c]: seen[r, c] = True; st.append((r, c))
        if len(b) < 14:
            for p, q in b: a[p, q] = 0
    return Image.fromarray(a)
AXE = {"side": (133, 38, 158, 66), "front": (138, 30, 168, 56), "back": (62, 44, 92, 72)}[view]; EYE = {"side": [(116, 98, 132, 112)], "front": [(98, 104, 112, 117), (129, 104, 143, 117)], "back": []}[view]
GREY = (127, 126, 126, 255); os.makedirs(out, exist_ok=True); at = (0, 0); ea = [(0, 0)] * len(EYE)
for i, p in enumerate(ps):
    a = np.array(tidy(Image.open(p))); at = track(a.astype(int), AXE, at); H, W = a.shape[:2]; void = a[:, :, 3] == 0
    outside, _ = flood(void, [(0, x) for x in range(W)] + [(H - 1, x) for x in range(W)] + [(y, 0) for y in range(H)] + [(y, W - 1) for y in range(H)], False)
    x0, y0, x1, y1 = AXE[0] + at[0] - 3, max(0, AXE[1] + at[1] - 3), AXE[2] + at[0] + 3, AXE[3] + at[1] + 3
    hole = void & ~outside; m = np.zeros_like(hole); m[y0:y1, x0:x1] = True; a[hole & m] = GREY; n = int((hole & m).sum())
    leak = 0
    if n < 40:      # an open blade: whatever of the still's blade is missing here is put back
        for y in range(AXE[1], AXE[3]):
            for x in range(AXE[0], AXE[2]):
                q = (y + at[1], x + at[0])
                if 0 <= q[0] < H and 0 <= q[1] < W and STILL[y, x, 3] and max(STILL[y, x, :3]) - min(STILL[y, x, :3]) < 12 and STILL[y, x, :3].mean() > 100 and a[q][3] == 0: a[q] = STILL[y, x]; leak += 1
    for k, b in enumerate(EYE):
        ea[k] = track(a.astype(int), b, ea[k])
        for y in range(b[1], b[3]):
            for x in range(b[0], b[2]):
                c = STILL[y, x, :3]
                if c[2] > c[0] + 14 and c.mean() > 120: a[y + ea[k][1], x + ea[k][0]] = STILL[y, x]
    Image.fromarray(a).save(f"{out}/frame_{i:03d}.png"); print(i, "axe", at, "filled", n, "put back", leak, "eye", ea)
