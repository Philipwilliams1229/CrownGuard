"""Spire 2: bolder. A battered shaft under a skirt of violet slates, a great round lamplit window,
a blue door, a little stair turret with its own pointed roof, shards floating round the mage."""
from tower import *
from mage import mage
def build(crew=True, f=0):
    b, fr = art(), art()
    rf = lambda y: 19.5 + 5.2 * np.clip((y + 58) / 66, 0, 1) ** 1.8
    foot_y = 5; m, u = shaft(b, rf, DECK, foot_y, seed=11); w = np.sqrt(1 - np.clip(b.X / 20, -1, 1) ** 2)
    b.shade(m & (b.Y < -50 + w * 7), 0.36); b.shade(m & (b.Y < -54 + w * 7), 0.36)
    moss(b, m, -20, -6, 8, 22, 5); moss(b, m, -17, -34, 4, 13, 6); moss(b, m, 6, -24, 4, 3, 9)
    blossoms(b, [(-19, -12), (-15, -4), (-20, -22), (-17, -31), (-12, -10)])
    # the stair turret, hung on the east side
    tx = 24
    b.shade(m & (((b.X - tx + 1) / 13) ** 2 + ((b.Y + 14) / 26) ** 2 < 1), 0.4)
    k = b.poly([(tx - 8.5, -13), (tx + 8.5, -13), (tx + 5, -5), (tx - 1, 1), (tx - 6, -4)]); b.part(k, 0.50 - 0.028 * (b.X - tx) - 0.035 * (b.Y + 7) - np.where(np.mod(b.Y + 13, 4.2) < 1, 0.2, 0), 'trim')
    r = 8.5; uu = np.clip((b.X - tx) / r, -1, 1); L = np.sqrt(1 - uu * uu) * r * SQ
    c = (np.abs(b.X - tx) <= r) & (b.Y >= -40) & (b.Y <= -13 + L); t, _ = masonry(b, tx, r, SQ, 6, 8, 21); b.part(c, t, 'stone')
    g = c & (b.Y > -15.5 + L); b.part(g, 0.66 - 0.40 * uu, 'gold', line=False)
    b.shade(c & (b.Y < -29 + L), 0.4)
    window(b, tx - 1, -23, 1.9, 5)
    slates(b, tx, -61, -35, 0, 12.5, seed=8, power=1.25, row=5.2, lean=2.0, wide=6)
    b.part(b.ell(tx + 2, -61.5, 1.9, 1.9), 0.7 - 0.12 * (b.X - tx - 2) - 0.12 * (b.Y + 61.5), 'gold')
    rose(b, -2, -36, 7.4)
    foot(b, 26, foot_y + 1, seed=14)
    door(b, -2, 11, ramp='blue')
    tufts(b, 27, 6, 8)
    # the crown: a skirt of slates below it, brackets under the skirt
    corbels(b, 28, 19.5, -66, n=7, h=11)
    slates(b, 0, -80, -62, 25, 35, seed=4, power=1.15, row=6, wide=8)
    crown(b, fr, R=28, n=11, wall=7, band=6, mh=6)
    b.glow(-2, -36, 19, (255, 180, 80), 0.55)
    for A in (b, fr):
        for s in (-1, 1): A.glow(s * 26, -98, 13, (190, 120, 255), 0.6)
    for s in (-1, 1): crystal(fr, s * 25.6, -93, 13, 3.0)
    o = art(); o.over(b)
    if crew: M = mage(); M.glow(14, -131, 22, (200, 140, 255), pulse(f)); o.over(M)
    o.over(fr)
    for x, y, h, w, k in [(-27, -127, 8, 3.2, 0), (34, -119, 6.5, 2.6, 3), (-20, -146, 5, 2.2, 5)]: shard(o, x, y + round(1.6 * np.sin((f + k) * np.pi / 4)), h, w)
    for i, p in enumerate([(-34, -114), (30, -134), (-12, -156)]):
        if (f + i * 3) % 8 < 5: spark(o, *p)
    return o
