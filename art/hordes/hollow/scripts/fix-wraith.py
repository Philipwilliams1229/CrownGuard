#!/usr/bin/env python3
"""wraith-A: teal 2x1 eyes, hood ramp lifted one step toward today's drowned blue-grey (4e6278 / 333d61)
so the eyes sit in a dark socket. Reads pass1/wraith-A.png, writes wraith-A-fix.png."""
from PIL import Image
import os
R=os.path.join(os.path.dirname(__file__),'..','pass1')
im=Image.open(f'{R}/wraith-A.png').convert('RGBA'); P=im.load(); W,H=im.size
lum=lambda p:(p[0]*299+p[1]*587+p[2]*114)/1000
VOID=(25,30,46,255); TARGET=(78,98,120)
# old teal blob -> void
for c in ((22,14),(22,15),(21,16),(22,16),(23,15),(21,15)):
    if P[c][3] and P[c][1]>P[c][0]+15: P[c]=VOID
for y in range(H):
    for x in range(W):
        p=P[x,y]
        if p[3]==0: continue
        if 20<=x<=26 and 9<=y<=15: continue          # keep the socket dark
        l=lum(p)
        if l<36 or l>110: continue
        if p[0]>p[2]+8: continue                      # brown belt / rope stays
        k=1.3
        P[x,y]=tuple(min(255,int(c*k*0.72+t*0.28)) for c,t in zip(p[:3],TARGET))+(255,)
TEAL=(124,224,184,255);CORE=(214,255,240,255);DIM=(60,120,105,255)
for (x,y,c) in ((21,13,TEAL),(22,13,CORE),(24,13,CORE),(25,13,TEAL),(22,14,DIM),(24,14,DIM)): P[x,y]=c
im.save(f'{R}/wraith-A-fix.png'); print('ok')
