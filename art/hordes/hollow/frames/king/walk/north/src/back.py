from kingkit import *
src = load(HOL / 'king/pick/king-back.png')
STEEL = {hx(c) for c in ('3e4043', '272b30', '5c5a58', '858078', 'b9b0a4', '5f5852')}
sword = {p: c for p, c in src.items() if p[0] < 22 and p[1] < 36}
fl_all = {p for p, c in src.items() if c in TEAL}
sword = {p: c for p, c in sword.items() if p not in fl_all and not (p[1] > 33 and p[0] > 19)}
edge = {}
for y in range(0, 41):
    xs = [p[0] for p in fl_all if p[1] == y]
    if xs: edge[y] = max(xs)
for y in range(1, 41):                                        # the edge is a line, not a ragged one
    edge[y] = min(edge.get(y, 99), edge[y - 1] + 1) if edge.get(y, 99) < 99 else edge[y - 1]
arms = {}
for (x, y), c in src.items():
    if 38 <= y <= 66 and (x <= 20 or x >= 46) and c not in PURP and c not in TEAL and not (y > 52 and 17 <= x <= 49): arms[x, y] = c
top = {p: c for p, c in src.items() if p[1] <= 46 and p[0] > 14 and p not in sword and p not in fl_all and c not in PURP and not (p[0] < 16 and p[1] < 38)}
cape = {p: c for p, c in src.items() if p[1] >= 45 and p not in arms and p not in top and c not in TEAL and not (p[1] >= 109 and (18 <= p[0] <= 29 or 38 <= p[0] <= 49)) and not (c in STEEL and p[1] > 107)}
for y in range(52, 67):                                       # cloth goes on behind the arms
    for x in list(range(13, 21)) + list(range(46, 54)):
        if (x, y) in arms and (x, y) not in cape and (15 + (66 - y) * .1 <= x <= 51): cape[x, y] = hx('381a58')
BOOT = {p: c for p, c in src.items() if p[1] >= 108 and (18 <= p[0] <= 29 or 38 <= p[0] <= 49) and (c in STEEL or c in (INK, DEEP))}
KEYB = {'a': DEEP, 'c': hx('272b30'), 'd': hx('3e4043'), 'f': hx('5c5a58'), 'k': hx('858078'), 'g': hx('9c894c'), 'h': hx('766840')}
ANKLE = ['.adffdca.', '.adfkdca.', '.adfkdca.', '.ahgghha.', '.adffdca.', '.adffdca.', '.adffdca.', 'adffkfdca', 'adffkffca']   # rows 100-108
#        his boot with the heel off the ground: we look at the sole
HEEL = ['..aaaaaa...', '.adffkfca..', '.adfkkfca..', '.addffdca..', '.aahhhhaa..', '..acccca...', '.accccddca.', '.accccddca.', '..aaaaaaa..']
MID = [43, 23.5]                                              # A = his right leg, on the right from behind (the front's A is on the left)
#        contact load  pass  late  toe-off lift high reach
FOOT  = [-1,     -1,   0,    1,    1,     -1,   -3,  -3]       # + = down the screen = behind him
UPHL  = [ 0,      0,   0,    0,    1,      1,    1,   0]
LIFT  = [ 0,      0,   0,    0,    2,      3,    2,   0]       # the hem riding up over the heel
BOB   = [ 0,      1,   0,    0,    0,      1,    0,   0]
SWAY  = [ 0,      1,   1,    1,    0,     -1,   -1,  -1]
def foot(i, k):
    j = (k + 4 * i) % N; dy = FOOT[j]; out = {}; m = MID[i]
    if UPHL[j]:
        for r, row in enumerate(ANKLE[:7]):
            for q, ch in enumerate(row):
                if ch != '.': out[rnd(m - 4) + q, 98 + r + dy] = KEYB[ch]
        for r, row in enumerate(HEEL):
            for q, ch in enumerate(row):
                if ch != '.': out[rnd(m - 5) + q, 105 + r + dy] = KEYB[ch]
    else:
        for r, row in enumerate(ANKLE):
            for q, ch in enumerate(row):
                if ch != '.': out[rnd(m - 4) + q, 100 + r + dy] = KEYB[ch]
        for (x, y), c in BOOT.items():
            if (x > 33) == (i == 0) and y >= 109: out[x, y + dy] = c
    return out
def frame(k):
    bob, sx = BOB[k], SWAY[k]; f = {}
    M = lambda d: {(x + sx, y + bob): c for (x, y), c in d.items()}
    f.update(M(flame(edge, k, -1))); f.update(M(sword))
    first = 0 if FOOT[k] < FOOT[(k + 4) % N] else 1
    f.update(foot(first, k)); f.update(foot(1 - first, k))
    cl = {p: c for p, c in cloth(cape, (k + 4) % N, 50, 110, 3.2, sx, bob, flare=.7, mid=33.5, ripple=.9, wide=lambda x: 3.6 * (x - 33.5) / 36).items()}
    out = {}
    for x in range(-12, 84):                                  # the hem rides up over the lifted heel
        up = sum(LIFT[(k + 4 * i) % N] * math.exp(-((x - MID[i]) / 7) ** 2) for i in (0, 1))
        for y in range(40, 118):
            u = min(1, max(0, (y - 88) / 18)); q = (x, y + rnd(up * u))
            if q in cl: out[x, y] = cl[q]
    f.update(out); f.update(M(arms)); f.update(M(top))
    return clean(f)
if __name__ == '__main__':
    fr = [frame(k) for k in range(N)]
    finish(fr, HERE.parent, 100, 124, 49, 121, (16, 7), 121)
