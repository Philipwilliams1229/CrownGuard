# Hollowfen horde: the owner's picks (2026-12-21)

## The army's colours (owner: "the purple and flame teal that is showing in the eyes of the risen, and the purple
## from his loincloth ... That darker green is a good color clothes for this army too ... reuse those colors")

Sampled from the pictures the owner named (`pass1/skeleton-A.png`, `pass1/bonearcher-A-fix.png`):
- **Purple** (the Risen's loincloth): `#2d1f40` (deepest, for shade), `#3b2951`, `#48325f`, `#5c3b72`, `#6a4f70` (lit).
- **Flame teal** (the Risen's eyes): `#00877a` (dim / glow edge), `#00c6b3`, `#03e5c1`, core `#b8fff0`.
- **Deep green** (the fixed archer's cloth, for garments): `#2c3731`, `#3a4640`, `#4a5a50`, `#5d6b55`, `#707a5c`.
- Bone stays bone (`#dfd8cf`, `#cac1b5`, `#b0a599`); the outline stays the dark navy `#14192d`.
**Two purples** (owner, round 2: "the risen things to have faded purple, and the more alive things like the casters ... the brighter purple. The ones in charge of the army"): the raised dead (Risen, Ghoul, Barrow Archer, Wraith, Wight, Ghast, Amalgam, Crypt Warden) wear a FADED purple; the casters and leaders (Gravecaller, and later the Hollow King and the lieutenant) wear the bright purple.
Use: cloth and rags purple or deep green; every glow (eyes, lanterns, soul-fire, spell light) flame teal; no other
blue, cyan or gold glows. Not royal blue with gold (the player's colours).

## Per foe
| Foe | Pick | Still to do |
|---|---|---|
| Risen | **A as first drawn** (`skeleton-A.png`; "I can see the sword") | none |
| Ghoul | **A as first drawn** (`ghoul-A.png`) | none |
| Barrow Archer | **A fixed** (`bonearcher-A-fix.png`) | none |
| Wraith | A is "close, but not quite"; "the faded purple looks good" | **three new tries** |
| Barrow Wight | **B with the broken circlet** (`wight-B-fix.png`) | **remove the circlet** |
| Plague Ghast | **B** (`ghast-B.png`) | none |
| Crypt Warden | **A as first drawn** (`crypt-A.png`, the tall one; the shortened redraw is out) | green garments to the deep green; **drop the lid shield, give him B's tombstone hammer** |
| Gravecaller | **A** (`gravecaller-A.png`, "perfect") | the blue in the eyes and the lamp to flame teal |
| Grave Amalgam | **B** (`amalgam-B.png`, "bomb") | the army's colours |

## Round 2 answers (owner, 2026-12-21)
| Foe | Pick | Still to do |
|---|---|---|
| Wraith | **try 2 (drowned)**, then white nails (turned down: "nah they dont look good, make it more like 1b"), 1b's claw tried (`wraith-r2-2b-hand.png`), then "maybe 3b hand is what i want": 3b's hand grafted on as drawn (`wraith-r2-2b-hand3b.png`, `scripts/fix-wraith-hand3b.py`), `pass1/wraith-r2-2b.png`: "perfect save for the foot coming down from the bottom" | remove the foot; fade the purple a bit more; the claw "a bit more clawish. Not too much" (3b's is too much) |
| Barrow Wight | **circlet removed** (`wight-B-nocirclet.png`) | none |
| Plague Ghast | B | fade the purple |
| Crypt Warden | **the hammer, deep green** (`crypt-A-hammer-green.png`): "holy shit that is perfect" | none |
| Gravecaller | **A with flame teal** (`gravecaller-A-teal.png`) | none |
| Grave Amalgam | **B as first drawn** (`amalgam-B.png`, no recolour) | none |

## THE FINAL NINE (owner, 2026-12-21: wraith "yeah that will work. I may want to change it later"; ghast "the yellow sores are good")
| Foe | Final picture | Notes |
|---|---|---|
| Risen | `pass1/skeleton-A.png` | |
| Ghoul | `pass1/ghoul-A.png` | |
| Barrow Archer | `pass1/bonearcher-A-fix.png` | |
| Wraith | `pass1/wraith-r2-2b-hand3b.png` | the owner may revisit the hand later |
| Barrow Wight | `pass1/wight-B-nocirclet.png` | |
| Plague Ghast | `pass1/ghast-B-faded.png` | the yellow sores stay yellow (an exception to "every glow flame teal") |
| Crypt Warden | `pass1/crypt-A-hammer-green.png` | |
| Gravecaller | `pass1/gravecaller-A-teal.png` | |
| Grave Amalgam | `pass1/amalgam-B.png` | no recolour |
Several are edited pictures, not the PixelLab character's own rotation: before animating, each needs a character made from
its picture (the Greenwood lesson: `create_character_pro_flash` with `first_frame_url` takes it as SOUTH, so make it from
a front view or take its turn as the side) or the edit repeated on every frame by its script.

## The Hollow King (first look, 2026-12-23): awaiting the owner's pick
`pass1/king-A.png` (today's king, restyled) | `pass1/king-B.png` (buried in his armour); ids in `ids-king.json`; private Artifact
"Crownguard: the Hollow King (first look)" (slug ed5946c9-ca04-4f88-b65d-dd54225945d1; `page.py notes=notes-king.json`).
