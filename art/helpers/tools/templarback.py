"""templarback.py: the templar's walk away: PixelLab kept turning his shield to its painted face; his shield arm from the still (frame 0) is kept in every frame, moved with his body."""
from PIL import Image
import numpy as np,os
F=[np.array(Image.open(f'out/templar_back_2/{i}.png').convert('RGBA')) for i in range(9)]
def helm(a): ys,xs=np.nonzero(a[:18,:,3]>0); return ys.min()
def cape(a,y): return np.nonzero(a[y,:,3]>0)[0][0]      # the cape's left edge
t0=helm(F[0]); os.makedirs('out/templar_back_fix',exist_ok=True)
for i,a in enumerate(F):
    dy=int(helm(a)-t0); dx=int(round(np.mean([cape(a,y+dy)-cape(F[0],y) for y in (18,19,20,21)])))
    b=a.copy(); y0,y1=17,45
    b[y0+dy:y1+dy,:24+dx]=0; b[y1+dy:y1+3+dy,:21+dx]=0
    s=F[0][y0:y1,10:24]; t=b[y0+dy:y1+dy,10+dx:24+dx]; k=s[...,3]>0; t[k]=s[k]
    Image.fromarray(b).save(f'out/templar_back_fix/{i}.png'); print(i,dx,dy)
