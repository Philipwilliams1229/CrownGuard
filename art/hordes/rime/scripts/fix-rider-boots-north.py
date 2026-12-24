# fix-rider-boots-north.py <rider_dir> <wolf_dir> <out_dir>: running away from us the wolf's haunches narrow mid-stride
# while the pasted rider keeps his width, so his boots hang a pixel or more past the wolf. For every row of the rider's
# lower half, frame 0's overhang (how far his leftmost / rightmost pixel sits past the wolf's edge in that row) is the
# rule: in each frame the row's left-side rider pixels are pushed in (right) and its right-side pixels pushed in (left)
# until the overhang is no more than frame 0's. Pixels left behind take the loose wolf's own frame, so rider and loose
# wolf stay the same drawing. The rider's rows are matched across frames by the top of his helm.
import sys, glob, os
from PIL import Image
rd, wd, od = sys.argv[1:4]; os.makedirs(od, exist_ok=True)
files = sorted(glob.glob(rd + "/frame_*.png"))
def load(f):
    r = Image.open(f).convert("RGBA"); w = Image.open(os.path.join(wd, os.path.basename(f))).convert("RGBA")
    rp, wp = r.load(), w.load()
    layer = {(x, y): rp[x, y] for y in range(r.height) for x in range(r.width) if rp[x, y] != wp[x, y] and rp[x, y][3]}
    top = min(y for _, y in layer)
    return r, w, layer, top
def edges(wimg, y):
    p = wimg.load(); xs = [x for x in range(wimg.width) if p[x, y][3] and (x, y)]
    return (min(xs), max(xs)) if xs else None
r0, w0, L0, top0 = load(files[0])
CX = 48; LOW = 38   # rider rows from 38 below the helm top down: his legs and boots (above that: cloak, axe, ears)
def overhang(layer, wimg, top):
    out = {}
    for (x, y) in layer:
        rr = y - top
        if rr < LOW: continue
        out.setdefault(rr, [999, -999, y]); o = out[rr]
        o[0] = min(o[0], x); o[1] = max(o[1], x)
    res = {}
    for rr, (lo, hi, y) in out.items():
        # the wolf's edge in this row, without the rider: the loose wolf frame
        e = edges(wimg, y)
        if e: res[rr] = (e[0] - lo, hi - e[1])
    return res
O0 = overhang(L0, w0, top0)
for f in files:
    r, w, L, top = load(f); O = overhang(L, w, top)
    out = r.copy(); op = out.load(); wp = w.load()
    moves = []
    for rr, (ol, orr) in O.items():
        bl, br = O0.get(rr, (0, 0))
        sl = max(0, ol - max(bl, 0)); sr = max(0, orr - max(br, 0))
        y = top + rr
        row = [(x, c) for (x, yy), c in L.items() if yy == y]
        for x, c in row:   # clear the row's rider pixels first
            op[x, y] = wp[x, y]
        for x, c in row:
            nx = x + sl if x < CX else x - sr if x > CX else x
            op[nx, y] = c
        if sl or sr: moves.append((rr, sl, sr))
    out.save(os.path.join(od, os.path.basename(f)))
    print(os.path.basename(f), "rows pushed in (row, left, right):", moves)
