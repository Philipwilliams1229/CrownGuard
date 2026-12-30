"""The owner's sea (Sea 2, "Love this one") along a real coast, 0 generations: coast.py <realm> [low|splash], in the work folder with export.mjs's files.
PixelLab's sample is bent along the shoreline: down the sample = out to sea, across it = along the shore (ring(): it joins itself).
Pixels are only copied; all 16 of its frames play. The sample has no rocks in it: searocks.py stands them along the shore with waves breaking on them. The land behind it is the same board laid without a coast (ground.py <realm> still dry)."""
import sys,searocks; from quilt import *; from scipy.spatial import cKDTree
realm=sys.argv[1]; SEA=R1+'seas/River2/'; r,w,s=board(realm); H,W=s.shape; HIT=next((a for a in sys.argv[2:] if a in searocks.SETS),'low'); sys.argv=[a for a in sys.argv if a not in searocks.SETS]; land=np.asarray(Image.open(f'c_{realm}_dry.png')); F=[np.asarray(Image.open(f'{SEA}{i}.png').convert('RGB')) for i in range(16)]

def ring(F,o=56):
    """The sample's right end laid over its left along one least-difference seam (the same in all 16 frames), so it runs on along the shore without being turned about:
    mirrored stones look like faces. The left end is first slid up or down to meet the right one's bands."""
    A=np.stack(F).astype(np.float32); n,h,wd,_=A.shape; L=A[:,:,:o]; R=A[:,:,wd-o:]
    sh=min(range(-16,17),key=lambda d:((np.roll(L,d,1)-R)[:,30:230]**2).mean()); col=np.rint(sh*(1-np.clip((np.arange(wd)/(wd-o)),0,1))).astype(int); B=np.stack([np.roll(A[:,:,x],col[x],1) for x in range(wd)],2); L=B[:,:,:o]; R=B[:,:,wd-o:]
    e=((L-R)**2).sum(3).mean(0); c=e.copy()
    for y in range(1,h): p=np.pad(c[y-1],1,constant_values=1e12); c[y]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
    x=int(c[-1].argmin()); m=np.zeros((h,o),bool)
    for y in range(h-1,-1,-1):
        m[y,x:]=True
        if y: q=range(max(0,x-1),min(o,x+2)); x=min(q,key=lambda k:c[y-1,k])
    T=B[:,:,:wd-o].copy(); T[:,:,:o]=np.where(m[None,:,:,None],L,R); print('ring',sh,round(float(e[m^np.roll(m,1,1)].mean())**.5,1)); return [t.astype(np.uint8) for t in T]
F=ring(F); f=F[0].astype(int); R,G,B=f[...,0],f[...,1],f[...,2]; h,wd=R.shape
sand=(R>225)&(G>180)&(B<170)&(B>110); wat=np.array([np.where(sand[:,x])[0].max() for x in range(wd)]); top=np.array([np.where(sand[:,x])[0].min() for x in range(wd)]); V0=int(round(wat.mean())); print('waterline row',V0,'sand from',top.mean())
grass=np.zeros((h,wd),bool)
for x in range(wd): grass[:top[x]-1,x]=True
lit=(G>150)&(R>90); grass&=binary_dilation(label(lit&grass)[0]==1,iterations=1)|(np.arange(h)[:,None]<top[None]-9)   # the sample's own meadow gives way to the board's; its dark fringe stays
# the shoreline, smoothed: columns where it runs across the screen, its true nearest point where it turns
sm=gf(s.astype(np.float32),26); ys,xs=np.mgrid[0:H,0:W]
c=(sm>0)&~(np.roll(sm,1,0)>0)|((sm>0)&~(np.roll(sm,1,1)>0)); c[0]=False; c[:,0]=False; P=np.argwhere(c); P=P[P[:,1]<1476]
# walk it from the right end
t=cKDTree(P); used=np.zeros(len(P),bool); i=int(P[:,1].argmax()); path=[]
while True:
    path.append(P[i]); used[i]=True; near=[k for k in t.query_ball_point(P[i],4) if not used[k]]
    if not near: break
    for k in t.query_ball_point(P[i],1.5): used[k]=True
    i=min(near,key=lambda k:((P[k]-P[i])**2).sum())
path=np.array(path,float); path=np.stack([gf(path[:,0],52,mode='nearest'),gf(path[:,1],52,mode='nearest')],1); arc=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(path,axis=0).T))]); print('shore',len(path),round(arc[-1]),path[0],path[-1])
# past the last point the shore runs straight on
e=path[-1]-path[-40]; e/=np.hypot(*e); n=int(260); path=np.concatenate([path,path[-1]+np.outer(np.arange(1,n),e)]); arc=np.concatenate([arc,arc[-1]+np.arange(1,n)])
b=path[0]-path[30]; b=np.array([0,1.]); m=220; path=np.concatenate([path[0]+np.outer(np.arange(m,0,-1),b),path]); arc=np.concatenate([-np.arange(m,0,-1),arc])
zone=(sm>-190); q=np.argwhere(zone); d,j=cKDTree(path).query(q); u=np.zeros((H,W),np.float32); v=np.full((H,W),-999.,np.float32); u[zone]=arc[j]; tg_=np.gradient(path,axis=0)[j]; of=q-path[j]; side=np.sign(tg_[:,0]*of[:,1]-tg_[:,1]*of[:,0]); side*=np.sign((side*sm[zone]).sum()); v[zone]=side*d
# across a calm stretch every column keeps its own straight pixels; only the turn of the coast is bent round
X=path[::-1,1]; ok=np.concatenate([[True],np.diff(np.maximum.accumulate(X))>0]); y0=np.interp(np.arange(W),X[ok],path[::-1,0][ok]); a0=np.interp(np.arange(W),X[ok],arc[::-1][ok])
turn=int(sys.argv[3]) if len(sys.argv)>3 else 480
c=np.clip((xs-(turn-60))/120.,0,1); c=c*c*(3-2*c); a1=a0[turn]-(np.arange(W)-turn); u=u*(1-c)+a1[None]*c; vv0=ys-y0[None]; v=np.where(c>0,np.where(v<-900,vv0,v*(1-c)+vv0*c),v); zone|=(c>.99)&(vv0>-90)
KEEP=dict(gullwick=((690,850),))   # the dock and its boats
PH=int(sys.argv[2]) if len(sys.argv)>2 else 60
k=((np.rint(u).astype(int)+PH+220)%wd); vv=np.clip(np.rint(v).astype(int)+V0,0,h-1)
on=(v>-V0+1)&~grass[vv,k]&zone&(r<-1)&(xs<1496); base=land.copy()
fr=[]; 
for i in range(16): a=base.copy(); a[on]=F[i][vv,k][on]; fr.append(a)

print(searocks.stand(fr,y0,turn+40,1440,HIT,KEEP.get(realm,()))); 
Image.fromarray(fr[0]).save(BOARDS+realm+'.png'); Image.fromarray((on*255).astype(np.uint8)).save(BOARDS+realm+'_sea.png')
cover=on|((s>-80)&(r<-4)&(xs<1496))   # and the land where the game still draws its own old shore line
for i in range(16): Image.fromarray(np.dstack([fr[i],(cover*255).astype(np.uint8)])).save(BOARDS+f'{realm}_w{i}.png')
print('ok',on.sum())
