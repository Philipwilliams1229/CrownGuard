from PIL import Image
import numpy as np, os
from collections import deque
d="z/Idle/animations/atk3-full-mm/south-east/frame_%03d.png"
def clean(im):
    A=np.asarray(im).copy(); m=A[...,3]>0; seen=np.zeros_like(m); comps=[]
    for y,x in zip(*np.nonzero(m)):
        if seen[y,x]: continue
        q=deque([(y,x)]); seen[y,x]=1; c=[]
        while q:
            a,b=q.popleft(); c.append((a,b))
            for p in(-1,0,1):
                for r in(-1,0,1):
                    u,v=a+p,b+r
                    if 0<=u<m.shape[0] and 0<=v<m.shape[1] and m[u,v] and not seen[u,v]: seen[u,v]=1; q.append((u,v))
        comps.append(c)
    comps.sort(key=len); 
    for c in comps[:-1]:
        for p in c: A[p]=0
    return Image.fromarray(A), [len(c) for c in comps]
f=[Image.open(d%i).convert("RGBA") for i in range(13)]
rest=Image.open("p_rest.png").convert("RGBA")
a,b=f[0].getbbox(),rest.getbbox(); off=(a[0]-b[0],a[1]-b[1]); print("off",off,a,b)
R=Image.new("RGBA",f[0].size); R.alpha_composite(Image.open("p_raised.png").convert("RGBA"),off) if min(off)>=0 else print("neg")
seq=[f[0],f[1],f[3],f[4],R,f[6],f[7],f[8],f[9],f[10],f[11]]
os.makedirs("atk",exist_ok=True)
for i,x in enumerate(seq):
    x,c=clean(x); print(i,x.getbbox(),c); x.save("atk/frame_%03d.png"%i)
A=Image.open("atk/frame_005.png"); 
for y in range(100,150):
    for x in range(160,200):
        if A.getpixel((x,y))[3] and y<=123: A.putpixel((x,y),(0,0,0,0))
for y in range(134,150): print(y,"".join("#" if A.getpixel((x,y))[3] else "." for x in range(165,196)))
A.save("atk/frame_005.png")
B=Image.open("atk/frame_006.png")
for y in range(70,90): print(y,[('%02x%02x%02x'%B.getpixel((x,y))[:3] if B.getpixel((x,y))[3] else '......') for x in range(122,138)])
for y in range(84,95):
    for x in range(131,140): B.putpixel((x,y),(0,0,0,0))
B.save("atk/frame_006.png")
for y in range(140,150):
    for x in range(165,200):
        if x>=187 and y>=142 or y>=145: A.putpixel((x,y),(0,0,0,0))
A.save("atk/frame_005.png")
