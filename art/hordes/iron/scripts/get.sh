#!/bin/bash
# get.sh <character_id> <out-name>: downloads the character ZIP, saves its south-east rotation to pass1/<out-name>.png
set -e
D=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d)
curl -sS -o $T/x.zip "https://api.pixellab.ai/mcp/characters/$1/download"
(cd $T && unzip -q x.zip)
f=$(find $T -path "*rotations/south-east.png" | head -1)
cp "$f" "$D/pass1/$2.png"; rm -rf $T
python3 -c "
from PIL import Image; im=Image.open('$D/pass1/$2.png'); b=im.getbbox(); print('$2', im.size, 'figure', b[2]-b[0], 'x', b[3]-b[1])"
