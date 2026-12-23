# despeck.py dir minpx : delete connected pieces (8-neighbour, alpha>0) smaller than minpx in every frame, in place; prints removed counts
import sys, glob
from PIL import Image
d,mn=sys.argv[1],int(sys.argv[2])
for f in sorted(glob.glob(d+'/frame_*.png')):
    im=Image.open(f).convert('RGBA'); p=im.load(); W,H=im.size; seen=set(); rem=0
    for y in range(H):
        for x in range(W):
            if (x,y) in seen or p[x,y][3]==0: continue
            st=[(x,y)]; comp=[]; seen.add((x,y))
            while st:
                i,j=st.pop(); comp.append((i,j))
                for a in (-1,0,1):
                    for b in (-1,0,1):
                        n=(i+a,j+b)
                        if 0<=n[0]<W and 0<=n[1]<H and n not in seen and p[n][3]>0: seen.add(n); st.append(n)
            if len(comp)<mn:
                for q in comp: p[q]=(0,0,0,0)
                rem+=len(comp)
    im.save(f); print(f[-13:],rem)
