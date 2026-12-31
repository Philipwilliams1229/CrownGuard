#!/usr/bin/env python3
"""Look D, the Iron King: a hand-made MOCK-UP, round 2 (art/briefs/iron-hobgoblin-r1.md, "Round 2"). No PixelLab.
    python3 art/hordes/greenwood/ironhob/d.py     -> d-full.png (168 x 168, sole on y = 160), and prints his widths
Colours are the Warchief's own (frames/hobgoblin-big/stills/W_se.png); head, hands, skulls and clasp are pixelled by hand as grids."""
import os
import numpy as np
from PIL import Image
OUT = os.path.dirname(os.path.abspath(__file__)); N = 168
hx = lambda s: [tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) for h in s.split()]
INK = hx('050304')[0]
R = dict(iron=hx('1a1a24 2b2c35 444755 5f6472 878c93 b6babd f7f8f7'), blade=hx('444755 696d74 878c93 b6babd d2d9da f7f8f7'), gold=hx('4a2a14 7a4f1c bb8c32 e3a01e eeb633 ffd848'),
         skin=hx('2f2910 463e14 6c631a 83741c ad9822 c2ac27'), red=hx('27030d 3d0b19 63081e 8d0c22 b81422 d31f24'), brown=hx('281423 41201a 5c312d 7a4831 9f693b c8904d'),
         horn=hx('3b1d2c 5c312d 864d2f b98447 d9a75f f0cf95'), hair=hx('3d3534 665f59 9d917c c7ba9f eaddbd'), bone=hx('665f59 9d917c d8cbae f3e7cc'))
Y, X = np.mgrid[0:N, 0:N].astype(float)
def smooth(p, n=8):
    p = np.array(p, float); o = []; k = len(p)
    for i in range(k):
        a, b, c, d = p[i-1], p[i], p[(i+1) % k], p[(i+2) % k]
        for t in np.arange(n)/n: o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o
def poly(p, sm=False):
    p = smooth(p) if sm else p; m = np.zeros((N, N), bool); k = len(p)
    for i in range(k):
        (x0, y0), (x1, y1) = p[i], p[(i+1) % k]
        if y0 != y1: m ^= ((y0 > Y) != (y1 > Y)) & (X < (x1-x0)*(Y-y0)/(y1-y0)+x0)
    return m
def limb(pts, ws):
    """mask, across (-1 the lit side .. 1), along in px"""
    best = np.full((N, N), 9e9); s = np.zeros((N, N)); al = np.zeros((N, N)); run = 0
    for (x0, y0), (x1, y1), w0, w1 in zip(pts, pts[1:], ws, ws[1:]):
        dx, dy = x1-x0, y1-y0; L = np.hypot(dx, dy); t = np.clip(((X-x0)*dx+(Y-y0)*dy)/L**2, 0, 1)
        px, py = X-x0-t*dx, Y-y0-t*dy; w = w0+(w1-w0)*t; q = np.hypot(px, py)/w; nr = q < best; best = np.where(nr, q, best)
        nx, ny = -dy/L, dx/L
        if nx*-.6+ny*-.75 > 0: nx, ny = -nx, -ny
        s = np.where(nr, (px*nx+py*ny)/w, s); al = np.where(nr, run+((X-x0)*dx+(Y-y0)*dy)/L, al); run += L
    return best <= 1, s, al
def sh(m, dx, dy): return np.roll(np.roll(m, dy, 0), dx, 1)
def grow(m): return m | sh(m, 1, 0) | sh(m, -1, 0) | sh(m, 0, 1) | sh(m, 0, -1)
def ball(cx, cy, rx, ry): a, b = (X-cx)/rx, (Y-cy)/ry; return -.5*a-.62*b+.6*np.sqrt(np.clip(1-a*a-b*b, 0, 1))
def noise(sx, sy, seed):
    f = lambda a, b: (lambda v: v-np.floor(v))(np.sin(a*127.1+b*311.7+seed*74.7)*43758.5453)
    gx, gy = X/sx+50, Y/sy+50; i, j = np.floor(gx), np.floor(gy); u, v = gx-i, gy-j
    return (f(i, j)*(1-u)+f(i+1, j)*u)*(1-v)+(f(i, j+1)*(1-u)+f(i+1, j+1)*u)*v-.5
def tidy(k, m):
    for _ in range(2):
        K = np.pad(np.where(m, k, -1), 1, constant_values=-1); nb = np.stack([K[:-2, 1:-1], K[2:, 1:-1], K[1:-1, :-2], K[1:-1, 2:]])
        lone = m & ((nb == k).sum(0) < 1); val = np.where(nb < 0, 99, nb); near = np.take_along_axis(val, abs(val-k).argmin(0)[None], 0)[0]; k = np.where(lone & (near < 99), near, k)
    return k
LEG = {'0': INK, 'O': hx('ff9a14')[0], 'Y': hx('ffd848')[0], 'R': hx('d31f24')[0], 'r': hx('8d0c22')[0]}
for ch, r in (('abcdefg', 'iron'), ('pqstuv', 'gold'), ('123456', 'skin'), ('hijkl', 'hair'), ('WXyz', 'bone'), ('ABCDEF', 'brown')):
    for i, c in enumerate(ch): LEG[c] = R[r][i]

class Pic:
    def __init__(s): s.c = np.zeros((N, N, 3), np.uint8); s.a = np.zeros((N, N), bool); s.body = np.zeros((N, N), bool); s.on = True
    def lay(s, m, k, ramp, ink=True, clean=True):
        if ink: r = grow(m) & ~m; s.c[r] = INK; s.a |= r; s.body |= r & s.on
        q = np.array(R[ramp], float); P = np.zeros((2*len(q)-1, 3), np.uint8); P[::2] = q; P[1::2] = (q[1:]+q[:-1])/2   # half tones between, as rich as the Warchief's
        k = np.clip(np.broadcast_to(np.floor(np.asarray(k, float)*2), m.shape).astype(int), 0, len(P)-1); k = tidy(k, m) if clean else k
        s.c[m] = P[k][m]; s.a |= m; s.body |= m & s.on; return m
    def px(s, pts, ramp, k):
        for x, y in pts: s.c[int(y), int(x)] = R[ramp][k] if ramp else INK; s.a[int(y), int(x)] = True
    def line(s, pts, ramp, k, clip=None):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = int(max(abs(x1-x0), abs(y1-y0), 1))
            for i in range(n+1):
                x, y = int(round(x0+(x1-x0)*i/n)), int(round(y0+(y1-y0)*i/n))
                if clip is None or clip[y, x]: s.px([(x, y)], ramp, k)
    def stamp(s, rows, x, y):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch != '.': s.c[y+j, x+i] = LEG[ch]; s.a[y+j, x+i] = True; s.body[y+j, x+i] |= s.on

def rim(p, m, ramp='gold', top=False):
    """a worked edge, two tones, along the lower (or upper) lip of a plate"""
    e = m & ~sh(m, 0, 1 if top else -1); cx = X[m].mean(); p.c[e] = np.where((X < cx)[..., None], R[ramp][4], R[ramp][2])[e]
def mail(p, m, lit):
    row = np.floor(Y/2); f = (X+row*2) % 4; k = np.where(f < 2, 1, 0)+np.where((f < 2) & (Y % 2 < 1), 1, 0)+np.where(lit > .45, 1, 0); return p.lay(m, k, 'iron', clean=False)
def cloth(p, m, L, Rt, y0, y1, tab, wob=.012, ink=True):
    t = np.clip((Y-y0)/(y1-y0), 0, 1); a = L[0]+(L[1]-L[0])*t; b = Rt[0]+(Rt[1]-Rt[0])*t; u = (X-a)/(b-a)+wob*np.sin(Y/6.); k = np.zeros((N, N))
    for w, tone in tab: k = np.where(u >= w, tone, k)
    return p.lay(m, k, 'red', ink)

HEAD = [
 '.....000000.....',
 '...00deeddc00...',
 '..0deudfudddu0..',
 '.0dsuvtuvutuvt0.',
 '.0tuuuvuRtuuts0.',
 '.0qstttsrsstrq0.',
 '.0ced2344324430.',
 '.0ceb200OY25000.',
 '.0ceb3543256130.',
 '.0bdb4554256410.',
 '.0bdb3443245520.',
 '.0bca34ij1112i0.',
 '..0ba3jkkjjkj0..',
 '..0a2jky0000y0..',
 '..00hijkkjji0...',
 '....0hijkji0....',
 '.....000000.....']
HAND = [   # the near fist round the grip
 '..0000..',
 '.045530.',
 '04566430',
 '04554320',
 '03402310',
 '.0230120',
 '..00000.']
FARHAND = ['.00000.', '0456530', '0545420', '0434310', '.00000.']

def leg(p, hip, knee, ank, far):
    d = 1 if far else 0; n = noise(3, 3, 5+d)*.5
    m, s, al = limb([hip, knee], [5.4, 4.6]); p.lay(m, (-s+n)*2.1+2.3-d, 'brown')
    for q in (5, 9): e = m & (abs(al-q) < .6); p.c[e] = R['brown'][0]
    x, y = ank
    b = poly([(x-4.6, 151), (x+3.6, 151), (x+4.6, 154), (x+7.6, 156.4), (x+9.6, 159), (x+9.4, 160.5), (x-5, 160.5), (x-5.4, 156)]) if far else poly([(x-4.6, 151), (x+4, 151), (x+4.8, 154.4), (x+7.4, 157), (x+8, 160.5), (x-5, 160.5), (x-5.2, 156)])
    p.lay(b, ball(x+1, 157, 9, 6)*3.6+1.5-d, 'brown'); 
    p.line([(x-5, 154), (x, 155), (x+4, 154)], 'brown', 0, b)
    p.line([(x-5, 160), (x+11, 160)], 'brown', 0, b)
    m, s, al = limb([(knee[0], knee[1]+1), (x-.4, 144), (x, 152.5)], [4.5, 5, 3.7]); m &= Y < 154
    k = (-s+n)*2.2+2.5-d; k = np.where(abs(s+.25) < .16, 5-d, k); p.lay(m, k, 'iron'); rim(p, m)
    kx, ky = knee; m = poly([(kx-4.6, ky-3), (kx+.4, ky-5), (kx+4.8, ky-3), (kx+4.6, ky+2), (kx+.4, ky+5.4), (kx-4.4, ky+2)], True)
    p.lay(m, ball(kx, ky, 6, 6)*3.4+2-d, 'iron'); rim(p, m)
def arm(p, sho, elb, wri, far):
    d = 1 if far else 0; m, s, al = limb([sho, elb], [3.8, 3.4]); p.lay(m, (-s+noise(3, 3, 4)*.6)*2.4+3.2-d, 'skin')
    m, s, al = limb([elb, wri], [4, 3.2]); k = (-s+noise(3, 3, 9)*.5)*2.3+2.6-d; p.lay(m, k, 'iron'); L = np.hypot(wri[0]-elb[0], wri[1]-elb[1])
    for q in (1.5, L-1): e = m & (abs(al-q) < .75); p.c[e] = np.where((s < 0)[..., None], R['gold'][4-d], R['gold'][2-d])[e]
    m = ((X-elb[0])/3.7)**2+((Y-elb[1])/3.2)**2 <= 1; p.lay(m, ball(elb[0], elb[1], 4.4, 4)*3+1.6-d, 'iron', False); e = m & ~sh(m, 0, -1); p.c[e] = R['gold'][3-d]; e = m & ~sh(m, 0, 1); p.c[e] = INK
def pauldron(p, cx, cy, rx, ry, far):
    d = 1 if far else 0
    for i in (1, 0):
        y = cy+i*4; m = ((X-cx)/(rx-i*.6))**2+((Y-y)/ry)**2 <= 1; m &= Y < y+ry*.62-2.4*((X-cx)/rx)**2
        p.lay(m, (ball(cx, y, rx, ry)+noise(3, 3, i)*.55)*3.4+1.5-d, 'iron'); rim(p, m)
        for q in (-.55, .4): p.px([(cx+q*rx, y-1+i)], 'iron', 6-2*d)
        if i == 0: e = m & (abs(Y-(cy-1.5)+2.6*((X-cx)/rx)**2) < .55); p.c[e] = R['iron'][1]; e = sh(e, 0, 1) & m; p.c[e] = R['iron'][5-d]
def horn(p, pts, ws):
    m, s, al = limb(pts, ws); L = al[m].max(); k = -s*1.5+2.2+al/L*1.4; k = np.where((al < L*.6) & (al % 4 < 1), k-1.4, k); k = np.where(al > L*.86, 1, k); p.lay(m, k, 'horn')

WC = np.asarray(Image.open(os.path.join(OUT, '../frames/hobgoblin-big/stills/W_se.png')).convert('RGBA')).astype(int)
def lift_skull(p, box, x, y):
    """a skull straight off the Warchief's belt: its bone, and whatever dark lies between bone and bone"""
    x0, y0, x1, y1 = box; c = WC[y0:y1, x0:x1, :3]; b = (c.min(-1) > 85) & (c[..., 0] > c[..., 2]+8) & (c[..., 0]-c[..., 2] < 80); f = b.copy()
    for r in range(len(b)):
        i = np.where(b[r])[0]
        if len(i): f[r, i[0]:i[-1]+1] = True
    m = np.zeros((N, N), bool); m[y:y+y1-y0, x:x+x1-x0] = f; r = grow(m) & ~m; p.c[r] = INK; p.a |= r | m; p.body |= r | m; p.c[y:y+y1-y0, x:x+x1-x0][f] = c[f]

def draw():
    p = Pic(); p.on = False
    m = poly([(70, 88), (99, 88), (102, 110), (103, 136), (102, 152), (98, 150), (93, 153), (86, 150), (79, 153), (72, 150), (66, 154), (60, 151), (54, 153), (56, 136), (61, 112), (66, 98)])
    cloth(p, m, (68, 53), (99, 103), 88, 153, [(-1, 2), (.05, 3), (.1, 4), (.15, 3), (.2, 2), (.24, 1), (.28, 3), (.34, 2), (.4, 1), (.46, 0), (.7, 1), (.85, 2), (.92, 3), (.96, 1)])
    p.on = True
    arm(p, (99.5, 96), (102.5, 108), (96, 114.5), True)
    leg(p, (90.5, 122), (92.5, 137), (93.5, 152), True); leg(p, (79.5, 122), (77.5, 138), (76.5, 152), False)
    m = poly([(73, 113), (96, 113), (98, 123), (96, 127), (91, 126), (86, 129), (80, 127), (74, 129), (71, 126)]); mail(p, m, -(X-84)/14); rim(p, m)
    c = poly([(74, 88), (97, 88), (99, 96), (97, 104), (94, 114), (75, 114), (72.5, 104), (71, 96)], True)   # the breastplate
    k = np.where(X < 87-(Y-100)*.05, (ball(80, 97, 12, 15)+noise(4, 4, 2)*.25)*3.2+2, (ball(90, 97, 12, 15)+noise(4, 4, 3)*.25)*2.6+1.2); k = np.where(abs(X-87+(Y-100)*.05) < .8, 5-(Y-88)/11, k); k = np.where(Y > 108, k+.8, k); p.lay(c, k, 'iron')
    p.line([(73, 105), (80, 107), (87, 109), (93, 107), (97, 105)], 'gold', 3, c); p.line([(73, 106), (80, 108), (87, 110), (93, 108), (97, 106)], 'iron', 0, c); p.line([(73, 105), (80, 107)], 'gold', 4, c)
    p.line([(74, 109), (87, 113), (96, 109)], 'iron', 0, c); p.line([(74, 110), (86, 113)], 'iron', 4, c)
    p.stamp(['u.v.t', 'tuuut', '.uRt.', '.st..'.replace('st', 'tts')[:5], '..s..'], 85, 97)
    m = poly([(73, 112), (84, 113.4), (95, 112), (96, 117), (85, 119), (72, 117)]); cloth(p, m, (72, 72), (96, 96), 111, 119, [(-1, 3), (.12, 4), (.3, 5), (.55, 4), (.75, 3), (.9, 2)], 0)   # the sash, tied
    p.line([(73, 115), (84, 116), (95, 114)], 'red', 2, m)
    t = poly([(83, 117), (90, 117), (91, 132), (92.5, 146), (89, 143), (87, 148), (84, 144), (82, 147), (82.4, 132)]); cloth(p, t, (82.6, 81), (90, 93), 117, 148, [(-1, 3), (.12, 5), (.36, 4), (.5, 2), (.6, 4), (.8, 3), (.92, 2)])
    p.lay(poly([(82, 114), (88, 113), (90, 117), (87, 120.5), (82, 119)], True), ball(86, 117, 5, 4)*3+3, 'red')
    p.lay(poly([(71, 117), (97, 117), (97, 120), (71, 120)]) & (abs(X-86.5) > 4), np.where(Y < 118, 4, 2), 'brown', clean=False); lift_skull(p, (71, 99, 79, 111), 92, 120); p.stamp(FARHAND, 91, 112)
    pauldron(p, 98.6, 93, 5.4, 6, True)
    arm(p, (67, 97), (64.5, 109), (66, 119.5), False); pauldron(p, 68, 93.5, 7, 7, False)
    p.on = False; p.lay(poly([(82, 78), (90, 80), (91, 90), (84, 90)]), 0, 'skin')
    h = poly([(80, 78), (85, 80), (84, 86), (80, 88), (77, 88), (77, 84)], True); p.lay(h, np.where((X+Y*.4) % 4 < 1.6, 2, 1), 'hair', clean=False); p.on = True
    m = poly([(75, 84), (80, 86.5), (87, 88), (93, 86.5), (97, 84.5), (99, 89), (93, 92.5), (86, 94), (78, 92), (73, 88)], True); p.lay(m, ball(84, 89, 12, 5)*2.4+3.0, 'red'); p.line([(77, 89), (83, 91)], 'red', 1, m); p.line([(90, 89), (95, 88)], 'red', 1, m)
    p.stamp(['.000.', '0uvt0', '0vRt0', '0tts0', '.000.'], 85, 89)
    p.on = False   # the head is measured apart
    horn(p, [(93, 75.5), (97, 75), (100.5, 72), (102, 67.5), (101.3, 63), (98.6, 58.5)], [1.9, 2.1, 2.1, 1.8, 1.4, .5])
    p.stamp(HEAD, 79, 70); horn(p, [(80, 76.5), (75.5, 76), (71.5, 73), (69.5, 68), (70, 63), (73, 57.5)], [2.3, 2.5, 2.5, 2.2, 1.7, .5])
    p.lay(((X-80.5)/1.6)**2+((Y-76.5)/2.5)**2 <= 1, ball(80.5, 76, 3, 3)*2+3, 'gold')
    # the sword, low and easy, point down and forward
    a, b = np.array([65., 123.]), np.array([112., 146.]); u = (b-a)/np.hypot(*(b-a)); v = np.array([-u[1], u[0]]); al = (X-a[0])*u[0]+(Y-a[1])*u[1]; ac = (X-a[0])*v[0]+(Y-a[1])*v[1]; L = np.hypot(*(b-a))
    d = Y-(a[1]+np.floor((X-a[0])/2)); q = b[0]-X; m = (X > a[0]+4) & (q >= 0) & (d >= -np.minimum(3, q*.5)) & (d <= np.minimum(3, q*.35)); m &= (al > 5)
    p.lay(m, np.select([d <= -3, d == -2, d == -1, d == 0, d == 1, d == 2], [5, 4, 3, 1, 2, 2], 1), 'blade', clean=False); e = m & (q < 8) & (d == 0); p.c[e] = R['blade'][3]; e = m & (d <= 0) & ~sh(m, 0, 1); p.c[e] = R['blade'][5]
    g = (abs(al-5.2-np.clip(abs(ac)-3, 0, 9)*.7) < 1.25) & (abs(ac) < 6.2); p.lay(g, np.where(ac < -2, 5, np.where(ac < 2, 3, 2)), 'gold')
    m = (abs(ac) < 1.4) & (al < 0) & (al > -5); p.lay(m, 2, 'brown'); m = (al+5.6)**2+ac**2 < 3; p.lay(m, np.where(ac < 0, 5, 2), 'gold')
    p.stamp(HAND, 62, 119); return p

if __name__ == '__main__':
    p = draw(); g = ~p.a & sh(p.a, 1, 0) & sh(p.a, -1, 0) & sh(p.a, 0, 1) & sh(p.a, 0, -1); p.c[g] = INK; p.a |= g
    p.c, p.a, p.body = (np.roll(q, -1, 0) for q in (p.c, p.a, p.body))
    o = np.zeros((N, N, 4), np.uint8); o[..., :3] = p.c; o[..., 3] = p.a*255; o[~p.a] = 0; Image.fromarray(o, 'RGBA').save(os.path.join(OUT, 'd-full.png'))
    w = lambda m, a=0, b=N: (lambda c: int(c[-1]-c[0]+1))(np.where(m[a:b].any(0))[0]); q = Pic(); q.stamp(HEAD, 79, 69); r = np.where(q.a.any(1))[0]; rows = np.where(p.a.any(1))[0]
    print('everything', w(p.a), 'wide | shoulders + arms', w(p.body, 86, 118), '| shoulder plates', w(p.body, 88, 97), '| head', w(q.a), 'x', len(r), '| crown to sole', 160-r[0]+1, '| to horn tips', 160-rows[0]+1, '| lowest row', rows[-1])
