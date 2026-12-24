# Casts that keep walking (2026-12-23)

The owner, for every roster: "can you keep him walking while he does his chant, since its not an animation he stops for? have a
stopped version for when he does it while engaged with a foe, and a walking one for when hes on the move." So each caster needs his cast
in three views (side south-east, front south, back north), STANDING and WALKING. Read `.claude/agents/artist.md` and
`anim-round2.md` ("Eyes", the files rules) first; ground rules: no crosses or religious marks, no glow trails or dust painted, never
touch `src/`, `game/*.json`, another foe's folder, or git.

**Clips** (frames in `frames/<foe>/<clip>/<dir>/frame_NNN.png`, dirs `south-east|south|north`, the foe's own canvas size):
`toll` / `mend` (standing; the side one exists and is approved: DON'T change it) and `tollWalk` / `mendWalk` (new, three views).
- The approved design in each view exactly: same head, colours, height, weapon. Every pixel that isn't moving stays as approved.
- The walking clip: same number of ms and the same PEAK POSITION (share of the clip) as the standing side clip; the frame count may
  differ. Feet, hem, body height and bob come from the approved walk of that view, ONE whole stride over the clip, starting on
  a frame where a foot lands and ending one frame short of it (or on it).
- **Try first, free and exact, a script** (`scripts/walkcast-<foe>.py`, kept): the approved walk frame below the belt, the approved
  cast's upper body above, moved with the walk's own bob; the seam hidden under the belt; staff, bell, needle, lantern drawn WHOLE from one
  source, and the walk's own copy of them erased and the robe behind filled in with its own colours and lines. Where a view has no cast yet,
  make the standing one first (from the approved walk's most upright frame), then the walking one from the same upper-body layer.
- Only where a script can't draw the move, PixelLab (`mcp__pixellab-cloud__*`; `PIXELLAB-GUIDE.md`; at most 2 jobs at once, ~80
  generations in all; never print or store a token; Backblaze URLs are blocked, download through
  `https://api.pixellab.ai/mcp/characters/<id>/download`), then graft only the moved parts onto the approved frames.
- Append the new clips' eye pixels to `eyes.json` if the foe has one (side and front; none for north).

**Check before you report:** every frame of every new clip at 6x or more (a cut staff, a doubled hand, a seam line, loose pixels, a hole
where the walk's staff was, an arm not joined to its hand); a GIF of each loop over a road-coloured ground at 3x, and 1x; heights within
1 px of the walk. Report: frame counts, ms, peak frame per clip, the anchors you would use (`ox`, `oy` in canvas px so the clip
overlays the walk's anchor), what is weak, "NOT CHECKED" where you didn't look. Scratch only in the folder the lead names.

**Gravecaller** (canvas 80 x 80; `toll` side = 10 frames, 1000 ms, peak at frame 6 = 0.667; walk 8 frames). Make the walking clips 16 frames:
the cast frame is round(i x 9/15), the walk frame i x 8/16, peak at 10. The side cast's crook + bell + raised hand is a good layer to reuse:
the front view carries the crook on the same side as the side view does, the back view mirrored. The staff leaves the ground
as it lifts (its foot ends ~10 px up at the peak); the walk's staff goes to the ground, so its lower end must be erased and the
robe filled in. The lantern arm keeps the walk's own swing.
**Bonesetter** (canvas 76 x 76, from another session; `mend` side = 13 frames, 1200 ms; the needle goes down to the road in frames 2-8, the
thread is drawn up taut 9-11, the engine's moment is 850 ms in = 0.708; walk side = 12 frames of the 13, front plays frames 1-9, back
0-8, see `game` order in the lead's message). Walking clips: 13 frames for the side; as many as suits in front and back. Bending to the
road while walking: he stoops as he goes, the torso leaning over legs that keep stepping; yoke and skulls lean and swing with
the torso as one piece with it. Front and back have no `mend` yet: from the front the needle hand reaches down to the road
in front of him and draws the thread up; from behind it reaches down at his side (the needle is on the LEFT of the picture there) and the thread rises.
