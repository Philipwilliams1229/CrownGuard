"""Whimsy pass (owner, 2026-12-27: "shadows ... darker shades of the same color ... lighter and more vibrant colors"): PixelLab's near-black shadows
become darker shades of the colour round them. Nothing is redrawn, 0 generations. tone.py [strength 1|2] -> greenwood/round1/tone<n>/{tries,boards}."""
import sys,os,glob; from quilt import *; from concurrent.futures import ProcessPoolExecutor
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]); M2=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
I1=np.linalg.inv(M1).T; I2=np.linalg.inv(M2).T
def lab(c): c=c/255.; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); return np.cbrt(c@M1.T)@M2.T
def rgb(l): c=np.clip(((l@I2)**3)@I1,0,1); return np.clip(np.rint(np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)*255),0,255).astype(np.uint8)
#        old lightness -> new, for the ground / buildings and for leaves (which carry most of the gloom)
IN=[0,.12,.2,.3,.4,.5,.6,.7,.8,1]
CUR={1:([.24,.27,.32,.39,.46,.54,.62,.71,.8,1],[.27,.3,.36,.44,.51,.58,.66,.74,.82,1]),2:([.29,.32,.37,.44,.5,.57,.65,.73,.82,1],[.34,.37,.42,.49,.56,.63,.7,.77,.84,1])}
VIB={1:1.06,2:1.16}
def tone(a,n,leaf,vib=None,sig=7):
    """a: uint8 RGB(A). Darks take the hue and strength of the lit colour near them, so a shadow on grass is green and one on dirt is brown."""
    al=a[...,3]>100 if a.shape[2]==4 else np.ones(a.shape[:2],bool); L=lab(a[...,:3].astype(float)); l=L[...,0]; C=np.hypot(L[...,1],L[...,2])
    w=al*np.clip((l-.3)/.15,0,1)*(.02+C)+1e-6; ref=np.stack([gf(L[...,k]*w,sig)/gf(w,sig) for k in (1,2)],-1); rc=np.hypot(ref[...,0],ref[...,1])
    k=np.clip((.46-l)/.2,0,1)[...,None]; out=L.copy(); nl=np.interp(l,IN,CUR[n][leaf]); out[...,0]=nl
    keep=L[...,1:]*(nl/np.maximum(l,.12))[...,None].clip(1,1.8); into=ref*np.clip(nl/.62,.45,1)[...,None]
    out[...,1:]=(keep*(1-k*.75)+into*k*.75)*(vib or VIB[n]); o=a.copy(); o[...,:3]=np.where(al[...,None],rgb(out),a[...,:3]); return o
LEAF={'oakA','oakB','pine','birch','willow'}
def one(j):
    f,to,n,leaf,vib=j; os.makedirs(os.path.dirname(to),exist_ok=True); a=np.asarray(Image.open(f)); a=a if a.ndim==3 else np.asarray(Image.open(f).convert('RGBA'))
    if '_w' in os.path.basename(f):   # a water frame: only what moves is drawn, so only it is worked out
        ys,xs=np.where(a[...,3]>0); 
        if not len(ys): return
        s=np.s_[max(0,ys.min()-24):ys.max()+24,max(0,xs.min()-24):xs.max()+24]; b=a.copy(); c=a[s].copy(); m=c[...,3].copy(); c[...,3]=255; c=tone(c,n,leaf,vib); c[...,3]=m; b[s]=c; a=b
    else: a=tone(a,n,leaf,vib)
    Image.fromarray(a).save(to)
if __name__=='__main__':
    J=[]
    for n in map(int,sys.argv[1:] or ['1','2']):
        O=f'{R1}tone{n}/'
        for f in glob.glob(R1+'tries/*/*.png'):
            k=f.split('/')[-2]; r=f.replace('/tries/','/recoloured/'); f2=r if k in('birch','oakB','willow') and os.path.exists(r) else f; J.append((f2,O+'tries/'+k+'/'+os.path.basename(f),n,int(k in LEAF),None))
        for f in glob.glob(BOARDS+'*.png'): J.append((f,O+'boards/'+os.path.basename(f),n,0,1.03 if n==1 else 1.1))
    with ProcessPoolExecutor(4) as ex: list(ex.map(one,J,chunksize=4))
    print(len(J))
