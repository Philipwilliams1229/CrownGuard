"""Cleans PixelLab's raw back walk (pixminimax, first = last = ../../north4/still.png, 128x112 crop at 24,26) into north5/.
Nothing is posed here: his fixed colours, loose pixels and lone bright specks off, placed back on the 192x156 canvas; the three
faces on his back are the still's own pixels, set at the place each has in PixelLab's frame, since their features wandered."""
import json,os,sys,numpy as np
from PIL import Image
S=os.path.dirname(os.path.abspath(__file__))+'/';O=S+'../'
TAKE=sys.argv[1] if len(sys.argv)>1 else 'take3-used'; OUT=sys.argv[2]+'/' if len(sys.argv)>2 else O
L=lambda f:np.array(Image.open(f).convert('RGBA')).astype(int)
st=L(O+'../north4/still.png');P=np.unique(st[st[...,3]>0][:,:3],axis=0);LUM=P@np.array([.3,.59,.11]);W=np.array([2,4,3])
def clean(a):
    g=np.where(a[...,3]>127,(((a[...,None,:3]-P)**2)*W).sum(-1).argmin(-1),-1);h,w=g.shape;n=[0,0]
    lab=np.zeros((h,w),int);comps=[]                                      # loose pieces of under 12 px
    for y,x in zip(*np.nonzero(g>=0)):
        if lab[y,x]:continue
        q=[(y,x)];lab[y,x]=1;c=[]
        while q:
            v,u=q.pop();c.append((v,u))
            for j in(-1,0,1):
                for i in(-1,0,1):
                    t=(v+j,u+i)
                    if 0<=t[0]<h and 0<=t[1]<w and g[t]>=0 and not lab[t]:lab[t]=1;q.append(t)
        comps.append(c)
    for c in comps:
        if len(c)<12:
            for t in c:g[t]=-1;n[0]+=1
    q=g.copy()                                                              # a lone pixel much brighter than all eight neighbours
    for y in range(1,h-1):
        for x in range(1,w-1):
            if g[y,x]<0:continue
            nb=[g[y+j,x+i] for j in(-1,0,1) for i in(-1,0,1) if i or j]
            if min(nb)<0:
                if sum(k>=0 for k in nb)<=2 and LUM[g[y,x]]>60:q[y,x]=-1;n[1]+=1
                continue
            if min(LUM[g[y,x]]-LUM[k] for k in nb)>38:q[y,x]=sorted(nb,key=lambda k:LUM[k])[4];n[1]+=1
    o=np.zeros((h,w,4),np.uint8);m=q>=0;o[m,:3]=P[q[m]];o[m,3]=255;return Image.fromarray(o),n
FACES={'big':(100,77,115,96),'left':(68,74,79,92),'skull':(106,57,120,71)}   # boxes on the still
def faces(im):
    a=np.array(im).astype(int);src=a.copy();say=[]
    for n,(x0,y0,x1,y1) in FACES.items():
        H=st[y0:y1,x0:x1];yy,xx=np.mgrid[y0:y1,x0:x1];cy,cx=(y0+y1-1)/2,(x0+x1-1)/2
        M=((yy-cy)/((y1-y0)/2))**2+((xx-cx)/((x1-x0)/2))**2<=1;best=None
        for j in range(-18,8):
            for i in range(-22,14):
                v=src[y0+j:y1+j,x0+i:x1+i];d=np.abs(v-H).sum(2).clip(0,200)[M].sum()
                if best is None or d<best[0]:best=(d,i,j)
        _,i,j=best;t=a[y0+j:y1+j,x0+i:x1+i];m=M&(H[...,3]>0);t[m]=H[m];say.append((n,i,j,int(best[0]/M.sum())))
    return Image.fromarray(a.astype(np.uint8)),say
def bg(f,z):b=Image.new('RGBA',f.size,(96,110,84,255));b.alpha_composite(f);return b.resize((f.width*z,f.height*z),0).convert('RGB')
def gif(fs,f):fs[0].save(f,save_all=True,append_images=fs[1:],duration=[120,130]*6,loop=0,disposal=1)
out=[]
for k in range(12):
    if k==0:im=Image.open(O+'../north4/still.png').convert('RGBA');n='the still itself'
    else:
        c,n=clean(L(f'{S}raw/{TAKE}/{k:02d}.png'));im=Image.new('RGBA',(192,156));im.paste(c,(24,26));im,w=faces(im);n=(n,w)
    out.append(im);im.save(f'{OUT}frame_{k:03d}.png');print(k,n,im.getbbox())
json.dump({'ox':96,'oy':136,'ms':1500,'hit':None,'ground_row':133},open(OUT+'anchor.json','w'))
s=Image.new('RGB',(128*3*6,112*3*2))
for k,f in enumerate(out):s.paste(bg(f.crop((24,26,152,138)),3),(k%6*384,k//6*336))
s.save(OUT+'strip.png');gif([bg(f.crop((24,26,152,138)),3) for f in out],OUT+'loop.gif')
cmp=[]
for k,f in enumerate(out):
    c=Image.new('RGBA',(256,120));t=Image.open(f'{O}../soft/walk/north/frame_{k:03d}.png').convert('RGBA')
    c.alpha_composite(t.crop((24,18,152,138)),(0,0));c.alpha_composite(f.crop((24,18,152,138)),(128,0));cmp.append(bg(c,3))
gif(cmp,OUT+'compare.gif')
