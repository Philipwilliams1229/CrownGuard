#!/bin/sh
# The Hollowfen horde redone with PixelLab (art/briefs/pixellab-hordes.md): every foe's game clips, from
# art/hordes/hollow/game/<foe>.json, into src/render/pix/newfoes/hl_<foe>.js (GENERATED; pixrigs.js reads them).
cd "$(dirname "$0")/.." || exit 1
for f in skeleton ghoul bonearcher wraith wight ghast crypt gravecaller amalgam bonesetter widow; do
  node scripts/build-pixellab-hero.mjs "hl_$f" --manifest "art/hordes/hollow/game/$f.json" --out "src/render/pix/newfoes/hl_$f.js" || exit 1
done
