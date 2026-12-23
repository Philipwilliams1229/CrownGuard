# Fable's fix pass on the Lord Marshal first looks. Only the figure's own colours: move / erase / recolour.
from PIL import Image
import sys
SRC='/home/user/CrownGuard/art/hordes/iron/pass5/'
OUT='/tmp/claude-0/s/807719754951/scratchpad/r5fable/'
def lum(c): return (c[0]*3+c[1]*6+c[2])/10
def chroma(c): return max(c[:3])-min(c[:3])

def fixB(dx=8, dy=-3):
    im=Image.open(SRC+'marshal-B.png').convert('RGBA'); p=im.load()
    # --- 1. the standard goes to his back: lift flag + upper pole off, set them dx right / dy up, BEHIND the body
    lifted={}
    for y in range(0,92):
        for x in range(0,84):
            if p[x,y][3]==0: continue
            if y<=75 or 74<=x<=78:
                lifted[(x,y)]=p[x,y]; p[x,y]=(0,0,0,0)
    # the old pole between the shoulder and the fist: gone, but a short pommel stays above the fist
    STUB=103
    for y in range(92,STUB):
        for x in range(74,79): p[x,y]=(0,0,0,0)
    ink=min((p[x,y] for x in range(74,79) for y in range(STUB,108) if p[x,y][3]),key=lum)
    for x in (75,76,77): p[x,STUB-1]=ink          # cap
    p[74,STUB]=(0,0,0,0) if False else p[74,STUB]
    for (x,y),c in lifted.items():
        X,Y=x+dx,y+dy
        if 0<=X<im.width and 0<=Y<im.height and p[X,Y][3]==0: p[X,Y]=c
    # --- 1b. what is left under the fist is the MACE's haft: iron, in the mace head's own greys
    greys=sorted({p[x,y] for x in range(64,84) for y in range(144,166) if p[x,y][3] and chroma(p[x,y])<22 and lum(p[x,y])>45},key=lum)
    def iron(c):
        t=min(150,lum(c)*1.5+28)
        return min(greys,key=lambda g:abs(lum(g)-t))
    for y in list(range(STUB,108))+list(range(120,144)):
        for x in range(75,78):
            c=p[x,y]
            if c[3] and chroma(c)>=22 and lum(c)>22: p[x,y]=iron(c)
    # --- 2. the lump on the chest: the flank under his arm, calmed to four of its own tones
    mask=[(x,y) for y in range(105,124) for x in range(86 if y>=110 else 88,95)]
    cols=sorted((p[x,y] for x,y in mask if p[x,y][3]),key=lum)
    t=[cols[int(len(cols)*k)] for k in (0.08,0.35,0.6,0.82)]
    prof={86:0,87:0,88:0,89:1,90:1,91:2,92:2,93:2,94:1}
    for x,y in mask:
        k=prof[x]
        if y in (105,123): k=max(0,k-1)                 # shade under the pauldron band / over the belt
        if y==114 and x>=89: k=min(3,k+1)               # one plate edge catching the light
        if y==115 and x>=89: k=max(0,k-1)
        p[x,y]=t[k]
    im.save(OUT+'marshal-B-fable.png'); return im

def fixA(rows=(121,124,127,136,139)):
    im=Image.open(SRC+'marshal-A.png').convert('RGBA')
    out=Image.new('RGBA',im.size,(0,0,0,0))
    n=len(rows); bottom=im.getbbox()[3]
    # build row list (duplicated rows twice), keep the ground line where it is
    ys=[]
    for y in range(0,bottom):
        ys.append(y)
        if y in rows: ys.append(y)
    ys=ys[n:]                                            # top rows are empty: drop n so the feet stay put
    for Y,y in enumerate(ys):
        out.paste(im.crop((0,y,im.width,y+1)),(0,Y))
    out.save(OUT+'marshal-A-fable.png'); return out

def compare(name,a,b,z=3):
    box=a.getbbox(); bb=b.getbbox()
    box=(min(box[0],bb[0])-3,min(box[1],bb[1])-3,max(box[2],bb[2])+3,max(box[3],bb[3])+3)
    w,h=box[2]-box[0],box[3]-box[1]
    sheet=Image.new('RGBA',(w*z*2+w*2+40,h*z),(104,128,84,255))
    for i,im in enumerate((a,b)):
        c=im.crop(box)
        sheet.alpha_composite(c.resize((w*z,h*z),Image.NEAREST),(i*(w*z+10),0))
        sheet.alpha_composite(c,(2*(w*z+10)+i*(w+8),h*z-h))
    sheet.save(OUT+name)

if __name__=='__main__':
    b0=Image.open(SRC+'marshal-B.png').convert('RGBA'); a0=Image.open(SRC+'marshal-A.png').convert('RGBA')
    compare('marshal-B-before-after-3x.png',b0,fixB())
    compare('marshal-A-before-after-3x.png',a0,fixA())
