# Bat A: the pink wing webbing turned purple (owner, 2026-12-20). Hue 300-350 with saturation > 0.3
# is moved to hue 278 and dimmed a step, so the membrane reads violet beside the grey-purple body.
import colorsys, sys
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGBA"); px = im.load()
for y in range(im.height):
    for x in range(im.width):
        r, g, b, a = px[x, y]
        if not a: continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if 300 <= h * 360 <= 350 and s > 0.3:
            r2, g2, b2 = colorsys.hsv_to_rgb(278 / 360, min(1, s * 0.95), v * 0.86)
            px[x, y] = (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)
im.save(out)
