import json
from mk import *
S='sty_small.png'
J=[man('r_mA_warden',"A frost mage: an old man with a short white beard in a tall soft pointed pale ice-blue wizard hat with a white fur brim, long white and pale-blue robes with silver and gold trim, a blue shoulder mantle, holding a gold staff topped with a glowing ice-blue crystal. A wizard, not a priest, no mitre.",48,68,'tfig/priest.png',seed=4,sty=S),
man('r_mB_knight',"A crown man-at-arms, a fresh design: half plate over a quartered blue and gold surcoat, an open steel sallet helmet, a determined young face, a small blue and gold kite shield painted with a crown, a longsword held point down. Small figure, a clear empty margin above the helmet and below the boots.",60,68,seed=5,sty=S)]
json.dump(J,open('redo2.json','w'))
