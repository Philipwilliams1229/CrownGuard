import json
from mk import *
E="The top is a wide flat EMPTY open deck, open to the sky, where a crew will stand. "
S='sty_small.png'
T={ # hall: (w,h, A, B)
'knight':(92,112,"A small knights' guardhouse: low stone and timber walls, a big red tile roof, a small round stone turret with a pointed red roof, a sharpened log palisade behind, a red pennant, a plain red shield on the wall, a rack of spears and a small campfire in front.",
 "A compact stone barracks gatehouse, a fresh design: two squat round towers with pointed blue slate roofs either side of an arched gate with a raised iron portcullis, blue and gold banners bearing a crown, a straw training dummy and a sword rack beside it."),
'wizard':(96,164,"A tall round wizard's tower of pale violet-grey stone with a crenellated flat top, gold bands, small lit windows, purple banners with gold trim, an arched wooden door, and a tall slim gold crescent arch rising behind the roof with a small violet crystal at its tip. "+E,
 "A slender mage's tower, a fresh design: dark slate-blue stone, flaring brackets under a wide round balcony platform with a low carved rim, glowing violet crystals growing out of the walls, tall pointed lit windows, a small steep-roofed stair turret clinging to one side. "+E),
'spiker':(84,108,"A low round stone drum tower carrying one huge horizontal steel wheel on a short iron axle, the wheel's rim ringed with long sharp spikes, a small red pennant, a hanging lantern, a grindstone at its foot.",
 "A spinning blade engine, a fresh design: a squat octagonal timber engine house bound with riveted iron, open sides showing big bronze gears, and on top a massive steel saw-toothed wheel lying flat on a thick vertical axle with a second smaller spiked wheel above it."),
'catapult':(92,96,"A wooden siege catapult seen from the side: heavy timber frame on spoked wheels, a long throwing arm with a big round boulder in its cup, a tall upright post, ropes, iron bands, a small red pennant, a hanging lantern.",
 "A mighty war catapult, a fresh design: dark oak frame reinforced with riveted steel plates and brass fittings, a carved ram's head at the front, a long curved throwing arm with an iron basket holding a boulder, thick twisted rope springs, big iron-shod wheels, a blue banner."),
'support':(76,120,"A frost altar: a stepped pale stone dais beneath a tall freestanding square stone arch, a glowing ice-blue crystal set in the keystone, pale blue banners hanging inside the pillars, frost on the steps, the space under the arch EMPTY.",
 "A frost shrine, a fresh design: a round stepped stone dais carved with glowing snowflake runes, a half ring of tall jagged blue ice shards rising behind it like the back of a throne, two silver braziers of cold blue flame, icicles; the middle of the dais is EMPTY."),
'trapsmith':(100,128,"An open-fronted smithy: wide mossy shingle roof on thick timber posts, a tall stone chimney, a glowing forge, an anvil on a stump, hanging tools, a round grindstone, a grey pennant.",
 "A trap maker's workshop, a fresh design: a squat stone and iron workshop with a steep dark slate roof, one broad open arch glowing with forge light, a giant steel bear-trap jaw mounted over the arch as its sign, racks of iron spikes and coiled chains, a small crane arm."),
'goldworks':(88,128,"A royal mint: a sturdy square stone house with a red tile roof topped by a gold ball, a tall stone chimney, an arched furnace mouth full of fire, a small round-topped door, stacks of gold coins in front, a yellow pennant.",
 "A royal treasury mint, a fresh design: a round building of cream stone with a gilded ribbed dome, a furnace hall at its side with a spout pouring glowing molten gold into moulds, open treasure chests brimming with coins, blue and gold banners."),
'riverwatch':(88,100,"A small timber river dock standing on thick wooden piles: plank deck, a little wooden hut with a red shingle roof and lit window, a hanging lantern on a post, a brass bell, a blue pennant.",
 "A river lookout on wooden piles, a fresh design: a small weathered boathouse with teal shingles and a short square signal tower topped by a big glowing brass lantern, a plank jetty in front, hanging nets, coiled rope, a rowing oar rack."),
'falconry':(92,148,"A tall round tower of pale cream stone with a crenellated flat top, ivy, small lit windows, an arched wooden door, an orange pennant and wooden falcon perches standing up from the battlements. "+E,
 "A falconer's tower, a fresh design: a stone foot carrying a tall timber-framed tower with cream plaster and latticed aviary windows, twig nests under the eaves, a broad round open wooden landing deck at the top with a low rail and two tall T-shaped perches. "+E),
'assassin':(100,104,"A tall pointed conical tent of dusk-violet canvas with dark seams, a black open doorway, a single wooden pole tip at the peak, a small wooden rack of knives beside it, no lights at all.",
 "A hidden assassins' lair, a fresh design: dark violet and black canvas stretched low between two gnarled dead trees over a half-buried stone stairway leading down into blackness, throwing knives stuck in a post, a raven feather charm, no lights at all."),
'gunpowder':(88,112,"A squat square stone powder house with a red iron-bound arched door and a flat timber deck on top with a wooden railing, powder barrels, a crate and a pile of iron cannonballs at its foot. "+E,
 "A gunners' bastion, a fresh design: a stout round red-brick bastion with a slanted stone base, a riveted copper powder magazine built into its side, sandbags and gabions round a broad gun deck, stacked powder kegs with red bands. "+E),
'sunforge':(88,104,"A sun forge: a round dais of black volcanic stone with two great curved black horns rising either side, gold bands round the horns, glowing gold lines in the dais, and a blazing golden shard of sunlight floating between the horns.",
 "A sun engine, a fresh design: a round marble plinth holding a great polished brass sun disc with pointed rays, a ring of tilted gold mirror petals focusing light into one big glowing amber crystal lens at its heart, brass gears at its base."),
'band':(92,132,"A round raised wooden bandstand with a gold-trimmed rail and a tall pointed blue and gold striped shell canopy curving up behind it, a blue pennant on top, a candle stand, a drum resting on the step. The stage is EMPTY.",
 "A royal musicians' stage, a fresh design: a round stepped stone stage with a carved gold rim, four tall poles with long blue and gold banners and strings of festive bunting between them, a huge gilded crown ornament at the back, lanterns. The stage floor is wide and EMPTY."),
}
M={ # man: (w,h, ref, A, B)
'knight':(56,64,"knight","A garrison knight in bright steel plate armour with an open-faced helmet and a blue plume, a dark blue tabard, a straight sword in his hand and a round plain steel shield.",
 "A crown man-at-arms, a fresh design: half plate over a quartered blue and gold surcoat, a steel sallet helmet pushed up from a young determined face, a tall kite shield painted with a gold crown, a longsword resting point down."),
'mage':(48,64,"mage","An old wizard with a long white beard and a tall pointed purple hat with gold stars, a long deep purple robe with gold trim, holding a gnarled wooden staff topped with a violet crystal.",
 "A tower mage, a fresh design: a dark-skinned scholar with long black braids and a short beard, a violet hooded mantle over layered plum and silver robes, a thick open spellbook in one hand and a small glowing violet orb floating over the other palm. No hat."),
'warden':(48,68,"priest","A frost mage in a tall pointed white and gold cap, long white and pale-blue robes with gold trim, a short white beard, holding a gold staff topped with a glowing ice-blue crystal.",
 "A frost warden, a fresh design: a pale calm woman with long silver-white hair, a jagged crown of blue ice, a layered ice-blue gown with a white fur collar and silver belt, one raised open hand with frost swirling over it."),
'engineer':(48,60,"engineer","A siege engineer in brown leather work clothes, brass goggles pushed up on brown hair, tool belt, heavy boots, holding a big iron wrench.",
 "A siege engineer, a fresh design: a burly bald man with a thick ginger beard, rolled-up cream sleeves, a scarred leather apron with tools in its pockets, a red neckerchief, a huge wooden mallet over his shoulder."),
'smith':(48,60,"smith","A bearded trapsmith in a brown flat cap, brown shirt and a leather apron, thick gloves, holding a smith's hammer.",
 "A trapsmith, a fresh design: a sturdy soot-smudged woman with tied-up dark red hair, bare strong arms, a heavy black leather apron, holding an open steel bear trap in both hands with a chain hanging from it."),
'bombardier':(48,64,"bombardier","A bombardier in a tall dark fur cap with a red plume, a dark brown coat with a red collar, belt and boots, a moustache, holding a round black bomb with a lit sparking fuse.",
 "A bombardier, a fresh design: a grinning stocky man with a soot-blackened face, round goggles and singed blond hair, a padded crimson coat with brass buttons, a small powder keg strapped on his back, a lit round bomb held up in one hand."),
'musketeer':(52,64,"musketeer","A musketeer in a wide-brimmed black hat and dark navy coat with a leather bandolier, tall boots, holding a long musket upright across his body.",
 "A sharpshooter musketeer, a fresh design: a lean man with a pointed moustache, a wide grey hat with a big white feather, a teal cassock with silver edging, a long ornate musket resting on his shoulder."),
'alchemist':(48,60,"alchemist","An alchemist with a white beard in a dark green robe with gold trim, a round green cap striped with gold, a satchel, holding a glass flask of glowing green potion.",
 "An alchemist, a fresh design: a thin excited man with wild grey hair and round brass spectacles, a long mustard-yellow coat stained with colours, a belt of small coloured vials, a round flask of bubbling liquid gold in his hand."),
'clerk':(48,60,"clerk","A mint clerk in a neat blue coat with gold buttons, a blue cap with a white feather, dark breeches, holding an open ledger and a quill.",
 "A mint master, a fresh design: a portly cheerful man in a burgundy velvet coat with a white ruff, a flat black cap, a heavy gold chain of office, holding a small brass balance scale with coins."),
'watchman':(48,60,"watchman","A river watchman in a blue-grey coat, a pale wide-brimmed kettle hat, belt and boots, holding a brass spyglass.",
 "A river warden, a fresh design: a weathered old boatman with a white beard, a long ochre oilskin coat and a matching rain hat, tall boots, a coil of rope on his shoulder, holding a tall pole with a glowing lantern."),
'falconer':(56,64,"falconer","A falconer woman with long brown hair, a brown hat with a feather, a russet leather coat and boots, a thick leather glove, a brown falcon perched on her raised gloved fist.",
 "A hawk master, a fresh design: a tall man with cropped black hair and a feathered shoulder cape in cream and dark brown, a deep green tunic, leather bracers, a white gyrfalcon with spread wings landing on his raised arm."),
'blade':(52,56,"blade","An assassin in a dusk-violet hooded cloak with the lower face masked, dark leather armour, two short steel daggers ready in his hands, a low crouched ready stance.",
 "An assassin, a fresh design: a lithe figure in close-fitting black leather with a deep crimson sash and scarf, a plain bone-white half mask under a black hood, a long curved knife held in a reverse grip, throwing knives across the chest."),
'drummer':(48,64,"drum","A royal drummer in a dark blue coat with gold braid and white cross belts, a tall blue shako hat with a white plume, white trousers, black boots, playing a white and gold side drum at his hip with two sticks.",
 "A royal drummer, a fresh design: a lively young man in a puffed blue and gold striped doublet and hose, a soft blue beret with a long gold feather, a big round red-and-gold drum slung at his front, two drumsticks raised."),
'bass':(52,64,"bass","A big royal bass drummer in a dark blue coat with gold braid, a tall black bearskin hat with a white plume, white trousers, a large blue, white and gold bass drum on his chest, a padded beater in his hand.",
 "A kettle drummer, a fresh design: a huge broad-shouldered man with a thick black beard, a sleeveless blue tunic with gold trim and bare arms, a massive copper drum strapped to his belly, two padded mallets."),
'fife':(48,60,"fife","A young royal fife player in a dark blue coat with white cross belts, a small blue shako with a white plume, dark trousers, playing a small wooden fife held out sideways to the lips.",
 "A royal trumpeter, a fresh design: a woman in a long blue and gold tabard bearing a crown, a feathered cap over short blonde hair, raising a long straight golden trumpet with a small blue banner hanging from it."),
'major':(52,72,"major","A royal drum major in a dark blue coat with gold epaulettes, a very tall black bearskin hat with a white plume, white trousers, tall black boots, holding a long mace with a big golden ball head.",
 "A band master, a fresh design: an elegant silver-haired man with a curled moustache, a long royal blue tailcoat heavy with gold braid, a short gold cape, a plumed bicorne hat, holding up a slim golden conductor's staff."),
'skiff':(92,76,"skiff","A small wooden rowing boat seen from the side with two men in it: an oarsman in a red cap and grey shirt holding the oars, and a musketeer in a dark hat and blue coat aiming a musket; a lantern on the bow.",
 "A river patrol boat, a fresh design seen from the side: a sleek dark-green longboat with a carved swan prow and a brass swivel gun on the bow, a hooded boatman with one long pole at the stern and a gunner in a teal coat behind the gun."),
}
J=[]
for k,(w,h,a,b) in T.items(): J+= [tower('tA_'+k,a,w,h,f'today/{k}_c0.png'),tower('tB_'+k,b,w,h,seed=2)]
J2=[]
for k,(w,h,r,a,b) in M.items(): J2+=[man('mA_'+k,a,w,h,f'tfig/{r}.png',sty=S),man('mB_'+k,b,w,h,seed=2,sty=S)]
for j in J2:
    if 'skiff' in j['name']: j['args']['description']=j['args']['description'].replace('Full-body character standing in a relaxed ready pose, facing three-quarters toward the lower right, feet on the ground, whole figure visible.','The whole boat visible, bow to the right, no water.')
json.dump(J+J2,open('full.json','w')); print(len(J),len(J2))
