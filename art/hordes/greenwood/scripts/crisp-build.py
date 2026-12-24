# build.py: the crisp troll and orc clips from the PixelLab rolls: hard ramps, specks removed, every clip lined up on its own still
import os, glob, sys, json
from PIL import Image
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import crisp_pal as pal
def fr(who,name,i): return Image.open(glob.glob(f"{who}/*/animations/{name}/*/frame_{i:03d}.png")[0]).convert("RGBA")
def clean(im,keep=1):
    A=np.asarray(im).copy(); m=A[...,3]>0; seen=np.zeros_like(m); C=[]
    for y,x in zip(*np.nonzero(m)):
        if seen[y,x]: continue
        st=[(y,x)]; seen[y,x]=1; c=[]
        while st:
            a,b=st.pop(); c.append((a,b))
            for p in(-1,0,1):
                for r in(-1,0,1):
                    u,v=a+p,b+r
                    if 0<=u<m.shape[0] and 0<=v<m.shape[1] and m[u,v] and not seen[u,v]: seen[u,v]=1; st.append((u,v))
        C.append(c)
    C.sort(key=len)
    for c in C[:-1]:
        for p in c: A[p]=0
    return Image.fromarray(A),[len(c) for c in C[:-1]]
def clip(foe,who,still,seq,out,W,H,ox,oy):
    os.makedirs(out,exist_ok=True); S=Image.open(still).convert("RGBA").getbbox(); info=[]
    for f in glob.glob(out+"/*.png"): os.remove(f)
    for n,(name,i) in enumerate(seq):
        z=fr(who,name,0).getbbox(); d=(S[0]-z[0]+ox,S[1]-z[1]+oy)
        im=fr(who,name,i); b=im.getbbox(); c=Image.new("RGBA",(W,H)); c.paste(im.crop(b),(b[0]+d[0],b[1]+d[1]))
        assert b[0]+d[0]>=0 and b[1]+d[1]>=0 and b[2]+d[0]<=W and b[3]+d[1]<=H,(out,n,b,d)
        c,sp=clean(pal.fix(foe,c)); c.save(f"{out}/frame_{n:03d}.png"); info.append(sum(sp))
    print(out,info)
w=lambda n:[(n,i) for i in range(8)]
clip("troll","T","P_T_se.png",w("c-walk-se2"),"out/troll/walk/south-east",208,176,0,0)
clip("troll","T","P_T_s.png",w("c-walk-s"),"out/troll/walk/south",176,176,0,0)
clip("troll","T","P_T_n.png",w("c-walk-n2"),"out/troll/walk/north",176,176,0,0)
clip("troll","T","P_T_se.png",[("c-atk2",i) for i in(0,1,2,3,4,7,8,9,10,11)],"out/troll/attack/south-east",256,192,30,8)
clip("orc","O","P_O_se.png",w("c-walk-se2"),"out/orc/walk/south-east",136,120,0,0)
clip("orc","O","P_O_s.png",w("c-walk-s2"),"out/orc/walk/south",120,120,0,0)
clip("orc","O","P_O_n.png",w("c-walk-n"),"out/orc/walk/north",120,132,0,6)
clip("orc","O","P_O_se.png",[("c-atk3",0),("c-atk3",2),("c-atk3",3),("c-atk2",3),("c-atk2",5),("c-atk2",7),("c-atk2",8),("c-atk2",9),("c-atk2",10),("c-atk2",11)],"out/orc/attack/south-east",176,132,20,8)
