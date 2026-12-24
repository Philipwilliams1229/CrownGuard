#!/usr/bin/env python3
"""The Catapult's set (nine forms), from PixelLab's frames kept in raw/ (one strip a job) and the picked stills.
The machine throws to its LEFT in every picture; everything here is turned round once, so the set faces +x like the crew.
Each machine is cut in two: `back`, what no frame ever moves (the bed, frame, wheels: one still picture, so nothing jitters), and the
clips `arm.<form>` (fired -> winched down: the winch walks through it, in order), `loose.<form>` (the arm flying up), `full.<form>`
(cocked, the stone in its cup or sling). The Log Roller: `arm` = the next log hauled up, `loose` = the log rolling off.
Run it, then scripts/build-newhalls.py catapult.   Units: art px from the anchor."""
import json, os, sys, shutil
import numpy as np
from PIL import Image
import scipy.ndimage as N
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H)
def raw(n):
    a = np.array(Image.open(f'raw/{n}.png').convert('RGBA')); m = json.load(open('raw/sizes.json'))[n]; w = m[0]
    a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; return [a[:, i * w:(i + 1) * w].copy() for i in range(m[1])]
def keep_big(a, k=60):
    """drops loose scraps (a free stone, dust, chips): only pieces of k px and more stay"""
    L, n = N.label(a[..., 3] > 0, np.ones((3, 3)))
    if n > 1:
        s = N.sum(a[..., 3] > 0, L, range(1, n + 1)); 
        for i, v in enumerate(s, 1):
            if v < k: a[L == i] = 0
    return a
def biggest(a): L, n = N.label(a[..., 3] > 0, np.ones((3, 3))); s = N.sum(a[..., 3] > 0, L, range(1, n + 1)); a[L != 1 + int(np.argmax(s))] = 0; return a
def ball(a, near):
    """where the boulder hangs in the sling: a light grey ball in a brown rope ring"""
    r, g, b = (a[..., i].astype(int) for i in range(3)); A = a[..., 3] > 0; mx = a[..., :3].max(-1).astype(int); mn = a[..., :3].min(-1).astype(int)
    m = A & (mx - mn < 46) & (mx > 92) & (r >= b - 4); br = A & (r - b > 34) & (r > 70); yy, xx = np.mgrid[-7:8, -7:8]
    ins = ((xx / 4.2) ** 2 + (yy / 4.4) ** 2 <= 1) * 1.; ring = (((xx / 7.) ** 2 + (yy / 7.) ** 2 <= 1) & ((xx / 4.8) ** 2 + (yy / 5.) ** 2 > 1)) * 1.; c = lambda q, k: N.correlate(q.astype(float), k, mode='constant') / k.sum()
    s = c(m, ins) + .9 * c(br, ring) - .8 * c(m, ring); Y, X = np.mgrid[:a.shape[0], :a.shape[1]]; s = np.where((X - near[0]) ** 2 + (Y - near[1]) ** 2 < 256, s, -9); y, x = np.unravel_index(np.argmax(s), s.shape); return int(x), int(y)
def empty(a, c):
    """the boulder out of the sling: the pouch hangs slack (its dark leather below, air above)"""
    a = a.copy(); x, y = c
    for j in range(y - 6, y + 7):
        for i in range(x - 6, x + 7):
            e = ((i - x) / 5.2) ** 2 + ((j - y) / 5.6) ** 2
            if e > 1 or not a[j, i, 3]: continue
            r, b = int(a[j, i, 0]), int(a[j, i, 2])
            if r - b > 34 and r > 70 and (e > .55 or r - b > 75): continue
            a[j, i] = 0 if j < y + 2 else (58, 36, 24, 255) if j < y + 4 else (36, 22, 18, 255)
    return a
def body(S):
    """the still part: a pixel opaque in every frame, in the colour most frames agree on"""
    S = np.stack(S).astype(int); op = (S[..., 3] > 0).all(0); d = np.abs(S[:, None, ..., :3] - S[None, ..., :3]).sum(-1).sum(1); k = d.argmin(0)
    b = np.take_along_axis(S, k[None, ..., None], 0)[0]; b[~op] = 0; return b.astype(np.uint8)
def over(a, b, T=70):
    """what a frame shows over the body: the arm, its ropes, the weight"""
    d = np.abs(a[..., :3].astype(int) - b[..., :3].astype(int)).sum(-1); m = (a[..., 3] > 0) & ((b[..., 3] == 0) | (d > T)); m |= N.binary_closing(m, np.ones((3, 3))) & (a[..., 3] > 0)
    L, n = N.label(m, np.ones((3, 3)))
    if n: s = N.sum(m, L, range(1, n + 1)); m &= ~np.isin(L, [i + 1 for i, v in enumerate(s) if v < 12])
    o = a.copy(); o[~m] = 0; return o
flip = lambda a: a[:, ::-1]
def save(name, fr):
    d = f'clips/{name}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    for i, a in enumerate(fr): Image.fromarray(a).save(f'{d}/{i:02d}.png')
CREW = lambda x, y: [dict(fig='man', x=x, y=y)]
# the boulder, cut out of the approved trebuchet's sling, with its own one-pixel line
S0 = raw('cadn')[0][59:70, 104:114].copy(); yy, xx = np.mgrid[:11, :10]; e = ((xx - 4.5) / 4.6) ** 2 + ((yy - 5) / 5.1) ** 2
S0[e > 1.25] = 0; S0[(e > .86) & (e <= 1.25)] = (28, 22, 24, 255); Image.fromarray(S0).save('src/stone.png'); os.makedirs('clips/stone', exist_ok=True); Image.fromarray(S0).save('clips/stone/00.png')
forms, clips = {}, {'stone.fly': dict(dir='clips/stone', ms=100, ox=5, oy=6)}
def book(f, B, arm, loose, full, OX, OY, **o):
    Image.fromarray(flip(B)).save(f'pics/{f}_back.png'); W = B.shape[1]; c = dict(ox=W - OX, oy=OY)
    for n, fr in (('arm', arm), ('loose', loose), ('full', full)): save(f'{n}_{f}', [flip(a) for a in fr]); clips[f'{n}.{f}'] = dict(dir=f'clips/{n}_{f}', ms=1000, **c)
    forms[f] = dict(ox=W - OX, oy=OY, back=f'pics/{f}_back.png', shadow=dict(rx=o.pop('srx', 40), ry=11, dx=2, dy=6), live=[], lights=[], **o)
HOT = lambda a: (a[..., 3] > 0) & (a[..., 0] > 150) & (a[..., 0].astype(int) - a[..., 2] > 95) & (np.mgrid[:160, :160][0] > 82) & (np.mgrid[:160, :160][0] < 101) & (np.mgrid[:160, :160][1] > 84) & (np.mgrid[:160, :160][1] < 113)
def left_of_pole(a, x, y0, y1): a[y0:y1, :x] = 0; return a
# ---- the mangonel ------------------------------------------------------------------------------------------------
CUP = {'1': (99, 75, 79), '2': (101, 77, 80), '3': (98, 75, 78)}          # the bowl when it is down, and the last row the stone shows on
for f in '123':
    dn, up, bk = raw(f'c{f}dn'), raw(f'c{f}up'), raw(f'c{f}bk')
    cl = lambda a: keep_big(left_of_pole(a.copy(), 36, 0, 72))
    dn, up, bk = ([cl(a) for a in S] for S in (dn, up, bk)); arm = bk[:8] + dn[:]; loose = [dn[4], up[3], up[4], up[5], up[6], up[7]] if f != '1' else [dn[4], up[3], up[4], up[5], up[6], up[7]]
    B = body(arm + loose[3:]); x, y, last = CUP[f]; ful = dn[8].copy()
    for j in range(11):
        for i in range(10):
            if S0[j, i, 3] and y - 6 + j <= last: ful[y - 6 + j, x - 5 + i] = S0[j, i]
    book(f, B, [over(a, B) for a in arm], [over(a, B) for a in loose], [over(ful, B)], 64, 109, crew=CREW(-54, 9), cup=[64 - x, y - 109], release=2)
# ---- the trebuchets ------------------------------------------------------------------------------------------------
HAND = {'a': {8: (97, 27), 9: (85, 15), 11: (45, 28)}, 'aa': {7: (92, 27)}, 'ab': {8: (102, 32), 9: (86, 16), 11: (45, 21)}}      # (the ball while the sling whips)
BK = {'a': {4: (105, 67), 5: (123, 66), 6: (130, 62), 7: (123, 67)}, 'aa': {0: (36, 40), 1: (58, 41), 2: (103, 56), 3: (135, 51)}, 'ab': {0: (31, 38), 1: (61, 44), 2: (104, 55), 3: (133, 51)}}
for f in ('a', 'aa', 'ab'):
    dn, up, bk = raw(f'c{f}dn'), raw(f'c{f}up'), raw(f'c{f}bk2'); near = (109, 60); E = []
    for a in dn: near = ball(a, near); E.append(empty(a, near))
    dn = [keep_big(a.copy()) for a in dn]; E = [keep_big(a) for a in E]; near = (109, 60); U = []
    for i, a in enumerate(up):
        c = HAND[f].get(i); 
        if c is None and i < min(HAND[f]): c = near = ball(a, near)
        U.append(biggest(empty(a, c) if c else a.copy()))
    bk = [biggest(empty(a, ball(a, BK[f][i])) if i in BK[f] else a.copy()) for i, a in enumerate(bk)]
    arm = bk[:8] + E[:]; loose = [E[7], U[6]] + ([U[7], U[8], U[9], bk[0]] if f != 'aa' else [U[7], bk[0]])
    B = body(arm + loose[2:]); st = ball(raw(f'c{f}dn')[12], (104, 115))
    o = dict(srx=50, release=2 if f == 'aa' else 3)
    if f == 'ab':          # the brazier's fire is a loop of its own, so it burns whatever the arm does
        fr = []
        for a in raw('cabbk2')[2:9]: q = a.copy(); q[~HOT(a)] = 0; fr.append(flip(q))
        save('fire_ab', fr); clips['fire.ab'] = dict(dir='clips/fire_ab', ms=700, loop=True, ox=160 - 68, oy=141); hot = lambda q: (q.__setitem__(HOT(q), 0), q)[1]
        ov = over; over_ab = lambda a, b: hot(ov(a, b))
    book(f, B, *([[(over_ab if f == 'ab' else over)(a, B) for a in S] for S in (arm, loose)]), [over(dn[12], B)], 68, 141, crew=CREW(-60, 9), cup=[68 - st[0], st[1] - 141], **o)
# ---- the Log Roller ------------------------------------------------------------------------------------------------
for f, r in (('b', 'cbroll_b'), ('ba', 'cbaroll'), ('bb', 'cbbroll')):
    ro, ha = [keep_big(a.copy(), 70) for a in raw(r)], [keep_big(a.copy(), 70) for a in raw(f'c{f}haul')]
    pick = [0, 1, 2, 7, 8] if f == 'b' else [0, 2, 3, 4, 7, 8]
    arm = [ha[i] for i in pick]; loose = [ro[i] for i in ((4, 6, 7, 8, 9, 12) if f != 'ba' else (3, 5, 7, 8, 9, 12))]; loose[-1] = ha[0]
    P = [a for a in raw(r)[:1]][0][44:54, 46:51]   # the flag's pole, which PixelLab took off with the log: put back
    B = body([ha[0], ha[1]] + [ro[12]] * 1 + loose[1:4] + arm[-2:]); B[44:54, 46:51][P[..., 3] > 0] = P[P[..., 3] > 0]
    def cold(o): q = o.astype(int); o[(q[..., 0] > 170) & (q[..., 1] > 120) & (q[..., 2] < 110) & (np.mgrid[:128, :128][0] > 84)] = 0; return keep_big(o, 6)     # (stray sparks low down)
    book(f, B, [cold(over(a, B)) if f == 'bb' else over(a, B) for a in arm], [over(a, B) for a in loose], [over(ha[8], B)], 64, 109, crew=CREW(-60, 9), roller=True, foot=[30, 8])
# ---- the flags: always flying the wind's way ---------------------------------------------------------------------
def tint(a, h):
    """the cloth (blue or orange) onto another colour's own steps, by brightness"""
    a = a.copy(); r, g, b = (a[..., i].astype(int) for i in range(3)); m = (a[..., 3] > 0) & ((b > r + 18) if h[0] else (r > b + 60)) ; v = a[..., :3].max(-1) / 255.
    for i in range(3): a[..., i][m] = np.clip(v[m] * h[1][i], 0, 255)
    return a
def flag(name, src, fl, x0, y0, pole, join, col=None):
    fr = [a.copy() for a in raw(src)[:8]]
    for a in fr: a[(a[..., :3].min(-1) > 200)] = 0           # (a white scrap beside it)
    fr = [biggest(a) for a in fr]; fr = [tint(a, col) if col else a for a in fr]; fr = [flip(a) for a in fr] if fl else fr
    save(name, fr); px = pole - x0; clips[name.replace('flag_', 'flag.')] = dict(dir=f'clips/{name}', ms=900, loop=True, ox=(63 - px) if fl else px, oy=join - y0)
flag('flag_2', 'fl2', False, 30, 24, 38, 47); flag('flag_3', 'fl3', False, 30, 36, 38, 60)
flag('flag_a', 'fla', True, 8, 47, 34, 82); flag('flag_aa', 'fla', True, 8, 47, 34, 76, (True, (190, 192, 198))); flag('flag_ab', 'fla', True, 8, 47, 34, 82, (True, (300, 140, 30)))
flag('flag_b', 'flb', True, 6, 30, 47, 52); flag('flag_ba', 'flb', True, 6, 30, 46, 52, (False, (150, 154, 160))); flag('flag_bb', 'flb', True, 6, 30, 47, 52, (False, (255, 20, 12)))
for f, pole, join, dy, OX, OY, W in (('2', 38, 47, -8, 64, 109, 128), ('3', 38, 60, -8, 64, 109, 128), ('a', 34, 82, 4, 68, 141, 160), ('aa', 34, 76, 4, 68, 141, 160), ('ab', 34, 82, 4, 68, 141, 160), ('b', 47, 52, -8, 64, 109, 128), ('ba', 46, 52, -8, 64, 109, 128), ('bb', 47, 52, -8, 64, 109, 128)):
    forms[f]['live'].append(dict(kind='clip', clip=f'flag.{f}', x=OX - 1 - pole, y=join + dy - OY, wind=True))
# ---- the Comet Sling's brazier and the keg's fuse ----------------------------------------------------------------
forms['ab']['live'].append(dict(kind='clip', clip='fire.ab', x=0, y=0)); forms['ab']['lights'].append(dict(key='torch', x=68 - 99, y=96 - 141, r=24, col='#ff8a30', a=.8)); forms['ab']['brazier'] = [68 - 99, 86 - 141]
forms['bb']['fuse'] = [30 - 64, 85 - 109]
# ---- the Log Roller turned to its bearing ------------------------------------------------------------------------
# Forms "<b|ba|bb>.<0-8>": the bearing folded to the right, up the screen (-90) to down it (90) in steps of 22.5; the left half is
# these mirrored. No log in them: the one log is the game's own (render/logs.js), at the exact bearing, waiting, rolling and hauled.
# The `.b` `.ba` `.bb` forms above stay as the menus' portrait. Man and pile: art px from the anchor, by eye, clear of the low end.
import ramp_guide as G
CELL = {0: (0, 1), 22.5: (0, 2), 45: (0, 3), 67.5: (1, 1), 90: (1, 2), -22.5: (1, 3), -45: (2, 1), -67.5: (2, 2), -90: (2, 3)}; AX, AY = 52, 70; N0, M0 = 176, 40     # (the ramp stands 4 up from the anchor)
MAN = [(-44, 10), (-46, 8), (-48, 6), (-52, 4), (-56, 6), (-60, 2), (-60, -2), (-56, -6), (-46, -8)]
PILE = [(38, 16), (30, 24), (12, 30), (-16, 28), (-32, 22), (-36, 18), (-38, 14), (-36, 10), (38, 2)]
PILES = dict(b=[(17, 92), (28, 92), (50, 102), (56, 107), (56, 115), (50, 117), (45, 121), (38, 121), (15, 111), (15, 94)], ba=[(20, 93), (34, 93), (56, 105), (57, 113), (50, 116), (46, 121), (38, 121), (18, 109), (18, 98)],
  bb=[(18, 94), (22, 91), (32, 93), (35, 98), (44, 98), (45, 95), (52, 95), (57, 98), (57, 113), (47, 116), (46, 123), (36, 123), (33, 118), (22, 117), (18, 113)])
from PIL import ImageDraw
def pile(f):
    a = np.array(Image.open(f'pics/{f}_back.png')); m = Image.new('1', a.shape[1::-1]); ImageDraw.Draw(m).polygon(PILES[f], fill=1); a[~np.array(m)] = 0; a = keep_big(a, 30); ys, xs = np.where(a[..., 3] > 0); return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def lay(c, a, x, y): h, w = a.shape[:2]; m = a[..., 3] > 0; c[y:y + h, x:x + w][m] = a[m]
for f in ('b', 'ba', 'bb'):
    pi = pile(f); iron = f == 'ba'
    for k, d in enumerate(G.ANG):
        sh, q = CELL[d]; R = np.array(Image.open(f"raw/ramp_{'ba' if iron else 'b'}{sh}.png").convert('RGBA')); R = R[(q // 2) * 104:(q // 2) * 104 + 104, (q % 2) * 104:(q % 2) * 104 + 104].copy(); R[R[..., 3] < 128] = 0; R[R[..., 3] > 0, 3] = 255
        R[(G.render(d, iron=iron)[..., 3] == 0) & ~N.binary_dilation(G.render(d, iron=iron)[..., 3] > 0, iterations=2)] = 0; R = keep_big(R, 12)
        cv, fr = np.zeros((N0, N0, 4), np.uint8), np.zeros((N0, N0, 4), np.uint8); ax, ay = AX + M0, AY + M0; px, py = PILE[k]; far = py < (6 if k > 6 else 0); at = (ax + px - pi.shape[1] // 2, ay + py - pi.shape[0] + 1)
        a = np.radians(d); U, P = (np.cos(a), np.sin(a)), (-np.sin(a), np.cos(a)); HW = 24 if iron else 20; sd = 1 if d < -60 else -1; top = G.HT + (13 if sd < 0 else 9)
        fx, fy = round(ax + U[0] * (G.S0 + 2.5) + P[0] * sd * (HW - 1.5)), round(ay - 4 + U[1] * (G.S0 + 2.5) + P[1] * sd * (HW - 1.5) - G.K * top)
        pole = lambda c: [(c[y].__setitem__(slice(fx - 1, fx + 2), (12, 10, 14, 255)), c[y].__setitem__(fx, (70, 56, 44, 255))) for y in range(fy - 11, fy + 1)]          # the flag's pole
        if d >= -10: pole(cv)
        if far: lay(cv, pi, *at)
        lay(cv, R, M0, M0)
        if not far: lay(cv, pi, *at)
        if d < -10:          # the near posts stand before the log
            pole(cv); pole(fr); t = N.binary_dilation(G.render(d, iron=iron, parts=True)); q2 = R.copy(); q2[~t] = 0; lay(fr, q2, M0, M0)
        Image.fromarray(cv).save(f'pics/{f}_{k}_back.png'); Image.fromarray(fr).save(f'pics/{f}_{k}_front.png')
        F = forms[f'{f}.{k}'] = dict(ox=ax, oy=ay, back=f'pics/{f}_{k}_back.png', shadow=dict(rx=36, ry=14, dx=2, dy=4), crew=CREW(*MAN[k]), roller=True, lights=[], live=[dict(kind='clip', clip=f'flag.{f}', x=fx - ax, y=fy - 11 - ay, wind=True, **(dict(layer='front') if d < -10 else {}))])
        if d < -10: F['front'] = f'pics/{f}_{k}_front.png'
        if MAN[k][1] < 0: F['manBack'] = True
# ---- the engineer ------------------------------------------------------------------------------------------------
def man(name, src, order, ms, strip=None, **o):
    fr = [a.copy() for a in raw(src)]
    for i in range(len(fr)):
        a = fr[i]
        if strip: strip(i, a)
        fr[i] = keep_big(a, 14)
    save('man_' + name, fr); clips['man.' + name] = dict(dir='clips/man_' + name, order=order, ms=ms, ox=40, oy=68, **o)
def peg(i, a):
    if i < 7 or i > 12: a[56:, 61:] = 0
def toss(i, a):
    if i >= 11: a[:20, 58:] = 0
man('idle', 'm_idle', list(range(8)), 2600, loop=True); man('strike', 'm_strike', [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 14, 15, 16], 1000, peg, hit=.5)
man('set', 'm_set', list(range(9)), 420); man('wind', 'm_wind', [3, 4, 5, 6, 7, 8, 9, 10], 900, loop=True); man('load', 'm_load2', list(range(17)), 1000, toss, hit=11 / 16, marks=dict(toss=[24, -58]))
json.dump(dict(forms=forms, clips=clips), open('hall.json', 'w'), indent=1)
