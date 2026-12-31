"""blue.py: the wall's mages in the wall's royal blue (owner, 2026-12-31: "add some of the royal blue into his fit. Like the undergarment and the cape"). One colour ramp, the wall crossbowman's.
base(im): the old archmage, now tiers 1-2: his teal mantle and cape, and the panel under his robe. gold(im): the gold-shouldered one, tiers 3-4: panel and cape."""
from PIL import Image
import colorsys
R=[(7,10,24),(12,21,42),(20,34,68),(30,48,90),(37,57,103),(44,66,118),(50,75,133),(61,90,157),(78,110,178)]
hsv=lambda p:(lambda h,s,v:(h*360,s,v))(*colorsys.rgb_to_hsv(*[x/255 for x in p[:3]]))
def roy(v): return R[max(0,min(8,int(v)))]
def base(im):
    im=im.convert('RGBA'); P=im.load(); W,H=im.size
    for y in range(H):
        for x in range(W):
            p=P[x,y]
            if p[3]<128: P[x,y]=(0,0,0,0); continue
            h,s,v=hsv(p)
            if 192<h<222 and s>.5 and v>.09: P[x,y]=roy(1+v*13)+(255,)
    # the panel under his robe: the purple shut in between the two gold trims, found from its middle in every frame
    ok=lambda x,y:29<=x<=36 and 41<=y<56 and P[x,y][3]>127 and (lambda h,s,v:v>.1 and 225<h<310 and s>.12)(*hsv(P[x,y]))
    q=[(x,y) for x in (31,32,33) for y in range(46,54) if ok(x,y)]; seen=set(q)
    while q:
        x,y=q.pop()
        for n in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if n not in seen and ok(*n): seen.add(n); q.append(n)
    for x,y in seen: P[x,y]=roy(1.5+hsv(P[x,y])[2]*9)+(255,)
    return im
def gold(im):
    """PixelLab's cape and under-robe (its blue was electric) brought to the wall's blue; idempotent, so its animation frames go through it too"""
    im=im.convert('RGBA'); P=im.load(); W,H=im.size
    for y in range(H):
        for x in range(W):
            p=P[x,y]
            if p[3]<128: P[x,y]=(0,0,0,0); continue
            h,s,v=hsv(p)
            if y>=19 and 200<h<252 and s>.45 and v>.1 and p[:3] not in R: P[x,y]=roy(v*10.5 if s>.7 else v*13)+(255,)
    return im
