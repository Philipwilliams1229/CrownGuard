#!/usr/bin/env python3
"""Take 3's body (tries/c1) had lost his goblin face, so it wears take 1's head (tries/a3), both PixelLab's own pixels, joined at the fur collar.
   python3 art/hordes/greenwood/ironhob/pl/head.py   ->  pl/3.png ; also copies 1.png and 2.png from their tries"""
from pathlib import Path
from PIL import Image
P = Path(__file__).parent; im = lambda k: Image.open(P / f"tries/{k}.png").convert("RGBA")
body, src = im("c1"), im("a3"); B, S = (42, 38), (40, 36); dx, dy = -2, -2     # B, S: where each head's 50 x 50 window starts
b, s = body.load(), src.load()
for y in range(0, 23):                                                       # his old head and crown go
    for x in range(16, 38): b[B[0] + x, B[1] + y] = (0, 0, 0, 0)
for y in range(3, 37):
    x0, x1 = (11, 38) if y < 21 else (20, 33) if y < 28 else (22, 32) if y < 31 else (25, 31)
    for x in range(x0, x1):
        p = s[S[0] + x, S[1] + y]
        if p[3]: b[B[0] + x + dx, B[1] + y + dy] = p
for y in range(19, 24):                                                      # the one-pixel line where his old hair was cut away
    for x in list(range(8, 19)) + list(range(32, 40)):
        X, Y = B[0] + x, B[1] + y
        if not b[X, Y][3] and b[X, Y + 1][3] and sum(b[X, Y + 1][:3]) > 60: b[X, Y] = (5, 3, 4, 255)
body.save(P / "3.png"); im("a3").save(P / "1.png"); im("b0").save(P / "2.png")
