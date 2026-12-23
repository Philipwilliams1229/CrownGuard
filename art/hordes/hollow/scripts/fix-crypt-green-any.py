#!/usr/bin/env python3
# usage: fix-crypt-green-any.py in.png out.png  (same recolour as fix-crypt-green.py, for any picture)
"""Moves the Crypt Warden's yellow-green moss / weed (hue 0.17-0.40) onto the army's deep green ramp by luminance rank.
Keeps teal glow, purple tabard, bone, plate and outline. pass1/crypt-A-hammer.png -> crypt-A-hammer-green.png"""
import colorsys, sys
from PIL import Image
RAMP=[(0x2c,0x37,0x31),(0x3a,0x46,0x40),(0x4a,0x5a,0x50),(0x5d,0x6b,0x55),(0x70,0x7a,0x5c)]
im=Image.open(sys.argv[1]).convert("RGBA"); px=im.load()
hit=[]
for y in range(im.height):
  for x in range(im.width):
    r,g,b,a=px[x,y]
    if a==0: continue
    h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
    if 0.17<h<0.40 and s>0.12: hit.append((0.3*r+0.59*g+0.11*b,x,y))
lums=sorted(set(round(l) for l,_,_ in hit))
for l,x,y in hit:
  i=lums.index(round(l)); k=round(i*(len(RAMP)-1)/max(1,len(lums)-1))
  px[x,y]=RAMP[k]+(255,)
im.save(sys.argv[2]); print(len(hit),"pixels moved")
