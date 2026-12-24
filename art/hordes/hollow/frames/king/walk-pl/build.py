"""Cleans PixelLab's raw walk frames into walk-pl/<view>/ (no limb, cape or boot is posed here). python3 build.py
south: take 3 as generated. north: take 2 as generated from the shoulders down; crown, skull, collar and burning sword (all rows above
the pauldrons' middle) are take 1's, PixelLab's too, set at take 2's own head place, since take 2's flame jumped across the blade.
Then: his fixed colours, lone specks, raised soles from solid black to his darkest steel."""
import json,os,numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PAL='0a0b12 15151d f4ead4 d6c8b0 a3978a 5f5852 b9b0a4 858078 5c5a58 3e4043 272b30 6a2f97 502278 381a58 241336 2e6b5a 22493f 1a302d e8ffff 2cf0e6 00c6b3 0a7f7c cdb85e 9c894c 766840 4c4530 302c22 6b5f32 433b24'.split()
P=np.array([[int(h[i:i+2],16) for i in(0,2,4)] for h in PAL]);STEEL=P[10];GREEN=(15,16,17);TEAL=(18,19,20,21);PURP=(11,12,13,14)
L=lambda f:np.array(Image.open(f).convert('RGBA')).astype(int)
def head(a,s):
    H=s[34:47,42:82];return min((np.abs(a[34+j:47+j,42+i:82+i]-H).sum(),i,j) for j in range(-6,7) for i in range(-7,8))[1:]
RAISED={'south':{6:(40,64),7:(40,64),13:(64,90),14:(64,90)},'north':{1:(66,86),2:(66,86),3:(66,86),6:(44,64),7:(44,64),8:(44,64),9:(44,64),10:(44,64),15:(66,86)}} # raw frame: x span of the raised boot
def clean(a,span):
    on=a[...,3]>127;d=((a[...,None,:3]-P)**2).sum(-1);g=np.where(on,d.argmin(-1),-1);h,w=g.shape;n=0
    for _ in range(2):
        q=g.copy()
        for y in range(1,h-1):
            for x in range(1,w-1):
                c=g[y,x]
                if c<0:continue
                nb=[g[y+j,x+i] for j in(-1,0,1) for i in(-1,0,1) if i or j]
                if all(k<0 for k in nb):q[y,x]=-1;n+=1;continue         # a loose pixel in the air
                for M in(GREEN,PURP):                                      # a speck of another stuff inside the tabard / mantle
                    s4=[g[y-1,x],g[y+1,x],g[y,x-1],g[y,x+1]]
                    if c not in M and c>1 and sum(k in M for k in nb)>=6 and sum(k in M for k in s4)>=3:
                        s=[k for k in s4 if k in M];q[y,x]=max(set(s),key=s.count);n+=1
        g=q
    dark=np.isin(g,(0,1));sole=0;q=g.copy()                                # raised soles, below the hem only
    for y in range(112,h-1):
        for x in range(*span):
            if dark[y,x] and all(dark[y+j,x+i] or g[y+j,x+i] in(8,9,10) for j,i in((0,1),(0,-1),(1,0),(-1,0))) and dark[y-1:y+2,x-1:x+2].sum()>=6:q[y,x]=10;sole+=1
    o=np.zeros((h,w,4),np.uint8);o[q>=0,:3]=P[q[q>=0]];o[q>=0,3]=255
    return Image.fromarray(o),n,sole
def bg(f,z):b=Image.new('RGBA',f.size,(120,130,100,255));b.alpha_composite(f);return b.resize((f.width*z,f.height*z),0).convert('RGB')
def gif(fs,f,ms):fs[0].save(f,save_all=True,append_images=fs[1:],duration=ms,loop=0,disposal=1)
for v,start,ox,old,oox in(('south',8,61,'../walk/south',47),('north',4,63,'../walk/north',49)):
    st=L(v+'/src/still.png');out=[]
    for k in range(16):
        i=(k+start)%16
        if v=='south':a=L(f'south/src/raw/take3-used/{i:02d}.png')
        else:
            a=L(f'north/src/raw/take2-used/{i:02d}.png');b=L(f'north/src/raw/take1-head-and-sword-used/{i:02d}.png');A,B=head(a,st),head(b,st)
            b=np.roll(b,(A[1]-B[1],A[0]-B[0]),(0,1));a[:52+A[1]]=b[:52+A[1]]
        im,n,s=clean(a,RAISED[v].get(i,(0,0)));im.save(f'{v}/frame_{k:03d}.png');out.append(im);print(v,k,'raw',i,'specks',n,'sole px',s)
    json.dump({'ox':ox,'oy':122,'ms':1400,'hit':None,'ground_row':122},open(v+'/anchor.json','w'))
    s=Image.new('RGB',(128*3*8,128*3*2))
    for k,f in enumerate(out):s.paste(bg(f,3),(k%8*384,k//8*384))
    s.save(v+'/strip.png');T=[90,90,80,90]*4
    gif([bg(f,3) for f in out],v+'/loop.gif',[90,90,80,90]*4)
    cmp=[]
    for k in range(16):
        h=Image.open(f'{old}/frame_{k//2:03d}.png').convert('RGBA');c=Image.new('RGBA',(236,130))
        c.alpha_composite(h,(54-oox,122-121+0));c.alpha_composite(out[k],(172-ox,0));cmp.append(bg(c,3))
    gif(cmp,v+'/compare.gif',T)
