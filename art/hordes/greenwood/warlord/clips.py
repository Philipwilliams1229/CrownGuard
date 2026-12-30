# Which rolls and frames make each clip, and what is wiped (PixelLab's dust, streaks, cracks, dug hole: the game draws its own effects)
import os
import numpy as np
from PIL import Image
RAW = os.path.dirname(os.path.abspath(__file__)) + "/raw/"
load = lambda r, i: np.asarray(Image.open(f"{RAW}{r}/{i:02d}.png").convert("RGBA")).copy()
yy, xx = np.mgrid[0:224, 0:256]
disc = lambda c, r=18.4: (xx - c[0]) ** 2 + (yy - c[1]) ** 2 <= r * r
def wipe(*boxes, ball=None, r=18.4):                       # clear boxes (x0, y0, x1, y1), sparing the ball
    def f(a):
        m = np.zeros(a.shape[:2], bool)
        for x0, y0, x1, y1 in boxes: m[y0:y1, x0:x1] = True
        if ball: m &= ~disc(ball, r)
        a[m] = 0; return a
    return f
def then(*fs):
    def f(a):
        for g in fs: a = g(a)
        return a
    return f
def put(roll, src, c0, c1, r=17.6):                        # PixelLab's own clean ball from another frame
    def f(a):
        b = load(roll, src); m = disc(c1, r); ys, xs = np.nonzero(m); dy, dx = int(round(c0[1] - c1[1])), int(round(c0[0] - c1[0]))
        ok = (ys + dy < 224) & (xs + dx < 256); a[ys[ok], xs[ok]] = b[ys[ok] + dy, xs[ok] + dx]; return a
    return f
def patch(roll, src, x0, y0, x1, y1):                      # a still part taken from a clean frame of the same roll
    def f(a): a[y0:y1, x0:x1] = load(roll, src)[y0:y1, x0:x1]; return a
    return f
def reds(y0, below=None):                                  # the dug earth (dark red) from row y0 down
    def f(a):
        r, g, b = (a[..., k].astype(int) for k in range(3)); m = (r > 45) & (r > 2 * g) & (r > 2 * b) & (yy >= y0); a[m] = 0
        if below: a[below:] = 0
        return a
    return f
def pale(x0, y0, x1, y1):                                  # dust beads (bone-pale) left in a box
    def f(a):
        r, g, b = (a[..., k].astype(int) for k in range(3)); m = (r > 150) & (r > b + 18) & (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1); a[m] = 0; return a
    return f
BALL, CLEAN = {7: (216.5, 189.5), 8: (217.5, 188.5), 9: (213, 188.5)}, (209.5, 189.5)
def rock(cen, hand, floor=None, at=(0, 0), r=19):          # the owner: "make it look more rocky". PixelLab's boulder (rock/rock.png) where the roll had a smooth ball,
    def f(a):                                              # behind the fingers (`hand` polygon, less the ball's own greys, and all below `floor`)
        from PIL import ImageDraw
        k = Image.new("1", (256, 224)); ImageDraw.Draw(k).polygon(hand, fill=1, outline=1); k = np.asarray(k).copy()
        grey = (np.abs(a[..., :3].astype(int) - [138, 145, 157]).sum(-1) < 6) | (np.abs(a[..., :3].astype(int) - [182, 188, 196]).sum(-1) < 6); k &= ~grey
        if floor: k |= yy >= floor
        ball = disc(cen, r) & ~k; src = a.copy(); out = np.argwhere(~disc(cen, r) & ~k)
        im = Image.open(RAW + "../rock/rock.png").convert("RGBA"); im = im.crop(im.getbbox()); R = np.zeros_like(a); x0, y0 = int(cen[0] - im.width / 2 + at[0]), int(cen[1] - im.height / 2 + at[1])
        R[y0:y0 + im.height, x0:x0 + im.width] = np.asarray(im); on = (R[..., 3] > 0) & ~k
        for y, x in np.argwhere(ball & ~on): q = out[((out - [y, x]) ** 2).sum(1).argmin()]; a[y, x] = src[q[0], q[1]]
        if floor or cen[0] > 150: a[disc(cen, 23) & ~disc(cen, 14) & (xx < cen[0]) & (yy < cen[1] + 2) & ~k & ~on] = 0       # the old ball's rim against open air
        a[on] = R[on]; return a
    return f
G13 = [(33, 124), (39, 124), (41, 128), (45, 128), (46, 130), (50, 130), (51, 139), (45, 146), (33, 140)]
sh = lambda dx, dy: [(x + dx, y + dy) for x, y in G13]
ROCK = {11: rock((95.7, 185), [(76, 158), (97, 158), (99, 168), (99, 180), (94, 180), (91, 184), (87, 184), (84, 183), (79, 183), (76, 176)]),
        12: rock((79, 156), [(56, 130), (72, 130), (77, 145), (77, 148), (71, 149), (73, 152), (73, 155), (69, 155), (69, 159), (65, 159), (60, 156), (56, 148)]),
        13: rock((54.7, 121.5), G13, 139), 14: rock((39.5, 102.3), sh(-15, -19), 120), 16: rock((36, 100), sh(-18, -21), 118), 18: rock((50.7, 110.5), sh(-3, -11), 129),
        19: rock((182.7, 59.5), [(174, 71), (175, 66), (180, 65), (182, 70), (182, 72), (194, 73), (194, 71), (201, 69), (204, 90), (170, 90)])}
def belly(a):                                              # a steel-grey blot on his bare chest, back to skin
    b = a[129:149, 94:106]; b[(b[..., :3] == [99, 106, 120]).all(-1), :3] = [111, 109, 76]; return a
def forearm(a):                                            # the same kind of blot under his raised forearm
    b = a[127:141, 124:146]; m = (b[..., :3] == [68, 73, 86]).all(-1) | (b[..., :3] == [99, 106, 120]).all(-1)
    from build import comps
    for c in comps(m, False)[:1]:
        for p in c: b[p][:3] = [84, 82, 59]
    return a
CLIPS = {
    "walk/south-east": ("walk2", range(12), 1100, {}),
    "walk/south": ("ws2", range(12), 1100, {}),
    "walk/north": ("wn4", range(12), 1100, {}),
    "attack": ("atk2", (0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14, 16), 1250, {"hit": 6, "post": {1: forearm}, "cut": {
        1: wipe((145, 176, 185, 215), ball=(166, 163.5)), 2: wipe((158, 74, 210, 155), ball=(166.5, 63.5)), 6: wipe((28, 10, 82, 88), ball=(91.5, 34)),
        7: then(wipe((60, 0, 256, 88), (168, 88, 256, 160), (202, 160, 256, 224), ball=BALL[7], r=17.4), put("atk2", 10, CLEAN, BALL[7], 18.2)),
        8: then(wipe((196, 188, 256, 224), (232, 150, 256, 224), ball=BALL[8], r=17.4), pale(186, 180, 200, 194), put("atk2", 10, CLEAN, BALL[8], 18.2)),
        9: then(wipe((186, 188, 256, 224), (230, 150, 256, 224), ball=BALL[9], r=17.4), pale(186, 180, 200, 194), put("atk2", 10, CLEAN, BALL[9], 18.2))}}),
    "slam": ("slam1", (0, 1, 2, 3, 4, 6, 8, 10, 11, 12, 13, 15, 17, 19, 20, 21, 22, 23, 24), 1900, {"hit": 7, "cut": {i: then(patch("slam1", 18, 128, 188, 256, 224), patch("slam1", 18, 143, 178, 160, 189)) for i in range(10, 18)}}),
    "throw": ("throw1", (0, 1, 2, 3, 5, 7, 8, 11, 12, 13, 14, 16, 18, 19, 20, 21, 22, 23, 24), 1900, {"post": {**ROCK, 1: belly, 2: belly}, "hit": 13, "keep": 10 ** 6, "cut": {
        **{i: then(reds(192), wipe((0, 209, 256, 224), (60, 200, 84, 224), (110, 200, 125, 224))) for i in (3, 4, 5, 8)}, 7: then(reds(192), wipe((60, 200, 87, 224), (108, 200, 125, 224))),
        11: then(reds(181), patch("throw1", 16, 118, 183, 140, 224), patch("throw1", 16, 56, 192, 72, 224), wipe((56, 200, 140, 224), (56, 180, 77, 192), ball=(95.7, 185))),
        **{i: then(patch("throw1", 16, 0, 181, 256, 224), wipe((0, 165, 70, 183), ball=(79, 156) if i == 12 else None), reds(195)) for i in (12, 13)}, 14: then(patch("throw1", 16, 118, 183, 170, 224), wipe((56, 208, 140, 224))), **{i: wipe((56, 208, 140, 224)) for i in (16, 18)},
        19: then(wipe((112, 40, 168, 78), (56, 208, 140, 224), ball=(183, 59.5)), patch("throw1", 20, 88, 60, 150, 84), patch("throw1", 20, 88, 60, 138, 92))}}),
    "warcry": ("cry1", (0, 1, 3, 4, 5, 6, 7, 8, 10, 12, 14, 15, 16), 1700, {"hit": 4}),
}
