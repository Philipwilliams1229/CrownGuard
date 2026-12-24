import sys;sys.dont_write_bytecode=True
import json;from pathlib import Path
import math;import kingkit as KIT;import snap2 as S;from pal import *;import fb
STILL,_=load('in3.png');SW=fb.SW;W,H=136,124;PADX,PADY=6,2
src=open('parts.py').read();calls=[];exec(src.split('for y in range(65')[0],{'put':lambda x,y,r:calls.append((x,y,r))})
sh=lambda c:{(c[0]+i+13,c[1]+j-4) for j,r in enumerate(c[2]) for i,ch in enumerate(r) if ch not in '._'}   # work canvas -> in3
ARM,POM,UP,LO=[sh(c) for c in calls[3:7]]
body={q:c for q,c in STILL.items() if q not in SW}
near={q for q in body if 62<=q[1]<=73 and 55<=q[0]<=74}
LOWARM={q for q in (near|ARM|POM|UP|LO) if q in STILL and q[1]>=67}
def mantle_end(g,y):
    xs=[x for x in range(20,54) if g.get((x,y)) in tuple('PQRS')];return max(xs) if xs else None
UPPER={(x,y):c for (x,y),c in body.items() if y<=66 and x>(mantle_end(body,y) or 0)}
D=[None,(0,-1),(0,-1),(-1,-2),(-1,-2),(-2,-2),(-2,-1),(-2,0),(-2,0),(-2,-1),(-1,-2),(-1,-2),(0,-2),(1,-1),(2,0),(1,0),(0,0)]
START=7                       # his RIGHT (near) foot lands on this generated frame: it is delivered first, his left lands at frame 7-8
c16=lambda v:math.cos(2*math.pi*v/16)
rnd=lambda v:int(math.floor(v+.5))
def beat(n):
    """the body's part in the step, all in whole px"""
    ty=D[n][1]                                    # chest: up over the planted foot, 2 px down as a foot lands
    hy=D[(n-2)%16+1][1]                           # head: the same, a frame late
    tx=[None,0,0,0,-1,-1,-1,-1,-1,-1,-1,0,0,1,1,1,0][n]
    near=rnd(-.4-1.3*c16(n-7.5))                  # near shoulder: back (left) as the near leg is in front, and the reverse
    far=rnd(1.0*c16(n-7.5))                       # far shoulder: against it
    tip=1.45*math.cos(2*math.pi*(n-9.5)/8)        # sword tip: nods forward after each landing, hangs back on the rise
    return tx,ty,hy,near,far,tip
# --- his own upper body in layers (in3 cells)
HX,HY=61,28   # parts.json 'at' + where king-3 sits on in3
HEAD={(x+HX,y+HY) for (x,y) in load('side-head.png')[0]}
HEAD={q for q in HEAD if q in UPPER}
def nearcell(q):
    x,y=q;x+=6;y+=2
    if (x-6,y-2) in HEAD:return 0
    if 38<=y<=51:return x<=69
    if y<=55:return x<=67
    if y<=58:return x<=64
    return 0
def armcell(q):
    x,y=q[0]+6,q[1]+2;return 59<=y<=62 and x<=65
def farcell(q):
    x,y=q[0]+6,q[1]+2;return 38<=y<=60 and x>=82 and q not in HEAD
NEAR={q for q in UPPER if nearcell(q)};ARMU={q for q in UPPER if armcell(q)};FAR={q for q in UPPER if farcell(q)}
CHEST={q:c for q,c in UPPER.items() if q not in NEAR and q not in ARMU and q not in FAR and q not in HEAD}
def upper(n):
    tx,ty,hy,near,far,tip=beat(n);o={}
    for x,y in HEAD:                                          # dark under the head, for when it lags
        if y>=44 and 64<=x<=74:o[x+tx,y+ty]='k'
    for x,y in NEAR|ARMU|FAR:                                  # dark behind the shoulders, where one slides off
        if (x+near,y) in UPPER and (x-1,y) in UPPER and (x+1,y) in UPPER and (x+far,y) in UPPER:o[x+tx,y+ty]='k'
    for (x,y),c in CHEST.items():o[x+tx,y+ty]=c
    for x,y in FAR:o[x+tx+far,y+ty]=UPPER[x,y]
    half=rnd(near/2)
    for x,y in ARMU:o[x+tx+half,y+ty]=UPPER[x,y]
    for x,y in NEAR:o[x+tx+near,y+ty]=UPPER[x,y]
    h=HEART[(n//2)%4]
    for j,r in enumerate(h):
        for i,c in enumerate(r):
            if c!='.':o[66+i+tx,52+j+ty]=c
    for x,y in HEAD:o[x+tx,y+hy]=UPPER[x,y]
    return o
LET={KIT.hx('0a7f7c'):'v',KIT.hx('00c6b3'):'u',KIT.hx('2cf0e6'):'t',KIT.hx('e8ffff'):'o'}
def sword(n):
    tip=beat(n)[5];lag=lambda y:rnd(tip*max(0,(60-y))/56);st={}
    for (x,y),c in SW.items():
        if c not in 'otuv':st[x+(lag(y) if y<60 else 0),y]=c
    edge={}
    for y in range(4,60):
        xs=[x for x,Y in st if Y==y]
        if xs:edge[y]=max(xs)+1
    o={q:LET[c] for q,c in KIT.flame(edge,((n-START)%16)/2).items()}
    o.update(st);return o
# --- the far side of the mantle: one whole piece, hung behind the leg
RM15,_=S.snap2('m2/15.png');RM={}
for y in range(79,109):
    xs=[x for x in range(82,110) if RM15.get((x,y),'.') in 'PQRS'] if y<104 else [x for x in range(82,110) if (x,y) in RM15]
    if xs:
        a=min(xs);b=a
        while b<112 and any((b+i,y) in RM15 for i in(1,2,3,4,5,6,7)):b+=1
        RM[y]=(a,b,{x:RM15[x,y] for x in range(a,b+1) if (x,y) in RM15})
HEM={10:(-6,-2),11:(-3,-2),12:(-1,-2),13:(0,-1)}
def mantle(o,n):
    if n not in HEM:return
    hx_,hy_=HEM[n];tx,ty=beat(n)[:2]
    for q in [q for q,c in o.items() if q[0]>=74 and q[1]>=76 and (c in 'PQRS' or q[1]>=94 and q[0]>=78 and c in 'ghcKk5' and any(o.get((q[0]+i,q[1]+j)) in tuple('PQRSgh') for i in range(-4,5) for j in(-2,-1,0,1,2)))]:o.pop(q)
    arm={(x+tx,y+ty) for x,y in LOWARM}
    leg={}
    for Y in range(80,103):
        xs=[x for x,yy in o if yy==Y and (x,yy) not in arm];leg[Y]=max(xs) if xs else 0
    base={}
    for y,(a,b,row) in RM.items():
        base[y+hy_]=b+hx_
    # the knee pushes the cloth out: one smooth swell, never a step
    need={Y:max(0,leg[Y]+2-base[Y]) for Y in leg if Y in base and Y<=99};top=0;ky=[Y for Y in need if need[Y]==top];ky=sum(ky)/len(ky)
    for y,(a,b,row) in sorted(RM.items()):
        Y=y+hy_;w=.5+.5*math.cos(math.pi*min(1,abs(Y-ky)/(20 if Y>ky else 16)));shift=base[Y]-b+rnd(top*w)
        for x,c in (row if n>10 or Y>86 else {x:"K" for x in row} if Y==86 else {}).items():
            q=(x+shift,Y);old=o.get(q)
            if old is None or c in 'PQR' and q not in arm and old in 'kK' and not any(o.get((q[0]+i,q[1]+j),'.') in '12345abc' for i in(-1,0,1) for j in(-1,0,1)):o[q]=c
        if Y<103:
            lo=min((x for x,yy in o if yy==Y and x>=72),default=0)
            for x in range(max(lo,74),a+shift):o.setdefault((x,Y),'k')
# --- the near boot lands and stands on the ground row (canvas row 119): spare shin rows come out
CUT={7:(1,68,82),8:(2,67,81),9:(1,63,77),10:(1,62,75),11:(1,60,73),12:(1,58,71),13:(1,56,69)}
def ground(o,n):
    if n not in CUT:return
    k,a,b=CUT[n];r=103
    col={(x,y):c for (x,y),c in o.items() if a<=x<=b and y>=r}
    for q in col:o.pop(q)
    for (x,y),c in col.items():
        if y>=r+k and y-k<=117:o[x,y-k]=c
HEART=[["..KKKKtK..",".KKtKttKK.","KKKtttotKK","KutttootuK","KKutooutKK"],["..KKKtKK..",".KKKttKtK.","KKtKtottKK","KuttootttK","KKutooutKK"],["..KKtKKK..",".KtKttKKK.","KKtttotKtK","KuttoottuK","KKutootuKK"],["..KKKKKt..",".KKKtKtKK.","KKKttottKK","KtutootutK","KKtuootuKK"]]
def frame(n):
    g,_=S.snap2(f'm2/{n:02d}.png');dx,dy=D[n];tx,ty=beat(n)[:2];o={}
    for (x,y),c in g.items():
        if c in 'otuv':continue
        r=y-dy
        if r<=66:
            e=mantle_end(g,y)
            if e and x<=e and y>=50:o[x,y]=c
        else:o[x,y]=c
    for y in range(50,66+dy+1):
        e=mantle_end(g,y)
        if e:
            for x in range(e+1,60):o.setdefault((x,y),'k')
    for x,y in LOWARM:   # the generated hands go; his own are laid on after
        q=(x+dx,y+dy)
        if q in o:o[q]=None
    gone=[q for q,c in o.items() if c is None]
    for q in gone:
        x,y=q;right=any(o.get((x+i,y),0)==0 for i in(1,2)) and x>70
        if right:o.pop(q)
        else:o[q]='k'
    up=upper(n)
    for (x,y),c in list(o.items()):   # nothing of the filled dark may stick out right of the arm
        if y<=66+ty and x>60 and (x,y) not in up:o.pop((x,y))
    for (x,y) in list(up):
        for q in ((x+1,y),(x+2,y)):
            if 40<=q[1]<=62 and 48<=q[0]<=80 and q not in up and any((q[0]+i,q[1]) in up for i in(1,2)) and any((q[0],q[1]-j) in up for j in(1,2,3)):up[q]='K'
    o.update(up)
    for (x,y),c in sword(n).items():o[x+tx,y+ty]=c
    for q in LOWARM:o[q[0]+tx,q[1]+ty]=STILL[q]
    mantle(o,n);ground(o,n)
    # specks: pale dots in the tabard and its tip
    for (x,y),c in list(o.items()):
        if c in 'ABCD12' and y>86:
            nb=[o.get((x+i,y+j)) for i in(-1,0,1) for j in(-1,0,1) if i or j]
            if sum(b in tuple('ABCD12345') for b in nb if b)<2:o[x,y]=next((b for b in nb if b and b in 'XYkKPQR'),'k')
    for _ in range(2):   # pale specks hanging off the outline
        for (x,y),c in list(o.items()):
            if c in 'ABCD1234' and y>54 and sum((x+i,y+j) not in o for i in(-1,0,1) for j in(-1,0,1))>=4:o.pop((x,y))
    # loose bits: keep the one body
    seen=set();best=set()
    for q in o:
        if q in seen:continue
        st=[q];comp={q};seen.add(q)
        while st:
            a,b=st.pop()
            for i in(-1,0,1):
                for j in(-1,0,1):
                    z=(a+i,b+j)
                    if z in o and z not in seen:seen.add(z);comp.add(z);st.append(z)
        if len(comp)>len(best):best=comp
    return {(x+PADX,y+PADY):c for (x,y),c in o.items() if (x,y) in best or c in 'otuv'}
if __name__=='__main__':
    out=Path(__file__).resolve().parents[1]/'south-east' if 'src-side' in str(Path(__file__).resolve()) else Path('w')
    out.mkdir(exist_ok=True,parents=True);F=[]
    for n in range(16):
        f=out/(f'frame_{n:03d}.png' if out.name!='w' else f'{n:02d}.png');save(frame((n+START-1)%16+1),(W,H),f);F.append(Image.open(f).convert('RGBA'))
    def on(z,I):
        g=Image.new('RGBA',(W*len(I),H),(127,174,85,255))
        for i,m in enumerate(I):g.alpha_composite(m,(i*W,0))
        return g.resize((g.width*z,g.height*z),0)
    if out.name!='w':
        d=Path(__file__).parent
        top,bot=on(3,F[:8]),on(3,F[8:]);s=Image.new('RGBA',(top.width,top.height*2));s.paste(top,(0,0));s.paste(bot,(0,top.height));s.save(d/'strip.png')
        G=[on(3,[f]).convert('RGB') for f in F];G[0].save(d/'walk.gif',save_all=True,append_images=G[1:],duration=[90,90,80,90,90,90,80,90]*2,loop=0)
        json.dump({'ox':70,'oy':119,'ms':1400},open(out/'anchor.json','w'))
