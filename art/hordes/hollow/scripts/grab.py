#!/usr/bin/env python3
"""grab.py <foe> <unzipped-dir> <anim:clip>... : copy <dir>/*/animations/<anim>/<direction>/frame_*.png into frames/<foe>/<clip>/<direction>/ and frames/<foe>/orig/...
(anim = PixelLab animation folder name)"""
import sys, os, glob, shutil
foe, src = sys.argv[1:3]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frames", foe)
for spec in sys.argv[3:]:
    a, c = spec.split(":")
    for d in glob.glob(f"{src}/*/animations/{a}/*"):
        dr = os.path.basename(d)
        for base in (f"{R}/{c}/{dr}", f"{R}/orig/{c}/{dr}"):
            shutil.rmtree(base, ignore_errors=True); os.makedirs(base)
            for f in glob.glob(d + "/frame_*.png"): shutil.copy(f, base)
        print(foe, c, dr, len(glob.glob(d + "/frame_*.png")))
