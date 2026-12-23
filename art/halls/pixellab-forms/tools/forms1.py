from fpilot import pad
from compose import *
from mk import CL
W,K=(112,192),(112,152)
b=crop(op(TA['wizard']+'.png'))
def cut(im,y0,n):
    c=Image.new('RGBA',(im.width,im.height-n)); c.paste(im.crop((0,0,im.width,y0)),(0,0)); c.paste(im.crop((0,y0+n,im.width,im.height)),(0,y0)); return c
b.save('forms/w3.png'); cut(b,96,14).save('forms/w2.png'); cut(b,72,28).save('forms/w1.png')
pad('forms/w3.png',*W,'forms/bw3.png'); pad('forms/w2.png',*W,'forms/bw2.png'); pad('forms/w1.png',*W,'forms/bw1.png')
pad(TA['knight']+'.png',*K,'forms/bk3.png')
KEEP=' Keep the exact size, position, outline, camera angle and proportions of everything else in the building. No people, no crosses, no letters.'
def ed(n,src,d,seeds=(1,2)): return [dict(name=f'fe_{n}_s{s}',tool='edit_image_pro_flash',args=dict(description=d+KEEP,image_url=src,seed=s)) for s in seeds]
J=[]
if __name__=='__main__':
    J+=ed('wizard_1','forms/bw1.png',"The same wizard's tower when it was new and poor: plain violet-grey stone, no banners at all, no gold crescent arch, no gold lanterns on the crown, only one thin gold band under the crown, one small lit window above the wooden door, a little ivy. Mend the seam in the middle so the stonework runs on. The flat crown is empty.")
    J+=ed('wizard_2','forms/bw2.png',"The same wizard's tower half way through being built up: violet-grey stone, two short violet banners under the crown, two gold lanterns on the crown's outer corners, one gold band, lit windows, no gold crescent arch. Mend the seam in the middle so the stonework runs on. The flat crown is empty.")
    J+=ed('wizard_a','forms/bw3.png',"The same tower taken over by a fire mage: warm red-brown stone instead of violet, gold bands, red and orange banners with a small flame, orange lit windows, two iron braziers with live flames on the crown's outer corners. The gold crescent arch is gone, the flat crown is empty.")
    J+=ed('wizard_b','forms/bw3.png',"The same tower taken over by a storm mage: cool blue slate stone instead of violet, silver and pale-cyan bands, deep blue banners with a small lightning bolt, pale cyan lit windows, and one tall copper lightning rod with a glass ball glowing cyan on the crown's right corner. The gold crescent arch is gone, the flat crown is empty.")
    J+=ed('knight_1','forms/bk3.png',"The same barracks when it was new and small: only the red-roofed house with its chimney and small red pennant. No round tower, no wooden stake palisade behind, no weapon rack. A wooden training dummy with a straw head stands in front at the right, and the bare earth yard has no campfire.")
    J+=ed('knight_2','forms/bk3.png',"The same barracks half way through being built up: the red-roofed house with chimney and red pennant, a weapon rack with swords and spears at the right, the campfire. No round tower and no wooden stake palisade behind the house yet.")
    J+=ed('knight_a','forms/bk3.png',"The same barracks taken over by an order of holy knights: royal blue tiled roofs on the house and the round tower with a gold ridge beam, white stone walls, a round window of red, gold and blue glass over the door, blue and white banners with a gold sun, a gold pennant, a polished gold shield by the weapon rack, the campfire.")
    J+=ed('knight_b','forms/bk3.png',"The same barracks taken over by a company of knights in green: deep green tiled roofs on the house and the round tower with a gold ridge beam, two pairs of crossed steel swords on the roof, dark grey stone walls, a green arched door under a small gold crown, plain green shields with a gold oak leaf on the wall, a weapon rack, a green pennant, the campfire.")
    S='sty_small.png'
    def m(n,d,w,h,ref,use,seed=1):
        return dict(name='fm_'+n,args=dict(description=d+' '+CL+'A clear empty margin on every side.',width=w,height=h,seed=seed,style_image_url=S,style_copy=['outline','detail','shading'],reference_images=[{'url':r,'usage':u} for r,u in zip(ref,use)]))
    mg=crop(op(MA['mage']+'.png')); mg.save('forms/mage3.png'); crop(op(MB['knight']+'.png')).save('forms/knightB.png')
    MG='the same old man grown stronger: keep his face, beard, height and pointed hat, change his colours and staff as described'
    P='an older drawing of him: his colours and gear only'
    KN='another knight of the same army: match his size and proportions'
    J+=[m('mage1',"A young wizard's apprentice, about eighteen, clean-shaven with messy brown hair under a soft pointed violet hat, a simple short violet robe with a rope belt, a small glowing violet orb floating over his open right hand, no staff.",48,68,['forms/mage3.png'],['his master: same height and same violet cloth']),
     m('mage2',"A wizard in his prime with a short brown beard, a pointed violet hat with a gold band, violet robes with a little gold trim, a plain wooden staff topped with a small glowing violet crystal.",48,68,['forms/mage3.png'],['the same man many years older: match his height, hat and cloth']),
     m('mage_a',"A pyromancer: an old wizard with a white beard in deep red robes with orange flame trim, a dark red pointed hat, a dark staff topped with a burning orange fire crystal.",48,68,['forms/mage3.png'],[MG]),
     m('mage_aa',"A fire lord: an old wizard with a white beard in rich crimson and gold robes, a tall crimson hat with a crown of gold flames round its brim, a gold staff topped with a blazing fire.",48,68,['forms/mage3.png'],[MG]),
     m('mage_ab',"A dragon mage: an old wizard with a white beard in burnt orange robes under a mantle of dark dragon scales, a dark pointed hat with two small dragon horns, a black staff whose head is a small dragon skull with embers in its jaws.",48,68,['forms/mage3.png'],[MG]),
     m('mage_b',"A storm mage: an old wizard with a wind-blown white beard in dark navy robes with cyan trim, a dark navy pointed hat, a staff topped with a glowing cyan storm crystal.",48,68,['forms/mage3.png'],[MG]),
     m('mage_ba',"A storm lord who chains lightning: an old wizard with a white beard in navy and silver robes, copper rings round both sleeves, a navy pointed hat with a silver band, a staff topped with a coil of copper round a bright cyan spark.",48,68,['forms/mage3.png'],[MG]),
     m('mage_bb',"A thunder king: an old wizard with a white beard in midnight blue and gold robes, a midnight blue pointed hat with a small gold crown round it, a heavy gold staff topped with a bright yellow lightning crystal.",48,68,['forms/mage3.png'],[MG]),
     m('paladin',"A paladin: heavy polished ivory-white and gold plate armour, a royal blue cape and tabard with a gold sun, a gold winged great helm with the visor raised showing a calm bearded face, a war hammer in his right hand and a round gold-rimmed blue shield with a sun on his left arm.",56,68,['forms/knightB.png','forms/t_paladin.png'],[KN,P]),
     m('errant',"A knight errant: dark gunmetal plate armour with brass edges, a forest green tabard with a gold oak leaf, an off-white plume on an open helmet, a rugged weathered face with stubble, a two-handed longsword held point down.",56,72,['forms/knightB.png','forms/t_errant.png'],[KN,P]),
     m('errantbow',"A crossbowman of the green knights: forest green gambeson under a dark steel breastplate with brass edges, a wide steel kettle hat, a young woman's keen face with a dark braid, holding a heavy crossbow ready across her body, a quiver of bolts at her hip.",56,68,['forms/knightB.png'],[KN]),
     m('champion',"The Grand Champion: a towering broad-shouldered hero in massive white-gold plate armour with a long royal blue cape, a gold winged helmet, a stern square-jawed face, resting both hands on an enormous glowing war hammer whose head shines like a star. Taller and much broader than an ordinary knight.",72,80,['forms/t_champion.png','forms/knightB.png'],[P,'an ordinary knight beside him: he is a head taller']),
     m('lancer',"A lancer: a knight in dark gunmetal plate with a forest green tabard and an off-white plume, his open helmet showing his face, riding an armoured brown warhorse with a green and gold caparison, a long lance held upright. The whole horse and rider visible, side three-quarter view facing right.",96,88,['forms/t_cavalier.png','forms/knightB.png'],['an older drawing of him: horse, pose and colours','the rider\'s size and face style'])]
    json.dump(J,open('forms1.json','w')); print(len(J))
