#!/usr/bin/env python3
"""The Covert's seven blades: PixelLab's frames (a scratch folder with out/<job>/<i>.png and picks.json) -> cleaned game frames
in art/halls/game/units/blade_<form>/<clip>/frame_NN.png and art/halls/game/units/blade_<form>.json (then scripts/build-hall-units.sh).
   python3 art/halls/game/units/tools/blades.py <scratch folder>
picks.json: { "<form>": { "walk" | "front" | "back" | "attack" | "idle": { "job", "order": [...], "ms", "specks"?, "ox"?, "oy"? } } }
Side stills stand with the feet at (32, 60) on 64x64, the attack's at (36, 66) on 96x72 (anchored 5 to the right: he
fights a step further off, or the lunge's point comes out behind his mark); a view's middle is its hood's."""
import json, os, sys, glob, shutil
import numpy as np
from PIL import Image
U = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, U + '/../../../../scripts')
clean = __import__('newhall-frames').clean
S = sys.argv[1]; P = json.load(open(S + '/picks.json')); only = sys.argv[2:]
def hood(im):
    a = np.array(im)[..., 3] > 0; y = np.where(a.any(1))[0][0]; r = [np.where(a[k])[0] for k in range(y + 6, y + 13)]
    return float(np.median([(q.min() + q.max() + 1) / 2 for q in r]))
def land(im, lo=57):
    """a walk's frame with both feet off the road is set down on it (moved whole, nothing redrawn)"""
    a = np.array(im); y = int(np.where((a[:, 18:46, 3] > 0).sum(1) > 2)[0].max()) + 1
    return im if y >= 60 or y < lo else im.transform(im.size, Image.AFFINE, (1, 0, 0, 0, 1, y - 60), Image.NEAREST)
def drips(im):
    """venom hanging loose under the blade (a painted streak with air above it) goes; what wets the edge stays"""
    a = np.array(im); g = (a[..., 3] > 0) & (a[..., 1].astype(int) > np.maximum(a[..., 0], a[..., 2]).astype(int) + 60); g[:34] = 0
    for _ in range(3):
        up = np.roll(a[..., 3] > 0, 1, 0); a[g & ~up] = 0
    return Image.fromarray(a)
for f, C in P.items():
    if only and f not in only: continue
    base = f'{U}/blade_{f}'; clips = {}
    for n, c in C.items():
        d = f'{base}/{n}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); fr = [clean(Image.open(f'{S}/out/{c["job"]}/{i}.png'), c.get('specks', 5)) for i in c['order']]
        if f == 'b' and n in ('walk', 'back'): fr = [clean(drips(im), 4) for im in fr]
        if n in ('walk', 'front', 'back'): fr = [land(im) for im in fr]
        for i, im in enumerate(fr): im.save(f'{d}/frame_{i:02d}.png')
        ox, oy = (41, 66) if n == 'attack' else (32, 60) if n in ('walk', 'idle') else (float(np.mean([hood(im) for im in fr])), 60)
        clips[n] = dict(dir=n, ms=c['ms'], ox=round(c.get('ox', ox) * 2) / 2, oy=c.get('oy', oy))
    json.dump(dict(base=f'art/halls/game/units/blade_{f}', note="An Assassin's Covert blade (PixelLab; tools/blades.py): walk = the side view (mirrored facing left), front = south, back = north.", clips=clips), open(f'{U}/blade_{f}.json', 'w'), indent=1)
    print(f, {k: (v['ox'], v['oy']) for k, v in clips.items()})
