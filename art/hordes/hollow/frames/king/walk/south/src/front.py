from kingkit import *
src = load(HOL / 'king/pick/king-front.png')
# ---- cut
def is_fl(p): return src.get(p) in TEAL and p[1] < 61 and p[0] > 46
edge = {}
for y in range(0, 60):
    xs = [x for x in range(47, 72) if is_fl((x, y)) and x > 58 - y * .1 - 60 and ((x - 1, y) not in src or True)]
    b = 65.5 - max(0, y - 14) * .37                           # the blade's burning edge, roughly
    xs = [x for x in xs if abs(x - b) < 3.6]
    if xs: edge[y] = min(xs)
fl_all = {p for p in src if is_fl(p)}
body = {p: c for p, c in src.items() if p[1] >= 42 and p[0] > 52 and p not in fl_all}
cape = {}
for (x, y), c in src.items():
    if y >= 66 and (x <= 23 or x >= 57 or c in PURP) and y < 111 and not (24 <= x <= 57 and y >= 104) : cape[x, y] = c
capeL = {p: c for p, c in cape.items() if p[0] < 40}; capeR = {p: c for p, c in cape.items() if p[0] > 40}
for w in (capeL, capeR):
    for (x, y), c in list(w.items()):
        if y == 66: 
            for j in range(1, 5): w[x, y - j] = c
FIST = {p: c for p, c in src.items() if 35 <= p[0] <= 45 and 69 <= p[1] <= 81 and c != GREEN and not (p[1] > 77 and (p[0] < 36 or p[0] > 41)) and not (p[0] > 43 and p[1] > 72) and not (p[1] > 81)}
torso = {p: c for p, c in src.items() if p[1] <= 69 and p not in cape and p not in fl_all}
torso.update(FIST)
tab = {p: c for p, c in src.items() if 35 <= p[0] <= 44 and 78 <= p[1] <= 109 and (c == GREEN or p[1] > 81)}
for y in range(74, 82):
    for x in range(35, 45): tab.setdefault((x, y), GREEN if 36 <= x <= 43 else INK)
def legcut(x0, x1): return {p: c for p, c in src.items() if x0 <= p[0] <= x1 and 70 <= p[1] <= 113 and p not in FIST}
LEG = [legcut(25, 34), legcut(45, 54)]
for x in (24, 34): 
    for y in range(104, 114):
        if (x, y) in src: LEG[0][x, y] = src[x, y]
for x in (45, 55):
    for y in range(104, 114):
        if (x, y) in src: LEG[1][x, y] = src[x, y]
#        contact load   pass  late  toe-off lift  high  reach
FOOT  = [ 1,      1,     0,    0,   -2,     -7,   -9,   -3]     # the sole, + = down the screen (nearer us)
KNEE  = [ 0,      1,     0,    0,    0,     -4,   -5,   -2]
KNDX  = [ 0,      0,     0,    0,    0,      1,    1,    0]     # the lifted knee, outward
BOB   = [ 0,      1,     0,    0,    0,      1,    0,    0]
SWAY  = [ 0,     -1,    -1,   -1,    0,      1,    1,    1]     # over the planted foot
WIDE  = [1, 1, 1, 1, 1, 1.3, 1.45, 1.3]
DARK  = [0, 0, 0, 0, 1, 1, 1, 0]                                 # shin and boot in the shade of the knee and the mantle
SHADE = {hx(a): hx(b) for a, b in (('b9b0a4', '858078'), ('858078', '5c5a58'), ('5c5a58', '3e4043'), ('3e4043', '272b30'), ('9c894c', '766840'), ('272b30', '15151d'))}
def leg(i, k, bob, sx):
    j = (k + 4 * i) % N; foot, knee = FOOT[j], KNEE[j]; out = {}; side = -1 if i == 0 else 1
    a = (70 + bob, 88 + knee, 104 + foot, 114 + foot); s = (70, 88, 104, 114)
    for y in range(a[0], a[3]):
        n = 0 if y < a[1] else 1 if y < a[2] else 2
        v = s[n] + int((y - a[n]) * (s[n + 1] - s[n]) / (a[n + 1] - a[n]))
        f = (y - a[n]) / (a[n + 1] - a[n]); kx = KNDX[j] * side
        dx = rnd(sx * (1 - f) + kx * f) if n == 0 else rnd(kx * (1 - f)) if n == 1 else 0
        big = WIDE[j] if 87 <= v <= 94 else 1; c = 30 if i == 0 else 49
        for x in range(20, 60):
            w = c + rnd((x - c) / big)                        # the lifted knee comes at us: broader, the shin under it in shade
            if (w, v) in LEG[i]:
                p = LEG[i][w, v]; out[x + dx, y] = SHADE.get(p, p) if DARK[j] and v > 94 else p
    return out
def under(p):
    """what the flame hid on his far shoulder: the next steel to the right"""
    for x in range(p[0] + 1, p[0] + 9):
        if (x, p[1]) in body: return body[x, p[1]]
FILL = {p: under(p) for p in fl_all if p[1] >= 43 and under(p)}
def frame(k):
    bob, sx = BOB[k], SWAY[k]; f = {}
    f.update(cloth(capeL, k, 66, 109, 3.2, sx, bob, flare=.7, mid=99, ripple=.8, wide=lambda x: 3))
    f.update(cloth(capeR, k, 66, 109, 3.2, sx, bob, flare=.7, mid=0, ripple=.8, wide=lambda x: -3))
    for y in range(64, 106):                                  # the dark inside the mantle, from cloth to cloth
        l = max([x for x in range(0, 36) if (x, y) in f], default=26); r = min([x for x in range(46, 90) if (x, y) in f], default=54)
        for x in range(l + 1, r):
            if y < 101 + (0, 3, 4, 2, 4, 1, 3, 4, 2, 3)[x % 10]: f[x, y] = INK
    up = 0 if 4 <= k < 8 and k != 4 else 1                    # which leg is off the ground: A in 5-7, B in 1-3
    f.update(leg(1 - up, k, bob, sx))
    t = k / N
    for y in range(74, 112):                                  # the tabard, late, pushed off by the rising knee
        u = max(0, (y - 78) / 31); dx = rnd(sx * (1 - u) + 1.7 * u * S(t - .3 - .15 * u))
        for x in range(30, 50):
            q = (x - dx, y - rnd(bob * (1 - u)))
            if q in tab: f[x, y] = tab[q]
    f.update(leg(up, k, bob, sx))
    M = lambda d: {(x + sx, y + bob): c for (x, y), c in d.items()}
    f.update(M(FILL)); f.update(M(torso))
    f.update(M(flame(edge, k, 1)))
    return clean(f)
if __name__ == '__main__':
    fr = [frame(k) for k in range(N)]
    finish(fr, HERE.parent, 100, 124, 47, 121, (8, 7), 121)
