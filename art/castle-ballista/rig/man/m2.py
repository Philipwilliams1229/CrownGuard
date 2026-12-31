from PIL import Image
import json,os
H=os.getcwd(); ST='/home/user/CrownGuard/art/castle-ballista/rig/stills/'
A=Image.open('out/hod_3/0.png').convert('RGBA'); F=Image.open(ST+'F_level_0.png').convert('RGBA')
def near(p,q): return p[3]>127 and q[3]>127 and sum(abs(a-b) for a,b in zip(p[:3],q[:3]))<60
man=Image.new('RGBA',A.size); n=0
for y in range(72):
    for x in range(56,96):
        p=A.getpixel((x,y))
        if p[3]<128: continue
        if x<68 and near(p,F.getpixel((x,y))): continue
        man.putpixel((x,y),p)
man.save('man0.png')
for a,k,dx in (('up',1,4),('down',1,1)):
    c=Image.new('RGBA',(96,72)); c.alpha_composite(Image.open(ST+f'F_{a}_{k}.png').convert('RGBA')); c.alpha_composite(man,(dx,0)) ; c.save(f'g_{a}.png')
KEEP=" Keep the blue and gold castle ballista on its round stand exactly as it is, the same pixels, size, tilt and place. Same crisp pixel size, same one pixel dark outline, light from the upper left. Keep the man the same man in the same clothes: round steel kettle hat, dark moustache, royal blue tunic with gold trim, brown leather shoulder pad, cream rolled sleeves, bare forearms, brown belt, tan trousers, brown boots, standing on the same spot. His whole body and both boots visible inside the picture. No ground, no text, no bowstring, no cross, no weapon."
D={'up':"The ballista is tilted so its nose points up to the left and its gold winch at the back is lower down. The man turns its crank: redraw his arms and bend him down lower over the winch, knees bent, so that one hand grips the end of the upper iron crank handle and the other hand grips the end of the lower iron crank handle.",
   'down':"The ballista is tilted so its nose points down to the left and its gold winch at the back is higher up. The man turns its crank: redraw his arms and stand him up straighter, so that one hand reaches up and grips the end of the upper iron crank handle and the other hand grips the end of the lower iron crank handle at his chest."}
json.dump([dict(name=f'{a}_{s}',tool='edit_image_pro_flash',args=dict(image_url=f'{H}/g_{a}.png',description=D[a]+KEEP,seed=s,no_background=True)) for a in D for s in (3,8)],open('m2.json','w'))
