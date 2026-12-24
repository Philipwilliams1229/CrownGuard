# Clean-up only: PixelLab try 6 (body, forearm, small arm) + try 5's closed fist, joined at the wrist; his own colours; lone pixels off.
from PIL import Image
import numpy as np, sys, os
D=os.path.dirname(os.path.abspath(__file__))+'/'
R=lambda n:np.array(Image.open(D+n+'.png').convert('RGBA')).astype(int)
src=R('src'); CUT,DX,DY=119,-1,-4
def snap(a):
    pal=np.unique(src[src[...,3]>0][:,:3],axis=0); W=np.array([2,4,3])
    o=np.zeros_like(a); m=a[...,3]>127; p=a[m][:,:3]
    d=(((p[:,None]-pal[None])**2)*W).sum(2); o[m]=np.c_[pal[d.argmin(1)],np.full(len(p),255)]; return o
def lone(a):
    m=a[...,3]>0; seen=np.zeros_like(m); comps=[]
    for y,x in zip(*np.nonzero(m)):
        if seen[y,x]: continue
        st=[(y,x)]; seen[y,x]=1; c=[]
        while st:
            q=st.pop(); c.append(q)
            for i in(-1,0,1):
                for j in(-1,0,1):
                    n=(q[0]+i,q[1]+j)
                    if 0<=n[0]<m.shape[0] and 0<=n[1]<m.shape[1] and m[n] and not seen[n]: seen[n]=1; st.append(n)
        comps.append(c)
    comps.sort(key=len)
    for c in comps[:-1]:
        for q in c: a[q]=0
    return a
def join():
    a=R('t6'); b=R('t5'); a[CUT:,24:66]=0
    for y in range(CUT,134):
        for x in range(24,66):
            p=b[y-DY,x-DX]
            if p[3]>127 and x<64: a[y,x]=p
    return a
if __name__=='__main__':
    for n in ['t1','t2','t3','t4','t5','t6']:
        Image.fromarray(lone(snap(R(n))).astype('uint8')).save(D+n+'c.png')
    a=lone(snap(join())); a[119,38]=0
    Image.fromarray(a.astype('uint8')).save(D+'j.png')
