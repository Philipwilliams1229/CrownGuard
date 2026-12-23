# huscarl-big-clean.py: the BIG huscarl's clips (character 11d258ad), cleaned from frames/huscarl/orig/ into
# frames/huscarl/<clip>/. Re-runnable; nothing is scaled, the axe is only turned by exact quarter turns.
#  all clips: loose specks deleted, pale pixels on the silhouette set to the outline navy
#  attack: 1-2 the shoved shield's amber boss / grey face -> steel boss, teal face; 5 and 7 the axe -> frame 9's own
#  axe turned 90 / 180 degrees (edge leading the swing); 9 the smudged helm -> frame 8's
import os, glob
import numpy as np
from PIL import Image
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frames", "huscarl")
NAVY = (10, 9, 21, 255)
H = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
TEAL = [H(x) for x in ("14242f", "17303a", "1f3d43", "27474c", "345356", "456262")]
STEEL = [H(x) for x in ("3d3c43", "666264", "887f7b", "b8aca3", "dbd0c5", "fafafa")]
lum = lambda p: .3 * p[0] + .59 * p[1] + .11 * p[2]
def ramp(p, R, lo, hi): return R[max(0, min(len(R) - 1, int((lum(p) - lo) / (hi - lo) * len(R))))]

def specks(a, n=14):
    on = a[..., 3] > 0; seen = np.zeros_like(on); k = 0
    for y, x in zip(*np.nonzero(on)):
        if seen[y, x]: continue
        st, c = [(y, x)], []; seen[y, x] = True
        while st:
            v, u = st.pop(); c.append((v, u))
            for j in (-1, 0, 1):
                for i in (-1, 0, 1):
                    q, r = v + j, u + i
                    if 0 <= q < on.shape[0] and 0 <= r < on.shape[1] and on[q, r] and not seen[q, r]: seen[q, r] = True; st.append((q, r))
        if len(c) < n:
            for q in c: a[q] = 0; k += 1
    return k

def outline(a):
    o = np.pad(a[..., 3] > 0, 1); inn = o[:-2, 1:-1] & o[2:, 1:-1] & o[1:-1, :-2] & o[1:-1, 2:]
    L = a[..., :3].astype(float) @ [.3, .59, .11]; m = (a[..., 3] > 0) & ~inn & (L > 70); a[m] = NAVY; return int(m.sum())

def shield(a):
    for y in range(34, 84):
        xs = [x for x in range(95, 112) if a[y, x, 3]]
        if len(xs) < 5: continue
        lit = [x for x in xs if lum(a[y, x]) > 48]
        if not lit: continue
        for x in lit:
            p = a[y, x]; amber = int(p[0]) - int(p[2]) > 60
            if x >= 105 and SB[0] <= y <= SB[1] and amber: a[y, x] = ramp(p, STEEL, 60, 200)      # the boss
            elif amber: a[y, x] = TEAL[1] if x < 102 else TEAL[3]                                  # strip and flecks
            elif x > 99 and lum(p) < 150 and x < lit[-1]: a[y, x] = ramp(p, TEAL, 45, 135)         # the painted face

def axe(src):
    c = src[78:102, 91:121].copy(); c[:4, :5] = 0                       # haft from x 91, haft rows 84-88
    return c
def put(a, c, y, x):
    for v in range(c.shape[0]):
        for u in range(c.shape[1]):
            if c[v, u, 3] and a[y + v, x + u, 3] == 0: a[y + v, x + u] = c[v, u]

A = {}
for f in sorted(glob.glob(B + "/orig/attack/south-east/*.png")): A[int(f[-7:-4])] = np.array(Image.open(f).convert("RGBA"))
SB = (50, 66)
for i in (1, 2): shield(A[i])
C = axe(A[9])                                                           # 24 rows x 30 cols; haft centre row 8
up, back = np.rot90(C, 1), np.rot90(C, 2)                               # up: haft centre col 8, butt at the bottom
f = A[5]; f[:41, :53] = 0; f[:31, :62] = 0; put(f, up, 41 - 30, 48 - 8)
f = A[7]; f[:32, :46] = 0; f[:40, :36] = 0; put(f, back, 30 - (23 - 8), 46 - 30)
s = A[8]; f = A[9]
for y in range(40, 57):
    for x in range(71, 87):
        if y < 44 and x < 80 and s[y, x, 3] == 0: continue
        if s[y, x, 3]: f[y + 4, x + 4] = s[y, x]
f[:44, 72:84] = 0; f[:45, 72:80] = 0; f[:46, 72:77] = 0; f[:47, 72:75] = 0   # the old hood bump over the helm
for y in range(54, 68):
    for x in range(100, 105):
        p = A[2][y, x]
        if int(p[0]) - int(p[2]) > 12: A[2][y, x] = TEAL[3]
out = {("attack", "south-east"): A}
for clip, d in (("walk", "south-east"), ("walk", "south"), ("walk", "north")):
    out[clip, d] = {i: np.array(Image.open(g).convert("RGBA")) for i, g in enumerate(sorted(glob.glob(f"{B}/orig/{clip}/{d}/*.png")))}
# written in PLAY order (raw frame numbers): walks start on his right foot; attack drops 4 (rest) and 6 (a toy axe
# head), holds the wind-up 7 twice; raw 8 is the blow = played index 7
ORDER = {("walk", "south-east"): [5, 6, 7, 8, 1, 2, 3, 4], ("walk", "south"): [1, 2, 3, 4, 5, 6, 7, 8],
         ("walk", "north"): [1, 2, 3, 5, 6, 7, 8, 0], ("attack", "south-east"): [0, 1, 2, 3, 5, 7, 7, 8, 9, 10, 11]}
for (clip, d), F in out.items():
    dst = f"{B}/{clip}/{d}"; os.makedirs(dst, exist_ok=True)
    for g in glob.glob(dst + "/frame_*.png"): os.remove(g)
    for a in F.values(): specks(a); outline(a)
    for n, i in enumerate(ORDER[clip, d]): Image.fromarray(F[i]).save(f"{dst}/frame_{n:03d}.png")
    print(clip, d, len(ORDER[clip, d]))
