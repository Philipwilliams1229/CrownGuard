import json,os,sys
from PIL import Image
sys.dont_write_bytecode=True
H=os.path.dirname(os.path.abspath(__file__));O=H+'/..';A=H+'/../../a';BG=(120,140,90,255)
L=lambda d,n:[Image.open(f'{d}/frame_{i:03d}.png').convert('RGBA') for i in range(n)]
P,Q=L(O,12),L(A,10);C=(30,36,168,140)
def bg(f,s):
    g=f.crop(C);b=Image.new('RGBA',g.size,BG);b.alpha_composite(g);return b.resize((g.width*s,g.height*s),0)
def row(fs,s,n,p):
    c=[bg(f,s) for f in fs];w,h=c[0].size;im=Image.new('RGB',(w*n,h*((len(c)+n-1)//n)),BG[:3])
    for i,g in enumerate(c): im.paste(g.convert('RGB'),((i%n)*w,(i//n)*h))
    im.save(p)
row(P,3,6,O+'/strip.png'); row([P[0],P[2],P[5],P[7]],3,4,O+'/keys-3x.png')
def gif(fs,ms,p): fs=[f.convert('RGB').quantize(96,dither=0) for f in fs]; fs[0].save(p,save_all=True,append_images=fs[1:],duration=ms,loop=0,disposal=1)
gif([bg(f,3) for f in P],100,O+'/loop.gif')
def pair(t):
    a,b=bg(Q[int(t%1100//110)],3),bg(P[int(t%1200//100)],3);im=Image.new('RGBA',(a.width*2+6,a.height),(20,20,28,255));im.paste(a,(0,0));im.paste(b,(a.width+6,0));return im
def pair2(k): # both start together, hold on rest
    t=k*50;a=Q[min(t//110,9)] if t<1100 else Q[0];b=P[t//100] if t<1200 else P[0]
    a,b=bg(a,3),bg(b,3);im=Image.new('RGBA',(a.width*2+6,a.height),(20,20,28,255));im.paste(a,(0,0));im.paste(b,(a.width+6,0));return im
gif([pair2(k) for k in range(32)],50,O+'/compare.gif')
json.dump({"ox":90.02,"oy":132,"ms":1200,"hit":5},open(O+'/anchor.json','w'))
