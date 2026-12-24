from fr import *
SEQ=["A1/00","A1/01","A1/02","A1/03","A1/04","A1/05","A1/06","A1/08","B2/02","B2/03","B2/04","B2/05","C1/01","C1/02","C1/03","D2/02","D2/03","D2/04","D2/05","D2/06","D2/07","A1/00"]
def base():
    out=[]
    for s in SEQ:
        d,n=s.split("/")
        out.append(L("k0f.png") if s=="A1/00" else clean(L(f"{d}/{n}.png")))
    return out
if __name__=="__main__":
    fs=base();S=Image.new("RGBA",(7*200,4*230),(120,120,110,255))
    k0=fs[0]
    for i,a in enumerate(fs):
        ys,xs=(a[...,3]>0).nonzero()
        g=((a[...,0]>140)&(a[...,2]<110)&(a[...,3]>0)&(np.mgrid[0:176,0:256][0]<92))
        body=(a[...,3]>0)&~teal(a);by=body[:].any(1).nonzero()[0].max()
        # crown = the topmost gold blob within x 95..150
        yy,xx=((a[...,3]>0)&(np.abs(a[...,:3]-[205,184,94]).sum(2)<20)&(np.mgrid[0:176,0:256][1]>95)&(np.mgrid[0:176,0:256][1]<160)).nonzero()
        t=yy.min();cx=int(np.median(xx[yy<t+14]));
        print(i,SEQ[i],"bbox",xs.min(),ys.min(),xs.max(),ys.max(),"body bottom",by,"crown",cx,t)
        c=Image.fromarray(a.astype("uint8")).crop((cx-16,t-4,cx+17,t+34)).resize((198,228),0)
        S.alpha_composite(c,((i%7)*200,(i//7)*230))
    S.save("heads.png")
