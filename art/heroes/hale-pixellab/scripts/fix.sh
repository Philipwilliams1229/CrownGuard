#!/bin/sh
# One-frame faults, fixed from Hale's own pixels (re-run from raw/, PixelLab's frames as generated):
#   attack frame 5: the halberd vanished behind his fist -> frame 6's drawing
#   sweep frame 10: a ghost double of the halberd -> frame 11's drawing
cd "$(dirname "$0")/.."
# (attack redrawn 2026-12-15 from keyframes: no fix needed)
cp raw/sweep/*.png frames/sweep/ && cp raw/sweep/frame_011.png frames/sweep/frame_010.png
