from keys2 import *
import glob,os
def clean(a):
    a=a.copy();a[a[...,3]<128]=0;a[a[...,3]>=128,3]=255
    a=snap(a);specks(a);return a
if __name__=="__main__":
    for d in("A1","B1","B2","D1","C1","D2"):
        if not os.path.isdir(d):continue
        os.makedirs(d+"c",exist_ok=True)
        for f in sorted(glob.glob(d+"/*.png")):Image.fromarray(clean(L(f)).astype("uint8")).save(d+"c/"+os.path.basename(f))
