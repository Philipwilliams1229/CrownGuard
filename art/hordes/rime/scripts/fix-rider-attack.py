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
# --- fix 2 (Fable's pass): the wolf's head and neck in frames 4-9 came out a dark blue-grey, not the white coat of
# frame 0. Inside the head box (right of the saddle) every fur pixel is given frame 0's head ramp by LUMINANCE RANK
# (the k-th darkest fur pixel takes the colour of the same quantile in frame 0's head). Left alone: the outline and
# deepest shade (lum < 50), the mouth's reds (r > g + 30), brown haft and hand (r > b), and the axe head (AXE boxes).
LUM = lambda c: 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]
def fur(c):
    r, g, b, a = c
    return a > 0 and LUM(c) >= 50 and not (r > g + 30) and b >= r and g - r < 40   # not the saddle's teal
HEAD = {4: (66, 38, 106, 66), 5: (66, 38, 106, 70), 6: (66, 38, 106, 70), 7: (66, 38, 106, 68),
        8: (66, 38, 106, 66), 9: (66, 38, 106, 68)}
AXE = {8: [(80, 62, 112, 96)], 9: [(76, 34, 112, 52)]}
_ref = []
K_TONES = 5
def ref_ramp():
    # frame 0's white coat (the wolf's whole body, head and mane: x 14-88, y 40-84), sorted dark to light, cut into
    # K_TONES equal bins; each bin's most common colour. The coat, not the mane alone, so the head comes out white.
    if not _ref:
        im = Image.open(src + "/frame_000.png").convert("RGBA"); px = im.load()
        cs = sorted((px[x, y] for y in range(40, 84) for x in range(14, 88) if fur(px[x, y])), key=LUM)
        for k in range(K_TONES):
            part = cs[k * len(cs) // K_TONES:(k + 1) * len(cs) // K_TONES]
            _ref.append(max(set(part), key=part.count))
    return _ref
def head_ramp(im, n):
    # v2 (fix round 2): the fur's luminance is first smoothed (median of its fur neighbours) so the generator's blotches
    # do not survive as speckle, then each pixel takes one of frame 0's K_TONES head tones by its rank
    x0, y0, x1, y1 = HEAD[n]; px = im.load(); ramp = ref_ramp()
    pts = [(x, y) for y in range(y0, y1) for x in range(x0, min(x1, im.width))
           if fur(px[x, y]) and not any(a <= x < c and b <= y < d for a, b, c, d in AXE.get(n, []))]
    S = set(pts); lum = {q: LUM(px[q]) for q in pts}
    sm = {}
    for (x, y) in pts:
        ns = sorted(lum[(x + dx, y + dy)] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (x + dx, y + dy) in S)
        sm[(x, y)] = ns[len(ns) // 2]
    pts.sort(key=lambda q: (sm[q], lum[q]))
    for i, q in enumerate(pts):
        px[q] = ramp[min(K_TONES - 1, i * K_TONES // len(pts))]

# white impact specks round the axe head (frames 5-6), painted by the generator, unoutlined: boxes read off this take
SPECKS = {5: [(60, 82, 74, 96), (70, 84, 90, 96)], 6: [(60, 82, 69, 96), (60, 85, 90, 96)]}
def specks(im, n):
    px = im.load()
    for x0, y0, x1, y1 in SPECKS[n]:
        for y in range(y0, min(y1, im.height)):
            for x in range(x0, x1):
                c = px[x, y]
                if c[3] > 0 and LUM(c) >= 50 and c[0] > 120:
                    px[x, y] = (0, 0, 0, 0)

for f in sorted(glob.glob(src + "/frame_*.png")):
    n = int(f[-7:-4]); im = Image.open(f).convert("RGBA"); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a == 0: continue
            if n == 3 and ((x < 36 and y < 30) or (x < 24 and y < 34)):
                px[x, y] = (0, 0, 0, 0)
            elif n == 4 and ((x >= 66 and y < 44) or (x >= 90 and y < 74) or (x >= 89 and 60 <= y < 78 and r > 120)
                             or (x >= 85 and 62 <= y < 78 and r > 150) or (x >= 89 and y < 62) or (x >= 86 and y >= 78 and r > 150 and r >= b) or (y >= 82 and r > 150 and r >= b) or (x == 88 and 60 <= y <= 61)):
                px[x, y] = (0, 0, 0, 0)
            elif y >= 74 and r > 150 and r > g + 10 and g > b + 15:          # sand-coloured dust on the ground
                px[x, y] = (0, 0, 0, 0)
    if n in SPECKS: specks(im, n)
    if n in HEAD: head_ramp(im, n)
    islands(im)
    im.save(os.path.join(dst, os.path.basename(f)))
