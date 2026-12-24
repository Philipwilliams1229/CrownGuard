"""PixelLab's in-betweens -> frame_000..011: our colours, helmet + skull and chest gem copied from rest.png, fringe inked."""
from stamp import *
SEQ=['rest','wind/2','key-back','thrust/4','thrust/5','thrust/6','thrust/7','key-hit','haul/1','haul/2','haul/3','haul/6']
def teal(f): return (f[...,3]>0)&(f[...,2].astype(int)>f[...,0].astype(int)+60)
def chest(f,cut):
    ys,xs=np.nonzero(teal(f)); k=xs<cut; return ys[k],xs[k]
gy,gx=chest(rest,100); GEM=np.zeros((176,176),bool); GEM[gy.min()-1:gy.max()+2,gx.min()-1:gx.max()+2]=1; gc=(gx.mean(),gy.mean())
ty,tx=np.nonzero(teal(rest)); k=tx>100; hc=(tx[k].mean(),ty[k].mean())
def purple(f): return (f[...,3]>0)&(f[...,0].astype(int)>f[...,1].astype(int)+18)&(f[...,2].astype(int)>f[...,1].astype(int)+8)
def tidy(f):
    # silhouette line dark all round, as on rest.png
    a=np.pad(f[...,3]>0,1); e=(f[...,3]>0)&~(a[:-2,1:-1]&a[2:,1:-1]&a[1:-1,:-2]&a[1:-1,2:])
    f[e&(lab(f[...,:3])[...,0]>27)]=INK
    # grey specks in the purple tabard; solid ink inside the cape -> its own dark green
    P=purple(f); D=(f[...,3]>0)&(lab(f[...,:3])[...,0]<11); g=f.copy()
    for y in range(80,131):
        for x in range(2,174):
            if f[y,x,3] and not P[y,x] and P[y-1:y+2,x-1:x+2].sum()>=5: q=np.argwhere(P[y-1:y+2,x-1:x+2])[0]; g[y,x]=f[y-1+q[0],x-1+q[1]]
            if D[y-1:y+2,x-1:x+2].all(): g[y,x]=(27,38,34,255)
    return g
def frame(n):
    if n=='rest': return rest.copy()
    if '/' in n: f=edge(snap(Image.open(f'{H}/raw/{n}.png')))
    else: f=np.array(Image.open(f'{H}/{n}.png'))
    cx,cy={'thrust/4':(-12,-1),'key-back':(-4,0),'key-hit':(27,4)}.get(n,(14 if '/' in n and 'wind' not in n else 0,2))
    e,dx,dy=find(f,HEAD,cx,cy,r=6 if (cx,cy)!=(14,2) else 17); put(f,HEAD,dx,dy)
    ys,xs=np.nonzero(teal(f)); k=xs<xs.max()-14; ys,xs=ys[k],xs[k]
    gdx,gdy=round(xs.mean()-gc[0]),round(ys.mean()-gc[1])
    for y,x in zip(ys,xs): f[y,x]=(0x3b,0x39,0x36,255)
    m=GEM&(rest[...,3]>0); put(f,np.where(teal(rest),m,False)|(m&(RL[...,0]<20)),gdx,gdy)
    # one hammer head: rest.png's own drawing, set where PixelLab's is
    ty,tx=np.nonzero(teal(f)); q=tx>tx.max()-9; hx,hy=round(tx[q].mean()-hc[0]),round(ty[q].mean()-hc[1])
    e2,hx,hy=find(f,HAM,hx,hy,r=5)
    if n in('thrust/6','thrust/7','key-hit','haul/1'): f[55:104,105+hx:]=0
    else:
        ys,xs=np.nonzero(teal(f)); k=xs>xs.max()-9; f[ys[k],xs[k]]=(0x3b,0x39,0x36,255)
    put(f,HAM,hx,hy); print('   hammer',round(e2),hx,hy)
    if n=='thrust/4': f[96:112,66:69]=np.where((lab(f[96:112,66:69,:3])[...,0]>45)[...,None],np.array(INK,np.uint8),f[96:112,66:69])
    print(n,'head',round(e),dx,dy,'gem',gdx,gdy)
    return tidy(f)
if __name__=='__main__':
    out=os.path.join(H,'..')
    for i,n in enumerate(SEQ):
        f=frame(n)
        t=os.path.join(H,'touch.py')
        if os.path.exists(t):
            import touch; f=touch.fix(i,f)
        Image.fromarray(f).save(f'{out}/frame_{i:03d}.png')
