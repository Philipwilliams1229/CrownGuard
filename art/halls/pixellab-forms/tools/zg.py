import sys
from PIL import Image,ImageDraw
def zg(im,box,k,out):
    x0,y0,x1,y1=box; c=Image.new('RGBA',im.size,(120,170,90,255)); c.alpha_composite(im); c=c.crop(box).resize(((x1-x0)*k,(y1-y0)*k),0); d=ImageDraw.Draw(c)
    for x in range(x0,x1):
        if x%5==0: d.line([((x-x0)*k,0),((x-x0)*k,c.height)],fill=(255,255,255) if x%10 else (255,0,255)); 
        if x%10==0: d.text(((x-x0)*k+2,0),str(x),fill=(0,0,0))
    for y in range(y0,y1):
        if y%5==0: d.line([(0,(y-y0)*k),(c.width,(y-y0)*k)],fill=(255,255,255) if y%10 else (255,0,255)); 
        if y%10==0: d.text((0,(y-y0)*k+1),str(y),fill=(0,0,0))
    c.save(out)
