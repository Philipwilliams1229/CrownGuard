from r2look import *
import numpy as np, colorsys
from forms1 import ed
import json
L=lambda f:np.array(Image.open(f if '/' in f else P+(f+'.png')).convert('RGBA'))
def save(a,n): Image.fromarray(a).save('r2/'+n+'.png')
def hsv(a):
    r=a[...,:3].astype(float)/255; mx=r.max(-1); mn=r.min(-1); d=np.where(mx==mn,1,mx-mn)
    h=np.where(mx==r[...,0],((r[...,1]-r[...,2])/d)%6,np.where(mx==r[...,1],(r[...,2]-r[...,0])/d+2,(r[...,0]-r[...,1])/d+4))*60
    return np.where(mx==mn,0,h),np.where(mx==0,0,(mx-mn)/np.maximum(mx,1e-6)),mx
lum=lambda p:p[...,:3].astype(float)@[.3,.59,.11]
def remap(a,m,pal):
    """recolour the masked pixels onto another picture's ramp, by brightness rank"""
    pal=pal[np.argsort(lum(pal))]; v=lum(a[m]); u,inv,c=np.unique(v.round(1),return_inverse=True,return_counts=True); q=(np.cumsum(c)-c/2)/c.sum()
    a=a.copy(); a[m]=np.concatenate([pal[(q[inv]*(len(pal)-1)).astype(int)][:,:3],a[m][:,3:]],1); return a
Y,X=np.mgrid[0:152,0:112]
ka=L('knight_a'); h,s,v=hsv(ka); blue=(h>205)&(h<245)&(s>.55)&(ka[...,3]>0)
roofb=blue&(Y>=82)&(Y<=105)&(X>=28); BP=ka[roofb]
kb=L('knight_ab'); hh,ss,vv=hsv(kb); W=(Y>=92)&(Y<=103)&(X>=33)&(X<=80)&(kb[...,3]>0)&(vv>.45)&(ss<.3); WP=kb[W]
def bluer(a,lv):
    h,s,v=hsv(a); on=a[...,3]>0; red=((h<21)|(h>335))&(s>.52)&(v>.2)&on; hot=((h<36)|(h>330))&(s>.3)&(v>.55)&on
    line=(Y>=84+(X-75)*14/15)|(X<75); body=(Y<=105)&(Y>={1:76,2:78,3:81}[lv])&(X>=26)&line; flag=(Y<76)&(X>=61)&(X<=73)&((h<17)|(h>330))
    flag=(Y<71)&(X>=(62 if lv==1 else 60))&(X<=73)&((h<10)|(h>330)|((h<17)&(X>62)))
    cone=(X<=49)&(Y<86)&(X<=37+(Y-55)*.4)&(lv==3); eave=(X>=23)&(X<30)&(Y<=105)&(lv==2)
    m=((red|hot)&(body|cone|eave)|(red&flag))&~((X>=57)&(X<=61)&(Y<84)&(v<.55)&(h>11)&(h<60))
    a=remap(a,m,BP); return remap(a,red&(Y>=107)&(Y<=118)&(X>=38)&(X<=47),BP)
K={'k%d'%i:bluer(L('knight_%d'%i),i) for i in (1,2,3)}
def boss(a):
    """the gold shield: its cross-shaped glint becomes a plain round boss"""
    a=a.copy(); h,s,v=hsv(a); m=(Y>=119)&(Y<=130)&(X>=67)&(X<=77)&(((h>190)&(h<260)&(v>.3))|((s<.25)&(v>.55))); a[m]=(214,150,40,255)
    cy,cx=int(round(Y[m].mean())),int(round(X[m].mean())); a[cy-1:cy+2,cx-1:cx+2]=(236,180,70,255); a[cy-1,cx-1:cx+1]=(255,236,150,255); a[cy+1,cx+1]=(150,96,24,255); return a
def white(a,src):
    m=blue&(Y>=82)&(Y<=104)&(X>=28)&~((X<49)&(Y<87))
    h,s,v=hsv(a); m&=(h>200)&(h<250)&(s>.5)
    a=remap(a,m,WP); e=blue&(Y==105)&(h>200)&(h<250)&(s>.4); a[e]=(176,112,36,255)
    h,s,v=hsv(a); z=(h>200)&(h<250)&(s>.3)&(v>.2)&(Y>=84)&(Y<=105)&(X>=32)&(X<=92)&~((X<49)&(Y<84)); a[z]=(226,216,196,255); return a
kaa=boss(L('knight_aa')); K['ka']=white(boss(ka),ka); K['kaa']=kaa; K['kaaW']=white(kaa,ka); K['kab']=kb; K['kb']=L('knight_b'); K['kba']=L('knight_ba'); K['kbb']=L('knight_bb')
N=5
# where each stretch of columns takes its five extra rows: (x from, x to, last copied row, rows in the copied block)
CUT=dict(k1=[(0,73,115,5),(73,78,109,1),(78,85,107,1),(85,112,109,1)],k2=[(0,78,115,5),(78,112,117,3)],k3=[(0,78,115,5),(78,112,117,3)],
 ka=[(0,36,115,5),(36,51,107,1),(51,66,115,5),(66,78,107,1),(78,112,117,3)],kab=[(0,78,115,5),(78,112,117,3)],
 kb=[(0,35,115,5),(35,51,107,2),(51,68,119,3),(68,78,107,2),(78,112,117,3)],
 kba=[(0,30,115,5),(30,51,-1,0),(51,66,119,3),(66,78,110,2),(78,112,117,3)],kbb=[(0,35,115,5),(35,51,107,2),(51,64,117,3),(64,78,107,2),(78,86,107,2),(86,112,129,1)])
CUT['kaa']=CUT['kaaW']=[(0,36,115,5),(36,51,107,1),(51,66,115,5),(66,78,107,1),(78,90,115,3),(90,112,86,3)]
def tall(a,k):
    o=np.zeros_like(a)
    for x0,x1,y,n in CUT[k]:
        c=a[:,x0:x1]
        if n==0: # the stall: bare wall above its little roof
            y=104; ins=np.stack([a[107+i%3,52:52+1].repeat(x1-x0,0) for i in range(N)]); ins=np.stack([a[107+(i%3),[79-(j%8) for j in range(x1-x0)]] for i in range(N)])
        else: ins=np.stack([c[y-n+1+(i%n)] for i in range(N)])
        if n==2: ins=np.stack([np.roll(ins[i],i*4,0) for i in range(N)])
        o[:,x0:x1]=np.concatenate([c[N:y+1],ins,c[y+1:]])
    return o
KT={k:tall(a,k) for k,a in K.items()}
z=(Y<=72)&(X>=54)&(X<=77)&~((X>=58)&(X<=60))&(Y>=67)&~((X>=64)&(X<=74)&(Y>=72)); z[72,54:64]=False; KT['k2'][z]=0
for k,a in KT.items(): save(a,k)
# storm crowns, bare
v3=L('wizard_3'); wb=L('wizard_b').copy(); bb=L('wizard_bb').copy(); Yw,Xw=np.mgrid[0:192,0:112]
def bare(a,stone,light):
    a[:61]=0; 
    for y in range(61,72):
        for x in range(28,86):
            if x>=81 and not (x<=83 and v3[y,x,3]==0): continue
            if x<=36 and v3[y,x,3]>0 and x<35: continue
            if x<49 and x>=35: continue
            if v3[y,x,3]==0: a[y,x]=0
            elif x>=76: a[y,x]=(8,8,16,255) if v3[y,x,:3].max()<50 else light if y==68 else stone
    return a
save(bare(wb,wb[73,79].copy(),(164,176,190,255)),'wb0'); 
bb=bare(bb,bb[73,79].copy(),(110,106,140,255))
# the ring's foot at the left
h,s,v=hsv(bb); g=(h>25)&(h<60)&(s>.6)&(v>.4)
for y in range(56,67):
    for x in range(35,48):
        if g[y,x]: bb[y,x]=0
save(bb,'bb0')
grid(['r2/%s.png'%k for k in KT],(14,28,108,146),5,'r2/g1.png',4)
grid(['r2/wb0.png','r2/bb0.png','wizard_ba'],(24,56,94,92),8,'r2/g2.png',3)

E_=lambda n,src,d,seeds=(1,2),k=' Keep every other part of the picture exactly as it is: same size, position, outline and colours. No people, no crosses, no letters.': [dict(name=f'r2_{n}_s{q}',tool='edit_image_pro_flash',args=dict(description=d+k,image_url=src,seed=q)) for q in seeds]
J=E_('champ','r2/kaa.png',"Remove the giant hammer monument at the right. In its place stands a tall wooden banner pole with a gold tip and a long royal blue banner hanging from a crossbar, gold fringe at its swallow-tailed foot and a gold sun on it. Behind the tall white tower at the left there is no second blue roof: only the brown wooden palisade.",(1,2,3))
J+=E_('throne',P+'wizard_aa.png',"Remove the five small fires along the top of the tall gold throne back: each post there ends in a small plain gold ball finial instead, no flames on the throne at all. The two braziers on the outer corners of the crown keep burning.")
B='r2/bb0.png'
J+=E_('cloud',B,"Behind the crown rises a dark violet-blue thundercloud, wide and low, curling at both sides, with two gold lightning bolts coming out of it, one at each side. The middle of the flat crown is empty.")
J+=E_('bolts',B,"Behind the crown stand two tall solid gold lightning bolts, big zigzag metal spires, one at each outer corner of the crown, leaning slightly outward, with a few yellow sparks at their tips. The middle of the flat crown is empty.")
J+=E_('bird',B,"Behind the crown perches a great golden thunderbird statue, a proud eagle's head turned to the left and two wide wings raised up and out on both sides, its feathers edged like lightning. The middle of the flat crown in front of it is empty.")
J+=E_('crystals',B,"Above the outer corners of the crown float five sharp glowing yellow storm crystals of different sizes in an open arc, thin gold lightning jumping between them. The middle of the flat crown is empty.")
MK=' Keep the face, pose, armour, shield, hammer, colours and exact size as they are. No crosses.'
J+=E_('paladin',P+'man_paladin.png',"Remove both wings from the helmet: a plain smooth rounded white and gold great helm with nothing on its sides.",(1,2),MK)
0; print(len(J))

# ---- put the PixelLab edits back onto the exact originals: only what was asked for changes
import os
o=lambda n:np.array(Image.open(f'out/r2_{n}/0.png').convert('RGBA'))
if os.path.exists('out/r2_champ_s2/0.png'):
    q=o('champ_s2')
    f=q[44:51,90:102].copy(); q[44:51,90:102]=0; m=f[...,3]>0; q[48:55,90:102][m]=f[m]   # a short finial, so pole and crossbar don't read as a cross
    M=((X>=80)&(Y<=84))|(X>=90)|((X>=39)&(X<=51)&(Y>=57)&(Y<=81)&(Y<=81-(X-39)*.5))
    for k in ('kaa','kaaW'):
        a=KT[k].copy(); a[M]=q[M]; save(a,k+'_f')
    t=L('wizard_aa').copy(); q=o('throne_s2'); m=((Yw<=44)&(Xw>=38)&(Xw<=78))&~((Yw>=33)&(Xw>=50)&(Xw<=65)); t[m]=q[m]; save(t,'throne_f')
    grid(['r2/kaa_f.png','r2/kaaW_f.png','r2/k2.png','r2/k3.png'],(10,28,112,146),6,'r2/res1.png',2)
    grid(['r2/throne_f.png','wizard_aa'],(24,10,94,100),7,'r2/res4.png',2)
    a=L('man_paladin').copy(); q=o('paladin_s2'); a[:20]=q[:20]; save(a,'paladin_f')
    a=KT['k2']; h,s_,v=hsv(a); m=(Y>=71)&(Y<=73)&(X>=55)&(X<=64)&~((X>=58)&(X<=60))&(a[...,3]>0)&((h<60)|(h>330)); a[m]=(8,8,12,255); save(a,'k2')
    q=o('bird_s2'); lay=q.copy(); same=(np.abs(q[...,:3].astype(int)-bb[...,:3]).sum(-1)<40)&(bb[...,3]>0); lay[same|(Yw>71)]=0; lay[(Yw>=61)&((Xw<37)|(Xw>78))]=0
    a=np.zeros_like(q); 
    for up in (0,4,8): b=np.roll(lay,-up,0); m=(b[...,3]>0)&((Yw>=50)&(Xw>40)&(Xw<72) if up<8 else True); a[m]=b[m]
    for y in range(50,72):
        for x in range(30,82):
            p=a[y,x].astype(int)
            if y>52 and (x<41 or x>70): a[y,x]=0
            elif p[3] and p[2]>=p[0] and p[2]>40: a[y,x]=a[52,x]
            elif not p[3] and 42<=x<=69: a[y,x]=a[52,x]
    on=a[...,3]>0; ed_=on&(Yw>=50)&~(np.roll(on,1,1)&np.roll(on,-1,1)); a[ed_]=(20,12,8,255)
    m=bb[...,3]>0; a[m]=bb[m]; save(a,'bird_f')
    grid(['r2/bird_f.png','out/r2_bird_s2/0.png'],(4,0,110,100),6,'r2/res5.png',2); grid(['r2/kbb.png','knight_bb'],(14,28,108,146),6,'r2/res6.png',2)
