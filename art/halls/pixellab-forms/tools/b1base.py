from forms1 import cut
from fpilot import pad
from picks import *
b=crop(op('../pxa/r2_B1.png'))
def grow(im,y0,n):
    s=im.crop((0,y0,im.width,y0+n)); c=Image.new('RGBA',(im.width,im.height+n)); c.paste(im.crop((0,0,im.width,y0+n)),(0,0)); c.paste(s,(0,y0+n)); c.paste(im.crop((0,y0+n,im.width,im.height)),(0,y0+2*n)); return c
AW=(112,192)
if __name__=='__main__':
    b.save('forms/a3.png'); cut(b,72,16).save('forms/a2.png'); cut(b,64,28).save('forms/a1.png'); grow(b,62,24).save('forms/at.png')
    for k in ('3','2','1','t'): pad(f'forms/a{k}.png',*AW,f'forms/ba{k}.png')
    pad(T['spiker']+'.png',128,152,'forms/bs3.png'); pad(T['catapult']+'.png',128,136,'forms/bc3.png'); pad(T['support']+'.png',112,176,'forms/bp3.png')
    for f in ('a','b','aa','ab','ba','bb'): op(f'td/catapult_{f}.png').transpose(0).save(f'td/catapultF_{f}.png')
    L=[op(f'forms/{n}.png') for n in ('ba1','ba2','ba3','bat','bs3','bc3','bp3')]+[op('td/catapultF_a.png'),op('td/catapultF_b.png')]
    S=turf(sum(i.width+6 for i in L),200); x=0
    for i in L: S.alpha_composite(i,(x,196-i.height)); x+=i.width+6
    S.resize((S.width*2,400),0).save('r2/b1.png')
