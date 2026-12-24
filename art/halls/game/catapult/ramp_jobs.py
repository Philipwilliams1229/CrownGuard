import json; from PIL import Image; import numpy as np
from ramp_guide import render
R='pics/%s_back.png'; J=[]   # run in this folder; the jobs go to scripts/pixellab/run.py
def D(iron): return ("Sprite sheet of ONE wooden log-rolling ramp seen from different sides, four pictures in a 2x2 grid. The TOP LEFT picture is finished: keep it exactly. The other three are rough block-outs of the same ramp turned to other headings: repaint them in exactly the style of the top left picture: hand-made detailed pixel art, many narrow rough round-edged planks of very dark weathered brown timber with visible wood grain, pale scuffs and dark gaps, uneven plank ends, "
 + ("heavy riveted dark iron straps across the planks and iron brackets on the posts" if iron else "grey riveted iron straps across the planks") + ", thick squared timber posts and diagonal braces, crisp black one-pixel outline, light from the upper left, dark shaded undersides. Keep the exact outline, size, position, angle and construction of each block-out. No log, no barrel, no flag, no people, no ground, no shadow. Transparent background.")
for f,sets in (('b',((0,22.5,45),(67.5,90,-22.5),(-45,-67.5,-90))),('ba',((0,22.5,45),(67.5,90,-22.5),(-45,-67.5,-90)))):
    ref=Image.open(R%f); a=np.array(ref); 
    if f=='b': pass
    ref=Image.fromarray(a).crop((14,24,118,128))
    for k,s in enumerate(sets):
        o=Image.new('RGBA',(208,208)); o.paste(ref,(0,0))
        for i,d in enumerate(s): o.paste(Image.fromarray(render(d,iron=f=='ba')),(((i+1)%2)*104,((i+1)//2)*104))
        n=f'raw/guide_{f}{k}.png'; o.save(n); J.append(dict(name=f'rm2_{f}{k}',tool='edit_image_pro_flash',args=dict(image_url=n,method='text',description=D(f=='ba'),no_background=True,seed=3)))
json.dump([j for j in J if '_b0' in j['name'] or '_b1' in j['name'] or '_b2' in j['name']],open('j6.json','w')); json.dump([j for j in J if '_ba' in j['name']],open('j7.json','w'))
