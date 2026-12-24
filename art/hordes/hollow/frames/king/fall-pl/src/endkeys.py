"""PixelLab's key drawings made ready as pinned ends: his colours, the one still sword, his own crown and skull."""
from stamps import *
def k1():
    i=load(H/'raw/k1-1.png',fire=False);g=grow(SW,2)
    hand=np.zeros_like(SW);hand[62:92,80:98]=1     # the fist on the grip stays in front
    keep=i.copy()
    i[g&~hand]=-1;b=i.copy();lay(i,SWORD);i[(b>=0)&hand]=b[(b>=0)&hand]
    lay(i,mv(HEADD,7,28));return i
def k2():
    i=load(H/'raw/k2-2.png',fire=False);i[grow(SW,3)&(np.arange(128)[:,None]<112)]=-1
    wipe(i,74,48,92,61);i[58:80,88:106]=-1;i[72:,104:]=-1
    b=i.copy();lay(i,SWORD);lay(i,crown(74,51,.1));return i
def heap():
    i=load(H/'raw/heap-1.png',fire=False);g=grow(SW,3);g[110:]=0
    i[g]=-1;i[45:100,90:]=np.where(i[45:100,90:]>=0,i[45:100,90:],-1)
    b=i.copy();b[:,121:]=-1
    wipe(b,60,74,78,89);lay(b,crown(68,84,.17));o=np.full_like(b,-1);lay(o,SWORD);m=b>=0;o[m]=b[m];return o
def half():
    i=load(K/'reform-pl/src/raw/k4-1.png',least=5);t=np.isin(i,TEAL)
    b=i.copy();b[:48,50:72]=np.where(t[:48,50:72]&(np.arange(48)[:,None]>42),i[:48,50:72],-1)
    g=grow(SW,3);g[:,:83]=0;g[:86,:92]=0;b[g]=-1
    for c in comps(b>=0):
        if len(c)<4:
            for q in c:b[q]=-1
    o=np.full_like(b,-1);lay(o,SWORD);m=b>=0;o[m]=b[m]
    lay(o,skull(62,40,0,True));lay(o,crown(61,24,0));return o
def bare_heap():                                      # the heap, with only PixelLab's crownless patch laid in
    i=heap();i[72:92,58:80]=load(H/'raw/heap-nocrown.png',fire=False)[72:92,58:80];return i
def dheap():
    i=bare_heap();lay(i,crown(131,109,-.2,3));return i
if __name__=='__main__':
    for n,f in(('k1',k1),('k2',k2),('heap',heap),('half',half),('dheap',dheap)):img(f()).save(H/f'key-{n}.png')
