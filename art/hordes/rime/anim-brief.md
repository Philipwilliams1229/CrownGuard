# Rime horde, animations: the artists' brief (2026-12-21)

The owner approved the designs (`PICKS.md`; the Ice Drake is PARKED, do nothing with it) and said: "Go ahead with the
animations for the rest of the roster." This follows the Greenwood's road exactly: read
`art/hordes/greenwood/anim-brief.md` (tools, file layout, manifest, check strips, checks) and `anim-round2.md` (the
owner's notes on the Greenwood clips, which are rules for us too), plus every "Lessons" section in
`art/briefs/pixellab-hordes.md`. Download route: the api.pixellab.ai ZIP, never backblaze. The Rime artist brief
`art/hordes/rime/artist-brief.md` has the etiquette.

## The owner's rules carried over from the Greenwood (their words there)
- Front (south) and back (north) must face STRAIGHT toward / away from us, not diagonal ("looks more like a walk to the
  side"); say "facing directly toward the viewer, both shoulders level, symmetrical" and re-roll if it reads sideways.
- The free arm hangs naturally; nothing sticks out; a held item rides the hand and keeps facing the same way.
- No painted effects (slash arcs, dust, frost bursts, glows the game draws itself): erase by script.
- Weapons stay in the same hand and on screen in every frame; the design never drifts (colours, helm, weapon).
- Feet under the hips, one ground line, no bow-legged straddle front / back; walks loop.

## What every foe needs
side = south-east (mirrored for walking left), front = south, back = north.
1. **walk** (run for the wolf-rider), 8 frames, SE + S + N in ONE animation group (shared motion). Skeleton-v3 with a
   library move (`walk`, energy ~1.0; `walking-8-frames` template if a slow walk suits), 3 generations a direction.
2. **attack**, 8-12 frames, SE only; note the blow frame (`hit`) in the manifest.
3. **cast** where named.

## The foes (character ids)
- **thrall** `52177329-912b-4f14-a607-0c452c0753bc` (thrall-A): walk; attack = an overhead chop with the Dane axe
  (`chop`). Shield stays on the far arm.
- **huscarl** `c962266c-6515-4f73-a371-5789cdb04d11` (huscarl-B; the approved picture `pass1/huscarl-B-fix3.png` is this
  character recoloured): walk (a heavy shield-up tread); attack = a shield shove into an overhead chop (`chop` or
  `bash`). Then on EVERY frame apply the approved recolour: the helm's crimson to the teal ramp and the cream "blade"
  under his grip to haft wood (see `scripts/fix-huscarl-helm.py` and `scripts/fix-huscarl.py` for the colours; do it as a
  COLOUR MAP over the frame, not a fixed box, and check the copper beard never changes). He stands 59 here, not the
  picture's 55 (rows were cut by script): say so, don't cut animation frames.
- **rimeseer** `7880138b-93d9-4b68-b7e7-3011544e9cc7` (rimeseer-A-fix): a slow glide walk, the staff carried upright at
  her side (it must never cross her face: the owner's face rule); attack = the frost cast, staff thrust forward
  (`cast`); **freeze** = staff raised high over her head as she sings frost on a hall (`raise_weapon` / `arms_overhead`),
  ~10 frames.
- **berserker** `cc865f58-7944-40e8-bb87-d290ddd68308` (berserker-A): walk (a hunched, eager stride); attack = both axes
  hauled up and brought down crossing (`chop` or `slash`, energy 1.2). Both axes stay in their fists.
- **skald** `ae0b6bb7-d66a-46f6-9d9e-92260f983070` (skald-A): walk (drum on the far arm, beater in the near fist);
  attack = a drum shove and a club with the beater (`bash`).
- **frostgiant** `0ed26d1e-68c9-4c36-8b9f-73789c2ce901` (frostgiant-A; approved with steel cuffs,
  `pass1/frostgiant-A-fix.png`, `scripts/fix-giant-cuffs.py`): walk = a slow heavy tread, the whale jawbone dragged
  behind (energy ~0.8); attack = the STOMP (the bone hauled up and both brought down; `chop` or `bash`, energy 1.2, or
  pixminimax if the skeleton won't). Apply the steel cuffs on every frame as a colour map (cuff leather -> steel),
  checking the kilt and fur never change.

The **wolf-rider** and the **frost wolf** are their own job (an Opus artist): see that artist's task.

## Files
`art/hordes/rime/frames/<foe>/<clip>/<direction>/frame_NNN.png` (PixelLab's canvas and names) and
`art/hordes/rime/frames/<foe>/manifest.json` as in the Greenwood (`character_id`, `clips: {walk: {dirs, ms, group},
attack: {dirs, ms, group, hit}, ...}`, `"frames": [...]` to reorder / drop without touching originals, `"note"`). Keep
originals of anything you edit by script in `frames/<foe>/orig/`. Scripts in `art/hordes/rime/scripts/`. Check strips:
`python3 art/hordes/greenwood/scripts/strip.py <out.png> 3 <dir> ...` into your scratchpad; LOOK at 3x and at 1x.

## Budget and etiquette (the account is shared by four sessions)
ONE PixelLab job running at a time per artist (two artists run, the session's limit is 2), starts 8 s apart;
`wait_for_jobs` (watch only your own ids). A poor clip: fix by script first (reorder, drop, erase), else delete and
re-roll ONCE. Report per foe: clips, directions, frames, generations, blow frame, and weak spots in plain words.
Never touch `src/`, git, or another artist's foe.
