from compose import *
from mk import LOOK
def pad(src,w,h,out,base=6):
    im=crop(op(src)); c=Image.new('RGBA',(w,h)); c.alpha_composite(im,((w-im.width)//2,h-base-im.height)); c.save(out)
if __name__=="__main__": pad(TA['wizard']+'.png',104,168,'forms/base_wizard.png'); pad(TA['knight']+'.png',104,128,'forms/base_knight.png')
D={'wizard_a':(104,168,"the same round wizard's tower after a fire mage took it over: warm red-brown stone instead of violet, gold bands, red and orange banners with a small flame on them, orange lit windows, two iron braziers with live flames on the crown's corners. The gold crescent arch is gone, the open flat crown is empty."),
'knight_b':(104,128,"the same barracks house after an order of knights in green took it over: a deep green tiled roof with a gold ridge beam and two pairs of crossed steel swords on it, dark grey stone walls, a green arched door under a small gold crown, three small green shields on the wall, a weapon rack, a green pennant, the round tower's roof green too, the campfire in front.")}
J=[]
if __name__!="__main__": D={}
for n,(w,h,d) in D.items():
    k,f=n.split('_')
    J.append(dict(name='fe_'+n,tool='edit_image_pro_flash',args=dict(description='Redraw this building as '+d+' Keep the exact size, position, outline and proportions of the building.',image_url=f'forms/base_{k}.png',seed=1)))
    J.append(dict(name='fp_'+n,args=dict(description='A tower-defense building: '+d+' '+LOOK+'One single building, whole and centred, clear margin, nothing cut off, no people, no ground, no text, no crosses.',width=w,height=h,seed=1,style_image_url='sty_tower.png',style_copy=['outline','detail','shading'],
      reference_images=[{'url':f'forms/base_{k}.png','usage':'the building to change: keep its exact shape, size, camera angle and stonework'},{'url':f'forms/{n}.png','usage':'an older drawing of the new version: which colours, banners and ornaments it gets'}])))
if __name__=="__main__": json.dump(J,open('fpilot.json','w'))
