# batch 3 as scenes: buildings with their crews
from d3sc import *
PK=json.load(open('e3pick.json')) if os.path.exists('e3pick.json') else {}
Eb=lambda n:next((p for p in (f'out/fe_{n}_s{PK.get(n,1)}/0.png',f'out/fe_{n}_s2/0.png') if os.path.exists(p)),f'out/fe_{n}_s1/0.png')
Me=lambda n:f'out/fme_{n}_s{PK.get("m_"+n,1)}/0.png'
TF3=dict(assassin={f:Eb('ass_'+f) for f in F_},gunpowder={f:Eb('gun_'+f) for f in F_},sunforge={f:Eb('sun_'+f) for f in F_},band={f:Eb('band_'+f) for f in F_})
for h in TF3: TF3[h]['3']=f'forms/b_{h}3.png'
TF3['assassin'].update({'1':'rs/fo_ass1_1.png','a':'forms/b_ass_a.png'}); TF3['band'].update(a='r2/band_a.png',b='r2/band_b.png')
for h in TF3:
    for f in F_:
        q=f'r2/e_{h}_{f}.png'
        if os.path.exists(q): TF3[h][f]=q
BL={'1':'forms/bm_blade.png','2':'forms/bm_blade.png','3':'forms/bm_blade.png',**{f:Me('bl_'+f) for f in F_[3:]}}
BO={**{f:'forms/bm_bombardier.png' for f in ('1','2','3','b','ba','bb')},'a':Me('bomb_a'),'aa':Me('bomb_a'),'ab':Me('bomb_ab')}
MU={**{f:'forms/bm_musketeer.png' for f in ('1','2','3','a','aa','ab')},'b':Me('musk_b'),'ba':Me('musk_ba'),'bb':Me('musk_bb')}
dr,bs,ff,mj='forms/bm_drummer.png','forms/bm_bass.png','forms/bm_fife.png','forms/bm_major.png'; kt,tr,hn=(Me('band_'+n) for n in ('kettle','trumpet','horn'))
# stage spots: x from the middle, y down from the stage's centre
BD={'1':[(dr,-12,6),(ff,14,8)],'2':[(dr,-19,4),(ff,19,6),(dr,0,12)],'3':[(dr,-20,3),(ff,20,4),(bs,-2,13)],'a':[(bs,-19,3),(dr,20,4),(dr,2,14)],'aa':[(bs,-13,-15),(dr,13,-14),(dr,-22,9),(mj,0,11),(dr,22,9)],'ab':[(kt,0,16)],
    'b':[(tr,-9,5),(tr,21,8)],'ba':[(tr,-9,1),(tr,23,1),(tr,7,13)],'bb':[(hn,6,11)]}
STAGE={f:108 for f in F_}      # the stage centre's row on the 152-high canvas
SZ3=dict(assassin=(212,160),gunpowder=(152,186),sunforge=(136,190),band=(136,178))
BN={'1':1,'2':2,'3':2,'a':2,'aa':2,'ab':3,'b':3,'ba':3,'bb':3}
def deck(f): return 0
def rail3(f):          # the Powder Works' front fence, drawn back over the men's shins
    a=np.array(cl(op(TF3['gunpowder'][f]))); y,x=np.mgrid[:a.shape[0],:a.shape[1]]
    c=np.where(x<53,77+(x-36)*.42,np.where(x<58,81,np.where(x<74,84.4-(x-58)*.15,np.where(x<77,78,81-(x-77)*.12)))); c=np.where((x>=43)&(x<=47),75,c); c=np.where(x>=91,74,c)
    a[~(y>=c)]=0; return Image.fromarray(a)
def scene3(h,f):
    w,H=SZ3[h]; t=cl(op(TF3[h][f])); cx=w//2; by=H-14; c=turf(w,H); bb=t.getbbox()
    if h=='assassin':
        cx-=2; shadow(c,cx+2,by-4,44,9); t=t.crop(bb); c.alpha_composite(t,(cx-t.width//2,by-t.height))
        for x,y in ((-68,4),(62,8),(86,0))[:BN[f]]: stand(c,man(BL[f]),cx+x,by+y)
        return c
    x0=cx-t.width//2; y0=by-(t.height-6); shadow(c,cx+4,by-7,48,12); c.alpha_composite(t,(x0,y0))
    if h=='gunpowder':
        if f=='ab': stand(c,man(MU[f]),cx+3,y0+88,sh=False); c.alpha_composite(rail3(f),(x0,y0)); stand(c,man(BO[f]),cx-54,by+4); return c
        for p,x,y in ((MU[f],-15,86),(BO[f],12,87)): stand(c,man(p),cx+x,y0+y,sh=False)
        c.alpha_composite(rail3(f),(x0,y0))
    if h=='band':
        for p,x,y in sorted(BD[f],key=lambda m:m[2]): stand(c,man(p),cx+x,y0+STAGE[f]+y)
        if f=='ba': c.alpha_composite(op('r2/e_band_ba_front.png'),(x0,y0))
    return c
def sheet3(h):
    w,H=SZ3[h]; S=Image.new('RGBA',(w*5,H*2),(20,24,30,255))
    for i,f in enumerate(F_):
        try: S.paste(scene3(h,f),(w*(i%5),H*(i//5)))
        except FileNotFoundError as e: print(e)
    S.resize((S.width*2,S.height*2),0).save(f'r2/s_{h}.png')
if __name__=='__main__':
    for h in (sys.argv[1:] or TF3): sheet3(h)
