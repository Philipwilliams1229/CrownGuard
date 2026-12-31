import json,os
from j1txt import SAME
H=os.getcwd()
NOS=" Change only this: take away the bowstring completely, everywhere. No cream or white string is left at all, neither between the gold bow tips nor across the blue stock nor over the grey post; where the string crossed something, paint that thing whole again (plain blue stock, plain grey post, brown legs)."
J=[('L_load','g_level',SAME+NOS+" The bolts stay exactly as they are: the first a slim steel point, the second a big blunt steel ram head, the third a steel harpoon with two barbs."),
('L_loose','out/loose_level/0',SAME+NOS+" The groove along the top of each blue stock is empty: no bolt, no shaft; the top edge of the stock is a clean straight blue edge with a dark outline. Remove any white specks.")]
json.dump([dict(name=n,tool='edit_image_pro_flash',args=dict(image_url=f'{H}/{f}.png',description=d,seed=5,no_background=True)) for n,f,d in J],open('j2.json','w'))
