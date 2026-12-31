import json,os
from PIL import Image
from j1txt import SAME
H=os.getcwd()
def clean(f,o):
    O=Image.open(f).convert('RGBA'); W,HH=O.size; seen=set()
    for y in range(HH):
        for x in range(W):
            if (x,y) in seen or not O.getpixel((x,y))[3]: continue
            st=[(x,y)]; seen.add((x,y)); c=[]
            while st:
                a,b=st.pop(); c.append((a,b))
                for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
                    q=(a+dx,b+dy)
                    if 0<=q[0]<W and 0<=q[1]<HH and q not in seen and O.getpixel(q)[3]: seen.add(q); st.append(q)
            if len(c)<12:
                for q in c: O.putpixel(q,(0,0,0,0))
    # the stray corner left of the third one's crank
    for y in range(36,44):
        for x in range(194,200):
            if y<44: O.putpixel((x,y),(0,0,0,0)) if o.startswith('CL') and False else None
    O.save(o)
clean('GL_down.png','CL.png'); clean('GF_down.png','CF.png')
T=" In this picture each ballista has been tilted on its stand so that its nose points down to the left, but the tilting left torn, jagged and broken pixels along the edges. Redraw the tilted parts cleanly, in exactly the same poses and the same lengths: smooth curved steel bow arms with gold tips, a straight blue and gold stock, a gold winch with its dark iron crank handles at the back, a small blue banner, a clean post joining the stock to the stand. The third keeps its iron reel of grey chain on the stand. There is no bowstring; do not draw one. Remove every loose speck."
LD=" The bolts lying in the stocks keep their three different heads: a slim point, a big blunt steel ram, a harpoon with two barbs."; FD=" There is no bolt; do not draw one."
if __name__=='__main__':
    json.dump([dict(name=n,tool='edit_image_pro_flash',args=dict(image_url=f'{H}/{f}.png',description=SAME+T+d,seed=s,no_background=True,use_color_palette_correction=True)) for n,f,d,s in (('dn_L4','CL',LD,3),('dn_F4','CF',FD,3))],open('j5.json','w'))
