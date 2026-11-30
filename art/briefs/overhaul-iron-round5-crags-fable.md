# Iron round 5, crags: Fable's fix for faces that read flat (2026-11-29)

Round 5's first pass (subtle facets) was invisible at board size: one art px is half a screen px at 840 wide, so
1-px checkers average to half a step and 1-px marks vanish. Fable's numbered fix for `block()` in
`concept/ovi5-crags.js` (tor / slate branch):

1. `MINPX = 2`: nothing on a face under 2 art px; no `((x+y)&1)` checker; soft edges only as a 2x2-cell checker
   band exactly 2 px wide.
2. Four values in three unequal SOLID planes: lit +1 ~30%, untouched ~40%, shade -1 ~25% (`SHADE = 1`, starting at
   yt + h*0.45-0.6), core -2 ~5% in the bottom-east (~20% w x 25% h, `CORE = 2`). Dog-leg edges; no boundary straight
   for over 40% of h; none full height or width; lit and shade never touch (>= 3 px of mid between); bias clamped
   to [-2, +1].
3. East shoulder `ew = w*0.2` solid -1 with a 2-px soft band on its west edge, stopping 2-3 px below the top; the
   west lit rim 2 px over the upper 60%.
4. The bedding crack becomes a LEDGE: over 45-65% of the width from the east, a 2-px lit lip (+1) over a shadow
   wedge (-1, `LEDGE` 3-5 px deep at the east, tapering to 0, first row -2). h > 14 only; h > 26 may have two.
5. Notch the silhouette: the upper course set back `NOTCH` 2-3 px above the ledge on the east; one 3x2 bite off a
   top corner; side jitter +-1.5 sampled every 4 px.
6. At most one crack, w > 34 only, on the lit plane's dog-leg: a 2-px V at the top (-2), 1 px at -1 below, one
   kink, length <= `CRACK` 0.45 h.
7. Weathering in clusters: `PITS = w*h/260` (0-3) 2x2 / 3x2 at -1 with a 2-px +1 lip below, in the mid plane only;
   the streak 2 px wide, 6-10 long, solid -1, tapering; lichen 3x2 ellipses. No speckle.
8. Top: a solid -1 patch in its back-east quarter (~25%); front-edge highlight 2 px over the west 45%.
9. Loaves under 20 art px wide: only 2 (lit plane) and 3.

If it overshoots: CORE to 1, then LEDGE to 3, then PITS 0; keep SHADE solid. Check: area-filter to 840 wide and
squint (three value shapes and a broken outline on every loaf over ~30 art px); no 1-px dark run over 4 px in the
5x crop; the shade plane, shoulder and core must not merge into one dark right half; the eastern-sun mirror still
flips; alternating m1 / m2 loaves don't blur; the grit branch's 1-px bedding lines get the ledge treatment if
option C or the cliff wall uses it.
