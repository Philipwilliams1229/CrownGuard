from v import *
from t3 import TAN,MAU,INK,INK2,noise
import math
SMA=[(50,40,71),(93,67,94),(116,86,106),(147,115,122),(183,150,143),(203,171,159),(217,187,171),(239,218,202)]
def oval(im,poly_rows,tone,ramp_at):
    p=im.load()
    for y,(a,b) in poly_rows.items():
        for x in range(a,b+1):
            k=tone(x,y,a,b);r=ramp_at(x,y);p[x,y]=r[max(0,min(7,round(k)))]+(255,)
def ring(im,c=INK):
    q=im.copy().load();p=im.load()
    for y in range(1,im.height-1):
        for x in range(1,im.width-1):
            if not q[x,y][3] and any(q[x+a,y+b][3] for a,b in((1,0),(-1,0),(0,1),(0,-1))): p[x,y]=c+(255,)
def seg(R,light,seed,mix):
    """one folded finger: round block, lit at its top left, shadow underneath"""
    im=Image.new('RGBA',(44,36));ys=sorted(R);n=len(ys)-1
    def tone(x,y,a,b):
        t=(y-ys[0])/n;v=(x-a)/max(1,b-a)
        k=light-1.0*(t<.08)+1.3*math.exp(-((t-.24)/.17)**2-((v-.36)/.33)**2)-3.4*max(0,t-.45)**1.15*1.5-1.7*max(0,v-.6)/.4-.5*(v<.1)
        return k+(noise(x/1.4,y/1.8,seed)-.5)*2.6
    oval(im,R,tone,lambda x,y:mix[0] if noise(x/2.2,y/2.4,seed+4)>.42 else mix[1]);return im
def block(x0,x1,y0,y1,rt=1,rb=2):
    R={}
    for y in range(y0,y1+1):
        i=max(rt-(y-y0),rb-(y1-y),0);R[y]=(x0+i,x1-i)
    return R
# ---- the big fist: 44 x 36 stamp; wrist centre column 19, top row 0 = the row under the wrist crease
def big(v=1):
    S=Image.new('RGBA',(44,36))
    # heel of the hand, seen over the folded fingers
    H={0:(9,29),1:(8,30),2:(7,31),3:(6,32),4:(6,32),5:(5,32),6:(4,32),7:(4,32),8:(4,31)}
    h=Image.new('RGBA',S.size)
    oval(h,H,lambda x,y,a,b:5.4-(y>4)*(y-4)*.7-2.4*max(0,(x-a)/(b-a)-.6)-1.2*((x-a)<2)+(noise(x/1.8,y/2,3)-.5)*2.2-(1.3 if (x*2+ (y*(x-19))//7)%9==0 else 0),lambda x,y:TAN if noise(x/3,y/3,8)>.45 else MAU)
    ring(h);S.alpha_composite(h)
    for x in range(10,29): S.putpixel((x,-0),S.getpixel((x,0)))
    F=[(4,9,8,20),(11,16,6,21),(18,23,6,21),(25,30,7,21)]
    for i,(a,b,c,d) in enumerate(F):
        f=seg(block(a,b,c,d,2,1),[5.9,6.4,6.0,4.9][i],30+i*7,(MAU,TAN));ring(f);S.alpha_composite(f)
    if v:
        # thumb laid across from the body side over the first finger
        T={3:(31,33),4:(30,34),5:(29,35),6:(28,35),7:(26,35),8:(24,34),9:(23,34),10:(23,33),11:(23,31),12:(24,28)}
        t=Image.new('RGBA',S.size)
        oval(t,T,lambda x,y,a,b:6.6-(y-4-(34-x)*.42)*1.0-(x>32)*1.4+(noise(x/1.4,y/1.6,77)-.5)*2.4,lambda x,y:MAU if noise(x/3,y/3,12)>.4 else TAN)
        ring(t);S.alpha_composite(t)
    # folds near the back of the hand are soft purple, only the deep grooves and the rim are ink
    q=S.copy().load();p=S.load()
    for y in range(1,12):
        for x in range(5,34):
            if q[x,y][:3]==INK and all(q[x+a,y+b][3] for a,b in((1,0),(-1,0),(0,1),(0,-1))): p[x,y]=((67,51,77) if y<10 and (x+y)%3 else (45,42,59))+(255,)
    return S
def small():
    S=Image.new('RGBA',(26,22))
    h=Image.new('RGBA',S.size);R={0:(8,14),1:(7,15),2:(6,16),3:(6,16),4:(6,16)}
    oval(h,R,lambda x,y,a,b:6-(y>2)*1.2-2*max(0,(x-a)/(b-a)-.6),lambda x,y:SMA);ring(h);S.alpha_composite(h)
    for i,(a,b,c,d) in enumerate([(5,8,3,10),(10,13,2,11),(15,17,3,10)]):
        f=seg(block(a,b,c,d,1,0),[6.4,6.6,5.4][i],90+i,(SMA,SMA)).crop((0,0,26,22));ring(f);S.alpha_composite(f)
    t=Image.new('RGBA',S.size);oval(t,{2:(4,5),3:(3,6),4:(3,7),5:(4,8),6:(6,8)},lambda x,y,a,b:6.5-(y-3)*.8-(x<4),lambda x,y:SMA);ring(t);S.alpha_composite(t)
    return S
if __name__=='__main__':
    a,b=big(),small()
    row([a,b],12).save('c.png')
