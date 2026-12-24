import colorsys, glob, os
from PIL import Image
S='/tmp/claude-0/s/807719754951/scratchpad/r5marshal/t1s/'
STILL=Image.open(S+'side256.png').convert('RGBA')
def lum(c): return .299*c[0]+.587*c[1]+.114*c[2]
def kind(c):
    h,s,v=colorsys.rgb_to_hsv(*[a/255 for a in c[:3]])
    if v<0.17: return 'k'
    if 0.03<h<0.06 and s<0.75 and v<0.75: return 'g'
    if (h<0.05 or h>0.92) and s>0.45: return 'r'
    if 0.05<=h<0.17 and s>0.38: return 'g'
    return 's'
PAL={}
for p in STILL.get_flattened_data():
    if p[3]>128: PAL.setdefault(kind(p),{}).setdefault(p[:3],0); PAL[kind(p)][p[:3]]+=1
def reduce(k,n):
    # few hard tones: most used colours kept apart in brightness
    out=[]
    for c,_ in sorted(PAL[k].items(),key=lambda t:-t[1]):
        if all(sum((a-b)**2 for a,b in zip(c,o))>12**2 for o in out): out.append(c)
    return sorted(out[:n],key=lum)
RAMP={k:reduce(k,n) for k,n in (('k',4),('r',6),('g',7),('s',7))}
RAMP['r']=[c for c in RAMP['r'] if c!=(0xce,0x43,0x1d)]
RAMP['s']+=[c for c in ((0x8a,0x91,0x98),(0xa6,0xac,0xb2),(0xc4,0xc9,0xcd),(0xe6,0xe9,0xeb))]
def snap(im,gain=None):
    im=im.convert('RGBA'); p=im.load(); gain=gain or {}
    memo={}
    for y in range(im.height):
        for x in range(im.width):
            c=p[x,y]
            if c[3]<128: p[x,y]=(0,0,0,0); continue
            c=c[:3]
            if c not in memo:
                k=kind(c); g=gain.get(k,1); L=lum(c)*g
                if k=='s' or k=='k':
                    R=RAMP['k']+RAMP['s'] ; memo[c]=min(R,key=lambda o:abs(lum(o)-L))
                else: memo[c]=min(RAMP[k],key=lambda o:sum((a*g-b)**2 for a,b in zip(c,o)))
            p[x,y]=memo[c]+(255,)
    return im
def view(ims,z,out,cols=None,bg=(110,120,95),pad=4,box=None):
    if box: ims=[i.crop(box) for i in ims]
    w=max(i.width for i in ims)+pad; h=max(i.height for i in ims)+pad; cols=cols or len(ims); rows=-(-len(ims)//cols)
    o=Image.new('RGBA',(w*cols,h*rows),bg+(255,))
    for n,i in enumerate(ims): o.alpha_composite(i,((n%cols)*w,(n//cols)*h))
    o.resize((o.width*z,o.height*z),0).save(out)

def ink(im,K=(5,5,5,255)):
    """silhouette pixels that are dim greys / browns become the one black line"""
    p=im.load(); W,H=im.size; hit=[]
    for y in range(H):
        for x in range(W):
            if p[x,y][3] and any(not(0<=x+a<W and 0<=y+b<H) or p[x+a,y+b][3]==0 for a,b in((1,0),(-1,0),(0,1),(0,-1))):
                if lum(p[x,y])<(118 if kind(p[x,y])=='s' else 60): hit.append((x,y))
    for q in hit: p[q]=K
    return im
def despeck(im,n=6):
    from collections import deque
    p=im.load(); W,H=im.size; seen=set(); 
    for y in range(H):
        for x in range(W):
            if p[x,y][3] and (x,y) not in seen:
                q=deque([(x,y)]); seen.add((x,y)); c=[(x,y)]
                while q:
                    a,b=q.popleft()
                    for i in(-1,0,1):
                        for j in(-1,0,1):
                            t=(a+i,b+j)
                            if 0<=t[0]<W and 0<=t[1]<H and t not in seen and p[t][3]: seen.add(t);q.append(t);c.append(t)
                if len(c)<=n:
                    for t in c: p[t]=(0,0,0,0)
    return im
N4=((1,0),(-1,0),(0,1),(0,-1)); N8=N4+((1,1),(1,-1),(-1,1),(-1,-1))
def tidy(im):
    """no soft halo outside the black line; no brown specks inside steel or red"""
    p=im.load(); W,H=im.size
    g=lambda x,y: p[x,y] if 0<=x<W and 0<=y<H else (0,0,0,0)
    for _ in range(2):
        kill=[]
        for y in range(H):
            for x in range(W):
                c=p[x,y]
                if not c[3] or kind(c)!='s' or lum(c)>150: continue
                o=[g(x+a,y+b) for a,b in N4]
                if sum(q[3]==0 for q in o)>=2 and any(q[3] and lum(q)<25 for q in o) and not any(q[3] and lum(q)>=40 for q in o): kill.append((x,y))
        for q in kill: p[q]=(0,0,0,0)
    fix={}
    for y in range(H):
        for x in range(W):
            c=p[x,y][:3]
            if not p[x,y][3]: continue
            if c==(0x2b,0x10,0x0a): fix[x,y]=(0x14,0x14,0x16,255)
            elif c in((0x6b,0x3a,0x16),(0xa0,0x5a,0x2e)):
                n=[g(x+a,y+b) for a,b in N8]; go=sum(1 for q in n if q[3] and kind(q)=='g')
                if go==0: fix[x,y]=(0x65,0x0b,0x19,255) if sum(1 for q in n if q[3] and kind(q)=='r')>=3 else (0x14,0x14,0x16,255)
    for q,c in fix.items(): p[q]=c
    return im

def fillholes(im,n=8):
    p=im.load(); W,H=im.size; seen=set()
    for y in range(1,H-1):
        for x in range(1,W-1):
            if p[x,y][3] or (x,y) in seen: continue
            q=[(x,y)]; c=[]; seen.add((x,y)); big=False
            while q:
                t=q.pop(); c.append(t)
                if len(c)>n: big=True
                for a,b in N4:
                    u=(t[0]+a,t[1]+b)
                    if 0<=u[0]<W and 0<=u[1]<H and u not in seen and not p[u][3]: seen.add(u); q.append(u)
            if not big:
                for t in c:
                    nb=[p[t[0]+a,t[1]+b] for a,b in N8 if 0<=t[0]+a<W and 0<=t[1]+b<H and p[t[0]+a,t[1]+b][3]]
                    p[t]=max(nb,key=lum) if nb else (0,0,0,0)
    return im
