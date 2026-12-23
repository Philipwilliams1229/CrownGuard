# thrall attack r2 (anim fix pass, 2026-12-23): build the new chop from two pixminimax clips
# (rest -> keyframe wind-up, 4 frames; keyframe -> rest chop, 8 frames; keyframe = old attack frame 2),
# erase the painted slash arc in the impact frame, and in the hunched frames where PixelLab dropped the
# shield, draw the rest still's shield BEHIND the figure (only fills empty pixels: hidden by the body,
# its rim sticking out past the outline on the far side), so the shield never vanishes.
# usage: python3 -I thrall-chop-r2.py <thrup dir> <thrchop dir> <rest96.png> <key96.png> <out dir>
import sys, os
from PIL import Image
up, chop, rest, key, out = sys.argv[1:6]
R = Image.open(rest).convert('RGBA')
SH = R.crop((57, 35, 68, 63))          # the shield's sticking-out part in the rest still (x57-67, y35-62)
def behind(im, dx, dy):
    lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); lay.alpha_composite(SH, (57 + dx, 35 + dy))
    lay.alpha_composite(im); return lay
def erase_arc(im):
    p = im.load(); W, H = im.size
    for y in range(H):
        for x in range(W):
            if not p[x, y][3]: continue
            if y <= 25 or (x >= 67 and y < 64) or x >= 73: p[x, y] = (0, 0, 0, 0)
    ARC = {(0x80,0x5b,0x2f),(0xa5,0x66,0x49),(0x80,0x76,0x6b),(0xfe,0xfe,0xfe),(0xe9,0xe8,0xe7),(0xc1,0xbe,0xbc),(0xb0,0xac,0xac),(0x9b,0x97,0x96)}
    for y in range(20, 64):                 # the arc's brown and white strokes right of the beard
        for x in range(54, 67):
            c = p[x, y][:3]
            if p[x, y][3] and c in ARC and (x >= 61 or (y <= 27 and c == (0x80,0x5b,0x2f))): p[x, y] = (0, 0, 0, 0)
    return im
L = lambda d, i: Image.open(f'{d}/frame_{i:03d}.png').convert('RGBA')
frames = [R, L(up, 1), L(up, 3), Image.open(key).convert('RGBA')]
f1 = erase_arc(L(chop, 1)); frames.append(behind(f1, 5, 6))
frames.append(behind(L(chop, 2), 5, 7))
frames.append(behind(L(chop, 3), 4, 4))
for i in range(4, 8): frames.append(L(chop, i))
os.makedirs(out, exist_ok=True)
for i, f in enumerate(frames): f.save(f'{out}/frame_{i:03d}.png')
print(len(frames), 'frames; hit = 4')
