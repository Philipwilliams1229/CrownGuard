"""The sea rolls by code: the PixelLab still's own pixels slid along the shore's normal, a few whole pixels, out and back."""
import sys; from quilt import *
realm=sys.argv[1]; im=np.asarray(Image.open(f'c_{realm}.png')); r,w,s=board(realm); H,W=s.shape
sm=gf(s.astype(np.float32),10); gy,gx=np.gradient(sm); n=np.hypot(gx,gy)+1e-6; gx/=n; gy/=n; yy,xx=np.mgrid[0:H,0:W]
B=BOARDS; Image.fromarray(im).save(B+realm+'.png')
fall=np.clip((s+17)/10,0,1)*(1-.55*np.clip((s-30)/110,0,1)); al=gf(np.random.default_rng(3).standard_normal((H,W)).astype(np.float32),70); al/=al.std()
F=[]
for i in range(16):
    t=2*np.pi*i/16; d=6*fall*np.sin(t-s/60+al*.8)+1.6*fall*np.sin(2*t-s/23+al)
    F.append(im[np.clip(np.rint(yy+gy*d),0,H-1).astype(int),np.clip(np.rint(xx+gx*d),0,W-1).astype(int)])
a=(s>-19)&(xx<1496)
for i,f in enumerate(F): Image.fromarray(np.dstack([f,(a*255).astype(np.uint8)])).save(B+f'{realm}_w{i}.png')
