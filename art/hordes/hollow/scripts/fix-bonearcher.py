#!/usr/bin/env python3
"""bonearcher-A: grey cloth -> today's grey-green rag (ramp sampled from today/bonearcher.png), bone tinted toward
#e0d8c4, bow black/grey -> today's brown, teal eyes in the socket. Reads pass1/bonearcher-A.png, writes -fix."""
from PIL import Image
import os
R=os.path.join(os.path.dirname(__file__),'..','pass1')
im=Image.open(f'{R}/bonearcher-A.png').convert('RGBA'); P=im.load(); W,H=im.size
lum=lambda p:(p[0]*299+p[1]*587+p[2]*114)/1000
def hx(s):return tuple(int(s[i:i+2],16) for i in(1,3,5))+(255,)
CLOTH=[hx(s) for s in('#2c3731','#3a4640','#4a5a50','#5d6b55','#707a5c')]   # today's rag greens (3a4640 4a5a50 676f57)
BOW=[hx(s) for s in('#4a3523','#6a4e30','#7a5c3c','#9a7448')]
cloth=[];bow=[]
for y in range(H):
    for x in range(W):
        p=P[x,y]
        if p[3]==0: continue
        l=lum(p)
        if l<45: continue
        if l>175:   # bone: tint toward e0d8c4, keep the shading
            k=l/255.0
            P[x,y]=tuple(min(255,int(c*k*1.0 + 0)) if False else int(c) for c in (224*k**0.9+ (255-224)*0*k,216*k**0.9,196*k**0.9))+(255,)
            continue
        if x>=29 and y<=22: bow.append((x,y))
        else: cloth.append((x,y))
def ramp(cells,pal):
    cells.sort(key=lambda c:lum(P[c]))
    n=len(cells)
    for i,c in enumerate(cells): P[c]=pal[min(len(pal)-1,i*len(pal)//n)]
ramp(cloth,CLOTH); ramp(bow,BOW)
# the bow's black line above the hand -> dark brown (the body outline is left black)
for y in range(0,22):
    for x in range(30,W):
        if P[x,y][3] and lum(P[x,y])<20: P[x,y]=(48,34,24,255)
# teal eyes in the skull's socket
P[24,11]=(124,224,184,255); P[23,11]=(70,150,125,255)
im.save(f'{R}/bonearcher-A-fix.png'); print('ok',len(cloth),len(bow))
