#!/usr/bin/env python3
# The King's four stills from one axe (PixelLab's, inpainted on the side still: raw/side-axe.png). The same axe and fist stand in the front (as drawn) and
# back (mirrored) views. `left.png` is he facing LEFT: his own drawing, not a mirror, so the axe stays in his right hand and the spear in his left (owner):
# the front's body with the side's head and feet turned round.   python3 art/hordes/greenwood/ironhob/stills.py
import os, numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); L = lambda p: np.asarray(Image.open(H + p).convert("RGBA")).copy()
Y, X = np.mgrid[0:144, 0:144]
def sv(a, n): a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; Image.fromarray(a).save(f"{H}/pick/{n}.png")
def lay(a, src, m, dx, dy, over=True):
    for y, x in zip(*np.nonzero(m & (src[..., 3] > 127))):
        if 0 <= y + dy < 144 and 0 <= x + dx < 144 and (over or a[y + dy, x + dx, 3] == 0): a[y + dy, x + dx] = src[y, x]
side = L("/raw/side-axe.png"); AXE = ((X <= 40) & (Y >= 109)) | ((X >= 34) & (X <= 43) & (Y >= 100) & (Y < 109))
sv(side.copy(), "side")
f = L("/old-axe/pick/front.png"); f[(Y >= 98) & (X < 44) & ~((Y > 124) & (X > 40))] = 0; lay(f, side, AXE, 3, -3); sv(f, "front")
b = L("/old-axe/pick/back.png"); b[(Y >= 99) & (X >= 98)] = 0; b[(Y >= 106) & (X >= 96)] = 0; b[(Y >= 99) & (X >= 94) & (Y <= 107)] = 0; lay(b, side[:, ::-1], AXE[:, ::-1], -4, -2); sv(b, "back")
def left():                                                # a rough join: all of it PixelLab's own pixels
    s, l = L("/pick/side.png"), L("/pick/front.png"); body = l.copy()
    core = (X >= 41) & (X <= 90) & (Y >= 97) & ~AXE & (s[..., 3] > 0)          # coat, sash, legs and boots turned round
    pole = (X >= 86) & (X <= 96) & (l[..., 3] > 0) & ((Y < 60) | (X >= 88)); l[(Y >= 97) & (X >= 43) & ~pole] = 0
    lay(l, s[:, ::-1], core[:, ::-1], -9, -1)
    lay(l, body, pole & (Y >= 60) | AXE_F, 0, 0)
    l[(Y < 62) & (X > 48) & (X < 79)] = 0
    h = (Y <= 66) & (X <= 80) & (s[..., 3] > 0) & ~((Y > 58) & (X < 57)) & ~((Y > 61) & ((X < 61) | (X > 73))) | (Y > 66) & (Y < 72) & (X >= 65) & (X <= 69)
    lay(l, s[:, ::-1], h[:, ::-1], -11, -2)
    hip = (X >= 69) & (X <= 80) & (Y >= 93) & (Y <= 111); lay(l, body, hip, 0, 0)                          # the horn hangs on his right hip whichever way he walks
    horn = (X >= 55) & (X <= 63) & (Y >= 95) & (Y <= 111) & (s[..., 0].astype(int) > s[..., 2].astype(int) + 25) & (s[..., 0] > 120) & ~((X >= 60) & (Y < 107))
    ring = horn.copy()
    for d in ((0, 1), (1, 0), (0, -1), (-1, 0)): ring |= np.roll(horn, d, (0, 1))
    for y, x in zip(*np.nonzero(ring)): l[y - 1, x - 6] = s[y, x] if horn[y, x] else [8, 6, 10, 255]
    l[(Y > 124) & (X < 45) & (X > 40)] = 0; return l
AXE_F = np.roll(np.roll(AXE, 3, 1), -3, 0)
sv(left(), "left")
