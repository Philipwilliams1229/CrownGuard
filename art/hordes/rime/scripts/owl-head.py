#!/usr/bin/env python3
"""The Frost Owl looks where it flies, not at the player (owner, 2026-12-24: "Can you make it look less directly at the player? Lol").
One head a view, set on every frame at the old head's place (it only ever rode the body's bob): SIDE a true profile, TOWARD US tipped
down at the road. Nothing but the head changes. Reads frames/frostowl/orig-head/ (the approved frames, copied there on the first run)."""
import shutil
from pathlib import Path
from PIL import Image
B = Path(__file__).resolve().parent.parent / "frames/frostowl"
C = {"K": (67, 79, 102), "W": (251, 248, 242), "w": (221, 219, 219), "s": (195, 196, 201), "b": (155, 167, 186), "d": (111, 124, 146),
     "B": (157, 209, 239), "X": (9, 10, 12), "N": (38, 46, 64), "n": (96, 109, 134)}
# '.' = clear, ' ' = leave what is there. SIDE: x 7..24, y 5..19 of a cell whose corner is (51, eye row - 11)
SIDE = ["  KKKKKKK         ",
        "  bwWWWWwbK       ",
        " wWWsWWWWWWwK     ",
        "wWWsWWsWWWWWWK    ",
        "WWWWWsWWWWWWWWK   ",
        "WWdWsWWKKWWWWWK   ",
        "WWWWdWWBBKKWWWK   ",
        "WdWWdWWBBXXKKWK   ",
        "WWWWdWWwBXXwKndK  ",
        "WWWdbWWWwwwWWndNK ",
        "wWWWdWWWWWWWwKnNK ",
        "wWWWWdWWWWWWwKNK  ",
        "wwWWWdWWWWWWwKK   ",
        " wwWWWbbWWWwK..   ",
        " bwwWWWwbbbK..    "]
# TOWARD US: x 5..20 of a cell whose corner is (29, crown row): the crown fills the head, brows and beak sit low
SOUTH = ["     KKKKKK     ",
         "   KKwWWWWwKK   ",
         "  KbWWWWWWWWbK  ",
         " KbWWWsWWsWWWbK ",
         " KwWWWWWWWWWWwK ",
         "KbWWsWWWWWWsWWbK",
         "KwWWWWWssWWWWWwK",
         "KwWWWWWWWWWWWWwK",
         "KbddWWWWWWWWddbK",
         "KwwKKwWWWWwKKwwK",
         "KwwwKKwwwwKKwwwK",
         "KwWwbbdwwdbbwWwK",
         "KswWWwwnnwwWWwsK",
         "KbswWWwNNwWWwsbK",
         "KbbsswwNNwwssbb "]
def stamp(im, rows, x0, y0):
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != " ": im.putpixel((x0 + x, y0 + y), (0, 0, 0, 0) if c == "." else C[c] + (255,))
if __name__ == "__main__":
    src = B / "orig-head"
    if not src.exists():
        for d in ("side", "fly/south"): shutil.copytree(B / d, src / d)
    for p in sorted((src / "side").glob("*.png")):
        im = Image.open(p).convert("RGBA")
        eye = min(y for y in range(88) for x in range(58, 72) if im.getpixel((x, y))[2] > im.getpixel((x, y))[0] + 55 and im.getpixel((x, y))[2] > 180)
        stamp(im, SIDE, 51 + 7, eye - 11 + 5); im.save(B / "side" / p.name)
    for p in sorted((src / "fly/south").glob("*.png")):
        im = Image.open(p).convert("RGBA"); top = next(y for y in range(84) if im.getpixel((42, y))[3])
        stamp(im, SOUTH, 29 + 5, top); im.save(B / "fly/south" / p.name)
