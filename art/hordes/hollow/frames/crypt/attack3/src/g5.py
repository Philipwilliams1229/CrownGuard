from rest import *
def purple(o):
    q=o.load()
    for y in range(208):
        for x in range(208):
            r,g,b,a=q[x,y]
            if a and r>g+18 and b>g+12:
                k=L((r,g,b));q[x,y]=((129,83,103) if k>82 else (106,70,87) if k>56 else (76,55,67))+(255,)
def Hbody():
    """the haul's body alone, legs brought to his planted boots"""
    b=load('H3.png');erase(b,lambda x,y,c:(x<66 and y>=119) or x<58 or(x<78 and y>=128) or (c[1]>c[0]+12 and c[1]>=c[2] and 145<=y))
    q=b.load();o=new();p=o.load()
    for y in range(208):
        for x in range(208):
            if not q[x,y][3]:continue
            near=y>=146 and x<88 and y<155; boot=y>=149 and x>=100 or y>=153 and x>=86
            if boot:continue
            dx=4+(round((y-145)*.75) if near else -round(max(0,y-139)*.4) if y>139 and x>=98 else 0)
            if 0<=x+dx<208:p[x+dx,y]=q[x,y]
    z=new();z.alpha_composite(o);z.alpha_composite(boots());rim(z,(78,146,100,154));purple(z);return z
def clear_right(b,x0,y0,y1):erase(b,lambda x,y,c:x>=x0 and y0<=y<y1)
if __name__=='__main__':
    h=Hbody();h.save(P+'Hb.png')
    r=body_rest();clear_right(r,118,60,128);put('f2',r,(104,96),110)
    put('f4',h,(100,104),200)
    t=load('T2.png');erase(t,lambda x,y,c:y<76 and x<84)
    ff=region(t,lambda x,y:y>=148 and x>=99);erase(t,lambda x,y,c:y>=148 and x>=99);t.alpha_composite(shift(ff,14,-1));put('f7',t,(114,98),318)
    d=D();erase(d,lambda x,y,c:x>=128 and y<148);u=region(d,lambda x,y:y<128);lo=region(d,lambda x,y:y>=134);m=new();m.alpha_composite(lo);m.alpha_composite(shift(u,3,7));put('f11',m,(106,117),27,False)
