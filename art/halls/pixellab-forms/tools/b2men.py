from b1look import *
import colorsys
def pale(p,out,lo,hi,ymax=44):
    a=np.array(cl(op(p))); R=np.array([(150,80,62),(179,104,80),(199,125,98),(218,145,114),(228,163,133)])
    for y in range(ymax):
        for x in range(a.shape[1]):
            r,g,b,al=a[y,x].astype(int)
            if not al or r<75: continue
            h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
            if .02<h<.075 and .25<s<.68:
                k=min(1,max(0,(r-lo)/(hi-lo))); a[y,x,:3]=R[round(k*4)]
    Image.fromarray(a).save(out)
pale('out/fm_ward_b/0.png','r2/hb.png',95,195); pale('out/fm_ward_ba/3.png','r2/hba.png',95,190)
sheet(['forms/wnavy.png','out/fm_ward_b/0.png','r2/hb.png','out/fm_ward_ba/3.png','r2/hba.png','out/fm_ward_bb/14.png','out/fm_ward_ab/0.png'],'r2/z4.png',6,10)
