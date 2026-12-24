from keys import *
lum=lambda a:a[...,:3]@np.array([.3,.59,.11])
sat=lambda a:a[...,:3].max(2)-a[...,:3].min(2)
def snap(a):
    o=a.copy();m=a[...,3]>0;c=a[m][:,:3];w=np.array([1,1.2,1])
    q=pal[(((c[:,None]-pal[None])*w)**2).sum(2).argmin(1)];o[m,:3]=q
    f=nb(teal(o))>=2;p=(o[...,:3]==(232,255,255)).all(2)&~f;o[p,:3]=(244,234,212);return o
def nb(m):
    s=np.zeros(m.shape,int)
    for dy in(-1,0,1):
        for dx in(-1,0,1):
            if dx or dy:s+=np.roll(np.roll(m,dy,0),dx,1)
    return s
def fire(a,box):   # pale specks in the fire -> bright teal
    p=(a[...,3]>0)&(a[...,:3].min(2)>225)&(nb(teal(a))>=2)
    b=np.zeros_like(p)
    for x0,y0,x1,y1 in box:b[y0:y1,x0:x1]=1
    a[p&b,:3]=(44,240,230)
def specks(a):     # loose bits under 6 px -> gone
    m=a[...,3]>0;seen=np.zeros_like(m)
    comps=[]
    for y,x in zip(*m.nonzero()):
        if seen[y,x]:continue
        st=[(y,x)];seen[y,x]=1;c=[]
        while st:
            i,j=st.pop();c.append((i,j))
            for u in(-1,0,1):
                for v in(-1,0,1):
                    k,l=i+u,j+v
                    if 0<=k<m.shape[0] and 0<=l<m.shape[1] and m[k,l] and not seen[k,l]:seen[k,l]=1;st.append((k,l))
        comps.append(c)
    big=max(map(len,comps))
    for c in comps:
        if len(c)<big and len(c)<8:
            for i,j in c:a[i,j]=0
def build():
    k1=e1.copy();fire(k1,[(110,70,208,100)])
    # follow-through: 6 columns out of the level blade
    n=k1.copy();n[74:100,140:202]=k1[74:100,146:208];n[74:100,202:]=0;k1=n
    # hit: king's colours back from the follow-through where the drawing is the same
    k3=e3.copy()
    same=(e1[...,3]>0)&(e3[...,3]>0)&(np.abs(lum(e1)-lum(e3))<40)&~teal(e3)&~teal(e1)
    tab=defaultdict(Counter)
    for a,b in zip(e3[same],e1[same]):tab[tuple(a[:3])][tuple(b[:3])]+=1
    T={c:t.most_common(1)[0][0] for c,t in tab.items()}
    yy,xx=np.mgrid[0:160,0:208]
    # body outside the arms' region = exactly the follow-through's
    body=((yy<74)|(xx<80)|((yy>104)&(xx<107)))
    for y,x in zip(*(k3[...,3]>0).nonzero()):
        c=tuple(k3[y,x,:3])
        if body[y,x] and e1[y,x,3]:k3[y,x]=e1[y,x]
        elif same[y,x]:k3[y,x]=e1[y,x]
        elif not teal(k3)[y,x] if False else c in T:k3[y,x,:3]=T[c]
    fire(k3,[(98,60,208,160)])
    u=np.array([.92,.39]);pr=xx*u[0]+yy*u[1];t0=140*u[0]+113*u[1]
    n=k3.copy();src=(pr>=t0+0)&(xx>105);n[src]=0
    for y,x in zip(*src.nonzero()):
        Y,X=y+2,x+5
        if Y<160 and X<208 and k3[Y,X,3]:n[y,x]=k3[Y,X]
    k3=n
    k2=e2.copy();fire(k2,[(0,60,82,90)])
    r=np.zeros(k2.shape[:2],bool);r[50:65,90:112]=1
    k2[r&(k2[...,:3]==(129,117,85)).all(2),:3]=(156,137,76)
    k2[r&(k2[...,:3]==(183,171,152)).all(2),:3]=(205,184,94)
    out=[]
    for a in(k2,k3,k1):
        a=snap(a);specks(a);out.append(a)
    return out
if __name__=="__main__":
    k2,k3,k1=build()
    def place(a,dx,dy):
        o=np.zeros((176,256,4),int);h,w=160,208
        o[8+dy:8+dy+h-0,16+dx:16+dx+w][:]=a[:176-8-dy][:, :256-16-dx];return o
    # canvas 256x176: ox 114, ground 156
    ks={"k0":place(g0,0,0),"k1":place(k2,0,1),"k2":place(k3,31,4),"k3":place(k1,31,4)}
    for n,a in ks.items():Image.fromarray(a.astype("uint8")).save(n+".png")
