#!/usr/bin/env python3
"""The Iron Hobgoblin, look B "the Bolted Brute": a hand-made mock-up (no PixelLab), 168 x 168, soles on y 160.
Rough slabs of rusting iron riveted onto his own skin. From the repo root: python3 art/hordes/greenwood/ironhob/b.py
Every part is a mask laid with its one-pixel line, then flat tones; the head, the fists and the studs are hand-pixelled."""
import numpy as np
from pathlib import Path
from PIL import Image

N = 168
hx = lambda s: [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in s.split()]
INK = hx("131325")[0]
STEEL = hx("2a2d38 444956 636a78 8a919d b6bcc4 e2e6e8")
SKIN = hx("2b3420 434d31 656e39 8b943e b0b653")
RED = hx("4a0f1c 7d1626 aa1e28 d31f24")
HIDE = hx("2f1c1c 49312b 76513a 9f693b")
BONE = hx("7a6248 b89a6c e6d2b0 f8f5e0")
RUST = hx("5a2a1c 8f4524 c06a34")
EYE = hx("ebe21b f09a30")
SCAR = hx("9a9a62 cfcb98")                       # the one extra ramp: healed, pale skin where the slabs sat
LEG = {"o": INK, **{str(i): c for i, c in enumerate(STEEL)}, **dict(zip("abcde", SKIN)), **dict(zip("mnMN", RED)), **dict(zip("hijk", HIDE)),
       **dict(zip("tuvw", BONE)), **dict(zip("rsR", RUST)), "Y": EYE[0], "O": EYE[1], "p": SCAR[0], "P": SCAR[1]}
yy, xx = np.mgrid[0:N, 0:N].astype(float)

def poly(*pts):
    m = np.zeros((N, N), bool)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        if y0 != y1: m ^= ((y0 > yy + .01) != (y1 > yy + .01)) & (xx + .01 < (x1 - x0) * (yy + .01 - y0) / (y1 - y0) + x0)
    return m
def ell(cx, cy, rx, ry, rot=0):
    c, s = np.cos(np.radians(rot)), np.sin(np.radians(rot)); X, Y = xx - cx, yy - cy
    return ((X * c + Y * s) / rx) ** 2 + ((Y * c - X * s) / ry) ** 2 <= 1
def tube(pts, ws):
    m = np.zeros((N, N), bool)
    for (x0, y0), (x1, y1), a, b in zip(pts, pts[1:], ws, ws[1:]):
        dx, dy = x1 - x0, y1 - y0; t = np.clip(((xx - x0) * dx + (yy - y0) * dy) / (dx * dx + dy * dy), 0, 1)
        m |= np.hypot(xx - x0 - t * dx, yy - y0 - t * dy) <= a + (b - a) * t
    return m
def sh(m, dx, dy):
    o = np.zeros_like(m); o[max(dy, 0):N + min(dy, 0), max(dx, 0):N + min(dx, 0)] = m[max(-dy, 0):N + min(-dy, 0), max(-dx, 0):N + min(-dx, 0)]; return o
def trim(m): return m & (sum(sh(m, *d).astype(int) for d in ((1, 0), (-1, 0), (0, 1), (0, -1))) > 1)   # no one-pixel nubs
grow = lambda m: m | sh(m, 1, 0) | sh(m, -1, 0) | sh(m, 0, 1) | sh(m, 0, -1)

class Pic:
    def __init__(s): s.rgb = np.zeros((N, N, 3), np.uint8); s.a = np.zeros((N, N), bool)
    def lay(s, m, col, line=True, ink=INK):
        if line: r = grow(m) & ~m; s.rgb[r] = ink; s.a |= r
        s.rgb[m] = col; s.a |= m; return m
    def tint(s, m, col): s.rgb[m & s.a] = col
    def crease(s, m, *pts, col=SKIN[0], w=.5): s.rgb[tube(list(pts), [w] * len(pts)) & m] = col
    def stamp(s, rows, x, y):
        for j, r in enumerate(rows):
            for i, c in enumerate(r):
                if c in LEG: s.rgb[y + j, x + i] = LEG[c]; s.a[y + j, x + i] = True
    def muscle(s, m, *balls, ramp=SKIN, base=1, cut=(.10, .42, .72, .92), line=True):
        """skin over a mask: each ball (cx, cy, rx, ry, rot) is one muscle, lit from the upper left in hard steps"""
        m = trim(m); s.lay(m, ramp[base], line)
        for cx, cy, rx, ry, rot in balls:
            c, q = np.cos(np.radians(rot)), np.sin(np.radians(rot)); X, Y = xx - cx, yy - cy
            u, v = (X * c + Y * q) / rx, (Y * c - X * q) / ry; r2 = u * u + v * v; on = (r2 <= 1) & m
            nx, ny, nz = u * c - v * q, u * q + v * c, np.sqrt(np.clip(1 - r2, 0, 1)); L = -.52 * nx - .60 * ny + .61 * nz
            k = np.clip(sum((L > t).astype(int) for t in cut), 0, len(ramp) - 1); s.rgb[on] = np.array(ramp, np.uint8)[k][on]
    def slab(s, m, base=2, up=None, dn=None, ramp=STEEL):
        """a rough iron plate: a flat tone, a lit facet, a shaded one, a hard bright upper-left rim, a dark lower-right one"""
        m = trim(m); skin = (s.rgb[..., None, :] == np.array(SKIN[1:])).all(-1).any(-1) & s.a; drop = grow(m) | sh(grow(m), 1, 1) | sh(grow(m), 1, 2)
        s.rgb[drop & skin] = SKIN[1]                    # the shadow it throws on him
        s.lay(m, ramp[base])
        if up is not None: s.rgb[m & up] = ramp[base + 1]
        if dn is not None: s.rgb[m & dn] = ramp[base - 1]
        lo = m & ~(sh(m, -1, 0) & sh(m, 0, -1)); hi = m & ~(sh(m, 1, 0) & sh(m, 0, 1))
        s.rgb[lo] = ramp[base - 1]; s.rgb[hi] = ramp[min(base + 2, 5)]
    def rivet(s, x, y, big=False):
        s.stamp(["o5o", "430", "o0o"] if not big else [".oo.", "o54o", "o42o", ".oo."], x - 1, y - 1)
    def rust(s, m, x, y, n, w=1.6, lean=0):             # a streak run down from a rivet or a crack
        s.rgb[tube([(x, y), (x + lean * .5, y + n * .5), (x + lean, y + n)], [w + .7, w, .5]) & m] = RUST[0]
        s.rgb[tube([(x, y), (x + lean * .5, y + n * .5), (x + lean * .8, y + n * .8)], [w * .8, w * .6, .4]) & m] = RUST[1]
        s.rgb[tube([(x, y), (x + lean * .3, y + n * .3)], [w * .45, .3]) & m] = RUST[2]
    def dents(s, m, ramp, *pts):                        # hammer marks and pits: a dark pair with a light lip under it
        idx = {c: i for i, c in enumerate(ramp)}
        for x, y in pts:
            for dx, dy, d in ((0, 0, -1), (1, 0, -1), (0, 1, 1), (1, 1, 1), (2, 1, 1)):
                c = tuple(int(v) for v in s.rgb[y + dy, x + dx])
                if m[y + dy, x + dx] and c in idx: s.rgb[y + dy, x + dx] = ramp[min(max(idx[c] + d, 0), len(ramp) - 1)]
    def blot(s, m, *pts):                               # rust eaten in from an edge
        q = poly(*pts); s.rgb[m & q] = RUST[0]; r = q & sh(q, -1, 1) & sh(q, 1, -1) & sh(q, 2, 0); s.rgb[m & r] = RUST[1]
    def stud(s, x, y):                                  # a rivet still in him, its skin healed pale on one side
        s.stamp([".pp..", "pPoo.", "po54o", ".o30o", "..oo."], x - 2, y - 2)
    def scar(s, x, y): s.stamp([".pp.", "pPPp", "pPPpb", ".ppb.", "..b.."], x - 2, y - 2)
    def over(s, o, dy): a = sh(o.a, 0, dy); s.rgb[a] = np.roll(o.rgb, dy, 0)[a]; s.a |= a
    def save(s, p): Image.fromarray(np.roll(np.dstack([s.rgb * s.a[..., None], s.a.astype(np.uint8) * 255]), -1, 0), "RGBA").save(p)   # up one: the sole's line itself on y 160

HEAD = [
 "........oooooooooooo....",
 "......ooeeddo4444444o...",
 ".....oeeedddo45o33352o..",
 "....oeedddddo4oo333o2o..",
 "....oeddddcco433333322o.",
 "....odddccccoo43333rs2o.",
 "o...oddcccccco43333rs2o.",
 "oo..ocdeedccccoo332rR1o.",
 "oeo.oboooeddcdeo5322s1o.",
 "odeoobOYoooddeedoo211oo.",
 "ocdeobbOYYYocdeeddoooo..",
 ".occobbcooocbdeeeddbco..",
 ".obccobccwobdeedddcowo..",
 "..obbobccwvoaoddoaoowvo.",
 "...oooooowvo4oo4oo4owvo.",
 "...o443o3wvu34434434wuo.",
 "...o5430o333333353333uo.",
 "...o4310o23333330333322o",
 "....oooo2222333333333220",
 "....o2332222222222rR221o",
 ".....o2352222212225rs1o.",
 ".....o1202222112220r2o..",
 "......oo1111122221111o..",
 "........ooooooooooooo...",
]
ROAR = [
 "........oooooooo........",
 "......ooeedddeddooo.....",
 ".....oeeedddddddPPpo....",
 "....oeeddddccddPP5oPo...",
 "....oeddddccccddPo0ppo..",
 "....odddccccccccdpPpdo..",
 "o...odccccccccccdPpdco..",
 "oo..ocdeedcccccdeeddco..",
 "oeo.oboooeddcdeedoooo...",
 "odeoobOYoooddeedcowwpo..",
 "ocdeobbOYYYocdeeddowpo..",
 ".occobbcooocbdeeeddooo..",
 ".obccobcccobdeedddcbco..",
 "..obbobcoooaoddoaoooco..",
 "...oopPowvowvoooowvowo..",
 "...opP5owvonwonnowvowvo.",
 "...opPo0onnnnnnnnonoono.",
 "....oppconnnMMMMnnnnnno.",
 "....obcconnMMNNMMMnnnno.",
 ".....obcwonMNNNNNMMnwo..",
 ".....obcwvowvoMMowvowvo.",
 "......obwvcowocooowowvo.",
 "......obcddddPPdddddwo..",
 ".......obcddP5oPddcco...",
 "........obbcPo0pccbo....",
 ".........oooooooooo.....",
]
GRIP = [                                                # the far fist round the haft: four fingers over it, the thumb above
 "..ooooooo....",
 ".oddcoeedoo..",
 "oedccoddddeo.",
 "oedccoooooodo",
 "odddcoeeeddco",
 "odddcoddddcbo",
 "oddccooooooo.",
 "odcccoeeeddco",
 "odccboddddcbo",
 "occbbooooooo.",
 "obbbaoeeddco.",
 ".oobaoddccbo.",
 "...oooooooo..",
]
FIST = [                                                # the near fist, hanging: knuckles forward and down
 "..oooooooo...",
 ".oeeddddcco..",
 "oeeddddddcoo.",
 "oedddddccoedo",
 "odddddccoeddo",
 "oddddcccodddo",
 "oeoeocoocddco",
 "odedoeodcocbo",
 "odcocdocoobo.",
 "ocboccobobo..",
 "obbobbobboo..",
 ".oooooooo....",
]

# the cleaver: u along the haft from the fist, v across it (v > 0 is the cutting edge)
GX, GY, DX, DY = 129.0, 105.0, .19, -.982
U = (xx - GX) * DX + (yy - GY) * DY; V = (xx - GX) * -DY + (yy - GY) * DX

def cleaver(p):
    p.lay((abs(V) <= 1.7) & (U > -20) & (U < 14), HIDE[2]); haft = (abs(V) <= 1.7) & (U > -20) & (U < 14)
    p.tint(haft & (V < -.6), HIDE[3]); p.tint(haft & (V > .7), HIDE[1]); p.tint(haft & (np.floor((U + V * .8) / 3) % 2 == 0) & (V > -.6), HIDE[1])
    p.slab(ell(GX - DX * 20.5, GY - DY * 20.5, 3.4, 3.1), 2)
    edge = np.interp(U, [10, 16, 40, 54, 60, 67], [6, 9.5, 12, 14.5, 15, 11])
    true = edge.copy()
    for at, deep, wide in ((25, 5, 2.2), (39, 8.5, 3.2), (43.5, 3, 1.7), (56, 4, 1.8)): edge = edge - np.clip(deep * (1 - abs(U - at + (V - 8) * .25) / wide), 0, 9)
    back = np.interp(U, [10, 14, 60, 67], [-5, -7, -7, -6]); top = 67 - .22 * (V + 7) + np.where(V < -2, -2.2, 0)
    b = (U >= 10) & (U <= top) & (V >= back) & (V <= edge) & ~ell(GX + DX * 58 + 1.5, GY + DY * 58, 2.3, 2.3)
    p.lay(b, STEEL[2]); gone = b & ~sh(b, -2, 0)
    p.tint(b & (V < -2.5), STEEL[1]); p.tint(b & (V < back + 1.3), STEEL[3])
    p.tint(b & (V >= -2.5) & (V < 3) & (U > 24) & (U < 50) & (V < 4 - (U - 24) * .12), STEEL[3])
    p.tint(b & (V > true - 5.2), STEEL[3]); p.tint(b & (V > true - 3), STEEL[4]); p.tint(b & (V > true - 1.3) & (np.floor(U / 6) % 3 != 1), STEEL[5])
    p.tint(b & (U > top - 1.3), STEEL[4])
    for m in (tube([(133, 82), (135, 76)], [2, 1]), tube([(139, 49), (142, 52), (141, 57)], [1.4, 2, .8])): p.tint(m & b & (V < 5), RUST[1])
    for m in (tube([(133, 83), (134, 79)], [1, .6]), tube([(141, 52), (141, 55)], [1, .6])): p.tint(m & b & (V < 5), RUST[2])
    for a, c in (((131, 73), (133, 70)), ((138, 66), (141, 62)), ((136, 58), (137, 55))): p.crease(b, a, c, col=STEEL[1])
    p.dents(b, STEEL, (133, 62), (143, 78), (131, 88), (145, 58), (147, 47), (136, 45), (139, 72), (134, 53), (141, 87))
    p.slab((U > 7.5) & (U < 12) & (V > -6.5) & (V < 7), 2); p.rivet(130, 95); 

low_at = lambda t1, q: t1 - .02 * q * q
def leg(p, thigh, x, y):
    """from the knee (x, y) down: the kneecap a lit knob, a hard fold under it, the calf at the back, the shin narrowing to the ankle"""
    m = trim(tube([(x + 1, y - 2), (x, y + 2), (x - .5, y + 6), (x, y + 14)], [6.6, 5.4, 5.8, 4.8])); p.lay(m & ~thigh, SKIN[2])
    p.tint(m & (yy > y - 1), SKIN[2]); p.tint(m & (xx > x + 3) & (yy > y - 1), SKIN[1]); p.tint(m & (xx < x - 4) & (yy > y + 3), SKIN[1])
    k = ell(x + 1, y - 1, 4.2, 3.8); p.tint(k, SKIN[3]); p.tint(ell(x, y - 2, 1.9, 1.5), SKIN[4])
    p.crease(m | thigh, (x - 5, y + 2), (x - 2, y + 4), (x + 3, y + 4), (x + 6, y + 1), col=SKIN[0], w=.6); p.crease(m | thigh, (x + 5, y - 5), (x + 7, y - 2), col=SKIN[0], w=.6)
    p.tint(m & poly((x - 2, y + 5), (x + 2, y + 5), (x + 1, y + 13), (x - 2, y + 13)), SKIN[3])

def boot(p, dx, dy, iron):
    """a tall boot: shaft, heel, a rounded toe with height, a sole line, fur at the top"""
    q = lambda *pts: poly(*[(x + dx, y + dy) for x, y in pts]); X, Y = xx - dx, yy - dy
    m = q((66, 145), (78, 145), (78, 150), (81, 152), (86, 151), (90, 151.5), (93, 153.5), (94, 156), (94, 160.1), (65, 160.1), (65, 156), (66, 153)) & ~((Y > 159) & (X > 73.5) & (X < 78.5)); p.lay(m, HIDE[1])
    p.tint(m & q((66, 145), (75, 145), (75, 152), (81, 154), (86, 151), (91, 151), (93, 155), (84, 157), (66, 156)), HIDE[2]); p.tint(m & q((67, 146), (70, 146), (70, 154), (67, 154)), HIDE[3]); p.tint(m & q((84, 152.5), (89, 151.5), (90, 154), (85, 155)), HIDE[3])
    p.crease(m, *[(x + dx, y + dy) for x, y in ((74, 155), (78, 153.5), (81, 152))], col=HIDE[0], w=.6)
    p.tint(m & (Y > 157.5), INK); p.tint(m & (Y > 158.5), HIDE[1]); p.tint(m & (Y > 158.5) & (X < 73.5) & (X > 65), HIDE[2])
    if iron:
        t = q((85, 150.5), (90, 150.5), (94, 153), (95, 156), (95, 158), (84, 158)); p.slab(t, 2, up=q((84, 150), (90, 150), (87, 155), (84, 156)), dn=q((92, 151), (97, 151), (97, 159), (89, 159))); p.rivet(86 + dx, 156 + dy)
    q = lambda *pts: poly(*[(x + dx, y + dy + 1.5) for x, y in pts])
    c = q((65, 142), (79, 142), (80, 146), (78, 148), (76, 146.5), (74, 149), (71.5, 146.5), (69, 149), (67, 147), (65, 148), (64, 146)); p.lay(c, BONE[1]); p.tint(c & q((64, 142), (76, 142), (74, 144), (70, 144), (67, 146), (64, 146)), BONE[2]); p.tint(c & (X > 77.5), BONE[0])

def build(bare):
    p = Pic()
    # ---- behind him: the skirt's back
    q = Pic(); q.lay(poly((74, 122), (104, 122), (107, 141), (102, 138), (99, 145), (94, 137), (84, 139), (80, 146), (75, 140)), RED[0]); p.over(q, -4)
    # ---- the legs: thigh, a narrower knee, a shin going down into a tall boot
    far = tube([(98, 115), (103, 124)], [11.5, 8.3]); p.muscle(far, (101, 119, 11, 13, -20)); leg(p, far, 104, 132)
    boot(p, 32, -3, not bare)
    th = tube([(80, 115), (74, 125)], [11.5, 8.8]); p.muscle(th, (75, 121, 11, 14, 25)); leg(p, th, 72, 135)
    boot(p, 0, 0, not bare)
    if not bare:
        g = poly((66, 136), (78, 136), (77, 143), (75, 150), (69, 150), (66, 143)); p.slab(g, 1, up=poly((58, 130), (71, 130), (72, 156), (58, 156))); p.rust(g, 73, 144, 5, 1.2); p.rivet(72, 145)
        g = poly((64, 131), (68, 127), (75, 127), (80, 131), (80, 136), (76, 140), (69, 140), (64, 137)); p.slab(g, 2, up=poly((58, 124), (72, 124), (71, 136), (66, 142), (58, 142)), dn=poly((77, 126), (90, 126), (90, 146), (73, 146)))
        p.dents(g, STEEL, (70, 130), (68, 135), (74, 134)); p.rust(g, 77, 134, 4, 1.1, -1); p.rivet(67, 132); p.rivet(77, 132)
    else: p.stud(70, 123); p.crease(th, (76, 122), (79, 126), col=SCAR[1], w=.5)
    # ---- the skirt over the thighs
    q = Pic()
    sk = poly((71, 119), (107, 119), (108, 125), (104, 131), (101, 127), (99, 139), (96, 134), (93, 145), (90, 141), (87, 149), (84, 139), (81, 131), (78, 133), (74, 126), (70, 128)); q.lay(sk, RED[1])
    q.tint(sk & poly((72, 120), (82, 120), (81, 133), (76, 131)), RED[2]); q.tint(sk & poly((85, 120), (97, 120), (94, 135), (90, 142), (87, 149), (86, 136)), RED[2])
    q.tint(sk & poly((87, 120), (92, 120), (90, 136), (88, 141)), RED[3]); q.tint(sk & poly((73, 120), (77, 120), (76, 128)), RED[3]); q.crease(sk, (84, 124), (85, 140), col=RED[0], w=.8); q.crease(sk, (98, 124), (96, 135), col=RED[0], w=.8)
    p.over(q, -4)
    # ---- the far arm: bare, drawn up to the cleaver
    up = tube([(109, 98), (113, 104), (117, 112)], [8.5, 7.5, 6]); p.muscle(up, (109, 97, 9, 9, 0), (115, 107, 6, 8, -30)); p.crease(up, (109, 105), (113, 105), (117, 101), col=SKIN[0], w=.6)
    cleaver(p)
    fa = tube([(116, 112), (121, 110), (127, 106)], [6.5, 6, 4]); p.muscle(fa, (118, 110, 10, 7.5, -25))
    w = poly((119, 103), (124, 101), (129, 110), (122, 115)); p.lay(w, HIDE[2]); p.crease(w, (121.5, 101), (126, 113), col=HIDE[1]); p.tint(w & (yy < 106), HIDE[3])
    p.stamp(GRIP, 123, 99)
    if bare: p.scar(110, 99)
    # ---- the trunk
    body = poly((68, 91), (79, 88), (84, 84), (101, 84), (103, 88), (107, 92), (108, 102), (107, 110), (107, 121), (72, 121), (71, 110), (65, 104)); p.lay(body, SKIN[2])
    p.tint(body & poly((104, 84), (116, 84), (116, 124), (103, 124), (106, 110)), SKIN[1]); p.tint(body & poly((68, 100), (74, 108), (76, 124), (66, 124)), SKIN[1])
    p.tint(body & poly((78, 88), (86, 86), (92, 93), (76, 93)), SKIN[2]); p.tint(body & poly((86, 84), (106, 84), (104, 92), (95, 94), (90, 92)), SKIN[1])
    pec = body & poly((68, 97), (74, 92), (86, 92), (94, 96), (94, 106), (87, 110), (76, 109), (70, 105)); p.tint(pec, SKIN[3]); p.tint(pec & poly((73, 97), (77, 93), (87, 94), (82, 98), (75, 101)), SKIN[4]); p.tint(pec & poly((75, 107), (94, 100), (96, 112), (76, 112)), SKIN[2])
    pec = body & poly((96, 97), (102, 92), (106, 94), (107, 101), (105, 107), (97, 107)); p.tint(pec, SKIN[3]); p.tint(pec & poly((97, 98), (102, 94), (106, 96), (99, 101)), SKIN[4]); p.tint(pec & poly((97, 105), (108, 98), (112, 98), (108, 110), (97, 110)), SKIN[2])
    for x, y, w, h in ((84, 111, 9, 4), (96, 109, 8, 5), (84, 117, 9, 3), (96, 116, 8, 4)): p.tint(body & poly((x, y), (x + w, y), (x + w, y + h - 1), (x + 1, y + h)), SKIN[3])
    p.crease(body, (95, 96), (94.5, 107), (95, 121), col=SKIN[1], w=.7); p.crease(body, (69, 104), (76, 110), (87, 111), (94, 107.5), (101, 108.5), (107, 107), col=SKIN[0], w=.7)
    p.crease(body, (83, 116), (94, 115.5), (104, 115), col=SKIN[1], w=.6)
    if not bare:
        g = poly((97, 105), (107, 101), (111, 109), (106, 116), (98, 114)); p.slab(g, 2, dn=poly((104, 98), (114, 98), (114, 122), (101, 122))); p.rust(g, 101, 107, 6); p.rivet(101, 107); p.rivet(107, 104)
        g = poly((70, 109), (80, 110), (84, 118), (72, 118)); p.slab(g, 1, up=poly((60, 102), (79, 102), (75, 126), (60, 126)))
        g = poly((74, 95), (83, 96), (90, 90), (97, 97), (94, 100), (97, 106), (86, 111), (81, 107), (75, 107)); p.slab(g, 2, up=poly((60, 85), (88, 85), (81, 103), (60, 104)), dn=poly((92, 99), (100, 95), (100, 118), (84, 118)))
        p.rust(g, 90, 95, 5, 1.4, -1); p.blot(g, (80, 114), (83, 106), (87, 107), (90, 103), (100, 101), (98, 114)); p.crease(g, (81, 97), (84, 100), (82, 103), (84, 106), col=STEEL[0]); p.dents(g, STEEL, (77, 99), (86, 101), (93, 100), (85, 96)); p.rivet(90, 94); p.rivet(93, 104); p.rivet(85, 107); p.rivet(78, 104)
    else:
        for q in ((87, 97), (77, 113)): p.stud(*q)
        for q in ((90, 104), (101, 110), (80, 105), (105, 104)): p.scar(*q)
        p.crease(body, (76, 97), (82, 101), (84, 105), col=SCAR[1], w=.6); pass
    p.dents(body, SKIN, (104, 97), (99, 103), (99, 114), (86, 113), (106, 94), (103, 118))
    # ---- the belt: iron, studded, a great lopsided plate for a buckle
    q = Pic()
    b = poly((70, 116), (89, 118), (109, 115), (109, 123), (89, 126), (70, 124)); q.slab(b, 1)
    for x, y in ((73, 120), (79, 121), (101, 120), (107, 119)): q.rivet(x, y)
    g = poly((81, 114), (96, 116), (99, 125), (92, 131), (84, 129), (80, 122)); q.slab(g, 2, up=poly((78, 110), (92, 110), (83, 130), (78, 130)), dn=poly((94, 112), (100, 112), (100, 134), (86, 134)))
    q.dents(g, STEEL, (84, 118), (93, 118), (84, 124), (95, 124))
    q.rust(g, 90, 122, 8, 1.8, -1); q.rivet(89, 121, True)
    p.over(q, -4)
    # ---- the near arm
    ua = tube([(66, 97), (59, 105), (54, 113)], [9.5, 8.5, 7]); p.muscle(ua, (66, 95, 11, 11, 0), (57, 108, 8.5, 10, 30))
    fa = tube([(53, 113), (54, 119), (57, 126)], [7.5, 7.5, 4.5]); p.muscle(fa, (54, 117, 9, 12, -15)); p.crease(ua, (62, 113), (57, 111), col=SKIN[0], w=.6)
    p.dents(ua | fa, SKIN, (61, 103), (56, 109), (66, 93), (55, 121), (52, 111), (61, 109))
    if not bare:
        g = poly((44, 113), (54, 109), (63, 114), (60, 119), (62, 124), (52, 127), (46, 122)); p.slab(g, 2, up=poly((40, 105), (53, 105), (51, 130), (40, 130)), dn=poly((58, 105), (66, 105), (66, 130), (54, 130)))
        p.blot(g, (50, 129), (52, 122), (56, 123), (58, 118), (64, 117), (64, 128)); p.rust(g, 49, 118, 4, 1.1); p.rivet(48, 116); p.rivet(58, 114); p.rivet(53, 123)
        p.dents(g, STEEL, (52, 114), (48, 121), (55, 119))
    else: p.stud(51, 116); p.scar(57, 121); p.scar(72, 98); p.scar(57, 106)
    p.stamp(FIST, 51, 124)
    if not bare:                                         # the giant shoulder slab, two sheets one over the other
        # a dome and two lames under it, each riveted over the next; t runs down the arm, q across it
        q = (xx - 67) * .94 + (yy - 86) * .35; t = (yy - 86) * .94 - (xx - 67) * .35
        for i, (t0, t1, wd) in enumerate(((9, 22, 12.5), (3, 16, 15), (-14, 9, 18.5))):
            w = np.where(t < 0, wd * np.sqrt(np.clip(1 - (t / 14.2) ** 2, 0, 1)), wd + np.clip(t - t1 + 3, 0, 2) * .5); low = t1 - .02 * q * q
            g = (abs(q) <= w) & (t >= t0 - 8 * (i < 2)) & (t <= low)
            if i == 0: g &= ~(poly((51, 112), (55, 101), (57, 112)) | poly((61, 114), (65, 103), (68, 114)))
            p.slab(g, 2, up=q < -3 - t * .25, dn=q > 8 - t * .2); lip = g & (t > low - 1.5); p.tint(lip & (q < 7), STEEL[4]); p.tint(lip & (q >= 7), STEEL[3])
            if i == 2:
                p.tint(g & ell(63, 79, 9, 3.2, -22), STEEL[4]); p.tint(g & ell(61, 79, 4, 1.2, -22), STEEL[5])
                p.dents(g, STEEL, (73, 79), (57, 86), (77, 84), (67, 87))
            for k in (-11, 0, 11):
                k = k * wd / 18.5; tt = low_at(t1, k) - 4.5; x, y = int(round(67 + k * .94 - tt * .35)), int(round(86 + k * .35 + tt * .94))
                if (i, k) in ((2, 0), (1, 11 * wd / 18.5), (0, -11 * wd / 18.5)): p.rust(g, x + 1, y + 2, 5, 1.4, -1)
                p.rivet(x, y, i == 2)
    else:                                                # a shard still hangs on one rivet
        g = poly((57, 90), (66, 88), (69, 92), (65, 94), (66, 99), (61, 96), (58, 101)); p.slab(g, 2); p.rust(g, 62, 92, 6, 1.5, -2); p.rivet(64, 91)
    # ---- neck, horns, head
    nk = poly((83, 80), (102, 80), (103, 90), (99, 94), (90, 95), (80, 91)); p.lay(nk, SKIN[1], line=False); p.tint(poly((80, 90), (84, 84), (89, 86), (86, 92)), SKIN[2])
    X, Y = 80, 68
    hn = tube([(87, 74), (79, 74), (72, 69), (69, 64), (71, 60)], [4, 3.8, 3, 1.7, .5]); p.lay(hn, BONE[1]); p.tint(hn & ~sh(hn, 1, 2), BONE[2]); p.tint(hn & ~sh(hn, -1, -2), BONE[0]); p.crease(hn, (81, 69), (82, 78), col=BONE[0]); p.crease(hn, (77, 68), (75, 76), col=BONE[0])
    hn = tube([(97, 71), (102, 67), (105, 63)], [3.6, 3.4, 3.2])
    hn = (hn | poly((101, 63), (104, 60), (105, 62), (109, 61), (107, 63), (110, 66), (104, 70))) & ~poly((105, 58), (106, 63), (109, 57))
    p.lay(hn, BONE[1]); p.tint(hn & ~sh(hn, 2, 1), BONE[2]); p.tint(hn & ~sh(hn, -1, -1), BONE[0])
    if not bare:                                         # one iron band round the broken stump
        g = poly((98.5, 64), (101, 61), (108, 67), (105.5, 70)); p.lay(g, STEEL[3]); p.tint(g & (xx < 102), STEEL[5]); p.tint(g & (xx > 104.5), STEEL[1])
    p.stamp(ROAR if bare else HEAD, X, Y)
    return p

if __name__ == "__main__":
    assert all(len(r) == 24 for r in HEAD + ROAR) and all(len(r) == 13 for r in GRIP + FIST)
    here = Path(__file__).parent
    for n, k in (("full", False), ("bare", True)): build(k).save(here / f"b-{n}.png")
