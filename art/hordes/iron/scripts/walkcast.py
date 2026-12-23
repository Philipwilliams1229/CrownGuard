# walkcast.py [only=chantWalk/south,...]: the WALKING casts, built from approved frames (owner, 2026-12-23: "have a stopped
# version for when he does it while engaged with a foe, and a walking one for when hes on the move").
# Legs, hem and body bob = the walk clip, frame by frame; upper body, arms, held things and painted glow = the standing cast.
#   frames/<foe>/walk/<view> + frames/<foe>/<cast>/<view>  ->  frames/<foe>/<clip>/<view>/frame_NNN.png
# How a frame is joined: the held thing is cleaned off the walk frame (a "plate"), the cast is moved with the walk's head, and
# below the seam row the plate's rows are bent a little (landmarks: left edge, trim, right edge) so every line runs on across it.
import os, sys, glob
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/frames/'
INK = (8, 9, 24, 255)

def load(d): return [np.array(Image.open(f).convert('RGBA')).astype(int) for f in sorted(glob.glob(ROOT + d + '/frame_*.png'))]
def hard(a): a = a.copy(); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; return a
def on(a): return a[..., 3] > 0
def shift(a, dx, dy):
    b = np.zeros_like(a); H, W = a.shape[:2]
    b[max(0, dy):H + min(0, dy), max(0, dx):W + min(0, dx)] = a[max(0, -dy):H + min(0, -dy), max(0, -dx):W + min(0, -dx)]; return b
def over(base, top, mask=None):
    m = on(top) if mask is None else on(top) & mask
    base[m] = top[m]; return base
def red(a): return on(a) & (a[..., 0] > 75) & (a[..., 1] < 45) & (a[..., 2] < 60)
def flame(a): return on(a) & (a[..., 0] > 150) & (a[..., 1] > 85) & (a[..., 2] < 150) & (a[..., 0] - a[..., 2] > 85)
def ink(a): return on(a) & (a[..., :3].sum(2) < 90)
def grow(m, n=1):
    for _ in range(n):
        k = m.copy()
        k[1:] |= m[:-1]; k[:-1] |= m[1:]; k[:, 1:] |= m[:, :-1]; k[:, :-1] |= m[:, 1:]; m = k
    return m
def span(m): x = np.nonzero(m)[0]; return (int(x[0]), int(x[-1])) if len(x) else None

def bend(plate, y, src, dst):
    """row y of the plate with its landmarks src moved to dst (nearest pixel, piecewise)"""
    W = plate.shape[1]; out = np.zeros((W, 4), int); row = plate[y]
    for x in range(dst[0], dst[-1] + 1):
        out[x] = row[int(np.clip(round(float(np.interp(x, dst, src))), 0, W - 1))]
    # what hangs outside the body on this row (a foot) stays where it is
    for x in range(W):
        if row[x, 3] and (x < src[0] or x > src[-1]) and not (dst[0] <= x <= dst[-1]): out[x] = row[x]
    return out
def marks(a, y, L=None, R=None, mid=red):
    s = span(on(a)[y]); L = s[0] if L is None else L; R = s[1] if R is None else R
    r = span(mid(a)[y] & (np.arange(a.shape[1]) > L) & (np.arange(a.shape[1]) < R)) if mid else None
    m = [L] + ([r[0], r[1]] if r and r[1] > r[0] else [r[0]] if r else []) + [R]
    return m
def join(cast, plate, s, cm, pm, n):
    """cast above row s, plate from s down; cm = the cast's landmarks at the seam, pm(y) = the plate's on row y"""
    out = cast.copy(); out[s:] = 0
    for y in range(s, plate.shape[0]):
        t = (y - s + 1) / (n + 1); src = pm(y) if t < 1 else None
        if src is None or len(src) != len(cm): out[y] = plate[y]; continue
        dst = [int(round(c + (p - c) * t)) for c, p in zip(cm, src)]
        if any(b <= a for a, b in zip(dst, dst[1:])): out[y] = plate[y]; continue
        out[y] = bend(plate, y, src, dst)
    return out

# ------------------------------------------------------------------ the Battle Chaplain
def chaplain(view):
    w = [hard(f) for f in load('chaplain/walk/' + view)]; c = [hard(f) for f in load('chaplain/chant2/' + view)]
    start, S = {'south-east': (2, 45), 'south': (0, 46), 'north': (0, 45)}[view]
    # the robe's outline on the lantern's side, once the lantern is lifted off (row 44 -> row 54)
    EDGE = {'south-east': [(45, 45), (44, 46), (45, 45), (44, 44), (43, 43), (43, 43), (43, 43), (42, 42)],
            'south': [(45, 44), (45, 44), (45, 44), (45, 45), (45, 45), (45, 45), (44, 44), (44, 43)],
            'north': [(27, 27), (28, 28), (28, 28), (28, 28), (27, 27), (27, 27), (27, 27), (26, 26)]}[view]
    DX = {'south-east': [0, 0, 1, 1, 0, -1, -1, -1], 'south': [0, 0, 1, 1, 1, 1, 0, 0], 'north': [0, 0, 1, 2, 1, 0, 0, -1]}[view]
    top = [int(np.nonzero(on(f).any(1))[0][0]) for f in w]; DY = [t - round(sum(top) / 8) for t in top]
    if view == 'south': DY[2] = DY[1]          # a stray outline pixel sits on that mitre
    GOLD, RED, BROWN, CREAM, FOLD, GREY = [(*v, 255) for v in ((224, 140, 41), (165, 24, 41), (90, 66, 58), (232, 224, 208), (176, 160, 138), (58, 54, 64))]
    def fit(ys, xs): return np.poly1d(np.polyfit(ys, xs, 1))
    if view == 'south-east': c = [c[11], c[0]] + c[2:]      # hip -> low before him -> held out -> high: no jump on the first frame
    out = []
    for k in range(12):
        i = (start + k) % 8; p = w[i].copy(); e0, e1 = EDGE[i]; W = p.shape[1]; X = np.arange(W); Y0 = 44
        rows = [y for y in range(42, 52) if red(p)[y].sum() > 3]
        Q = fit(rows, [span(red(p)[y])[1] for y in rows]); R0 = fit(range(43, 53), [span(on(p)[y])[1] for y in range(43, 53)])
        hem = {'south-east': 55, 'south': 57, 'north': 56}[view]
        for y in range(38, 58):
            e = int(round(np.interp(y, [44, 54], [e0, e1]))); q = int(round(Q(y)))
            if view == 'north':
                if y >= hem: continue
                p[y, :e] = 0; bad = flame(p)[y] & (X <= e + 2) & (X >= e); p[y, e] = INK
                for x in np.nonzero(bad & (X > e))[0]: p[y, x] = p[y, e + 3]
                if y >= Y0 and y < 53:                     # the mantle's far trim, whole down to the hem
                    r = max(int(round(R0(y))), q + 2); p[y, r + 1:] = 0; p[y, r] = INK; p[y, q + 1] = GOLD
                    for x in range(q - 3, q + 1):
                        if not red(p)[y, x]: p[y, x] = RED
                    for x in range(q + 2, r): p[y, x] = GREY if x == q + 2 else FOLD
                continue
            far = X > (e if y < hem else 46)
            if view == 'south-east' and i == 1 and y >= hem: far = X > 99
            p[y, far] = 0
            if y < hem: p[y, e] = INK
            if view == 'south-east' and Y0 <= y < 53:
                q = min(q, e - 2); p[y, q + 1] = GOLD
                for x in range(q - 2, q + 1):
                    if not red(p)[y, x]: p[y, x] = RED
                if e - q == 3 and i < 4: p[y, q + 2] = BROWN
            if view == 'south' and y < hem:
                if y < 53:
                    for x in range(q - 3, q + 1):
                        if not red(p)[y, x]: p[y, x] = RED
                    p[y, q + 1] = GOLD; p[y, q + 2] = BROWN; x0 = q + 3
                else: x0 = q + 2 if y < 55 else q - 1
                for x in range(x0, e): p[y, x] = FOLD if x == e - 1 and e - x0 > 1 else CREAM
        if view == 'south':                            # close the hem under the strip the lantern hid
            for x in range(int(round(Q(55))), e1 + 1):
                if not p[hem, x, 3]: p[hem, x] = INK
        dx, dy = DX[i], DY[i]; ca = shift(c[k], dx, dy); s = S + dy
        side = X[None, :].repeat(W, 0)
        # the held lantern with its outline and glow, carried over the robe
        f = flame(ca) & ((side > 40 + dx) if view != 'north' else (side < 29 + dx))
        if view != 'north':
            r = np.array([(span(red(ca)[y]) or (0, 41 + dx))[1] for y in range(W)]); f &= side > r[:, None] + 2
        else:
            r = np.array([(span(red(ca)[y]) or (29 + dx, 0))[0] for y in range(W)]); f &= side < r[:, None] - 1
        held = f | (grow(f) & ink(ca))
        cs = ca.copy() if view == 'south-east' else shift(c[5], dx, dy)      # his side with nothing before it
        if view == 'south-east': cs[side > 46 + dx] = 0
        o = join(ca, p, s, marks(cs, s), lambda y: marks(p, y) if on(p)[y].any() and y < hem + dy else None, 9)
        over(o, ca, held & (np.arange(W)[:, None] >= s))
        out.append(o)
    return out, dict(start=start, peak=5)

# ------------------------------------------------------------------ the Aegis Magister
WARD = [0, 1, 2, 3, 4, 5, 5, 6, 7, 8, 9, 10]      # 11 standing frames over 12, the held frame twice
def headx(a, y0, y1, x0=0, x1=999):
    r = red(a); r = r[y0:y1, max(0, x0):x1]; return np.nonzero(r)[1].mean() + max(0, x0)
def magister(view):
    w = [hard(f) for f in load('magister/walk/' + view)]; c = [hard(f) for f in load('magister/ward2/' + view)]
    out = []; H, W = c[0].shape[:2]; X = np.arange(W)[None, :].repeat(H, 0); Y = np.arange(H)[:, None].repeat(W, 1)
    if view != 'south-east': w = [shift(np.vstack([np.zeros((H - 112, W, 4), int), f]), 0, 0) for f in w]   # the cast's taller canvas (+32 rows on top)
    start = 0
    for k in range(12):
        i = (start + k) % 8; a = w[i]; ck = c[WARD[k]]
        if view == 'north':
            top = lambda f: int(np.nonzero(red(f)[:, 52:60].any(1))[0][0])
            dy = top(a) - top(c[0]); dx = 0; ca = shift(ck, dx, dy); p = a.copy(); B = 91 + dy
            p[(X >= 61) & (Y <= B)] = 0
            lim = 65 if i >= 4 else 67
            p[(X >= lim) & (Y > B)] = 0
            if i >= 4:
                for y in range(B + 1, 117):                 # the skirt's side the staff and cuff hid, one line to the hem
                    e = int(round(np.interp(y, [B, 111], [62, 65]))); row = p[y]
                    if y <= 110 + dy:
                        src = row[59].copy()
                        for x in range(60, e): row[x] = src
                        if y > 107 + dy: row[e - 3:e] = (124, 14, 32, 255)
                        row[e] = INK; row[e + 1:] = 0
                    elif y >= 113 + dy: row[63:] = 0
            o = p; over(o, ca, (X >= 61) & (Y <= B)); over(o, ca, (X >= 65) & (Y > B))
        elif view == 'south':
            face = lambda f: headx(f, 60, 72, 46, 66)
            top = lambda f: int(np.nonzero(red(f)[:, 50:58].any(1))[0][0])
            dy = top(a) - top(ck); dx = int(round(face(a) - face(ck))); ca = shift(ck, dx, dy); p = a.copy()
            raised = 1 <= WARD[k] <= 9
            if not raised: cut = 45
            else: cut = 47 + dx if WARD[k] in (1, 9) else 48 + dx
            sx = 47 if i >= 4 else 41            # the walk's staff: columns left of this
            hole = (X <= sx) & (Y > 90)
            if i < 4: p[hole] = 0
            else:
                st = (X <= sx) & (X >= 42) & (Y > 90); p[(X < 42) & (Y > 90)] = 0; p[st] = 0
                ref = shift(w[0], int(round(face(a) - face(w[0]))), dy)      # the robe's left side behind it, from the clean step
                m = st & on(ref) & (X >= 42); p[m] = ref[m]
            p[(X <= cut) & (Y <= 90)] = 0; p[(X <= 48) & (Y < 66)] = 0
            o = p
            arm = (X <= cut) & (Y <= 90)
            skin = on(ca) & (ca[..., 0] > 200) & (ca[..., 1] > 130) & (ca[..., 2] > 90) & (X <= 50 + dx) & (Y < 95) & (Y > 60)
            over(o, ca, arm | (grow(skin) & (X <= 50 + dx) & raised) | ((Y < 60 + dy)))
            # the staff itself, to its shoe
            cx = {0: 36, 1: 42, 9: 42, 10: 36}.get(WARD[k], 47) + dx
            over(o, ca, (abs(X - cx) <= 2) & (Y > 90))
        else:
            top = lambda f: int(np.nonzero(red(f)[:, 54:60].any(1))[0][0])
            HX = [55, 56, 56, 56, 56, 56, 57, 56]
            dy = [0, 1, 0, 0, 1, 1, 0, 0][i]; dx = [1, 1, 1, 1, 1, 1, 2, 1][i]; ca = shift(ck, dx, dy); s = 65 + dy
            p = a.copy(); cx = [41, 43, 45, 49, 58, 55, 50, 47][i]
            for y in range(50, 95):
                l, r = cx - 2, cx + 2
                left, right = p[y, l - 1].copy(), p[y, r + 1].copy()
                shoe = y > 83
                if left[3] and right[3]: 
                    for x in range(l, r + 1): p[y, x] = left if x <= cx else right
                elif shoe or not (left[3] or right[3]): p[y, l - (1 if shoe else 0):r + 1 + (1 if shoe else 0)] = 0
                else: p[y, l:r + 1] = 0
            if i in (0, 1): p[(X >= 64) & (Y < 69)] = 0
            hl = [42, 44, 43, 42, 42, 42, 43, 43][i]
            for y in range(s, 80):                          # the robe's back edge where the staff hid it
                l = int(round(np.interp(y, [s, 78], [46 + dx, hl]))); near = np.nonzero(on(p)[y] & ~ink(p)[y] & (X[y] >= l))[0]
                p[y, :l] = 0
                for x in range(l, max(int(near[0]), l) if len(near) else l): p[y, x] = (41, 41, 49, 255) if y < 76 else (124, 14, 32, 255)
                p[y, l] = INK
            if i == 3:
                p[(Y >= 83) & (X < 56)] = 0; back = w[4].copy(); back[(Y < 80) | (X > 52)] = 0
                m = on(back) & ~on(p); p[m] = back[m]        # his trailing boot, hidden by the staff's shoe in the walk
            if i == 6: p[(Y >= 83) & (X < 55)] = 0
            for y in range(s, 80):
                q = span(on(p)[y])
                if q: p[y, q[0]] = INK; p[y, q[1]] = INK
            body = ca.copy(); tx = 51 + dx
            for y in range(50, 90): body[y, tx - 1:tx + 2] = body[y, tx - 2]
            bright = lambda f: on(f) & (f[..., 0] > 120) & (f[..., 1] < 70) & (f[..., 2] < 70)
            def pm(y, f=p):
                q = span(on(f)[y]); m = np.nonzero(bright(f)[y, 50:57])[0]
                return [q[0], int(m[0]) + 50, q[1]] if q and len(m) else None
            q = span(on(body)[s]); cm = [q[0], 53 + dx, q[1]]
            nohand = body.copy()
            if cm[2] > 63: cm[2] = 61 + dx
            o = join(body, p, s, cm, lambda y: pm(y) if y < 80 else None, 9)
            hand = on(ca) & (X >= 61 + dx) & (Y >= s) & (Y < 68 + dy); over(o, ca, hand)
            over(o, ca, (abs(X - tx) <= 1) & (Y >= 50)); over(o, ca, (abs(X - tx) <= 3) & (Y > 74) & (ca[..., 0] > 150) & (ca[..., 1] > 70)); 
        out.append(o)
    return out, dict(start=start, peak=4)

# ------------------------------------------------------------------ the Crossbowman
# 12 frames, the bolt loosed on frame 5: the standing shot's own numbers (pixrigs.js blow(5, 12)). One stride (8 walk frames)
# over them. Toward us and away the shot is PixelLab's (raw/shoot/<view>, pixminimax on walk frame 0, 2026-12-23).
STRIDE = [0, 0, 1, 2, 2, 3, 4, 4, 5, 6, 6, 7]
def palette(*dirs):
    P = np.unique(np.concatenate([f[on(f)][:, :3] for d in dirs for f in map(hard, load(d))]), axis=0); return P
def snap(a, P):
    a = hard(a); m = on(a); v = a[m][:, None, :3] - P[None]; a[m, :3] = P[(v * v * np.array([3, 4, 2])).sum(2).argmin(1)]; return a
def biggest(a):
    lab = -np.ones(a.shape[:2], int); best = None; n = 0; m = on(a)
    for y, x in zip(*np.nonzero(m)):
        if lab[y, x] >= 0: continue
        st = [(y, x)]; lab[y, x] = n; c = []
        while st:
            q = st.pop(); c.append(q)
            for u in range(q[0] - 1, q[0] + 2):
                for v in range(q[1] - 1, q[1] + 2):
                    if 0 <= u < a.shape[0] and 0 <= v < a.shape[1] and m[u, v] and lab[u, v] < 0: lab[u, v] = n; st.append((u, v))
        if best is None or len(c) > best[1]: best = (n, len(c))
        n += 1
    a[lab != best[0]] = 0; return a
def half_south(r):
    """half raised: his face and scarf still clear, the bow almost level at his chest (between PixelLab's frames 1 and 2)"""
    H, W = r[1].shape[:2]; X = np.arange(W)[None, :].repeat(H, 0); Y = np.arange(H)[:, None].repeat(W, 1)
    a = r[1].copy(); b = r[2]
    def bowof(f, y0, y1):
        st = on(f) & (f[..., :3].max(2) - f[..., :3].min(2) < 26) & (f[..., :3].sum(2) > 200) & (Y >= y0) & (Y <= y1)
        return st | (grow(st) & ink(f) & (Y >= y0) & (Y <= y1))
    old, new = bowof(a, 29, 42), bowof(b, 28, 37)
    o = a.copy(); o[old | (Y >= 34) | (X <= 28)] = 0; m = on(b) & (Y >= 33) & (X >= 33) & (X <= 50) & ~on(o); o[m] = b[m]
    for y in range(28, 38):                                  # what the bow covered: his coat
        for x in range(34, 49):
            if not o[y, x, 3] or old[y, x]: o[y, x] = (150, 105, 62, 255)
    new &= ~((X > 33) & (X < 50) & (Y < 29))
    for y, x in zip(*np.nonzero(new)):                       # the level bow, lowered to his chest and tilted a little
        o[min(H - 1, y + 3 + int(round((41 - x) * 0.11))), x] = b[y, x]
    return o
def half_north(r):
    """from behind: the elbow is up but the bow still hangs low on his right, the stock by his left shoulder"""
    H, W = r[1].shape[:2]; X = np.arange(W)[None, :].repeat(H, 0); Y = np.arange(H)[:, None].repeat(W, 1)
    b = r[2].copy(); right = on(b) & (X >= 49) & (Y <= 28); left = on(b) & (X <= 33) & (Y <= 28)
    o = b.copy(); o[right | left] = 0
    st = on(r[1]) & (X <= 35) & (Y <= 27) & ~on(o); o[st] = r[1][st]
    for x in range(49, W):
        d = int(round((x - 48) * 0.45))
        for y in np.nonzero(right[:, x])[0]: o[y + d, x] = b[y, x]
    return o
def crossbow(view, still=False):
    w = [hard(f) for f in load('crossbow/walk/' + view)]; H, W = w[0].shape[:2]
    X = np.arange(W)[None, :].repeat(H, 0); Y = np.arange(H)[:, None].repeat(W, 1); out = []
    top = lambda f: int(np.nonzero(on(f)[:26].sum(1) > 4)[0][0])
    hx = lambda f: np.nonzero(on(f)[top(f):top(f) + 8])[1].mean()
    if view == 'south-east':
        c = [hard(f) for f in load('crossbow/attack/south-east')]; start = 3
        for k in range(12):
            i = (start + STRIDE[k]) % 8; dx = [0, 0, 0, 1, 1, 1, 1, 1][i]; dy = [-1, -1, 0, 1, 0, -1, -1, 1][i]
            ca = shift(c[k], dx, dy); p = w[i]; s = 46 + dy
            out.append(join(ca, p, s, marks(ca, s - 1, mid=None), lambda y: marks(p, y, mid=None), 4))
        return out, dict(start=start, peak=5)
    P = palette('crossbow/walk/' + view, 'crossbow/attack/south-east')
    r = [hard(f) for f in load('crossbow/raw/shoot/' + view)]
    if view == 'south':
        r[7][36:] = r[6][35:-1]; r[8][38:] = r[6][38:]; r[8][:38] = r[8][:38]
        for j in (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11):          # the bow as wide as the side view's crossbow makes it: 5 px off each arm
            f = r[j]; q = f.copy(); arm = (Y >= 22) & (Y <= 43); n = 5
            left, right = arm & (X <= 29) & (Y >= (34 if j in (1, 11) else 27 if j > 7 else 22)), arm & (X >= 53)      # (his raised elbow stays)
            f[left | right] = 0
            over(f, shift(np.where(left[..., None], q, 0), n, 0) if j not in (1, 11) else shift(np.where(left[..., None], q, 0), n, -1))
            over(f, shift(np.where(right[..., None], q, 0), -n, 0) if j not in (1, 11) else shift(np.where(right[..., None], q, 0), -n, 0))
        r.append(half_south(r)); seq = [1, 13, 3, 4, 5, 7, 8, 9, 13, 11, 12, 12]; start = 4; S = 43
    else:
        for f in r[8:11]: f[on(f) & (Y < 23) & ((f[..., 0] - f[..., 2]) > 60)] = 0
        r.append(half_north(r)); seq = [1, 13, 3, 4, 5, 9, 10, 7, 13, 11, 12, 12]; start = 0; S = 45
    if still:
        w = [w[0].copy()]
        if view == 'north':                                  # both boots planted: the near one mirrored for the lifted one
            g = w[0]; leg = g[55:, 34:42].copy(); g[55:, 42:] = 0; g[55:, 42:50] = leg[:, ::-1]; g[43:50, :34] = 0; g[43:50, 34] = INK
            for y in range(55, 58): g[y, 40:44][~on(g)[y, 40:44]] = INK
    for k in range(12):
        i = 0 if still else (start + STRIDE[k]) % 8; j = seq[k]; p = w[i].copy(); cj = biggest(snap(r[j], P))
        dy = top(p) - top(w[0]); dx = int(round(hx(p) - hx(w[0]))); up = -1 if (view == 'south' and k == 6) else 0
        ca = shift(cj, dx, dy); s = S + dy
        tool = ((X <= 32 + dx) if view == 'south' else (X >= (50 if dx <= 0 else 49) + dx)) & (Y >= 43 + dy) & (Y <= 57)
        hook = np.where(tool[..., None], p, 0)
        if j != 12:
            p[tool] = 0
        body = ca.copy()
        lim = (X >= 33 + dx) & (X <= 50 + dx) if view == 'south' else (X >= 32 + dx) & (X <= 50 + dx)
        cm = marks(np.where(lim[..., None], ca, 0), s - 1, mid=None)
        if still: cm = marks(np.where(lim[..., None], p, 0), s, mid=None)
        pl = np.where((lim | (Y > 54))[..., None], p, 0)
        o = join(body, p, s, cm, lambda y: marks(pl, y, mid=None), 4)
        if j == 12: over(o, hook)
        elif j in (1, 11): over(o, ca, ~lim); o = biggest(o)
        else: over(o, shift(hook, 4 if view == 'south' else -3, 0))         # hands up at the bow: the spanning hook hangs at his belt
        if up: o[:s - 1] = np.vstack([o[1:s - 1], o[s - 2:s - 1]])
        out.append(o)
    return out, dict(start=start, peak=5)

if __name__ == '__main__':
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    for foe, clip, fn in (('chaplain', 'chantWalk', chaplain), ('magister', 'wardWalk', magister), ('crossbow', 'shootWalk', crossbow),
                          ('crossbow', 'shoot', lambda v: crossbow(v, still=True))):
        for v in ('south-east', 'south', 'north'):
            if only and f'{clip}/{v}' not in only: continue
            if clip == 'shoot' and v == 'south-east': continue      # (the side's is attack/south-east)
            fr, info = fn(v); d = f'{ROOT}{foe}/{clip}/{v}'; os.makedirs(d, exist_ok=True)
            for f in glob.glob(d + '/frame_*.png'): os.remove(f)
            P = palette(f'{foe}/walk/{v}', f'{foe}/' + {'chaplain': f'chant2/{v}', 'magister': f'ward2/{v}', 'crossbow': 'attack/south-east'}[foe])
            fr = [snap(f, P) for f in fr]                  # only colours the approved frames hold
            for k, f in enumerate(fr): Image.fromarray(hard(f).astype('uint8'), 'RGBA').save(f'{d}/frame_{k:03d}.png')
            print(clip, v, len(fr), info)
