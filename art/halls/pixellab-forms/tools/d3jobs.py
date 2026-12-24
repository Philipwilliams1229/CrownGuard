from d2jobs import *
J=ed('trap_abR',o('trap_a'),"The same workshop with a big wooden hopper bucket mounted on the front edge of the roof, heaped with small grey metal jacks like the children's toy, and a wooden chute running down from it. A few little grey metal jacks lie on the ground in front. The cog wheel stays on the roof, a grey pennant.")
json.dump(J,open('d3.json','w'))
# the harbour watchman: his own mustard coat turned royal blue, nothing else
import colorsys
a=np.array(cl(op('forms/bm_watchman.png')))
for y,x in zip(*np.nonzero(a[...,3])):
    r,g_,b_=[v/255 for v in a[y,x,:3]]; h,s,v=colorsys.rgb_to_hsv(r,g_,b_)
    if .09<h<.17 and s>.5 and v>.22 and x<41: a[y,x,:3]=[int(255*c) for c in colorsys.hsv_to_rgb(.61,.72,min(1,v*.88))]
Image.fromarray(a).save('r2/watch_a.png')
S=turf(200,90); S.alpha_composite(op('forms/bm_watchman.png'),(0,4)); S.alpha_composite(op('r2/watch_a.png'),(64,4)); S.alpha_composite(op('out/fme_watch_b_s2/0.png'),(128,4)); S.resize((1000,450),0).save('n4.png')
