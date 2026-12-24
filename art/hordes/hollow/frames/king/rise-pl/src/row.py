"""row.py out zoom cols file...  frames in rows, cropped to the figure's box"""
import sys;from PIL import Image
im=[Image.open(f).convert('RGBA').crop((66,24,232,152)) for f in sys.argv[4:]];z,n=int(sys.argv[2]),int(sys.argv[3])
a=Image.new('RGBA',(166*n,128*-(-len(im)//n)),(120,120,110,255))
for i,q in enumerate(im):a.alpha_composite(q,(i%n*166,i//n*128))
a.resize((a.width*z,a.height*z),0).save(sys.argv[1])
