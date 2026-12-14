# Osric's mace: new designs (owner, 2026-12-14)

The owner on the outlined mace: "thats no good. I think it needs work. Could we try a few new designs?" Before that: "kinda reads
like a shiny ball", and in the fifth rig pass "osrics mace looks a lot less like a mace" (a flanged GOLD head then read as a corn cob
or a lantern). Today's mace (`drawMace` in `concept/hero-rig-osric.js`): a wooden haft, a gold butt, an iron collar, a pale steel ball
with six short gold points. `-v18` copies = the ball without the outline; the current file = with the outline.

## The job: ONE design per artist, in its own file
`concept/hero-rig-osric-mace-<a|b|c>.js` (you own only yours). Shape of the file:
```js
// header: your design in one line, then notes
export const MACE_LEGEND = { /* only NEW letters your mace needs; free letters: A D I J K M R U W X Z b f l t */ };
globalThis.OSRIC_MACE = (sh, hd, a, z) => { /* draw the mace; return the head's centre like drawMace does */ };
const B = await import("./hero-rig-osric.js");   // AFTER setting the global: the board file bakes its clips on import
export const NAME = "Brother Osric, mace <x>";
export const LEGEND = { ...B.LEGEND, ...MACE_LEGEND };
export const FX = B.FX, BONES = B.BONES, PROBLEMS = B.PROBLEMS, CLIPS = B.CLIPS;
```
Never import `hero-rig-osric.js` statically (it would bake before your drawing is swapped in). Read `drawMace` first: the same
arguments (hd = the fist, a = angle from upright, + toward screen right, z = depth), the same `sh.rod` / `sh.tube` / `sh.poly` /
`sh.dot` calls from `concept/hero-rig.js`. Keep the haft through the fist and its length about the same (head centre ~15 px out from
the fist), so the grip, the carry and every clip stay as they are. Edit NOTHING else (not the board or cut file, not `hero-rig.js`).

## What makes it read (lessons already paid for)
- A weapon reads at game size by SILHOUETTE and VALUE, not detail: a clear shape against his dark brown robe and the green grass.
- The figure's navy line `#050824` round the outside, as on everything else he wears.
- Tones from art/HERO-DIRECTION.md (steel `#4d5e79 / #8592a5 / #b3c0ce`, glint `#dde5f1`; iron darker; gold `#9c7426 / #d8ac40`; leather
  / wood browns): flat, light on the upper left, no glow, no gradients. Not brighter than the steel's light tone except one glint.
- NOTHING cross-like or religious (no "+" from flanges or spikes seen face-on, no cross guard): the owner's standing rule.
- It must look like the SAME weapon from the side, toward us and from behind, and while swinging (smear frames).
- About the size of today's head (7-9 px across); it may be a little longer than wide.

## Render and check
`node scripts/hero-style-render.mjs mod=concept/hero-rig-osric-mace-<x>.js tag=rigosricmace<x>` until "checks ok" and its
PROBLEMS empty; look at `.shots/hs_rigosricmace<x>_<clip>.png` for walk, front, back, idle, attack, sanctuary, consecrate:
every frame at 2x and game size, walk / front / attack frames zoomed (5x+). Compare beside today's
(`tag=rigosric`). Stay inside the repo, no git that changes anything, no agents. Budget about 60 tool calls.

## Report (short, plain words)
The design in one sentence, what you tried and dropped, the check output, any weak spot (fixed or BLOCKED), frames not looked at.

## STATUS (2026-12-14)
Three Opus artists, one a design, all "checks ok": A `-mace-a.js` flanged iron (dark iron head, stepped flanges, gold collar), B
`-mace-b.js` spiked iron morning star (five steel spikes at uneven angles: -42 / 22 / 64 / 116 / -114 degrees, no cross at any angle),
C `-mace-c.js` iron-bound oak war club (two iron bands, three staggered blunt studs). Reviewed by the lead (all read as weapons; B
reads best at game size). Published as their own private Artifact "Osric's mace" (https://claude.ai/artifact/UUHA31TdhBAfcB1faV56YA),
today | A | B | C on every board clip. Awaiting the pick; the picked one then replaces `drawMace` in the board file.

## Round 2: repaint in today's gold and white (owner: "hmm no. I like the gold and white you have, try repainting them with that.")
Keep each design's SHAPE; repaint it in today's mace colours: the head's main body the pale steel / white of today's ball (`m #8592a5`
shade, `L #b4bfcf` body, `V #e8eef6` light, light on the upper left) and GOLD (`g #9c7426`, `G #d8ac40`, `Y #f1dc8c`) where today's has
its gold points: on the design's points / flange edges / spikes / bands / studs, and the collar. The navy line `a` round everything.
No dark iron head any more. Same checks; compare beside today's (`rigosric`) at game size: it must read as gold and white like today's.
Round 2 DONE (each artist resumed): A white column + gold-edged flanges; B white ball + five gold spikes (Y tips), gold collar; C white
club + gold bands and studs, wooden haft. All "checks ok", reviewed; mace page republished (today | A | B | C). Awaiting the pick.
PICKED (owner: "go with the morning star, but make the spikes just like 1 px shorter, and put one in the middle facing us as well"):
B, spikes 1 px shorter (line to 6.3, gold to 5.5 from the ball's centre), a sixth spike end-on in the ball's middle (a 2x2 gold point,
navy edge lower right). It IS `drawMace` in `concept/hero-rig-osric.js` now (board and cut); `-mace-b.js` re-exports it as the record;
`-mace-a.js` / `-mace-c.js` are reference only. Osric's page republished (game | `-v18` | new).
