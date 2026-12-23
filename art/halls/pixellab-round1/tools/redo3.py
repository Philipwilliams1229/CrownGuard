import json
from mk import *
S='sty_small.png'; src=open('full.py').read(); ns={}; exec(src.split("J=[]")[0],ns); T,M=ns['T'],ns['M']
F=" Three-quarter view so BOTH eyes, nose and mouth show clearly."
J=[tower('tB_trapsmith',T['trapsmith'][3]+' Draw it with a clear empty margin on every side, every part complete.',116,128,seed=2)]
for k,sd in (('clerk',11),('watchman',12),('drummer',13),('fife',14),('major',15)):
    w,h=M[k][0],M[k][1]; J.append(man('r_mA_'+k,M[k][3]+F,w,h+(4 if k!='major' else 0),seed=sd,sty=S))
J.append(man('r_mB_warden',"A frost warden of the crown, a fresh design: a calm woman with warm human skin, rosy cheeks and long silver-white hair in a braid, a slim silver circlet set with an ice-blue gem, a pale ice-blue gown under a white fur-trimmed blue cloak, silver belt, one raised open hand with small ice shards swirling over it. A living human."+F,48,64,seed=16,sty=S))
J.append(man('r_mB_smith',"A trapsmith, a fresh design: a sturdy woman with tied-up dark red hair and strong bare arms, a heavy black leather apron, thick gloves, holding in front of her a wide open steel bear trap: two half-circle jaws lined with big sharp triangular teeth."+F,56,60,seed=17,sty=S))
json.dump(J,open('redo3.json','w')); print(len(J))
