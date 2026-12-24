from pole import *; import math, statistics as st
from stills import TOW, tower
SO=Image.open('south.png').convert('RGBA'); NO=Image.open('north.png').convert('RGBA')
HP={'side':(105,125),'front':(107,125),'back':(113,126)}
BAN={'side':(STILL,(82,81,108,130),90,(99,102),142),'front':(SO,(113,82,140,130),90,(123,127),141),'back':(NO,(88,85,118,131),95,(103,107),132)}
BANOLD=BAN
def banner(view,ph,amp=2):
    src,(x0,y0,x1,y1),top,(px0,px1),py=BAN[view]
    o=Image.new('RGBA',(256,256)); q=o.load(); s=src.load()
    ref={x:s[x,py-6 if view!='back' else 140] for x in range(px0,px1)}
    if view=='front': ref=dict(zip(range(123,127),((5,5,5,255),(0xa0,0x5a,0x2e,255),(0x6b,0x3a,0x16,255),(5,5,5,255))))
    for y in range(top+8,py):
        for x in range(px0,px1):
            c=s[x,y] if y>=y1 and view!='front' else ref[x]
            q[x,y]=c if c[3] else ref[x]
    hx0,hy=HP[view]
    for y in range(y0,y1):
        t=max(0,(y-top-5)/(y1-top-5)); d=round(amp*t*math.sin(ph-1.6*t)) if y>top+5 else 0
        for x in range(x0,x1):
            c=s[x,y]
            if not c[3]: continue
            if view=='side' and x>=hx0-1 and y>=hy-1: continue
            if view=='back' and x>=hx0 and y>=hy-1: continue
            if view=='front' and x<=122 and y>=hy-1: continue
            if y>top+25 and px0<=x<px1 and kind(c)=='g': continue
            if y>y1-14 and kind(c)=='k' and px0<=x<px1 and lum(c)<20 and not any(kind(s[x+a,y+b])=='r' and s[x+a,y+b][3] for a,b in N8): continue
            q[x+d,y]=c
    return o
STOW=[(x-111,y-152,STILL.getpixel((x,y))) for y in range(152,166) for x in range(111,121) if kind(STILL.getpixel((x,y)))=='g']
def fixtower(im,view,hp):
    p=im.load(); hx,hy=hp; bx={'side':(hx+0,hx+22),'front':(hx-5,hx+19)}[view]; by=(hy+27,hy+44) if view=='side' else (hy+27,hy+45)
    G=[(x,y) for y in range(*by) for x in range(*bx) if p[x,y][3] and kind(p[x,y])=='g' and lum(p[x,y])>100]
    G=[q for q in G if sum(1 for a in range(-4,5) for b in range(-4,5) if (q[0]+a,q[1]+b) in set(G))>=14] if G else G
    # biggest clump
    S=set(G); best=[]
    while S:
        q=[S.pop()]; c=q[:]
        while q:
            a,b=q.pop()
            for i in(-1,0,1):
                for j in(-1,0,1):
                    t=(a+i,b+j)
                    if t in S: S.remove(t); q.append(t); c.append(t)
        if len(c)>len(best): best=c
    if len(best)<25: return None
    x0=min(a for a,b in best);x1=max(a for a,b in best);y0=min(b for a,b in best);y1=max(b for a,b in best)
    for y in range(y0-1,y1+2):
        for x in range(x0-1,x1+2):
            if p[x,y][3] and (kind(p[x,y])in'gsk'): 
                n=[p[x+a,y+b] for a,b in N8 if kind(p[x+a,y+b])=='r' and p[x+a,y+b][3]]
                if (x,y) in best or len(n)>=2: p[x,y]=(0xb9,0x18,0x26,255)
    cx=(x0+x1)/2
    if view=='side':
        w=max(a for a,b,c in STOW); ox=round(cx-w/2)
        for a,b,c in STOW: p[ox+a,y0+b]=c
    else: tower(im,round(cx-3.5),y0)
    return x0,y0,x1,y1
def stump(im,cx):
    p=im.load()
    for y in range(172,226):
        x=cx-7
        while x<=cx+6:
            if not p[x,y][3]: x+=1; continue
            a=x
            while p[a-1,y][3]: a-=1
            b=x
            while p[b+1,y][3]: b+=1
            run=[p[i,y] for i in range(a,b+1)]
            if b-a<=5 and abs((a+b)/2-cx)<=4 and sum(1 for c in run if lum(c)>60)<=1:
                for i in range(a,b+1): p[i,y]=(0,0,0,0)
            x=b+1
    return im
def do(f,view,ph,sway=True,tow=True,amp=2):
    im=base(f)
    s,x,y=find(im,HEAD[view],HP[view]); dx,dy=x-HP[view][0],y-HP[view][1]
    p=im.load()
    if sway:
        if view=='side':
            xs=[a for b in range(y+4,y+12) for a in range(x-12,x-1) if p[a,b][3] and kind(p[a,b])=='g' and lum(p[a,b])<125]
            if xs: dx=round(st.median(xs))-100
            for b in range(0,y+12):
                for a in range(0,x-1): 
                    if a<x-1: p[a,b]=(0,0,0,0)
            for b in range(0,y-3):
                for a in range(x-1,x+30): p[a,b]=(0,0,0,0)
        if view=='front':
            for b in range(0,y+13):
                for a in range(256):
                    c=p[a,b]
                    if c[3] and (b<y+8 or not(x<=a<x+15) and kind(c)!='r'): p[a,b]=(0,0,0,0)
        if view=='back':
            xs=[a for b in range(y+8,y+30) for a in range(x-14,x-2) if p[a,b][3] and kind(p[a,b])=='g']
            if xs: dx=round(st.median(xs))-104
            for b in range(0,y+6):
                for a in range(256):
                    if not(y-1<=b and x<=a<x+15): p[a,b]=(0,0,0,0)
        ban=banner(view,ph,amp); lay=Image.new('RGBA',(256,256)); lay.alpha_composite(shift(ban,dx,dy)); 
        if view=='back': im.alpha_composite(lay)
        elif view=='front':
            fixtower(im,view,(x,y)); im,_=stamp(im,view,(x,y)); lay.alpha_composite(im); return despeck(lay,12),(s,x,y),None
        else: lay.alpha_composite(im); im=lay
    if tow and view!='back': t=fixtower(im,view,(x,y))
    else: t=None
    im,_=stamp(im,view,(x,y))
    if view=='side': im=stump(polecut(im),dx+100)
    return despeck(im,12),(s,x,y),t
def ground(im,to=220):
    b=im.getbbox()[3]; return shift(im,0,to-b),to-b
def save(fr,d):
    os.makedirs(d,exist_ok=True)
    for o in glob.glob(d+'/*.png'): os.remove(o)
    for i,f in enumerate(fr): f.save(f'{d}/frame_{i:03d}.png')
