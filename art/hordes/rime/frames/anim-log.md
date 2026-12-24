thrall walk SE+N (custom skeleton-v3 walk, 3 dirs) 9 gens; south rerolled: custom 3 (deleted) + template walking-8-frames 3 (kept) ; attack chop 10f 3 gens. thrall total 18
- rider artist: edit_image_pro_flash reference, back still rider (job afaacde8), 5 gen
- rider artist: inpaint_image_pro_flash rider out of front still (job 3f3d9882), 5 gen
- rider artist: inpaint_image_pro_flash rider out of back still (job c1232b88), 5 gen
- rider artist: pixminimax rimewolf S run from front still (job 5949a8fd), 1 gen
huscarl walk SE/S/N template 8f 9 gens; attack chop 10f 3 gens; recolour by script free. huscarl total 12
- rider artist: pixminimax rimewolf S run loop from running key (job 3cfa6a54), 1 gen
- rider artist: pixminimax rimewolf N run from back still (job e05f79bc), 1 gen
berserker walk SE/S/N template 8f 9 gens; attack chop 10f 3 gens. total 12
- rider artist: pixminimax rimewolf N run loop from running key (job ee3f0398), 1 gen
- rider artist: pixminimax rimerider SE attack (job 53455e53), 1 gen
skald walk SE/S/N template 8f 9 gens; attack bash try 3 (deleted, club barely moved) + chop 1.3 10f 3 = 6. total 15
- rider artist: pixminimax rimerider SE attack re-roll, 12 frames (job 7bbe472b), 1 gen
- rider artist: TOTAL 28 generations (wolf-rider + loose wolf: runs SE/S/N, attack SE, 2 straight stills, 2 inpaints)
rimeseer walk SE/S/N template 8f 9 gens; attack cast 10f 3; freeze: raise_weapon 3 (staff stayed down, deleted) + pixminimax 12f 1 (staff stayed down, deleted) + arms_overhead 10f 3 (kept). total 19
frostgiant walk SE/S/N custom e0.8 8f 9 gens; attack chop 10f 3 gens. total 12. GRAND TOTAL (my six foes) ~ 18+12+12+15+19+12 = 88 gens
fix pass (Fable review): 0 generations. huscarl recolour v2 + axe head by script; giant cuffs v2 by components; seer cast thrust by script (scripts/seer-staff-thrust.py); thrall / giant / huscarl attack frame lists in manifests; skald beater knob. v1 kept as <clip>-prefix clips.
rimeseer cast v3: 2 keyframe edits (5 each) + 2 pixminimax 8f (1 each) = 12 gens
- rider artist (round 2): edit_image_pro_flash reference, attack frame 5 head recolour try (job 9dac2ad1), 6 gen
skald chant: pixminimax 12f 1 gen + skeleton arms_overhead try 3 gens (not used). berserker rage DROPPED by coordinator (nothing generated). round total ~16 gens
- rider artist (round 2): TOTAL 6 generations (one reference-edit try, not used; everything else by script)
skald chant free fix: drum rim reds->dark (frames 2-9, x>=48), frame 7 streak erased; 0 gens. originals in skald/orig/chant + chant-prefix
- anim fix pass (2026-12-23): huscarl side walk pixminimax from huscarl-B-fix3 (job ae26187c, 1 gen) then STOPPED by the
  lead (huscarl and giant to be redrawn bigger): result left in the artist's scratchpad only, nothing installed. Frost giant:
  no work, 0 gens. Thrall attack r2: pixminimax wind-up rest->keyframe 4f (job 6e83ae88, 1 gen) + chop keyframe->rest 8f
  (job db6cc37d, 1 gen), arc erase + shield-behind by script (scripts/thrall-chop-r2.py). Pass total 3 gens.

## big redraw (2026-12-23, owner: "BIG foes are BIG")
Frost Giant, Huscarl, Berserker redrawn bigger as new characters (create_character_pro_flash, the approved picture as
style_image). 101 generations: giant 6 tries 54, huscarl 3 tries 18, berserker 4 tries 25 + 2 rehosts 4. Picks:
frostgiant-3 545ea498 (113 body), huscarl-3 11d258ad (69), berserker-3s d3821b0d (75). Account 9769.5 -> 8515.5 left
over the run (other sessions spending too). Details art/hordes/rime/big/ids.json.
- Berserker re-roll (Fable's hunched recipe, 96 canvas, seeds 1-3): 21 generations. berserker-5 4d175d91 (body 64, head above
  the hump), -6 f278526e (50, too small), -7 09e424c5 (the stoop, but body 56). None passed; pick unchanged. 122 in all.
- Berserker re-roll 2 (canvases 108/112/116, seeds 4-6): 24 generations. -8 87bc75cb (body 63, stooped, nearest), -9
  9df8ecc8 (56), -10 03d7e8ae (56). None passed; pick unchanged. 146 in all.
- BIG huscarl animated (2026-12-23, character 11d258ad, canvas set to 128 free with set_canvas_size): 22 generations. Kept: walk pixminimax SE 1, S 1, N re-roll 1; attack skeleton-v3 bash + chop 3. Not used: three skeleton walks 15 (stiff), first N 1 (bare arm, toy axe). Clean-up free: scripts/huscarl-big-clean.py. Small huscarl's clips in huscarl/old-small/.
- berserker, the deep stoop (09e424c5): walk SE/S/N 9 gens; attack 3 tries 9 (third kept); rage SE 3 tries 9 (second kept) + S/N 6. total 33
- cast views S + N (2026-12-23): rimeseer freeze 2 keyframes (5 each) + 4 pixminimax (2 of the south ones not used); skald chant 3 keyframes (5 each) + 5 pixminimax. TOTAL 34 generations
- BIG frost giant, crisp (2026-12-23): stills S 1 + N 3 edit_image_pro_flash (6 each) = 24; pixminimax walk SE/S/N 3, stomp 2 tries 2 (second kept, the first painted an arc, snow and cracks). TOTAL 29 generations. Clean-up free: scripts/giant-big-clean.py. Small giant's clips in frostgiant/old-small/.
- berserkers crisp (2026-12-24, 0 generations in the end; a PixelLab still try cost 20 and was dropped: the owner wants the moves kept): scripts/crisp-foe.py works on
  the approved frames themselves (silhouette identical, tones snapped to 3-6 hard steps a material, each patch keeping its tone from frame to frame),
  berserker-crisp.py runs it on both men and copies the eyes and smoke pixel for pixel. Smooth originals: orig/smooth/, orig/rage-plain/.
- Rime Jarl A, smaller man (2026-12-24): 30 generations: two whole-picture crisp edits 18 (dropped: face lost, mammoth blotched), two of the rider alone on a 112 canvas 12 (seed 14 used). Lesson: redraw a small rider ALONE at his own size, never inside the big picture.
- BIG huscarl crisp (2026-12-24): 5 generations, none used (3 pixminimax walks, 1 character 742d80e1 = 2; the owner keeps the approved moves). Delivered frame-true by script, free: scripts/huscarl-crisp.py over the approved frames, now in huscarl/orig/smooth/.
- Rime Jarl A small, front and back stills (2026-12-24): 41 generations: turns 8 (character 0457a2d5-617a-4700-b107-57598b1a823e, not used), front 9 and back 9 (create_image_pro_flash with A-small as the style image: far better than turning him), back rider 6, inpaint of his hand 9. By hand: 14 rows out of the front mammoth so the sizes match, the back's man enlarged 1.33, his axe arm, the banner (the front's, mirrored), the mane.
- Rime Jarl side walk (2026-12-24): 12 generations, six 12-16 frame tries at 2 each (animate_image_pixminimax takes 240 x 240 whole: no need to split man and beast). Lessons: "elephant walk cycle in place, seamless loop" with first AND last frame pinned to the still gives a true four-beat gait with steady feet; give the still everything that must be there throughout (the tail popped in and out until the still had one); its background remover eats a grey axe blade: fill it (jarl-finish.py). Clips made from a crisp still come back crisp: do not harden them again.
- Rime Jarl front and back walks, idle, side attack (2026-12-24): 16 generations: 7 clips of 16 frames at 2 (front seeds 11* / 2, back 11 / 2*, idle*, attack 11* / 2) + 2 recoveries of 8 frames at 1 (seed 2*); * = kept. The attack's own way back had a painted swoosh and the axe up again, so it was cut at the hook's height and a new recovery drawn from that frame to the still. Say "no motion lines, no swoosh, no effects". Blades filled by hand-given boxes (jarl-fill.py). Jarl total since the pick: 69.
- Rime Jarl specials, Icequake finished + key poses of the other three (2026-12-24): 41 generations: Icequake body 2 tries of 20 frames at 3 (seed 11 kept), its ice still 9, rising 1, shattering 1; Whiteout, Horn, Rimecleaver first tries 2 each; the horn redrawn on the peak pose by inpaint 9 (cut off at the mask) + 9 (kept). A brass bugle came out when only "war horn" was asked: "huge ox horn, cream and brown, three steel bands, not brass" is right. An inpaint mask needs empty room round the new thing. Jarl total since the pick: 110.
- Rime Jarl: Whiteout, Horn, Rimecleaver finished, Icequake's ice re-grown (2026-12-24): 43 generations: snow still 2 tries 18 (first read as a water wave: say "mostly white powder snow, no curls, no waves"), snow out / away / three loops 5, horn draw + hold + put-away 5, the same on a flat magenta backdrop 5 (not used), the whirl 3 tries 8 (not clean: the haft stretches; the simple throw kept), spinning axe 1, ice 1. Lessons: no_background false on a flat magenta keeps a small sprite's grey blade whole (the axe: perfect), but on a big figure the backdrop drifts in colour and the fur with it. An effect's first frame must have a ragged edge, never a straight crop. Effects get cut near x 224 of 256: draw them left on the canvas. Jarl total since the pick: 153.
- Frost giant's far lower leg redrawn by PixelLab (2026-12-24): 24 generations: inpaint 3 tries 18 (from the original picture it copied the flipper foot twice; from today's picture it drew a proper wrap, ankle and foot: an inpaint follows what is under the mask), side walk 5 tries 5 (two kept, one long step from each, joined into 8 frames), stomp 1. Not wired.
