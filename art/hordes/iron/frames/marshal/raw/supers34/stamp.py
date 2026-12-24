# stamp.py <dir> [ox oy]: puts the owner's B head (frames/marshal/head-side.png) and B2's tabard tower (as on pass5/marshal-B5.png)
# on every side-view frame in <dir>. Each frame's B4 head / tower is found by matching B4's own pixels (translation search,
# tracked frame to frame), B4's old head pixels are erased there, the B head pasted, the neck seat closed with the navy line.
import sys, glob
from PIL import Image
I='/home/user/CrownGuard/art/hordes/iron'
d=sys.argv[1]; OX,OY=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (8,14)
b4=Image.open(f'{I}/pass5/marshal-B4.png').convert('RGBA').load()
b5=Image.open(f'{I}/pass5/marshal-B5.png').convert('RGBA').load()
hs=Image.open(f'{I}/frames/marshal/head-side.png').convert('RGBA'); HX,HY=82,73
def region(x0,y0,x1,y1): return [(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1) if b4[x,y]!=b5[x,y]]
HEAD=region(82,73,102,95); TOW=region(88,100,99,117)
HT=[(x,y,b4[x,y]) for x,y in HEAD if b4[x,y][3]>=128]          # old head pixels (template + erase mask)
TT=[(x,y,b4[x,y]) for x,y in TOW if b4[x,y][3]>=128]
TS=[(x,y,b5[x,y]) for x,y in TOW]
NAVY=(14,17,30,255)
def score(a,W,H,T,dx,dy):
    s=0
    for x,y,c in T:
        X,Y=x+OX+dx,y+OY+dy
        if not(0<=X<W and 0<=Y<H): s+=600; continue
        p=a[X,Y]
        s+= 600 if p[3]<128 else abs(p[0]-c[0])+abs(p[1]-c[1])+abs(p[2]-c[2])
    return s/len(T)
def find(a,W,H,T,c,r):
    return min(((score(a,W,H,T,dx,dy),dx,dy) for dx in range(c[0]-r,c[0]+r+1) for dy in range(c[1]-r,c[1]+r+1)))
import os,json
HINT=json.loads(os.environ.get('HINT','{}'))
FRONT=json.loads(os.environ.get('FRONT','[]'))   # frames where the near arm passes IN FRONT of the head
hp=(0,0); tp=(0,0); log=[]
for f in sorted(glob.glob(d+'/frame_*.png')):
    im=Image.open(f).convert('RGBA'); a=im.load(); W,H=im.size
    k=f[-7:-4]
    if k in HINT: sh,hx,hy=find(a,W,H,HT,tuple(HINT[k]),4); hp=(hx,hy)
    else: sh,hx,hy=find(a,W,H,HT,hp,12); hp=(hx,hy)
    st,tx,ty=find(a,W,H,TT,tp,12)
    if st<140: tp=(tx,ty)
    # tower first (it never overlaps the head)
    if st<140:
        for x,y,c in TS:
            X,Y=x+OX+tx,y+OY+ty
            if 0<=X<W and 0<=Y<H and a[X,Y][3]>=128: a[X,Y]=c
    old=im.copy(); om=set()
    for x,y,c in HT:
        X,Y=x+OX+hx,y+OY+hy
        if 0<=X<W and 0<=Y<H: a[X,Y]=(0,0,0,0); om.add((X,Y))
    im.alpha_composite(hs,(HX+OX+hx,HY+OY+hy)); a=im.load()
    if k in FRONT:
        import colorsys
        op=old.load()
        for X in range(HX+OX+hx,HX+OX+hx+hs.width):
            for Y in range(HY+OY+hy,HY+OY+hy+hs.height):
                p=op[X,Y]
                if p[3]<128 or (X,Y) in om: continue
                h,s_,v=colorsys.rgb_to_hsv(*[q/255 for q in p[:3]])
                if (h<0.04 or h>0.92) and s_>0.5: continue      # red cape / pole stay behind
                a[X,Y]=p
    # neck seat: holes just under the head's bottom row, with body below, take the navy line
    by=HY+OY+hy+hs.height
    for x in range(HX+OX+hx+2,HX+OX+hx+hs.width-2):
        for y in range(by-2,by+3):
            if 0<=x<W and 0<=y<H and a[x,y][3]<128 and any(a[x,y2][3]>=128 for y2 in range(y+1,min(H,y+4))) and any(a[x,y2][3]>=128 for y2 in range(max(0,y-3),y)):
                a[x,y]=NAVY
    im.save(f); log.append((f[-7:-4],(hx,hy),round(sh),(tx,ty) if st<140 else 'no-tower',round(st)))
for l in log: print(l)
