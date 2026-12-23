import numpy as np
from PIL import Image
import sys; sys.argv=['x']
from r2look import P
from r2base import hsv,lum
b,c=[np.array(Image.open(P+f).convert('RGBA')) for f in('man_mb.png','man_mba.png')]
sx=lambda a:[x for x in range(33,46) if a[28,x,3]>0]
print(sx(b),sx(c)); dx=sx(c)[0]-sx(b)[0]
def head(body,staff,d):
    o=body.copy(); o[:28,33:]=0; h=staff.copy(); h[28:]=0; h[:,:33]=0; h=np.roll(h,d,1); m=h[...,3]>0; o[m]=h[m]; return o
mb=head(c,b,dx); mba=head(b,c,-dx)
Image.fromarray(mb).save('r2/mb.png'); Image.fromarray(mba).save('r2/mba.png')
w=np.array(Image.open(P+'man_warden_dark.png').convert('RGBA')); h,s,v=hsv(w); Y,X=np.mgrid[0:64,0:48]
m=(h>195)&(h<240)&(s>.3)&(w[...,3]>0)&(Y>=24)&~((X>=33)&(Y<26))
v0=lum(w); lo,hi=v0[m].min(),v0[m].max(); R=np.array([[10,14,44],[18,26,70],[27,40,98],[38,56,126],[62,86,160]],float)
out=[]
for k,g in (('navy',1.0),('navy2',1.25)):
    a=w.copy(); t=(v0[m]-lo)/(hi-lo)*4; i=np.clip(t.astype(int),0,3); f=(t-i)[:,None]; q=R[i]*(1-f)+R[i+1]*f; a[m]=np.concatenate([np.clip(q*g,0,255),w[m][:,3:]],1).astype(np.uint8); Image.fromarray(a).save(f'r2/ward_{k}.png'); out.append(a)
L=[b,mb,c,mba,w]+out; S=Image.new('RGB',(4*48*8,2*68*8),(130,178,86))
for i,a in enumerate(L): im=Image.fromarray(a).resize((a.shape[1]*8,a.shape[0]*8),0); S.paste(im,(i%4*384,i//4*544),im)
S.save('r2/men.png')
