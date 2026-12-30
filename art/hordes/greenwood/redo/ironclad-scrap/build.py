"""The scrap Ironclad's clips from PixelLab's rolls (raw/): dust and loose specks off, every frame on the three stills' own colours, the smeared
attack frame dropped. Nothing redrawn. -> frames/armored-scrap/{walk/<view>,attack/south-east}/frame_NNN.png      python3 art/hordes/greenwood/redo/ironclad-scrap/build.py"""
from pathlib import Path; from PIL import Image; import numpy as np, shutil
D=Path(__file__).resolve().parent; F=D.parents[1]/'frames/armored-scrap'; op=lambda p:np.asarray(Image.open(p).convert('RGBA')).copy()
for v in ('south','north'): shutil.copy(D/f'raw/still/{v}.png',F/f'still/{v}.png')
P=np.unique(np.concatenate([a[a[...,3]>127][:,:3] for a in (op(F/f'still/{v}.png') for v in ('south-east','south','north'))]),axis=0).astype(int); print('colours',len(P))
W=np.array([.55,.8,.4])
def comps(m):
    seen=np.zeros_like(m); C=[]
    for y,x in zip(*np.nonzero(m)):
        if seen[y,x]: continue
        st=[(y,x)]; seen[y,x]=1; c=[]
        while st:
            a,b=st.pop(); c.append((a,b))
            for i in(-1,0,1):
                for j in(-1,0,1):
                    u,v=a+i,b+j
                    if 0<=u<m.shape[0] and 0<=v<m.shape[1] and m[u,v] and not seen[u,v]: seen[u,v]=1; st.append((u,v))
        C.append(c)
    return sorted(C,key=len)
def clean(a,dust):
    a[a[...,3]<128]=0; a[a[...,3]>0,3]=255
    if dust:   # sandy puffs round the blade's tip: warm light pixels right of his front boot, near the ground
        x0,y0=dust; r,g,b=(a[...,k].astype(int) for k in range(3)); Y,X=np.mgrid[:a.shape[0],:a.shape[1]]
        a[(a[...,3]>0)&(X>x0)&(Y>y0)&(r-b>14)&(r>=g)]=0
    drop=0
    for c in comps(a[...,3]>0)[:-1]:
        drop+=len(c)
        for p in c: a[p]=0
    on=a[...,3]>0; q=a[on][:,:3].astype(int); a[on,:3]=P[(((q[:,None]-P[None])*W)**2).sum(2).argmin(1)]
    return a,drop
def blade(a,b,x0=107,y0=101):   # the dust ate the blade's underside on the blow: the SAME blade from the next roll (its dust lay clear of it), where it fits best
    light=lambda q:(q[...,3]>0)&(q[...,:3].min(-1)>95); best=min(((light(a)[y0:,x0:]!=light(np.roll(b,(dy,dx),(0,1)))[y0:,x0:]).sum(),dy,dx) for dy in(-2,-1,0,1,2) for dx in(-2,-1,0,1,2))
    m=np.roll(b,best[1:],(0,1)); a[y0:,x0:]=m[y0:,x0:]; print('  blade',best); return a
def clip(src,seq,out,dust={}):
    o=F/out; shutil.rmtree(o,ignore_errors=True); o.mkdir(parents=True)
    for n,i in enumerate(seq):
        a,d=clean(op(D/f'raw/{src}/{i:02d}.png'),dust.get(i)); a=blade(a,clean(op(D/f'raw/{src}/07.png'),(106,100))[0]) if i in (5,6) and dust else a; Image.fromarray(a).save(o/f'frame_{n:03d}.png'); b=Image.fromarray(a).getbbox(); print(out,n,'roll',i,b,'loose',d)
R=range(8)
clip('side',R,'walk/south-east'); clip('front',R,'walk/south'); clip('back',R,'walk/north')
clip('attack',(0,1,2,3,5,6,7,9,10,11),'attack/south-east',{i:(106,100) for i in (5,6,7)})
