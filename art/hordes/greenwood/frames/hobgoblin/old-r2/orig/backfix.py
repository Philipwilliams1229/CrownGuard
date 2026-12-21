# backfix.py dir...: paint over the skull-face on the Warchief's back kilt (north frames) with plain red kilt strips.
import sys, glob, os
from PIL import Image
RED=[(198,20,39),(180,27,41),(152,21,41),(117,17,45)]; NAV=(8,3,38)
def bone(r,g,b): return (r>170 and g>150 and b>120) or (r>150 and r-g>35 and g>90 and b<90)  # cream bone or gold rim
for d in sys.argv[1:]:
  for f in sorted(glob.glob(os.path.join(d,"frame_*.png"))):
    im=Image.open(f).convert("RGBA"); p=im.load(); W,H=im.size
    # the skull sits in the middle third, lower half; find bone pixels there
    pts=[(x,y) for y in range(70,91) for x in range(54,75) if p[x,y][3] and bone(*p[x,y][:3])]
    if not pts: print(f,"none"); continue
    x0=min(x for x,y in pts)-1; x1=max(x for x,y in pts)+1; y0=min(y for x,y in pts)-1; y1=max(y for x,y in pts)+1
    for y in range(y0,y1+1):
      for x in range(x0,x1+1):
        if not p[x,y][3]: continue
        edge=any(not p[x+dx,y+dy][3] for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)))
        if edge: continue
        k=(x-x0)%4
        c=RED[0] if k==0 else RED[1] if k==1 else RED[2] if k==2 else RED[3]
        if y>=y1-1: c=RED[3]
        if y-y0<=1: c=(180,27,41) if y==y0 else (84,16,40)
        if y>=y1: c=(60,30,40)
        p[x,y]=c+(255,)
    im.save(f); print(f,(x0,y0,x1,y1))
