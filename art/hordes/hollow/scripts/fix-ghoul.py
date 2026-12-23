#!/usr/bin/env python3
"""ghoul-A: grey flesh -> today's sickly green (ramp sampled from today/ghoul.png: 7c8a70, 9ea37a, c1bb8c).
Reads pass1/ghoul-A.png, writes pass1/ghoul-A-green.png (ghoul-A-fix.png is another artist's PixelLab regeneration)."""
from PIL import Image
import os
R=os.path.join(os.path.dirname(__file__),'..','pass1')
import sys
SRC=sys.argv[1] if len(sys.argv)>1 else 'ghoul-A'; DST=sys.argv[2] if len(sys.argv)>2 else 'ghoul-A-green'
im=Image.open(f'{R}/{SRC}.png').convert('RGBA'); P=im.load(); W,H=im.size
lum=lambda p:(p[0]*299+p[1]*587+p[2]*114)/1000
def hx(s):return tuple(int(s[i:i+2],16) for i in(1,3,5))+(255,)
RAMP=[hx(s) for s in('#454d3b','#5f6b53','#7c8a70','#9ea37a','#b4b186','#c9c398')]
cells=[(x,y) for y in range(H) for x in range(W) if P[x,y][3] and 45<=lum(P[x,y])<238
       and not (P[x,y][2]>P[x,y][1]+3) and not (P[x,y][1]>P[x,y][0]+25)]   # not purple cloth, not teal
cells.sort(key=lambda c:lum(P[c])); n=len(cells)
for i,c in enumerate(cells): P[c]=RAMP[min(len(RAMP)-1,i*len(RAMP)//n)]
im.save(f'{R}/{DST}.png'); print('ok',n)
