#!/bin/sh
# The heroes' followers and the building crew as PixelLab drew them (art/helpers/README.md): each one's game clips, from
# art/helpers/game/<who>.json (written by art/helpers/tools/game.py), into src/render/pix/newunits/hp_<who>.js
# (GENERATED; read by pixrigs.js and buildcrew.js there). Run with names to build only those: sh scripts/build-helpers.sh squire
cd "$(dirname "$0")/.." || exit 1
for f in ${*:-squire ranger templar apprentice mason hod setter}; do
  node scripts/build-pixellab-hero.mjs "hp_$f" --manifest "art/helpers/game/$f.json" --out "src/render/pix/newunits/hp_$f.js" || exit 1
done
