import sys, json
sys.path.insert(0,'/tmp/claude-0/s/387092013766/scratchpad/j')
from inlet import inlet
def F(a): return ", ".join("[%d, %d]"%(round(x),round(y)) for x,y in a)
P=json.load(open('/tmp/claude-0/s/387092013766/scratchpad/l/pf.json'))
def inl(c,h0,h1):
    L,T,R=inlet(c,h0,h1); return L+[T]+R
def wrap(a, n=6):
    pts=["[%d, %d]"%(round(x),round(y)) for x,y in a]; return ",\n  ".join(", ".join(pts[i:i+n]) for i in range(0,len(pts),n))
bay=inl(P['BAY'],*P['bayhw']); ce=inl(P['CREEK_E'],*P['crhw']); cw=inl(P['CREEK_W'],*P['crhw'])
coast = "\n".join([
 "  // the Rimewater: the west coast from the Greyfells' foot (Frostwake Strand, the Skerry Way, the Ice-Fjord, Whalebone",
 "  // Bay), then the fjord coast east (Hrafn Fjord, Wolfsound, the Seal Fjord, the Salt Fjord, Kraken Firth, Skald Bay)",
 "  "+wrap(P['RIME_W'])+",",
 "  // THE HOARFIRTH: in along its north (Rime) shore to its head by Kingshold, out along its south (fen) shore",
 "  "+wrap(bay)+",",
 "  // the Hollowfen's drowned coast: creeks and holms down the east, Saltmouth, the south shore",
 "  "+wrap(P['FEN'])+",",
 "  // THE ALD DELTA's front: low lobes between the channel mouths, the Brine Creek and the Kestrel Creek running up into it",
 "  "+wrap(P['FRONT_E']+ce+P['FRONT_M']+cw+P['FRONT_W'])+",",
 "  // the Greenwood's south coast: Gull Ness and Gull Bay, sandy bays west to Ealdness",
 "  "+wrap(P['GW_S'])+",",
 "  // the Greenwood's west coast, south to north: Wolfrun's mouth, Raven Head, up to the Greyfells' foot",
 "  "+wrap(P['GW_W'])+","])
rivers = ",\n".join('    { name: %s, w: %s, pts: [%s]%s }' % (json.dumps(r[0]), r[1], F(r[2]), ", even: true" if len(r)>3 else "") for r in P['rivers'])
lakes = ",\n".join('    { name: %s, x: %d, y: %d, rx: %d, ry: %d }' % (json.dumps(l[0]),*l[1:]) for l in P['lakes'])
pos = "\n".join('    %s: [%d, %d],%s' % (k, v[0], v[1], ("  // "+v[2]) if len(v)>2 else "") for k,v in P['pos'].items())
isles = ",\n".join("    blob(%d, %d, %d, %s)" % tuple(i) for i in P['isles'])
out=open('/tmp/claude-0/s/387092013766/scratchpad/l/tpl_final.js').read()
out=out.replace('@COAST@',coast).replace('@RIVERS@',rivers).replace('@LAKES@',lakes).replace('@POS@',pos).replace('@ISLES@',isles)
for k in ['BAY','EASTB','SBW','WESTB','SOFT']: out=out.replace('@%s@'%k, F(P[k]))
open('/home/user/CrownGuard/concept/worldmap/layout-final.js','w').write(out)
