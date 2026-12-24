"""His approved head, skull and crown (king-3's own pixels) and the one still sword, as stamps in the 160 x 128 crop's coordinates."""
from clean import *
sys.path.insert(1,str(K/'fall/src'))
import props as Q, heap as HP
OFF=(72-CX,30-CY)                                   # still coordinates -> crop
def lay(i,L,ink_only=False):
    for (x,y),c in L.items():
        X,Y=x+OFF[0],y+OFF[1]
        if 0<=Y<i.shape[0] and 0<=X<i.shape[1]:i[Y,X]=KEY.index(c)
    return i
HEADD={k:Q.DEAD.get(c,c) for k,c in Q.HEAD.items()}
mv=lambda L,dx,dy:{(x+dx,y+dy):c for (x,y),c in L.items()}
SWORD=HP.stuck()[0]
SW=np.zeros((128,160),bool)
for x,y in SWORD:SW[y+OFF[1],x+OFF[0]]=1
def grow(m,n=1):
    for _ in range(n):
        p=np.pad(m,1);m=p[1:-1,1:-1]|p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:]
    return m
def crown(cx,cy,k=0,quarter=0):                     # middle in crop coordinates
    L=Q.CROWN
    for _ in range(quarter):L={(-y,x):c for (x,y),c in L.items()}
    return Q.skew(L,k,(cx-OFF[0],cy-OFF[1]))
def skull(cx,cy,k=0,lit=False):return Q.skew(Q.SKULL if lit else Q.SKULLD,k,(cx-OFF[0],cy-OFF[1]))
def wipe(i,x0,y0,x1,y1):i[y0:y1,x0:x1]=-1
