"""Third guides: haul and cocked with the far arm folded, elbow out to the right. python3 -B guides3.py OUT"""
from guides2 import *
def fold(p,sF,wr,ua,fa,h,kind):
    g=pose2({k:v for k,v in p.items()},arms=False,blade=False)
    def lay(L):
        for k,c in L.items():g[k]=c
    ch,sh=p['ch'],p.get('sh',0);lean=p['lean'];sN=(36+ch[0]+sh,51+ch[1]);PN={(x+ch[0]+sh,y+ch[1]):c for (x,y),c in PADN.items()}
    lay(sword2(p['hilt'],lean));Na=arm(sN,p['hilt'],1,ua=13,fa=16);lay(Na[0]);lay(PN);lay(Na[1]);lay(Na[2]);lay(fistat(FU,(57,65),False,Na[3],p['hilt']))
    Fa=arm(sF,wr,-1,False,ua=ua,fa=fa);lay(Fa[0]);lay(Fa[1]);lay(Fa[2]);lay(hand(kind,wr,Fa[3]))
    print(Fa[5],Fa[3],Fa[4]);return g
if __name__=='__main__':
    img2(fold(b(11,hilt=(50,75),lean=116),(63,48),(56,57),11,12,1,'FIST')).save(O/'k-haul.png')
    img2(fold(b(3,hilt=(52,74),lean=110),(66,49),(61,59),11,12,1,'HALF')).save(O/'k-cock.png')
    img2(fold(b(12,hilt=(56,70),lean=70),(69,43),(62,54),11,12,1,'FIST')).save(O/'k-tall.png')
