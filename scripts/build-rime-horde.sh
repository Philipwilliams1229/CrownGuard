#!/bin/sh
# The Rime Clans' new foes, drawn by PixelLab (art/briefs/rime-new-foes.md): every foe's game clips, from
# art/hordes/rime/game/<foe>.json, into src/render/pix/newfoes/rm_<foe>.js (GENERATED; pixrigs.js reads them).
cd "$(dirname "$0")/.." || exit 1
for f in harpooner tusker frostowl; do
  node scripts/build-pixellab-hero.mjs "rm_$f" --manifest "art/hordes/rime/game/$f.json" --out "src/render/pix/newfoes/rm_$f.js" || exit 1
done
