import os
from PIL import Image, ImageDraw, ImageFont
O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; H=O+'../'; G=O+'../../../../greenwood/frames/'
L=[('today',H+'soft/walk/north/frame_000.png'),('PICK (try 1)',O+'still.png'),('front view',H+'soft/walk/south/frame_000.png'),
('Troll from behind',G+'troll/walk/north/frame_000.png'),('Ironclad from behind',G+'armored/walk/north/frame_000.png')]
L+=[(n[:-4].replace('-',' '),O+'tries/'+n) for n in sorted(os.listdir(O+'tries'))]
W,HH,Z=124,96,4; cols=4; rows=-(-len(L)//cols); cw,ch=W*Z+10,HH*Z+40; f=ImageFont.load_default(20)
s=Image.new('RGBA',(cw*cols,ch*rows+150),(96,110,84,255)); d=ImageDraw.Draw(s)
for k,(n,p) in enumerate(L):
    i=Image.open(p).convert('RGBA'); i=i.crop(i.getbbox()); x,y=(k%cols)*cw,(k//cols)*ch
    b=i.resize((i.width*Z,i.height*Z),0); s.alpha_composite(b,(x+(cw-b.width)//2,y+ch-8-b.height)); d.text((x+10,y+6),n,font=f,fill='white')
    s.alpha_composite(i,(12+k*(cw*cols-20)//len(L),ch*rows+140-i.height))
d.text((10,ch*rows+8),'1x, same order',font=f,fill='white'); s.convert('RGB').save(O+'sheet.png')
