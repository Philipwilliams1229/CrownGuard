"""Copy the warden's own approved pixels (rest.png's helmet + skull) back over a frame where PixelLab smeared them."""
from pal import *
from PIL import ImageDraw
def poly(p):
    im=Image.new('L',(176,176));ImageDraw.Draw(im).polygon(p,fill=1,outline=1);return np.array(im)>0
HEAD=poly([(77,55),(79,51),(83,47),(88,47),(92,51),(93,55),(92,66),(87,67),(83,63),(80,57)])&(rest[...,3]>0)
RL=lab(rest[...,:3])
def find(f,mask,cx,cy,r=5):
    L=lab(f[...,:3]);ys,xs=np.nonzero(mask);best=None
    for dy in range(cy-r,cy+r+1):
        for dx in range(cx-r,cx+r+1):
            y,x=ys+dy,xs+dx
            if x.max()>175 or y.max()>175 or min(x.min(),y.min())<0: continue
            e=((L[y,x]-RL[ys,xs])**2).sum(-1); e=np.where(f[y,x,3]>0,np.minimum(e,1500),1500).mean()+(abs(dx-cx)+abs(dy-cy))*.01
            if best is None or e<best[0]: best=(e,dx,dy)
    return best
def put(f,mask,dx,dy):
    ys,xs=np.nonzero(mask);f[ys+dy,xs+dx]=rest[ys,xs];return f
INK=(12,13,22,255); G=[(0x6a,0x45,0x1b,255),(0xb2,0x7a,0x2c,255)]
def edge(f):
    """a pale pixel on the silhouette (PixelLab's cut-out fringe) becomes ink"""
    a=np.pad(f[...,3]>0,1); e=(f[...,3]>0)&~(a[:-2,1:-1]&a[2:,1:-1]&a[1:-1,:-2]&a[1:-1,2:])
    f[e&(lab(f[...,:3])[...,0]>50)]=INK; return f
HAM=poly([(113,67),(110,68),(108,69),(104,72),(103,73),(103,76),(105,80),(105,85),(107,86),(107,91),(109,93),(111,95),(117,95),(124,92),(126,90),(126,87),(125,82),(122,73),(121,70),(117,67)])&(rest[...,3]>0)
