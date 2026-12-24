import sys; sys.dont_write_bytecode=True
from pose import *
F=[None,
 dict(near=(89,89),deg=-40,dx=0,dy=1,k=1,kd=0,far=9,fl=15),
 dict(near=(97,81),deg=-66,dx=0,dy=0,k=0,kd=0,lean=-1,far=12,ub=13,fb=12),
 dict(near=(103,74),deg=-88,dx=0,dy=-1,k=0,kd=0,lean=-1,sway=1,far=14,ub=12,fb=11),
 dict(near=(103,72),deg=-90,dx=0,dy=-2,k=0,kd=0,lean=-2,sway=2,far=14,ub=12,fb=11,flare=1),
 dict(near=(97,83),deg=-34,dx=2,dy=3,k=2,kd=1,lean=1,sway=-3,far=11,flare=1),
 dict(near=(88,101),deg=29,dx=4,dy=9,k=4,kd=3,lean=3,sway=-4,far=9,fl=15,sx=4,ub=17,fb=15,front=1,flare=2),
 dict(near=(88,101),deg=29,dx=4,dy=9,k=4,kd=3,lean=3,sway=-1,far=9,fl=15,sx=4,ub=17,fb=15,front=1,flare=1),
 dict(near=(86,97),deg=8,dx=2,dy=4,k=2,kd=1,lean=1,sway=1,far=9,fl=15,sx=3,ub=15,fb=13,fs=-1,front=1),
 dict(near=(81,92),deg=-12,dx=1,dy=1,k=1,kd=0,far=7,fl=13.5,belly=(92,90))]
def build():
    r=[]
    for n,p in enumerate(F):
        if p is None: r.append(REST.copy());continue
        p['n']=n;r.append(img(frame(p)))
    return r
MS,HIT=1100,6
if __name__=='__main__':
    import json
    out=Path(sys.argv[1]) if len(sys.argv)>1 else HERE.parent
    fr=build();Z=3;bx=(52,20,140,136);w,h=(bx[2]-bx[0])*Z,(bx[3]-bx[1])*Z
    strip=Image.new('RGBA',(w*len(fr),h),(120,140,90,255));g=[]
    for n,i in enumerate(fr):
        i.save(out/f'frame_{n:03d}.png')
        strip.alpha_composite(i.crop(bx).resize((w,h),0),(n*w,0))
        b=Image.new('RGBA',(w,h),(120,140,90,255));b.alpha_composite(i.crop(bx).resize((w,h),0));g.append(b.convert('RGB').quantize(128))
    strip.convert('RGB').save(out/'strip.png')
    g[0].save(out/'loop.gif',save_all=True,append_images=g[1:],duration=MS//len(fr),loop=0)
    json.dump({'ox':90.02,'oy':132,'ms':MS,'hit':HIT},open(out/'anchor.json','w'))
