# the paladin's blow: PixelLab's thin dust whiskers off the hammer (one-pixel grey hairs with a loose end), nothing else
from PIL import Image; import numpy as np,glob
from scipy.ndimage import convolve
K=np.array([[0,1,0],[1,0,1],[0,1,0]]); K8=np.ones((3,3),int); K8[1,1]=0
for f in sorted(glob.glob('/home/user/CrownGuard/art/halls/game/units/paladin/attack/*.png')):
    a=np.array(Image.open(f).convert('RGBA')); n=0
    grey=(a[...,:3].max(2).astype(int)-a[...,:3].min(2)<45)
    for _ in range(12):
        m=(a[...,3]>0).astype(int); k=(m==1)&grey&(convolve(m,K,mode='constant')<=1)&(convolve(m,K8,mode='constant')<=2)
        if not k.any(): break
        n+=int(k.sum()); a[k]=0
    if n: Image.fromarray(a).save(f); print(f[-7:-4],n)
