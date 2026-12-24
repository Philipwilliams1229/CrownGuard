from g4 import *
def rest():
    r=body_rest()
    erase(r,lambda x,y,c:x>=119 or (x>=112 and y>=105 and y<118))
    g=new();g.alpha_composite(load('grip.png'),(16,32))      # the agreed grip: its far arm, wrist and all
    arm=region(g,lambda x,y:108<=x<=117 and 102<=y<=131)
    return r,arm,g
if __name__=='__main__':
    r,arm,g=rest();o=new();o.alpha_composite(r);o.alpha_composite(arm,(0,0));o.save(P+'r0.png');arm.save(P+'r1.png')
