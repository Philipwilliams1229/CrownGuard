#!/bin/sh
# The Rime Clans redone with PixelLab (art/briefs/pixellab-hordes.md): every foe's game clips, from
# art/hordes/rime/game/<foe>.json, into src/render/pix/newfoes/rm_<foe>.js (GENERATED; pixrigs.js reads them).
cd "$(dirname "$0")/.." || exit 1
for m in art/hordes/rime/game/*.json; do
  f=$(basename "$m" .json)
  node scripts/build-pixellab-hero.mjs "rm_$f" --manifest "$m" --out "src/render/pix/newfoes/rm_$f.js" || exit 1
done
