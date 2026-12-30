"""Whimsy pass (owner, 2026-12-27: "shadows ... darker shades of the same color ... lighter and more vibrant colors"): PixelLab's near-black shadows
become darker shades of the colour round them. Nothing is redrawn, 0 generations. tone.py [1 | 2 brighter, 3 | 4 also calmer, 5 | 6 = 1 with a quieter road, 7 = 5 with black in the darkest shadows (the owner's look)] -> greenwood/round1/tone<n>/{tries,boards}."""
import sys,os,glob; from quilt import *; from concurrent.futures import ProcessPoolExecutor
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]); M2=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
I1=np.linalg.inv(M1).T; I2=np.linalg.inv(M2).T
def lab(c): c=c/255.; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); return np.cbrt(c@M1.T)@M2.T
def rgb(l): c=np.clip(((l@I2)**3)@I1,0,1); return np.clip(np.rint(np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)*255),0,255).astype(np.uint8)
#        old lightness -> new, for the ground / buildings and for leaves (which carry most of the gloom)
IN=[0,.12,.2,.3,.4,.5,.6,.7,.8,1]
CUR={1:([.24,.27,.32,.39,.46,.54,.62,.71,.8,1],[.27,.3,.36,.44,.51,.58,.66,.74,.82,1]),2:([.29,.32,.37,.44,.5,.57,.65,.73,.82,1],[.34,.37,.42,.49,.56,.63,.7,.77,.84,1])}
VIB={1:1.06,2:1.16}
#       tone 7 = 5 with black back in the very darkest shadows of everything STANDING on the ground (owner: "a bit more black into the darkest parts ... don't overdo it",
#       "for all decorations ... especially these entrances"); the ground itself stays as tone 5
CUR[7]=([.09,.14,.23,.36,.46,.54,.62,.71,.8,1],[.09,.15,.25,.4,.5,.58,.66,.74,.82,1]); VIB[7]=1.06
def tone(a,n,leaf,vib=None,sig=7):
    """a: uint8 RGB(A). Darks take the hue and strength of the lit colour near them, so a shadow on grass is green and one on dirt is brown."""
    al=a[...,3]>100 if a.shape[2]==4 else np.ones(a.shape[:2],bool); L=lab(a[...,:3].astype(float)); l=L[...,0]; C=np.hypot(L[...,1],L[...,2])
    if n==7: q=min(.3,np.percentile(l[al],4)); l=np.where(l<.42,np.interp(l,[0,q,.42],[0,min(q,.1),.42]),l)   # each picture reaches the same depth
    w=al*np.clip((l-.3)/.15,0,1)*(.02+C)+1e-6; ref=np.stack([gf(L[...,k]*w,sig)/gf(w,sig) for k in (1,2)],-1); rc=np.hypot(ref[...,0],ref[...,1])
    k=np.clip((.46-l)/.2,0,1)[...,None]; out=L.copy(); nl=np.interp(l,IN,CUR[n][leaf]); out[...,0]=nl; k=k*np.clip((nl-.1)/.2,.35,1)[...,None] if n==7 else k
    keep=L[...,1:]*(nl/np.maximum(l,.12))[...,None].clip(1,1.8); into=ref*np.clip(nl/.62,.2 if n==7 else .45,1)[...,None]
    out[...,1:]=(keep*(1-k*.75)+into*k*.75)*(vib or VIB[n]); o=a.copy(); o[...,:3]=np.where(al[...,None],rgb(out),a[...,:3]); return o
from scipy.ndimage import median_filter as mf
#       how much of the small detail stays (ground, things standing on it), how far the middle tones close up, the speckle filter's size
CALM={3:(.5,.62,.88,3),4:(.34,.5,.8,3)}
def calm(a,n,ground):
    """Simpler (owner: "too busy ... simpler side so that the towers stand out"): specks go into the tone round them, and light and dark move closer."""
    al=a[...,3]>100 if a.shape[2]==4 else np.ones(a.shape[:2],bool); g,t,sq,fs=CALM[n]; k=g if ground else t; L=lab(a[...,:3].astype(float)); sig=6 if ground else 4
    M=L.copy()
    if ground: 
        for c in range(3): M[...,c]=mf(L[...,c],fs)
    else:
        inn=binary_dilation(~al,iterations=2); 
        for c in range(3): m=mf(L[...,c],3); M[...,c]=np.where(inn,L[...,c],m)
    w=gf(al.astype(float),sig)+1e-6; lo=np.stack([gf(M[...,c]*al,sig)/w for c in range(3)],-1); out=lo+(M-lo)*np.array([k,min(1,k+.25),min(1,k+.25)])
    if ground:   # a real edge (bank, verge, foam) keeps its step; only texture goes
        e=np.clip((np.abs(M[...,0]-lo[...,0])-.07)/.08,0,1)[...,None]; out=out*(1-e*.75)+M*e*.75
    mid=.63; out[...,0]=mid+(out[...,0]-mid)*(1 if ground else sq); o=a.copy(); o[...,:3]=np.where(al[...,None],rgb(out),a[...,:3]); return o
def snap(a,pal):
    """Back to hard tones (crisp pixels, no in-between shades): every pixel takes the nearest colour of one fixed list."""
    from scipy.spatial import cKDTree
    al=a[...,3]>100 if a.shape[2]==4 else np.ones(a.shape[:2],bool); P=lab(pal.astype(float)); u,inv=np.unique(a[al][:,:3],axis=0,return_inverse=True); i=cKDTree(P).query(lab(u.astype(float)))[1]; o=a.copy(); v=o[al]; v[:,:3]=pal[i][inv.ravel()]; o[al]=v; return o
def palette(a,k):
    al=a[...,3]>100 if a.shape[2]==4 else np.ones(a.shape[:2],bool); u,c=np.unique(a[al][:,:3],axis=0,return_counts=True); X=lab(u.astype(float)); w=c**.5; rs=np.random.default_rng(1)
    ctr=X[rs.choice(len(X),1)]
    from scipy.spatial import cKDTree
    for _ in range(k-1): d=cKDTree(ctr).query(X)[0]; ctr=np.vstack([ctr,X[np.argmax(d*d*w)]])
    for _ in range(14):
        i=cKDTree(ctr).query(X)[1]; ctr=np.array([np.average(X[i==j],axis=0,weights=w[i==j]) if (i==j).any() else ctr[j] for j in range(len(ctr))])
    return np.unique(rgb(ctr),axis=0)
LEAF={'wood','gate','oakA','oakB','pine','birch','willow'}
import tempfile,re
from scipy.ndimage import distance_transform_edt as edt
#       owner: "Brighter 1 is the vibe ... still a bit too busy though on the road texture": how much of the dirt's patches stays, the share of stones kept, its tones
ROAD={5:(.42,.22,6),7:(.42,.22,6),6:(.16,.1,4)}
def road(a,n):
    k,st,nt=ROAD[n]; L=lab(a[...,:3].astype(float)); C=np.hypot(L[...,1],L[...,2]); h=np.degrees(np.arctan2(L[...,2],L[...,1]))%360
    tan=(h>45)&(h<98)&(C>.05)&(L[...,0]>.52); m=gf(tan.astype(float),4)>.72; l,_=label(m); s=np.bincount(l.ravel()); s[0]=0; m=(s>9000)[l]; d=edt(m); w=gf(m.astype(float),16)+1e-6
    B=np.stack([mf(L[...,c],9) for c in range(3)],-1); lo=np.stack([gf(B[...,c]*m,16)/w for c in range(3)],-1); mid=np.median(B[m],axis=0); lo=mid+(lo-mid)*(.35+k*.6); out=lo+(B-lo)*k
    P=palette(np.where((d>4)[...,None],rgb(out),rgb(out)[tuple(np.argwhere(d>4)[0])]),nt); o=a.copy(); q=snap(rgb(out),P)
    stone=(np.abs(L[...,0]-B[...,0])>.09)&m; sl,c=label(binary_dilation(stone)); keep=np.random.default_rng(4).random(c+1)<st; sz=np.bincount(sl.ravel()); keep&=(sz>14)&(sz<400); keep[0]=False
    inner=(d>5)|((d>3)&((np.add.outer(np.arange(a.shape[0]),np.arange(a.shape[1]))&1)==0)); x=inner&~keep[sl]; o[x,:3]=q[x]; return o
def green(a):
    """Evergreens "reading too blue" (owner): their teal turns to a deep cool green."""
    L=lab(a[...,:3].astype(float)); C=np.hypot(L[...,1],L[...,2]); h=np.degrees(np.arctan2(L[...,2],L[...,1]))%360; t=(h>140)&(h<290); nh=np.radians(147+(h-200).clip(-50,50)*.16); C=C*1.25+.012
    L[...,1]=np.where(t,C*np.cos(nh),L[...,1]); L[...,2]=np.where(t,C*np.sin(nh),L[...,2]); o=a.copy(); o[...,:3]=np.where(t[...,None],rgb(L),a[...,:3]); return o
def boardpal(f,n): return f"{tempfile.gettempdir()}/pal_{n}_{re.sub('_w[0-9]+','',os.path.basename(f)[:-4])}.npy"
def finish(a,n,f):
    if n>4: return road(a,n) if '/boards/' in f and '_w' not in f else a
    g='/boards/' in f; b=calm(a,n,g); p=palette(b,{3:44,4:32}[n] if g else {3:18,4:13}[n])
    if g: np.save(boardpal(f,n),p)   # the river's frames use the board's own colours
    return snap(b,p)
def one(j):
    f,to,n,leaf,vib=j; os.makedirs(os.path.dirname(to),exist_ok=True); a=np.asarray(Image.open(f)); a=a if a.ndim==3 else np.asarray(Image.open(f).convert('RGBA'))
    if '/gate/' in f: Image.fromarray(a).save(to); return   # gate.py has matched these already
    if '_w' in os.path.basename(f):   # a water frame: only what moves is drawn, so only it is worked out
        ys,xs=np.where(a[...,3]>0); 
        if not len(ys): return
        s=np.s_[max(0,ys.min()-24):ys.max()+24,max(0,xs.min()-24):xs.max()+24]; b=a.copy(); c=a[s].copy(); m=c[...,3].copy(); c[...,3]=255; c=tone(c,1 if n>2 else n,leaf,vib); c=snap(calm(c,n,1),np.load(boardpal(f,n))) if n in CALM else c; c[...,3]=m; b[s]=c; a=b
    else: a=tone(a,7 if n==7 and '/boards/' not in f else min(n,1) if n>2 else n,leaf,vib); a=green(a) if '/pine/' in f else a; a=finish(a,n,f) if n>2 else a
    m=re.sub('(_w[0-9]+)?.png$','_sea.png',f)
    if '/boards/' in f and os.path.exists(m): k=np.asarray(Image.open(m))>0; a=a.copy(); a[k]=np.asarray(Image.open(f))[k][:,:a.shape[2]]   # the owner's sea keeps its own colours
    Image.fromarray(a).save(to)
if __name__=='__main__':
    J=[]
    for n in map(int,sys.argv[1:] or ['1','2']):
        O=f'{R1}tone{n}/'
        for f in glob.glob(R1+'tries/*/*.png'):
            k=f.split('/')[-2]; r=f.replace('/tries/','/recoloured/'); f2=r if k in('birch','oakB','willow') and os.path.exists(r) else f; J.append((f2,O+'tries/'+k+'/'+os.path.basename(f),n,int(k in LEAF),None))
        for f in glob.glob(BOARDS+'*.png'):
            if not f.endswith('_sea.png'): J.append((f,O+'boards/'+os.path.basename(f),n,0,1.1 if n==2 else 1.03))
    with ProcessPoolExecutor(4) as ex: list(ex.map(one,[j for j in J if '_w' not in os.path.basename(j[0])],chunksize=2))
    with ProcessPoolExecutor(4) as ex: list(ex.map(one,[j for j in J if '_w' in os.path.basename(j[0])],chunksize=4))
    print(len(J))
