#!/usr/bin/env python3
"""The Assassin's Covert's set: the nine picked tents (art/halls/pixellab-forms/picked/assassin_*.png) and hall.json. Run it,
then scripts/build-newhalls.py assassin.   Units: art px; every picture's bottom row sits 12 under the anchor.
No lights and no idle people on any form (owner, 2026-11-22); the blades are units (art/halls/game/units/blade*.json)."""
import json, os
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../pixellab-forms/picked/assassin_%s.png'; os.makedirs(H + '/pics', exist_ok=True)
MID = {'1': 40, 'ab': 61}                       # the middle of the tent (with its rack / notice board) on the picture; 64 for the rest
FLAG = (36, 41, 48, 82)                         # the Kingslayer's hanging banner on its picture: x0, y0, x1, y1
forms, clips = {}, {}
for f in ('1', '2', '3', 'a', 'aa', 'ab', 'b', 'ba', 'bb'):
    a = np.array(Image.open(P % f).convert('RGBA')); a[a[..., 3] < 128] = 0
    if f == '1': a[:, 73:] = 0                  # a loose tent peg floating in the air beside the canvas
    ox, oy = MID.get(f, 64), int(np.where(a[..., 3] > 0)[0].max()) - 12
    F = dict(ox=ox, oy=oy, back=f'pics/{f}_back.png', crew=[], lights=[], live=[], shadow=dict(rx=35, ry=8, dx=5, dy=8))
    if f == 'aa' and os.path.isdir(H + '/clips/banner'):
        x0, y0, x1, y1 = FLAG; a[y0:y1, x0:x1] = 0
        F['live'] = [dict(kind='clip', clip='banner.wave', x=x0 - ox, y=y0 - oy, wind=True)]
        clips['banner.wave'] = dict(dir='clips/banner', ms=1400, loop=True, order=list(range(8)), ox=25, oy=10)
    if f == 'ba': F['vats'] = [[38, 118], [46, 124]]        # (picture px, turned to the anchor below)
    if f == 'bb': F['pods'] = [[52, 126], [79, 84], [88, 102], [86, 125], [44, 132]]
    for k in ('vats', 'pods'):
        if k in F: F[k] = [[x - ox, y - oy] for x, y in F[k]]
    Image.fromarray(a).save(f'{H}/pics/{f}_back.png'); forms[f] = F
json.dump(dict(forms=forms, clips=clips), open(H + '/hall.json', 'w'), indent=1)
