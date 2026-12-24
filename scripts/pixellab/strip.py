"""strip.py <out.png> <name ...>: the frames of ./out/<name>/ side by side, numbered, on grass (Z=2 sets the zoom)"""
import sys,glob,re
from PIL import Image,ImageDraw
rows=[]; 
for n in sys.argv[2:]:
    f=sorted(glob.glob(f'out/{n}/*.png'),key=lambda p:int(re.findall(r'(\d+)\.png',p)[0])); rows.append((n,[Image.open(x).convert('RGBA') for x in f]))
z=int(__import__('os').environ.get('Z','2')); W=max(sum(i.width*z for i in r) for _,r in rows); H=sum(r[0].height*z+12 for _,r in rows)
o=Image.new('RGB',(W,H),(110,150,80)); y=0; d=ImageDraw.Draw(o)
for n,r in rows:
    x=0; d.text((2,y),n)
    for i,im in enumerate(r): c=im.resize((im.width*z,im.height*z),0); o.paste(c,(x,y+12),c); d.text((x+2,y+10),str(i)); x+=im.width*z
    y+=r[0].height*z+12
o.save(sys.argv[1])
