"""Rocks for a sea, each with a wave of PixelLab's breaking on it (seas/rocks/<rock><take>.png: 16 frames of 64 px, transparent, as generated).
Only cleaning here: PixelLab closes the spent foam into a ring round the rock (owner: "looks like the rocks being dropped in"), so once the wave has
broken the foam on the seaward side is wiped and only what runs on toward the beach stays. A good wave may be laid on another rock of about the same size."""
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation
from quilt import R1
D=R1+'seas/rocks/'
strip=lambda n:[np.asarray(Image.open(D+n+'.png'))[:,i*64:i*64+64].copy() for i in range(16)]
def clip(take,rock=None,broke=8,part=0,lop=0):
    F=strip(take); A=F[0]; own=A[...,3]>100; on=np.asarray(strip({'a':'a2','b':'b2','c':'c2','big':'big1','dark':'dark2'}[rock])[0]) if rock else A; ro=on[...,3]>100; ys=np.where(own)[0]; mid=int(ys.mean())+1; near=binary_dilation(own,iterations=1); out=[]
    for i,f in enumerate(F):
        f=f.copy(); c=f[...,:3].astype(int); al=f[...,3]>100; foam=al&(c[...,1]>125)&(c[...,2]>c[...,0]+4)|al&(c.min(2)>205); r=al&~foam
        f[r&~near]=0                                             # the wave's near-black underside and flying bits of stone
        k=al&foam&~near
        yy=np.arange(64)[:,None]
        if i>=broke: f[k&((yy>mid-(i-broke)*2)|(abs(np.arange(64)-32)<part))]=0
        if i>=broke+5: f[k]=0
        if lop and 5<i<10: xx=(np.arange(64)-32)*lop; f[foam&(yy<ys.min()+3)&(xx>0)]=0   # two even drops look like a crab's eyes: one goes
        g=np.zeros_like(f); g[ro]=on[ro]
        if i in(0,15): g=on.copy()
        else: m=(f[...,3]>100)&foam; g[m]=f[m]
        g[...,3]=np.where(g[...,3]>100,255,0); out.append(g)
    return out
def taper(F):
    '''Wave 8 (big2) runs off its picture at the right and the foot: thin it to a point there, so it does not end in a cut across the open sea.'''
    out=[]; yy,xx=np.mgrid[:64,:64]; e=np.minimum(63-xx,63-yy)
    for f in F:
        f=f.copy(); foam=(f[...,3]>0)&(f[...,1]>125)&(f[...,2].astype(int)>f[...,0].astype(int)+4); up=lambda n:np.pad(foam,((n,0),(n,0)))[:64,:64]   # foam still there n px toward the crest
        for d,n in((2,0),(5,1),(9,2),(13,3)): f[foam&(e<d)&(up(n) if n else True)]=0
        out.append(f)
    return out
SETS={'low':dict(a=clip('a2',lop=1),b=clip('a2','b',lop=-1),c=clip('a2','c',lop=1),big=clip('big1'),big8=taper(clip('big2',broke=9)),dark=clip('big1','dark',7,5)),
 'splash':dict(a=clip('a2',lop=1),b=clip('a2','b',lop=-1),c=clip('a2','c',lop=1),big=clip('big3',part=5),dark=clip('dark3',part=7))}
def stand(F,y0,x0,x1,kind,keep=(),seed=3):
    """Rocks along a stretch of coast whose waterline is y0[x], laid into the 16 sea frames F. The ones furthest out are struck first and no two neighbours together. keep: (x from, x to) left clear."""
    rs=np.random.default_rng(seed); x=x0+rs.integers(0,40); S=SETS[kind]; last=None; put=[]
    while x<x1:
        out=int(rs.integers(56,96)); n=rs.choice([k for k in ('a','b','c','big','dark','big') if k!=last]); last=n
        if not any(a<x<b for a,b in keep):
            put.append((x,out,n)); 
            if n=='big' and rs.random()<.7: put.append((x-26,out-13,'dark'))
        x+=int(rs.integers(84,150))
    if 'big8' in S:                                              # every other big rock takes wave 8 (owner: "I like rock wave animation 8 ... too")
        k=0
        for j,(x,out,n) in enumerate(put):
            if n=='big': k+=1; put[j]=(x,out,'big' if k%2 else 'big8')
    put.sort(key=lambda p:y0[p[0]]+p[1])
    for j,(x,out,n) in enumerate(put):
        ph=int(round((96-out)/6+(x*7919%5)))
        for i in range(16):
            q=S[n][(i-ph)%16]; y=int(y0[x])+out-38; X=x-32; a=q[...,3]>0; h=min(64,F[i].shape[0]-y); F[i][y:y+h,X:X+64][a[:h]]=q[:h][a[:h]][:,:3]
    return put
if __name__=='__main__':
    s=Image.new('RGB',(16*132,10*132),(40,96,117)); r=0
    for k,S in SETS.items():
        for n,F in S.items():
            for i,f in enumerate(F): q=Image.fromarray(f).resize((128,128),0); s.paste(q,(i*132,r*132),q)
            r+=1
    s.save('searocks.png')
