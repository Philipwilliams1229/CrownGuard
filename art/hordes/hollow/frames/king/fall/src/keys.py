"""Key poses (rough) of THE CROWN FALLS: the collapse, the reform, the death. python3 keys.py -> ../../{fall,reform,death}/keys/ + keys-3x.png"""
import rig2
from props import *
from heap import heap,stuck
_sw=rig2.sword2;DIM=[0]
def dimsword(at_,lean,s=1.0):
    g=_sw(at_,lean,s);lv=DIM[0]
    if not lv:return g
    n=noise(5);b=outl({k:c for k,c in g.items() if c not in 'otuv'})
    if lv<3:
        for k,c in g.items():
            if c in 'otuv' and k not in b and any((k[0]+a,k[1]+d) in b for a in(-1,0,1) for d in(-1,0,1)) and n(k[0]/3,k[1]/4)>(.35,.55)[lv-1]:b[k]={1:'u',2:'v'}[lv]
    return b
rig2.sword2=dimsword
dead=lambda L:{k:DEAD.get(c,c) for k,c in L.items()}
low=lambda L:{k:{'o':'u','t':'u','u':'v','v':'K'}.get(c,c) for k,c in L.items()}
HD=dead(HEAD);SK=SKULLD
def mv(L,dx,dy):return {(x+dx,y+dy):c for (x,y),c in L.items()}
def stack(*Ls):
    g={}
    for L in Ls:g.update(L)
    return g
def nleg(h,ff=(0,0)):return outl(leg(NT,NS,NF,(39,70),(38,91),(36,105),(39,112),h,ff,0)[0])
def fleg(h,ff=(0,0)):return outl(leg(GT,GS,FF_,(58,69),(58,89),(57,103),(61,110),h,ff,0)[0])
def limbs(s,h,side,far=False):
    u,f,c,a,e,_=arm(s,h,side,far);return stack(outl(u),outl(f),outl(c)),a
def hand(near,a,h):return outl(fistat(FU,(57,65),False,a,h) if near else fistat(FL,(53,73),True,a,h))
def ground(g):return {k:c for k,c in g.items() if k[1]<=115}
STK=stuck()[0]
def fall():
    F=[dict(still)]
    DIM[0]=1;F.append(low(pose2(dict(ch=(1,1),hip=(0,1),sh=1,head=(1,1),hem=(0,0),hilt=(59,61),lean=30,uF=11,fF=13))) )
    DIM[0]=3;F.append(dead(pose2(dict(ch=(4,5),hip=(1,5),sh=3,head=(1,2),hem=(-1,0),hF=(0,0),hilt=(66,65),lean=84,cross=1,tab=(2,0)))))
    # the point bites; the near hand is thrown off, the far one still hangs on the grip
    p=dict(ch=(3,15),hip=(1,14),hem=(-3,0),lift=-2,wave=2)
    A,a=limbs((62,65),(74,72),-1,True);B,b=limbs((40,67),(56,83),1)
    F.append(stack(STK,cape(p),fleg((2,13),(4,0)),mv(TAB,2,6),nleg((-1,14)),mv(dead(TRK),3,15),A,mv(outl(PADF),3,15),hand(False,a,(74,70)),mv(HD,7,17),mv(PN_,2,15),mv(HD,7,17),B,hand(True,b,(57,84))))
    # knees go out from under him: the trunk drops, the shoulders slip, crown and cloth stay up a moment
    T=cloth([(24,68),(31,61),(40,58),(52,60),(62,66)],[(-4,104),(4,111),(24,113),(52,113),(78,108)],.3,seed=2,folds=1)
    A,a=limbs((63,82),(84,92),-1,True);B,b=limbs((28,84),(8,95),1)
    F.append(stack(STK,T,at(outl(GT),(66,99),-62),at(outl(GS),(74,106),14),mv(FF_,20,2),at(NT,(30,102),58),at(outl(NS),(17,107),-30),mv(NF,-18,0),skew(CUIRD,.05,(46,87)),at(ARMB,(70,88),28),A,at(PF_,(67,82),14),B,skew(PN_,-.15,(29,77)),hand(False,a,(85,92)),hand(True,b,(8,96)),at(SK,(56,68),16),skew(CROWN,.05,(55,50))))
    # trunk lands, skull tips off the collar to the right, cloth folds down over the left side
    T=cloth([(22,80),(29,74),(37,72),(46,74),(54,80)],[(-8,106),(-3,111),(14,113),(40,113),(60,111)],.6,seed=2,folds=1)
    R=cloth([(50,84),(58,82),(66,86)],[(64,111),(80,113),(92,106)],.7,seed=4,folds=1)
    F.append(stack(STK,R,T,at(FEM,(10,94),12),at(FEM,(70,88),-62),at(PF_,(74,97),40),at(NT,(76,105),-84),skew(CUIRD,-.14,(42,99)),at(PN_,(17,99),-38),skew(NF,0,(85,109)),at(FORE,(40,109),6),at(FU,(22,109),-24),at(SK,(66,88),52),at(ARMB,(68,112),12),at(CROWN,(54,68),-16)))
    # everything down but the crown, which hops once on the pile
    H=heap(False);F.append(stack(STK,H,skew(CROWN,-.12,(51,76))))
    F.append(stack(STK,heap()))
    return [ground(g) for g in F]
def reform():
    L=lambda n:{k:{'K':'v'}.get(c,c) if 0 else c for k,c in n.items()}
    H=heap();F=[stack(STK,H)]
    F.append(stack(STK,H,glow(H,(44,99))))                                  # an ember behind the ribs
    # the chest is drawn up off the heap by its own fire, bones and shins gather under it
    T=cloth([(20,92),(28,84),(38,80),(48,82),(58,90)],[(-8,107),(-3,111),(12,113),(44,113),(82,111)],.8,seed=2,folds=1)
    F.append(stack(STK,T,at(FEM,(24,98),62),at(FEM,(62,98),-64),at(outl(NS),(33,107),10),at(outl(GS),(58,106),-10),mv(NF,-1,0),mv(FF_,6,2),at(NT,(46,106),80),at(PF_,(72,97),30),at(PN_,(17,102),-24),at(FORE,(22,110),-6),at(FU,(8,110),-10),skew(CUIRD,-.06,(45,82)),glow(skew(CUIRD,-.06,(45,82)),(47,80)),at(SK,(66,98),20),skew(CROWN,.1,(64,84))))
    # legs stacked, knees bent; chest rides on them; the skull climbs, pauldrons on their way
    p=dict(ch=(-1,17),hip=(-1,16),hem=(1,0),lift=-1,wave=1)
    F.append(stack(STK,cape(p),fleg((1,16)),mv(TAB,0,8),nleg((-1,16)),skew(CUIRD,-.04,(47,73)),at(ARMB,(68,74),50),at(PF_,(68,66),10),at(PN_,(25,72),-12),at(FORE,(20,86),70),at(FU,(17,98),70),glow(skew(CUIRD,-.04,(47,73)),(48,72)),at(SK,(56,56),10),skew(CROWN,.05,(70,74))))
    # whole again but for the crown, bent low; the near hand goes out to the sword
    p=dict(ch=(4,8),hip=(1,8),hem=(-2,0),wave=1);A,a=limbs((62,58),(73,60),-1,True);B,b=limbs((42,60),(66,72),1)
    BL=dict(STK)
    F.append(stack(BL,cape(p),fleg((1,8)),mv(TAB,2,4),nleg((-1,8)),mv(TRK,4,8),A,mv(outl(PADF),4,8),hand(False,a,(74,59)),mv(SKULL,5,9),mv(PN_,3,8),mv(SKULL,5,9),B,hand(True,b,(69,70)),skew(CROWN,.05,(57,26))))
    # tears it out: weight back, blade coming up, the fire running along it
    DIM[0]=1;F.append(pose2(dict(ch=(-3,2),hip=(-2,3),sh=-1,hem=(4,0),wave=1,hilt=(62,66),lean=104,cross=1,tab=(-2,0),uF=13,fF=14)))
    DIM[0]=0;F.append(pose2(dict(ch=(-2,-1),hip=(-1,0),hF=(0,0),sh=0,head=(0,-1),hem=(2,0),hilt=(59,59),lean=42,uF=11,fF=13)))
    F.append(dict(still));return [ground(g) for g in F]
def death():
    F=fall()[4:6];b=heap(False)
    F.append(stack(STK,b,skew(CROWN,-.12,(51,76))))
    F.append(stack(STK,b,skew(CROWN,.55,(64,80))))                                 # slides off the pile
    F.append(stack(STK,b,qt(CROWN,1,(82,95),.2)))                                   # bounces off the boot
    F.append(stack(STK,b,qt(CROWN,2,(100,106),-.15)))                               # over on its points, past the blade
    F.append(stack(STK,b,qt(CROWN,3,(115,107),.1)))                                 # up on its side
    F.append(stack(STK,b,qt(CROWN,3,(116,108),-.25)))                              # rocks and lies still on its side
    return [ground(g) for g in F]
def glow(g,m):                                      # his chest fire behind the ribs: only the black between the bones takes it (placeholder light)
    return {(m[0]+x,m[1]+y):('o' if d<2.2 else 't' if d<3.6 else 'u' if d<5 else 'v') for x in range(-6,7) for y in range(-5,6) for d in [math.hypot(x*.85,y-1)] if d<6 and g.get((m[0]+x,m[1]+y))=='K' and (m[0]+x,m[1]+y)}
def qt(L,n,xy,k=0):                                  # quarter turns are exact, so the crown stays his crown as it rolls
    for _ in range(n):L={(-y,x):c for (x,y),c in L.items()}
    return skew(L,k,xy)
def toimg(g):
    i=Image.new('RGBA',(W2,H2),(0,0,0,0))
    for (x,y),c in g.items():i.putpixel((x+OX,y+OY2),C[c]+(255,))
    return i
if __name__=='__main__':
    for n,f in(('fall',fall),('reform',reform),('death',death)):
        d=H.parents[1]/n/'keys';d.mkdir(parents=True,exist_ok=True)
        im=[toimg(g) for g in f()]
        for i,q in enumerate(im):q.save(d/f'key_{i}.png')
        b=(62,24,218,148);a=Image.new('RGBA',(156*4,124*2),(138,118,84,255))
        for i,q in enumerate(im):a.alpha_composite(q.crop(b),(i%4*156,i//4*124))
        a.resize((a.width*3,a.height*3),0).save(d.parent/'keys-3x.png')
    im=toimg(stack(STK,ground(heap())));im.save(H.parent/'heap.png');toimg(ground(heap(False))).save(H.parent/'heap-no-crown-no-sword.png')
