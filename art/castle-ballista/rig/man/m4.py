from PIL import Image
import json,os
H=os.getcwd(); ST='/home/user/CrownGuard/art/castle-ballista/rig/stills/'
A=Image.open('out/down_3/0.png').convert('RGBA'); B=Image.open(ST+'F_down_1.png').convert('RGBA')
man=Image.new('RGBA',(96,72))
for y in range(72):
    for x in range(50,93):
        p=A.getpixel((x,y))
        if p[3]<128: continue
        skin=p[0]>p[2]+45 and p[0]>140 and p[1]<160
        if x<62 and not (y<19 and skin and x+y>58) and not (y>50 and x>59): continue
        if y>=55: man.putpixel((x+3,y),p)
        elif y+5<55: man.putpixel((x+3,y+5),p)
c=Image.new('RGBA',(96,72)); c.alpha_composite(B); c.alpha_composite(man); c.save('g_down3.png')
m=Image.new('RGB',(96,72),(0,0,0))
for y in range(72):
    for x in range(96):
        if x>=60 or 54<=x and y<20: m.putpixel((x,y),(255,255,255))
m.save('mask.png')
D="The hand is closed tight round the crank handle. A stout castle crew man stands at the right of the machine and winds it, seen from the side, facing left, standing upright on both feet. One hand reaches up and grips the end of the dark iron upper crank handle, the other hand grips the end of the lower iron crank handle at the height of his chest. Round steel kettle hat, dark moustache, royal blue tunic with gold trim, brown leather shoulder pad, cream rolled sleeves, bare forearms, brown belt, tan trousers, brown boots. Crisp pixel art with a one pixel dark outline, light from the upper left. Clean up his outline, arms and hands. Nothing else, no weapon, no ground."
json.dump([dict(name=f'dn3_{s}',tool='inpaint_image_pro_flash',args=dict(image_url=f'{H}/g_down3.png',mask_image_url=f'{H}/mask.png',description=D,seed=s,no_background=True)) for s in (3,8)],open('m4.json','w'))
