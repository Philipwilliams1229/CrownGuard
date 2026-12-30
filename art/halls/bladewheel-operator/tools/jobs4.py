"""The redressed men's moves, the crank woman's medieval clothes, and the armoured man's work again (the post had turned into a mallet)."""
import json
ends=lambda f:dict(first_frame_url=f,last_frame_url=f,frame_count=16,view='low top-down',direction='east')
A=lambda n,f,d,s=5:dict(name=n,tool='animate_image_pixminimax',args=dict(description=d,seed=s,**ends(f)))
PED,LEV,ROP,WAR='out/r3_pedal_1/0.png','out/r3_lever_2/0.png','out/r3_rope_1/0.png','out/r1_warden/10.png'
wd="He walks on the spot pushing the wooden bar: his legs take short heavy steps, his shoulders rock, both fists stay on the bar and the bar stays fixed in the top of the post. The post keeps its shape and place and only its wood grain slides round as it turns. No hammer, no mallet."
J=[A('work_pedal3',PED,"He pumps the wooden treadle with his feet, his knees rising and falling in turn, the big spoked wheel spinning round fast, the tail of his hood swinging. The stool, the post and the frame stay perfectly still."),
 A('rest_pedal3',PED,"He rests on the stool with his feet still: he breathes gently and turns his head to look around. The wheel does not turn."),
 A('work_lever3',LEV,"He hauls the wooden lever back towards himself with his whole body leaning back, the wooden cog turning, then pushes it forward again and is back upright. The oak block and his feet stay planted."),
 A('rest_lever3',LEV,"He rests: he breathes gently, looks around and blinks, his hands stay on the lever, nothing else moves."),
 A('work_rope3',ROP,"He heaves on the rope hand over hand, leaning far back with a strong pull, the wooden drum spinning as the rope unwinds, then he reaches forward and grips again. The drum and his feet stay in place."),
 A('rest_rope3',ROP,"He rests, holding the rope still: he breathes and rolls his shoulders a little. The drum does not turn."),
 A('work_warden3',WAR,wd,7),A('work_warden4',WAR,"He strains against the bar, pushing forward with bent knees and easing back, his hands never leaving the bar. The wooden post and its iron bands do not change at all.",9)]
K=" Keep her exact pose, hands, face, hair, headscarf, size, position, outline and pixel style, and the timber frame exactly as it is. Medieval 13th century craftswoman's clothes only, nothing modern. No crosses, no text, no ground."
J+=[dict(name=f'r3_crank_{s}',tool='edit_image_pro_flash',args=dict(image_url='out/r1_crank/14.png',seed=s,description="Change only the woman's clothes and the wheel. She now wears a teal wool medieval tunic dress to the knee with rolled sleeves, a rope belt, a plain leather apron over it, dark brown hose and simple soft leather ankle shoes. The iron wheel becomes a heavy wooden spoked wheel with an iron rim, the same size."+K)) for s in (1,2)]
json.dump(J,open('j4.json','w'))
