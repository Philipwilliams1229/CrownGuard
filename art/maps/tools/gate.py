"""The wide forest entrances (owner, 2026-12-27: "Try them with a wider opening"): PixelLab's pictures (round1/raw_gate, jobs/gate.json) made ready for the
board. Nothing is drawn: the leaves' green is matched to our oaks, the tunnel's empty middle takes the hollow's own dark, and each is split into the whole
(tries/gate/<i>.png) and the parts nearer than the road (<i>f.png), so the column walks out BETWEEN the trunks. 0 generations."""
from tone import *; from PIL import ImageDraw
O=R1+'tries/gate/'; os.makedirs(O,exist_ok=True)
T=lab(np.concatenate([(lambda a:a[a[...,3]>100][:,:3])(np.asarray(Image.open(f).convert('RGBA'))) for f in glob.glob(R1+'tone7/tries/oakA/*.png')]).astype(float))
def greens(L): h=np.degrees(np.arctan2(L[...,2],L[...,1]))%360; C=np.hypot(L[...,1],L[...,2]); return (h>84)&(h<175)&(C>.04)&(L[...,0]>.3),h,C
tm,th,tc=greens(T); TL,TH,TC=np.median(T[tm][:,0]),np.median(th[tm]),np.median(tc[tm])
FRONT={0:[(0,66),(70,62),(108,120),(104,166),(96,172),(112,178),(108,205),(172,292),(142,320),(0,320)],
       1:[(0,100),(80,104),(96,128),(140,140),(142,215),(138,268),(128,302),(0,320)],
       2:[(0,40),(150,40),(160,70),(166,70),(186,104),(188,150),(152,166),(156,215),(150,272),(162,288),(145,320),(0,320)]}
ARCH={1:[(100,40),(196,40),(196,132),(100,132)]}                    # the vines over the tunnel's mouth hang in front as well
def poly(p): m=Image.new('L',(320,320)); ImageDraw.Draw(m).polygon(p,fill=1); return np.asarray(m)>0
for i in range(3):
    a=np.asarray(Image.open(f'{R1}raw_gate/{i}.png').convert('RGBA')).copy(); a[a[...,3]<128]=0; a[a[...,3]>=128,3]=255; al=a[...,3]>0; L=lab(a[...,:3].astype(float)); g,h,C=greens(L); g&=al
    dh=np.clip(TH-np.median(h[g]),-22,22); k=np.clip(TC/np.median(C[g]),.6,1); dl=np.clip(TL-np.median(L[...,0][g]),-.05,.06); fade=np.clip((L[...,0]-.3)/.12,0,1)*g
    nh=np.radians(h+(dh+(TH-h-dh)*.6)*fade); nc=C*(1+(k-1)*fade); M=L.copy(); M[...,0]+=dl*fade; M[...,1]=nc*np.cos(nh); M[...,2]=nc*np.sin(nh); a[...,:3]=np.where(g[...,None],rgb(M),a[...,:3]); print(i,'hue',round(dh),'strength',round(k,2),'light',round(dl,2))
    dark=np.zeros(al.shape,bool)
    if i==2: d0=np.array(a[200,185][:3]).astype(int); print('dark',d0); dark=(abs(a[...,:3].astype(int)-d0).sum(2)<14)&al
    if i==1:   # the hollow's dark floor, its own ragged edge, laid in the tunnel's mouth behind everything
        b=np.asarray(Image.open(f'{R1}raw_gate/2.png').convert('RGBA')); c=b[200,185][:3]; dk=(abs(b[...,:3].astype(int)-c.astype(int)).sum(2)<14)&(b[...,3]>0); edge=np.array([np.where(dk[y,150:])[0].max()+150 if dk[y,150:].any() else 0 for y in range(320)])
        for y in range(84,268): x1=int((edge[min(255,max(160,y))]-edge[200:210].mean())*1+ (206 if y<150 else 206-(y-150)*.46)); r=np.s_[y,100:x1]; e=~al[r]; a[r][e]=[*c,255]
        full=a
    f=a.copy(); m=poly(FRONT[i]); m|=poly(ARCH[i])if i in ARCH else False; f[~(m&al&~dark)]=0
    Image.fromarray(a).save(f'{O}{i}.png'); Image.fromarray(f).save(f'{O}{i}f.png')
