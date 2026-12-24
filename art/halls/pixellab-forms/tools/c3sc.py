# batch 1 after the owner's notes: every archer stands BEHIND the fence (one rail mask for all nine decks), plus the changed forms. r2/n_<name>.png
import c2fix as c, b1sc as b
from b1sc import *
G='out/fm_siege2/0.png'
b.TF_['spiker'].update(aa='r2/saa.png',ba='r2/sba.png',ab='out/fe_spiker_abX_s2/0.png'); b.TF_['catapult']['2']='out/fe_catapult_2N_s1/0.png'
DY={'1':68,'2':56}
def dy(f): return DY.get(f,40 if f[0] in '3a' else 0)
def rail(f):
    a=np.array(cl(op(b.TF_['archer'][f]))); yy,x=np.mgrid[:a.shape[0],:a.shape[1]]; y=yy-dy(f)
    cv=np.where((x>=44)&(x<=50)|(x>=66)&(x<=70),46,np.where((x>50)&(x<66),49,np.where(x<33,44,np.where(x<44,45+(x-33)*.4,np.where(x<80,45+(79-x)*.4,44)))))
    R=y>=cv
    if f=='aa': R=(y>=59)|(R&((x>=44)&(x<=50)|(x>=66)&(x<=71)|(x<=35)|(x>=77)))|((y>=44)&(((x>=44)&(x<=50))|((x>=66)&(x<=70))))
    if f in '2': R|=(x>=69)&(y>=38)
    if f=='a': R|=(x>=74)&(y>=36)
    a[~R]=0; return Image.fromarray(a)
t3=lambda m:[(m[0],0,47),(m[1],-17,55),(m[2],17,55)]
bow=lambda x=9:('rs/fo_ballista_8.png~',x,58)
MEN={'1':[(A3[1],2,55)],'2':[(A3[1],-14,55),(A3[2],12,55)],'3':t3(A3),'a':t3(A3),'aa':t3([f'r2/briar{i}.png' for i in (3,8,11)]),'ab':t3([hk(5),hk(1),hk(4)]),'b':[('out/fm_longbow/0.png',4,54)],'ba':[(G,-17,52),bow(12)],'bb':[('out/fm_dragonslayer/0.png',2,54)]}
def arch(f,men=None):   # feet given as rows of the shared deck (its front rail's top is row 49)
    im=turf(128,218); t=cl(op(b.TF_['archer'][f])); shadow(im,68,198,38,8); im.alpha_composite(t,(8,16))
    for q,x,r in sorted(men or MEN[f],key=lambda m:m[2]): stand(im,man(q),64+x,16+r+dy(f)+5,sh=False)
    im.alpha_composite(rail(f),(8,16)); return im
def ham(p): b.TF_['spiker']['ab']=p; return b.one1('spiker','ab')
if __name__=='__main__':
    A={f:arch(f) for f in MEN}; A['ba2']=arch('ba',[(A3[2],-17,52),bow(12)])
    for f,v in A.items(): v.save(f'r2/n_archer_{f}.png')
    for n,p in (('ham1','abW_s1'),('ham2','abX_s2'),('ham3','abY_s1')): ham(f'out/fe_spiker_{p}/0.png').save(f'r2/n_{n}.png')
    for h,f in (('spiker','aa'),('spiker','ba'),('catapult','2')): b.one1(h,f).save(f'r2/n_{h}_{f}.png')
    Z=Image.new('RGBA',(130*5,436)); 
    for i,v in enumerate(A.values()): Z.paste(v,(130*(i%5),218*(i//5)))
    Z.resize((1950,1308),0).save('n3.png')
