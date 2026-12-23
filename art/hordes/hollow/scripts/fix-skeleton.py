#!/usr/bin/env python3
"""skeleton-A: draw the sword blade (the picture shows only a hilt stub). Reads pass1/skeleton-A.png, writes -fix."""
from PIL import Image
import os
R=os.path.join(os.path.dirname(__file__),'..','pass1')
im=Image.open(f'{R}/skeleton-A.png').convert('RGBA'); P=im.load()
NAVY=(20,25,45,255); LIT=(214,221,230,255); SH=(142,155,176,255); NOTCH=(63,122,106,255); BRZ=(150,105,55,255); BRZ2=(106,72,40,255)
base=(18.0,25.0); tip=(10.0,12.0)
import math
dx,dy=tip[0]-base[0],tip[1]-base[1]; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L; nx,ny=-uy,ux
cells={}
n=int(L*3)
for i in range(n+1):
    t=i/n*L
    for w,c in ((0.0,LIT),(1.0,SH)):   # lit edge on the upper-left side, shade on lower-right
        x=base[0]+ux*t+nx*(-0.5+w)*0.9; y=base[1]+uy*t+ny*(-0.5+w)*0.9
        cells.setdefault((round(x),round(y)),c)
# normalise: any cell lit takes priority
blade=dict(cells)
# tip taper
tipc=(round(tip[0]),round(tip[1]))
out=set()
for (x,y) in blade:
    for ddx in(-1,0,1):
        for ddy in(-1,0,1):
            if (x+ddx,y+ddy) not in blade: out.add((x+ddx,y+ddy))
for (x,y) in out:
    if P[x,y][3]==0: P[x,y]=NAVY
for (x,y),c in blade.items(): 
    if P[x,y][3]==0 or P[x,y]==NAVY: P[x,y]=c
# notches: two verdigris pixels on the shade side
cs=sorted([k for k,v in blade.items() if v==SH],key=lambda k:-k[1])
for k in (cs[5],cs[9]) if len(cs)>10 else []: P[k]=NOTCH
# crossguard 3px perpendicular at the fist
gx,gy=base
for s in(-1,0,1):
    x=round(gx+nx*s*1.2*1.0); y=round(gy+ny*s*1.2)
    P[x,y]=BRZ if s!=0 else BRZ2
im.save(f'{R}/skeleton-A-fix.png'); print('ok')
