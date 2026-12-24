# crossbow-stick.py: takes the crossbow's wooden stock off the Crossbowman's left arm in the views toward and away from us
# (owner, 2026-12-24: "he has a weird like stick looking thing on his left arm. Can you remove that? I like the animations though").
# Reads the untouched frames in frames/crossbow/old-stick/<clip>/<view>/, writes frames/crossbow/<clip>/<view>/. Rerunnable.
# One repaired arm a view, stamped where each frame's upper body stands, so it never changes shape between frames.
# walkcast.py calls fix() on the shots it builds, so a rerun of it does not bring the stock back.
import os, glob
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/frames/crossbow/'
CLIPS = [(c, v) for c in ('walk', 'shoot', 'shootWalk') for v in ('south', 'north')]
# where each frame's upper body stands against walk frame 0 (dx, dy)
WALK = {'south': [(0, 0), (-1, 1), (-1, 1), (0, 0), (0, 0), (0, 1), (0, 1), (0, 0)],
        'north': [(0, 0), (0, -1), (0, -2), (0, -1), (1, -1), (2, 0), (2, -1), (2, -2)]}
SHOTS = {('shoot', 'south'): {10: ('low', 0, 0), 11: ('low', 0, 0)},
         ('shootWalk', 'south'): {10: ('low', -1, 1), 11: ('low', 0, 0)},
         ('shoot', 'north'): {0: ('half', 0, 0), 1: ('up', 0, 0), 8: ('up', 0, 0), 9: ('half', 0, 0), 10: ('low', 0, 0), 11: ('low', 0, 0)},
         ('shootWalk', 'north'): {0: ('half', 0, 0), 1: ('up', 0, 0), 8: ('up', 2, 0), 9: ('half', 2, -1), 10: ('low', 2, -1), 11: ('low', 2, -2)}}
# the tones, by a pixel of walk frame 0 that holds each (x, y); '.' empty, '_' left as it is
TONE = {'#': (45, 28), 'T': (33, 29), 't': (34, 28), 'B': (33, 28), 'b': (32, 29), 'd': (34, 32), '%': (29, 37)}
PATCH = {('low', 'south'): {                        # x of the first letter, row
    23: (50, '.........'), 24: (50, '.........'), 25: (50, '.........'), 26: (50, '.........'), 27: (50, '.........'),
    28: (50, '.........'), 29: (50, '#........'), 30: (50, '#........'),
    31: (46, 'BTtTB#.......'),
    32: (43, 'TtTTBbTB#....'),
    33: (43, 'tTTtBbTTB#...'),
    34: (42, 'tTtTB#bBTB#'),
    35: (42, 'tTtTB#bTBB#'),
    36: (43, 'tBBb#bTTB_'),
    37: (43, 'BBb#__')},
 ('half', 'north'): {18: (28, '...'), 19: (28, '....'), 20: (29, '.....#'), 21: (29, '....'), 22: (30, '...'), 23: (30, '....##'),
    24: (32, '...##'), 25: (32, '....#'), 26: (32, '...##'), 27: (32, '...#'), 28: (32, '..#'), 29: (32, '.'), 30: (32, '#__d')},
 ('up', 'north'): {18: (28, '...'), 19: (28, '....'), 20: (29, '......#'), 21: (29, '.....#%'), 22: (30, '...'), 23: (30, '...#%'),
    24: (32, '..##'), 25: (32, '...##'), 26: (32, '...##'), 27: (32, '...#')}}

def read(d): return [np.array(Image.open(f).convert('RGBA')) for f in sorted(glob.glob(d + '/frame_*.png'))]
def tones():
    a = read(ROOT + 'old-stick/walk/south')[0]; return {k: a[y, x].copy() for k, (x, y) in TONE.items()}
def far_arm():
    """from behind: his other arm, mirrored, drawn once from walk frame 0 -> {(x, y): colour}"""
    a = read(ROOT + 'old-stick/walk/north')[0]; o = {}
    for y in range(25, 44):
        for x in range(22, 35 if y > 32 else 32): o[x, y] = np.zeros(4, 'uint8')
    ink = a[28, 34].copy(); o[31, 30] = ink; o[32, 30] = ink            # the shoulder's top line, and the glove's under line
    for x in (30, 31, 32): o[x, 44] = ink
    for y in range(31, 44):
        c = 80 if y < 35 else 81                    # his middle, times two
        for x in range(27, 35 if y > 32 else 33):
            o[x, y] = a[y, c - x].copy()
    return o
def fix(clip, view, frames):
    T = tones(); arm = far_arm() if view == 'north' else None; out = []
    for k, f in enumerate(frames):
        f = np.array(f).astype('uint8').copy()
        pose = ('low',) + WALK[view][k] if clip == 'walk' else SHOTS[clip, view].get(k)
        if pose:
            p, dx, dy = pose
            if (p, view) == ('low', 'north'):
                for (x, y), c in arm.items(): f[y + dy, x + dx] = c
            else:
                for y, (x0, row) in PATCH[p, view].items():
                    for i, ch in enumerate(row):
                        if ch != '_': f[y + dy, x0 + i + dx] = 0 if ch == '.' else T[ch]
        out.append(f)
    return out
if __name__ == '__main__':
    for c, v in CLIPS:
        for k, f in enumerate(fix(c, v, read(f'{ROOT}old-stick/{c}/{v}'))): Image.fromarray(f, 'RGBA').save(f'{ROOT}{c}/{v}/frame_{k:03d}.png')
        print(c, v)
