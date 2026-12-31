from PIL import Image,ImageOps
import json,os
H=os.getcwd(); F='/home/user/CrownGuard/art/'
def man(p):
    im=ImageOps.mirror(Image.open(F+p).convert('RGBA')); return im.crop(im.getbbox())
M={'cross':man('castle-people/frames/wallcross/idle/frame_00.png'),'hod':man('helpers/frames/hod/hand/frame_00.png') if os.path.exists(F+'helpers/frames/hod/hand/frame_00.png') else None}
def guide(m,o,look='F_level_0',cx=75,fy=64):
    c=Image.new('RGBA',(96,72)); c.alpha_composite(m,(int(cx-m.width/2),fy-m.height)); c.alpha_composite(Image.open(f'/home/user/CrownGuard/art/castle-ballista/rig/stills/{look}.png').convert('RGBA'),(0,0)); c.save(o)
guide(M['cross'],'g_cross.png')
import glob
h=sorted(glob.glob(F+'helpers/frames/hod/hand/*'))[0]; M['hod']=man(h[len(F):]); guide(M['hod'],'g_hod.png')
KEEP=" Keep the blue and gold castle ballista on its round stand exactly as it is, the same pixels, size and place, pointing to the left. Same crisp pixel size, same one pixel dark outline, light from the upper left. Medieval clothes only, no goggles. The man stands clear, his whole body and both boots visible inside the picture. No ground, no text, no bowstring, no cross."
D={'cross':"The man on the right is the castle's crew man who winds this ballista. Redraw him turned to the left, towards the machine, leaning in a little with bent knees, his two gloved hands gripping the two iron crank handles of the gold winch at the back of the machine, one hand on the upper handle and one on the lower. He has NO weapon: his crossbow is gone. He wears the round steel kettle hat, a royal blue tunic with the sleeves rolled up over strong bare forearms, a brown leather apron and belt, brown boots; his moustached face is seen from the side, looking at the winch.",
   'hod':"The man on the right is the castle's crew man who winds this ballista. Redraw him turned to the left, towards the machine, leaning in a little with bent knees, his two hands gripping the two iron crank handles of the gold winch at the back of the machine, one hand on the upper handle and one on the lower. A stout strong man in a round steel kettle hat, a royal blue tunic with gold trim and the sleeves rolled up over big bare forearms, a brown leather belt, tan trousers and brown boots; his moustached face is seen from the side, looking at the winch."}
json.dump([dict(name=f'{k}_{s}',tool='edit_image_pro_flash',args=dict(image_url=f'{H}/g_{k}.png',description=D[k]+KEEP,seed=s,no_background=True)) for k,s in (('cross',3),('cross',8),('hod',3))],open('m1.json','w'))
