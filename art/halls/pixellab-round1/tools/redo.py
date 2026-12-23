import json,re
from PIL import Image
from mk import *
src=open('full.py').read(); ns={}; exec(src.split("J=[]")[0],ns); T=ns['T']
R={ # name:(w,h,ref candidate, extra)
'tB_knight':(116,128,'out/tB_knight/3.png',''),
'tB_catapult':(120,120,'out/tB_catapult/1.png','No hanging scale pans: only a throwing arm with one basket. '),
'tB_support':(104,128,'out/tB_support/2.png','No throne seat. '),
'tA_trapsmith':(124,128,'out/tA_trapsmith/0.png',''),
'tB_riverwatch':(112,124,'out/tB_riverwatch/2.png',''),
'tA_riverwatch':(104,116,'out/tA_riverwatch/0.png',''),
'tA_falconry':(116,168,'out/tA_falconry/1.png','Two tall T-shaped wooden falcon perches rise clearly above the battlements. '),
'tB_sunforge':(112,124,'out/tB_sunforge/1.png',''),
'tA_band':(116,168,'out/tA_band/1.png',''),
'tB_assassin':(120,120,'out/tB_assassin/0.png',''),
}
J=[]
for n,(w,h,ref,x) in R.items():
    k=n[3:]; d=T[k][2 if n[1]=='A' else 3]
    j=tower('r_'+n,d+' '+x+'Draw it a little smaller with a clear empty margin on every side, every part complete.',w,h,ref,seed=3)
    j['args']['reference_images'][0]['usage']='the exact design to redraw; parts of it are cut off at the picture edge, complete them'
    J.append(j)
json.dump(J,open('redo.json','w')); print(len(J))
