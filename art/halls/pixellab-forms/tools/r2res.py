import sys; sys.argv=['x']
from r2look import *
o=lambda n:f'out/r2_{n}/0.png'
import os
f=[o(f'champ_s{i}') for i in (1,2,3)]+[o(f'throne_s{i}') for i in (1,2)]
grid(f[:3],(10,28,112,146),6,'r2/res1.png',3)
f=[o(f'{n}_s{i}') for n in('throne','cloud','bolts','bird','crystals') for i in (1,2)]; f=[q for q in f if os.path.exists(q)]
grid(f,(4,6,110,110),4,'r2/res2.png',4)
p=[o(f'paladin_s{i}') for i in (1,2)]; p=[q for q in p if os.path.exists(q)]
if p: grid(['man_paladin']+p,(0,0,56,68),8,'r2/res3.png',3)
