#!/usr/bin/env python3
"""Plague Ghast B: fade the purple shroud (raised dead wear the faded purple). Reads pass1/ghast-B.png -> ghast-B-faded.png.
  python3 fix-ghast-b.py [fade=0.5]"""
import sys, colorsys, os
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','pass1')
k=float(sys.argv[1]) if len(sys.argv)>1 else 0.5
im=Image.open(f'{R}/ghast-B.png').convert('RGBA'); P=im.load(); n=0
for y in range(im.height):
    for x in range(im.width):
        r,g,b,a=P[x,y]
        if not a: continue
        h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255)
        if 0.68<h<0.92 and s>0.15 and l>0.12:
            r2,g2,b2=colorsys.hls_to_rgb(h,l+(0.5-l)*k*0.25,s*(1-k))
            P[x,y]=(round(r2*255),round(g2*255),round(b2*255),a); n+=1
im.save(f'{R}/ghast-B-faded.png'); print('ok',n)
