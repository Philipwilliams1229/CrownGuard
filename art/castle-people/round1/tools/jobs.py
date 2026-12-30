"""jobs.py: every prompt of the castle people's first round -> jobs.json (run from a work folder holding today/ and style/)."""
import json
CL=("Full-body character standing in a relaxed ready pose, facing three-quarters toward the lower right, feet on the ground, whole figure and whole weapon visible, nothing cut off. "
"Clear readable face with eyes and nose, natural adult proportions. Dark near-black outline, crisp hard-edged pixels, few strong tone steps, matching the style image. "
"No ground, no shadow, no text, no crosses or religious symbols. ")
M={ # who: (w,h, today's picture, A = today's updated, B = fresh, all of B in the crown's royal blue and gold)
'guard':(48,64,'guard',"A castle gate guard: an open round steel helmet with a mail hood, a crimson tabard with a gold hem over mail, dark boots, a leather belt, holding a tall halberd upright beside him, its steel axe head and spike above his head.",
 "A castle gate guard, a fresh design: a broad-shouldered man with a short brown beard under a wide-brimmed steel kettle helmet, a royal blue tabard with a gold crown on the chest and a gold hem over a mail shirt, steel shoulder guards, holding a tall halberd upright beside him."),
'plateguard':(48,64,'guard',"A veteran castle gate guard in heavy plate: a closed steel helmet with a narrow eye slit and a short crimson plume, thick polished plate armour, a crimson half-tabard with a gold hem, holding a big tall halberd upright beside him.",
 "An elite castle gate guard in the heaviest plate, a fresh design: massive layered steel shoulder plates, a great helm with a gold brow band and a short royal blue crest, a royal blue waist cloth edged in gold, a long broad-bladed halberd with a gold collar held upright beside him."),
'farmer':(44,60,'farmer',"A farmer called up to fight: a wide yellow straw hat, reddish hair, a rough tan wool tunic with a rope belt, dark trousers, white leg wraps, brown shoes, holding a long three-pronged pitchfork upright.",
 "A village militia woman, a fresh design: a sturdy farm wife with a braid of dark hair under a faded blue headscarf, rolled-up cream sleeves, a patched brown leather apron over a grey-blue dress, heavy boots, a determined face, holding a long three-pronged pitchfork ready in both hands."),
'yeoman':(48,56,'yeoman',"A militia swordsman: a wide yellow straw hat, a padded tan jacket with a leather belt, white leg wraps, brown shoes, a short steel sword in one hand and a small round wooden buckler with an iron boss in the other.",
 "A town militia swordsman, a fresh design: a lean young man in a simple iron skull cap, a quilted cream padded jacket, a royal blue sash across the chest, brown trousers and boots, a short broad sword in one hand and a round wooden shield painted half blue half cream in the other."),
'levybow':(48,56,'levybow',"A militia archer: a brown cloth hood, an olive-brown tunic, leather belt and boots, a quiver of white-feathered arrows on his back, a short wooden bow held in his hand.",
 "A militia huntsman archer, a fresh design: a grey-bearded old poacher in a flat leather cap, a fur-collared brown jerkin with a small royal blue scarf, a quiver at his hip, a short curved wooden bow held in his hand."),
'levyknight':(48,60,'levyknight',"A young knight of the crown's levy: a steel helmet with an open face and a red plume, steel plate on arms and legs, a red tabard with gold trim, a straight sword in one hand and a small red shield in the other.",
 "A sworn knight of the crown's levy, a fresh design: a pointed steel helmet with a nose guard and mail collar, a long royal blue coat with a broad gold hem over mail, steel knee plates, a longsword in one hand and a tall teardrop shield, royal blue with a gold border, in the other."),
'wallbow':(52,60,'wallbow',"A castle wall archer: a dark brown leather hood, a wine-red tunic with small gold trim, a leather bracer, grey trousers, brown boots, a quiver of white-feathered arrows on his back, a tall wooden longbow held in his hand, bow lowered at rest.",
 "A castle wall archer, a fresh design: a sharp-eyed clean-shaven man in a steel skull helmet with a mail neck guard, a royal blue padded coat with gold buttons and a gold hem, a leather shoulder cape, a quiver on his back, a tall pale yew longbow held upright in his hand."),
'wallcross':(56,60,'wallbow',"A castle wall crossbowman: a dark brown leather hood under a steel cap, a wine-red tunic with small gold trim over mail, leather gloves and boots, a quiver of short bolts at the hip, holding a big heavy steel crossbow across his body.",
 "A castle siege crossbowman, a fresh design: a stocky man with a black moustache in a wide steel kettle helmet, a royal blue brigandine studded with gold rivets, thick leather gloves, a bolt case at the hip, holding a huge heavy crossbow with a steel bow across his body."),
'court':(48,64,'court',"A court wizard of the king's castle: a long white beard, a tall pointed purple hat with a gold band and gold stars, a long purple robe with gold trim, holding a wooden staff with a golden two-pronged head cradling a small glowing violet crystal.",
 "A court wizard of the king's castle, a fresh design: a tall elderly woman with silver hair in a bun and a calm stern face, a royal blue velvet robe with wide sleeves lined in violet, a high stiff collar, a heavy gold chain, holding a slender golden staff topped with a glowing violet orb. No hat."),
'archmage':(52,64,'archmage',"The king's archmage: a very long white beard, a tall bent pointed purple hat with gold bands and stars, layered deep purple robes with broad gold borders and a gold shoulder mantle, holding a tall ornate golden staff with a large glowing violet crystal.",
 "The king's archmage, a fresh design: a commanding bald dark-skinned man with a braided grey beard and a thin gold circlet, long royal blue and violet robes with broad gold borders, a star-patterned violet cape, holding a tall ornate golden staff whose ringed head carries a large glowing violet crystal."),
}
J=[]
for k,(w,h,r,a,b) in M.items():
    base=dict(width=w,height=h,style_image_url='../style/sty_small.png',style_copy=['outline','detail','shading'])
    J.append(dict(name='A_'+k,args=dict(base,description=a+' '+CL,seed=1,reference_images=[{'url':f'../today/{r}.png','usage':"who this is: keep his clothes, colours, headwear and weapon where the words agree; redraw him in the style image's look"}])))
    J.append(dict(name='B_'+k,args=dict(base,description=b+' '+CL,seed=2)))
json.dump(J,open('jobs.json','w')); print(len(J))
