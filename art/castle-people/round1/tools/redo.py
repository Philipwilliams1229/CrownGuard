"""redo.py: second tries at the three weak A's (no picture of today's figure: it is what made them childlike) -> redo.json."""
import json
from jobs import CL
P="A grown man of about thirty with a normal-sized adult head, broad shoulders and long legs, about seven heads tall, NOT chibi, not a child. "
R={'yeoman':(48,56,"A militia swordsman: a worn floppy-brimmed straw farmer's hat with a rounded crown and a ragged edge, stubble on his chin, a padded tan jacket with a leather belt and leather shoulder strap, white leg wraps, brown shoes, a short steel sword in one hand and a small round wooden buckler with an iron boss in the other. "),
'farmer':(48,60,"A farmer called up to fight: a worn straw hat with a rounded crown and a ragged brim, reddish hair and a short red beard, a rough tan wool tunic with a rope belt and rolled sleeves, dark trousers, white leg wraps, brown shoes, holding a long three-pronged pitchfork upright. "),
'levyknight':(48,60,"A knight of the crown's levy: a steel open-faced helmet with a small red plume, a stern bearded face, steel plate on shoulders, arms and legs, a crimson tabard with gold trim, a straight longsword held low in one hand and a crimson shield with a gold border in the other. ")}
json.dump([dict(name='r_A_'+k,args=dict(width=w,height=h,seed=5,style_image_url='../style/sty_small.png',style_copy=['outline','detail','shading'],description=d+P+CL)) for k,(w,h,d) in R.items()],open('redo.json','w'))
