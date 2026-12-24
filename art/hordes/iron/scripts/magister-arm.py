# magister-arm.py: ONE quiet free arm for the Aegis Magister in every clip (owner, 2026-12-23: "Non staff arm is doing weird
# and different stuff in like all his animations"). Reads the frames as they were (frames/magister/old-arm/), writes walk,
# ward2, wardWalk and attack again. One head, hood and shoulders, one sleeve and one hand a view, placed per frame; the legs,
# hems and staff work are the old frames' own.
import os, sys, glob, importlib.util
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('walkcast', HERE + '/walkcast.py'); wc = importlib.util.module_from_spec(spec); spec.loader.exec_module(wc)
from_old = lambda d: [wc.hard(f) for f in wc.load('magister/old-arm/' + d)]
on, shift, over, red, INK, join, span, WARD, ink = wc.on, wc.shift, wc.over, wc.red, wc.INK, wc.join, wc.span, wc.WARD, wc.ink
C = {k: (int(v[:2], 16), int(v[2:4], 16), int(v[4:], 16), 255) for k, v in dict(K='000005', d='1a1c26', m='292b34', l='36373f',
     R='b91826', r='961724', u='77071d', s='f0bc92', t='dc9d7d', b='b96e55').items()}
SWING = [2, 1, 0, -1, -1, -1, 0, 1]          # the hand, side view, px forward: opposite the staff arm, one pass a stride
LIFT = [1, 1, 0, -1, -1, -1, 0, 1]           # seen end-on the same swing is a pixel of reach
bright = lambda f: on(f) & (f[..., 0] > 120) & (f[..., 1] < 70) & (f[..., 2] < 70)

def stamp(a, rows, x0, y0):
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch != '.' and 0 <= y0 + j < a.shape[0] and 0 <= x0 + i < a.shape[1]: a[y0 + j, x0 + i] = C[ch]
    return a
# the side view's arm: ward2's own quiet arm (x 60, y 48), sleeve to cuff to hand
ARM_SE = ['KKK.', 'KdK.', 'KdK.', 'KmmK', 'KmmK', 'KmmK', 'KdmK', 'KdmmK', 'KdmmK', 'KdmmK', 'KdmuK', 'KurRK', 'KKKmsK', '.KtutK', '.KbdtK', '.KbdtK', '.KbtK', '..KK']
def arm_side(a, x, y, sw):
    n = len(ARM_SE)
    for j, r in enumerate(ARM_SE): stamp(a, [r], x + int(round(sw * max(0, j - 2) / (n - 4))), y + j)
    return a
# toward us: the wide sleeve on his left (screen right); away: on screen left
ARM_S = ['KllmK..', 'KmllmK.', 'KmllmK.', 'KmllmK.', 'KmllmK.', 'KmlllmK', 'KmlllmK', 'KmlllmK', 'KdmllmK', 'KuRRrK.', 'KKKKKK.', '.KstbK.', '.KsstK.', '.KsstK.', '..KttK.', '...KK..']
ARM_N = ['.KmmmK', '.KmmdK', 'KmllmK', 'KmllmK', 'KmllmK', 'KmllmK', 'KmllmK', 'KmllmK', 'KmlmdK', 'KRRruK', 'KKKKKK', 'KsstK.', 'KsttK.', 'KstbK.', '.KttK.', '..KK..']
def arm_end(a, rows, x, y, lift):
    rows = rows[:7] + ([] if lift < 0 else [rows[7]]) + ([rows[7]] if lift > 0 else []) + rows[8:]
    return stamp(a, rows, x, y)

def tall(f): return np.vstack([np.zeros((32, f.shape[1], 4), int), f])
def grids(a): H, W = a.shape[:2]; return np.arange(W)[None, :].repeat(H, 0), np.arange(H)[:, None].repeat(W, 1)

# ---- toward us and away: the body without staff or arms, then the staff arm of ward frame k over it
def south_body(i, lift):
    w = [tall(f) for f in from_old('walk/south')]; X, Y = grids(w[0]); T = w[0].copy(); a = w[i].copy()
    top = lambda f: int(np.nonzero(red(f)[:, 50:58].any(1))[0][0])
    dy = top(a) - top(w[0])
    for y in range(81, 100):                                  # his side behind the arm
        e = int(round(np.interp(y, [81, 99], [60, 62]))); T[y, e + 1:] = 0; T[y, e] = INK
        for x in range(58, e): T[y, x] = C['m'] if x < e - 1 else C['d']
    T[(X <= 45) & (Y > 60)] = 0
    for y in range(82, 100):
        l = int(round(np.interp(y, [82, 99], [46, 45]))); T[y, :l] = 0; T[y, l] = INK
        for x in range(l + 1, 48):
            if not on(T)[y, x] or ink(T)[y, x]: T[y, x] = C['m']
    # legs and hem: this frame's, staff lifted off (the robe behind it from the clean step)
    sx = 47 if i >= 4 else 41; ref = shift(w[0], 2 if i >= 4 else 0, dy)
    st = (X <= sx) & (Y > 90); p = a.copy(); p[st] = 0
    if i >= 4: m = st & on(ref) & (X >= 42); p[m] = ref[m]
    p[(X >= 62) & (Y < 99 + dy)] = 0
    if i >= 4: p = shift(p, -1, 0)
    s = 99 + dy; T = shift(T, 0, dy)
    def mk(f, y, near):
        q = span(on(f)[y]); m = np.nonzero(red(f)[y])[0]
        if q is None: return None
        r = []
        for c in near:
            z = [x for x in m if abs(x - c) <= 3]
            if not z: return None
            r.append(int(min(z, key=lambda x: abs(x - c))))
        return [q[0]] + r + [q[1]]
    o = join(T, p, s, [45, 49, 57, 62], lambda y: mk(p, y, (50, 58)) if y < s + 12 else None, 9)
    arm_end(o, ARM_S, 60, 82 + dy, lift); return o, dy
def south_staff(o, dy, k):
    ck = from_old('ward2/south')[k]; X, Y = grids(ck); red_ = red
    face = lambda f: wc.headx(f, 60, 72, 46, 66); top = lambda f: int(np.nonzero(red_(f)[:, 50:58].any(1))[0][0])
    ref = tall(from_old('walk/south')[0]); dx = int(round(face(ref) - face(ck))); ddy = top(ref) + dy - top(ck)
    ca = shift(ck, dx, ddy); raised = 1 <= k <= 9
    cut = 46 if not raised else 47 + dx if k in (1, 9) else 48 + dx
    o[(X <= cut) & (Y <= 90)] = 0; o[(X <= 48) & (Y < 62 + dy)] = 0
    arm = (X <= cut) & (Y <= 90); skin = on(ca) & (ca[..., 0] > 200) & (ca[..., 1] > 130) & (ca[..., 2] > 90) & (X <= 50 + dx) & (Y < 95) & (Y > 60)
    over(o, ca, arm | (wc.grow(skin) & (X <= 50 + dx) & raised) | (Y < 60 + dy))
    cx = {0: 36, 1: 42, 9: 42, 10: 36}.get(k, 47) + dx; over(o, ca, (abs(X - cx) <= 2) & (Y > 90)); return o

def north_body(i, lift):
    w = [tall(f) for f in from_old('walk/north')]; X, Y = grids(w[0]); T = w[2].copy(); a = w[i].copy()
    top = lambda f: int(np.nonzero(red(f)[:, 52:60].any(1))[0][0])
    dy = top(a) - top(w[0]); T = shift(T, 0, top(w[0]) - top(T)); T[(X <= 48) & (Y >= 83)] = 0
    for y in range(83, 92): T[y, 48] = T[y, 49] = INK
    B = 91 + dy; p = a.copy(); p[(X >= 61) & (Y <= B)] = 0; p[(X >= (65 if i >= 4 else 67)) & (Y > B)] = 0
    if i >= 4:
        for y in range(B + 1, 117):
            e = int(round(np.interp(y, [B, 111], [62, 65]))); row = p[y]
            if y <= 110 + dy:
                src = row[59].copy(); row[60:e] = src
                if y > 108 + dy: row[e - 3:e] = (124, 14, 32, 255)
                row[e] = INK; row[e + 1:] = 0
            elif y >= 113 + dy: row[63:] = 0
    for y in range(B, 103):                                   # the skirt's other side, behind the old arm
        e = int(round(np.interp(y, [B, 102], [48, 46]))); p[y, :e] = 0; p[y, e] = INK
        for x in range(e + 1, 50):
            if ink(p)[y, x] or p[y, x, 0] > 70: p[y, x] = C['m']
    o = p; T = shift(T, 0, dy); o[Y <= B] = 0; over(o, T, (Y <= B) & (X <= 61))
    arm_end(o, ARM_N, 43, 82 + dy, lift); return o, dy
def north_staff(o, dy, k):
    ck = from_old('ward2/north')[k]; X, Y = grids(ck); ca = shift(ck, 0, dy); B = 91 + dy
    o[(X >= 61) & (Y <= B)] = 0; over(o, ca, (X >= 61) & (Y <= B)); over(o, ca, (X >= 65) & (Y > B)); return o

# ---- side view
SCX = [41, 43, 45, 49, 58, 55, 50, 47]; DYS = [0, 1, 0, 0, 1, 1, 0, 0]
def tidy(o, i, s):
    """frames 6, 7: his front trim one clean line across the join"""
    if i not in (6, 7): return
    end = int(np.nonzero(bright(o)[s + 11, 51:58])[0][0]) + 51
    for y in range(s - 1, s + 11):
        t = int(round(np.interp(y, [s - 1, s + 11], [54, end])))
        for x in range(51, 59):
            if red(o)[y, x] or (o[y, x, 0] > 90): o[y, x] = C['d']
        o[y, t] = C['r']; o[y, t + 1] = C['K']
    far = int(np.nonzero(red(o)[s + 11, 58:66])[0][0]) + 58          # and the far one
    for y in range(s, s + 11):
        t = int(round(np.interp(y, [s, s + 11], [60, far]))); r = span(on(o)[y])[1]
        for x in range(58, r):
            if red(o)[y, x] or ink(o)[y, x]: o[y, x] = C['m']
        o[y, t] = C['r']; o[y, t - 1] = C['K']
def side_lower(i): return wc.magister_plate(from_old('walk/south-east'), i, DYS[i], 1, SCX[i], 65 + DYS[i])
def side_walk(i):
    w = from_old('walk/south-east'); X, Y = grids(w[0]); a = w[i]; dy = DYS[i]; T = w[0].copy()
    T[((X <= 43) & (Y < 50)) | ((X <= 46) & (Y < 33))] = 0; tip = shift(w[5], 0, -1)       # staff off; his hood's tip behind it
    over(T, tip, (X <= 48) & (Y >= 30) & (Y <= 40) & ~on(T) & (red(tip) | (ink(tip) & wc.grow(red(tip) | red(T)))))
    T[(X <= 45) & (Y >= 50)] = 0                              # staff and staff sleeve off; his back
    for y in range(51, 66):
        l = int(round(np.interp(y, [51, 65], [48, 46]))); T[y, :l] = 0; T[y, l] = INK
        for x in range(l + 1, 50):
            if ink(T)[y, x] or not on(T)[y, x]: T[y, x] = C['m']
    T[(X >= 61) & (Y >= 49) & (Y < 70)] = 0                   # the old free arm off; the robe's front edge
    for y in range(49, 66): T[y, 59] = C['K']; T[y, 60] = C['m'] if y > 51 else C['K']; T[y, 61] = C['K']
    p = side_lower(i); s = 65 + dy; T = shift(T, 0, dy)
    pm = lambda y: (lambda q, m: [q[0], int(m[0]) + 50, q[1]] if q and len(m) else None)(span(on(p)[y]), np.nonzero(bright(p)[y, 50:57])[0])
    q = span(on(T)[s - 1]); o = join(T, p, s, [q[0], 54, 61], lambda y: pm(y) if y < 80 else None, 9)
    tidy(o, i, s)
    arm_side(o, 61, 48 + dy, SWING[i])
    # the staff arm and staff, this frame's own
    cx = SCX[i]; xa, xm = [(47, 47), (48, 48), (48, 48), (48, 51), (54, 60), (52, 58), (47, 52), (47, 50)][i]
    patch = ((X <= xa) & (Y >= 50 + dy) & (Y <= 61 + dy)) | ((X <= xm) & (Y >= 55 + dy) & (Y <= 61 + dy))
    back = np.array([[span(on(o)[y])[0] if span(on(o)[y]) else 99] for y in range(112)])
    over(o, a, patch & (on(a)) & ~((X <= 41) & (Y > 60 + dy) & (cx > 44)))
    body_red = red(a) & (Y >= 31)
    over(o, a, (Y < 31) & (abs(X - cx) <= 6)); over(o, a, (Y >= 31) & (Y < 34) & (abs(X - cx) <= 4) & ~body_red & (~ink(a) | (abs(X - cx) <= 2)))
    over(o, a, (Y >= 34) & (Y < 40) & (abs(X - cx) <= 1) & ~red(a)); over(o, a, (abs(X - cx) <= 1) & (Y >= 40)); over(o, a, (Y >= 85) & (abs(X - cx) <= 3) & ((a[..., 0] > 120) & (a[..., 1] > 60) | (wc.grow((a[..., 0] > 120) & (a[..., 1] > 60)) & ink(a))))
    return o
def side_wardwalk(j):
    i = j % 8; w = from_old('walk/south-east'); ck = from_old('ward2/south-east')[WARD[j]]; X, Y = grids(ck)
    dy = DYS[i]; dx = [1, 1, 1, 1, 1, 1, 2, 1][i]; s = 65 + dy; ca = shift(ck, dx, dy); body = ca.copy(); tx = 51 + dx
    for y in range(50, 90): body[y, tx - 1:tx + 2] = body[y, tx - 2]
    body[(X >= 61 + dx) & (Y >= 49 + dy)] = 0
    for y in range(49 + dy, s): body[y, 60 + dx] = C['m'] if y > 51 + dy else C['K']; body[y, 61 + dx] = C['K']
    p = side_lower(i)
    pm = lambda y: (lambda q, m: [q[0], int(m[0]) + 50, q[1]] if q and len(m) else None)(span(on(p)[y]), np.nonzero(bright(p)[y, 50:57])[0])
    q = span(on(body)[s - 1]); o = join(body, p, s, [q[0], 53 + dx, 61 + dx], lambda y: pm(y) if y < 80 else None, 9)
    tidy(o, i, s); arm_side(o, 60 + dx, 48 + dy, SWING[i])
    over(o, ca, (abs(X - tx) <= 1) & (Y >= 50)); over(o, ca, (abs(X - tx) <= 3) & (Y > 74) & (ca[..., 0] > 150) & (ca[..., 1] > 70)); return o

exec(open(HERE + '/magister-attack.py').read()) if os.path.exists(HERE + '/magister-attack.py') else None

def save(d, frames, P):
    d = wc.ROOT + 'magister/' + d; os.makedirs(d, exist_ok=True)
    for f in glob.glob(d + '/frame_*.png'): os.remove(f)
    for k, f in enumerate(frames): Image.fromarray(wc.snap(f, P).astype('uint8'), 'RGBA').save(f'{d}/frame_{k:03d}.png')
    print(d.split('frames/')[1], len(frames))
if __name__ == '__main__':
    O = 'magister/old-arm/'; P = wc.palette(*[O + c + '/' + v for c in ('walk', 'ward2') for v in ('south-east', 'south', 'north')], O + 'attack/south-east')
    for v, body, staff in (('south', south_body, south_staff), ('north', north_body, north_staff)):
        save('walk/' + v, [staff(*body(i, LIFT[i]), 0)[32:] for i in range(8)], P)
        save('ward2/' + v, [staff(*body(0, 0), k) for k in range(11)], P)
        save('wardWalk/' + v, [staff(*body(j % 8, LIFT[j % 8]), WARD[j]) for j in range(12)], P)
    save('walk/south-east', [side_walk(i) for i in range(8)], P)
    save('ward2/south-east', from_old('ward2/south-east'), P)
    save('wardWalk/south-east', [side_wardwalk(j) for j in range(12)], P)
    if 'attack' in globals(): save('attack/south-east', attack(), P)
