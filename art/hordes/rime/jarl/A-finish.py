# How A.png was finished from A-try5 + A-try7 (record only; needs the axe mask m3.png)
from PIL import Image
import sys
R='/home/user/CrownGuard/art/hordes/rime/jarl/'
a=Image.open(R+'A-try5.png').convert('RGBA');p=a.load()
if len(sys.argv)>1:
    b=Image.open(R+sys.argv[1]).convert('RGBA');a.paste(b,(0,0),Image.open('m3.png').convert('L'))
h=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))+(255,)
T,D,DD,C,CS,L=map(h,('2b7476','25565b','1c3c41','f4eadc','d7ccbb','3d8f8c'))
gold=lambda c:c[0]>c[2]+45 and c[0]>130 and c[1]<190
# clean cloth: clear scratches under the saddle, two broad hard folds
for y in range(105,128):
    l=round(61.6-(y-104)*.31); r=round(94-(y-104)*.21)
    for x in range(l,r+1):
        c=p[x,y]
        if y<112 and 80<=x<=93: continue      # the boot and its outline
        if y>=126 and gold(c): continue
        if y>=126 and c[0]>120: continue
        if gold(c) and (x<=l+1 or x>=r-1): continue
        t=T
        if y<107+(x%5==0): t=D
        f1=72; f2=84
        if y<122 and f1<=x<f1+2: t=D
        if y<119 and f2<=x<f2+2: t=D
        if x==l+1 : t=L if y>108 else D
        if x>=r-1: t=D
        p[x,y]=t
# neat checker: quad TL TR BL BR
TL,TR,BL,BR=(56,129),(90,132),(54,135),(89,142)
N=10
for y in range(126,144):
    for x in range(52,93):
        # invert the bilinear quad
        best=None
        u=v=.5
        for _ in range(8):
            X=(1-v)*((1-u)*TL[0]+u*TR[0])+v*((1-u)*BL[0]+u*BR[0])
            Y=(1-v)*((1-u)*TL[1]+u*TR[1])+v*((1-u)*BL[1]+u*BR[1])
            u+=(x-X)/35; v+=(y-Y-(x-X)*.14)/7
        if -.03<=u<=1.03 and -.08<=v<1.0:
            c=p[x,y]
            if gold(c) and v>.9: continue
            i=int(max(0,min(.999,u))*N); j=int(max(0,min(.999,v))*2)
            on=(i+j)%2==0
            p[x,y]=(C if i<N*.75 else CS) if on else (T if i<N*.75 else D)
# pinholes
seen=set()
for y in range(240):
    for x in range(240):
        if p[x,y][3] or (x,y) in seen: continue
        st=[(x,y)];seen.add((x,y));g=[]
        while st:
            q=st.pop();g.append(q)
            for d in((1,0),(-1,0),(0,1),(0,-1)):
                n=(q[0]+d[0],q[1]+d[1])
                if 0<=n[0]<240 and 0<=n[1]<240 and n not in seen and not p[n][3]: seen.add(n);st.append(n)
        if len(g)<14:
            eye=130<x<150 and 100<y<118
            print('hole',g,eye)
            for q in g:p[q]=h('bfe6f2') if eye else h('11151f')
# loose specks
seen=set()
for y in range(240):
    for x in range(240):
        if p[x,y][3]==0 or (x,y) in seen: continue
        st=[(x,y)];seen.add((x,y));g=[]
        while st:
            q=st.pop();g.append(q)
            for dx in(-1,0,1):
                for dy in(-1,0,1):
                    n=(q[0]+dx,q[1]+dy)
                    if 0<=n[0]<240 and 0<=n[1]<240 and n not in seen and p[n][3]: seen.add(n);st.append(n)
        if len(g)<40:
            print('speck',g[0],len(g))
            for q in g:p[q]=(0,0,0,0)
print('semi',sum(1 for c in a.getdata() if 0<c[3]<255))
a.save(R+'A.png')
# the far front leg was near black: give it dark-brown locks and pale toes
def edge(x,y): return any(p[x+d,y+e][3]==0 for d,e in((1,0),(-1,0),(0,1),(0,-1)))
B1,B2,B3=h('3a2925'),h('4c2f25'),h('241a1d')
for y in range(176,206):
    for x in range(109,125):
        c=p[x,y]
        if c[3] and not edge(x,y) and sum(c[:3])<110:
            # stop at the near leg: keep two dark px beside its brown
            if any(sum(p[min(239,x+k),y][:3])>150 and p[min(239,x+k),y][3] for k in(1,2)): continue
            k=(x*3+(y//5)*2)%7
            p[x,y]=B2 if k in(1,2) and y%5<4 else B3 if k==5 else B1
for x0 in(113,117):
    for y in range(200,204):
        for x in range(x0,x0+3):
            if p[x,y][3] and not edge(x,y): p[x,y]=h('d7bfa0') if y<202 else h('a88868')
for y in range(240):
    for x in range(1,239):
        c=p[x,y]
        if c[3] and edge(x,y) and max(c[:3])-min(c[:3])<22 and 120<sum(c[:3])/3<215 and not(125<x<165 and y<50): p[x,y]=h('11151f')
a.save(R+'A.png')
