"""Second set of guides: PixelLab reached with the FAR hand, and it reads better (heart and face clear), so here the NEAR hand keeps the sword
(it is the upper hand on the grip at rest) and the far one goes out. python3 -B guides2.py OUT"""
from guides import *
rig.FORE,rig.UPPER=f0,u0
def pose4(p):
    base=dict(p);g0=pose2(base,arms=False,blade=False);g=dict(g0)
    def lay(L):
        for k,c in L.items():g[k]=c
    ch,sh=p['ch'],p.get('sh',0);pN=(sh,0);pF=p.get('pF',(0,0))
    HD={(x+ch[0]+p.get('head',(0,0))[0],y+ch[1]+p.get('head',(0,0))[1]):c for (x,y),c in HEAD.items()}
    PN={(x+ch[0]+pN[0],y+ch[1]+pN[1]):c for (x,y),c in PADN.items()}
    sN=(36+ch[0]+pN[0],51+ch[1]);sF=(60+ch[0]+pF[0],47+ch[1]+pF[1])
    ls=p.get('ext',0)
    rig.FORE=longer(f0,46,ls,0);rig.UPPER=longer(u0,57,ls,1);rig.FOREF={(x,y-(y>62)-(y>66)):c for (x,y),c in rig.FORE.items() if y not in(62,66)}
    Fa=arm(sF,p['wr'],p.get('eF',1),True,ua=13+ls,fa=16+ls);rig.FORE,rig.UPPER=f0,u0
    lay(Fa[0]);lay({k:c for k,c in g0.items() if (k[0]<sF[0]-3 or k[1]>sF[1]+12) and k in g0 and k[1]>sF[1]-30} if not p.get('front') else {});lay(HD);lay(Fa[1]);lay(Fa[2]);lay(hand(p['hand'],p['wr'],Fa[3]));lay(HD)
    lean=p['lean'];sw=sword2(p['hilt'],lean);lay(sw)
    Na=arm(sN,p['hilt'],1,ua=13,fa=16);lay(Na[0]);lay(PN);lay({k:c for k,c in HD.items()});lay(Na[1]);lay(Na[2]);lay(fistat(FU,(57,65),False,Na[3],p['hilt']))
    print(Na[5],Fa[5]);return g
b=lambda i,**k:dict({q:v for q,v in F[i].items() if q not in('hand','low','gr','wr','lean','eF','sF','sN')},**k)
if __name__=='__main__':
    img2(pose4(b(6,hilt=(66,73),lean=119,hand='OPEN',wr=(104,46),ext=5))).save(O/'h-reach.png')
    img2(pose4(b(8,hilt=(64,74),lean=119,hand='FIST',wr=(100,48),ext=5))).save(O/'h-clench.png')
    img2(pose4(b(11,hilt=(50,73),lean=116,hand='FIST',wr=(51,57),eF=1,front=1))).save(O/'h-haul.png')
    img2(pose4(b(3,hilt=(52,74),lean=112,hand='HALF',wr=(62,64),eF=1,front=1))).save(O/'h-cock.png')
    img2(pose4(b(12,hilt=(56,70),lean=100,hand='FIST',wr=(56,57),eF=1,front=1))).save(O/'h-tall.png')
