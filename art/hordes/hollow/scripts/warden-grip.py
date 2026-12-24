#!/usr/bin/env python3
"""The Crypt Warden's lead hand, turned underhand (round 3, "WARDEN, the grip").

Reads frames/crypt/oldgrip/walk/<view>/ (the walks as they were) and writes frames/crypt/walk/<view>/.
One hand-pixelled stamp a view (letters = the figure's own colours, PAL), set on every frame where the old fist was.
In a stamp: ' ' leaves the picture alone, '.' clears to empty, a letter paints.   python3 art/hordes/hollow/scripts/warden-grip.py
"""
import os
from PIL import Image

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frames", "crypt")
PAL = {'#': '04050e', 'a': '0c0d16', 'b': '1d1e24', 'c': '302216', 'e': '2d2c2c', 'f': '4d2f16', 'h': '3b3936',
       'k': '6a451b', 'l': '4c4842', 'n': '815117', 's': '635d51', 'x': 'a77029', 'y': '787060', 'B': 'c28b37',
       'D': '968a78', 'G': 'e4a840', 'H': 'b0a28a', 'K': 'cebea3', 'L': 'fdca70', 'N': 'dfd4c0', 'P': 'fef0d3'}

# --- the side view, drawn on frame 0; column 0 = x 94, row 0 = y 73
SIDE_AT = (94, 73)
SIDE = """
ahsla#
bhyysh#.
blyDys#.
bhsyyl#..
abalhb#...
bhyDys#....
blyDysl#....
bhsyysh#.....
akxGBxf#......
abkffkb#.......
bhsyslh#.......
blyDysl#...##...
bhyDysh#.##KK##.
bhsysl#.#KK#PN#H
abhllb##PK#PK#PD
###ssyy#PD#PK#KD
ssyDDyl#KD#KD#Dy
yylll##GDy#Dy#ys
###hhla#xyybyybsl#
#lsyyDD#BsDDyyys#
#lyDDDHy#xyDDysl#
#lsyyDDy#kysyysh#
#hlssyys#hlsslh#
 #hllssl#bhllh#
 #ahhhh#######
  #####
""".strip("\n").split("\n")


# --- the front view (toward us), drawn on frame 0; column 0 = x 94, row 0 = y 87. Above it the old plates stay: his upper arm.
FRONT_AT = (94, 87)
FRONT = """
 #hsssslh#
 ####KK####
 #KK#PN#KH#
 #PK#PK#PD#
 #PK#KD#KD#
 #KD#Dy#Dy#
 #Dyybyybsl#
 #syDDyyss#
 #lsyDDysk#
  #lsyysxB#
  ##lsxGxks#
   #kxkfsyys#
   ###hsyDDys#
     #hsyDysl#
     #hlsyysl#
      #hlssl#
       #####
""".strip("\n").split("\n")
FRONT_F = [(0, 0), (-1, 0), (-2, -3), (-1, -2), (3, 2), (4, 2), (4, -1), (3, -2)]

# --- the back view, drawn on frame 0; column 0 = x 65, row 0 = y 81: fingertips over the shaft, elbow low and nearest us
BACK_AT = (65, 81)
BACK = """
   ..#lsyyslhe#
   ..#hsyDyslh#
 ##.###hsyDslh#
#KH#KH##lyDysh#
 Hy#Hy#y#syysh#
 Dy#Dy#s#kxGxk#
 ysbysbl#lyysh#
 #syyysl#lsysh#
 #lsyysx#lyDys#
  #lssxksyDysl#
  .#hlxksyDysl#
  ..##ksyysl#
      ##lssl#
        ####
""".strip("\n").split("\n")
BACK_F = [(0, 0), (2, -1), (2, -3), (-1, -2), (-3, 1), (-6, 2), (-5, 0), (-3, -1)]
# bits of the old gold cuff left standing beside the hammer in some back frames (frame-0 coordinates)
BACK_CLEAR = {2: [(68, 80)], 4: [(67, 81), (67, 82)], 6: [(67, 81), (67, 82)], 7: [(67, 81), (67, 82)]}


def rgba(ch):
    h = PAL[ch]
    return (int(h[:2], 16), int(h[2:4], 16), int(h[4:], 16), 255)


def snap(im, own):
    """Any stamp colour this view never wears becomes the nearest one it does."""
    seen = {}
    for y in range(im.height):
        for x in range(im.width):
            c = im.getpixel((x, y))
            if c[3] and c not in own:
                if c not in seen:
                    seen[c] = min(own, key=lambda o: sum((a - b) ** 2 for a, b in zip(o, c)))
                im.putpixel((x, y), seen[c])
    return im


def colours(view):
    return {c for n in range(8) for _, c in load(view, n).getcolors(99999) if c[3]}


def stamp(im, rows, at):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch == ' ':
                continue
            im.putpixel((at[0] + i, at[1] + j), (0, 0, 0, 0) if ch == '.' else rgba(ch))


def load(view, n):
    return Image.open(f"{HERE}/oldgrip/walk/{view}/frame_{n:03d}.png").convert("RGBA")


# per frame: the hand's shift from frame 0 (x, y), the shoulder's shift in x, the last row of the pauldron (kept)
SIDE_F = [(0, 0, 0, 72), (-1, 0, -1, 73), (-2, -2, -1, 71), (0, -1, 2, 72),
          (3, 2, 5, 75), (4, 2, 6, 75), (4, -1, 6, 71), (2, -2, 4, 71)]
ARM_ROWS = 15    # the stamp's rows that are upper arm: they lean from the shoulder to the elbow


def side(n):
    im = load("south-east", n)
    dx, dy, sx, keep = SIDE_F[n]
    for j, row in enumerate(SIDE):
        y = SIDE_AT[1] + dy + j
        if y <= keep:
            continue
        lean = round((sx - dx) * max(0, 1 - j / (ARM_ROWS - 2))) if j < ARM_ROWS else 0
        arm, rest = (row[:row.find('#', 1) + 1], row[row.find('#', 1) + 1:]) if 0 < j < ARM_ROWS - 1 and lean else (row, "")
        if rest:                        # the arm leans, what is right of it stays with the hand
            stamp(im, [' ' * len(arm) + rest], (SIDE_AT[0] + dx, y))
            stamp(im, [arm], (SIDE_AT[0] + dx + lean, y))
        else:
            stamp(im, [row], (SIDE_AT[0] + dx + lean, y))
    return im


def plain(view, rows, at, shifts, n):
    im = load(view, n)
    stamp(im, rows, (at[0] + shifts[n][0], at[1] + shifts[n][1]))
    return im


if __name__ == "__main__":
    own_s, own_n = colours("south"), colours("north")
    for n in range(8):
        im = side(n)
        im.save(f"{HERE}/walk/south-east/frame_{n:03d}.png")
        if n == 0:
            im.save(f"{HERE}/grip/side-still.png")
        snap(plain("south", FRONT, FRONT_AT, FRONT_F, n), own_s).save(f"{HERE}/walk/south/frame_{n:03d}.png")
        im = plain("north", BACK, BACK_AT, BACK_F, n)
        for x, y in BACK_CLEAR.get(n, []):
            im.putpixel((x + BACK_F[n][0], y + BACK_F[n][1]), (0, 0, 0, 0))
        snap(im, own_n).save(f"{HERE}/walk/north/frame_{n:03d}.png")
