"""heroes2.py -> heroes2.json: four second tries (two too tall beside Hale, one cut off, one drawn as two men). The canvas sets the size."""
import json
import heroes
from jobs import CL
A={j['name']:j['args'] for j in json.load(open('heroes.json'))}
M=" ONE single man only. The whole figure fits inside the picture with a clear empty margin on every side: helmet, boots and the whole halberd head."
def again(n,w,h,extra='',**k): a=dict(A[n],width=w,height=h,seed=31,**k); a['description']+=extra; return dict(name=n.replace('H','K',1),args=a)
J=[again('H1_guard',44,58),again('H1_plateguard',44,58),again('H2_plateguard',52,60,M)]
c=dict(A['H1_wallcross'],width=52,height=56,seed=31); c.pop('reference_images')
c['description']="ONE single castle wall crossbowman, alone: a wide steel kettle helmet, a brown moustache, a forest green hood lying on his shoulders, a forest green padded coat with a brown leather harness, one steel shoulder plate, thick brown gloves and boots, holding one big heavy crossbow with a steel bow across his body. "+CL
J.append(dict(name='K1_wallcross',args=c)); json.dump(J,open('heroes2.json','w'))
