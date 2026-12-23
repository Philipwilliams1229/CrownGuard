# fix-cavalier.py: cavalier-B-fix.png = cavalier-B.png + a banded lance shaft from the near fist to the tip, horse blues -> charcoal.
import os
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','pass1')
im=Image.open(os.path.join(D,'cavalier-B.png')).convert('RGBA'); orig=im.copy(); px=im.load(); W,H=im.size
# horse blues -> charcoal (dark blue-dominant pixels only; steel and white socks stay)
for y in range(H):
    for x in range(W):
        r,g,b,a=px[x,y]
        if a==0: continue
        l=0.3*r+0.59*g+0.11*b
        if 30<l<125 and b>r+12 and b>g+3:
            px[x,y]=(int(l*1.0),int(l*0.99),int(l*1.04),a)
# lance: from 4 px behind the fist (~x25) to the tip at (50,15)
X0,Y0,X1,Y1=24,18.5,50,15.5
NAVY=(10,14,40,255); SAF=(244,178,40,255); CRI=(196,30,44,255)
FIST=(27,15,31,19)  # keep the fist's own pixels on top
def inpennon(x,y,o): return x>=39 and o[3]>0
n=int(X1-X0)
for i in range(n+1):
    x=int(X0)+i; t=(x-X0)/(X1-X0); y=round(Y0+(Y1-Y0)*t)
    col=SAF if (i//3)%2==0 else CRI
    for dy,c in ((-1,NAVY),(0,col),(1,col),(2,NAVY)):
        yy=y+dy
        if FIST[0]<=x<=FIST[2] and FIST[1]<=yy<=FIST[3]: continue
        o=orig.getpixel((x,yy))
        if x>=39 and o[3]>0 and not (dy==2): continue   # never over the pennon / head crest at the far end
        px[x,yy]=c
im.save(os.path.join(D,'cavalier-B-fix.png'))
