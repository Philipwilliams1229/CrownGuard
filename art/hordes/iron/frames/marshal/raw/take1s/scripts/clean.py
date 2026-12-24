from kit import *; import headkit as H, numpy as np
def side_head():
    im=Image.new('RGBA',(16,23),(0,0,0,0)); EDGE={2:88,3:88,4:89,5:90,6:90,7:91,8:92,9:92,10:93,11:94,12:95,13:95}
    for c in range(15):
        for y in range(75,97):
            last=82 if c==0 else 88 if c==1 else 95 if c==14 else EDGE[c]+1
            if y<=last:
                p=STILL.getpixel((85+c+20,y+50))
                if p[3]: im.putpixel((c,y-75),p)
    return im.crop((0,0,15,22))
HEAD={'side':side_head(),'front':H.front(),'back':H.back()}
def find(im,h,guess,rx=26,ry=26):
    a=np.array(im).astype(float); t=np.array(h).astype(float); m=t[...,3]>0; best=None
    for y in range(max(0,guess[1]-ry),guess[1]+ry+1):
        for x in range(max(0,guess[0]-rx),guess[0]+rx+1):
            w=a[y:y+t.shape[0],x:x+t.shape[1]]
            if w.shape[:2]!=t.shape[:2]: continue
            d=np.abs(w[...,:3]-t[...,:3]).sum(-1)+ (w[...,3]<128)*400
            s=np.minimum(d,300)[m].mean()
            if best is None or s<best[0]: best=(s,x,y)
    return best
def stamp(im,view,pos=None,guess=None,nudge=(0,0)):
    h=HEAD[view]; W,Hh=h.size
    if pos is None:
        s,x,y=find(im,h,guess or {'side':(105,125),'front':(107,125),'back':(113,126)}[view]); 
    else: s,x,y=0,*pos
    x+=nudge[0]; y+=nudge[1]
    p=im.load(); hp=h.load(); collar={'side':13,'front':12,'back':14}[view]
    for j in range(-4,Hh+3):
        for i in range(-3,W+3):
            X,Y=x+i,y+j
            if not(0<=X<256 and 0<=Y<256) or p[X,Y][3]==0: continue
            if 0<=i<W and 0<=j<Hh and hp[i,j][3]: continue
            k=kind(p[X,Y]); 
            if k=='r': continue
            if k=='g' and lum(p[X,Y])<100 and not(0<=i<W): continue   # the pole
            if j<collar:
                inside=0<=i<W
                if k in 'gs' or (k=='k' and (inside or not any(kind(p[X+a,Y])in'rg' and p[X+a,Y][3] for a in(-1,1)))): p[X,Y]=(0,0,0,0)
            elif k=='s' and j<Hh and -1<=i<=W: p[X,Y]=(0x14,0x14,0x16,255)
            elif k=='g' and j<Hh-3: p[X,Y]=(0x14,0x14,0x16,255)
    im.alpha_composite(h,(x,y)); return im,(round(s),x,y)
def base(im): return despeck(ink(tidy(ink(snap(im)))),40)
def shift(im,dx,dy):
    o=Image.new('RGBA',im.size); o.paste(im,(dx,dy)); return o
def load(d): return [Image.open(f).convert('RGBA') for f in sorted(glob.glob(d+'/frame_*.png'))]
