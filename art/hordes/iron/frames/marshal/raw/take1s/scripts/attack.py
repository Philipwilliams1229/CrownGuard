from finish import *
BR={(0x6b,0x3a,0x16),(0xa0,0x5a,0x2e),(0x3a,0x1a,0x0c),(0x2b,0x10,0x0a)}
def cutpole(im,ymin=160,mh=7):
    p=im.load(); S={(x,y) for y in range(ymin,232) for x in range(40,140) if p[x,y][3] and p[x,y][:3] in BR}
    left=set(S)
    while left:
        q=[left.pop()]; c=q[:]
        while q:
            a,b=q.pop()
            for i in(-1,0,1):
                for j in(-2,-1,0,1,2):
                    t=(a+i,b+j)
                    if t in left: left.remove(t); q.append(t); c.append(t)
        if max(b for a,b in c)-min(b for a,b in c)>=mh:
            c=set(c)
            if any(p[a+i,b+j][3] and kind(p[a+i,b+j])=='g' and lum(p[a+i,b+j])>125 for a,b in c for i,j in N4) and len(c)<14: continue
            for a,b in c: p[a,b]=(0,0,0,0)
            for a,b in list(c):
                for i in(-2,-1,1,2):
                    t=(a+i,b)
                    if p[t][3] and lum(p[t])<30 and not any(p[t[0]+m,t[1]+n][3] and lum(p[t[0]+m,t[1]+n])>=30 for m,n in N8): p[t]=(0,0,0,0)
    return im
def dewhite(im,ball,r=12,box=None):
    """painted streaks / dust: pale greys that are not on the mace"""
    p=im.load(); bx,by=ball
    for y in range(256):
        for x in range(256):
            if box and not(box[0]<=x<box[2] and box[1]<=y<box[3]): continue
            if p[x,y][3] and (x-bx)**2+(y-by)**2>r*r and kind(p[x,y])=='s' and lum(p[x,y])>150: p[x,y]=(0,0,0,0)
    return im
def ballof(im):
    """centre of the mace head: densest disc of steel with bright pixels, away from the head"""
    a=np.array(im).astype(float); L=.299*a[...,0]+.587*a[...,1]+.114*a[...,2]; sat=a[...,:3].max(-1)-a[...,:3].min(-1)
    m=((L>60)&(sat<25)&(a[...,3]>0)).astype(float); return m
if __name__=='__main__':
    f=load('ch/Idle/animations/attack-side-b/south'); PICK=[0,1,2,5,6,7,8,9,11,12,13,15]
    # (ball centre) for frames with painted streaks, 256 coords
    B={6:(54+(1721-1476)//3,78+92//3),7:(54+345//3,78+(877-480)//3),8:(54+(837-492)//3,78+(877-480)//3),9:(54+(1329-984)//3,78+(877-480)//3),10:None}
    r=[]
    src=ink(snap(f[11])); bx0,by0=54+(1329-984)//3,78+(877-480)//3
    BALL=Image.new('RGBA',(33,33)); bp=BALL.load()
    for yy in range(33):
        for xx in range(33):
            u,v=xx-16,yy-16
            c=src.getpixel((bx0+u,by0+v))
            if u*u+v*v<=15*15 and c[3] and not(u<-7 and v<-4 and u*u+v*v>100): bp[xx,yy]=c
    BOX={0:[(96,196,103,218)],4:[(98,204,107,222),(101,196,106,206)],1:[(100,204,108,222)],2:[(100,204,108,222)]}
    for n,i in enumerate(PICK):
        im=f[i].copy()
        im=snap(im)
        if i in(6,7,8,9):
            p=im.load(); bx,by=B[i]
            hv={6:(60,70,bx-7,118),7:(130,90,200,240),8:(130,190,220,240),9:(130,180,220,240)}[i]
            for y in range(256):
                for x in range(256):
                    d=(x-bx)**2+(y-by)**2
                    if hv[0]<=x<hv[2] and hv[1]<=y<hv[3] and d>(11.5 if i!=6 else 10.5)**2 and p[x,y][3] and kind(p[x,y])!='r':
                        if i!=6 and lum(p[x,y])<=150 and not (i==7 and y<200 and x>150): continue
                        if i!=6 and x<bx-4 and y<by-2 and abs((y-by)-(x-bx)*0.62)<5: continue   # the haft
                        p[x,y]=(0,0,0,0)
        if i in(6,7,8,9):
            p=im.load(); bx,by=B[i]
            for yy in range(by-18,by+19):
                for xx in range(bx-18,bx+19):
                    u,v=xx-bx,yy-by
                    haft=(i!=6 and u<-6 and v<0 and abs(v-u*0.62)<5) or (i==6 and v>5 and abs(u-v*0.35)<5)
                    if p[xx,yy][3] and not haft and kind(p[xx,yy])!='r': p[xx,yy]=(0,0,0,0)
            im.alpha_composite(BALL,(bx-16,by-16))
        im=despeck(ink(tidy(ink(im))),60)
        s,x,y=find(im,HEAD['side'],HP['side'],rx=34,ry=40)
        if i==6:
            p=im.load(); xs=[a for b in range(y-2,y+10) for a in range(x-20,x-1) if p[a,b][3] and p[a,b][:3] in BR]; px0=round(st.median(xs))
            for yy in range(0,y-6):
                for xx in range(0,B[6][0]-11): p[xx,yy]=(0,0,0,0)
            lay=shift(banner('side',1.0),px0-100,y-HP['side'][1]+0); 
            l=lay.load()
            for yy in range(y+6,256):
                for xx in range(256): l[xx,yy]=(0,0,0,0)
            lay.alpha_composite(im); im=lay
        t=fixtower(im,'side',(x,y)) if i in(0,1,2,5,13,15) else None
        im,_=stamp(im,'side',(x,y)); im=cutpole(im); im=despeck(ink(fillholes(im) if i in(6,7,8,9) else im),40)
        
        if n in BOX:
            p=im.load()
            for x0,y0,x1,y1 in BOX[n]:
                for yy in range(y0,y1):
                    for xx in range(x0,x1):
                        c=p[xx,yy]
                        if c[3] and (c[:3] in BR or lum(c)<25 and not any(p[xx+a,yy+b][3] and lum(p[xx+a,yy+b])>40 and p[xx+a,yy+b][:3] not in BR for a,b in N8)): p[xx,yy]=(0,0,0,0)
            im=despeck(im,30)
        g,d=ground(im); r.append(g); print(n,i,'match',round(s),(x,y+d),'tower',t,'d',d,g.getbbox())
    r[-1]=Image.open('out/idle/south-east/frame_000.png').convert('RGBA')
    save(r,'out/attack/south-east'); view([x.crop((52,72,208,224)) for x in r],3,'a.png',cols=4)
