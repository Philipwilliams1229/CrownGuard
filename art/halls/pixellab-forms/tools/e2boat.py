# the owner's "no blue boats": the patrol and navy skiffs' hulls turned to wood, the navy flag cream; the crews untouched
from d3sc import *
from zg import zg
OAK=[(52,30,20),(84,50,30),(112,68,40),(142,90,52),(170,114,68)]; MAH=[(44,20,18),(72,32,24),(98,46,30),(124,62,38),(150,82,48)]
CRM=[(150,128,98),(190,168,130),(218,200,162),(238,226,196)]
def paint(a,m,W):
    v=a[...,:3].max(-1).astype(float); lo,hi=np.percentile(v[m],[8,95]); W=np.array(W,float); k=np.round(np.clip((v-lo)/(hi-lo),0,1)*(len(W)-1)).astype(int); a[m,:3]=W[k[m]]
def blue(a): r,g,b=[a[...,i].astype(int) for i in range(3)]; return (a[...,3]>0)&(b>r+14)&(b>g+6)&(b>28)
def boat(src,out,W,men,flag=None):
    a=np.array(cl(op(src))); y,x=np.mgrid[:a.shape[0],:a.shape[1]]; B=blue(a); m=B&(y>=64)
    for x0,x1,y1 in men: m&=~((x>=x0)&(x<=x1)&(y<=y1))
    if flag:
        f=B&(y<62)&(x<40)&((y<32)); p=B&(x<12)&(y<66)&~f; m&=~p; paint(a,f,CRM); paint(a,p,OAK[1:4])
    paint(a,m,W); Image.fromarray(a).save(out)
boat('out/fme_skiff_a_s1/0.png','r2/skiff_a.png',OAK,[(32,41,69),(60,73,70)])
boat('out/fme_skiff_aa_s2/0.png','r2/skiff_aa.png',MAH,[(32,47,70),(61,75,70)],True)
if __name__=='__main__':
    c=Image.new('RGBA',(230,100),(62,122,142,255)); c.alpha_composite(op('r2/skiff_a.png'),(0,2)); c.alpha_composite(op('r2/skiff_aa.png'),(112,2)); c.resize((1380,600),0).save('n1.png')
