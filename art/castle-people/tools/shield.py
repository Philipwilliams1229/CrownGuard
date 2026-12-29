"""The levy knight's walk away: PixelLab kept turning his shield to its painted face; his own brown shield from the still (frame 0) is kept in every frame, moved with his body."""
from PIL import Image
import numpy as np,os
F=[np.array(Image.open(f'out/levyknight_back_n31/{i}.png').convert('RGBA')) for i in range(9)]
def left(a,x0=14,x1=27):  # inner edge: first arm-steel pixel is not needed; the block left of the shoulder
    return a
top=lambda a:np.where((a[:,30:36,3]>0).any(1))[0][0]
XS=22
s0=F[0].copy(); m=np.zeros((64,64),bool); m[24:50,:XS]=1; sh=np.where(m[...,None],s0,0); t0=top(F[0])
os.makedirs('out/levyknight_back_fix',exist_ok=True)
for i,a in enumerate(F):
    b=a.copy(); dy=int(top(a)-t0); 
    r=slice(22,52); b[r,:XS]=0
    s=np.roll(sh,dy,0); k=s[...,3]>0; b[k]=s[k]
    Image.fromarray(b).save(f'out/levyknight_back_fix/{i}.png'); print(i,dy,[int(np.where(a[y,:,3]>0)[0][0]) for y in range(26,48,4)])
