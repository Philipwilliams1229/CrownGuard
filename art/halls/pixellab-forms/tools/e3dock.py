# the patrol and navy docks: no blue; the pennant gets a dark line so it reads
from d3sc import *
def line(src,out):
    a=np.array(cl(op(src))); y,x=np.mgrid[:a.shape[0],:a.shape[1]]; bx=op(src).getbbox()
    reg=(x>=99)&(y<113)   # right of the hut's ridge post
    s=(a[...,3]>0); d=s&(a[...,:3].max(-1)<60); e=N.binary_dilation(s&reg)&~s&(x>=99)
    a[e]=(28,20,18,255); Image.fromarray(a).save(out)
line('out/fe_river_aS_s1/0.png','r2/river_a.png'); line('out/fe_river_aaS_s1/0.png','r2/river_aa.png')
if __name__=='__main__':
    S=turf(300,170)
    for i,p in enumerate(('r2/river_a.png','r2/river_aa.png')): S.alpha_composite(op(p).crop((0,40,144,184)),(i*150,10))
    S.resize((1500,850),0).save('n1.png')
