#!/usr/bin/env python3
"""The Iron Hobgoblin, round 2, look F "the Uniter": a hand-made mock-up (no PixelLab), 168 x 168, soles on y 160.
The old chief every tribe follows. The standard's horned skull is the Warchief's own pixels (his approved still); the tones are his.
From the repo root: python3 art/hordes/greenwood/ironhob/f.py"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[4]; sys.path.insert(0, str(ROOT / "art/halls/wizard-handmade"))
import kit
from kit import Art, hexes, grow, shrink
INK = (7, 4, 6)
R = dict(
    skin=hexes("1e160f 48341b 60561a 82762b ab9722 c2ac27 dcc858"), hair=hexes("1f1f26 3c3d45 5e6067 85878b b0b0ac dcdad2"),
    iron=hexes("15151c 2e2e35 4d505b 696d74 858b90 b2b6b8 e6e8e4"), coat=hexes("100b11 1f1720 30252d 43353a 5b494a 786460"),
    fur=hexes("241c1c 433b3a 685f59 8f8578 b8ad9a dcd3be"), red=hexes("2a0814 501120 7d1020 9b0f23 b81422 d31f24"),
    cape=hexes("16080f 2c0d18 48101f 681526 85192b"), hide=hexes("1a0d0c 3e1c20 582f26 6f4127 94603b c49458"),
    gold=hexes("4a2a14 835c3f b0762d e9aa27 f5c63b fbe08a"), legs=hexes("120a0f 26131c 3b1a29 52303a"), bone=hexes("35111a 7a5a48 a89c87 cfc2a6 eaddbd f8f0dc"))
LEG = {"K": INK}
for ch, n in (("abcdefg", "skin"), ("123456", "hair"), ("ABCDEFG", "iron"), ("opqrst", "gold"), ("uvwxyz", "bone")):
    LEG.update({c: R[n][i] for i, c in enumerate(ch)})
LEG["Y"] = (246, 196, 40); LEG["O"] = (176, 104, 22)

HEAD = [
 "......KKKKKK......",
 "....KK344543KK....",
 "...K3455345543K...",
 "..K345543455432K..",
 "..KDCBCCDCCtrCBK..",
 "..K3KABBABBsqBAK..",
 "..K42KdfgfeffedK..",
 ".K453bceedcdeecK..",
 ".K44KbKKKKbcKKKK..",
 ".KeK2cbOYKbeKYKK..",
 ".KfdKdcbbcegcbbK..",
 "..KecdedcdefgcdK..",
 "..KKbcdeddegfdcK..",
 ".K34Kcd3454b345K..",
 ".K453K3y4KKKK4yK..",
 ".K343K345434554K..",
 "..K23K234554543K..",
 "...K2KK2355443K...",
 "....K.KK25443K....",
 "........K2453K....",
 "........KrstK.....",
 ".........K54K.....",
 ".........K43K.....",
 ".........KrsK.....",
 "..........KK......",
]
FIST = [                                                 # the far hand closed round the pole
 "..KKKKKK..",
 ".KefKfgfeK",
 "KdeeKKKKKK",
 "KdeeKefgeK",
 "KcddKKKKKK",
 "KcdeKeffdK",
 ".KcdKKKKKK",
 "..KcKdeedK",
 "...KKKKKK.",
]
HAND = [                                                 # the near hand laid over the axe's head, at rest
 "..KKKKK...",
 ".KefgfeKK.",
 "KdefffeedK",
 "KdeefeefeK",
 "KcdKeKeKdK",
 "KcdKdKdKcK",
 ".KbKcKcKK.",
 "..K.K.K...",
]

def main():
    a = Art(168, 168, 0, 0); X, Y = a.X, a.Y; no = lambda sx, sy, sd: a.noise(sx, sy, sd)
    def part(m, t, ramp, n=.16, seed=1, sx=2.6, sy=2.2, **k): return a.part(m, np.clip(np.broadcast_to(t, m.shape) + no(sx, sy, seed) * n * 2, 0, .999), R[ramp] if isinstance(ramp, str) else ramp, ink=INK, **k)
    def line(m, pts, col, w=.5): t, _, _ = a.tube(pts, w); a.rgb[t & m] = col
    span = lambda ms: (lambda c: c[-1] - c[0] + 1)(np.where(grow(np.logical_or.reduce(ms)).any(0))[0])
    def limb(pts, ws, ramp, seed, hi=.52, k=.36, n=.12):
        m, s, _ = a.tube(pts, ws); return part(m, hi + k * s, ramp, n, seed)
    def rim(m, col, dx=-1, dy=-1):                       # one bright pixel on the lit edge
        s = np.roll(np.roll(m, -dy, 0), -dx, 1); a.rgb[m & ~s] = col

    # ---- the cape, its hem cut like a bat's wing: ribs down to the points
    tips = [(67.5, 147), (72, 154), (79, 151), (88, 150), (97, 153), (102.5, 146)]
    hem = []
    for (x0, y0), (x1, y1) in zip(tips, tips[1:]): hem += [(x0, y0), ((x0 * 2 + x1) / 3, (y0 + y1) / 2 - 5), ((x0 + x1 * 2) / 3, (y0 + y1) / 2 - 5)]
    cape = a.poly([(72, 92), (98, 92), (98.5, 114), (100, 126)] + (hem + [tips[-1]])[::-1] + [(70, 126), (73, 114)])
    part(cape, .42 + .22 * np.cos((X - 60 - (Y - 90) * .02) * .8) - (X - 62) * .006, "cape", .12, 3, 2, 6)
    for tx, ty in tips[:2] + tips[4:]: line(cape, [(76 + (tx - 76) * .35, 100), (tx, ty - 1)], R["cape"][4], .4)

    # ---- the legs: dark hose, iron greaves, boots
    for dx, dy, sd in ((17, -3, 11), (0, 0, 12)):
        L = lambda *p: [(x + dx, y + dy) for x, y in p]
        limb(L((82, 116), (79, 136), (78, 150)), [5.6, 4.8, 4.2], "legs", sd, .5, .4)
        b = a.poly(L((73.5, 147), (82.5, 147), (82, 153), (85.5, 154), (88, 156), (88.5, 159.5), (73, 159.5), (73, 154)))
        part(b, .74 - (X - 73 - dx) * .03, "hide", .07, sd + 4, 3, 3); a.rgb[b & (Y > 158 + dy)] = R["hide"][0]; a.rgb[b & (Y > 158 + dy) & (X > 77 + dx) & (X < 80 + dx)] = INK
        line(b, L((80, 155), (82, 153)), R["hide"][0]); line(b, L((73, 155.5), (81, 156)), R["hide"][1], .6); line(b, L((84, 155), (86, 156)), R["hide"][5], .5); a.dots(L((80, 156)), R["gold"][3])
        g = a.poly(L((73, 134), (77, 131), (82, 133), (84, 138), (82.5, 150), (78, 153), (74, 150), (73, 141)))
        part(g, .78 - (X - 73 - dx) * .058, "iron", .05, sd + 7); rim(g, R["iron"][5]); line(g, L((73, 139), (78, 141), (84, 138)), R["iron"][0]); line(g, L((78, 142), (78, 151)), R["iron"][5], .4)
        k, _, _ = a.tube(L((73, 145.5), (83, 145.5)), .8); a.rgb[k & g] = R["hide"][2]

    # ---- the far arm to the standard
    upper = limb([(97.5, 97), (101.6, 106), (103.4, 109)], [4, 4, 3.8], "coat", 21, .5, .4)
    # the pole, bound in hide, troll's hair plaited under the skull, two crimson tails
    pole = a.rect(114, 40, 116, 159); part(pole, .78 - (X - 114) * .22, "hide", .12, 5, 3, 5)
    for y0 in (60, 96, 128): b = a.rect(114, y0, 116, y0 + 3); a.rgb[b] = R["gold"][2]; a.rgb[b & (X < 115)] = R["gold"][4]; a.rgb[a.rect(114, y0 + 3, 116, y0 + 3)] = R["gold"][0]
    part(a.rect(113, 154, 117, 159), .8 - (X - 113) * .15, "iron", .05, 6)
    for pts, sd in (([(119, 55), (121, 66), (119, 78), (122, 90), (120, 101)], 31), ([(124, 55), (127, 64), (126, 74), (130, 84), (129, 92)], 32)):
        m, s, al = a.tube(pts, [2.8, 3.2, 3, 2.8, .6]); part(m, .55 + .3 * s + .12 * np.sin(Y * .5 + sd), "red", .12, sd, 1.6, 4)
    skull = np.asarray(Image.open(ROOT / "art/hordes/greenwood/frames/hobgoblin-big/stills/W_se.png").convert("RGBA"))[30:57, 73:106]
    part(a.poly([(116, 26), (119, 33), (117.6, 42), (114.4, 42), (113, 33)]), 1 - (X - 113) * .12, "iron", .02, 8)
    on = skull[..., 3] > 0; ys, xs = np.where(on); a.rgb[ys + 32, xs + 101] = skull[..., :3][on]; a.a[ys + 32, xs + 101] = True
    m, s, al = a.tube([(110, 58), (109, 66), (110, 76), (109, 84)], [2, 2.2, 1.8, .7]); part(m, .35 + .3 * s, [(12, 13, 26), (26, 30, 52), (44, 52, 84), (70, 82, 120)], .05, 41)
    for i in range(5): line(m, [(107.5 + i % 2 * 2, 62 + i * 4), (111, 64 + i * 4)], (12, 13, 26), .4)
    a.dots([(109, 80), (110, 80)], R["bone"][4]); a.dots([(109, 81), (110, 81)], R["bone"][2])
    limb([(102, 109.4), (111, 106)], [3.9, 3.4], "coat", 22, .5, .4)
    limb([(105.5, 108.6), (110.5, 106.6)], [4.1, 3.5], "iron", 23, .5, .4, .04); line(a.a, [(105.5, 105), (107, 112)], R["gold"][2], .5)
    a.stamp(FIST, 109, 100, LEG)

    # ---- the long coat: trunk, then its two skirts open over the legs
    trunk = a.poly([(70, 93), (76, 90), (96, 90), (101, 95), (101, 102), (97, 110), (96, 117), (75, 117), (74, 110), (70, 101)]); part(trunk, .62 - (X - 68) * .011, "coat", .12, 51)
    far = a.poly([(90, 115), (96, 115), (99, 128), (102.5, 143), (100, 147), (96.5, 146), (94, 130)]); part(far, .40 + .2 * np.sin(X * .9 - Y * .25), "coat", .1, 52, 2, 6)
    near = a.poly([(74, 115), (85, 115), (83, 128), (79, 148), (75, 150), (69, 147), (71.5, 130)]); part(near, .60 + .20 * np.sin((X - 63 + (Y - 115) * .28) * .85) - (X - 66) * .008, "coat", .1, 53, 2, 6)
    for m, p in ((near, [(84, 117), (82, 129), (78.5, 147)]), (far, [(92, 117), (95, 131), (98, 145)])): line(m, p, R["gold"][2], .55); line(m, [(x - 1.2, y) for x, y in p], R["coat"][0], .4)
    line(near, [(69, 145.5), (75, 148.5), (79, 146.5)], R["gold"][1], .5); line(far, [(96, 144), (100, 145), (103, 141.5)], R["gold"][1], .5)

    # ---- worked iron over the coat: a breastplate, a plain gold edge, one ridge
    bp = a.poly([(74, 95), (80, 92), (94, 92), (100, 96), (100, 103), (96, 111), (76, 111), (73, 103)])
    part(bp, .80 - (X - 74) * .017 - (Y - 92) * .012, "iron", .07, 61, 4, 3); a.rgb[bp & (X > 87) & (X < 97) & (Y > 95) & (Y < 107)] = R["iron"][3]
    line(bp, [(88, 92), (88, 112)], R["iron"][1], .4); line(bp, [(87, 96), (87, 110)], R["iron"][6], .4)
    line(bp, [(73, 103), (76, 110.6), (96, 110.6), (100, 103)], R["gold"][2], .6); line(bp, [(74, 104), (76, 110)], R["gold"][4], .5)
    for x in (79, 93): line(bp, [(x, 98), (x + (2 if x < 87 else -1), 106)], R["iron"][2], .4)

    # ---- belt and a tied sash
    bl = a.poly([(74, 112), (97, 112), (97, 117), (74, 117)]); part(bl, .75 - (Y - 112) * .08 - (X - 72) * .01, "red", .1, 71, 4, 2); line(bl, [(72, 115), (99, 115.5)], R["red"][1], .4)
    tail = a.poly([(86, 116), (92, 116), (93, 128), (92, 141), (89.5, 138), (87, 143), (86, 129)]); part(tail, .85 - (X - 86) * .10 + .06 * np.sin(Y * .4), "red", .08, 72, 1.5, 6)
    a.stamp([".KKKKKKK.", "KstssrrqK", "KsKrrrKqK", "KrCKKKCqK", "KrDEDCBpK", "KqrDCBqpK", ".KqqCppK.", "..KKKKK.."], 84, 110, LEG)

    # ---- the axe hung at his hip, haft down the coat, and the near arm, the hand resting on it
    m, s, _ = a.tube([(73, 118), (71, 142)], 1.3); part(m, .6 + .3 * s, "hide", .1, 81)
    ax = a.poly([(76, 118), (76, 123), (71, 124), (68, 127), (66, 131.5), (63, 130), (61.4, 124.5), (62, 119), (64.4, 115.5), (67, 118)]); part(ax, .62 - (X - 60) * .012 + (Y - 118) * -.01, "iron", .06, 82, 3, 2); line(ax, [(64.4, 116), (62.1, 120), (61.8, 124.5), (63.4, 129.5), (65, 131)], R["iron"][6], .8); line(ax, [(66.5, 118.5), (64.9, 123), (66.5, 128.5)], R["iron"][2], .4); line(ax, [(70, 118), (69, 125)], R["gold"][2], .6)
    near_up = limb([(72, 99), (68.6, 106), (67, 110)], [4, 4, 3.8], "coat", 83, .5, .4)
    near_fore = limb([(67, 111), (70.5, 117)], [4, 3.5], "iron", 84, .55, .4, .05); line(a.a, [(63.5, 113.5), (70.5, 110)], R["gold"][2], .5); line(a.a, [(67, 118), (73, 114)], R["gold"][2], .5)
    a.stamp(HAND, 67, 115, LEG)

    # ---- one small iron pauldron, edged in gold; the wolf's fur round his neck
    pa = a.poly([(65.5, 101), (66.5, 95), (70, 91), (75, 91), (78, 96), (77, 102), (71, 104)]); part(pa, .92 - (X - 64) * .035 - (Y - 91) * .02, "iron", .04, 91, 3, 2)
    line(pa, [(65.5, 101.2), (71, 103.8), (77, 101.8)], R["gold"][3], .7); line(pa, [(66.5, 97), (71, 99), (78, 97.5)], R["iron"][1], .4)
    P = lambda an, r: (86 + 15.5 * r * np.cos(np.radians(an)), 89 + 11 * r * np.sin(np.radians(an)))
    fur = a.poly([(71, 91), (74, 86), (80, 83), (93, 83), (98, 86), (101, 91)] + [P(i * 9, 1.0 if i % 2 else .86) for i in range(21)]); part(fur, .24, "fur", .05, 95)
    for r, off, ln in ((1.0, 0, .40), (.72, 9, .42), (.44, 0, .40)):                # rows of pointed locks, the lower row laid first
        for an in range(off, 181, 18):
            x0, y0 = P(an, r - ln); x1, y1 = P(an + 4, r); k = 2 + (an > 60) + (an > 115); w = 1.9 if r > .5 else 1.5
            m, _, _ = a.tube([(x0, y0), (x1, y1)], [w + .9, .6]); a.rgb[m & fur] = R["fur"][max(k - 2, 0)]
            m, _, _ = a.tube([(x0 - .4, y0), (x1 - .3, y1 - .8)], [w, .4]); a.rgb[m & fur] = R["fur"][k]
            m, _, _ = a.tube([(x0 - 1, y0), ((x0 + x1) / 2 - .9, (y0 + y1) / 2)], [.8, .4]); a.rgb[m & fur] = R["fur"][k + 1]
    # a boar's tusk for a clasp
    m, s, _ = a.tube([(91, 100.5), (93, 103), (96.5, 103), (98.5, 100.5)], [1.1, 1.3, 1, .3]); part(m, .7 + .3 * s, "bone", 0, 96); a.dots([(90, 99), (91, 99), (90, 100), (91, 100)], R["gold"][3])

    # ---- the circlet's two short horns, then the head
    for pts in ([(80, 72.5), (75.5, 70), (74.5, 66), (76, 62.5)], [(92, 71), (95.5, 68.5), (96, 64.5), (94.8, 62)]):
        m, s, _ = a.tube(pts, [2, 1.9, 1.3, .3]); part(m, .6 + .4 * s, hexes("4f2a27 7f3b2c 9c6538 c08538 dda85c"), 0, 97)
    a.stamp(HEAD, 77, 68, LEG)
    row = lambda m, y: int(np.count_nonzero(grow(m)[y]))
    print("body with both arms (no plate, cloak, weapon, far forearm)", span([trunk, near, far, bl, upper, near_up, near_fore]), "| trunk", span([trunk]), "| waist", row(trunk | bl, 113),
          "| coat hem", span([near, far]), "| hips to sole", 160 - 117, "of", 160 - 68 + 1, "| arm", int(2 * 4 + 2), "with its line | thigh", int(2 * 5.6 + 2), "| everything", span([a.a]) - 2)
    out = np.dstack([a.rgb * a.a[..., None], a.a.astype(np.uint8) * 255]); Image.fromarray(out, "RGBA").save(Path(__file__).with_name("f-full.png"))

if __name__ == "__main__":
    assert all(len(r) == 18 for r in HEAD), [len(r) for r in HEAD]
    main()
