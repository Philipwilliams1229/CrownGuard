import json
LOOK="Dark near-black outline, crisp hard-edged pixels, few strong tone steps, chunky readable detail, warm light from the upper left, matching the style image. Medieval fantasy tower defense, seen slightly from above. "
def tower(name,desc,w,h,ref=None,seed=1):
    a=dict(description=desc+" "+LOOK+"One single building, whole and centred, nothing cut off, no people, no ground, no text, no crosses.",width=w,height=h,seed=seed,style_image_url='sty_tower.png',style_copy=['outline','detail','shading'])
    if ref: a['reference_images']=[{'url':ref,'usage':'the building to redraw: keep its overall shape, proportions, parts and colours'}]
    return dict(name=name,args=a)
CL="Full-body character standing in a relaxed ready pose, facing three-quarters toward the lower right, feet on the ground, whole figure visible. Clear readable face with eyes and nose, natural proportions. Dark near-black outline, crisp pixels, few strong tone steps, matching the style image. No ground, no shadow, no crosses or religious symbols. "
def man(name,desc,w=64,h=72,ref=None,seed=1,sty='sty_crew.png'):
    a=dict(description=desc+" "+CL,width=w,height=h,seed=seed,style_image_url=sty,style_copy=['outline','detail','shading'])
    if ref: a['reference_images']=[{'url':ref,'usage':'who this is: keep his clothes, colours, headwear and tool; redraw him in the style image\'s look'}]
    return dict(name=name,args=a)
