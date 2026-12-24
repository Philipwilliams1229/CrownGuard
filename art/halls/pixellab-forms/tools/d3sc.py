# batch 2 as scenes: buildings with their crews
from b1sc import *
import json
P2=json.load(open('d2pick.json')) if os.path.exists('d2pick.json') else {}
E_=lambda n:f'out/fe_{n}_s{P2.get(n,1)}/0.png'; Mm=lambda n:f'out/fme_{n}_s{P2.get("m_"+n,1)}/0.png'
def water(w,h,edge):
    im=turf(w,h); a=np.array(im); y,x=np.mgrid[0:h,0:w]; e=edge+np.round(np.sin(x/19)*3+np.sin(x/7+1)*1.2)
    W=y>=e; a[W]=(62,122,142,255); b=np.sin(x/23+np.sin(y/9)*1.3)+np.sin(y/8+x/41); a[W&(b>1.1)]=(72,136,154,255); a[W&(b<-1.2)]=(54,108,130,255)
    a[(y>=e-4)&(y<e)]=(150,124,82,255); a[(y>=e-1)&(y<e)]=(74,58,44,255); a[(y>=e)&(y<e+3)]=(104,166,176,255)
    a[W&(rnd(x//6,y,3)>.985)]=(120,180,190,255); return Image.fromarray(a)
F_=['1','2','3','a','aa','ab','b','ba','bb']
TF2=dict(trapsmith={f:('forms/b_trapsmith3.png' if f=='3' else E_('trap_'+('abR' if f=='ab' else f))) for f in F_},goldworks={f:('forms/b_goldworks3.png' if f=='3' else E_('gold_'+f)) for f in F_},
 riverwatch={f:('forms/b_riverwatch3.png' if f=='3' else E_('river_'+f)) for f in F_},falconry={f:('forms/b_falconry3.png' if f=='3' else E_('falc_'+f)) for f in F_})
TF2['falconry']['ab']='r2/fab.png'; EG='out/fo_eagle/1.png'
SM='forms/m_smith.png'; CK='forms/m_clerk.png'; AL='forms/m_alchemist.png'
WM={'1':'forms/m_watchman.png','a':'r2/watch_a.png','b':Mm('watch_b')}; SK={'1':'forms/m_skiff.png','2':'forms/m_skiff.png','3':'forms/m_skiff.png',**{f:Mm('skiff_'+f) for f in F_[3:]}}
FC={'1':'forms/m_falconer.png','a':Mm('falc_a'),'b':Mm('falc_b')}
fam=lambda f:f[0] if f[0] in 'ab' else '1'
SZ2=dict(trapsmith=(176,160),goldworks=(176,180),riverwatch=(204,212),falconry=(136,220))
DF={'1':40,'2':22}   # the falconry deck's drop, in art px
def scene2(h,f):
    w,H=SZ2[h]; t=cl(op(TF2[h][f])); cx=w//2; by=H-14
    if h=='riverwatch':
        c=water(w,H,H-96); cx+=30; by-=26; c.alpha_composite(t,(cx-t.width//2,by-(t.height-6))); stand(c,man(WM[fam(f)]),cx+(-5 if len(f)>1 or f=='b' else 24),by-(40 if len(f)>1 or f=='b' else 23),sh=False)
        s=man(SK[f]); shadow(c,50,H-15,38,5); c.alpha_composite(s,(50-s.width//2,H-12-s.height)); return c
    c=turf(w,H)
    if h=='falconry':
        shadow(c,cx+4,by-4,36,8); y0=by-(t.height-6); c.alpha_composite(t,(cx-t.width//2,y0)); 
        if f!='aa': 
            stand(c,man(FC[fam(f)]),cx+1,y0+100+DF.get(f,0),sh=False); a=np.array(t); yy,x=np.mgrid[:a.shape[0],:a.shape[1]]; r=yy-DF.get(f,0)
            a[~(((r>=97)&(r<=100)&(x>50)&(x<76))|((r>=95)&(r<=104)&((abs(x-50.5)<2)|(x>=62)&(x<=64)|(x>=73)&(x<=75))))]=0; c.alpha_composite(Image.fromarray(a),(cx-t.width//2,y0))
        return c
    shadow(c,cx+16,by-6,54,12); c.alpha_composite(t,(cx+12-t.width//2,by-(t.height-6)))
    m=SM if h=='trapsmith' else (AL if f[0]=='b' else CK); stand(c,man(m),cx-58-(8 if f=='aa' and h=='goldworks' else 0),by+2); return c
def sheet(h):
    w,H=SZ2[h]; S=Image.new('RGBA',(w*5,H*2),(20,24,30,255))
    for i,f in enumerate(F_):
        if os.path.exists(TF2[h][f]): 
            try: S.paste(scene2(h,f),(w*(i%5),H*(i//5)))
            except FileNotFoundError as e: print(e)
    S.resize((S.width*2,S.height*2),0).save(f'r2/s_{h}.png')
if __name__=='__main__':
    import sys
    for h in (sys.argv[1:] or TF2): sheet(h)
