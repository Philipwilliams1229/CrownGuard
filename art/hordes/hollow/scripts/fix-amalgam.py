#!/usr/bin/env python3
"""Grave Amalgam B in the army's colours. Reads pass1/amalgam-B.png.
 -colors-1: flesh -> drowned grey-green (today's amalgam flesh), cloth/hide/slate -> purple, glows -> flame teal.
 -colors-2: flesh kept as drawn, only cloth and glows changed."""
from PIL import Image
import colorsys, os
R=os.path.join(os.path.dirname(__file__),'..','pass1')
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))+(255,)
TEAL=[hx(s) for s in('#00877a','#00c6b3','#03e5c1','#b8fff0')]
PURP=[hx(s) for s in('#2d1f40','#3b2951','#48325f','#5c3b72','#6a4f70')]
FLESH=[hx(s) for s in('#525851','#6e7c64','#8f946e','#a4a88a','#c7c195','#ece0c4')]
def band(v,cuts,ramp):
    for i,c in enumerate(cuts):
        if v<c: return ramp[i]
    return ramp[len(cuts)]
def run(flesh):
    im=Image.open(f'{R}/amalgam-B.png').convert('RGBA'); P=im.load()
    for y in range(im.height):
        for x in range(im.width):
            p=P[x,y]
            if not p[3]: continue
            h,s,v=colorsys.rgb_to_hsv(*(c/255 for c in p[:3])); h*=360
            if 165<=h<=200 and s>=0.3 and v>=0.4: P[x,y]=band(v,(.55,.75,.9),TEAL)
            elif 190<=h<=232 and s>=0.1 and v>=0.25: P[x,y]=band(v,(.3,.36,.5,.6),PURP)
            elif 45<=h<=65 and v>=0.38: P[x,y]=band(v,(.42,.52,.62),PURP[1:])
            elif flesh and ((h<=50 and 0.15<=s<=0.45 and v>=0.35 and not (s>.3 and v<.6 and h<40)) or (h>=305 and s<0.33 and v>=0.2 and h<360)):
                P[x,y]=band(v,(.45,.62,.72,.8,.9),FLESH)
    return im
run(True).save(f'{R}/amalgam-B-colors-1.png'); run(False).save(f'{R}/amalgam-B-colors-2.png'); print('ok')
