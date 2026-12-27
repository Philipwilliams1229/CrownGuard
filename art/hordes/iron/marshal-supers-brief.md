> **PARKED (owner, 2026-12-24):** "Mfer looks like he's dancing when walking. He needs a full redo I think. But leave it for later."
> No work on him until the owner says. The pick was Take 1 with a smaller head (`pass5/marshal-take1s.png`); nothing of him is in `src/`,
> so the game keeps its sculpted Marshal.

# The Lord Marshal's super attacks (brief, 2026-12-23)

The owner, on the Marshal (the usurper king, design B4): "go ahead and give me his animations too. I want that mace to swing
when he walks. He'll have a few different attacks, like super attacks like our heroes have, be creative."

Read first: `notes/foes-look.md` "The hordes redone with PixelLab", `art/hordes/iron/LESSONS.md`, `art/hordes/iron/anim-brief.md`
(how the army was animated: skeleton-v3 / pixminimax, frame 0 pinned, the input echo dropped, `scripts/army.py` after any
regeneration). The design is `pass5/marshal-B4.png`; the PixelLab character id is in `ids-r5-marshal.json` (`marshal-B4`).
His base clips (idle, walk in three views, a normal attack) are drawn by another artist in `frames/marshal/`.

## The four supers (side view = south-east; front / back only where stated)

Each is its own clip, clearly different from the others at true size (1x), about 12-16 frames, and loops back to standing.

1. **Groundbreaker**: he raises the mace in both hands and slams it down into the road. A crack runs ahead along the road
   with stones jumping. Rule: soldiers in reach are knocked flat; `lieutenants.js slam` already does this.
   Front / back too if cheap.
2. **Reaping Circle**: one full turn with the mace at arm's length, the cape flaring and a steel arc trailing; everyone round
   him is struck as the arc passes. Hale's whirlwind is the model for the look and timing (`render/heroes/hale.js`,
   `fig-captain.js` spin).
3. **Hurled Mace**: he throws the mace, spinning, at a TOWER; it smashes into the hall, stuns it, and spins back to his
   hand. Rule: `lieutenants.js hurl`. The clip needs a throw, an empty-handed hold and a catch. The flying mace is its own
   small spinning sprite: `frames/marshal/mace-spin/` (8 frames, the mace alone).
4. **Plant the Banner**: he drives the banner into the road and raises his fist. A red-gold ring rolls out and his soldiers
   near him surge. Rule: new shield pips and a burst of speed for a few seconds, on top of his banner aura.
   Front / back too if cheap.

## Effects

Every effect gets its own layer, so the game can draw it apart from the body: `frames/marshal/<clip>-fx/<dir>/frame_NNN.png`,
on the same canvas and frames as the body. Examples: the crack and stones, the steel arc, the ring.

The house rules for effects:
- ground rings and cracks lie under bodies, squashed like the game's novas (0.55 tall);
- no crosses, no stars, no smoke clouds;
- opaque pixels only, readable with Lighting effects off;
- army colours: red and gold, steel.

Dust at his feet in the body frames is fine.

## Output and reporting

- Frames go in `frames/marshal/<clip>/south-east/frame_NNN.png`, with `south` / `north` where drawn. Add each clip to
  `frames/marshal/manifest.json`, keeping what is there.
- Report the key frame of each clip (the slam's impact, each quarter of the spin, the throw's release and the catch, the
  banner's plant).
- Make strips at 3x and 1x, and play each loop (a GIF or strip) before reporting.
- No `src/`, `game/*.json` or git. Scratch work goes in the scratchpad.
- Say each weak spot plainly.

## Rule proposals (the lead writes these for the owner; listed here so the clips fit them)

| Super | Often | Reach | Damage / effect | Stopped by |
|---|---|---|---|---|
| Groundbreaker | every 14 s | a 90-unit cone ahead | 80 to soldiers, knocked down 2 s | stun / silence |
| Reaping Circle | every 18 s | 55 round him | 120 to every soldier in reach, once each | stun |
| Hurled Mace | every 20 s | a tower within 180 | the hall stunned 4 s, 150 to soldiers in the mace's path | stun |
| Plant the Banner | once at 50% health, then every 30 s | 140 | foes in reach gain 2 pips and +30% speed for 5 s | killing the banner-bearer (him) |
