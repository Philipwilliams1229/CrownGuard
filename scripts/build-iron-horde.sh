#!/bin/sh
# The Iron Marches army redone with PixelLab (art/briefs/pixellab-hordes.md): every foe's game clips, from
# art/hordes/iron/game/<foe>.json, into src/render/pix/newfoes/ir_<foe>.js (GENERATED; pixrigs.js NEW_HEROES reads them).
cd "$(dirname "$0")/.." || exit 1
for f in levy crossbow bombardier sergeant chaplain magister unhorsed unseated cavalier cavalierMount loosehorse gryphon gryphonMount ram; do
  node scripts/build-pixellab-hero.mjs "ir_$f" --manifest "art/hordes/iron/game/$f.json" --out "src/render/pix/newfoes/ir_$f.js" || exit 1
done
