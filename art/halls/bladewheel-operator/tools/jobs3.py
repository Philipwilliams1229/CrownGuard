"""The owner: "Remember we're like in a medieval setting", "Peddler is cool but he's wearing stuff that doesn't match our time period".
The clothes (and the clockmaker's gear box) redone as edits, so each keeps his pose and size."""
import json
K=" Keep his exact pose, size, position, proportions, outline and pixel style, and keep the rest of the machine exactly as it is. Medieval 13th century peasant craftsman's clothes only: no goggles, no glasses, no buttons, no zips, nothing modern. No crosses, no text, no ground."
E=dict(
 pedal=('out/r2_pedal2/0.png',"Change only the man's clothes. Take away the flying cap, the goggles, the scarf and the jacket. He now wears a rust orange medieval cloth hood with a short pointed tail hanging behind and a shoulder cape, his face open and clear with a short brown beard, an olive green wool tunic to the thigh with a rope belt, tan hose, simple soft brown leather shoes, bare hands."),
 lever=('out/r1_lever/5.png',"Change the man's clothes and the iron box. Take away the spectacles and the waistcoat. He now wears a plain white linen coif cap tied under the chin, white hair and white moustache and short beard, a long plum purple wool tunic to the knee with a leather belt and pouch, grey hose, simple leather shoes. The iron box with the brass cog becomes a low heavy oak block with iron straps and one wooden toothed cog wheel on its side; the lever is a stout wooden pole."),
 rope=('out/r1_rope/10.png',"Change only the man's clothes. Take away the striped shirt and the headband. He now has short blond hair and a short blond beard, a sleeveless cream linen tunic with a red wool sash belt, open at the neck, bare muscled arms with leather wrist wraps, dark brown hose with cloth leg wraps from ankle to knee, simple leather shoes."))
if __name__=='__main__':
    json.dump([dict(name=f'r3_{k}_{s}',tool='edit_image_pro_flash',args=dict(image_url=f,description=d+K,seed=s)) for k,(f,d) in E.items() for s in (1,2)],open('j3.json','w'))
