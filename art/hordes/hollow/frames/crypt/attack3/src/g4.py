from g3 import *
def region(im,cond):
    o=im.copy();erase(o,lambda x,y,c:not cond(x,y));return o
def shift(im,dx,dy):
    o=new();q=im.load();p=o.load()
    for y in range(208):
        for x in range(208):
            if q[x,y][3] and 0<=x+dx<208 and 0<=y+dy<208:p[x+dx,y+dy]=q[x,y]
    return o
def strip(ax,ay,n,drop,seed=0):
    """his cloak, a strip of cloth streaming back from (ax,ay)"""
    HEM=[0,1,3,4,2,0,-2,-1,1,3,2,0,-3,-2,0,1,0,0];cc=new();cl=cc.load()
    for y in range(80,170):
        for x in range(30,ax+3):
            u=ax-x;w=y-(ay-3*math.sin(u/n*3.0+seed)+u*drop);hw=4.5+4.5*u/n
            if u<0 or abs(w)>hw or u>n+HEM[int(w+hw)%18]*.8:continue
            f=math.sin(w*1.05+u*.06)
            cl[x,y]=((74,90,80) if f>.8 else (58,70,64) if f>.1 else (44,55,49) if f>-.6 else (34,45,41))+(255,)
    e=[(x,y) for y in range(80,170) for x in range(30,ax+2) if cl[x,y][3] and not(cl[x-1,y][3] and cl[x,y-1][3] and cl[x,y+1][3])]
    for m in e:cl[m]=OUT
    return cc
def boots():return region(body_rest(),lambda x,y:y>=(152 if x<99 else 148))
def mask(name,img,cond):
    m=Image.new('RGB',(208,208),'black');q=m.load();v=img.copy()
    for y in range(208):
        for x in range(208):
            if cond(x,y):
                q[x,y]=(255,255,255)
                if not v.getpixel((x,y))[3]:v.putpixel((x,y),(150,90,150,255))
    m.save(P+f'm-{name}.png');v.save(P+f'v-{name}.png')
def haul():
    b=load('H1.png');erase(b,lambda x,y,c:(x<77 and y>=119) or (x<58));erase(b,lambda x,y,c:y>=128)
    b=shift(b,2,2);o=new();o.alpha_composite(boots());o.alpha_composite(b)
    o=put('haul2',o,(104,122),165)
    H=o.copy()
    mask('haul',o,lambda x,y:78<=x<=124 and 126<=y<(154 if x<99 else 150));return o
def top():
    b=load('T1.png');o=put('top2',b,(86,80),230) if 0 else b
    o.save(P+'g-top2.png');mask('top',o,lambda x,y:77<=x<=112 and 117<=y<=131);return o
def hit():
    b=shift(load('I1.png'),19,0)
    erase(b,lambda x,y,c:x<119 and 108<=y<=142 and c[1]>c[0]+4 and not(x>=105 and y>=136));despeck(b)
    erase(b,lambda x,y,c:x<100 and y<142 and L(c)<30 and x<100-(142-y)*.9+0);thin(b,(60,95,112,145));despeck(b)
    up=region(b,lambda x,y:y<134 and x<161);erase(up,lambda x,y,c:x>=120 and y>=121+(x-120)*.31 and x<155 or x>=147 and y>=121)
    nf=region(b,lambda x,y:y>=149 and x<100);ff=region(b,lambda x,y:y>=149 and 131<=x<155)
    o=new();o.alpha_composite(strip(99,121,25,.15));o.alpha_composite(nf);o.alpha_composite(shift(ff,-12,0));o.alpha_composite(up)
    o=put('hit2',o,(116,126),24,False)
    H=hammer((116+41.1,126+18.3),24);hh=Image.alpha_composite(H[0],H[1]).load()
    mask('hit',o,lambda x,y:84<=x<=150 and 130<=y<152 and not hh[x,y][3]);return o
if __name__=='__main__':haul();top();hit()
