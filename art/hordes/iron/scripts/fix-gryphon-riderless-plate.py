# fix-gryphon-riderless-plate.py <ridden frame> <riderless in> <riderless out>: the riderless gryphon seen from the front had
# lost the steel plate on its forehead (owner, 2026-12-23). The plate's grey pixels (and the ink touching them) are copied
# from the ridden front view, lined up on the beak tip (riderless head 3 rows lower, same column).
import sys, colorsys
from PIL import Image
src=Image.open(sys.argv[1]).convert('RGBA'); s=src.load()
im=Image.open(sys.argv[2]).convert('RGBA'); p=im.load()
DX,DY=0,3
def hsv(c): return colorsys.rgb_to_hsv(*[t/255 for t in c[:3]])
grey=lambda c: c[3] and hsv(c)[1]<0.2 and hsv(c)[2]>0.3
ink=lambda c: c[3] and hsv(c)[2]<0.15
box=[(x,y) for y in range(53,61) for x in range(57,70)]
plate=set(q for q in box if grey(s[q]))
n=0
for (x,y) in box:
    c=s[x,y]
    if (x,y) in plate or (ink(c) and any((x+dx,y+dy) in plate for dx in (-1,0,1) for dy in (-1,0,1))):
        p[x+DX,y+DY]=c; n+=1
im.save(sys.argv[3]); print('plate pixels',n)
