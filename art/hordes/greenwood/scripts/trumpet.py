"""The Warchief's gold trumpet seen from OUTSIDE its bell, at any angle: the one he holds in the side and front views (their gold tones, tube, flare and
22 px bell), for his back view, where he blows away from us (owner, 2026-12-24). draw(canvas array, neck x, y, degrees (180 = left, 270 = down), tube) lays it on;
`tube` = how far the thin tube runs back from the neck, to his mouth. Every pixel one hard tone of the side view's own palette."""
import numpy as np
C = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for k, v in dict(line="05050f", white="fbfafa", pale="fee283", light="fbd542", gold="eeb32f", mid="e3a01e", dark="c07d10", deep="6b3f16").items()}
LEN, R, LIP = 20, 10.6, 2.6
def draw(a, nx, ny, deg, tube=0, size=1.0):
    h, w = a.shape[:2]; Y, X = np.mgrid[:h, :w].astype(float); t = np.deg2rad(deg); ux, uy = np.cos(t), -np.sin(t)      # along the horn, neck to bell
    L, r = LEN * size, R * size; s = (X - nx) * ux + (Y - ny) * uy; c = (X - nx) * -uy + (Y - ny) * ux; q = np.clip(s / L, 0, 1)
    hw = 1.2 + 2.6 * q * size + (r - 1.2 - 2.6 * size) * q ** 2.5; lip = LIP * np.sqrt(np.clip(1 - (c / r) ** 2, 0, 1))
    on = ((s >= 0) & (s <= L) | (s > L) & (s <= L + lip)) & (abs(c) <= hw) | (s < 0) & (s >= -tube) & (abs(c) <= .75)
    lx, ly = -.45, -.9; side = np.sign(lx * -uy + ly * ux) or 1; e = np.clip(c / hw, -1, 1) * side              # +1 = the edge toward the sun
    tone = np.full((h, w), "gold", object); tone[e < -.02] = "mid"; tone[e < -.42] = "dark"; tone[e < -.8] = "deep"
    tone[e > .22] = "light"; tone[(e > .42) & (e < .72) & (q > .12)] = "white"; tone[e > .86] = "gold"
    rim = on & (s > L + lip - 1.5) & (s > 0); tone[rim] = "dark"; tone[rim & (e > -.35)] = "light"; tone[rim & (e > .3)] = "pale"
    tone[(s < 0) & (c * side > 0)] = "light"; tone[(s < 0) & (c * side <= 0)] = "mid"
    p = np.pad(on, 1); edge = ~on & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])
    a[edge] = C["line"] + (255,)
    for k, v in C.items(): a[on & (tone == k)] = v + (255,)
    return on | edge
