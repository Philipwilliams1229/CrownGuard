#!/usr/bin/env python3
"""Round 3: four crowned heads, no horns and no helm, on the bodies of D, E and F (art/briefs/iron-hobgoblin-r1.md, "Round 3"). No PixelLab.
    python3 art/hordes/greenwood/ironhob/crowns.py    -> d1..d4.png, e1..e4.png, f1..f4.png; prints where each differs from its round 2 picture
d.py, e.py and f.py are imported and never changed: their own heads are left out by handing them a painter that skips those parts.
One head is drawn once, on D's neck (its grid's corner at (79, 68)), and moved to each of the others. Behind the body: the neck. Over it: hair, face and beard, which fall on the collar."""
import io, contextlib, os, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import d, e, f
from d import N, X, Y, R, INK, LEG, Pic, poly, limb, ball, sh, grow
X0, Y0 = 79, 68

# ---------------------------------------------------------------- the three bodies, headless
def body_d():
    lay = Pic.lay
    def skip(s, m, k, ramp, *a, **o): return m if not s.on and m.any() and Y[m].mean() < 87 else lay(s, m, k, ramp, *a, **o)
    keep = d.HEAD, d.horn; Pic.lay = skip; d.HEAD = ['.']; d.horn = lambda *a: None
    try: p = d.draw()
    finally: Pic.lay = lay; d.HEAD, d.horn = keep
    g = ~p.a & sh(p.a, 1, 0) & sh(p.a, -1, 0) & sh(p.a, 0, 1) & sh(p.a, 0, -1); p.c[g] = INK; p.a |= g
    return np.roll(p.c, -1, 0), np.roll(p.a, -1, 0)
def body_e():
    keep = e.head; e.head = lambda q: None
    try: q = e.full()
    finally: e.head = keep
    return q.c.copy(), q.a.copy()
def body_f():
    got = []; keep = f.Art, f.HEAD, f.Image
    class A(keep[0]):
        def part(s, m, t, ramp, **k): return m if isinstance(ramp, list) and tuple(ramp[0]) == (0x4f, 0x2a, 0x27) else super().part(m, t, ramp, **k)     # his circlet's horns
    class I:                                                             # his main() saves its picture: catch it instead
        open = staticmethod(Image.open)
        @staticmethod
        def fromarray(o, mode): got.append(o); return type('', (), {'save': lambda s, *a: None})()
    f.Art, f.HEAD, f.Image = A, ['.'*18], I
    try:
        with contextlib.redirect_stdout(io.StringIO()): f.main()
    finally: f.Art, f.HEAD, f.Image = keep
    return got[0][..., :3].copy(), got[0][..., 3] > 0

# ---------------------------------------------------------------- the head: skin 1-6, hair h-l, bone y z, amber O Y
R['hair2'] = d.hx('242226 434146 67656a 918e8c c0bab0'); LEG.update(zip('hijkl', R['hair2']))
HEAD = [
 '......000000.....',
 '....00kllkk00....',
 '...0jkllkkjjj0...',
 '00.0kkkjkjjjjii0.',
 '0500klkjjjjjjii00',
 '0550kl45555444050',
 '.0550lkkkj4jji040',
 '.0451l0OY050O0030',
 '..044k344354430..',
 '...00k455355420..',
 '....0j344254210..',
 '....0ijjkkjkji0..',
 '....0ikjz000zi0..',
 '....0hjkkiikjh0..',
 '....0hijkllkih0..',
 '.....0hjkllkj0...',
 '......0ijkkj0....',
 '.......0jkj0.....',
 '........000......']
LONG = ['0jkkj0', '0jlkj0', '.0st0.', '.0lj0.', '.0kj0.', '.0lj0.', '.0st0.', '..00..']      # F's own braided beard, hung on the same jaw
IRON, GOLD = 'iron', 'gold'
C0 = 9.0; bot = lambda c: Y0+4.5-((c-X0-C0)/6.6)**2*2.9                 # the front of the ring dips on the brow: we look a little down on it

def ring(p, h, paint):
    """the band, a pixel wider than his hair on both sides. paint(row from the top, column) -> (ramp, tone)"""
    m = (X >= X0+2) & (X <= X0+16) & (Y <= bot(X)) & (Y > bot(X)-h); r = grow(m) & ~m; p.c[r] = INK; p.a |= r
    for y, x in zip(*np.where(m)): q = paint(int(np.floor(h-(bot(x)-y)-1e-6)), x-X0); p.c[y, x] = R[q[0]][q[1]]
    p.a |= m; return m
def rim(p, ramp, k):
    """the far side of the ring, a thin line over the top of his hair"""
    c = X-X0-C0; y = Y0-1+np.round((c/6.6)**2*2.6); m = (abs(c) < 6) & (Y == y); r = grow(m) & ~m; p.c[r] = INK; p.a |= r | m; p.c[m] = R[ramp][k]
def spike(p, pts, ws, ramp, hi, lo):
    m, s, al = limb([(X0+a, Y0+b) for a, b in pts], ws); p.lay(m, np.where(X < np.interp(Y, [Y0+q[1] for q in pts][::-1], [X0+q[0] for q in pts][::-1])+.1, hi, lo), ramp, True, clean=False); return m
def locks(p, strands, far=0):
    """hair: tapered locks laid one over another, one black line round the lot, a dark one between them"""
    got = [limb([(X0+a, Y0+b) for a, b in q], w) for q, w in strands]; u = np.any([g[0] for g in got], 0); r = grow(u) & ~u; p.c[r] = INK; p.a |= r
    for m, t, al in got:
        e = grow(m) & u; p.c[e] = R['hair2'][0]
        p.lay(m, np.clip(np.where(t < -.45, 4, np.where(t < .1, 3, np.where(t < .6, 2, 1)))-(al > al[m].max()*.72)-far, 0, 4), 'hair2', None, clean=False)
def neck(p): p.lay(poly([(X0+5, Y0+12), (X0+12.5, Y0+12), (X0+13.5, Y0+23), (X0+4, Y0+23)]), np.where(X < X0+7, 2, np.where(X < X0+9, 1, 0)), 'skin')
def braid(p, x, y0, y1, far=0):
    x, y0, y1 = X0+x, Y0+y0, Y0+y1; tab = [[3, 2, 1], [4, 3, 0], [1, 4, 2], [0, 3, 2]]
    m = (abs(X-x) <= 1) & (Y >= y0) & (Y <= y1); t = (X == x) & (Y == y1+1); m |= t | (abs(X-x) <= 1) & (Y > y1-4) & (Y <= y1); r = grow(m) & ~m; p.c[r] = INK; p.a |= r | m
    for y, i in zip(*np.where(m)): p.c[y, i] = R['red'][5-(i-x+1)-(y == y1-3)] if y1-4 < y <= y1-2 else R['hair2'][max(0, tab[(y-y0) % 4][i-x+1]-far)]

def head(n, long=False):
    """(behind the body, over it)"""
    b, p = Pic(), Pic(); neck(b)
    if n == 1:      # swept back, tied, the tail over his near shoulder
        locks(p, [([(4, 5), (2.4, 8), (1.6, 12)], [1.6, 2, 1.3]), ([(5, 7), (4, 10), (2, 12.4)], [1.4, 1.6, 1]), ([(2, 13), (1.6, 17), (0, 21), (-1.6, 26)], [1, 1.7, 1.6, .5]), ([(1.4, 13), (-.6, 16.6), (-2.6, 20), (-4, 26)], [1.2, 2.1, 2.1, .5])])
        m = (X >= X0) & (X <= X0+3) & (Y >= Y0+12) & (Y <= Y0+13); p.lay(m, np.where(X < X0+2, 5, 3)-(Y > Y0+12), 'gold', clean=False)
    if n == 2:      # loose and long on both sides
        locks(p, [([(14, 6), (16, 11), (16.6, 16), (18, 21)], [1.2, 1.7, 1.7, .5]), ([(14, 9), (14.6, 14), (15, 21.4)], [1.2, 1.4, .5])], 1)
        locks(p, [([(5, 9), (4.6, 14), (4.4, 18), (5.4, 23)], [1.4, 1.7, 1.6, .5]), ([(4, 5), (.8, 10), (-1.2, 16), (-3, 23)], [1.6, 2.2, 2.1, .5]), ([(4.4, 8), (2.4, 13), (1.2, 18), (1.4, 25)], [1.6, 2, 2, .5])])
    if n == 3:      # two braids in front, a red cord on each
        locks(p, [([(14, 6), (15.8, 9), (15.8, 12)], [1.2, 1.5, 1.2])], 1); braid(p, 16, 11, 20, 1)
        locks(p, [([(4, 5), (1.8, 8), (1, 12)], [1.6, 2.2, 1.5]), ([(5, 8), (3.4, 11), (1.6, 13)], [1.4, 1.6, 1])]); braid(p, 1, 13, 24)
    if n != 4: rim(p, *{1: (IRON, 1), 2: (GOLD, 2), 3: ('red', 3)}[n])
    p.stamp(HEAD, X0, Y0)
    if n == 4:      # the mail hood: brow, cheeks and neck; ear and beard come through it
        hood = poly([(X0+3, Y0), (X0+15, Y0), (X0+16, Y0+5), (X0+15.6, Y0+12), (X0+17.4, Y0+20.6), (X0+10, Y0+22), (X0-1.6, Y0+20.6), (X0+.4, Y0+14), (X0+2, Y0+8)]); own = np.zeros((N, N), bool); ear = own.copy()
        for j, r in enumerate(HEAD):
            for i, ch in enumerate(r):
                own[Y0+j, X0+i] = (j > 5 and 5 < i < 14 and ch != '.' and not (j < 9 and i == 13)) or (j > 9 and ch in 'ijkhl' and i > 5); ear[Y0+j, X0+i] = i < 5 and ch in '12345' and j > 3
        own |= grow(ear); m = hood & ~own; p.a[(X > X0+13) & (Y < Y0+9) & ~hood] = False; r = grow(m) & ~m & ~own; p.c[r] = INK; p.a |= r | m
        k = np.where(Y % 2 < 1, np.where((X+Y) % 4 < 2, 5, 3), np.where((X+Y) % 4 < 2, 2, 1))-(X > X0+11); p.c[m] = np.array(R[IRON], np.uint8)[np.clip(k, 0, 6).astype(int)][m]
        e = m & grow(own & ~grow(ear)) & (Y > Y0+8); p.c[e] = R[IRON][0]
    if long:
        for j, r in enumerate(LONG):
            for i, ch in enumerate(r):
                if ch != '.': p.c[Y0+17+j, X0+7+i] = LEG[ch]; p.a[Y0+17+j, X0+7+i] = True
    if n == 1:
        for a in ([(3.2, 2), (1, -5)], [(7, 3), (6.3, -6.4)], [(11, 3), (11.7, -6.4)], [(14.8, 2), (17, -5)]): spike(p, a, [1.5, .5], IRON, 4, 2)
        ring(p, 3, lambda r, c: (GOLD, 4 if c < 9 else 3) if r == 2 else (IRON, 5) if r == 1 and c in (4, 9, 14) else (IRON, 3 if c < 7 else 2 if c < 12 else 1))
    if n == 2:
        for a, w in (([(3.4, 2), (2.2, -2.4), (.4, -6)], [.9, 1.9, .3]), ([(9, 3), (9, -3), (9, -8)], [1, 2.3, .3]), ([(14.6, 2), (15.6, -1.6), (17, -3.6), (19.4, -2.2)], [.9, 1.7, 1.2, .4])): spike(p, a, w, GOLD, 5, 3)
        ring(p, 3, lambda r, c: ('red', 5 if c in (4, 9, 14) else 3) if r == 1 and c in (4, 5, 9, 10, 14) else (GOLD, (5 if c < 7 else 4 if c < 12 else 3) if r in (0, 2) else (3 if c < 9 else 2)))
    if n == 3:
        for x in (6.2, 11.9): spike(p, [(x, 3), (x, -2.4)], [1, .4], 'bone', 2, 1)
        for a in ([(3.6, 2), (1.8, -2), (2.4, -4.4), (4.4, -6.4)], [(14.6, 2), (16.4, -2), (15.8, -4.4), (13.8, -6.4)], [(9, 3), (9.2, -3), (9, -9)]): spike(p, a, [1.7, 1.7, 1.2, .3] if len(a) > 3 else [1.7, 1.6, .3], 'bone', 3, 2)
        ring(p, 3, lambda r, c: ('red', 5 if r < 2 else 3) if (c+r) % 4 < 2 else (IRON, 4 if r < 2 else 2))
    if n == 4:
        for a in ([(3, 2), (1.7, -4)], [(6, 2), (5.3, -4.8)], [(12, 2), (12.7, -4.8)], [(15, 2), (16.3, -4)], [(9, 3), (9, -7.6)]):
            m = spike(p, a, [1.4 if a[0][0] != 9 else 2.3, .6], IRON, 5, 3); t = m & (Y < Y0+a[-1][1]+(2.4 if a[0][0] != 9 else 3.4)); p.c[t] = np.where((X < X0+a[-1][0]+.1)[..., None], R[GOLD][5], R[GOLD][3])[t]
        ring(p, 4, lambda r, c: ('red', 5 if r == 1 else 3) if c in (9, 10) and r in (1, 2) else (GOLD, 5 if c < 7 else 4 if c < 12 else 3) if r in (0, 3) else (IRON, 5 if (c in (4, 6, 13) and r == 1) else 2))
    top = (p.c == INK).all(-1) & p.a & ~grow(~p.a) & (Y < Y0+3) & (X > X0+3) & (X < X0+15)      # inside the ring it is his hair we see, not black
    q = ('hair2', 2, 1) if n != 4 else (IRON, 2, 1); p.c[top] = np.where((X < X0+9)[..., None], R[q[0]][q[1]], R[q[0]][q[2]])[top]
    return b, p

def main():
    out = {}
    for name, body, dx, dy in (('d', body_d, 0, 0), ('e', body_e, -9, 0), ('f', body_f, -2, 0)):
        C, A = body(); full = np.array(Image.open(os.path.join(HERE, name+'-full.png')).convert('RGBA')); bare = np.dstack([C*A[..., None], A.astype(np.uint8)*255])
        for n in (1, 2, 3, 4):
            b, p = head(n, name == 'f'); c, a = C.copy(), A.copy()
            for q, m in ((b, sh(b.a, dx, dy) & ~A), (p, sh(p.a, dx, dy))): c[m] = np.roll(np.roll(q.c, dy, 0), dx, 1)[m]; a |= m
            g = (Y < 90) & (abs(X-X0-dx-8) < 12) & ~a & sh(a, 1, 0) & sh(a, -1, 0) & sh(a, 0, 1) & sh(a, 0, -1); c[g] = INK; a |= g
            o = np.dstack([c*a[..., None], a.astype(np.uint8)*255]); Image.fromarray(o, 'RGBA').save(os.path.join(HERE, f'{name}{n}.png'))
            box = lambda q: (lambda y, x: (int(x.min()), int(y.min()), int(x.max()), int(y.max())))(*np.where((o != q).any(-1)))
            print(f'{name}{n} differs from {name}-full in x0 y0 x1 y1 =', box(full), '| from the headless body', box(bare), '| crown top', int(np.where(sh(p.a, dx, dy).any(1))[0][0]))
if __name__ == '__main__':
    assert all(len(r) == 17 for r in HEAD), [len(r) for r in HEAD]; main()
