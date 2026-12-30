"""PixelLab's castles made ready for the lab (tries/castle/<A|B|C>.png, 384 x 688, 25 generations each): hard edges, A's black frame lines off, the bare earth bank along
C's foot off so the meadow runs up to the ivy. castle.py <A raw> <B raw> <C raw>. Nothing is redrawn."""
import sys,numpy as np; from PIL import Image; from scipy.ndimage import label,binary_dilation
from quilt import R1
D=R1+'tries/castle/'; A,B,C=[np.asarray(Image.open(p).convert('RGBA')).copy() for p in sys.argv[1:4]]
hard=lambda a:a.__setitem__((...,3),np.where(a[...,3]>100,255,0))
for a in (A,B,C): hard(a)
k=np.where(A[...,3].any(1))[0]; A[:k[0]+5]=0; A[k[-1]-4:]=0
c=C[...,:3].astype(int); near=lambda q,t:np.abs(c-np.array(q)).sum(2)<t
bank=near((109,96,84),40)|near((145,126,110),30)|near((85,64,58),36)|near((66,50,48),20); bank[:,166:]=False
ivy=(C[...,3]>0)&((c[...,1]>c[...,0]+3)&(c[...,1]>c[...,2]+3)|(c.min(2)>190)); line=(c.sum(2)<90)&~binary_dilation(ivy,np.ones((3,3)),iterations=1)&(np.arange(384)[None]<159)
g=(bank|line)&(C[...,3]>0); out=C[...,3]==0; l,_n=label(g|out,np.ones((3,3))); C[np.isin(l,list(set(np.unique(l[out]))-{0}))&~out]=0   # from the open field inward, never through the ivy or the wall
l,n=label(C[...,3]>0,np.ones((3,3))); s=np.bincount(l.ravel()); C[np.isin(l,np.where(s<40)[0])]=0
for n,a in zip('ABC',(A,B,C)): Image.fromarray(a).save(f'{D}{n}.png')
