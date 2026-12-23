#!/usr/bin/env python3
"""dropfloat.py <dir> [minpx]: in every frame_*.png under dir, clear pixel islands (8-connected, alpha>0) that are not
joined to the largest one and are smaller than minpx (default 40): PixelLab's painted slash flecks. Prints what it cleared."""
import sys,glob
from PIL import Image
d=sys.argv[1]; mn=int(sys.argv[2]) if len(sys.argv)>2 else 40
for f in sorted(glob.glob(d+'/**/frame_*.png',recursive=True)):
    im=Image.open(f).convert('RGBA'); p=im.load(); W,H=im.size; seen=set(); comps=[]
    for y in range(H):
        for x in range(W):
            if p[x,y][3]>0 and (x,y) not in seen:
                st=[(x,y)]; seen.add((x,y)); c=[]
                while st:
                    a,b=st.pop(); c.append((a,b))
                    for dx in(-1,0,1):
                        for dy in(-1,0,1):
                            n=(a+dx,b+dy)
                            if 0<=n[0]<W and 0<=n[1]<H and n not in seen and p[n][3]>0: seen.add(n); st.append(n)
                comps.append(c)
    comps.sort(key=len,reverse=True); k=0
    for c in comps[1:]:
        if len(c)<mn:
            for a,b in c: p[a,b]=(0,0,0,0)
            k+=len(c)
    if k: im.save(f); print(f.split('frames/')[-1],'cleared',k,'px in',len(comps)-1,'islands')
