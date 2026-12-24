"""Pose guides for PixelLab: king-3 and the approved rough's key frames (../../tithe/src/tithe.py) on one 168 x 128 canvas (still + (22, 12), soles on row 125).
The reach guide's near arm is drawn at full stretch. python3 -B guides.py OUT"""
import sys;from pathlib import Path
H=Path(__file__).resolve().parent;sys.path[:0]=[str(H.parents[1]/'tithe/src')];sys.dont_write_bytecode=True
import rig;from tithe import *
CW,CH,CX,CY=168,128,22,12
def img2(g):
    i=Image.new('RGBA',(CW,CH),(0,0,0,0));off=0
    for (x,y),c in g.items():
        X,Y=x+CX,y+CY
        if 0<=X<CW and 0<=Y<CH:i.putpixel((X,Y),C[c]+(255,))
        else:off+=1
    print('off',off);return i
O=Path(sys.argv[1]);img2(dict(still)).save(O/'rest.png')
for n,i in(('cock',3),('haul',11),('tall',13)):img2(pose3(F[i])).save(O/f'g-{n}.png')
f0,u0=rig.FORE,rig.UPPER
def longer(L,at,n,ax):
    o={}
    for k,c in L.items():
        k=list(k)
        for j in range(n+1 if k[ax]==at else 1):
            q=k[:];q[ax]+=j if k[ax]==at else n if k[ax]>at else 0;o[tuple(q)]=c
    return o
rig.FORE=longer(f0,46,5,0);rig.UPPER=longer(u0,57,5,1)
for n,i,wr in(('reach',6,(93,58)),('clench',8,(91,59))):
    p=dict(F[i],uN=18,fN=22,wr=wr,lean=119);p['low']=(p['low'][0],p['low'][1]-1);img2(pose3(p)).save(O/f'g-{n}.png')
