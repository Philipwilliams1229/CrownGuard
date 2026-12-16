"""Ysolde walk BACK: today's frames, only the cape's lower half swings (a lagging side-to-side sway).
Re-runnable: python3 cape_back.py  -> out/frame_00N.png"""
import sys, os, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pimg import read, write
from classes import ch
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = '/Users/philiplago-williams/Desktop/CrownGuard/.claude/worktrees/hero-ysolde-22a32c/art/heroes/ysolde-pixellab/options/notes2/clean/frames/back/'
A = float(os.environ.get('AMP', '2.5'))      # hem sway, px each way
LAG = 1.5                                       # frames the hem trails the hips
CAPE = set('CcbdeDEFG')
GOLD = set('ghyjkuUvVwW')
HEM = set('ghyjk')                # the hem's gold trim proper
SKIRT = set('pqPrst')
OUT = (10, 10, 21, 255)

def sway(t):
    return -A * math.cos(2 * math.pi * (t - LAG) / 8)

def wx(x):  # right side (by the staff arm) is gathered: pinned
    return 1.0 if x <= 48 else max(0.0, 1.0 - (x - 48) / 9)

def run(i):
    a = read(SRC + f'frame_00{i}.png')
    H, W = a.shape[:2]
    cls = np.array([[ch(a[y, x]) for x in range(W)] for y in range(H)])
    capem = np.isin(cls, list(CAPE))
    ys = np.nonzero(capem[:, 30:62].any(1))[0]
    cmax = ys.max()              # last row with cape cloth
    yb = cmax + 2                # + the hem's gold row and its bottom outline
    y0 = yb - 11                 # sway starts here (weight 0)
    # --- the cape layer: rows y0..yb, left of the staff, no skirt; hair only at the top (weight ~0 there)
    lay = np.zeros((H, W), bool)
    for y in range(y0, yb + 1):
        xs = range(30, 62)
        if y > cmax:  # gold / outline rows under the cloth: from the outline before the first gold pixel
            if y == cmax + 2:  # the outline row: under the trim row's span only
                g = [x for x in xs if cls[y - 1, x] in HEM]
            else:
                g = [x for x in xs if cls[y, x] in HEM]
            if not g:
                continue
            e = max(g) + 1
            while e < 61 and cls[y, e + 1] == '#':
                e += 1           # the hem end's outline run moves with it
            lc = [x for x in range(30, 62) if cls[cmax, x] in CAPE or cls[cmax, x] in HEM or cls[cmax, x] in 'lLo']
            xs = range(min([min(g)] + lc[:1]) - 1, e + 1)
        for x in xs:
            c = cls[y, x]
            if c == '.' or c in SKIRT or (c in 'oLl' and y < y0 + 3):
                continue
            if y > cmax:   # under the cloth: only the trim and its line
                if c in HEM or c in '#1234567' or y == cmax + 1:
                    lay[y, x] = True
                continue
            if c in '#1234567':
                nb = cls[max(0, y-1):y+2, max(0, x-1):x+2]
                n4 = [cls[y-1, x], cls[y+1, x], cls[y, x-1], cls[y, x+1]]
                if np.isin(nb, list(SKIRT)).any() and not any(k in CAPE or k in GOLD for k in n4):
                    continue
            lay[y, x] = True
    amp = sway(i)
    new = a.copy()
    # vacate the old layer: fill from below if skirt/legs show there, else clear
    vac = lay.copy()
    ok = ~lay & (a[:, :, 3] > 0)   # what is really behind: today's own non-cape pixels, extended up under the cape
    for y in range(H - 2, -1, -1):
        for x in range(W):
            if vac[y, x]:
                if ok[y + 1, x] and new[y + 1, x, 3]:
                    new[y, x] = new[y + 1, x]; ok[y, x] = True
                else:
                    new[y, x] = 0
    filled = vac & (new[:, :, 3] > 0)
    # paste the swung layer (inverse map)
    placed = np.zeros((H, W), bool)
    for y in range(y0, yb + 1):
        wy = ((y - y0) / (yb - y0)) ** 1.3
        for x in range(28, 64):
            dx = int(round(amp * wy * wx(x)))
            dy = 0
            sx, sy = x - dx, y - dy
            if 0 <= sx < W and 0 <= sy < H and lay[sy, sx]:
                new[y, x] = a[sy, sx]; placed[y, x] = True
    # outline repair: a filled (not placed) opaque pixel touching clear gets the line colour
    al = new[:, :, 3] > 0
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if filled[y, x] and not placed[y, x] and al[y, x]:
                if not (al[y-1, x] and al[y+1, x] and al[y, x-1] and al[y, x+1]):
                    new[y, x] = OUT
    # cleanup in the changed area: fill pinholes, drop strays, line any bare edge
    ch_ = (new != a).any(2)
    zone = np.zeros_like(ch_)
    for y, x in zip(*np.nonzero(ch_)):
        zone[max(0, y-1):y+2, max(0, x-1):x+2] = True
    for _ in range(2):
        al = new[:, :, 3] > 0
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                if not zone[y, x]:
                    continue
                n4 = [al[y-1, x], al[y+1, x], al[y, x-1], al[y, x+1]]
                if not al[y, x] and a[y, x, 3] and sum(n4) >= 3:
                    new[y, x] = OUT
                elif al[y, x] and sum(n4) <= 1 and (new[y, x] != a[y, x]).any():
                    new[y, x] = 0
    al = new[:, :, 3] > 0
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if zone[y, x] and al[y, x] and (new[y, x] != a[y, x]).any() and int(new[y, x, :3].astype(int).sum()) > 200:
                if not (al[y-1, x] and al[y+1, x] and al[y, x-1] and al[y, x+1]):
                    new[y, x] = OUT
    write(os.path.join(HERE, 'out', f'frame_00{i}.png'), new)
    return a, new, amp

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    for i in range(8):
        a, n, amp = run(i)
        d = (a != n).any(2)
        ys, xs = np.nonzero(d)
        print(i, 'amp %.2f' % amp, 'changed', d.sum(), (ys.min(), ys.max(), xs.min(), xs.max()) if len(ys) else '')
