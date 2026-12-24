# batch 3 (Covert, Powder Works, Sunforge, King's Band), step 1: the owner's batch-2 changes, levels, paths, people
from b1jobs import ed
from b1base import *
from mk import LOOK
from picks import T,M
import json
CV=dict(assassin=(128,144),gunpowder=(128,160),sunforge=(128,176),band=(128,152))
for h,(w,k) in CV.items(): crop(op(T[h]+'.png')).save(f'forms/{h}_3.png'); pad(f'forms/{h}_3.png',w,k,f'forms/b_{h}3.png')
def pm(n,src,w,h):
    im=crop(op(src)); c=Image.new('RGBA',(w,h)); c.alpha_composite(im,((w-im.width)//2,h-6-im.height)); c.save(f'forms/bm_{n}.png')
for n,w,h in (('blade',64,72),('bombardier',64,72),('musketeer',64,72),('drummer',64,72),('fife',64,72),('major',48,72),('bass',64,76)): pm(n,M[n]+'.png',w,h)
pm('eagle','out/fo_eagle/1.png',128,112)
KM=' Keep the same person, face, size, pose, position and outline. No crosses, no letters, no ground.'
def em(n,src,d,seeds=(1,2),k=KM): return [dict(name=f'fme_{n}_s{s}',tool='edit_image_pro_flash',args=dict(description=d+k,image_url=src,seed=s)) for s in seeds]
if __name__=='__main__':
    J=[]
    GIRL="a young woman with a warm tan face and long loose brown hair flying behind her, a royal blue broad-brimmed hat with a big white feather, a royal blue coat with gold trim, brown leather gloves"
    J+=em('sky','forms/bm_eagle.png',f"Replace the small armoured knight on the eagle's back with a bigger rider: {GIRL}. She sits upright in the saddle, her face clearly visible looking to the lower right, holding a long silver lance forward. No helmet, no armour.",(1,2,3),' Keep the same eagle, its wings, head, talons, size and position. No crosses, no letters, no ground.')
    J+=[dict(name='fo_sky2',args=dict(description=f"A falconer girl riding a huge war eagle: a brown and white eagle with wide spread wings and big talons, flying toward the lower right; on its back sits {GIRL}, a big clear rider with a readable face, holding a long silver lance. "+LOOK+"One single flying figure, whole and centred, a clear margin on every side, no ground, no shadow, no text, no crosses.",width=128,height=112,seed=1,style_image_url='sty_small.png',style_copy=['outline','detail','shading'],reference_images=[{'url':'out/fme_falc_a_s1/0.png','usage':'the rider: this exact woman, her hat, feather, long brown hair, face, coat and colours, at this same size'},{'url':'forms/bm_eagle.png','usage':'the war eagle: same bird, pose and size'}]))]
    J+=ed('river_aS','out/fe_river_a_s2/0.png',"The same river dock run by a harbour patrol, but with no blue at all: weathered warm grey slate roofs on the lantern tower and the hut instead of the blue roofs, a cream pennant with a brass ball instead of the blue one, natural wooden oars. The fresh pale timber with white painted trim stays.")
    t='out/fe_river_a_s2/0.png'
    J+=ed('river_aaS',t,"The same river dock made the crown's navy yard, with no ship's mast: dark slate grey roofs with gold ridges and gold trim instead of the blue roofs, a large golden lion figurehead mounted on the front corner post of the pier, two small brass cannons on the pier, a stack of black cannonballs, a cream and gold pennant on the hut, a gold cap on the lantern tower. No blue anywhere, no tall mast.")
    t='forms/b_assassin3.png'
    J+=ed('ass_1',t,"The same assassins' camp when it was new and poor: only a small low ridge tent of patched grey-brown canvas over two crossed poles with a dark opening, tent ropes and pegs. Just one small rack with two knives at the left.")
    J+=ed('ass_2',t,"The same assassins' tent half way through being built up: a smaller, lower round tent of plain grey-brown canvas with a dark opening, no purple patches, the knife rack at the left. No wooden frame behind.")
    J+=ed('ass_a',t,"The same assassins' tent of a silent royal court: rich deep violet cloth with a wide gold band round the lower edge, a small gold crescent emblem above the dark opening, a gold ball on top of the pole, the knife rack at the left. No lights.")
    J+=ed('ass_b',t,"The same assassins' tent of a poisoners' guild: dark forest green cloth with a violet band round the lower edge, a row of small corked glass bottles of green and purple poison hanging along the front edge, a bundle of dried purple flowers on the knife rack. No lights.")
    t='forms/b_gunpowder3.png'
    J+=ed('gun_1',t,"The same stone blast house when it was new and poor: rough old brown-grey fieldstone with moss, a plain brown plank door, a rough timber deck with a simple rail and a rope. No torch, no flag, no piles of iron balls, only one small barrel. The deck is empty.")
    J+=ed('gun_2',t,"The same stone blast house half way through being built up: grey stone, a plain brown door with iron bands, the torch, one barrel and one small pile of iron balls. No flag. The deck is empty.")
    J+=ed('gun_a',t,"The same stone blast house made a bombard yard: a short fat bronze mortar with a wide black mouth stands on a wooden sled at the front left instead of the crate and the pile of balls, thick iron bands across the stone walls, a dark orange flag. The deck is empty.")
    J+=ed('gun_b',t,"The same stone blast house run by a company of musketeers: cleaner pale stone, a dark green door and a dark green flag, a rack holding four long muskets stands against the front wall at the left instead of the crate and balls, a round straw shooting target at the right. The deck is empty.")
    t='forms/b_sunforge3.png'
    J+=ed('sun_1',t,"The same sun shrine when it was new and plain: two short plain dark stone horns with no gold rings and no glowing runes, a simple flat round stone base with a small bronze dish, and only a small dim orange spark of light floating between the horns instead of the big sun.")
    J+=ed('sun_2',t,"The same sun shrine half way through being built up: two dark stone horns with one gold ring each and only a few glowing runes, the round stone base with the fire bowl, and a smaller plain golden sun about half as big floating between the horns.")
    J+=ed('sun_a',t,"The same sun shrine grown brighter: the horns are capped with gold tips and more gold rings, two round polished gold mirrors on short stands at the left and right of the base face the sun, the sun between the horns is larger and white-hot.")
    J+=ed('sun_b',t,"The same shrine turned from the sun to the moon: cool blue-grey stone horns tipped with pale ice-white crystals, silver rings, pale blue glowing runes, small crystals round the base, and a large pale silver-blue full moon floats between the horns instead of the sun, cool blue light in the bowl.")
    t='forms/b_band3.png'
    J+=ed('band_1',t,"The same bandstand when it was new and poor: a small low round wooden plank stage with one plank step on a few rough stones, one short pole with a small blue pennant at the back right. No gold, no crown, no curls, no banners, no lanterns. The stage is empty.")
    J+=ed('band_2',t,"The same bandstand half way through being built up: the round stage with a wooden plank floor on a low stone ring, plain wooden rail at the back, two poles with a string of little coloured flags between them. No gold crown, no gold curls. The stage is empty.")
    J+=ed('band_a',t,"The same bandstand made a drummers' parade stage: pale grey stone with royal blue cloth swags hung round the front edge, royal blue banners with a gold drum, gold trim, two big brass-rimmed blue drums standing as ornaments at the back instead of the gold crown. The stage is empty.")
    J+=ed('band_b',t,"The same bandstand of the king's heralds: rich crimson red banners and crimson cloth swags with gold fringe round the front edge, two long golden trumpets crossed low as an ornament on the back rail instead of the gold crown, a red carpet up the steps. The stage is empty.")
    b='forms/bm_blade.png'
    J+=em('bl_a',b,"The same assassin in deep violet clothes with a gold belt and thin gold edging, the pale mask stays.")
    J+=em('bl_aa',b,"The same assassin in black and dark gold with a short tattered black cape, the mask is shining gold, the curved blade is gold-edged.")
    J+=em('bl_ab',b,"The same assassin as a plain hired killer: worn grey and tan leathers, a grey hood and grey cloth over the mouth, eyes visible, a rolled parchment tucked in the belt.")
    J+=em('bl_b',b,"The same assassin in dark forest green clothes with a violet sash, a belt of small poison bottles, the curved blade drips bright green.")
    J+=em('bl_ba',b,"The same assassin in deep plum and black with a crimson sash, a red hourglass mark on the chest, the pale mask with red lips, the curved blade drips dark red-violet venom.")
    J+=em('bl_bb',b,"The same assassin as a plague bearer: ragged mustard-green hooded clothes and a brown leather plague doctor mask with a long curved beak and round glass eyes, a small smoking green pouch at the belt.")
    J+=em('bomb_a','forms/bm_bombardier.png',"The same grinning man, now with a thick iron breastplate over his red coat and iron shoulder plates.")
    J+=em('bomb_ab','forms/bm_bombardier.png',"The same grinning man with his goggles pulled down over his eyes and a long brown leather coat, holding a slim red and gold firework rocket instead of the round black ball.")
    m='forms/bm_musketeer.png'
    J+=em('musk_b',m,"The same musketeer with a much longer slim musket over the shoulder, a dark green coat with silver buttons.")
    J+=em('musk_ba',m,"The same musketeer as a sharpshooter: a mossy brown and green hooded cloak instead of the big hat, a very long rifle with a brass telescope on top over the shoulder.")
    J+=em('musk_bb',m,"The same musketeer with a short fat blunderbuss with a wide brass bell mouth over the shoulder instead of the musket, a wide belt of shot pouches across the chest, a rust red coat.")
    KD=' Keep the same soldier, face, size and position. No crosses, no letters, no ground.'
    J+=em('band_kettle','forms/bm_drummer.png',"The same drummer standing behind two big round copper kettle drums on a wooden stand instead of the small side drum, both drumsticks raised high.",k=KD)
    J+=em('band_trumpet','forms/bm_fife.png',"The same musician as a king's herald: crimson red coat with gold trim and a crimson hat with a white plume, blowing a long straight golden trumpet with a small red banner hanging from it instead of the flute, the trumpet points up to the right.",k=KD)
    J+=em('band_horn','forms/bm_fife.png',"The same musician as a war herald: a steel helmet, a grey fur collar over a crimson coat, blowing a huge curved white bone horn with gold bands held in both hands instead of the flute, the horn's wide mouth points up to the right.",k=KD)
    json.dump(J,open('e1.json','w')); print(len(J))
