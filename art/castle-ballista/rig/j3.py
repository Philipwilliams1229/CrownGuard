import json,os
from j1txt import SAME
H=os.getcwd()
def D(load,aim):
    s=SAME
    if aim: s+=f" Each ballista has been tilted on its stand so its nose points {aim}; the tilting left torn, jagged, broken pixels. Redraw the tilted parts cleanly in exactly these poses and places: smooth curved steel bow arms with gold hooked tips and an unbroken dark outline, a straight smooth blue and gold stock, a gold winch with thin dark iron crank handles at the back, a small blue banner."
    else: s+=" Tidy the rough pixels only: a smooth unbroken top edge along the blue stock, a neat small blue trigger block on top of it near the winch, a clean gold nose holding the bow."
    if load: s+=" A straight bolt lies in the groove on top of the stock: the first has a slim steel point, the second a big blunt four-sided steel ram head, the third a steel harpoon head with two backward barbs. Keep those three heads different."
    else: s+=" There is no bolt: the groove on top of the stock is empty and nothing sticks out in front of the gold nose."
    return s+" There is NO bowstring at all on any of them: do not draw one. The third keeps its iron reel of grey chain, gold edged, standing on the stand. Remove every loose speck."
U,W="up to the left, towards the sky","down to the left, towards the ground"
J=[('up_L','GL_up',D(1,U)),('up_F','GF_up',D(0,U)),('dn_L','GL_down',D(1,W)),('dn_F','GF_down',D(0,W)),('lv_F','F1',D(0,None))]
json.dump([dict(name=n,tool='edit_image_pro_flash',args=dict(image_url=f'{H}/{f}.png',description=d,seed=7,no_background=True,use_color_palette_correction=True)) for n,f,d in J],open('j3.json','w'))
