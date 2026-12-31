#!/usr/bin/env python3
"""Look C, the Iron General: a hand-made MOCK-UP for the Greenwood's new boss (art/briefs/iron-hobgoblin-r1.md). No PixelLab.
    python3 art/hordes/greenwood/ironhob/c.py      -> c-full.png, c-bare.png (168 x 168, sole on y = 160)
Every part is a mask and a map of whole tones; the heads, hands, badge and wolf mask are pixelled by hand as grids."""
import os
import numpy as np
from PIL import Image
OUT = os.path.dirname(os.path.abspath(__file__)); N = 168; DX = -4
hx = lambda s: [tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) for h in s.split()]
INK = hx('131325')[0]
R = dict(steel=hx('2a2d38 444956 636a78 8a919d b6bcc4 e2e6e8'), skin=hx('2b3420 434d31 656e39 8b943e b0b653'), red=hx('4a0f1c 7d1626 aa1e28 d31f24'),
         leather=hx('2f1c1c 49312b 76513a 9f693b'), bone=hx('7a6248 b89a6c e6d2b0 f8f5e0'), wolf=hx('3a3038 5f5157 8f8082 c4b8ae'), hair=hx('131325 2a2d38 444956 636a78'))
Y, X = np.mgrid[0:N, 0:N].astype(float)

# ---- masks
def smooth(p, n=8):
    p = np.array(p, float); o = []; k = len(p)
    for i in range(k):
        a, b, c, d = p[i-1], p[i], p[(i+1) % k], p[(i+2) % k]
        for t in np.arange(n) / n: o.append(.5 * (2*b + (c-a)*t + (2*a-5*b+4*c-d)*t*t + (3*b-a-3*c+d)*t**3))
    return o
def poly(p, sm=False):
    p = smooth(p) if sm else p; m = np.zeros((N, N), bool); k = len(p)
    for i in range(k):
        (x0, y0), (x1, y1) = p[i], p[(i+1) % k]
        if y0 != y1: m ^= ((y0 > Y) != (y1 > Y)) & (X < (x1-x0) * (Y-y0) / (y1-y0) + x0)
    return m
def limb(pts, ws):
    """a tapered limb: mask, how far across it (-1 lit side .. 1), how far along in px"""
    best = np.full((N, N), 9e9); s = np.zeros((N, N)); al = np.zeros((N, N)); run = 0
    for (x0, y0), (x1, y1), w0, w1 in zip(pts, pts[1:], ws, ws[1:]):
        dx, dy = x1-x0, y1-y0; L = np.hypot(dx, dy); t = np.clip(((X-x0)*dx + (Y-y0)*dy) / L**2, 0, 1)
        px, py = X-x0-t*dx, Y-y0-t*dy; w = w0 + (w1-w0)*t; q = np.hypot(px, py) / w; nr = q < best
        best = np.where(nr, q, best); al = np.where(nr, run + ((X-x0)*dx + (Y-y0)*dy) / L, al)
        nx, ny = -dy/L, dx/L
        if nx*-.6 + ny*-.75 > 0: nx, ny = -nx, -ny
        s = np.where(nr, (px*nx + py*ny) / w, s); run += L
    return best <= 1, s, al
def grow(m): g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; return g
def sh(m, dx, dy): return np.roll(np.roll(m, dy, 0), dx, 1)
# ---- light: upper left, whole tones
def ball(cx, cy, rx, ry):
    a, b = (X-cx)/rx, (Y-cy)/ry; return -.5*a - .62*b + .6*np.sqrt(np.clip(1-a*a-b*b, 0, 1))
def tones(f, *cuts): return np.digitize(f, cuts)
def tidy(k, m):
    for _ in range(2):
        K = np.pad(np.where(m, k, -1), 1, constant_values=-1); nb = np.stack([K[:-2, 1:-1], K[2:, 1:-1], K[1:-1, :-2], K[1:-1, 2:]])
        lone = m & ((nb == k).sum(0) < 1); val = np.where(nb < 0, 99, nb); near = np.take_along_axis(val, abs(val-k).argmin(0)[None], 0)[0]
        k = np.where(lone & (near < 99), near, k)
    return k

class Pic:
    def __init__(s): s.dy = 0; s.c = np.zeros((N, N, 3), np.uint8); s.a = np.zeros((N, N), bool)
    def lay(s, m, k, ramp, ink=INK, clean=True, clip=None):
        if clip is not None: m = m & clip
        k = np.broadcast_to(k, m.shape); src = m; m, k = sh(m, 0, s.dy), sh(k, 0, s.dy)
        if ink is not None: r = grow(m) & ~m; r = r if clip is None else r & clip; s.c[r] = ink; s.a |= r
        P = np.array(R[ramp], np.uint8); k = np.clip(np.broadcast_to(k, m.shape).astype(int), 0, len(P)-1)
        if clean: k = tidy(k, m)
        s.c[m] = P[k][m]; s.a |= m; return src
    def px(s, pts, ramp, k):
        for x, y in pts: y += s.dy; s.c[int(y), int(x)] = R[ramp][k] if ramp else INK; s.a[int(y), int(x)] = True
    def line(s, pts, ramp, k, clip=None):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = int(max(abs(x1-x0), abs(y1-y0), 1))
            for i in range(n+1):
                x, y = int(round(x0+(x1-x0)*i/n)), int(round(y0+(y1-y0)*i/n))
                if clip is None or clip[y, x]: s.px([(x, y)], ramp, k)
    def stamp(s, rows, x, y, leg):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in '. ': continue
                s.c[y+j+s.dy, x+i] = leg[ch]; s.a[y+j+s.dy, x+i] = True
    def save(s, f):
        g = ~s.a & sh(s.a, 1, 0) & sh(s.a, -1, 0) & sh(s.a, 0, 1) & sh(s.a, 0, -1); s.c[g] = INK; s.a |= g   # no pinholes
        o = np.zeros((N, N, 4), np.uint8); o[..., :3] = s.c; o[..., 3] = s.a * 255; o[~s.a] = 0
        Image.fromarray(np.roll(np.roll(o, DX, 1), -1, 0), 'RGBA').save(os.path.join(OUT, f))

# ---- neat overlapping bands: a glint on each upper lip, a dark line where the next one starts
def bands(p, m, al, s, step, off=0, bow=0., ramp='steel', lo=0, clip=None):
    v = al + off + bow*s*s; f = v - np.floor(v/step)*step
    k = tones(-s, -.55, .1, .75) + lo
    k = np.where(f < 1, np.where(s < .35, 3, 2) + (s < -.25) * (s > -.7), k); k = np.where(f >= step-1, 0, k)
    return p.lay(m, k, ramp, clean=False, clip=clip)
def folds(p, m, L, Rt, tab, ramp, y0, y1, wob=0., ink=INK, clip=None):
    """cloth that hangs: L / Rt = its (top, bottom) edges, tab = [(where across 0..1, tone)]"""
    t = np.clip((Y-y0)/(y1-y0), 0, 1); a = L[0]+(L[1]-L[0])*t; b = Rt[0]+(Rt[1]-Rt[0])*t; u = (X-a)/(b-a) + wob*np.sin(Y/7.)
    k = np.zeros((N, N), int)
    for w, tone in tab: k = np.where(u >= w, tone, k)
    return p.lay(m, k, ramp, ink, clip=clip)

LEG = {'0': INK, 'y': hx('ebe21b')[0], 'o': hx('f09a30')[0]}
for ch, r, k in [('1', 'skin', 0), ('2', 'skin', 1), ('3', 'skin', 2), ('4', 'skin', 3), ('5', 'skin', 4), ('a', 'steel', 0), ('b', 'steel', 1), ('c', 'steel', 2), ('d', 'steel', 3), ('e', 'steel', 4), ('f', 'steel', 5),
                 ('p', 'bone', 0), ('q', 'bone', 1), ('r', 'bone', 2), ('s', 'bone', 3), ('u', 'red', 0), ('v', 'red', 1), ('w', 'red', 2), ('x', 'red', 3),
                 ('g', 'wolf', 0), ('h', 'wolf', 1), ('i', 'wolf', 2), ('j', 'wolf', 3), ('l', 'leather', 1), ('m', 'leather', 2), ('n', 'leather', 3)]: LEG[ch] = R[r][k]
def steely(rows): return [r.translate(str.maketrans('12345', 'abcde')) for r in rows]

# the hard proud face, turned a little toward us: near eye, a long broken nose, the far eye, a shut mouth
FACE = [
 '0455554443220',
 '0455555544320',
 '0344555554430',
 '0444445554430',
 '0554444455440',
 '0255443545300',
 '0100003500010',
 '030yo044y010.',
 '0332234550120',
 '0445334552330',
 '0544415541430',
 '0454412221330',
 '0234434432320',
 '02s000000s020',
 '02r34443r320.',
 '.02455544320.',
 '.0234443320..',
 '..02333220...',
 '...000000....']
# the same face with the iron off it: teeth bared, an old cut down the cheek
SNARL = FACE[:8] + [
 '0r32234550120',
 '04r5334552330',
 '054r415541430',
 '0452400203330',
 '0s31000001s20',
 '0s0srsrsr0s20',
 '0r0uvvvvu0r0.',
 '.040rsrsr040.',
 '.02400000320.',
 '..024443320..',
 '...0000000...']
FIST = [
 '...000000..',
 '..04544330.',
 '.0454433220',
 '.0444333220',
 '.0343323210',
 '.0451440310',
 '.0341330210',
 '.0230220110',
 '..00000000.']
PALM = [
 '...0000000...',
 '..045544330..',
 '.04554443320.',
 '.04444433320.',
 '0344333332210',
 '0451451441310',
 '0341441431310',
 '0341341331210',
 '0230230220110',
 '.00.00.00.00.']
BADGE = [
 '0...........0',
 'q0.........0q',
 'rq00.....00qr',
 '0rrq00000qrr0',
 '.00qrsssrq00.',
 '...0ssssr0...',
 '..0r00s00r0..',
 '..0r00s00q0..',
 '...0rs0rq0...',
 '....0srq0....',
 '....0q0q0....',
 '.....0.0.....']

def boot(p, x, y, far, iron=True):
    """sole on y; toe to the right"""
    m = poly([(x-6, y-13), (x+6, y-13), (x+6, y-7), (x+11, y-5), (x+13.5, y-1.6), (x+13, y+.6), (x-6.5, y+.6), (x-7, y-4)], False)
    k = tones(ball(x+1, y-7, 11, 9), -.05, .45, .85)
    p.lay(m, k, 'steel' if iron else 'leather')
    rp = 'steel' if iron else 'leather'
    if iron:
        for a in (3, 7): p.line([(x+a, y-7+(a > 5)), (x+a+2, y-4), (x+a+1, y-1)], rp, 0, m); p.line([(x+a+1, y-7+(a > 5)), (x+a+3, y-4)], rp, 4 if a == 7 and not far else 3, m)
    p.line([(x-6, y), (x+12, y)], rp, 0, m)
def leg(p, hip, knee, ank, far, bare, greave=True):
    m, s, al = limb([hip, knee], [8.5, 6.5]); p.lay(m, tones(-s, -.35, .3, .8) - (1 if far else 0), 'leather')
    boot(p, ank[0], 160, far, greave or not bare)
    m, s, al = limb([(knee[0], knee[1]+2), (ank[0]-.3, ank[1]-3)], [6.6, 6.2]); m &= Y > knee[1]
    if greave: bands(p, m, al, s, 5, 0, 1.5, clip=Y < 156)
    else:
        m = poly([(knee[0]-6, knee[1]+3), (knee[0]+6, knee[1]+3), (ank[0]+7, 150), (ank[0]-7, 150)]); p.lay(m, tones(-s, -.4, .35), 'leather')
        for q in (144, 149): p.line([(ank[0]-7, q-1), (ank[0], q+1), (ank[0]+7, q-1)], 'leather', 3, m); p.line([(ank[0]-7, q), (ank[0], q+2), (ank[0]+7, q)], 'leather', 0, m)
    if greave:
        kx, ky = knee; m = poly([(kx-6.5, ky-4), (kx, ky-6.5), (kx+6.5, ky-4), (kx+7, ky+2), (kx, ky+6.5), (kx-7, ky+2)], True)
        p.lay(m, tones(ball(kx, ky, 8, 7.5), .1, .5, .85) , 'steel'); p.px([(kx-2, ky-3), (kx-3, ky-2), (kx-2, ky-2)], 'steel', 4)

def sword(p, x):
    b = poly([(x-4.6, 117), (x+5.6, 117), (x+4.6, 148), (x+.5, 161-p.dy), (x-3.6, 148)]); k = np.where(~sh(b, 1, 0), 5, np.where(X < x-.9, 4, np.where(X < x+1.9, 1, np.where(sh(b, -1, 0), 3, 2))))
    k = np.where((abs(X-x-.4) < 1.6) & (Y > 146), 3, k); k = np.where((X-x < 1) & (Y > 150), 4, k)
    p.lay(b, k, 'steel', clean=False)
    p.px([(x+5, 131), (x+5, 132), (x+4, 131)], None, 0); p.px([(x-4, 139), (x-4, 140), (x-3, 139)], None, 0)
    m, s, al = limb([(x+.5, 104), (x+.5, 116)], [2.6, 2.4]); p.lay(m, np.where(((Y+X*.5) % 4) < 1.3, 0, np.where(X < x+1, 3, 2)), 'leather', clean=False)
    g = poly([(x-10, 109), (x-7, 113), (x-3, 114), (x+4, 114), (x+8, 113), (x+11, 109), (x+11, 114), (x+7, 119), (x+.5, 121), (x-6, 119), (x-10, 114)])   # iron horns, not a cross
    p.lay(g, tones(-(Y-115)/5 - (X-x)/16, -.55, .1, .7) + 0, 'steel'); p.px([(x, 116), (x+1, 116), (x, 117), (x+1, 117)], 'red', 3); p.px([(x+1, 117)], 'red', 2)

def cloak(p):
    m = poly([(62, 90), (104, 90), (109, 112), (113, 140), (111, 151), (106, 147), (101, 153), (95, 148), (88, 154), (80, 149), (72, 155), (64, 150), (58, 156), (52, 151), (45, 155), (41, 148), (45, 128), (52, 106)])
    folds(p, m, (56, 40), (106, 116), [(-1, 1), (.03, 2), (.07, 1), (.16, 0), (.21, 1), (.27, 2), (.31, 1), (.35, 0), (.62, 0), (.8, 1), (.86, 0), (.93, 1), (.97, 0)], 'red', 90, 155, .008)

def armor_arm_far(p):
    m, s, al = limb([(105, 96), (114, 113)], [7, 5.6]); bands(p, m, al, s, 5, 1, 1.5)
    m, s, al = limb([(114, 113), (123, 105)], [5.6, 4.8]); bands(p, m, al, s, 5, 0, 1)
    m = poly([(110, 109), (116, 108), (119, 113), (116, 119), (110, 117)], True); p.lay(m, tones(ball(114, 113, 6, 6), .1, .5, .85), 'steel')
def armor_arm_near(p):
    m, s, al = limb([(58, 98), (47, 115)], [7, 5.8]); bands(p, m, al, s, 5, 1, 1.5)
    m, s, al = limb([(47, 115), (62, 122)], [5.8, 5]); bands(p, m, al, s, 5, 2, 1)
    m = poly([(41, 112), (46, 109), (51, 112), (50, 118), (45, 120), (41, 117)], True); p.lay(m, tones(ball(46, 114.5, 6, 6), -.05, .35, .75)+0, 'steel')
def pauldron(p, cx, cy, rx, n, far):
    """overlapping lames, the top one last"""
    for i in reversed(range(n)):
        y = cy + i*5; r = rx + i*.3; m = (((X-cx)/r)**2 + ((Y-y)/11.)**2 <= 1) & (Y < y + 5.5 - 3.5*((X-cx)/r)**2)
        k = tones(ball(cx, y, r*1.05, 12), .0, .42, .88); low = m & ~sh(m, 0, -1); k = np.where(low, 0, k); lip = m & ~low & sh(low, 0, -1); k = np.where(lip, np.where(X < cx+rx*.3, 3, 2), k)
        p.lay(m, k, 'steel', clean=False)
        for q in (-.62, .55): p.px([(cx+q*rx, y+1)], 'steel', 4 if q < 0 else 3)

def cuirass(p):
    m = poly([(66, 89), (103, 89), (108, 97), (106, 108), (102, 119), (72, 119), (67, 108), (62, 97)], True)
    c = 84; v = Y + 3.2*((X-c)/20)**2*-1; k = tones(ball(80, 100, 25, 22), .0, .4, .85)
    f = (v-103) % 5; b = v > 103; k = np.where(b & (f < 1), np.where(X < 78, 4, np.where(X < 95, 3, 2)), k); k = np.where(b & (f >= 4), 0, k)
    p.lay(m, k, 'steel', clean=False)
def tassets(p):
    for c, w, y0 in ((98, 8.5, 120), (71, 9, 120)):
        for i in reversed(range(3)):
            y = y0 + i*4.5; ww = w + i*.7; m = (abs(X-c+(i*.5 if c < 80 else -i*.4)) < ww) & (Y > y-3) & (Y < y + 6 - 2.5*((X-c)/ww)**2)
            k = tones(-(X-c)/ww, -.5, .15, .8); low = m & ~sh(m, 0, -1); k = np.where(low, np.where(X < c, 4, 3), k)
            p.lay(m, k, 'steel', clean=False); p.px([(c-ww*.6, y+1)], 'steel', 4)
def tabard(p):
    m = poly([(74, 92), (98, 92), (97, 104), (95, 119), (76, 119), (75, 104)])
    folds(p, m, (74, 76), (98, 95), [(-1, 2), (.14, 3), (.24, 2), (.32, 3), (.5, 2), (.56, 3), (.66, 2), (.88, 1)], 'red', 92, 119)
    p.dy = 0; low = poly([(75, 119), (96, 119), (99, 134), (101, 148), (97, 145), (94, 151), (89, 147), (85, 153), (81, 147), (76, 150), (73, 145), (74, 132)])
    folds(p, low, (75, 72), (96, 101), [(-1, 1), (.06, 3), (.13, 2), (.18, 3), (.23, 2), (.28, 0), (.33, 2), (.39, 3), (.47, 2), (.52, 3), (.62, 2), (.69, 1), (.74, 0), (.79, 2), (.92, 1)], 'red', 119, 150, .012)
    for q in (0, 1):   # a bone-pale border, neat as a drill
        mm = (m if q == 0 else low); p.dy = 2 if q == 0 else 0; e = mm & ~(sh(mm, 1, 0) & sh(mm, -1, 0)); e &= (Y > 93)
        p.lay(e, np.where(X < 86, 1, 0), 'bone', None, clean=False)
def belt(p, bare):
    m = poly([(67, 116), (85, 118.5), (102, 116), (103, 121), (85, 124), (66, 121)]); p.lay(m, np.where(sh(m, 0, 1) & sh(m, 0, -1), tones(-(X-84)/18, -.4, .3)+1, np.where(sh(m, 0, 1), 0, 3)), 'leather', clean=False)
    b = poly([(80, 116), (90, 116), (91.5, 121), (85.5, 126), (79.5, 121)]); p.lay(b, tones(ball(85, 120, 7, 6), .1, .5, .8)+2, 'steel'); p.px([(85, 120), (86, 120), (85, 121), (86, 121)], 'red', 2)
    for x in (71, 75, 96, 100): p.px([(x, 119)], 'steel', 4)

WOLF = [
 '.00........00.',
 '0jj0......0hh0',
 '0jgj000000hgh0',
 '0jggjjjjjiggh0',
 '0jjjjjjjiiiih0',
 '.0j000ji000h0.',
 '.0jj00ji00hh0.',
 '.00jjjjiihh00.',
 '...0jjjiih0...',
 '...0jjjiih0...',
 '...0jjjiih0...',
 '....0j000h0...',
 '....0s00s0....',
 '.....0..0.....']
def tier(p, top, hem, amp, step, lit, dark=0):
    """one ragged layer of fur: top edge points, hem points, locks of `amp` every `step` px"""
    x0, x1 = hem[0][0], hem[-1][0]; hx_, hy_ = [q[0] for q in hem], [q[1] for q in hem]; low = []; x = x0; i = 0
    while x < x1:
        t = (x-x0)/(x1-x0); lean = (t-.62)*2.6; a = amp*(1, .7, .9, .6)[i % 4]
        low += [(x, np.interp(x, hx_, hy_)), (x+step*.45+lean, np.interp(x, hx_, hy_)+a)]; x += step*(1, .85, 1.15)[i % 3]; i += 1
    m = poly(top + [(x1, hy_[-1])] + low[::-1]); d = np.interp(X, hx_, hy_) - Y
    k = tones(lit, .36, .86)+1 - dark; k = np.where(d < -amp*.5, k-1, k); p.lay(m, np.clip(k, 0, 3), 'wolf', None)
    m = sh(m, 0, p.dy); e = grow(m) & ~m; low_ = sh(m, 0, 1) & e; side = e & ~low_; p.c[e & p.a] = R['wolf'][0]; o = e & ~p.a; p.c[o] = INK; p.a |= o; return m
def pelt(p):
    """a wolf's hide in ragged layers, its mask hung on the near shoulder"""
    f = ball(98, 98, 24, 20); n = ball(64, 100, 30, 21)
    p.lay(poly([(93, 88), (102, 84), (111, 87), (116, 93), (117, 99), (106, 100), (95, 97)], True), 1, 'wolf')
    tier(p, [(92, 88), (102, 84), (111, 87), (116, 92)], [(94, 95), (105, 99), (117.5, 99)], 6, 5.5, f, 1)
    tier(p, [(90, 86), (100, 83), (108, 85), (112, 88)], [(92, 91), (102, 93), (113, 92)], 5, 5, f, 0)
    p.lay(poly([(86, 90), (76, 83), (62, 84), (52, 90), (48, 97), (56, 101), (70, 98), (84, 93)], True), 2, 'wolf')
    tier(p, [(46, 94), (53, 88), (66, 85), (80, 88), (88, 92)], [(45, 97), (56, 102), (70, 98), (82, 92), (90, 91)], 6, 6, n, 0)
    tier(p, [(48, 92), (54, 87), (66, 83), (80, 86), (88, 88)], [(48, 93), (58, 97), (72, 95), (88, 89)], 5, 5.5, n, 0)
    tier(p, [(56, 87), (66, 82), (76, 82), (88, 86)], [(55, 89), (66, 92), (78, 91), (89, 88)], 5, 5, n, 0)
    p.stamp(WOLF, 50, 89, LEG)
def neck_iron(p):
    m = poly([(76, 84), (99, 84), (97, 91), (87, 95), (77, 91)], True); p.lay(m, tones(ball(85, 88, 14, 8), .1, .5, .9), 'steel')

HX, HY = 82, 72    # top left of the face grid
def horn(p, pts, ws):
    m, s, al = limb(pts, ws); L = al.max() if not m.any() else al[m].max(); k = tones(-s, -.35, .2) + (al > L*.55); k = np.where((al < L*.6) & ((al % 4) < 1), 0, k)
    p.lay(m, k, 'bone', clean=False)
def helm(p):
    horn(p, [(98, 72), (106, 70), (109, 64), (106, 58)], [2.8, 2.8, 2.1, .8])
    m = poly([(94, 66), (92, 60), (86, 57), (79, 57), (72, 61), (67, 68), (66, 76), (68, 84), (72, 88), (76, 80), (79, 71)])   # the crest, brow to nape
    a = np.arctan2(Y-76, X-86); q = np.floor(a*8) % 3; k = np.where(q == 0, 1, np.where(q == 1, 2, 3)); k = np.where(np.hypot(X-86, Y-76) < 13, 1, k); k = np.where((Y > 78), np.minimum(k, 2), k)
    p.lay(m, k, 'red')
    p.lay(poly([(77, 74), (96, 74), (96, 86), (93, 91), (84, 91), (79, 88), (76, 82)]), 0, 'hair')
    p.stamp(FACE, HX, HY, LEG)
    m = poly([(76, 76), (77, 70), (81, 66), (87, 64.5), (92, 66), (95, 70), (95, 74)], True) & (Y < 76); p.lay(m, tones(ball(84, 71, 10, 8), .0, .4, .8), 'steel'); p.px([(82, 67), (83, 67), (81, 68)], 'steel', 4)
    b = poly([(76, 71), (88, 74), (96, 70), (96.5, 73.5), (89, 77), (76, 75)]); p.lay(b, np.where(sh(b, 0, 1), np.where(X < 87, 2, 1), np.where(X < 87, 5, 4)), 'steel', clean=False)
    g = poly([(76, 75), (81, 76), (82, 82), (81, 86), (85, 92), (80, 91), (75.6, 86)]); p.lay(g, np.where(sh(g, 1, 0), np.where(X < 80, 2, 1), 4), 'steel', clean=False)
    g = poly([(95, 74), (97.6, 74), (97.6, 84), (95, 90), (94, 89), (95.4, 84)]); p.lay(g, 1, 'steel')
    horn(p, [(77, 73), (69, 71), (65, 64), (68, 56)], [3.6, 3.4, 2.5, .8])
    m = poly([(75, 69), (79, 69), (80, 76), (76, 77)], True); p.lay(m, np.where(X+Y < 148, 3, 1), 'steel')
def full():
    p = Pic(); cloak(p); p.dy = 2; armor_arm_far(p); p.dy = 0
    leg(p, (95, 122), (98, 137), (98, 152), True, False); leg(p, (74, 122), (71, 138), (69, 152), False, False)
    p.dy = 2; cuirass(p); p.dy = 0; tassets(p); p.dy = 2; tabard(p); p.dy = 0; p.stamp(BADGE, 80, 103, LEG); belt(p, False)
    p.dy = 2; pauldron(p, 107, 95, 9.5, 3, True); armor_arm_near(p); pauldron(p, 58, 96, 12.5, 3, False); p.stamp(steely(FIST), 60, 117, LEG)
    neck_iron(p); pelt(p); p.dy = 4; helm(p); p.dy = 2; sword(p, 124); p.stamp(steely(PALM), 118, 96, LEG); return p

# ---- the last stage: the same man, the iron gone
def muscle(p, m, k, ink=INK): return p.lay(m, k, 'skin', ink)
def bulge(p, cx, cy, rx, ry, base=1, clip=None, ink=None, cuts=(-.1, .3, .72)):
    m = ((X-cx)/rx)**2+((Y-cy)/ry)**2 <= 1; m = m if clip is None else m & clip; return muscle(p, m, tones(ball(cx, cy, rx, ry), *cuts)+base, ink)
def scar(p, pts): p.line([(x+1, y+1) for x, y in pts], 'skin', 1); p.line(pts, 'bone', 1)
def topknot(p):
    for pts, w, k in (([(77, 70), (68, 75), (62, 86), (53, 96), (45, 99)], [3, 4, 4, 3, .8], 1), ([(77, 70), (69, 77), (65, 89), (58, 101), (51, 108)], [3, 4, 4, 3, .8], 2), ([(78, 71), (71, 80), (69, 91), (65, 102), (61, 111)], [3, 3.6, 3.4, 2.6, .8], 1)):
        m, s, al = limb(pts, w); p.lay(m, np.where(s < -.35, k, np.where((s > .1) & (s < .45), 1, 0)), 'hair')
def bare_head(p):
    e = poly([(83, 79), (76, 75), (70, 73), (73, 80), (81, 87)]); 
    m = poly([(79, 76), (80, 72), (86, 70), (91, 71), (92, 74), (91, 80), (84, 90), (79, 87)], True); muscle(p, m, np.where(X < 82, 1, 2))
    p.stamp(SNARL, HX, HY, LEG); p.lay(e, np.where(Y-73.5 < (X-70)*.42, 4, np.where((Y-73.5 > (X-70)*.62) & (Y-73.5 < (X-70)*.95) & (X > 74), 1, 3)), 'skin', clean=False)
    m = poly([(80, 75), (81, 70), (86, 66), (92, 66.5), (95, 70), (91, 71), (89, 73), (86, 71.5), (83, 75)], True); p.lay(m, np.where((X*.8+Y) % 4 < 1.3, 2, 1), 'hair')
    m = poly([(74, 63), (80, 60), (85, 64), (83, 69), (77, 71), (73, 68)], True); p.lay(m, np.where((X+Y*1.4) % 5 < 1.6, 3, np.where(X+Y < 147, 2, 1)), 'hair')
    p.lay(poly([(75, 69), (81, 67), (83, 70), (77, 73)]), np.where(X < 79, 3, 1), 'bone', clean=False)
def rags(p):
    low = poly([(74, 119), (97, 119), (99, 129), (98, 141), (95, 135), (93, 146), (90, 140), (88, 130), (86, 143), (82, 137), (80, 148), (77, 139), (74, 142), (72, 130)])
    folds(p, low, (74, 71), (97, 101), [(-1, 1), (.06, 3), (.13, 2), (.18, 3), (.23, 2), (.28, 0), (.33, 2), (.39, 3), (.47, 2), (.52, 3), (.62, 2), (.69, 1), (.74, 0), (.79, 2), (.84, 3), (.89, 2), (.95, 1)], 'red', 119, 150, .012)
def bare():
    p = Pic(); p.dy = 4; topknot(p); p.dy = 2
    m, s, al = limb([(106, 98), (114, 113)], [7.4, 5.2]); muscle(p, m, tones(-s, -.3, .35, .8)); m, s, al = limb([(114, 113), (123, 105)], [5.4, 4]); muscle(p, m, tones(-s, -.4, .2, .75)+1)
    p.dy = 0; leg(p, (95, 122), (98, 137), (98, 152), True, True, False); leg(p, (74, 122), (71, 138), (69, 152), False, True, True)
    p.dy = 2; t = poly([(66, 90), (76, 86), (100, 86), (108, 92), (109, 101), (105, 110), (102, 121), (72, 121), (69, 110), (62, 98)], True) & (Y < 118); muscle(p, t, np.where(X > 101, 1, 2))
    muscle(p, poly([(72, 90), (79, 84), (98, 84), (105, 91), (96, 95), (87, 93), (78, 95)], True) & t, np.where(X < 84, 3, np.where(X < 96, 2, 1)), None)
    bulge(p, 76, 100, 12, 8, 1, t); bulge(p, 97, 100, 10, 8, 1, t, None, (0, .4, .8))
    p.line([(66, 105), (70, 108), (78, 108), (84, 106), (87, 103)], 'skin', 0, t); p.line([(88, 103), (91, 107), (98, 108), (104, 105)], 'skin', 0, t); p.line([(87, 95), (87, 103)], 'skin', 0, t)
    for y, w in ((110, 6), (115, 5)): bulge(p, 83, y+1, w, 2.8, 2, t, None, (.1, .6)); bulge(p, 92, y+1, w-1, 2.8, 1, t, None, (.1, .6))
    p.line([(87, 107), (88, 119)], 'skin', 0, t)
    for x in (73, 100): p.line([(x, 110), (x+2, 113), (x+3, 118)], 'skin', 1, t)
    scar(p, [(72, 95), (75, 99), (76, 103)]); scar(p, [(91, 110), (95, 113), (97, 116)])
    p.dy = 0; rags(p); belt(p, True); p.dy = 2
    m, s, al = limb([(58, 99), (47, 115)], [7.4, 5.8]); muscle(p, m, tones(-s, -.3, .35, .8)+1); m, s, al = limb([(47, 115), (53, 118), (63, 122)], [5.6, 6, 3.8]); muscle(p, m, tones(-s, -.4, .2, .75)+1)
    w = m & (al > 5.5) & (al < 13.5); p.lay(w, np.where((al < 6.7) | (al > 12.3), 3, np.where(s < 0, 2, 1)), 'leather', clean=False); p.px([(53, 116), (57, 118)], 'steel', 4)
    m = poly([(66, 89), (69, 95), (66, 104), (59, 109), (51, 107), (48, 100), (50, 92), (57, 87.5)], True); muscle(p, m, tones(ball(58, 97, 11, 11), -.02, .36, .8)+1)
    for q in ([(52, 103), (55, 106), (55, 108)], [(63, 91), (65, 96), (62, 102)]): p.line(q, 'skin', 1, m)
    p.stamp(FIST, 60, 117, LEG)
    st, s, al = limb([(103, 87), (88, 102), (71, 117)], [1.9]*3); st &= t & (Y < 114)
    r = poly([(93, 93), (104, 88), (106, 96), (105, 103), (102, 99), (100, 109), (97, 103), (95, 106), (92, 98)]); folds(p, r, (92, 93), (105, 107), [(-1, 1), (.1, 3), (.2, 2), (.32, 3), (.42, 2), (.5, 3), (.6, 1), (.7, 0), (.78, 2), (.9, 3)], 'red', 90, 108)   # a rag of the tabard still caught under the strap
    p.lay(st, np.where(s < .1, 3, 1), 'leather', clean=False)
    for x, y in ((97, 93), (81, 108)): p.px([(x, y), (x+1, y)], 'steel', 4)
    p.dy = 4; bare_head(p); p.dy = 2; sword(p, 124); p.stamp(PALM, 118, 96, LEG); return p

if __name__ == '__main__': full().save('c-full.png'); bare().save('c-bare.png')
