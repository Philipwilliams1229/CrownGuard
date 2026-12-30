"""redo.py -> redo.json: the great helm came with a gold cross on it; the mason was cut off at the feet."""
import json
A={j['name']:j['args'] for j in json.load(open('jobs.json'))}
t=dict(A['R2_templar'],seed=61); t['description']=t['description'].replace("a flat-topped steel great helm with a gold band and one straight dark eye slit","a smooth rounded plain grey steel helm that covers the whole face, with one single dark horizontal eye slit and nothing else on it: no gold on the helm, no vertical bar, no nose strip")
m=dict(A['R1_mason'],width=52,height=60,seed=61); m['description']="A short stout man seen whole from cap to boots, his boots and legs fully visible, small in the picture. "+m['description']
json.dump([dict(name='S2_templar',args=t),dict(name='S1_mason',args=m)],open('redo.json','w'))
