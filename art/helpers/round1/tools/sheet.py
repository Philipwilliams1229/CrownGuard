"""sheet.py <out.png> <name...>: all 16 candidates of each batch in a numbered row pair, x2.5."""
import sys
from PIL import Image, ImageDraw
out,*N=sys.argv[1:]; S=3; cw,ch=58,68
im=Image.new('RGBA',(cw*8*S,ch*2*S*len(N)),(130,178,86,255)); d=ImageDraw.Draw(im)
for r,n in enumerate(N):
    for i in range(16):
        t=Image.open(f'out/{n}/{i}.png').convert('RGBA'); t=t.resize((t.width*S,t.height*S),0)
        x,y=(i%8)*cw*S,(r*2+i//8)*ch*S; im.alpha_composite(t,(x+6,y+8)); d.text((x+2,y),f'{n[:9]} {i}',fill=(0,0,0,255))
im.save(out)
