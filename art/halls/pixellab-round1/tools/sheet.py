import sys
from PIL import Image, ImageDraw
# sheet.py out cols zoom bg files...
out,cols,z,*fs=sys.argv[1:]; cols=int(cols); z=int(z)
ims=[(f,Image.open(f).convert('RGBA')) for f in fs]
ims=[(f,i.crop(i.getbbox() or (0,0,1,1))) for f,i in ims]
cw=max(i.width for _,i in ims)+6; ch=max(i.height for _,i in ims)+6
rows=-(-len(ims)//cols)
S=Image.new('RGBA',(cols*cw*z,rows*(ch*z+12)),(130,178,86,255)); d=ImageDraw.Draw(S)
for k,(f,i) in enumerate(ims):
  x=(k%cols)*cw*z; y=(k//cols)*(ch*z+12)
  b=i.resize((i.width*z,i.height*z),0); S.alpha_composite(b,(x+(cw*z-b.width)//2,y+12+(ch*z-b.height)))
  d.text((x+2,y),'/'.join(f.split('/')[-2:])[:-4],fill=(0,0,0,255))
S.convert('RGB').save(out); print(S.size)
