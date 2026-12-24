from asm import *
import json,shutil
OUT="/home/user/CrownGuard/art/hordes/hollow/frames/king/attack-pl/"
fs=base()
def crown(a):
    X=np.mgrid[0:176,0:256][1]
    yy,xx=((np.abs(a[...,:3]-[205,184,94]).sum(2)<20)&(a[...,3]>0)&(X>95)&(X<160)).nonzero()
    t=yy.min();return int(np.median(xx[yy<t+14])),t
def head(src):
    cx,t=crown(src);x0,y0=cx-9,t-1
    p=src[y0:y0+22,x0:x0+16].copy()          # crown (rows 0-9) and skull (rows 10-21)
    m=p[...,3]>0
    # below the crown keep only the dark side of the head and the face
    m[19:, :4]=0;m[20:,15:]=0
    return p,m,(x0,y0)
def stamp(a,src,dbg):
    p,m,_=head(src);cx,t=crown(a);best=None
    F=lambda q:q[...,:3].astype(float)
    for dy in range(-3,5):
        for dx in range(-4,5):
            x0,y0=cx-9+dx,t-1+dy;q=a[y0:y0+22,x0:x0+16]
            e=(np.abs(F(q)-F(p)).sum(2)*m).sum()/m.sum()+4*(abs(dx)+abs(dy))
            if best is None or e<best[0]:best=(e,x0,y0)
    e,x0,y0=best;o=a.copy()
    r=o[y0-5:y0+9,x0-3:x0+19];w=(r[...,3]>0)&~teal(r);r[w]=0
    q=o[y0:y0+22,x0:x0+16];q[m]=p[m];print(dbg,"head",round(e),x0,y0);return o
g=fs[:];k0=fs[0]
for i in(5,6,7,8,9,17):g[i]=stamp(fs[i],k0,i)
g[10]=stamp(fs[10],fs[11],10)
for i in(12,13):g[i]=stamp(fs[i],fs[14],i)
yy,xx=np.mgrid[0:176,0:256]
for i in range(12,15):   # the heart is a flame, not a ring
    a=g[i];T=teal(a);h=~T&(nb(T)>=5)&(yy>95)&(yy<118)&(xx>120)&(xx<140);a[h,:3]=(44,240,230)
for i,a in enumerate(g):   # single stray pixels inside a flat tone, dots in the cape and fire
    if i in(0,21):continue
    for _ in range(2):
        c=a[...,0]*65536+a[...,1]*256+a[...,2]+(a[...,3]>0)*(1<<24)
        n4=[np.roll(c,1,0),np.roll(c,-1,0),np.roll(c,1,1),np.roll(c,-1,1)]
        same=(n4[0]==n4[1])&(n4[1]==n4[2])&(n4[2]==n4[3])&(c!=n4[0])&(a[...,3]>0)&(np.roll(a[...,3],1,0)>0)
        for y,x in zip(*same.nonzero()):
            v=a[y-1,x,:3]
            if v[2]-v[1]>30 or v[1]-v[0]>70 or (v[1]>v[0]+20):a[y,x]=a[y-1,x]   # cape, fire, tabard
    specks(a)
def comps(m,d8=True):
    seen=np.zeros_like(m);out=[]
    for y,x in zip(*m.nonzero()):
        if seen[y,x]:continue
        st=[(y,x)];seen[y,x]=1;c=[]
        while st:
            i,j=st.pop();c.append((i,j))
            for u in(-1,0,1):
                for v in(-1,0,1):
                    k,l=i+u,j+v
                    if (d8 or u*v==0) and 0<=k<m.shape[0] and 0<=l<m.shape[1] and m[k,l] and not seen[k,l]:seen[k,l]=1;st.append((k,l))
        out.append(c)
    return out
def fringe(a):               # odd grey bits in and round the fire; whiskers on the outline
    T=teal(a);op=a[...,3]>0;N=nb(T);E=nb(op)
    for c in comps(op&~T):
        if len(c)<=5 and all(N[p]>=1 for p in c):
            edge=any(E[p]<8 for p in c)
            for p in c:a[p]=(0,0,0,0) if edge and E[p]<7 else (0,198,179,255)
    for _ in range(2):
        op=a[...,3]>0;w=op&~teal(a)&(nb(op)<=1);a[w]=0
for i in range(1,21):fringe(g[i])
g[21]=g[0]
a=g[12]                       # the fire's edge came out cut straight at x 232: round it
r=((a[:,232,3]>0)&(np.arange(176)>90)).nonzero()[0];lo,hi=r.min(),r.max()
for y in range(lo-1,hi+1):
    k=int(round(6*max(0,1-(y-lo)/14)**1.6));
    if k:a[y,233-k:240]=0
for c in comps(a[...,3]>0):
    if len(c)<25:
        for p in c:a[p]=0
if __name__=="__main__":
    os.makedirs(OUT+"south-east",exist_ok=True)
    for i,a in enumerate(g):Image.fromarray(a.astype("uint8")).save(OUT+"south-east/frame_%03d.png"%i)
    ims=[Image.fromarray(a.astype("uint8")) for a in g]
    BG=(120,120,110,255)
    def cell(im,z):
        c=Image.new("RGBA",im.size,BG);c.alpha_composite(im);return c.resize((im.width*z,im.height*z),0)
    def sheet(fr,z,cols,f):
        r=-(-len(fr)//cols);w,h=fr[0].size;S=Image.new("RGBA",(w*z*cols,h*z*r),BG)
        for n,i in enumerate(fr):S.paste(cell(i,z),((n%cols)*w*z,(n//cols)*h*z))
        S.save(f)
    def gif(fr,f):
        q=[i.convert("RGB").quantize(64,dither=0) for i in fr];q[0].save(f,save_all=True,append_images=q[1:],duration=70,loop=0,disposal=1)
    sheet(ims,3,6,OUT+"strip-3x.png")
    sheet([Image.open(k+"f.png") for k in("k0","k1","k2","k3")],3,2,OUT+"keys-3x.png")
    gif([cell(i,2) for i in ims],OUT+"attack.gif")
    H=OUT.replace("attack-pl","attack")+"south-east/frame_%03d.png";cmp=[]
    for k in range(len(ims)):
        c=Image.new("RGBA",(512,176));c.alpha_composite(Image.open(H%int(k*16/len(ims))).convert("RGBA"),(0,12));c.alpha_composite(ims[k],(250,0));cmp.append(cell(c,2))
    gif(cmp,OUT+"compare.gif")
    os.makedirs(OUT+"src/raw",exist_ok=True)
    for d in("A1","B1","B2","C1","D1","D2"):shutil.copytree(d,OUT+"src/raw/"+d,dirs_exist_ok=True)
    for f in("e1","e2","e3","i2","i3"):shutil.copy(f+".bin",OUT+"src/raw/"+f+".png")
    for f in("keys.py","keys2.py","keys3.py","fr.py","asm.py","final.py","g0.png","k0f.png","k1f.png","k2f.png","k3f.png","m2.png","m3.png"):shutil.copy(f,OUT+"src/"+f)
    T=[Image.open("B1c/%02d.png"%i) for i in(1,2,3)]+[Image.open("D1c/%02d.png"%i) for i in(3,4,5)];sheet(T,3,3,OUT+"src/turned-down-3x.png")
    n=len(g)
    json.dump({"frames":n,"ms":70*n,"hit":10,"ox":114,"oy":156,"canvas":[256,176],"note":"ox = midway between his feet at rest, oy = the row under his soles (as frames/king/attack, shifted 4 px left, 12 px down)"},open(OUT+"anchor.json","w"),indent=1)
