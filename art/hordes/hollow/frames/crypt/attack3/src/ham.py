import math
import numpy as np
from PIL import Image,ImageDraw
R=str(__import__('pathlib').Path(__file__).resolve().parents[2])+'/'
OX,OY=54,49
OUT=(10,10,20,255)
def headsrc():
    a=np.array(Image.open(R+'oldgrip/walk/south-east/frame_000.png' if __import__('os').path.exists(R+'oldgrip/walk/south-east/frame_000.png') else R+'walk/south-east/frame_000.png').convert('RGBA'))
    b=np.zeros_like(a)
    for y in range(176):
        for x in range(176):
            cx,cy=x-OX,y-OY
            if a[y,x,3] and 18<=cy<=50 and ((cx>=50 and cy<=33) or cx>=55 or(cx>=54 and cy>=43)): b[y,x]=a[y,x]
    for cy in range(33,46):                     # the near face where the old fist hid it
        x0=int(round(51.5+(cy-33)*.33)); 
        for cx in range(x0,60):
            q=b[cy+OY,cx+OX]
            if q[3]==0 or (cx<56 and int(q[0])+int(q[1])+int(q[2])<60): b[cy+OY,cx+OX]=OUT if cx==x0 else (74,68,60,255)
    return b
A0=math.degrees(math.atan2(36-47,57-24))   # shaft angle in the source (-18.4)
PIV=(OX+57.5,OY+36.0)                      # where the shaft enters the head
LEN=45                                     # pommel to the head's collar, every frame
def epx(a):
    h,w=a.shape; o=np.repeat(np.repeat(a,2,0),2,1)
    p=np.pad(a,1,mode='edge');A=p[:-2,1:-1];B=p[1:-1,2:];C=p[1:-1,:-2];D=p[2:,1:-1]
    o[0::2,0::2]=np.where((C==A)&(C!=D)&(A!=B),A,a);o[0::2,1::2]=np.where((A==B)&(A!=C)&(B!=D),B,a)
    o[1::2,0::2]=np.where((D==C)&(D!=B)&(C!=A),C,a);o[1::2,1::2]=np.where((B==D)&(B!=A)&(D!=C),D,a)
    return o
S=headsrc(); K=S.copy().view(np.uint32)[...,0]; K8=epx(epx(epx(K)))
OUT=(10,10,20,255)
def hammer(col,deg,flip=False,n=208):
    """col = collar (x,y) where shaft meets head; deg = shaft direction pommel->head. Returns head+shaft RGBA layers"""
    im=np.zeros((n,n,4),np.uint8); t=math.radians(deg-A0); c,s=math.cos(-t),math.sin(-t)
    if flip: t=math.radians(deg+A0); c,s=math.cos(-t),math.sin(-t)
    for y in range(n):
        for x in range(n):
            from collections import Counter
            v=Counter()
            for sy in (.17,.5,.83):
                for sx in (.17,.5,.83):
                    dx,dy=x+sx-col[0],y+sy-col[1]
                    u,w=dx*c-dy*s,dx*s+dy*c
                    if flip: w=-w
                    X,Y=int((u+PIV[0])*8),int((w+PIV[1])*8)
                    v[int(K8[Y,X]) if 0<=X<1408 and 0<=Y<1408 else 0]+=1
            k,_=v.most_common(1)[0]
            tr=sum(q for kk,q in v.items() if kk>>24==0)
            if tr>=5: continue
            k=max(((q,kk) for kk,q in v.items() if kk>>24),default=(0,0))[1]
            im[y,x]=np.frombuffer(np.uint32(k).tobytes(),np.uint8)
    # close the outline: any head pixel on the edge that's bright gets the ink
    al=im[...,3]>0; p=np.pad(al,1)
    edge=al&~(p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:])
    im[edge]=OUT
    # the gem, stamped whole so it never breaks into a cross as it turns
    gu,gw=OX+68-PIV[0],OY+32.6-PIV[1]; sg=-1 if flip else 1
    for y in range(n):
        for x in range(n):
            dx,dy=x+.5-col[0],y+.5-col[1]; u,w=dx*c-dy*s-gu,(dx*s+dy*c)*sg-gw
            e=(u/1.75)**2+(w/2.9)**2; e2=(u/2.9)**2+(w/4.0)**2
            if e<=1: im[y,x]=(0,224,200,255) if w+u<0 else (0,170,156,255)
            elif e2<=1: im[y,x]=OUT
    sh=Image.new('RGBA',(n,n)); px=sh.load(); r=math.radians(deg);dx,dy=math.cos(r),math.sin(r)
    nx,ny=-dy,dx
    if ny>0 or (ny==0 and nx>0): nx,ny=-nx,-ny     # nx,ny points up = lit side
    L0,L1=-LEN,2
    for y in range(n):
        for x in range(n):
            ax,ay=x+.5-col[0],y+.5-col[1]; a=ax*dx+ay*dy; b=ax*nx+ay*ny
            if L0<=a<=L1 and abs(b)<=2.6:
                pom=a<L0+6
                if abs(b)<=1.55 and a>L0+1:
                    px[x,y]=((201,143,47,255) if b>.4 else (134,80,24,255)) if pom else ((139,131,118,255) if b>.5 else (92,86,78,255) if b>-.6 else (58,54,52,255))
                else: px[x,y]=OUT
    return Image.fromarray(im),sh
def grip(col,deg,d):  # point on the shaft d px back from the collar
    r=math.radians(deg); return (col[0]-d*math.cos(r),col[1]-d*math.sin(r))
if __name__=='__main__':
    T=Image.new('RGBA',(208*4,208*2),(120,140,90,255))
    for k,d in enumerate([-18,30,60,100,150,190,235,290]):
        h,s=hammer((88+25*math.cos(math.radians(d)),88+25*math.sin(math.radians(d))),d)
        T.alpha_composite(s,((k%4)*208,k//4*208));T.alpha_composite(h,((k%4)*208,k//4*208))
    T.resize((1664,832),0).convert('RGB').save('hamtest.png')
