"""jobs.py -> jobs.json: round 1 of the gate ballista (run from a scratch folder: python3 jobs.py; python3 run.py jobs.json)."""
import json,os
R=os.path.abspath(os.path.dirname(__file__)+'/../round1/refs')+'/'
CL=(" It is seen from the camera of a top-down strategy game, looking down at it from a little above, so the top of the machine shows, and it POINTS TO THE LEFT, its bow at the left end and its winch at the right end."
 " Medieval siege engine. The whole machine fits inside the picture with a clear empty margin on every side. One single machine alone: no person, no ground, no floor, no shadow, no wall, no text, no cross."
 " Crisp hand-made pixel art, clean readable shapes, a dark one-pixel outline, three or four hard tones a surface, light from the upper left.")
REF=[dict(url=R+'archer_ba.png',usage='The game\'s finished style: materials, outline, shading and size of detail. Do not draw the tower, only take its finish.')]
J=[]
def job(n,d,refs=(),**k): J.append(dict(name=n,args=dict(description=d+CL,width=64,height=64,seed=11,reference_images=[*refs,*REF],**k)))
job('A_post',"A tall castle wall ballista: a great pale steel bow with a taut cream bowstring across the front of a thick golden-oak stock banded in dark iron, one long bolt with a big steel head and red feathers lying in the groove, a wooden winch drum with two crank handles at the back, all turning in an iron fork on a sturdy braced oak post with an iron-shod foot.",
 [dict(url=R+'today_deck.png',usage='The old drawing of this same machine on its castle tower: keep its idea (steel bow, golden oak stock, tall post), draw it far better and more solid, and leave out the castle.')])
job('B_carriage',"A massive castle ballista, a wide heavy siege engine: a squat square frame of thick oak beams with iron corner plates, two upright bundles of twisted rope springs held in iron washers, two short stout bow arms swept back, a thick cream bowstring, a long oak slide with one huge iron-headed bolt with red feathers, a big spoked windlass wheel at the back, standing on a broad low timber trestle with four splayed legs.")
job('C_royal',"The king's own gate ballista: a noble castle siege bow with wide steel bow limbs tipped in gold, a stock painted royal blue with bright gold bands and a gold lion's head at the muzzle, a taut cream bowstring, one long steel-headed bolt with blue feathers, a brass-bound winch with crank handles at the back, on a round dark iron turntable with a stout oak and iron pedestal and a small blue and gold cloth hanging from the stock.",
 [dict(url=R+'wallcross.png',usage='One of the castle\'s crossbowmen, for the royal blue and gold colours only. Do not draw him.')])
json.dump(J,open('jobs.json','w'))
