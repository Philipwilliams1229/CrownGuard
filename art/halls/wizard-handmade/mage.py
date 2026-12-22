"""The spire's long-beard, drawn to stand beside the PixelLab crews: about 48 px to the brim,
turned three quarters to the right, staff in the near hand. Every length is from his feet."""
from kit import *
W, H, OX, OY = 132, 204, 66, 184
def folds(A, x, w, k, seed): return np.sin((A.X - x) * k + A.noise(6, 14, seed) * 3)
def mage(fx=0, fy=-86, k=0.89, robe='cloth', orb='gem'):
    A = Art(W, H, OX, OY); A.X = (A.X - fx) / k; A.Y = (A.Y - fy) / k; A.k = k; A.ox += fx; A.oy += fy
    X, Y = A.X, A.Y
    n = lambda sx, sy, s: A.noise(sx, sy, s)
    # the cloak's back edge, blown a little west
    m = A.poly([(-6, -33), (3, -34), (4, -4), (-5, 0), (-15, -1), (-13, -12), (-11, -24)])
    A.part(m, 0.34 + 0.02 * (-X - 6) + 0.10 * np.sin(X * 1.1 + Y * 0.12) + n(3, 7, 1) * 0.2, robe)
    hem = m & (Y > -3.2 + 0.0 * X); A.part(hem, 0.52 + n(3, 2, 2) * 0.3, 'gold', line=False)
    # shoes
    A.part(A.ell(5, 0, 4, 1.9), 0.5 - 0.12 * Y, 'oak'); A.part(A.ell(-3, 0.4, 3.4, 1.7), 0.35, 'oak')
    # the robe: a long bell with deep folds, the lit west flank
    m = A.poly([(-7, -33), (6, -33), (7, -24), (6.5, -17), (9, -8), (11, -1), (4, 1), (-6, 1), (-10, -1), (-9, -10), (-7.5, -18), (-8, -26)])
    t = 0.50 - 0.022 * X + np.where(Y > -18, 0.17 * np.sin(X * 1.15 + 0.4 - X * (Y + 18) * 0.018), 0.05 * np.sin(X * 0.8)) + n(2.4, 6, 3) * 0.20 - 0.10 * (Y > -18) * (Y < -14)
    A.part(m, t, robe)
    b = m & (Y > -2.4 - 0.010 * X * X); A.part(b, 0.64 - 0.035 * X + n(3, 2, 5) * 0.3, 'gold', line=False); A.part(m & ~b & (Y > -3.5 - 0.010 * X * X), 0.05, robe, line=False)
    # the front panel, gilt edged
    p = A.poly([(1.2, -17), (5.6, -17), (8.2, -2.6), (1.8, -1.4)]); A.part(p, 0.30 + n(2, 6, 7) * 0.2, robe, line=False)
    for a, c in (((1.2, -17), (1.8, -1.6)), ((5.6, -17), (8.4, -2.8))):
        q, s, _ = A.tube([a, c], 0.75); A.part(q, 0.60 + 0.15 * s, 'gold', line=False)
    # belt and pouch
    q = m & (np.abs(Y + 18 - 0.05 * X) < 1.5); A.part(q, 0.55 - 0.03 * X - 0.12 * (Y + 18), 'oak', line=False); A.part(m & (np.abs(Y + 15.9 - 0.05 * X) < 0.6), 0.04, robe, line=False)
    A.part(A.rect(1.4, -19.6, 4.4, -16.6), 0.8 - 0.12 * (X - 3) - 0.1 * (Y + 18), 'gold')
    A.part(A.ell(-5.5, -14.4, 2.6, 2.9), 0.55 - 0.1 * (X + 5.5) - 0.12 * (Y + 14.4), 'oak')
    # the staff: a gnarled bole, gilt prongs, the lit orb
    m, s, al = A.tube([(16.6, 1), (16, -14), (16.7, -28), (15.8, -42)], [1.1, 1.3, 1.2, 1.5]); A.part(m, 0.50 + 0.32 * s + n(2, 3, 11) * 0.35, 'oak')
    for pr in ([(15.8, -42), (12.4, -46), (11.9, -50), (13.4, -54)], [(15.8, -42), (19.8, -46), (20.4, -50), (18.8, -54)]):
        m, s, _ = A.tube(pr, [1.3, 1.2, 1.0, 0.7]); A.part(m, 0.55 + 0.3 * s, 'gold')
    m = A.ell(16.1, -50.5, 4.1, 4.1); d = np.hypot(X - 14.9, Y + 52); A.part(m, 0.92 - d * 0.125, orb, ink=(40, 14, 74)); A.dots([(14, -53), (15, -53), (14, -52)], (255, 255, 255))
    # the far arm (behind the beard), a wide sleeve toward the staff
    m = A.poly([(3, -32), (8, -31), (17, -26.5), (18.5, -20), (13, -18.5), (8, -22), (3, -24)])
    A.part(m, 0.52 - 0.03 * (Y + 26) * 1.2 - 0.012 * X + 0.12 * np.sin((X + Y) * 0.9) + n(2.5, 3, 13) * 0.2, robe)
    q = A.poly([(15.6, -27.4), (17.8, -26), (19.4, -19.6), (17.4, -19.2)]); A.part(q, 0.62 - 0.06 * (Y + 23), 'gold', line=False)
    A.part(A.ell(17.2, -25.4, 2.5, 2.3), 0.72 - 0.10 * (X - 17) - 0.13 * (Y + 25), 'skin'); A.dots([(18, -25), (17, -24)], RAMP['skin'][1])
    # the shoulder cape with its gilt edge
    m = A.poly([(-3, -37), (4, -37), (9, -32), (9.5, -28.6), (2, -26), (-6, -26.4), (-10.5, -28), (-9, -33)])
    A.part(m, 0.66 - 0.028 * X - 0.035 * (Y + 32) + n(3, 3, 17) * 0.22, robe)
    e = m & ~np.roll(m, -2, 0); A.part(e, 0.66 - 0.035 * X + n(3, 2, 19) * 0.25, 'gold', line=False)
    # the near arm: hangs, sleeve wide, an open hand with the spell gathering in it
    m = A.poly([(-10, -31), (-6, -29.5), (-4.5, -22), (-4, -14.5), (-9, -13), (-13, -15), (-12, -24)])
    A.part(m, 0.62 - 0.035 * (X + 9) - 0.012 * (Y + 22) + 0.12 * np.sin(X * 1.3 + Y * 0.25) + n(2.4, 4, 23) * 0.2, robe)
    q = m & ~np.roll(m, -2, 0) & (Y > -18); A.part(q, 0.60 - 0.05 * (X + 8), 'gold', line=False)
    A.part(A.ell(-8.4, -11.8, 2.1, 2.3), 0.70 - 0.1 * (X + 8.4) - 0.12 * (Y + 12), 'skin')
    # head: skin first, then the beard over the chest, then the hat over the brow
    A.part(A.ell(2.2, -40.4, 5.6, 6), 0.66 - 0.05 * (X - 2) + 0.02 * (Y + 40), 'skin')
    m = A.poly([(-3.8, -41), (-1.5, -39.4), (1, -38.2), (7.4, -38), (8.4, -36), (8.2, -31), (6.6, -26), (4.6, -21), (3.2, -22.6), (0.6, -25), (-2, -30), (-4, -35)])
    A.part(m, 0.66 - 0.026 * X - 0.008 * (Y + 32) + 0.18 * np.sin(X * 1.25 + Y * 0.28) + n(1.8, 5, 29) * 0.22, 'white')
    A.part(A.poly([(1.6, -39), (5, -39.8), (9.2, -37.6), (7.6, -36.2), (4.6, -37), (1.4, -35.8)]), 0.86 - 0.03 * X - 0.12 * (Y + 37.6), 'white', line=False); A.dots([(2, -35), (3, -36), (4, -36), (6, -36), (7, -35), (8, -35)], RAMP['white'][1])
    # eyes, brow, nose
    A.stamp(["WW..WWW", ".ke.ke.", ".se.ne.", "ss.nNss"], 1, -39, {'W': ('white', 4), 'e': (20, 14, 30), 'k': ('white', 3), 's': ('skin', 2), 'n': ('skin', 4), 'N': ('skin', 3)})
    # the hat: a floppy cone bent west, a gilt band, a broad brim
    m, s, al = A.tube([(1.6, -49), (0.6, -55), (-1.6, -60.5), (-5.4, -65), (-9.4, -64.4), (-11.6, -61.6)], [6.6, 5.0, 3.5, 2.4, 1.6, 0.8]); m &= Y < -47.6
    A.part(m, 0.52 + 0.30 * s + n(3, 3, 31) * 0.22 - 0.14 * (np.abs(Y + 58 - X * 0.3) < 1), robe)
    A.dots([(-1, -55), (3, -53), (-3, -60)], RAMP['gold'][5]); 
    q = m & (Y > -52.2 + 0.02 * X * X) ; A.part(q, 0.66 - 0.045 * X + n(2, 2, 33) * 0.2, 'gold', line=False)
    m = ((X - 1.2) / 11.8) ** 2 + ((Y + 48.2 - 0.05 * X) / 2.7) ** 2 <= 1
    A.part(m, 0.72 - 0.026 * X - 0.17 * (Y + 48.6) + n(3, 1.5, 35) * 0.16, robe)
    A.part(m & (Y > -46.9 + 0.05 * X), 0.12, robe, line=False)
    A.X = A.X * k + fx; A.Y = A.Y * k + fy; A.k = 1.0; A.ox -= fx; A.oy -= fy
    return A
if __name__ == '__main__':
    M = mage(); im = M.image(); c = Image.new('RGBA', im.size, (130, 178, 86, 255)); c.alpha_composite(im)
    c.crop((40, 28, 96, 104)).resize((56 * 12, 76 * 12), 0).save('/tmp/claude-0/s/219001787376/scratchpad/wz/m.png')
