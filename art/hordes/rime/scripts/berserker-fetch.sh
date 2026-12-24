#!/bin/bash
# berserker-fetch.sh <scratch dir>: PixelLab's ZIP of the big stooped berserker (character 09e424c5), unpacked.
set -e; mkdir -p "$1"; rm -rf "$1/z"; curl -sSf -o "$1/c.zip" https://api.pixellab.ai/mcp/characters/09e424c5-8239-4955-8652-a95522508c82/download
mkdir "$1/z"; unzip -q "$1/c.zip" -d "$1/z"; find "$1/z" -name 'frame_000.png' -printf '%h\n'
