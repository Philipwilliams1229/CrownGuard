"""The board's ground from gC (road, meadow, river) with the road's middle from the plain dirt picture; the coast from gSea.
Run in a work folder holding export.mjs's files: ground.py <realm> [still]   (a coast board: "still dry", then coast.py <realm>)."""
import sys; from quilt import *
def big(m): l,k=label(m); s=np.bincount(l.ravel()); s[0]=0; return l==s.argmax()
def edge(m,it,op=False):
    p=np.pad(m,24,mode='edge'); p=binary_closing(p,iterations=it); p=binary_opening(p,iterations=op) if op else p; return p[24:-24,24:-24]
def exC():
    im,R,G,B,yy,xx=exemplar('gC.png'); ring=(xx<312)&(yy<312)
    road=big(edge((R>G+22)&(R>120)&ring,5,3)); wat=big(edge((B>R+15)&(B>G-45)&((xx>352)|(yy>352)|((xx+yy)>600)),7,5))
    im=im.copy(); D=np.asarray(Image.open(PAINT+'dirt.png').convert('RGB')); H=512
    # the swirls go: the ring's inside becomes the plain dirt (pixels copied, joined on a ragged edge)
    d=sdf(road); rng=np.random.default_rng(2); rag=gf(rng.random((H,H)).astype(np.float32),3); rag=(rag-rag.mean())/rag.std()
    mid=d>9+rag*2.5; t=np.tile(np.concatenate([np.concatenate([D,D[:,::-1]],1),np.concatenate([D[::-1],D[::-1,::-1]],1)],0),(3,3,1))[:H,:H]; im[mid]=t[mid]
    wd=sdf(wat); dk=(im.astype(int).sum(2)<255)&(wd<-17)&(d<-12); near=binary_dilation(dk,iterations=2)&(wd<-17)&(d<-10); im[near]=np.median(im[60:100,320:350].reshape(-1,3),0)
    ok=np.ones((H,H),bool); bush=(xx>415)&(xx<485)&(yy>380)&(yy<450); ok[bush]=False
    A=np.concatenate([im,im[:,::-1]],1); r=np.concatenate([road,road[:,::-1]],1); w=np.concatenate([wat,wat[:,::-1]],1); o=np.concatenate([ok,ok[:,::-1]],1); o[:,508:516]=False
    # a field of plain dirt, so the middle of the road has more to draw on
    return A,feats(np.concatenate([sdf(road),sdf(road)[:,::-1]],1),np.concatenate([sdf(wat),sdf(wat)[:,::-1]],1)),o
def exS(base):
    im,R,G,B,yy,xx=exemplar('gSea.png'); sea=big(edge(((B>G-6)&(B>R+25))|((R>215)&(G>235)&(B>225)),6,3)); grass=big(edge((G>R+18)&(G>B+50),4,4)); im=im.astype(int)
    g=im[grass]; m=np.median(g,0); near=(abs(im-m).sum(2)<60)&(sdf(grass)>-3)|(sdf(grass)>6); im[near]=im[near]+(base-m).astype(int); im=np.clip(im,0,255).astype(np.uint8)
    return im,sdf(sea),sdf(grass)
if __name__=='__main__':
    realm=sys.argv[1]; A,F,o=exC(); base=np.median(A[60:100,320:350].reshape(-1,3),0); r,w,s=board(realm); dry='dry' in sys.argv; s=s*0-99 if dry else s; bd=feats(r,w); sfx='_dry' if dry else ''
    if s.max()>-50:   # a coast: one more guide channel, how far out to sea
        im,sd,gr=exS(base); S=np.concatenate([im,im[:,::-1]],1); sd=np.concatenate([sd,sd[:,::-1]],1); g1=np.concatenate([gr,gr[:,::-1]],1); gc=lambda d:np.clip(d,-9,9)[...,None]/3.; cs=lambda d:np.clip(d,-70,150)[...,None]/9.; rg=np.random.default_rng(4); nz=gf(rg.standard_normal(s.shape).astype(np.float32),14); nz/=nz.std(); tg=(-s-58-nz*7).astype(np.float32); tg=np.where(r>-14,9,tg)
        far=np.full(sd.shape,-200.,np.float32); F=np.concatenate([np.concatenate([F,cs(far),gc(-far)],2),np.concatenate([feats(far,far),cs(sd),gc(g1)],2)],0); A=np.concatenate([A,S],0); yy,xx=np.mgrid[0:512,0:512]; q=sd[:,:512]; w0=(xx>=259)&(yy>=23)&(yy<273); w2=(xx>=259)&(yy>=259); o1=np.ones((512,512),bool); o2=np.concatenate([o1,o1[:,::-1]],1); o2[:,480:544]=False; o=np.concatenate([o,o2],0); o[506:518]=False
        bd=np.concatenate([bd,cs(s),gc(tg)],2)
    Image.fromarray(A).save(f'exC_{realm}.png')
    rg=np.random.default_rng(11); big_=gf(rg.standard_normal((140,210)).astype(np.float32),9); big_/=big_.std(); big_=np.asarray(Image.fromarray(big_).resize((1680,1120),Image.BICUBIC)); by=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.-.5; dz=np.tile(by,(280,420))*.5
    def tone(a):
        a=a.astype(np.float32); g=(a[...,1]>a[...,0]+18)&(a[...,1]>a[...,2]+40)&(w<-2)&(s<-30); v=big_+dz; k=np.where(v>.95,1.06,np.where(v<-1.25,.87,np.where(v<-.45,.935,1.)))
        a[g]*=k[g][:,None]; return np.clip(a,0,255).astype(np.uint8)
    out,src=quilt(A,F,o,bd,seed=5); Image.fromarray(tone(out)).save(f'c_{realm}{sfx}.png'); np.save(f'c_{realm}_src.npy',src); np.savez(f'c_{realm}_m.npz',F=F); print(realm)
    if len(sys.argv)>2: sys.exit()
    # the moving water: the same pieces, read from each frame of PixelLab's clips (only the water's own pixels move)
    P=PAINT; get=lambda k,i:np.asarray(Image.open(f'{P}{k}/{i}.png').convert('RGB'))
    y,x=src[...,0],src[...,1]; w0=np.asarray(Image.open(PAINT+'gC.png').convert('RGB')); wd=F[:512,:512,1]*7; f0=None
    for i in range(16):
        e=A.copy(); c=w0.copy(); c[256:,0:256]=get('wC2',i); c[180:436,256:]=get('wC1',i); c[0:218,256:]=get('wC0',i)[:218]; m=wd>-1; m[:4]=False; cc=A[:512,:512].copy(); cc[m]=c[m]; e[:512,:512]=cc; e[:512,512:]=cc[:,::-1]
        fr=tone(e[y,x]) if i==0 else e[y,x]; 
        if i==0: f0=fr; Image.fromarray(fr).save(f'c_{realm}.png'); any_=np.zeros(fr.shape[:2],bool); FR=[]
        mw=(w>-3)|(s>-46); fr=np.where(mw[...,None],fr,f0); FR.append(fr); any_|=(fr!=f0).any(2)
    for i,fr in enumerate(FR): Image.fromarray(np.dstack([fr,(any_*255).astype(np.uint8)])).save(BOARDS+f'{realm}_w{i}.png')
    Image.fromarray(f0).save(BOARDS+f'{realm}.png')
