#!/bin/bash
# dl.sh <job id> <name> [frames]  -> raw/<name>.png, or raw/<name>/N.png when it has frames
u="https://api.pixellab.ai/mcp/images/$1/download"
if [ -z "$3" ]; then curl -sS -L "$u" -o "raw/$2.png"; else mkdir -p "raw/$2"; for i in $(seq 0 $3); do curl -sS -L "$u?index=$i" -o "raw/$2/$i.png"; done; fi
file raw/$2* raw/$2/* 2>/dev/null | grep PNG | wc -l
