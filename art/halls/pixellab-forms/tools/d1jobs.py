# batch 2 (Trapsmith, Gold Works, River Watch, Falconry), step 1: levels, paths, people
from b1jobs import *
from picks import T,M
from b1base import cut
CV=dict(trapsmith=(128,144),goldworks=(128,164),riverwatch=(144,184),falconry=(128,204))
for h,(w,k) in CV.items():
    b=crop(op(T[h]+'.png')); b.save(f'forms/{h}_3.png'); pad(f'forms/{h}_3.png',w,k,f'forms/b_{h}3.png')
f=crop(op(T['falconry']+'.png')); cut(f,66,22).save('forms/falconry_2.png'); pad('forms/falconry_2.png',*CV['falconry'],'forms/b_falconry2.png')
cut(f,58,40).save('forms/falconry_1.png'); pad('forms/falconry_1.png',*CV['falconry'],'forms/b_falconry1.png')
for m_ in ('watchman','skiff','falconer','clerk','alchemist','smith'): crop(op(M[m_]+'.png')).save(f'forms/m_{m_}.png')
def pm(n,w,h):
    im=crop(op(f'forms/m_{n}.png')); c=Image.new('RGBA',(w,h)); c.alpha_composite(im,((w-im.width)//2,h-6-im.height)); c.save(f'forms/bm_{n}.png')
pm('watchman',64,80); pm('skiff',112,96); pm('falconer',64,80); pm('clerk',64,80); pm('alchemist',64,80)
KM=' Keep the same person, face, size, pose, position and outline. No crosses, no letters, no ground.'
def em(n,src,d,seeds=(1,2)): return [dict(name=f'fme_{n}_s{s}',tool='edit_image_pro_flash',args=dict(description=d+KM,image_url=src,seed=s)) for s in seeds]
KS=' Keep the same boat, the same two people, their size, pose, position and outline. No crosses, no letters, no water.'
def es(n,d,seeds=(1,2)): return [dict(name=f'fme_{n}_s{s}',tool='edit_image_pro_flash',args=dict(description=d+KS,image_url='forms/bm_skiff.png',seed=s)) for s in seeds]
if __name__=='__main__':
    J=[]; t='forms/b_trapsmith3.png'
    J+=ed('trap_1',t,"The same trap maker's forge when it was new and poor: an open workshop of rough wooden posts under a patched canvas awning instead of the slate roof, a small stone forge with a fire, an anvil, one iron bear trap hanging from a post. No crane, no stone walls.")
    J+=ed('trap_2',t,"The same trap maker's forge half way through being built up: a plain brown plank roof instead of slate, rough timber walls, the same glowing forge door, a smaller bear trap on the front. No crane on the roof.")
    J+=ed('trap_a',t,"The same forge making jaw traps: a big steel cog wheel stands on the ridge of the roof, a large open bear trap with sharp steel teeth hangs on the front wall, coiled steel springs and iron jaws are stacked at the left, a small steel blue pennant.")
    J+=ed('trap_b',t,"The same forge making land mines: red clay jars and round black iron balls are stacked at the front left behind a low wall of sandbags, a round iron plate with rivets hangs on the front wall instead of the bear trap, a small red pennant on the roof, orange soot on the chimney.")
    t='forms/b_goldworks3.png'
    J+=ed('gold_1',t,"The same gold smelter when it was new and poor: a low flat stone furnace house with a plain grey slate lid roof and no attic, the same burning furnace mouth, a shorter chimney, only one small stack of gold coins. No flag, no gold ball, no gold heap.")
    J+=ed('gold_2',t,"The same gold smelter half way through being built up: the red tiled roof lower and without the attic window, the furnace mouth, the yellow flag, two small stacks of coins. No gold ball on the roof and no gold heap.")
    J+=ed('gold_a',t,"The same gold smelter made a royal mint: clean pale cream stone, a deep royal blue tiled roof, a small gold crown on the roof ridge instead of the ball, a royal blue flag, an iron coin press with a big screw handle at the right, neat tall stacks of gold coins.")
    J+=ed('gold_b',t,"The same smelter taken over by an alchemist: a sea-green tiled roof, a pale green flag, a shelf of coloured glass flasks on the wall, a copper still with a curling pipe at the right instead of the gold heap, green glowing windows, green-tinted flames in the furnace, a little creeping vine.")
    t='forms/b_riverwatch3.png'
    J+=ed('river_1',t,"The same river dock when it was new and poor: only the plank pier on its wooden piles, with one plain post carrying a small lit lantern where the tower stood and a coil of rope. No tower, no hut, no roof.")
    J+=ed('river_2',t,"The same river dock half way through being built up: the plank pier on piles, a short plain lantern post half as tall instead of the tower, a small brass bell on a wooden frame where the hut stood, some barrels and rope. No hut, no roof.")
    J+=ed('river_a',t,"The same river dock run by a harbour patrol: royal blue tiled roofs on the lantern tower and the hut, fresh paler timber with white painted trim, a royal blue pennant on the hut, a rack of oars, a brass bell.")
    J+=ed('river_b',t,"The same river dock run by fire raisers: dark red tiled roofs, blackened tarred timber, a black iron cauldron of bubbling pitch over a small fire on the pier's end, a red pennant on the hut, small barrels of pitch.")
    J+=ed('falc_1','forms/b_falconry1.png',"The same falconry tower when it was new and poor: a simple open lookout stand of rough timber posts and cross braces with a ladder up the front and no walls, the same round wooden deck and rail on top, one plain perch. No stone base, only a few stones round the feet. The deck is empty.")
    J+=ed('falc_2','forms/b_falconry2.png',"The same falconry tower half way through being built up: the timber framed plaster walls on the stone base, plainer, with a small door in the stone base, one perch post on the deck. Mend the seam in the middle. The deck is empty.")
    t='forms/b_falconry3.png'
    J+=ed('falc_a',t,"The same falconry tower made a royal aviary: royal blue painted timbers, clean white plaster, a gold band under the deck, two tall gilded round bird cages hang from the perch posts, a royal blue pennant. The deck is empty.")
    J+=ed('falc_b',t,"The same falconry tower made a court of war hawks: dark timbers, deep purple cloth banners with a gold feather down the front, iron spikes on the perch posts, a gold trimmed deck rail, a purple pennant. The deck is empty.")
    J+=em('watch_a','forms/bm_watchman.png',"The same old man in a royal blue coat with white trim and a blue cap.")+em('watch_b','forms/bm_watchman.png',"The same old man in a dark red coat blackened with soot and a leather apron, his cap dark red, the lantern on his staff burning orange.")
    J+=em('falc_a','forms/bm_falconer.png',"The same falconer dressed in royal blue with gold trim and a blue hat with a white feather, the falcon on the glove is pale grey and white.")+em('falc_b','forms/bm_falconer.png',"The same falconer dressed in deep purple with dark leather and a purple hat with a gold feather, the hawk on the glove is dark brown with a steel hood.")
    J+=es('skiff_a',"The same rowing boat painted royal blue with a white stripe, both people wear royal blue coats.")
    J+=es('skiff_aa',"The same rowing boat made grand for the crown's navy: painted royal blue with gold trim and a gold figurehead at the bow, a tall royal blue and gold pennant at the stern, both people wear royal blue coats with gold shoulder pieces and dark cocked hats.")
    J+=es('skiff_ab',"The same rowing boat of harpooners: a heavy harpoon gun with a big barbed steel harpoon and a coil of rope is mounted at the bow instead of the musket, held by the standing person, both people wear sea-green coats.")
    J+=es('skiff_b',"The same rowing boat tarred black with dark red trim, the standing person holds up a burning orange fire pot ready to throw instead of the musket, both people wear dark red coats.")
    J+=es('skiff_ba',"The same rowing boat tarred black and packed with red barrels and pitch jars, glowing embers along its edge, the standing person holds a big flaming clay pot overhead instead of the musket, both people wear charred black and red coats and leather hoods.")
    J+=es('skiff_bb',"The same rowing boat with iron plates along its sides and a heavy iron chain hanging in loops from bow to stern, the standing person holds a short thick iron blunderbuss instead of the musket, both people wear dark grey coats.")
    J+=[dict(name='fo_eagle',args=dict(description="A sky knight riding a huge war eagle: a brown and white golden eagle with wide spread wings and big talons, flying toward the lower right, a knight in silver and royal blue armour in the saddle holding a lance. "+LOOK+"One single flying figure, whole and centred, a clear margin on every side, no ground, no shadow, no text, no crosses.",width=112,height=96,seed=1,style_image_url='sty_small.png',style_copy=['outline','detail','shading'],reference_images=[{'url':'forms/m_falconer.png','usage':'a person of the same army: match the size of the rider to this person'}]))]
    json.dump(J,open('d1.json','w')); print(len(J))
