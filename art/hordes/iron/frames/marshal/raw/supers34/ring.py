# ring.py: the red-gold ring Plant the Banner rolls out (fx layer, under bodies, squashed 0.55, opaque pixels only).
# The ring needs more room than the body's 192 canvas: the fx canvas is 400 x 300 with the body canvas at (104, 40).
import os, math
from PIL import Image
R='/home/user/CrownGuard/art/hordes/iron/frames/marshal/banner-fx/south-east'
os.makedirs(R,exist_ok=True)
for f in os.listdir(R): os.remove(os.path.join(R,f))
W,H=400,300; OX,OY=104,40
CX,CY=121+OX+0.5,181+OY+0.5          # the pole's foot at the plant (body frame 6)
SQ=0.55; N=18; PLANT=6
DARK=(60,18,24); RED=(150,23,36); RED2=(185,24,38); ORG=(219,105,37); GOLD=(226,166,52); PALE=(242,190,90)
BAND=[DARK,RED,RED2,ORG,GOLD,GOLD,PALE]   # outside -> inside, 1 px each at full width
def ring(im, r, w, keep):
    a=im.load()
    for y in range(H):
        for x in range(W):
            dx=x+0.5-CX; dy=(y+0.5-CY)/SQ
            d=math.hypot(dx,dy)
            if r-w<=d<r:
                ang=math.atan2(dy,dx)
                if not keep(ang): continue
                k=int((r-d)/w*len(BAND)); a[x,y]=BAND[min(k,len(BAND)-1)]+(255,)
for i in range(N):
    im=Image.new('RGBA',(W,H),(0,0,0,0))
    t=i-PLANT
    if 0<=t<=6:
        p=t/6; r=14+126*(1-(1-p)**2)          # 14 -> 140, easing out
        w=7 if t<4 else (5 if t<6 else 3)
        if t<4: keep=lambda a:True
        else:                                   # breaking up as it dies: fewer, shorter arcs
            seg=16; on=0.75 if t==4 else (0.5 if t==5 else 0.3)
            keep=lambda a,seg=seg,on=on: ((a+math.pi)/(2*math.pi)*seg)%1<on
        ring(im,r,w,keep)
        if t<=1:                                 # the strike at the foot: a small gold ground flash
            ring(im,6 if t==0 else 9,6 if t==0 else 3,lambda a:True)
    im.save(f'{R}/frame_{i:03d}.png')
print('ok')
