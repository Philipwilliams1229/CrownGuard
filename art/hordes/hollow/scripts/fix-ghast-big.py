#!/usr/bin/env python3
"""Plague Ghast, the big redraw: PixelLab's three stills (args: se s n) -> pass2/ghast-big{,-south,-north}.png.
South / north: each leg brought in 5 px under the belly (the wide-stance trap); south-east: two rows taken out so all three
views stand within 2 px of each other."""
import sys, os
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','pass2')
def hard(im):
    im=im.convert('RGBA'); im.putalpha(im.getchannel('A').point(lambda v:255 if v>127 else 0)); return im
def cut(im,y):
    c=Image.new('RGBA',im.size); c.paste(im.crop((0,y+1,im.width,im.height)),(0,y+1)); c.paste(im.crop((0,0,im.width,y)),(0,1)); return c
def legs(im,y0,L,Rr,k):
    P=im.load(); mv={}
    for (x0,x1),d in ((L,k),(Rr,-k)):
        for y in range(y0,im.height):
            for x in range(x0,x1+1):
                q=P[x,y]
                if q[3]: mv[x+d,y]=q; P[x,y]=(0,0,0,0)
    for (x,y),q in mv.items():
        if not P[x,y][3]: P[x,y]=q
    return im
se,s,n=[hard(Image.open(a)) for a in sys.argv[1:4]]
for y in (74,52): se=cut(se,y)
se.save(R+'/ghast-big.png')
legs(s,66,(28,39),(55,66),5).save(R+'/ghast-big-south.png')
# the north still was then given one round back and a wide shroud by a PixelLab edit (it read as buttocks): saved by hand
