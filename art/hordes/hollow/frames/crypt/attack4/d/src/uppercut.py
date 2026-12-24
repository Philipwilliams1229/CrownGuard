#!/usr/bin/env python3
"""Crypt Warden, attack pattern D, UPPERCUT: rest.png cut into parts once and posed. python3 uppercut.py [out folder]"""
import sys, math, json
sys.dont_write_bytecode = True
from pathlib import Path
from collections import Counter
import numpy as np
from PIL import Image
D = Path(__file__).resolve().parents[1]; REST = Image.open(D.parent / "rest.png").convert("RGBA"); N = 176
P = {'#':(4,5,14),'%':(8,9,20),'a':(22,23,31),'d':(47,46,49),'s':(84,79,73),'m':(139,129,111),'l':(201,188,162),'w':(239,230,210),'g':(64,38,15),'G':(116,73,31),
 'o':(178,122,44),'O':(237,178,85),'c':(44,58,51),'k':(27,38,34),'C':(71,90,77),'p':(63,42,56),'q':(88,57,73),'r':(107,68,87),'t':(0,198,179),'T':(0,125,120),'L':(0,224,200)}
INK = P['#'] + (255,); X0 = 58
def new(): return Image.new("RGBA", (N, N))
def cut(cond, src=REST):
    o = new(); q = o.load(); p = src.load()
    for y in range(N):
        for x in range(N):
            if p[x, y][3] and cond(x, y): q[x, y] = p[x, y]
    return o
def paint(im, y, i, s):            # i = column counted from X0, '.' leaves the pixel, '_' clears it
    for k, c in enumerate(s):
        if c == '_': im.putpixel((X0 + i + k, y), (0, 0, 0, 0))
        elif c != '.': im.putpixel((X0 + i + k, y), P[c] + (255,))
def put(o, im, dx=0, dy=0):
    t = new(); t.paste(im, (int(dx), int(dy))); o.alpha_composite(t)
# ---- turning a part cleanly: EPX x8, then the commonest colour under each pixel
def epx(a):
    h, w = a.shape; o = np.repeat(np.repeat(a, 2, 0), 2, 1); p = np.pad(a, 1, mode='edge')
    A = p[:-2,1:-1]; B = p[1:-1,2:]; C = p[1:-1,:-2]; E = p[2:,1:-1]
    o[0::2,0::2] = np.where((C==A)&(C!=E)&(A!=B), A, a); o[0::2,1::2] = np.where((A==B)&(A!=C)&(B!=E), B, a)
    o[1::2,0::2] = np.where((E==C)&(E!=B)&(C!=A), C, a); o[1::2,1::2] = np.where((B==E)&(B!=A)&(E!=C), E, a)
    return o
def big(im): k = np.array(im).copy().view(np.uint32)[..., 0]; return epx(epx(epx(k)))
def turn(K8, piv, at, deg, ink=True):
    im = np.zeros((N, N, 4), np.uint8); c, s = math.cos(math.radians(-deg)), math.sin(math.radians(-deg))
    for y in range(max(0, int(at[1]) - 34), min(N, int(at[1]) + 35)):
        for x in range(max(0, int(at[0]) - 34), min(N, int(at[0]) + 35)):
            v = Counter()
            for sy in (.17, .5, .83):
                for sx in (.17, .5, .83):
                    dx, dy = x + sx - at[0], y + sy - at[1]
                    X, Y = int((dx * c - dy * s + piv[0]) * 8), int((dx * s + dy * c + piv[1]) * 8)
                    k = int(K8[Y, X]) if 0 <= X < N * 8 and 0 <= Y < N * 8 else 0
                    v[k if k >> 24 else 0] += 1
            if v[0] >= 5: continue
            v[0] = 0; im[y, x] = np.frombuffer(np.uint32(v.most_common(1)[0][0]).tobytes(), np.uint8)
    for _ in range(2):             # shave single pixels that stick out
        al = np.pad(im[..., 3] > 0, 1).astype(int); k = sum(al[1+j:N+1+j, 1+i:N+1+i] for j in (-1, 0, 1) for i in (-1, 0, 1) if i or j); im[k <= 3] = 0
    if ink: edge(im)
    return Image.fromarray(im).copy()
def edge(im):
    al = im[..., 3] > 0; p = np.pad(al, 1); e = al & ~(p[:-2,1:-1] & p[2:,1:-1] & p[1:-1,:-2] & p[1:-1,2:]); im[e] = INK
# ---- the parts
def in_forearm(x, y):
    i = x - X0
    if y < 78 or y > 91: return False
    r = {78:14,79:14,80:12,81:16,82:15,83:16,84:17,85:17,86:19,87:19,88:18,89:16,90:15,91:15}[y]
    return i <= r and not (y >= 90 and i < 13)
def in_fist(x, y): return 75 <= x <= 82 and 88 <= y <= 95 and not (x == 82 and y >= 91) and not (x == 75 and y < 90) and not (y == 88 and x > 81)
FORE = cut(lambda x, y: in_forearm(x, y) and not in_fist(x, y)); FIST = cut(in_fist)
FFIST = cut(lambda x, y: 97 <= x <= (103 if y < 82 else 104) and 80 <= y <= 89)
HEAD = cut(lambda x, y: x >= 103 and 66 <= y <= 96 and not (80 <= y <= 91 and x < 107))
def gem(im, co, deg):                # one stone, stamped whole so that turning never makes a cross of it
    c, s = math.cos(math.radians(A0 - deg)), math.sin(math.radians(A0 - deg)); q = im.load()
    for y in range(N):
        for x in range(N):
            dx, dy = x + .5 - co[0], y + .5 - co[1]; u, v = dx * c - dy * s + PIV[0] - 119.9, dx * s + dy * c + PIV[1] - 79.1
            t = u - v * .3
            if (t / 1.7) ** 2 + (v / 3.0) ** 2 <= 1: q[x, y] = P['L' if t + v * .3 < -.4 else 't'] + (255,)
            elif (t / 2.5) ** 2 + (v / 4.0) ** 2 <= 1 and q[x, y][3]: q[x, y] = P['k'] + (255,)
F8, H8, N8, R8 = big(FFIST), big(HEAD), big(FIST), big(FORE)
# the body without arms below the elbow, and without the hammer; what they hid is painted in
B = REST.copy()
for y in range(N):
    for x in range(N):
        if (x >= 103 and 60 <= y <= 97) or (y >= 72 and y <= 91 and x >= 96) or in_forearm(x, y) or in_fist(x, y) or (92 <= y <= 96 and x <= 74): B.putpixel((x, y), (0, 0, 0, 0))
CAPE = cut(lambda x, y: y >= 97 and x - X0 <= (15 if y < 104 else 13 if y < 110 else 12 if y < 111 else 11 if y<113 else 10) and not (y == 113 and x-X0 > 10), B)
CAPE0 = CAPE.copy()
for y in range(80, 97):
    a = 8 + (97 - y) // 5; paint(CAPE, y, a, '%' + 'c' * (21 - a))
for y in range(97, 105): paint(CAPE, y, 16, 'kkkkk')
for y in range(72, 98): paint(B, y, 38, '#')
for r in ((78,14,'##'),(79,14,'#'),(80,14,'.#'),(84,16,'#ddd'),(85,16,'#dddsssss'),(86,16,'#ddssssss'),(87,16,'%dssssssssddsssssssdd%'),(88,16,'#%%%%%%%%%%%%%%%%%%%%%#')): paint(B, *r)
paint(B, 85, 35, 'ds%'); paint(B, 86, 35, 'sd%'); paint(B, 84, 35, 'aa#')
TORSO = cut(lambda x, y: y <= 88 and X0 + 0 <= x <= 101, B)
LOW = cut(lambda x, y: y >= 89 and x < 103, B)
for r in ((89,15,'#%dddsssdd#'),(90,15,'#ddssmmssda'),(91,15,'#dssmmmssda'),(92,15,'#dssmmmssda'),(93,15,'#dssmmmssda'),(94,15,'#ddsmmmssda'),(95,15,'#ddsmmmssda'),(96,15,'##dsmmmssda'),(97,15,'##')): paint(LOW, *r)
for r in ((89,33,'##sssd#'),(90,33,'##ssss#'),(91,33,'#sssss#')): paint(LOW, *r)
NLEG = cut(lambda x, y: 73 - (3 if y > 108 else 0) <= x <= 84 and not (CAPE0.getpixel((x, y))[3] and y < 116), LOW)
FLEG = cut(lambda x, y: x >= X0 + (33 if y < 111 else 32 if y < 112 else 31 if y < 113 else 30 if y<115 else 26) and x < 103, LOW)
for y in range(89, 108): paint(FLEG, y, 25, '########')
TAB = cut(lambda x, y: 89 <= y <= 115 and {111:26,112:26,113:27,114:27,115:27}.get(y, 25 if y > 95 else 26) <= x - X0 <= {110:33,111:32,112:31,113:30,114:30,115:29}.get(y, 34), B)
for y in (89, 90, 91): paint(TAB, y, 26, 'apqqqqqpa')
paint(TAB, 89, 26, 'appppppp#')
PAUL = cut(lambda x, y: x >= 93 and y <= 71 and y >= 57 and x <= 101, B)
SKULL = None
# ---- drawing
def leg(o, part, top, foot, sink, rows, knee=0, ky=107, lift=0):
    """top/foot = x shift at the hip / foot; sink px shorter: whole rows taken out (or doubled) in the thigh and shin"""
    p = part.load(); ys = list(range(89, 132)); k = sink + lift
    for r in rows[:max(0, k)]: ys.remove(r)
    for r in rows[:max(0, -k)]: ys.insert(ys.index(r), r)
    t = new(); q = t.load(); y1 = 131 - lift; n = len(ys)
    for j, y in enumerate(ys):
        Y = y1 - (n - 1 - j); f = min(1, max(0, (y - 92) / 28)); dx = round(top + (foot - top) * f + knee * max(0, 1 - abs(y - ky) / 15))
        for x in range(60, 110):
            if p[x, y][3]: q[x + dx, Y] = p[x, y]
    o.alpha_composite(t)
def cloth(o, part, dx, dy, sway, y0, y1):
    p = part.load(); q = o.load()
    for y in range(y0, y1):
        f = max(0, (y - y0) / (y1 - y0)); s = round(dx + sway * f ** 1.4)
        for x in range(55, 110):
            if p[x, y][3] and y + dy < 131: q[x + s, y + dy] = p[x, y]
TONE = 'adsml'
def limb(o, a, b, w0, w1, dark=0, plates=(), bands=()):
    q = o.load(); dx, dy = b[0] - a[0], b[1] - a[1]; n = math.hypot(dx, dy); dx /= n; dy /= n; nx, ny = -dy, dx
    if nx * -.55 + ny * -.83 < 0: nx, ny = -nx, -ny
    for y in range(N):
        for x in range(N):
            ax, ay = x + .5 - a[0], y + .5 - a[1]; u = ax * dx + ay * dy; v = ax * nx + ay * ny
            if not -1 <= u <= n + 1: continue
            w = w0 + (w1 - w0) * min(1, max(0, u / n))
            if abs(v) > w + 1: continue
            if abs(v) > w: q[x, y] = INK; continue
            r = v / w; k = 3 if .1 < r < .62 else 2 if r > -.35 else 1
            c = P[TONE[max(1, k - dark)]]
            for f in plates:
                if abs(u - f * n) < .55: c = P['a']
            for f in bands:
                if abs(u - f * n) < 1.05: c = P['o' if r > .1 else 'G' if r > -.5 else 'g']
            q[x, y] = c + (255,)
def cop(o, c, r=4.0):               # the elbow plate
    q = o.load()
    for y in range(N):
        for x in range(N):
            dx, dy = x + .5 - c[0], y + .5 - c[1]; d = math.hypot(dx, dy)
            if d > r + .6: continue
            q[x, y] = INK if d > r - .45 else P['l' if dx + dy < -2.2 and d < 2.7 else 'm' if dx + dy < -1 else 's' if dx + dy < 2.4 else 'd'] + (255,)
def shaft(o, pm, deg, L=41):
    r = math.radians(deg); dx, dy = math.cos(r), math.sin(r); nx, ny = -dy, dx; q = o.load()
    if ny > 0: nx, ny = -nx, -ny
    for y in range(N):
        for x in range(N):
            ax, ay = x + .5 - pm[0], y + .5 - pm[1]; u = ax * dx + ay * dy; v = ax * nx + ay * ny
            if not (0 <= u <= L + 1 and abs(v) <= 2.55): continue
            pom = u < 6
            if abs(v) <= 1.55 and u > 1: q[x, y] = P[('o' if v > .4 else 'G') if pom else ('m' if v > .5 else 's' if v > -.6 else 'd')] + (255,)
            else: q[x, y] = INK
A0 = -17.0; PIV = (108.3, 82.8); DN, DF, L = 9.2, 32.5, 41
E0 = (69.0, 81.5); FC = (78.7, 91.8); TH0 = math.degrees(math.atan2(FC[1] - E0[1], FC[0] - E0[0])); FL = math.hypot(FC[0] - E0[0], FC[1] - E0[1])
FF = (101.2, 84.6)
def pose(deg, th, dx, dy, head=(0, 0), step=0, lift=0, cape=0, tab=0, knee=0, far=(101, 86)):
    """deg shaft angle, th near forearm angle, dx,dy the trunk's move, step/lift the front foot"""
    o = new(); cloth(o, CAPE, dx, dy, cape, 80, 118)
    leg(o, FLEG, dx, step, dy, (94, 118, 95, 119, 98, 120), knee * .7, 107, lift)
    leg(o, NLEG, dx, 0, dy, (98, 118, 99, 119, 95, 120), knee)
    cloth(o, TAB, dx, dy, tab, 89, 116)
    put(o, TORSO, dx, dy)
    e = (E0[0] + dx, E0[1] + dy); t = math.radians(th); f = (e[0] + FL * math.cos(t), e[1] + FL * math.sin(t))
    r = math.radians(deg); ux, uy = math.cos(r), math.sin(r); pm = (f[0] - DN * ux, f[1] - DN * uy)
    co = (pm[0] + L * ux, pm[1] + L * uy); g = (pm[0] + DF * ux, pm[1] + DF * uy)
    a, b = far, g
    s, el = (97.5 + dx, 71 + dy), (far[0] + dx, far[1] + dy); d = math.hypot(g[0] - el[0], g[1] - el[1])
    b4 = new(); limb(b4, s, el, 3.8, 4.2, 1, (.35,), (.62,)); o2 = new(); o2.alpha_composite(b4); o2.alpha_composite(o); o = o2
    limb(o, el, g, 4.0, 3.2, 0, (.35,), (.66,)); cop(o, el)
    put(o, cut(lambda x, y: True, PAUL), dx, dy)
    shaft(o, pm, deg); h = turn(H8, PIV, co, deg - A0); gem(h, co, deg); put(o, h); put(o, turn(F8, FF, g, deg - A0))
    q = o.load()
    for y in range(N):
        for x in range(N):
            h2 = math.hypot(x + .5 - e[0], y + .5 - e[1] + 1)
            if h2 < 4.9: q[x, y] = INK if h2 > 3.6 else P['d'] + (255,)   # the crook of the elbow
    put(o, turn(R8, E0, e, th - TH0)); put(o, turn(N8, FC, f, deg - A0))
    clean(o); return o, dict(near=f, far=g, collar=co, elbow=el, fd=d)
def clean(o):
    q = o.load(); seen = set(); best = []
    comps = []
    for y in range(N):
        for x in range(N):
            if q[x, y][3] and (x, y) not in seen:
                st = [(x, y)]; seen.add((x, y)); c = []
                while st:
                    a, b = st.pop(); c.append((a, b))
                    for i in (-1, 0, 1):
                        for j in (-1, 0, 1):
                            m = (a + i, b + j)
                            if 0 <= m[0] < N and 0 <= m[1] < N and m not in seen and q[m][3]: seen.add(m); st.append(m)
                comps.append(c)
    comps.sort(key=len)
    for c in comps[:-1]:
        for m in c: q[m] = (0, 0, 0, 0)
FR = [None,
 dict(deg=8, th=42, dx=0, dy=1, cape=0, far=(100, 85)),
 dict(deg=30, th=27, dx=1, dy=4, knee=2, cape=-1, far=(101, 85)),
 dict(deg=44, th=12, dx=1, dy=6, knee=4, cape=-2, tab=-1, far=(101, 85)),
 dict(deg=16, th=32, dx=4, dy=4, knee=2, step=4, lift=2, cape=-4, tab=-1, far=(102, 85)),
 dict(deg=-14, th=22, dx=6, dy=1, step=8, cape=-6, tab=-2, far=(101, 85)),
 dict(deg=-32, th=26, dx=7, dy=-2, step=8, cape=-5, tab=0, far=(103, 87)),
 dict(deg=-42, th=29, dx=7, dy=-2, step=8, cape=-2, tab=2, far=(103, 87)),
 dict(deg=0, th=44, dx=3, dy=3, knee=1, step=4, lift=1, cape=1, tab=1, far=(101, 85)),
 None]
MS, HIT, OX, OY = 1100, 6, 90.02, 132
if __name__ == "__main__":
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else D; fs = []
    for k, p in enumerate(FR):
        if p is None: im = REST.copy()
        else: im, i = pose(**p); print(k, {a: tuple(round(z) for z in b) if isinstance(b, tuple) else round(b, 1) for a, b in i.items()}, im.getbbox())
        im.save(out / f"frame_{k:03d}.png"); fs.append(im)
    (out / "anchor.json").write_text(json.dumps(dict(ox=OX, oy=OY, ms=MS, hit=HIT)) + "\n")
    x0 = min(f.getbbox()[0] for f in fs) - 3; y0 = min(f.getbbox()[1] for f in fs) - 3; x1 = max(f.getbbox()[2] for f in fs) + 3; y1 = 135
    S = Image.new("RGBA", ((x1 - x0) * len(fs), y1 - y0), (120, 140, 90, 255)); G = []
    for k, f in enumerate(fs):
        S.alpha_composite(f.crop((x0, y0, x1, y1)), (k * (x1 - x0), 0)); g = Image.new("RGBA", (x1 - x0, y1 - y0), (120, 140, 90, 255)); g.alpha_composite(f.crop((x0, y0, x1, y1))); G.append(g.resize((g.width * 3, g.height * 3), 0).convert("RGB"))
    S.resize((S.width * 3, S.height * 3), 0).convert("RGB").save(out / "strip.png")
    G[0].save(out / "loop.gif", save_all=True, append_images=G[1:], duration=MS // len(fs), loop=0, disposal=1)
