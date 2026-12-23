# fix-chaplain2.py: chaplain-A-raw.png from pass1/chaplain-A-small.png: grey bands on the mitre and the grey lantern frame become
# brass (the army's gold ramp, from levy-A), the lantern's pale windows warm lit yellow. Then army.py maps red / gold.
import os, colorsys
from PIL import Image
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
im=Image.open(H+'/pass1/chaplain-A-small.png').convert('RGBA'); px=im.load()
GOLD=[(0x7f,0x46,0x28),(0xa0,0x5a,0x2e),(0xb9,0x6d,0x37),(0xcc,0x7e,0x3f),(0xde,0x8a,0x2b),(0xf4,0xbc,0x7c)]
def lum(p): return (0.299*p[0]+0.587*p[1]+0.114*p[2])/255
def grey(p):
    h,s,v=colorsys.rgb_to_hsv(*[x/255 for x in p[:3]]); return p[3]>0 and s<0.22 and 0.2<v<0.85
def gold_of(p,lo,hi):
    t=min(1,max(0,(lum(p)-lo)/(hi-lo))); return GOLD[min(5,int(t*6))]+(255,)
# mitre bands: grey pixels in the head region, not the pale mitre cloth (v>0.85) nor outline
for y in range(3,13):
    for x in range(20,31):
        p=px[x,y]
        if (y>=10 or (y<=4 and x<=24)) and grey(p) and 0.2<lum(p)<0.62: px[x,y]=gold_of(p,0.15,0.62)
# lantern (hangs right): frame grey -> brass, windows pale -> warm light
for y in range(32,47):
    for x in range(33,42):
        p=px[x,y]
        if p[3]==0: continue
        if grey(p) and lum(p)<0.62: px[x,y]=GOLD[1+min(3,int((lum(p)-0.2)/0.35*4))]+(255,)
        elif lum(p)>=0.62 and p[2]>150-40 and abs(p[0]-p[2])<60: px[x,y]=(255,214,110,255) if lum(p)>0.8 else (240,170,70,255)
im.save(H+'/pass2/chaplain-A-raw.png')
