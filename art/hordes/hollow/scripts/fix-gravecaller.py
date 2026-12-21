#!/usr/bin/env python3
"""Gravecaller A: cyan-blue eye glow and lantern flame -> the army's flame teal ramp, by brightness.
Reads pass1/gravecaller-A.png, writes pass1/gravecaller-A-teal.png."""
from PIL import Image
import colorsys, os
R=os.path.join(os.path.dirname(__file__),'..','pass1')
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))+(255,)
RAMP=[hx(s) for s in('#00877a','#00c6b3','#03e5c1','#b8fff0')]
im=Image.open(f'{R}/gravecaller-A.png').convert('RGBA'); P=im.load(); W,H=im.size
glow=[]
for y in range(H):
    for x in range(W):
        p=P[x,y]
        if not p[3]: continue
        h,s,v=colorsys.rgb_to_hsv(*(c/255 for c in p[:3]))
        if 160/360<=h<=205/360 and s>=0.45 and v>=0.3: glow.append((x,y,v))
for x,y,v in glow:
    P[x,y]=RAMP[0] if v<0.55 else RAMP[1] if v<0.72 else RAMP[2] if v<0.9 else RAMP[3]
im.save(f'{R}/gravecaller-A-teal.png'); print(len(glow),'pixels')
