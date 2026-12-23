#!/usr/bin/env python3
"""getanim.py <character_id> <foe> <clip> <animation-name-or-any> [--orig]
Downloads the character ZIP, prints its animations, and copies every direction's frames of the named animation
into frames/<foe>/<clip>/<direction>/frame_NNN.png (and frames/<foe>/orig/<clip>/... with --orig)."""
import sys,os,subprocess,zipfile,json,shutil,glob
cid,foe,clip,anim=sys.argv[1:5]
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
tmp=f'/tmp/claude-0/s/094133301992/scratchpad/dl/{cid}'
shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
subprocess.run(['curl','-sS','-o',tmp+'/x.zip',f'https://api.pixellab.ai/mcp/characters/{cid}/download'],check=True)
zipfile.ZipFile(tmp+'/x.zip').extractall(tmp+'/z')
for r,d,f in os.walk(tmp+'/z'):
    if 'frame_000.png' in f or 'frame_00.png' in f: print(os.path.relpath(r,tmp+'/z'),len(f))
for src in glob.glob(f'{tmp}/z/*/animations/{anim}/*'):
    d=os.path.basename(src)
    for dest in ([f'{H}/frames/{foe}/{clip}/{d}']+([f'{H}/frames/{foe}/orig/{clip}/{d}'] if '--orig' in sys.argv else [])):
        shutil.rmtree(dest,ignore_errors=True); os.makedirs(dest)
        for i,f in enumerate(sorted(glob.glob(src+'/frame_*.png'))): shutil.copy(f,f'{dest}/frame_{i:03d}.png')
    print('->',foe,clip,d)
