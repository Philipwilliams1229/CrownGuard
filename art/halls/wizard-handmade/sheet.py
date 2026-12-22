"""Builds the frames and the family line-up (the approved archer tower, both spires, heroes, horde)."""
import glob, sys, json, subprocess
from PIL import Image
import numpy as np
import one, two
from kit import rnd
R = '/home/user/CrownGuard/art/'
def crop(p):
    im = Image.open(p).convert('RGBA'); return im.crop(im.getbbox())
fr = {k: [m.build(f=f).image() for f in range(8)] for k, m in (('one', one), ('two', two))}
for k, l in fr.items():
    l[0].save(f'out/spire-{k}.png')
    s = Image.new('RGBA', (132 * 8, 204)); [s.paste(im, (132 * i, 0)) for i, im in enumerate(l)]; s.save(f'out/strip-{k}.png')
one.build(crew=False).image().save('out/spire-one-empty.png'); two.build(crew=False).image().save('out/spire-two-empty.png')
def turf(w, h, road=None):
    a = np.zeros((h, w, 3), np.uint8); a[:] = (130, 178, 86); y, x = np.mgrid[0:h, 0:w]
    n = lambda sx, sy, s: rnd(x // sx, y // sy, s)
    b = np.sin(x / 31 + np.sin(y / 17) * 1.4) + np.sin(y / 13 + x / 57); a[b > 1.0] = (138, 186, 92); a[b < -1.1] = (121, 168, 80)
    t = (rnd(x, y // 2, 5) > 0.992); a[t] = (108, 154, 70)
    if road:
        y0, y1 = road; e0 = y0 + np.round(1.6 * np.sin(x / 11) + 1.2 * np.sin(x / 5 + 1)); e1 = y1 + np.round(1.6 * np.sin(x / 13 + 2) + np.sin(x / 4))
        m = (y >= e0) & (y <= e1); a[(y >= e0 - 1) & (y <= e1 + 1)] = (92, 122, 58); a[m] = (200, 164, 108)
        a[m & (y < e0 + 2)] = (160, 122, 76); q = m & (np.sin(x / 19) + np.sin(y / 4 + x / 40) > 1.1); a[q] = (210, 176, 120); a[m & (rnd(x // 2, y, 9) > 0.988)] = (166, 130, 84)
    return Image.fromarray(a, 'RGB').convert('RGBA')
def shadow(c, x, y, rx, ry):
    yy, xx = np.mgrid[0:c.height, 0:c.width]; m = ((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2 <= 1
    s = np.zeros((c.height, c.width, 4), np.uint8); s[m] = (42, 28, 44, 84); c.alpha_composite(Image.fromarray(s, 'RGBA'))
def stand(c, im, x, y, sh=None):
    if sh: shadow(c, x + sh[2], y + sh[3], sh[0], sh[1])
    c.alpha_composite(im, (int(x - im.width // 2), int(y - im.height)))
heroes = [crop(R + f'heroes/{h}-pixellab/frames/idle/frame_000.png') for h in ('aldric', 'wren', 'osric', 'hale', 'ysolde')]
horde = [crop(sorted(glob.glob(R + f'hordes/greenwood/frames/{f}/walk/south-east/*.png'))[0]) for f in ('goblin', 'goblin-bare', 'orc', 'shaman', 'necro', 'troll', 'hobgoblin')]
archer = Image.open(R + 'halls/archer-pixellab/round1/r2_B1_green.png').convert('RGBA'); archer = archer.crop(archer.getbbox())
def scene(kinds):
    W, H = 500, 344; c = turf(W, H, (272, 332)); hs = {0: 'archer', 1: 'one', 2: 'two'}
    base = 186
    stand(c, archer, 84, base, (33, 8, 7, -6))
    for k, x in (('one', 250), ('two', 410)): shadow(c, x + 7, base - 3, 33, 8); c.alpha_composite(fr[k][0], (x - 66, base - 184 - 14 + 0))
    for i, im in enumerate(heroes): stand(c, im, 56 + i * 97, 252, (13, 4, 2, -2))
    x = 34
    for im, dy in zip(horde, (0, 7, -4, 6, -2, 4, -3)): stand(c, im, x, 318 + dy, (max(9, im.width * .36), 4, 2, -2)); x += 71
    return c
c = scene(0); c.save('out/lineup.png')
c.resize((c.width * 3, c.height * 3), 0).save('/tmp/claude-0/s/219001787376/scratchpad/wz/scene.png')
