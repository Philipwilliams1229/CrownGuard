"""The Log Roller's ramp as a rough block-out at any bearing, in the board's own projection (ground 1:1, a unit of height lifts .55: render/logs.js).
PixelLab repainted these from the approved ramp (raw/ramp_*.png, ramp_jobs.py); prep.py still reads them for the near posts (parts=True)."""
import numpy as np, json, sys
from PIL import Image
K=.55; S0,S1=-22,27; FL=-13; HW=20; HT=46        # art px: back, foot, end of the flat, half width, height
W=[(18,15,16),(36,31,29),(54,46,40),(74,63,53),(98,83,68)]; I=[(24,24,28),(50,52,56),(78,80,84),(108,111,114),(142,145,148)]
def surf(s): return HT if s<=FL else max(0,HT*(1-(s-FL)/(S1-FL)))
def render(deg,N=104,cx=52,cy=66,iron=False,mask=False,parts=False):
    HW=24 if iron else 20
    a=np.radians(deg); U=np.array([np.cos(a),np.sin(a)]); P=np.array([-np.sin(a),np.cos(a)])   # bearing, across
    tall=np.zeros((N,N),bool); col=np.zeros((N,N,4),np.uint8); zb=np.full((N,N),-1e9)
    Ld=np.array([-.45,-.55,.70]); Ld/=np.linalg.norm(Ld)
    TOP=[False]
    def pts(s,p,z,c,ed=None):
        s,p,z=[np.asarray(q,float).ravel() for q in np.broadcast_arrays(s,p,z)]
        X=U[0]*s+P[0]*p+cx; Yg=U[1]*s+P[1]*p; Y=Yg-K*z+cy; d=Yg*K+z
        i=np.floor(X).astype(int); j=np.floor(Y).astype(int); ok=(i>=0)&(j>=0)&(i<N)&(j<N); c=np.broadcast_to(np.asarray(c,np.uint8).reshape(-1,3) if np.ndim(c)>1 else np.array(c,np.uint8)[None],(len(s),3))
        o=np.argsort(d[ok]); ii,jj,dd,cc=i[ok][o],j[ok][o],d[ok][o],c[ok][o]
        for x,y,q,k in zip(ii,jj,dd,cc):
            if q>zb[y,x]: zb[y,x]=q; tall[y,x]=TOP[0]; col[y,x]=(*k,255)
    def nrm(ns,np_,nz): v=np.array([U[0]*ns+P[0]*np_,U[1]*ns+P[1]*np_,nz]); v/=np.linalg.norm(v); return float(v@Ld)
    def shade(R,l,b=0): t=1+(l>-.2)+(l>.25)+(l>.62)+b; return R[int(np.clip(t,1,4))]
    g=np.arange
    def box(s0,s1,p0,p1,z0,z1,R):
        q=.45
        for (n,A,B,f) in [((0,0,1),g(s0,s1,q),g(p0,p1,q),lambda A,B:(A,B,z1)),((1,0,0),g(p0,p1,q),g(z0,z1,q),lambda A,B:(s1,A,B)),((-1,0,0),g(p0,p1,q),g(z0,z1,q),lambda A,B:(s0,A,B)),((0,1,0),g(s0,s1,q),g(z0,z1,q),lambda A,B:(A,p1,B)),((0,-1,0),g(s0,s1,q),g(z0,z1,q),lambda A,B:(A,p0,B))]:
            A,B=np.meshgrid(A,B); 
            if A.size: pts(*f(A,B),shade(R,nrm(*n)))
    def beam(s0,z0,s1,z1,p0,p1,w,R):
        n=int(np.hypot(s1-s0,z1-z0)/.45)+2; t=np.linspace(0,1,n); up=np.array([-(z1-z0),(s1-s0)])/np.hypot(s1-s0,z1-z0)
        if up[1]<0: up=-up
        for v in np.linspace(-w/2,w/2,int(w/.45)+2):
            for p,ns in ((p1,1),(p0,-1)): pts(s0+(s1-s0)*t+up[0]*v,p,z0+(z1-z0)*t+up[1]*v,shade(R,nrm(0,ns,0)))
        T,Q=np.meshgrid(t,g(p0,p1+.1,.45)); pts(s0+(s1-s0)*T+up[0]*w/2,Q,z0+(z1-z0)*T+up[1]*w/2,shade(R,nrm(up[0],0,up[1])))
    # narrow rough planks down the slope (rounded: lit edge, body, dark edge), iron straps, an open trestle under it, tall posts at the back
    n=int(2*HW/4.4); pw=2*HW/n; ln=nrm(HT,0,S1-FL); rs=np.random.RandomState(4); q=.4
    for k in range(n):
        p0=-HW+k*pw; e1=rs.rand()*4.5; e0=rs.rand()*3; b=2 if ln>-.12 else 1; b+=(rs.rand()>.66); lit=U[1]*0+P[0]*(-.6)+P[1]*(-.7)     # which long edge faces the sun
        for v in g(0,pw-.2,q):
            f=v/pw if lit<0 else 1-v/pw; t=0 if f>.8 else b+1 if f<.24 else b-(f>.6)
            u=np.linspace(0,1,150); c=np.array([W[int(np.clip(t+(1 if h>.9 else -1 if h<.14 else 0),0,4))] for h in np.repeat(rs.rand(25),6)])
            pts(FL-e0*(1-u)+(S1-e1-FL)*u,np.full(150,p0+v),HT*(1-u)+2+.6*np.sin(np.pi*min(1,v/pw)),c)
    for u in ((.14,.48,.84) if iron else (.2,.8)):
        for v in np.linspace(-.05,.05,13):
            T=u+v; sh=2+(ln>-.12)+(v<-.03)-(v>.035); z=np.linspace(-HW-1.5,HW+1.5,110); c=np.array([I[int(np.clip(sh+(1 if abs(((x/pw)%2)-1)<.12 and abs(v)<.03 else 0),0,4))] for x in z]); pts(np.full(110,FL+(S1-FL)*T),z,HT*(1-T)+3.6,c)
    for sd in (-1,1):
        p0,p1=(HW-3.5,HW+.5) if sd>0 else (-HW-.5,-HW+3.5)
        beam(FL-3,HT-1,S1-1,1,p0,p1,4.4,W)
        box(S0,S0+5,p0,p1,0,HT+(13 if sd<0 else 9),W); box(S0-.5,S0+5.5,p0-.5,p1+.5,HT+(11 if sd<0 else 7),HT+(13 if sd<0 else 9),[(96,64,46)]*5); TOP[0]=False
        box(FL+3,FL+7,p0,p1,0,HT*.8,W); beam(S0+4,5,FL+4,HT*.72,p0+.6,p1-.6,3,W); beam(FL+6,3,S1-14,HT*.3,p0+.6,p1-.6,3,W)
        box(S0-.6,S0+5.6,p0-.6,p1+.6,HT-7,HT-4,I)
        if iron: box(S0-1,S0+6,p0-1,p1+1,HT+2,HT+7,I)
    box(S0+1,S0+4,-HW,HW,HT*.36,HT*.36+4,W); box(S0+1,FL+1,-HW,HW,HT-4,HT,W); box(S0,S0+4,-HW,HW,HT-2,HT+3,W)
    for k in np.linspace(0,1,150):
        for sg in (1,-1): pts(np.full(8,S0+2.),sg*(-HW+2*HW*k)*.9+np.linspace(0,2.6,8)-1,3+k*(HT-8),shade(W,nrm(-1,0,0)))
    m=col[...,3]>0
    o=np.zeros_like(m); o[1:]|=m[:-1]; o[:-1]|=m[1:]; o[:,1:]|=m[:,:-1]; o[:,:-1]|=m[:,1:]; col[o&~m]=(12,10,14,255)
    # inner lines where the depth jumps
    z=np.where(m,zb,-1e3)
    for dx,dy in ((1,0),(0,1)):
        q=np.roll(z,(-dy,-dx),(0,1)); e=m&(np.roll(m,(-dy,-dx),(0,1)))&(np.abs(z-q)>5); col[e&(z<q)]=(18,14,18,255)
    return tall if parts else col
ANG=[-90,-67.5,-45,-22.5,0,22.5,45,67.5,90]
if __name__=='__main__':
    o=Image.new('RGB',(104*9,104*2),(110,150,80))
    for r in (0,1):
        for i,d in enumerate(ANG): g=Image.fromarray(render(d,iron=bool(r))); o.paste(g,(104*i,104*r),g)
    o.resize((o.width*2,o.height*2),0).save('g1.png')
