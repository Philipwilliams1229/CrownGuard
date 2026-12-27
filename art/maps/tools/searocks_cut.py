"""Record of how Sea 2's rocks were lifted out (rock_*.png, the first frame of every wave in seas/rocks) and the sea closed over them (sea_norocks.png, the first frame of seas/River2). Jobs: jobs/searocks.json."""
import numpy as np, json
from PIL import Image
from scipy.ndimage import binary_fill_holes,label,binary_dilation,binary_closing
R='/home/user/CrownGuard/art/maps/greenwood/round1/seas/River/'
f0=np.asarray(Image.open(R+'0.png').convert('RGB')); f12=np.asarray(Image.open(R+'12.png').convert('RGB')); 
C=dict(a=(47,147,10,7),b=(115,143,9,8),c=(71,187,9,9),dark=(221,141,11,10),big=(241,152,11,12))
im=f12.astype(int); r,g,b=im[...,0],im[...,1],im[...,2]
rock=((abs(r-g)<22)&(r>=b-12)&(r+g+b>60)&(r+g+b<480)&(g-r<14))|((r+g+b<150)&(b<60))|((g>220)&(b>220))
for n,(x,y,rx,ry) in C.items():
    yy,xx=np.mgrid[0:256,0:256]; m=rock&(((xx-x)/(rx+.5))**2+((yy-y)/(ry+.5))**2<=1.12)
    if n=='dark': m&=~((xx>228)&(yy>146))
    m=binary_fill_holes(binary_closing(np.pad(m,4),iterations=1))[4:-4,4:-4]&(((xx-x)/(rx+1.5))**2+((yy-y)/(ry+1.5))**2<=1.12); l,k=label(m); m=l==np.bincount(l.ravel())[1:].argmax()+1
    out=np.zeros((64,64,4),np.uint8); ys,xs=np.where(m); ox=32-(xs.min()+xs.max())//2; oy=38-(ys.min()+ys.max())//2; out[ys+oy,xs+ox,:3]=f12[ys,xs]; out[ys+oy,xs+ox,3]=255; Image.fromarray(out).save(f'rock_{n}.png')
# the sea without its rocks: each patch copied from beside it, where the edges match best
s=f0.copy(); yy,xx=np.mgrid[0:256,0:256]
bad=np.zeros((256,256),bool)
P=[(47,147,13,11),(115,143,13,12),(71,187,12,12),(234,156,26,34)]
for x,y,rx,ry in P: bad|=((xx-x)/rx)**2+((yy-y)/ry)**2<=1
l,k=label(bad)
for i in range(1,k+1):
    m=l==i; rim=binary_dilation(m,iterations=3)&~bad; ys,xs=np.where(m); ry_,rx_=np.where(rim); best=None
    for dy in range(-14,15):
        for dx in range(-230,231):
            a,b_=ys+dy,xs+dx
            if b_.min()<0 or b_.max()>255 or a.min()<120 or a.max()>215 or bad[a,b_].any(): continue
            q=np.clip(rx_+dx,0,255); w=np.clip(ry_+dy,0,255); e=((f0[ry_,rx_].astype(int)-f0[w,q])**2).sum(1).mean()+4*dy*dy
            if best is None or e<best[0]: best=(e,dy,dx)
    print(i,best); s[ys,xs]=f0[ys+best[1],xs+best[2]]
Image.fromarray(s).save('sea_norocks.png')
