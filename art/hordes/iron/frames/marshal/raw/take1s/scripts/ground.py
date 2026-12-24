from attack import *
SR=load('ch/Idle/animations/ground-side-a/south'); FR=load('ch/Idle/animations/ground-front-a/south-west')
def prep(im): return despeck(ink(tidy(ink(snap(im)))),60)
def wipe(im,boxes,keep=lambda c:False):
    p=im.load()
    for x0,y0,x1,y1 in boxes:
        for y in range(max(0,y0),min(256,y1)):
            for x in range(max(0,x0),min(256,x1)):
                if p[x,y][3] and not keep(p[x,y]): p[x,y]=(0,0,0,0)
    return im
def lean(im,k,y0):
    o=Image.new('RGBA',(256,256)); q=o.load(); p=im.load()
    for y in range(256):
        d=round((y0-y)*k)
        for x in range(256):
            if p[x,y][3] and 0<=x+d<256: q[x+d,y]=p[x,y]
    return o
def restamp(im,view,pos,keep=None,window=None):
    """stamp, then put back the arm pixels in `keep` (or stamp only inside `window`)"""
    src=im.copy(); im,_=stamp(im,view,pos); p=im.load(); s=src.load()
    for y in range(256):
        for x in range(256):
            if keep and keep(x,y): p[x,y]=s[x,y]
            if window and not window(x,y): p[x,y]=s[x,y]
    return im
def press(im,view,pos,keep=None,crown=(6,)):
    """raised arms frame the helm: lay the stamp on, clear only old crown gold just above it, arms stay"""
    src=im.copy(); s=src.load(); p=im.load(); h=HEAD[view]; hx,hy=pos
    for y in range(hy-3,hy+7):
        for x in range(hx,hx+15):
            if not(keep and keep(x,y)) and p[x,y][3] and kind(p[x,y]) in 'gr': p[x,y]=(5,5,5,255)
    im.alpha_composite(h,pos)
    if keep:
        for y in range(256):
            for x in range(256):
                if keep(x,y): p[x,y]=s[x,y]
    return im
def polewipe(b):
    """frame 18: the old straight pole (x 99-102) down to his elbow, cloak edge kept"""
    p=b.load()
    for y in range(140,176):
        for x in range(97,103):
            if p[x,y][3] and p[x,y][:3] in BR or (p[x,y][3] and lum(p[x,y])<30 and y<166): p[x,y]=(0,0,0,0)
def under(top,*lays):
    o=Image.new('RGBA',(256,256))
    for l in lays: o.alpha_composite(l)
    o.alpha_composite(top); return o
def capeof(im,box,drop=lambda x,y:False):
    """only the cloak of a painted-over frame: red cluster(s) in box plus a fresh outline"""
    im=snap(im); p=im.load(); o=Image.new('RGBA',(256,256)); q=o.load()
    for y in range(box[1],box[3]):
        for x in range(box[0],box[2]):
            if p[x,y][3] and kind(p[x,y])=='r' and not drop(x,y): q[x,y]=p[x,y]
    fillholes(o,60)
    for y in range(1,255):
        for x in range(1,255):
            if not q[x,y][3] and any(q[x+a,y+b][3] and q[x+a,y+b]!=(5,5,5,255) for a,b in N4): q[x,y]=(5,5,5,255)
    return despeck(o,60)
def side():
    r=[]
    H=HEAD['side']
    for n,i in enumerate((0,1,2)):
        im,_,_=do(SR[i],'side',n*.8); r.append(cutpole(im))
    for i in (5,7):
        im=prep(SR[i]); fixtower(im,'side',(105,124)); r.append(cutpole(press(im,'side',(105,124),keep=lambda x,y:x<=110)))
    r.insert(4,r[3].copy())
    im=prep(SR[9]); wipe(im,[(112,136,118,143)]); fixtower(im,'side',(115,136))
    r.append(cutpole(restamp(im,'side',(115,136),window=lambda x,y:122<=x<=128 and 144<=y<=158)))
    body=wipe(prep(SR[15]),[(0,0,104,204),(0,0,256,150)]); body,_=stamp(body,'side',(121,156))
    noc=body.copy(); p=noc.load()
    # strike and settle: the clean crouch, with the flying cloak of the painted frames under it
    boxes={10:(60,140,130,182),11:(60,140,130,185),12:(60,150,125,200),13:(60,160,120,212)}
    for n,k in enumerate((10,11,12,13)):
        c=capeof(SR[k],boxes[k],drop=lambda x,y:False)
        ban=lean(shift(banner('side',2.2-n*.9,amp=3-n*.5),9,31),.14,175)
        r.append(under(body,ban,c))
    for n,(i,pos,pole,k) in enumerate(((16,(121,156),109,.14),(17,(119,146),108,.09),(18,(113,133),105,.04))):
        b=prep(SR[i]); wipe(b,[(0,0,103,204 if i==16 else 192 if i==17 else pos[1]+12),(0,0,256,pos[1]-3)]); 
        if i==18: polewipe(b); fixtower(b,'side',pos)
        b,_=stamp(b,'side',pos); b=cutpole(b)
        r.append(under(b,lean(shift(banner('side',n*.9),pole-100,pos[1]-125),k,pos[1]+17)))
    r.append(Image.open('out/idle/south-east/frame_000.png').convert('RGBA'))
    # soles on 220: near foot, not the mace
    D=[0]*6+[-6]+[-5]*4+[-5,-5,-3,0]
    return [despeck(ink(shift(im,0,d)),30) for im,d in zip(r,D)]
def front():
    r=[]
    for n,i in enumerate((0,)):
        im,_,_=do(FR[i],'front',n*.8); r.append(shift(im,0,4))
    im=prep(FR[1]); wipe(im,[(121,0,256,140),(104,0,256,130)]); im,_=stamp(im,'front',(107,133)); r.append(shift(under(im,shift(banner('front',.8),0,8)),0,4))
    im=prep(FR[3]); im=restamp(im,'front',(108,124),keep=lambda x,y:x<=108 or (x<=113 and y>=138)); r.append(shift(im,0,4))
    for i in (4,5,6,7):
        im=prep(FR[i]); fixtower(im,'front',(108,123)); im=press(im,'front',(108,123)); r.append(shift(im,0,4))
    body=wipe(prep(FR[15]),[(0,0,256,150),(121,0,256,166)]); body,_=stamp(body,'front',(107,153))
    boxes={9:(80,120,160,190),10:(80,120,160,200),11:(80,130,160,205),12:(70,170,170,215)}
    for n,k in enumerate((9,10,11,12)):
        c=capeof(FR[k],boxes[k],drop=lambda x,y:105<=x<=123 and y>165)
        r.append(under(body,shift(banner('front',2.2-n*.9,amp=3-n*.5),0,28),*([c] if k<12 else [])))
    for i,pos in ((16,(107,152)),(17,(106,145)),(18,(106,134))):
        b=prep(FR[i]); wipe(b,[(0,0,256,pos[1]-3),(pos[0]+15,0,256,pos[1]+12)]); 
        if i==18: fixtower(b,'front',pos)
        b,_=stamp(b,'front',pos); r.append(under(b,shift(banner('front',i*.9),pos[0]-107,pos[1]-125)))
    r.append(Image.open('south.png').convert('RGBA'))
    D=[0]*13+[2,0]
    return [despeck(ink(shift(im,0,d)),30) for im,d in zip(r,D)]
if __name__=='__main__':
    s=side(); f=front(); print(len(s),len(f),[x.getbbox() for x in s],[x.getbbox() for x in f])
    save(s,'out/groundbreaker/south-east'); save(f,'out/groundbreaker/south')
    view([s[i].crop((66,76,156,226)) for i in (3,5,13)]+[f[i].crop((70,70,160,220)) for i in (0,1,3,4)],5,'gs.png',cols=4)
