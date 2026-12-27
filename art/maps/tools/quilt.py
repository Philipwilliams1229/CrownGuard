"""Lay a PixelLab ground painting along a real board ("texture by numbers"): every board patch is a piece of the painting whose
road / river layout matches, joined on min-cut seams. Pixels are only ever COPIED. out: rgb + a map of where each pixel came from."""
import numpy as np, sys, json, time, os
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf, binary_opening, binary_closing, label, binary_dilation
HERE=os.path.dirname(os.path.abspath(__file__)); R1=HERE+'/../greenwood/round1/'; PAINT=R1+'paintings/'; BOARDS=R1+'boards/'
def sdf(m): return np.where(m, edt(m), -edt(~m)).astype(np.float32)
def feats(road,wat,cap_r=16,cap_w=26):
    # guide channels: signed distance in from each edge, clipped, so plain meadow / mid-road / mid-stream are all "flat"
    return np.stack([np.clip(road,-10,cap_r)/8,np.clip(wat,-20,cap_w)/7],-1).astype(np.float32)
def quilt(ex,exF,exOK,bdF,P=28,O=10,K=48,seed=1,wt=1.0,prevmap=None):
    rng=np.random.default_rng(seed); H,W=bdF.shape[:2]; h,w=ex.shape[:2]; S=P-O; g=np.arange(2,P,6)
    ys,xs=[a.ravel() for a in np.mgrid[0:h-P:2,0:w-P:2]]
    ii=np.pad(np.cumsum(np.cumsum(~exOK,0),1),((1,0),(1,0))); bad=ii[ys+P,xs+P]-ii[ys,xs+P]-ii[ys+P,xs]+ii[ys,xs]; k=bad==0; ys,xs=ys[k],xs[k]
    D=np.stack([exF[ys+a,xs+b] for a in g for b in g],1).reshape(len(ys),-1); Dn=(D**2).sum(1)
    out=np.zeros((H+P,W+P,3),np.float32); src=np.zeros((H+P,W+P,2),np.int16); done=np.zeros((H+P,W+P),bool); F=np.pad(bdF,((0,P),(0,P),(0,0)),mode='edge'); E=ex.astype(np.float32)
    use=np.zeros(len(ys),np.float32)
    for y in range(0,H,S):
        row=np.arange(0,W,S); Q=np.stack([np.stack([F[y+a,x+b] for a in g for b in g]).ravel() for x in row]); C=Dn[None]-2*Q@D.T+(Q**2).sum(1)[:,None]
        for i,x in enumerate(row):
            c=C[i]+use*1.5+rng.random(len(ys))*1.2; K_=np.argpartition(c,K)[:K]; tgt=out[y:y+P,x:x+P]; dm=done[y:y+P,x:x+P]
            best=None
            for q in K_:
                p=E[ys[q]:ys[q]+P,xs[q]:xs[q]+P]; e=((p-tgt)**2).sum(2)*dm; s=e.sum()/max(1,dm.sum())/900*wt+c[q]*.25
                if best is None or s<best[0]: best=(s,q,p,e)
            _,q,p,e=best; use[(abs(ys-ys[q])<10)&(abs(xs-xs[q])<10)]+=1; take=~dm
            m=np.ones((P,P),bool)
            if x>0:
                c2=e[:,:O].copy()
                for r in range(1,P): a=np.pad(c2[r-1],1,constant_values=1e18); c2[r]+=np.minimum(np.minimum(a[:-2],a[1:-1]),a[2:])
                j=int(c2[-1].argmin())
                for r in range(P-1,-1,-1):
                    m[r,:j]=False
                    if r: lo=max(0,j-1); j=lo+int(c2[r-1,lo:j+2].argmin())
            if y>0:
                c2=e[:O].T.copy()
                for r in range(1,P): a=np.pad(c2[r-1],1,constant_values=1e18); c2[r]+=np.minimum(np.minimum(a[:-2],a[1:-1]),a[2:])
                j=int(c2[-1].argmin())
                for r in range(P-1,-1,-1):
                    m[:j,r]=False
                    if r: lo=max(0,j-1); j=lo+int(c2[r-1,lo:j+2].argmin())
            m|=take; tgt[m]=p[m]; yy,xx=np.mgrid[0:P,0:P]; s2=src[y:y+P,x:x+P]; s2[m]=np.stack([yy+ys[q],xx+xs[q]],-1)[m]; done[y:y+P,x:x+P]=True
    return out[:H,:W].astype(np.uint8),src[:H,:W]
def board(realm,d='./'):
    up=lambda a:np.asarray(Image.fromarray(a).resize((1680,1120),Image.BILINEAR))
    L=lambda k:np.fromfile(f'{d}{realm}_{k}.f32',np.float32).reshape(560,840)
    r=np.clip(up(L('road')),0,200); w=np.clip(up(np.nan_to_num(L('wat'),posinf=99,neginf=-99)),-99,99)
    return (32-r)*2, -w*2, up(L('sea'))*2
def exemplar(path):
    im=np.asarray(Image.open(PAINT+path).convert('RGB')); f=im.astype(int); R,G,B=f[...,0],f[...,1],f[...,2]; hh,ww=R.shape
    yy,xx=np.mgrid[0:hh,0:ww]; return im,R,G,B,yy,xx
