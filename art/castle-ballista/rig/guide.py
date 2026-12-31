"""Rough guides: the bow, stock and bolt turned about the yoke, the stand left alone. PixelLab redraws them clean."""
from PIL import Image
import math
T='/home/user/CrownGuard/art/castle-ballista/round1/tries/'
SRC=[T+'C_royal/4.png',T+'3_breaker/0.png',T+'3_harpoon/0.png']
PV=(35.5,30.0); C=(68,72); OFF=(4,5)   # cell; where the 64x64 sits in it
def base(im,k):
    """what stays: the post, legs and dish"""
    b=Image.new('RGBA',im.size)
    for y in range(64):
        for x in range(64):
            reel = k==2 and 38<=x<=54 and y>=33
            keep = reel or y>=41 and not (y<48 and x<31 and k<9) or (y>=32 and 31<=x<=40)
            p=im.getpixel((x,y))
            if keep and p[3]>127: b.putpixel((x,y),p)
    return b
def top(im,k):
    t=Image.new('RGBA',im.size)
    for y in range(64):
        for x in range(64):
            p=im.getpixel((x,y))
            if p[3]<128: continue
            stand = (k==2 and 38<=x<=54 and y>=33) or y>=48 or (y>=33 and 32<=x<=39) or (y>=42 and x>=31)
            if stand: continue
            t.putpixel((x,y),p)
    return t
def turn(t,deg):
    a=math.radians(deg); o=Image.new('RGBA',C); c,s=math.cos(a),math.sin(a)
    for y in range(C[1]):
        for x in range(C[0]):
            dx=x+.5-OFF[0]-PV[0]; dy=y+.5-OFF[1]-PV[1]
            u=c*dx+s*dy+PV[0]; v=-s*dx+c*dy+PV[1]     # deg>0 = clockwise on screen = the left-facing nose goes UP
            if 0<=u<64 and 0<=v<64:
                p=t.getpixel((int(u),int(v)))
                if p[3]>127: o.putpixel((x,y),p)
    return o
if __name__=='__main__':
    for nm,d in (('level',0),('up',22),('down',-22)):
        S=Image.new('RGBA',(208,72))
        for k,f in enumerate(SRC):
            im=Image.open(f).convert('RGBA'); cell=Image.new('RGBA',C)
            if d==0: cell.paste(im,OFF,im)
            else:
                cell.paste(base(im,k),OFF); t=turn(top(im,k),d); cell.alpha_composite(t)
                if k==2: r=base(im,k).crop((38,33,55,64)); cell.alpha_composite(r,(38+OFF[0],33+OFF[1]))
            S.paste(cell,(1+k*69,0))
        S.save(f'g_{nm}.png')
    W=Image.new('RGBA',(208*6,72*18),(110,150,90,255))
    for i,n in enumerate(('level','up','down')):
        a=Image.open(f'g_{n}.png').resize((1248,432),0); W.alpha_composite(a,(0,i*432))
    W.save('g.png')
