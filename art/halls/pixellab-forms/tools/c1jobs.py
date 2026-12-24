# batch 1's change notes (owner, 2026-12-24)
from b1jobs import *
J=ed('catapult_2N','out/fe_catapult_1_s1/0.png',"The same pale light wood catapult, sturdier: ALL the beams stay the same light tan wood, and dark iron is used only for small parts: iron corner brackets with rivets at the joints, thin iron bands round the throwing arm, iron rims on the wheels. A small blue pennant flies from the pole.")
o='out/fe_spiker_a_s2/0.png'
J+=ed('spiker_abW',o,"The same machine made to cripple: instead of spikes, six short black iron chains hang from the wheel's rim and swing outward, each with a spiked iron ball at its end. Polished dark steel wheel with a thin brass ring. The wind wheel, lantern and grindstone stay.")
J+=ed('spiker_abX',o,"The same machine made to cripple: the wheel's rim carries eight broad curved sickle blades of bright polished steel, all sweeping the same way like a pinwheel, with dark red leather bindings where they meet the wheel. The wind wheel, lantern and grindstone stay.")
J+=ed('spiker_abY',o,"The same machine made to cripple: the wheel's rim is ringed with short barbed bright steel arrowheads like harpoon tips, a coil of rope wound round the axle under the wheel, a wooden bucket full of small four-pointed iron caltrops at the front right instead of the grindstone. The wind wheel and lantern stay.")
A2='an archer of the same company: match his size, build and proportions'
J+=[m('siege',"A siege crossbowman of a fortress: a slate grey hooded gambeson with a black leather harness, steel shoulder plate, black leather gloves, clean young face with short dark hair, a leather case of thick iron-headed bolts on his back, both hands low in front of him as if working a crank. No bow in his hands.",48,68,['forms/arch0.png'],[A2]),
 m('siege2',"A veteran ballista gunner: a dark steel kettle helmet with a wide brim, a grey moustache, a slate blue tunic over chain mail, a thick black belt, leather bracers, one hand raised pointing at a target, the other on his hip. No bow in his hands.",48,68,['forms/arch0.png'],[A2])]
json.dump(J,open('c1.json','w')); print(len(J))
