# Hollowfen horde, round 2: the owner's picks and fixes (2026-12-21)

Read `PICKS.md` (the picks and THE ARMY'S COLOURS) and `artist-brief.md` (tools, downloads, checks). The sharing rule
still holds: the whole session has at most 2 PixelLab jobs running; your task says whether you may run one.

## The wraith: three new tries (one artist each)
The owner: "A ours restyled is close, but not quite there. The faded purple looks good here though." Today's wraith
(`today/wraith.png`) and the first pass (`pass1/wraith-A.png`, `wraith-A-fix.png`, `wraith-B.png`) are your references.
Every try keeps: a drowned shroud with NO feet, hovering clear of the ground, faded purple cloth (the army purple,
washed out), a deep hood with two FLAME TEAL eyes (`#00c6b3` / `#03e5c1`, readable at true size), one long reaching
arm with a clawed hand, tatters and wisps for a hem, a rusted chain. 48 x 48 canvas, `template_id: "custom"`, south-east.
- **Try 1 (refined A):** A's silhouette and pose, done better: the hood a step lighter so the eyes sit in a dark
  socket, the faded purple clearly purple, the chain reading as iron links, the claw clear of the body.
- **Try 2 (drowned):** wetter and more see-through: the shroud thinning to wisps and water-dark tatters at the hem,
  weed hanging from the arm, the purple fading to near-transparent at the bottom; teal glow in the hood.
- **Try 3 (menace):** more threat, same family: a taller, sharper hood, a pale skull face just visible in its
  dark, the reaching arm longer with longer claws, the shroud streaming back as if moving fast.
Style image: our own wraith A (`upload:dc299229-493e-435b-87d2-855247b9ac48`, 27 x 41; if it has expired, crop
`pass1/wraith-A.png` and upload it). Up to 2 tries (12 generations). Save `pass1/wraith-r2-<1|2|3>.png` (a second try
as `-<n>b.png`), ids in `ids-r2-<you>.json` with the prompt. Check it at 1x and 4x beside today's and wraith-A.

## Free fixes by script (no PixelLab)
- Gravecaller A: the eye glow and the lantern's flame to flame teal (keep the bell's bronze).
- Barrow Wight B (from `wight-B-fix.png`): take the circlet off; the head under it drawn as the hood / hair around it.
- Grave Amalgam B: the army's colours: rags and cloth purple, the chest soul-fire and the eyes flame teal, the flesh
  a drowned grey-green (two versions if the flesh is unclear: `-colors-1` grey-green flesh, `-colors-2` flesh kept).

## The Crypt Warden (one artist, PixelLab)
From `pass1/crypt-A.png` (the TALL first one): drop the sarcophagus-lid shield and give him the two-handed tombstone
hammer from `pass1/crypt-B.png`, then his green garments to the army's deep green. The Greenwood found the reference
edit merges two designs in one go: `edit_image_pro_flash` with crypt-A as the picture to keep and crypt-B as the
reference ("replace the stone shield with the stone-headed war hammer from the reference, held in both hands; keep
everything else"). Then recolour by script. Save `pass1/crypt-A-hammer.png` (+ `-hammer-green.png`).
