#!/bin/sh
# The castle's own people as PixelLab drew them (art/castle-people/README.md): each one's game clips, from
# art/castle-people/game/<who>.json (written by art/castle-people/tools/game.py), into src/render/pix/newunits/cp_<who>.js
# (GENERATED; read by castle.js and castlewall.js there). Run with names to build only those: sh scripts/build-castle-people.sh guard
cd "$(dirname "$0")/.." || exit 1
for f in ${*:-guard plateguard farmer yeoman levybow levyknight wallbow wallcross court archmage}; do
  node scripts/build-pixellab-hero.mjs "cp_$f" --manifest "art/castle-people/game/$f.json" --out "src/render/pix/newunits/cp_$f.js" || exit 1
done
