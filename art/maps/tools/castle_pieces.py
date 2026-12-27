"""castle_pieces.py : PixelLab's castle pictures (art/maps/greenwood/round2/castle/raw) cut into the pieces concept/castle-r3.js stands on the board, with pieces.json (width, height, middle of the body).
Walls: each is one PixelLab wall (field side, battlements, walk, inner wall) joined to the courtyard of another, all brought to one set of columns: the walk starts at art px 54 (board x 767), the court at 146 (813)."""
from PIL import Image
import numpy as np, json, os
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../greenwood/round2/castle/'); R=A+'raw/'
L=lambda f:Image.open(R+f+'.png').convert('RGBA')
m={}
def out(n,i,cx=None):
    i=i.crop(i.getbbox()) if cx is None else i
    a=np.array(i)[...,3]; row=a[int(i.height*.55)]>99; x=np.flatnonzero(row)
    i.save(A+n+'.png'); m[n]=[i.width,i.height,float((x.min()+x.max()+1)/2) if cx is None else cx]
P=dict(turret0='c4_turret_1/2',turret1='c4_turret_1/0',turret2='c4_turret2_1/2',turret3='c4_turret2_1/0',house0='c4_house_1/2',house1='c4_house_1/1',house2='c4_house_1/0',house3='c4_house_1/3',
 town0='c5_town_1/0',town1='c5_town_1/1',town2='c5_town_1/3',cham0='c5_town_2/0',cham1='c5_town_2/2',cham2='c5_town_2/3',hall='c5_hall_1/0',keep='c5_keepr/0',
 gateN='c10_g_1/0',gateS='c10_g_2/0',wall0='c10_w_1/0',wall1='c10_w_2/0',wall2='c10_w_3/0')
for n,f in P.items():
    if os.path.exists(R+f+'.png'): out(n,L(f))
def green(a): r,g,b=[a[...,k].astype(int) for k in range(3)]; return (g>r*1.12)&(g>b*1.35)&(g>88)
def flood(a):
    """the grass joined to the picture's left edge (its flowers with it)"""
    G=green(a); h,w=G.shape; S=np.zeros_like(G); st=[(y,0) for y in range(h) if G[y,0]]
    while st:
        y,x=st.pop()
        if y<0 or x<0 or y>=h or x>=w or S[y,x] or not G[y,x]: continue
        S[y,x]=1; st+= [(y+1,x),(y-1,x),(y,x+1),(y,x-1)]
    return S
def tidy(o,least=60):
    """little scraps that no longer touch the wall"""
    a=o[...,3]>0; h,w=a.shape; seen=np.zeros_like(a)
    for y0 in range(h):
        for x0 in range(20):
            if not a[y0,x0] or seen[y0,x0]: continue
            st=[(y0,x0)]; seen[y0,x0]=1; c=[]; big=False
            while st:
                y,x=st.pop(); c.append((y,x))
                if len(c)>1500: big=True
                for v,u in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                    if 0<=v<h and 0<=u<w and a[v,u] and not seen[v,u]: seen[v,u]=1; st.append((v,u))
            if not big:
                for y,x in c: o[y,x,3]=0
def wall(n,f,shift,court,cs,gain=1.0,edge=0):
    s=np.array(L(f)); c=np.array(L(court)); o=np.zeros((256,214,4),np.uint8)       # column 14 = board x 740
    g=flood(s); s[g,3]=0
    for x in range(200):
        X=x+shift+14
        if 0<=X<160 and x>=0: o[:,X]=s[:,x]
    k=146+14
    o[:,k:214]=c[:,146+cs:146+cs+54]
    q=o[:,k:214,:3].astype(float); r,g,b=q[...,0],q[...,1],q[...,2]; neon=(g>r*1.25)&(g>b*1.6)       # the courtyards' lawns in the meadow's own greens
    l=np.clip(g/190,0,1.15); q[neon]=np.stack([l*l*70+l*46,l*150+l*l*30,l*30+l*l*26+8],-1)[neon]; o[:,k:214,:3]=np.clip(q,0,255)
    v=o[...,:3].astype(float)*np.array([gain]*3); 
    mask=np.zeros((256,214),bool); mask[:,:k]=1
    o[...,:3]=np.where(mask[...,None],np.clip(v,0,255),o[...,:3]).astype(np.uint8)
    o[:,:edge,3]=0; tidy(o); out(n,Image.fromarray(o),14.0)
wall('run0','c9_run_3/0',-18,'c9_run_1/0',0,edge=16)
wall('run1','c9_run_2/0',-1,'c6_run_2/0',0,edge=14)
wall('run2','c5_run_1/0',-14,'c6_run_1/0',0,edge=20)
wall('run3','c9_run_3/0',-18,'c6_run_3/0',0,edge=16)
def sand(a,box,lo=1.0):
    """the odd orange stone brought back to the wall's own sand"""
    x0,y0,x1,y1=box; v=a[y0:y1,x0:x1,:3].astype(float); r,g,b=v[...,0],v[...,1],v[...,2]; l=(r*.3+g*.59+b*.11)
    o=(r-b>62)&(r>g*1.12)&(l>70); t=np.stack([l*1.13,l*.985,l*.76],-1); v[o]=np.clip(t[o],0,255); a[y0:y1,x0:x1,:3]=v
def gate():
    """the gatehouse: PixelLab's arch cut from its picture's own ground, its terrace carried on to the inner wall, the painted flames put out (they burn live)"""
    s=np.array(L('c8_gate_1/0')); W=214; o=np.zeros((240,W,4),np.uint8); o[:,:200]=s
    r1=np.array(Image.open(A+'run1.png'))
    for y in range(240):                                  # the terrace, right of the gate's corner, with the wall's own merlons down its edge
        if y>=72: o[y,178:W]=r1[(y+4)%250,54:54+W-178]
        else: o[y,200:W]=r1[(y+4)%250,80:80+W-200]
    for y in range(72,240): o[y,178:180,:3]=(35,24,32)
    # the ground cut away: left of the arch only the cobbles stay
    r,g,b=[o[...,k].astype(int) for k in range(3)]; gr=(g>r*1.06)&(g>b*1.2)
    for y in range(240):
        for x in range(178):
            if x>=92 and y<112+max(0,(x-92))*1.25: continue           # the wall above the threshold
            if x>=149 and y<196+(x-150)*.7: continue                   # its right-hand pier
            u=(x-100)/50; cob=y>112 and y<206 and not gr[y,x]
            if x>=163 and y<232 and not (g[y,x]>95 and gr[y,x]): continue   # the ivy at its corner
            if not cob: o[y,x,3]=0
    # the road's own dirt between the scattered setts goes too, so the setts sink into the board's road
    v=o[...,:3].astype(int); dirt=(v[...,0]-v[...,2]>34)&(np.arange(214)[None,:]<96)&(np.arange(240)[:,None]>104); o[dirt,3]=0
    o[:92+20,:92,3]=0
    a=o[...,3]>0; seen=np.zeros_like(a)                    # crumbs of its dirt between the outermost setts
    for y0 in range(104,212):
        for x0 in range(0,96):
            if a[y0,x0] and not seen[y0,x0]:
                st=[(y0,x0)]; seen[y0,x0]=1; c=[]
                while st:
                    y,x=st.pop(); c.append((y,x))
                    for v,u in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                        if 0<=v<240 and 0<=u<W and a[v,u] and not seen[v,u]: seen[v,u]=1; st.append((v,u))
                lum=np.mean([o[y,x,:3].astype(int).sum()/3 for y,x in c])
                if len(c)<26 or lum<72:
                    for y,x in c: o[y,x,3]=0
    keep=o[36:58,118:142].copy(); fl=o[138:170,138:166].copy(); sand(o,(92,0,214,240)); o[36:58,118:142]=keep; o[138:170,138:166]=fl
    q=o[138:170,146:166]; e=(q[...,0]>200)&(q[...,2]<110)&(q[...,1]>140); q[e,:3]=(214,190,142)     # the torch's painted glow on the stone
    f=(o[...,0]>190)&(o[...,0].astype(int)-o[...,2]>90); bx=np.zeros_like(f); bx[138:162,138:153]=1; f&=bx; o[f,:3]=(34,24,32); q=o[140:162,140:153]; pale=(q[...,:3].astype(int).sum(-1)>560); q[pale,:3]=(34,24,32)
    # the right-hand torch's bracket, turned about, on the left
    t=o[158:177,143:160].copy(); d=(t[...,:3].sum(-1)<330); t[~d]=0
    for y in range(t.shape[0]):
        for x in range(t.shape[1]):
            if t[y,x,3] and 0<=79+x<95: o[72+y,79+x]=t[y,x]
    out('gate',Image.fromarray(o),0.0)
gate()
json.dump(m,open(A+'pieces.json','w')); print(m)
