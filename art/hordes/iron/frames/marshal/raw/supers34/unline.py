# unline.py in out helmtop: erase the stray thin grey lines PixelLab leaves above the banner on the non-SE rotations
import sys, colorsys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGBA'); a=im.load(); W,H=im.size; ht=int(sys.argv[3])
def warm(p):
    h,s,v=colorsys.rgb_to_hsv(*[x/255 for x in p[:3]]); return s>0.45 and (h<0.16 or h>0.92) and v>0.25
pts=[(x,y) for y in range(ht) for x in range(W) if a[x,y][3] and warm(a[x,y])]
x0=min(p[0] for p in pts)-2; x1=max(p[0] for p in pts)+2; top=min(p[1] for p in pts)
for y in range(ht):
    for x in range(W):
        if a[x,y][3] and (y<top or x<x0 or x>x1): a[x,y]=(0,0,0,0)
im.save(sys.argv[2]); print(sys.argv[2],(x0,x1,top),im.getbbox())
# second pass: grey / dark line pixels not enclosed by banner cloth go too
im=Image.open(sys.argv[2]).convert('RGBA'); a=im.load()
def enclosed(x,y):
    return any(a[x-d,y][3] and warm(a[x-d,y]) for d in range(1,11) if x-d>=0) and any(a[x+d,y][3] and warm(a[x+d,y]) for d in range(1,11) if x+d<W)
for it in range(2):
    kill=[]
    for y in range(ht):
        for x in range(W):
            p=a[x,y]
            if not p[3] or warm(p): continue
            if enclosed(x,y): continue
            nb=[a[x+i,y+j] for i in (-1,0,1) for j in (-1,0,1) if (i or j) and 0<=x+i<W and 0<=y+j<H]
            if not any(q[3] and warm(q) for q in nb): kill.append((x,y))
    for q in kill: a[q]=(0,0,0,0)
im.save(sys.argv[2]); print('pass2',im.getbbox())
