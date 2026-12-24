import sys,glob
from b1sc import *
pre=sys.argv[1].split(','); L=[p for n in pre for p in sorted(glob.glob(f'out/{n}_s?/0.png'))]
ims=[cl(op(p)) for p in L]; w=max(i.width for i in ims)+4; h=max(i.height for i in ims)+2; n=int(sys.argv[2])
S=turf(w*n,h*-(-len(ims)//n)); 
for i,m in enumerate(ims): S.alpha_composite(m,((i%n)*w,(i//n)*h))
z=int(sys.argv[3]); S.resize((S.width*z,S.height*z),0).save('n4.png'); print(L)
