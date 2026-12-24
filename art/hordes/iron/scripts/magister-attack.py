# (run from magister-arm.py) the attack with both hands on the staff: the free hand takes the shaft at the start of the
# wind-up, leads the thrust, lets go into the rest pose (frames 8, 9 = the ward's quiet stance)
def seg(px, py, a, b):
    vx, vy = b[0] - a[0], b[1] - a[1]; t = np.clip(((px - a[0]) * vx + (py - a[1]) * vy) / max(1e-6, vx * vx + vy * vy), 0, 1)
    return np.hypot(px - a[0] - t * vx, py - a[1] - t * vy), t, (px - a[0]) * vy - (py - a[1]) * vx
def limb(a, pts, r):
    X, Y = grids(a); best = np.full(X.shape, 99.); side = np.zeros(X.shape)
    for p, q in zip(pts, pts[1:]):
        d, t, s = seg(X, Y, p, q); m = d < best; best[m] = d[m]; side[m] = s[m]
    a[best <= r + 1] = C['K']; a[best <= r] = C['m']; a[(best <= r) & (best > r - 1.2) & (side < 0)] = C['d']; a[(best <= r - 1) & (side > 0)] = C['l']
def shaft(a, p, q, butt=None):
    X, Y = grids(a); d, t, s = seg(X, Y, p, q); a[d <= 1.4] = C['K']; a[d <= 0.6] = C['l']
    if butt is not None:
        u = np.array(q, float) - np.array(p, float); u /= np.hypot(*u); d, t, s = seg(X, Y, tuple(np.array(q) - u * 3), q)
        a[d <= 2.2] = C['K']; a[d <= 1.3] = (219, 105, 37, 255); a[(d <= 1.3) & (t > 0.3) & (s > 0)] = (224, 169, 50, 255)
HAND = ['KKKKK', 'KsstK', 'KstbK', 'KKKKK']
def fist(a, at, frm):
    """cuff across the wrist, fist round the shaft"""
    X, Y = grids(a); v = np.array(at, float) - np.array(frm, float); v /= max(1e-6, np.hypot(*v)); w0 = np.array(at) - v * 3
    d = np.abs((X - w0[0]) * v[0] + (Y - w0[1]) * v[1]); e = np.abs((X - w0[0]) * -v[1] + (Y - w0[1]) * v[0])
    a[(d <= 0.9) & (e <= 2.4)] = C['r']; a[(d <= 0.9) & (e <= 1.2)] = C['R']
    stamp(a, HAND, int(round(at[0])) - 2, int(round(at[1])) - 2)
WIND = {  # near hand, butt, free hand, far shoulder, elbow, the robe's front edge at y 48 and 66
    0: ((47, 37), (62, 61), (57, 53), (60, 46), (64, 52), (60, 62)),
    1: ((43, 33), (65, 57), (58, 50), (59, 46), (64, 52), (58, 61)),
    2: ((40, 33), (66, 56), (58, 49), (58, 46), (63, 52), (58, 61)),
    3: ((51, 38), (60, 60), (57, 52), (61, 46), (65, 52), (60, 63))}
THRUST = {4: ((77, 57), (68, 53)), 5: ((77, 67), (71, 59)), 6: ((78, 69), (72, 60)), 7: ((69, 60), (65, 50))}
def attack():
    fr = from_old('attack/south-east'); out = []
    for k, a in enumerate(fr):
        a = a.copy(); X, Y = grids(a)
        if k in WIND:
            near, butt, hand, sh, el, ed = WIND[k]; warm = on(a) & (a[..., 0] > 110) & (a[..., 0] > a[..., 2] + 30)
            for y in range(48, 67):
                e = int(round(np.interp(y, [48, 66], ed))); a[y, e + 1:] = 0; a[y, e] = INK
                for x in range(e - 4, e):
                    if warm[y, x] and not (red(a)[y, x] and y > 60): a[y, x] = C['m']
            old = near_hand(fr[k], near); v = np.array(butt, float) - near; v /= np.hypot(*v)
            pad = (X >= sh[0] - 2) & (X <= sh[0] + 4) & (Y >= 40) & (Y <= 47) & on(a); limb(a, [sh, el, hand], 2.0); over(a, fr[k], pad & ((fr[k][..., 0] > 60) | (Y < 44))); shaft(a, tuple(np.array(near) + v * 3), butt, 1); fist(a, hand, el)
        elif k in THRUST:
            hand, sh = THRUST[k]
            if k in (5, 6):
                m = red(a) & (X >= 67) & (Y < 64) & (Y > 56); a[m] = C['d']
            limb(a, [sh, hand], 1.7); fist(a, hand, sh)
        out.append(a)
    return out
def near_hand(a, p): return None
