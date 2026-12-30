#!/usr/bin/env python3
"""The wall's two shooters aiming up and down (2026-12-30): aimframes.py <scratch folder with out/<job>/<i>.png>  ->  ../frames/<who>/attack_up|attack_down/ and their
lines in ../frames/clips.json, each in the SAME order of beats as the level shot (tools/game.py), so a man who turns his aim mid-draw stays in step.
The prompts: aim_jobs() below, `animate_image_pixminimax` from the standing still to itself, 16 frames, seed 7 (seed 1 was good too)."""
import sys, os, json, shutil
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, H + '/../../scripts'); clean = __import__('newhall-frames').clean
END = ' Feet stay planted, body stays in place, he keeps facing right.'
def aim_jobs():
    U, D = 'steeply UPWARD to the upper right, 45 degrees up into the sky', 'steeply DOWNWARD to the lower right, 45 degrees down at the ground below the wall'
    bow = lambda w: f'He takes an arrow from his quiver, sets it on the bow, turns the whole bow {w}, his bow arm pointing that way and his upper body leaning with it, draws the string to his cheek and holds at full draw, looses, then lowers the bow and stands as before. The arrow does not appear in the air.' + END
    cb = lambda w: f'He lifts the crossbow stock to his shoulder and aims {w}, his upper body leaning with it, holds the aim, squeezes the trigger so the crossbow kicks back a little and its string snaps forward, then lowers it, pulls the string back with his hand and holds it as before. The bolt does not appear in the air.' + END
    return {f'{n}_{k}_s7': f(w) for n, f in (('wallbow', bow), ('wallcross', cb)) for k, w in (('up', U), ('down', D))}
ORDER = dict(wallbow_up=[0, 1, 2, 3, 4, 5, 7, 8, 10, 11, 13, 14, 15], wallbow_down=[0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 13, 14, 15],
             wallcross_up=[0, 1, 2, 3, 5, 7, 9, 10, 12, 13, 14, 15, 0], wallcross_down=[0, 1, 2, 3, 5, 7, 8, 11, 12, 13, 14, 15, 0])
if __name__ == '__main__':
    S = sys.argv[1]; ck = json.load(open(H + '/frames/clips.json'))
    for k, order in ORDER.items():
        n, w = k.split('_'); d = f'{H}/frames/{n}/attack_{w}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
        for i in range(16):
            im = Image.open(f'{S}/out/{k}_s7/{i}.png').convert('RGBA')
            if k == 'wallcross_down' and i in (10, 11): a = np.array(im); a[36:, 47:] = 0; im = Image.fromarray(a)   # the bolt in flight: the engine's
            clean(im, 12).save(f'{d}/frame_{i:02d}.png')
        ck[n]['attack_' + w] = dict(n=16, ms=1100, ox=27 if n == 'wallcross' else 30, oy=60, order=order)
    json.dump(ck, open(H + '/frames/clips.json', 'w'), indent=1)
