import sys;sys.dont_write_bytecode=True;sys.path.insert(0,'/home/user/CrownGuard/art/hordes/hollow/scripts')
import numpy as np;from PIL import Image
_v=list(sys.argv);sys.argv=[""];sys.dont_write_bytecode=True
from crisp import lab,rgb
sys.argv=_v
R=[["0a0b12","15151d"],["f4ead4","d6c8b0","a3978a","5f5852"],["ddb866","b8923f","8a6a30","594221","36291c"],
 ["b9b0a4","858078","5c5a58","3e4043","272b30"],["6a2f97","502278","381a58","241336"],["2e6b5a","22493f","1a302d"],["e8ffff","2cf0e6","00c6b3","0a7f7c"]]
T=[(rgb(h),m) for m,r in enumerate(R) for h in r];tl=lab([t[0] for t in T]);mat={c:m for c,m in T}
def snap(f):
    a=np.array(Image.open(f).convert('RGBA'));g={}
    for y,x in zip(*np.where(a[...,3]>127)):
        c=a[y,x,:3]; d=(((tl-lab(c))*[1,1.35,1.35])**2).sum(-1)
        r,gg,b=map(int,c)
        if min(gg,b)-r<=45: d=np.where([t[1]==6 for t in T],1e9,d)
        g[int(x),int(y)]=T[int(d.argmin())][0]
    N8=[(i,j) for i in(-1,0,1) for j in(-1,0,1) if i or j]
    for _ in range(3):
        n=dict(g)
        for (x,y),c in g.items():
            if mat[c] in(0,6):continue
            near=[g.get((x+i,y+j)) for i,j in N8];s4=[g.get((x+i,y+j)) for i,j in((1,0),(-1,0),(0,1),(0,-1))]
            if c in s4 or near.count(c)>1:continue
            s=[k for k in s4 if k and mat[k]==mat[c]]
            if len(s)>=2:n[x,y]=max(sorted(set(s)),key=s.count)
        g=n
    h,w=a.shape[:2];o=np.zeros((h,w,4),np.uint8)
    for (x,y),c in g.items():o[y,x]=c+(255,)
    return Image.fromarray(o)
def soft(im):
    a=np.array(im).astype(float);L=a[...,:3]@[.3,.59,.11];on=a[...,3]>127;s=t=0
    for A,B,p,q in((L[1:],L[:-1],on[1:],on[:-1]),(L[:,1:],L[:,:-1],on[:,1:],on[:,:-1])):
        d=abs(A-B);k=p&q&(d>0);t+=k.sum();s+=(k&(d<14)).sum()
    return round(100*s/t)
if __name__=='__main__':
    for n in sys.argv[1:]:
        im=snap(f'{n}.png');im.save(f'{n}s.png');o=Image.open(f'{n}.png').convert('RGBA')
        print(n,im.size,im.getbbox(),soft(o),'->',soft(im),len(im.getcolors())-1)
