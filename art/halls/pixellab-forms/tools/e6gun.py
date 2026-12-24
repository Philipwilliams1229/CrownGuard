# the Powder Works' flags stood behind the crew's heads: the pole is made taller so the flag flies above them (pole and flag pixels only)
from d3sc import *
from e3sc import Eb
UP=26
def tall(src,out,F):
    a=np.array(cl(op(src))); o=a.copy(); y,x=np.mgrid[:a.shape[0],:a.shape[1]]
    # everything above the back rail that hangs together with the pole
    top=a[...,3]>0; m=top&(y<68)&(x<72); L,n=N.label(m,np.ones((3,3))); py=np.argmax(top[:,42]); k=L[py,42]; m=(L==k)
    cut=62; f=m&((y<cut)|((x>44)&(x<56)&(y<68)&(a[...,3]>0)&(F=='aa')));o[f]=0; ys,xs=np.nonzero(f)
    o[ys-UP,xs]=a[ys,xs]
    for yy in range(cut-UP,cut): o[yy,41:44]=a[cut,41:44]
    Image.fromarray(o).save(out); print(src,py,f.sum(),o[:3,...,3].sum())
for f in ('3','a','aa','b','ba','bb'):
    s='forms/b_gunpowder3.png' if f=='3' else (sys.argv[1] if f=='bb' and len(sys.argv)>1 else Eb('gun_'+f)); tall(s,f'r2/e_gunpowder_{f}.png',f)
