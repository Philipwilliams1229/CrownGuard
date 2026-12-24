# anim_install.py foe clip dir src_dir  : copy frames into frames/<foe>/<clip>/<dir>/
import sys, shutil, os, glob
foe, clip, d, src = sys.argv[1:5]
dst = f"/home/user/CrownGuard/art/hordes/rime/frames/{foe}/{clip}/{d}"
os.makedirs(dst, exist_ok=True)
for f in glob.glob(dst + "/frame_*.png"): os.remove(f)
for f in sorted(glob.glob(src + "/frame_*.png")): shutil.copy(f, dst)
print(foe, clip, d, len(os.listdir(dst)))
