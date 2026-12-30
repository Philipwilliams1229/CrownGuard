"""redo2.py: the capped ranger came out too big and lost the top of his cap."""
import json
A={j['name']:j['args'] for j in json.load(open('jobs.json'))}
t=dict(A['R2_archer'],width=52,height=64,seed=62); t['description']="A lean man of ordinary build seen whole, small in the picture, with clear empty space above his cap. "+t['description'].replace('with one long pale feather','with one short pale feather').replace('a moss green short cape on his shoulders over','no cape or cloak,')
json.dump([dict(name='S2_archer',args=t)],open('redo2.json','w'))
