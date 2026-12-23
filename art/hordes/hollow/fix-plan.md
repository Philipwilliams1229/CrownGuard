# Hollowfen first pass: the advisor's fix plan (Fable, 2026-12-21)

Stop rule: two tries a foe, then show the weak one and the best try side by side with a plain label.
Keep every script in `art/hordes/hollow/scripts/fix-*.py` (re-runnable from the original; it may run on animation
frames later). Write fixed pictures as `pass1/<foe>-<A|B>-fix.png`; never overwrite the originals.

**Shared recolour recipe:** inside a bounding box, leave outline pixels (luminance < ~45) and bone / highlight pixels
(> ~175) alone; map the remaining low-saturation mid pixels by luminance rank onto a 4-step ramp SAMPLED from
`art/hordes/hollow/today/<foe>.png`.

## Regenerations (PixelLab, ~6 each, up to 12)
1. **amalgam-A**: `create_character_pro_flash`, `template_id: "custom"`, canvas 64, style image = amalgam-B (upload,
   63 x 46) "match this build, mass and drawing style; not its colours". Prompt lead: "Wider than tall: a low heap of
   several dead bodies stitched into one, dragging itself along the ground with ONE huge arm wrapped in dark iron
   bands, reaching forward on the near side. Three slack faces on the heap. Drowned grey-green flesh, coarse dark
   stitches, scraps of rotten purple cloth. No glowing chest." + the standard ending. Free fallback: recolour
   amalgam-B's pink-brown flesh to today's grey-green and draw 3 dark steel bands across its big forearm ("A fixed").
2. **crypt-A**: canvas 52 (it filled 100% of 60). Style image: a crop of crypt-A's own head and torso (<= 34 x 46,
   must fit the canvas) with the orange-gold trim script-recoloured to verdigris BEFORE upload. Prompt: "holds a tall
   pale limestone sarcophagus lid upright IN FRONT of his body like a tower shield, its carved face turned toward the
   viewer, a carved skull and moss on it, no cross"; "flanged bronze mace raised high above his head in the near right
   fist, clearly visible against the sky"; "tarnished grey-green plate with verdigris bronze trim, no gold, rotten
   purple tabard, teal witch-fire eyes". If the mace still hides on try 2: draw it by script (shaft + a 5 x 5 flanged
   head above the near shoulder) and stop.
3. **ghoul-A**: honest target ~30 x 26 (a beast in three-quarter view is always taller than its profile; tell the
   owner). `template_id: "dog"`, canvas 48, style image ghoul-B (ours). Prompt lead: "A long low crawler, belly almost
   dragging on the ground, back flat and LOWER than the head is long, elbows and knees bent and splayed out sideways,
   head thrust forward and low, looking south-east, not at the viewer. Sickly drowned green skin, long claws, torn
   purple loincloth, teal eyes." If it stands up again, once with `custom`, then stop.

## Free script fixes
4. **skeleton-A**: the hilt is at about canvas x 19-21, y 25-26, 15 empty columns to its left. Draw a 13 px blade from
   the fist up and to screen-left at ~60 degrees, tip near (10, 13), clear of the skull; two px wide: lit edge
   `#d6dde6`, shade `#8e9bb0`, one-pixel navy outline, two verdigris notch pixels, a 3 px bronze crossguard at the fist.
5. **bonearcher-A**: remap hood and cloak (mid-grey) with the recipe onto today's grey-green rag; tint bone toward
   `#e0d8c4`; bow from black to today's brown, string kept dark; 2 teal pixels `#7ce0b8` in the socket.
6. **wight-A**: crown pixels (top ~16 rows, hue 30-65) to verdigris (`#24463f`, `#3f7a6a`, `#6fb09a`) keeping 2-3
   bronze flecks; eyes two 2 x 1 marks in the hood's void on the grey dots there: core `#e8f6ff`, outer `#9fd0f5`;
   lift the robe's mid ramp toward today's cold blue-grey and ~15% brighter.
7. **wraith-A**: eyes 2 x 1 each, teal `#7ce0b8` with core `#d6fff0`, a dim teal pixel under each; raise the hood's
   ramp one step, tinted toward today's drowned blue-grey, so the eyes sit in a dark socket.
8. **ghoul-A** (the original, meanwhile): recolour the grey flesh to today's green.
9. **wight-B**: no fix; label "reads as a king, too close to the Hollow King (fig-hollowking.js, crowned, ~62 px);
   if you like him he is a candidate for the King, not the wight". Optional free variant: crown spikes cut to a
   broken 2 px circlet, gold trim to verdigris.
