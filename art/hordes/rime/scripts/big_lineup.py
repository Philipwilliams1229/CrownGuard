"""Size line-up for the big redraw: hero, thrall, the three old approved and three new picks on one ground
line, with height labels. Writes art/hordes/rime/big/lineup.png (true size) and lineup-x3.png.
Run from the repo root: python3 art/hordes/rime/scripts/big_lineup.py"""
from PIL import Image, ImageDraw
R = "art/hordes/rime/"
items = [("Aldric (hero)", "art/heroes/aldric-pixellab/frames/idle/frame_000.png"),
         ("thrall", R + "pass1/thrall-A.png"),
         ("huscarl old", R + "pass1/huscarl-B-fix3.png"), ("huscarl NEW", R + "big/huscarl-pick.png"),
         ("berserker old", R + "pass1/berserker-A.png"), ("berserker pick (upright)", R + "big/berserker-pick.png"),
         ("berserker-7 (stoop)", R + "big/berserker-7.png"), ("berserker-8 (stoop)", R + "big/berserker-8.png"),
         ("giant old", R + "pass1/frostgiant-A-fix.png"), ("giant NEW", R + "big/frostgiant-pick.png")]
ims = []
for name, f in items:
    im = Image.open(f).convert("RGBA"); ims.append((name, im.crop(im.getbbox())))
gap, top, bot = 8, 6, 4
W = sum(i.width for _, i in ims) + gap * (len(ims) + 1); H = max(i.height for _, i in ims) + top + bot
sh = Image.new("RGBA", (W, H), (130, 178, 86, 255)); x = gap
d = ImageDraw.Draw(sh); d.line([(0, H - bot), (W, H - bot)], fill=(70, 100, 50, 255))
for _, im in ims:
    sh.alpha_composite(im, (x, H - bot - im.height)); x += im.width + gap
sh.save(R + "big/lineup.png")
k = 3; big = sh.resize((W * k, H * k), Image.NEAREST)
lab = Image.new("RGBA", (W * k, H * k + 30), (40, 44, 52, 255)); lab.alpha_composite(big, (0, 30))
d = ImageDraw.Draw(lab); x = gap
for name, im in ims:
    d.text((x * k, 4), name, fill=(255, 255, 255, 255)); d.text((x * k, 16), "%dx%d" % (im.width, im.height), fill=(220, 220, 150, 255))
    x += im.width + gap
lab.save(R + "big/lineup-x3.png")
print("ok", W, H)
