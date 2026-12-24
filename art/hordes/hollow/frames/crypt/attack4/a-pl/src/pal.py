"""Snap a PixelLab frame to rest.png's own 39 colours, hard alpha, lone pixels cleaned."""
import numpy as np
from PIL import Image
import os
H=os.path.dirname(os.path.abspath(__file__)); REST=os.path.join(H,'../../rest.png')
def lab(c):
    c=np.asarray(c,float)/255; c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92)
    x=c@np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]).T/np.array([.9505,1,1.089])
    f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116)
    return np.stack([116*f[...,1]-16,1.6*500*(f[...,0]-f[...,1]),1.6*200*(f[...,1]-f[...,2])],-1)
rest=np.array(Image.open(REST).convert('RGBA'))
PAL=np.unique(rest[rest[...,3]>0][:,:3],axis=0); PL=lab(PAL)
def snap(a,dx=0,dy=0,clean=True):
    a=np.array(a.convert('RGBA')) if hasattr(a,'convert') else a.copy()
    m=a[...,3]>127; i=np.argmin(((lab(a[...,:3])[...,None,:]-PL)**2).sum(-1),-1)
    # drop loose bits
    lbl=np.zeros(m.shape,int);n=0;best=(0,0)
    for y,x in zip(*np.nonzero(m)):
        if lbl[y,x]: continue
        n+=1;st=[(y,x)];lbl[y,x]=n;c=0
        while st:
            p,q=st.pop();c+=1
            for u in(-1,0,1):
                for v in(-1,0,1):
                    r,s=p+u,q+v
                    if 0<=r<m.shape[0] and 0<=s<m.shape[1] and m[r,s] and not lbl[r,s]: lbl[r,s]=n;st.append((r,s))
        best=max(best,(c,n))
    m&=lbl==best[1]
    o=np.zeros_like(a);o[m]=np.c_[PAL[i[m]],np.full(m.sum(),255)]
    if clean:
        L=PL[:,0];j=i.copy();h,w=m.shape
        for y in range(1,h-1):
            for x in range(1,w-1):
                if not m[y,x]: continue
                nb=[i[y+u,x+v] for u in(-1,0,1) for v in(-1,0,1) if (u or v) and m[y+u,x+v]]
                if len(nb)<8: continue
                d=[((PL[i[y,x]]-PL[k])**2).sum() for k in nb]
                if min(d)>22**2: j[y,x]=max(set(nb),key=nb.count)   # a lone speck unlike every neighbour
        o[m]=np.c_[PAL[j[m]],np.full(m.sum(),255)]
    r=np.zeros_like(o);H_,W=m.shape
    ys,xs=np.nonzero(m);k=(ys+dy>=0)&(ys+dy<H_)&(xs+dx>=0)&(xs+dx<W)
    r[ys[k]+dy,xs[k]+dx]=o[ys[k],xs[k]]
    return r
