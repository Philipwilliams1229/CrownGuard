"""The pedaller again (the first was a bicycle), and the working / resting moves of the others."""
import json,sys
from jobs1 import P,C
R=[dict(url='man_musketeer.png',usage='only the body proportions, height, head size, pixel size and finish; NOT the clothes, hat or gun'),dict(url='out/r1_pedal/0.png',usage='the man: his cap, goggles, face, scarf and clothes. NOT the vehicle: no bicycle')]
D="A lean inventor in a brown leather flying cap with brass goggles and a long orange scarf, an olive green jacket, tan breeches, tall boots, working a medieval foot-powered machine that does not move. He sits upright on a wooden stool at the left, seen from the side facing right. In front of him one single big wooden spoked flywheel with an iron rim is held between two thick oak posts standing on heavy timber feet flat on the ground; his boots push a wooden treadle board that turns it, his gloved hands hold a wooden rail on the post. Only ONE wheel, lifted clear of the ground. Not a bicycle, not a vehicle, no handlebar."
ends=lambda n,k:dict(first_frame_url=f'out/{n}/{k}.png',last_frame_url=f'out/{n}/{k}.png',frame_count=16,view='low top-down',direction='east')
K=dict(crank=14,lever=5,rope=10,warden=10)
if len(sys.argv)>2: K[ 'pedal2']=int(sys.argv[2])
WORK=dict(crank="She turns the big iron wheel round and round by its handle with both hands, her body rocking down and up with each turn, the wheel's spokes spinning. The timber frame and her feet stay planted.",
 lever="He hauls the iron lever back towards himself with his whole body leaning back, the brass cog turning, then pushes it forward again and is back upright. The iron box and his feet stay planted.",
 rope="He heaves on the rope hand over hand, leaning far back with a strong pull, the wooden drum spinning as the rope unwinds, then he reaches forward and grips again. The drum and his feet stay in place.",
 warden="He shoves the wooden bar forward with his whole weight and draws it back, over and over, the capstan post turning a little each time. The post stays in place, his feet stay planted.",
 pedal2="He pumps the treadle with his boots, his knees rising and falling, the big wheel spinning round fast, his orange scarf fluttering. The stool, the posts and the frame stay perfectly still.")
REST=dict(crank="She rests: she breathes gently, turns her head to look around and blinks. The wheel does not turn, her hands stay on it.",
 lever="He rests: he breathes gently, looks around and blinks, his hands stay on the lever, nothing else moves.",
 rope="He rests, holding the rope still: he breathes and rolls his shoulders a little. The drum does not turn.",
 warden="He rests, leaning on the bar: he breathes, his head turns to look around. The post does not move.",
 pedal2="He rests on the stool with his feet still: he breathes, his scarf stirs lightly in the breeze. The wheel does not turn.")
if sys.argv[1]=='a':
    J=[dict(name='r2_pedal2',args=dict(description=D+P.replace('the same height (about 48 pixels)','the same size')+C,width=64,height=64,seed=21,style_image_url='sty_small.png',style_copy=['outline','detail','shading'],reference_images=R))]; ks=['crank','lever','rope','warden']
else: J=[]; ks=['pedal2']
for k in ks:
    n=('r2_' if k=='pedal2' else 'r1_')+k
    J+=[dict(name='work_'+k,tool='animate_image_pixminimax',args=dict(description=WORK[k],seed=5,**ends(n,K[k]))),dict(name='rest_'+k,tool='animate_image_pixminimax',args=dict(description=REST[k],seed=5,**ends(n,K[k])))]
json.dump(J,open(f'j2{sys.argv[1]}.json','w'))
