"""PixelLab frame -> his own colours. snap(path) -> ({(x,y): letter}, size)"""
from pal import *
import numpy as np
def lab(c):
    c=np.asarray(c,float)/255;c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92)
    m=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]);x=c@m.T/np.array([.95047,1,1.08883]);f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116)
    return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
KS=[k for k in C if k not in 'e'];TL=lab([C[k] for k in KS]);TE=np.array([k in 'otuv' for k in KS]);PU=np.array([k in 'PQRS' for k in KS])
def snap(f):
    a=np.array((Image.open(f) if not isinstance(f,Image.Image) else f).convert('RGBA'));g={}
    for y,x in zip(*np.where(a[...,3]>127)):
        c=a[y,x,:3];r,gg,b=map(int,c);d=(((TL-lab(c))*[1,1.35,1.35])**2).sum(-1)
        d=np.where(TE,d,d+300) if min(gg,b)-r>45 else np.where(TE,1e9,d)
        if not(min(r,b)-gg>12):d=np.where(PU,d+400,d)
        if r>195 and b>=r+4 and gg>=r:g[int(x),int(y)]='o';continue      # the white of his fire is not bone
        g[int(x),int(y)]=KS[int(d.argmin())]
    return despeck(g),(a.shape[1],a.shape[0])
