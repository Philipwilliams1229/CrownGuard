from PIL import Image
import numpy as np
from collections import Counter,defaultdict
L=lambda p:np.array(Image.open(p).convert("RGBA")).astype(int)
g0,e1,e2,e3=[L(p) for p in("g0.png","e1.png","e2.png","e3.png")]
for a in(e1,e2,e3):
    a[a[...,3]<128]=0;a[a[...,3]>=128,3]=255
pal=np.array([c for c in {tuple(p[:3]) for p in g0[g0[...,3]>0]}])
np.save("pal.npy",pal)
print(len(pal))
teal=lambda a:(a[...,3]>0)&(a[...,2]-a[...,0]>60)&(a[...,1]>a[...,0]+70)
print(Counter(tuple(p[:3]) for p in g0[teal(g0)]).most_common(12))
for n,a in(("e1",e1),("e2",e2),("e3",e3)):
    print(n,Counter(tuple(p) for p in a[a[...,3]>0]).most_common(26))
d=(np.abs(e1-e3).sum(2)>0)
# where outlines (dark/empty) agree
print("alpha same",[(y,(e1[y,:,3]!=e3[y,:,3]).nonzero()[0][:1],(e1[y,:,3]!=e3[y,:,3]).sum()) for y in range(60,146,6)])
