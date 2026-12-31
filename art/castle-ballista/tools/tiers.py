"""tiers.py -> tiers.json: the four best grown into the two later upgrades (shield-breaker, chain harpoon) with edit_image_pro_flash."""
import json,os
H=os.getcwd(); O={'1':'A_post/2','2':'B_carriage/14','3':'C_royal/4','4':'C_royal/8'}
KEEP=" Keep everything else exactly as it is: the same machine, the same view, the same size and place, pointing to the left, the same colours, the same outline and pixel size. Everything stays inside the picture. No person, no ground, no text, no cross, no glow."
D={'breaker':"Make this siege engine its stronger upgrade, the shield-breaker: the bow arms are thicker and heavier, riveted steel plates are bolted along the sides of the stock, and the bolt has a much bigger, broad, blunt four-sided steel ram head to smash shields.",
 'harpoon':"Make this siege engine its strongest upgrade, the chain harpoon: the bow arms are thicker and heavier with riveted steel plates along the sides of the stock, the bolt is a big steel harpoon with two large backward barbs, and a big iron reel wound with thick grey chain hangs under the stock with a short loop of chain running from it up to the bolt."}
json.dump([dict(name=f'{k}_{t}',tool='edit_image_pro_flash',args=dict(style_image_url=None,image_url=f'{H}/out/{p}.png',description=d+KEEP,seed=s)) for k,p in O.items() for t,d in D.items() for s in (3,)],open('tiers.json','w'))
