#!/usr/bin/env python3
"""The Rime Jarl's colours for crisp-foe.py: his ramps and which colour is which material."""
import colorsys, importlib.util, sys
import numpy as np
_a = sys.argv; sys.argv = sys.argv[:1]
sp = importlib.util.spec_from_file_location("cf", __file__.rsplit("/", 1)[0] + "/crisp-foe.py"); cf = importlib.util.module_from_spec(sp); sp.loader.exec_module(cf)
hx = cf.hx; lum = cf.lum
cf.RAMP = {"fur": hx("14131f 35231f 5f3625 8a5234 b57a50 dcab7c"), "cream": hx("8a6f5c c9ab8c ecd9c0 fdf8ec"), "teal": hx("12303a 1d5458 28706f 3f918a"),
           "gold": hx("7a4a20 c08430 eebb52"), "steel": hx("2a2a34 5e5e68 8f9098 c4c6cc fafafa"), "skin": hx("8a4f30 bd7a4a e6ab78"), "ice": hx("58b8d8 e4f8ff")}
cf.NAMES = list(cf.RAMP); cf.LUM = [np.array([lum(c) for c in cf.RAMP[n]]) for n in cf.NAMES]
def mat(c):
    h, s, v = colorsys.rgb_to_hsv(*[x / 255 for x in c]); h *= 360; l = lum(c)
    if l < 34: return "fur"
    if 185 < h < 215 and s > .25 and l > 130: return "ice"
    if 150 < h < 205 and s > .22: return "teal"
    if s < .13: return "steel" if l < 235 else "cream"
    if l > 128 and s < .42: return "cream"
    if 30 <= h < 52 and s > .5 and l > 95: return "gold"
    return "fur"
cf.mat = mat
sys.argv = _a
