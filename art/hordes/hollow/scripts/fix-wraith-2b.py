#!/usr/bin/env python3
"""wraith-r2-2b: remove the foot strand + stray speck, fade the purple a little more, sharpen the claw tips.
Reads pass1/wraith-r2-2b.png, writes pass1/wraith-r2-2b-fix.png.  python3 fix-wraith-2b.py [fade=0.3]"""
import sys, colorsys, os
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','pass1')
k=float(sys.argv[1]) if len(sys.argv)>1 else 0.3
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))+(255,)
im=Image.open(f'{R}/wraith-r2-2b.png').convert('RGBA'); P=im.load(); CL=(0,0,0,0)
# (a) foot strand: clear below the hem, close the outline, tatters
for y in range(36,44):
    for x in range(17,24): P[x,y]=CL
for x,y in((13,35),(12,36),(13,36),(12,37),(13,37),(14,36),(15,37),(15,38),(16,38)): P[x,y]=CL
P[21,34]=hx('#1a1b38'); P[21,35]=hx('#1a1b38'); P[20,35]=hx('#1a1b38'); P[21,36]=hx('#010109')
for x in (19,20): P[x,36]=hx('#000000')
P[22,35]=hx('#000000'); P[22,36]=hx('#000000')
P[19,37]=hx('#473b5e'); P[21,37]=hx('#3c4359'); P[20,38]=hx('#4e5665'); P[22,37]=hx('#2f2f4d')
# (c) claws: longer dark hooked tips on three fingers
D=hx('#0c0d1c'); T=hx('#010109')
for x,y,c in((31,21,D),(31,22,T),(32,22,T),(33,21,D),(33,22,T),(34,23,T),(35,21,D),(35,22,T),(36,22,T)): P[x,y]=c
# (b) fade the purple
for y in range(im.height):
    for x in range(im.width):
        r,g,b,a=P[x,y]
        if not a: continue
        h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255)
        if 0.68<h<0.92 and s>0.15 and l>0.12:
            r2,g2,b2=colorsys.hls_to_rgb(h,l+(0.5-l)*k*0.25,s*(1-k))
            P[x,y]=(round(r2*255),round(g2*255),round(b2*255),a)
im.save(f'{R}/wraith-r2-2b-fix.png'); print('ok')
