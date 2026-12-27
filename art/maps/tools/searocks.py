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
def epx(a):
    """Scale2x: twice the size, corners kept clean (for a turn in pixels)."""
    p=np.pad(a,1,mode='edge'); U,L,Rt,Dn=p[:-2,1:-1],p[1:-1,:-2],p[1:-1,2:],p[2:,1:-1]; o=np.repeat(np.repeat(a,2,0),2,1)
    for (i,j),(q,r,s,t) in {(0,0):(L,U,Dn,Rt),(0,1):(U,Rt,L,Dn),(1,0):(Dn,L,Rt,U),(1,1):(Rt,Dn,U,L)}.items(): m=(q==r)&(q!=s)&(r!=t); o[i::2,j::2][m]=q[m]
    return o
def straight(F,deg=36,c=(33,38)):
    """Wave 8 (big2) was drawn rolling in on a diagonal, from the lower right (owner: "it's coming from a different angle"): the same foam, frame for
    frame, turned round the rock's middle c so it rolls in square to the beach like every other wave. The rock itself is not turned. 96 px frames."""
    out=[]; t=np.deg2rad(deg); yy,xx=np.mgrid[:1024,:1024]-511.5; sx=(np.cos(t)*xx+np.sin(t)*yy+512).astype(int).clip(0,1023); sy=(-np.sin(t)*xx+np.cos(t)*yy+512).astype(int).clip(0,1023)
    for i,f in enumerate(F):
        cc=f[...,:3].astype(int); al=f[...,3]>0; foam=al&((cc[...,1]>125)&(cc[...,2]>cc[...,0]+4)|(cc.min(2)>205))
        g=np.zeros((128,128,4),np.uint8); oy,ox=64-c[1],64-c[0]; stone=F[0][...,3]>0; g[oy:oy+64,ox:ox+64][stone]=F[0][stone]
        if i not in(0,15):
            hit=foam&~(stone&(np.abs(F[0].astype(int)-f.astype(int)).sum(2)==0))      # the resting foam line at the rock's foot stays with the rock
            pal,ix=np.unique(np.where(hit[...,None],cc,0).reshape(-1,3),axis=0,return_inverse=True); b=np.zeros((128,128),int); b[oy:oy+64,ox:ox+64]=ix.reshape(64,64)
            for _ in range(3): b=epx(b)
            n=b[sy,sx].reshape(128,8,128,8).transpose(0,2,1,3).reshape(128,128,64); k=np.stack([(n==v).sum(2) for v in range(len(pal))],2)
            if len(pal)>1: w=64-k[...,0]>=30; g[w,:3]=pal[k[...,1:].argmax(2)+1][w]; g[w,3]=255
        out.append(g[16:112,16:112])
    return out
SETS={'low':dict(a=clip('a2',lop=1),b=clip('a2','b',lop=-1),c=clip('a2','c',lop=1),big=clip('big1'),big8=straight(clip('big2',broke=99)),dark=clip('big1','dark',7,5)),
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
            q=S[n][(i-ph)%16]; z=len(q); y=int(y0[x])+out-38-(z-64)//2; X=x-z//2; a=q[...,3]>0; h=min(z,F[i].shape[0]-y); F[i][y:y+h,X:X+z][a[:h]]=q[:h][a[:h]][:,:3]
    return put
if __name__=='__main__':
    s=Image.new('RGB',(16*132,11*132),(40,96,117)); r=0
    for k,S in SETS.items():
        for n,F in S.items():
            for i,f in enumerate(F): q=Image.fromarray(f if len(f)==64 else f[16:80,16:80]).resize((128,128),0); s.paste(q,(i*132,r*132),q)
            r+=1
    s.save('searocks.png')
