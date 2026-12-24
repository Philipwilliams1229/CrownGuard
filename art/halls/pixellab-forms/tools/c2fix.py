# batch 1's change notes done in code: the sun off the Solar Crown, the Steel Tempest's upper wheel centred, archers behind the rail
import b1sc as b
from b1sc import *
def solar():
    a=np.array(cl(op(b.TF_['spiker']['ba']))); L,n=N.label(a[...,3]>0,np.ones((3,3)))
    for k,s in enumerate(N.find_objects(L),1):
        if s[0].stop<=50: a[L==k]=0
    Image.fromarray(a).save('r2/sba.png')
def tempest(d=5):
    a=np.array(cl(op(b.TF_['spiker']['aa']))); U=np.zeros(a.shape[:2],bool); U[40:60,33:81]=1; U[59:62,38]=1
    for y,x0,x1 in ((60,40,72),(61,45,69),(62,45,67),(63,43,66),(64,51,53)): U[y,x0:x1+1]=1
    U&=a[...,3]>0; up=a.copy(); up[~U]=0; o=a.copy(); o[U]=0
    for y in range(60,65):          # the lower wheel's far rim, mirrored from its clear right side
        for x in range(38,56):
            if U[y,x] and a[y,123-x,3] and not U[y,123-x]:
                p=a[y,123-x].astype(int); o[y,x]=[*np.minimum(255,p[:3]*(1.45 if p[:3].sum()>90 else 1)).astype(int),255]
    im=Image.fromarray(o); s=Image.new('RGBA',im.size); s.paste(Image.fromarray(up),(d,0)); im.alpha_composite(s); im.save('r2/saa.png')
def rail2():
    t=cl(op(b.TF_['archer']['2'])); a=np.array(t); yy,xx=np.mgrid[:a.shape[0],:a.shape[1]]
    R=(yy>=100)&~((xx>=48)&(xx<=64)&(((yy<105))|((yy>=110)&(yy<118))))&~((xx>=33)&(xx<=41)&((yy<100+(xx-33)*.75)|((yy>=110)&(yy<116))))
    R&=~((xx>41)&(xx<50)&(yy<102))&~((xx>63)&(xx<69)&(yy<102)); R|=(xx>=69)&(yy>=94)
    a[~R]=0; return Image.fromarray(a)
if __name__=='__main__': solar(); tempest()
