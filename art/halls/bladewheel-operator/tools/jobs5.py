import json
from jobs4 import A
C='out/r3_crank_1/0.png'
json.dump([A('work_crank3',C,"She turns the big wooden wheel round and round by its handle with both hands, her body rocking down and up with each turn, the wheel's spokes spinning. The timber frame and her feet stay planted."),A('rest_crank3',C,"She rests: she breathes gently, turns her head to look around and blinks. The wheel does not turn, her hands stay on it.")],open('j5.json','w'))
