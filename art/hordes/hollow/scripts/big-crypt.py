# The big Crypt Warden's stills: pass2/crypt-big-<dir>-raw.png (PixelLab) -> the army's colours
import os
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../pass2/')
from PIL import Image
G=[(0x22,0x2d,0x29),(0x2c,0x37,0x31),(0x3a,0x46,0x40),(0x4a,0x5a,0x50),(0x5d,0x6b,0x55)]
P=[(54,40,52),(76,55,67),(106,70,87),(129,83,103),(146,98,117)]
def L(c): return .3*c[0]+.59*c[1]+.11*c[2]
def grey(c): return max(c)-min(c)<34 and not(c[0]-c[1]>18)
def con(c):
    l=L(c)
    if l<32: return (4,5,14) if l<27 else (12,13,22)
    return tuple(max(0,min(255,round((v-34)*1.2+34*0.86+ (4 if l>120 else 0)))) for v in c)
def ramp(R,l,a,b): return R[max(0,min(len(R)-1,int((l-a)/(b-a)*len(R))))]
def rag(v,x,y):
    if v=='south': return 'G' if (64<=y<=88 and (x<=39 and not(x==39 and y>=66) or 71<=x<=77)) else None
    if v=='south-east': return 'G' if (66<=y<=88 and x<=44 and not (x>=43 and y>=79) and not(y<68 and x>=38)) or (68<=y<=82 and x>=70) else None
    if v=='north':
        if not 61<=y<=89 or x<40: return None
        if 55<=x<=70 and (y<83 or x<=63): return 'P'
        if x>=53 and x<=62 and y>=82: return 'P'
        if (49<=x<=54 or 64<=x<=75) and y>=84: return None
        return 'G'
for v in('south','south-east','north'):
    i=Image.open(f'{H}crypt-big-{v}-raw.png').convert('RGBA');p=i.load()
    for y in range(120):
        for x in range(120):
            c=p[x,y]
            if not c[3]: continue
            c=c[:3];l=L(c);k=rag(v,x,y)
            if c[1]>c[0]+20 and c[2]>c[0]+15: n=(0,0xe0,0xc8) if l>125 else (0,0xc6,0xb3) if l>75 else (0,0x7d,0x78)
            elif k and grey(c) and l>32: n=ramp(G if k=='G' else P,l,34,150 if k=='P' else 125)
            elif v=='north' and 56<=x<=66 and 40<=y<=50 and not grey(c): n=con((int(l),int(l*.97),int(l*.9)))
            elif not grey(c) and c[2]>c[1]: n=c
            else: n=con(c)
            p[x,y]=n+(255,)
    if v=='north':
        for y in range(52,63):
            for x in range(20,28):
                d=abs(x-23.5)/2.6+abs(y-57)/3.9
                if d<=1: p[x,y]=(0,0xe0,0xc8,255) if abs(x-23)<1 and 56<=y<=57 else (0,0xc6,0xb3,255)
    i.save(H+{'south':'crypt-big-south.png','south-east':'crypt-big.png','north':'crypt-big-north.png'}[v])
