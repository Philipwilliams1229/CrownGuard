# new bombardiers (the owner: the squat grinning one "doesn't look like he belongs in the game")
import json
from mk import *
P=" NORMAL HUMAN PROPORTIONS: a small head, about five heads tall, long straight legs, a slim upright build, exactly the same height, head size and proportions as the musketeer in the reference. A serious calm face, no grin, no big head, not chibi, not squat, not a cartoon."
B=" He holds one round black iron bomb with a short lit fuse in his hand at chest height, away from his face."
D=dict(
 grenadier="A royal grenadier, the musketeer's comrade: a wide black hat turned up at one side with a dark red plume, a deep crimson long coat with a tan leather belt across the chest hung with small round bombs, brown moustache, dark breeches, tall black boots."+B,
 oldgunner="A weathered old master gunner: short grey beard, a soft dark red cloth cap, rolled up cream shirt sleeves, a long brown leather apron over dark trousers, heavy leather gloves, soot on the apron, brown boots."+B,
 sapper="A siege sapper: a plain round steel kettle helmet with a brim, a thick quilted dark ochre padded coat to the knee, a brown leather satchel of bombs at the hip, dark leather gauntlets, brown boots, a short dark beard."+B,
 powdergirl="A young woman powder maker: dark brown skin, black hair in a long braid under a red headscarf, brass goggles pushed up on the headscarf, a rust orange jacket, a long dark leather apron, thick gloves, dark trousers and boots."+B.replace('He','She').replace('his','her'),
 masked="A powder master in a dark brown leather hood with round brass goggles over his eyes and a charcoal scarf over his mouth, a long dark grey coat with crimson trim and brass buckles, a belt of powder flasks, long gloves and tall boots."+B,
 bruiser="A tall strong bomb thrower: bald head, a full black beard, bare muscled arms with leather bracers, a sleeveless crimson tunic, a wide belt with a brass buckle, a leather strap across the chest hung with small bombs, dark trousers and boots."+B)
if __name__=='__main__':
    J=[dict(name='g_'+k,args=dict(description=d+P+" Full-body character standing in a relaxed ready pose, facing three-quarters toward the lower right, feet on the ground, whole figure visible. "+LOOK+" One single figure, a clear margin on every side, no ground, no shadow, no text, no crosses, no skulls.",width=48,height=64,seed=3,style_image_url='sty_small.png',style_copy=['outline','detail','shading'],reference_images=[{'url':'forms/bm_musketeer.png','usage':'only the body proportions, height, head size, pixel size and finish; NOT the clothes, hat or gun'}])) for k,d in D.items()]
    json.dump(J,open('g1.json','w')); print(max(len(j['args']['description']) for j in J))
