from b2men import *
from picks import T,M,C,g
import scipy.ndimage as N
def plus(im):
    """single-pixel the little plus-shaped sparkles"""
    a=np.array(im); L,n=N.label(a[...,3]>0)
    for k,s in enumerate(N.find_objects(L),1):
        m=L[s]==k
        if m.shape==(3,3) and m.sum()==5 and m[1].all() and m[:,1].all():
            c=a[s[0].start+1,s[1].start+1].copy(); a[s][m]=0; a[s[0].start+1,s[1].start+1]=c
    return Image.fromarray(a)
def flag(p,out,box,f):
    a=np.array(cl(op(p))); x0,y0,x1,y1=box; q=a[y0:y1,x0:x1]
    r,gg,b=[q[...,i].astype(int) for i in range(3)]; m=(q[...,3]>0)&(b>r+25); v=(q[...,:3].max(-1)*f).astype(int)
    for i in range(3): q[...,i][m]=np.minimum(255,v[m]+(8 if i==2 else 0))
    Image.fromarray(a).save(out)
e=lambda n,s:f'out/fe_{n}_s{s}/0.png'
flag(e('archer_ba',1),'r2/aba.png',(20,0,60,36),.95)
for i in (3,8,11):
    im=op(f'out/fm_briarB/{i}.png'); a=np.array(cl(im)); L,n=N.label(a[...,3]>0,np.ones((3,3))); k=np.argmax(N.sum(a[...,3]>0,L,range(1,n+1)))+1; a[L!=k]=0; Image.fromarray(a).save(f'r2/briar{i}.png')
pale('out/fm_ward_ab/0.png','r2/hab.png',110,215)
a=np.array(cl(op(e('archer_ab',2)))); q=a[108:142,40:72]; r_,g_,b_=[q[...,i].astype(int) for i in range(3)]
m=(q[...,3]>0)&(g_>b_+14)&(g_>=r_-2)&(np.arange(32)>=9)&(np.arange(32)<26)&(np.arange(34)[:,None]>=9); v=q.max(-1).astype(float); v=np.where(m,g_,0)
for i,k in enumerate((.62,1.15,1.75)): q[...,i][m]=np.minimum(255,(v[m]*k+(14,22,34)[i])).astype(int)
Image.fromarray(a).save('r2/aab.png')
plus(cl(op(e('catapult_bbR',1)))).save('r2/cbb.png')
TF_=dict(archer={'1':e('archer_1',1),'2':e('archer_2',1),'3':'forms/ba3.png','a':e('archer_a',1),'aa':e('archer_aa',1),'ab':'r2/aab.png','b':e('archer_b',1),'ba':'r2/aba.png','bb':e('archer_bb',2)},
 spiker={'1':e('spiker_1',2),'2':e('spiker_2',2),'3':'forms/bs3.png','a':e('spiker_a',2),'aa':e('spiker_aa',2),'ab':e('spiker_ab',1),'b':e('spiker_b',1),'ba':e('spiker_ba',2),'bb':e('spiker_bb',2)},
 catapult={'1':e('catapult_1',1),'2':e('catapult_2',1),'3':'forms/bc3.png','a':'forms/bctr2.png','aa':e('catapult_aaR',2),'ab':e('catapult_abR',2),'b':'forms/bclog.png','ba':e('catapult_ba',1),'bb':'r2/cbb.png'},
 support={'1':e('support_1',1),'2':e('support_2',2),'3':'forms/bp3.png','a':e('support_a',2),'aa':e('support_aa',1),'ab':e('support_ab',2),'b':e('support_b',1),'ba':e('support_ba',1),'bb':e('support_bb',1)})
A3=['../pxa/small/green3.png','../pxa/small/green0.png','../pxa/small/green12.png']; W='out/fm_ward_%s/%d.png'; w0='forms/wnavy.png'
eng=M['engineer']+'.png'; hk=lambda i:f'out/fm_hawkeye/{i}.png'
def trio(m,h): return [(m[0],0,h+9),(m[1],-17,h),(m[2],17,h)]
CR=dict(archer={'1':[(A3[1],9,72)],'2':[(A3[1],-11,84),(A3[2],12,84)],'3':trio(A3,98),'a':trio(A3,98),'aa':trio([f'r2/briar{i}.png' for i in (3,8,11)],98),'ab':trio([hk(5),hk(1),hk(4)],98),
  'b':[('out/fm_longbow/0.png',8,122)],'ba':[('rs/fo_ballista_8.png~',11,117),(eng,-16,128)],'bb':[('out/fm_dragonslayer/0.png',6,122)]},
 spiker={f:[(eng,-52,-2)] for f in TF_['spiker']},catapult={f:[(eng,(58 if f[0]=='b' else -56) if f[0]!='a' else -60,-2)] for f in TF_['catapult']},
 support={f:[(m,0,30)] for f,m in {'1':w0,'2':w0,'3':w0,'a':W%('a',11),'aa':W%('aa',13),'ab':'r2/hab.png','b':'r2/hb.png','ba':'r2/hba.png','bb':W%('bb',14)}.items()})
SZ=dict(archer=(128,218),spiker=(172,176),catapult=(196,178),support=(128,200))
def man(p):
    im=crop(plus(cl(op(p.rstrip('~'))))); return im.transpose(0) if p.endswith('~') else im
def one1(h,f):
    W_,H=SZ[h]; c=turf(W_,H); t=cl(op(TF_[h][f])); cx=W_//2; by=H-16; bb=t.getbbox()
    shadow(c,cx+4,by-4,{'archer':38,'spiker':30,'catapult':44,'support':38}[h],{'archer':8,'spiker':9,'catapult':13,'support':10}[h])
    c.alpha_composite(t,(cx-t.width//2,by-(t.height-6)))
    rail=None
    for p,x,y in sorted(CR[h][f],key=lambda m:-m[2]): stand(c,man(p),cx+x,by-y,sh=y<8)
    if h=='archer':   # the deck's front rail goes back over their feet
        y1=by-(98 if f[0] in '3a' else {'1':70,'2':82}.get(f,122))+RAIL
        r=t.copy(); a=np.array(r); yy=np.arange(a.shape[0])+by-(t.height-6); a[yy<y1]=0; c.alpha_composite(Image.fromarray(a),(cx-t.width//2,by-(t.height-6)))
    return c
RAIL=2
if __name__=='__main__':
    for h in TF_:
        ims=[one1(h,f) for f in TF_[h] if os.path.exists(TF_[h][f])]; w,H=ims[0].size; n=9 if h!='catapult' else 9; S=Image.new('RGBA',(w*5,H*2))
        for i,m in enumerate(ims): S.paste(m,(w*(i%5),H*(i//5)))
        S.resize((S.width*2,S.height*2),0).save(f'r2/s_{h}.png')
