"""Ysolde walk BACK, pass 2: the cape gets a NEW SHAPE every frame (warped from today's own cape pixels):
the whole cape sways side to side (top ~1 px, hem ~2.5 px, the hem trailing the top), the hem dips left and right
in turn (pendulum: the side it swings toward rises), the folds travel across it, and the free left corner flares
out and up after each swing to the left. Body, legs, hair, staff, skirt: today's pixels; what the cape uncovers
is today's own skirt / staff carried up the column, or empty air. Re-runnable: python3 cape_back2.py
Dials (env): S_TOP S_HEM DIP RIP FLARE FLY LAG"""
import sys, os, math, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from pimg import read, write
from classes import ch
SRC = '/Users/philiplago-williams/Desktop/CrownGuard/.claude/worktrees/hero-ysolde-22a32c/art/heroes/ysolde-pixellab/options/notes2/clean/frames/back/'
E = lambda k, d: float(os.environ.get(k, d))
S_TOP, S_HEM, DIP, RIP, FLARE, FLY, LAG = E('S_TOP', 1.0), E('S_HEM', 3.4), E('DIP', 2.4), E('RIP', 1.2), E('FLARE', 2.8), E('FLY', 2.0), E('LAG', 1.5)
CAPE = set('CcbdeDEFG'); HEM = set('ghyjk'); GOLD = set('ghyjkuUvVwW'); SKIRT = set('pqPrst'); DARK = set('#1234567')
OUT = np.array([10, 10, 21, 255], np.uint8)

def layer(a, cls):
    H, W = cls.shape
    capem = np.isin(cls, list(CAPE)); capem[:, :30] = False; capem[:, 62:] = False
    rows = np.nonzero(capem.sum(1) >= 2)[0]
    yt, cmax = rows.min(), rows.max()
    yb = cmax + 2
    lay = np.zeros((H, W), bool)
    for y in range(yt, yb + 1):
        xs = range(30, 62)
        if y > cmax:
            g = [x for x in xs if (cls[y - 1, x] if y == cmax + 2 else cls[y, x]) in HEM]
            if not g: continue
            e = max(g) + 1
            while e < 61 and cls[y, e + 1] == '#': e += 1
            lc = [x for x in xs if cls[cmax, x] in CAPE or cls[cmax, x] in HEM or cls[cmax, x] in 'lLo']
            xs = range(min([min(g)] + lc[:1]) - 1, e + 1)
        for x in xs:
            c = cls[y, x]
            if c == '.' or c in SKIRT: continue
            if y < cmax - 8 and c not in CAPE:      # among the hair: only the cloth and the side lines touching it
                if not (c in DARK and np.isin(cls[y-1:y+2, x-1:x+2], list(CAPE)).any() and (x < 41 or x > 57)):
                    continue
            if y > cmax:
                if c in HEM or c in DARK or y == cmax + 1: lay[y, x] = True
                continue
            if c in DARK:
                nb = cls[y-1:y+2, x-1:x+2]
                n4 = [cls[y-1, x], cls[y+1, x], cls[y, x-1], cls[y, x+1]]
                if np.isin(nb, list(SKIRT)).any() and not any(k in CAPE or k in GOLD for k in n4): continue
            lay[y, x] = True
    for y in range(cmax - 2, cmax + 1):      # the hem's right end runs over the staff: it moves with the cape
        for x in range(62, 65):
            c = cls[y, x]
            if c in HEM or (c in DARK and lay[y, x - 1] and np.isin(cls[y-1:y+2, x-1:x+2], list(HEM)).any()):
                lay[y, x] = True
    return lay, yt, cmax, yb

def run(i):
    a = read(SRC + f'frame_00{i}.png'); H, W = a.shape[:2]
    cls = np.array([[ch(a[y, x]) for x in range(W)] for y in range(H)])
    lay, yt, cmax, yb = layer(a, cls)
    span = np.nonzero(lay[cmax - 3])[0]; xl, xr = span.min(), span.max()
    xc, hw = (xl + xr) / 2, (xr - xl) / 2
    th = 2 * math.pi * (i - LAG) / 8
    xrow = [int(np.nonzero(lay[y])[0].max()) if lay[y].any() else 0 for y in range(H)]
    def field(x, y):
        v = min(1.0, max(0.0, (y - yt) / (cmax - yt)))
        u = max(-1.2, min(1.2, (x - xc) / hw))
        ph = th - 0.9 * v                                  # lower cloth trails the top
        s = -(S_TOP + (S_HEM - S_TOP) * v) * math.cos(ph)   # side to side (negative = screen left)
        dy = DIP * v * v * u * math.cos(ph)                # the side it swings to rises
        dx = s + RIP * v * math.sin(2 * math.pi * (x - xc) / 9 + th)   # folds travel
        if x < xc:                                          # the free left corner flares out and up
            cw = max(0.0, min(1.0, ((xc - x) / hw - 0.35) / 0.65)) * max(0.0, (v - 0.4) / 0.6)
            fl = max(0.0, -math.cos(th - 1.6))
            dx -= FLARE * fl * cw; dy -= FLY * fl * cw
        xe = xrow[min(max(y, 0), cmax)]
        if y < cmax - 1:            # the side by the staff hand is held: it eases to a stop over 5 px (no gap opens there)
            dx *= max(0.0, min(1.0, (xe - x) / 5))
        elif x > xe - 2:            # the hem's end may pass the staff by 1 px at most
            dx = max(-1.0, min(dx, 1.0))
        return dx, dy
    # front: today's pixels that stay over the cape (hair, and the staff above the hem)
    front = np.zeros((H, W), bool)
    for y in range(H):
        for x in range(W):
            if a[y, x, 3] and not lay[y, x]:
                if y < cmax - 6 and cls[y, x] not in SKIRT: front[y, x] = True
                if x >= 60 and y < cmax - 2: front[y, x] = True
    # the cloth runs on under the hair: extend the cape texture up each column so a swayed sample never hits hair
    tex = a.copy(); tm = lay.copy()
    for y in range(cmax - 3, yt - 4, -1):
        xsr = np.nonzero(lay[y])[0]
        if len(xsr) == 0: continue
        for x in range(xsr.min(), xsr.max() + 1):
            if not tm[y, x] and tm[y + 1, x]:
                tex[y, x] = tex[y + 1, x]; tm[y, x] = True
    # a steel-grey glint in frame 6's cloth would smear when the cloth stretches: give it the cape's own dark teal
    for y, x in zip(*np.nonzero(tm)):
        if tuple(tex[y, x, :3]) == (0x50, 0x62, 0x84): tex[y, x, :3] = (0x1d, 0x67, 0x91)
    new = a.copy()
    # take the old cape away: what's behind is today's own pixels carried up the column, else air
    ok = ~lay & (a[:, :, 3] > 0)
    for y in range(H - 2, -1, -1):
        for x in range(W):
            if lay[y, x]:
                if ok[y + 1, x] and new[y + 1, x, 3] and y >= cmax - 6 and (x < 61 or y >= cmax - 1):
                    new[y, x] = new[y + 1, x]; ok[y, x] = True
                else:
                    new[y, x] = 0
                    if x >= 59:   # the staff runs on behind the cape: bridge it from the nearer end in this column
                        up_ = next((k for k in range(1, 8) if y - k >= 0 and not lay[y - k, x]), None)
                        dn_ = next((k for k in range(1, 8) if y + k < H and not lay[y + k, x]), None)
                        if up_ and dn_ and a[y - up_, x, 3] and a[y + dn_, x, 3] and cls[y - up_, x] in DARK and cls[y + dn_, x] in DARK:
                            new[y, x] = a[y - up_, x] if up_ <= dn_ else a[y + dn_, x]
    under = new.copy()
    filled = lay & (new[:, :, 3] > 0)
    placed = np.zeros((H, W), bool)
    for y in range(yt - 1, yb + 4):
        for x in range(26, 66):
            dx, dy = field(x, y)
            sx, sy = int(round(x - dx)), int(round(y - dy))
            if 0 <= sx < W and 0 <= sy < H and tm[sy, sx] and not front[y, x]:
                new[y, x] = tex[sy, sx]; placed[y, x] = True
    # mend: pinholes inside the cape, lone pixels, bare edges get the line
    zone = (new != a).any(2)
    z2 = zone.copy()
    for y, x in zip(*np.nonzero(zone)): z2[y-1:y+2, x-1:x+2] = True
    for _ in range(2):
        al = new[:, :, 3] > 0
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                if not z2[y, x]: continue
                n4 = [al[y-1, x], al[y+1, x], al[y, x-1], al[y, x+1]]
                if not al[y, x] and sum(n4) >= 3 and (placed[y-1:y+2, x-1:x+2].any()):
                    new[y, x] = OUT; placed[y, x] = True
                elif al[y, x] and sum(n4) <= 1 and (new[y, x] != a[y, x]).any():
                    new[y, x] = 0
    al = new[:, :, 3] > 0
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if z2[y, x] and al[y, x] and (new[y, x] != a[y, x]).any() and ch(new[y, x]) not in DARK:
                if not (al[y-1, x] and al[y+1, x] and al[y, x-1] and al[y, x+1]):
                    new[y, x] = OUT
    # an uncovered spot that now touches the cloth gets the cape's line (no teal straight onto skirt or air)
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if filled[y, x] and not placed[y, x] and new[y, x, 3]:
                if any(placed[yy, xx] and ch(new[yy, xx]) in CAPE for yy, xx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1))):
                    new[y, x] = OUT
    # an uncovered spot next to a bare light pixel (a hair tip, a cloth edge) takes the line
    al = new[:, :, 3] > 0
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if a[y, x, 3] and not al[y, x]:
                for yy, xx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)):
                    if al[yy, xx] and int(new[yy, xx, :3].astype(int).sum()) > 200:
                        new[y, x] = OUT; break
    write(os.path.join(HERE, 'out', f'frame_00{i}.png'), new)
    return a, new

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    for i in range(8):
        a, n = run(i); d = (a != n).any(2); ys, xs = np.nonzero(d)
        print(i, 'changed', d.sum(), 'rows', ys.min(), ys.max(), 'x', xs.min(), xs.max())
