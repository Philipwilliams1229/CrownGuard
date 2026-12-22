"""Spire 1: today's tower in the PixelLab look. Same height, same crown, same crescent and crystals."""
from tower import *
from mage import mage
def build(crew=True, f=0):
    b, fr = art(), art()
    rf = lambda y: 22 + np.clip((y + 40) / 52, 0, 1) * 2.4
    crescent(b, 0, FEET - 32, 23)
    bot = -70
    foot_y = 5
    m, u = shaft(b, rf, DECK, foot_y)
    b.shade(m & (b.Y < -51 + np.sqrt(1 - np.clip(b.X / 22, -1, 1) ** 2) * 7), 0.34); b.shade(m & (b.Y < -55 + np.sqrt(1 - np.clip(b.X / 22, -1, 1) ** 2) * 7), 0.34)
    moss(b, m, -18, -8, 7, 20, 5); moss(b, m, -20, -44, 4, 9, 6); moss(b, m, 21, 2, 6, 9, 8)
    window(b, -13, -36, 2.6, 8, skew=0.12); window(b, 14, -54 + 16, 2.4, 8, skew=-0.12) if False else None
    corbels(b, 30, 22, -72)
    banner(b, 0, -61, 7, 27)
    foot(b, 25, foot_y + 1)
    door(b, 0, 11)
    tufts(b, 26, 6)
    crown(b, fr)
    b.glow(16, -18, 17, (190, 120, 255), [0.8, 0.7, 0.85, 0.65][f // 2 % 4])
    torch(b, 16, -13); flame(b, 16, -14, 'gem', f // 2)
    b.glow(-13, -32, 11, (255, 190, 90), 0.5)
    for A in (b, fr):
        for s in (-1, 1): A.glow(s * 27.5, -97, 14, (190, 120, 255), 0.7)
    for s in (-1, 1): crystal(fr, s * 27.5, -93, 14, 3.1)
    o = art(); o.over(b)
    if crew: M = mage(); M.glow(14, -131, 22, (200, 140, 255), pulse(f)); o.over(M)
    o.over(fr)
    return o
