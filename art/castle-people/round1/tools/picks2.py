"""Colours of the owner's notes: the crossbowman's green to the wall archer's royal blue, the staffs' blue flame to the spell's purple. Same pixels, new colours."""
from PIL import Image
import colorsys
S='../picks/src/'
def ramp(stops,l):
    l=max(stops[0][0],min(stops[-1][0],l))
    for (a,c),(b,d) in zip(stops,stops[1:]):
        if l<=b:
            t=(l-a)/(b-a); return tuple(round(c[i]+(d[i]-c[i])*t) for i in range(3))
hx=lambda h:tuple(int(h[i:i+2],16) for i in (0,2,4))
lum=lambda c:.3*c[0]+.59*c[1]+.11*c[2]
BLUE=[(0,hx('000004')),(14,hx('04060f')),(28,hx('121f3c')),(48,hx('1d2e57')),(62,hx('243764')),(82,hx('3a5698')),(100,hx('4a68ae'))]
PURP=[(0,hx('12061c')),(60,hx('4a1d7a')),(105,hx('7a35c0')),(135,hx('9a55e0')),(185,hx('c08af5')),(215,hx('dcb8ff')),(255,hx('faf0ff'))]
def cross(p,o):
    im=Image.open(p).convert('RGBA'); q=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=q[x,y]
            if a and g>r and g>b+1 and g-min(r,b)>=3: q[x,y]=ramp(BLUE,lum((r,g,b)))+(a,)
    im.save(o)
def flame(p,o,ymax,xmin):
    im=Image.open(p).convert('RGBA'); q=im.load()
    for y in range(ymax):
        for x in range(xmin,im.width):
            r,g,b,a=q[x,y]
            if a and b>r+8 and b>=g and lum((r,g,b))>18: q[x,y]=ramp(PURP,lum((r,g,b)))+(a,)
    im.save(o)
if __name__=='__main__':
    cross('tries/K1_wallcross/1.png',S+'wallcross.png')
    flame('tries/H1_archmage/0.png',S+'archmage.png',20,32)
    for k in ('hair_1','hair_2','bald_1','bald_2'): flame(S+f'court_{k}.png',S+f'courtP_{k}.png',20,32)
