# Iron water, round 5

Changed: the middle (up-screen) bridge is today's own bridge clipped to the deck, so its flank pieces are gone.
The Coldwater plank span's corner parapets are off. Walkers on the middle span now keep their feet on the deck
(lift factor 0; `&lift=1` in the lab brings the old 8-unit lift back). Round 6 (owner: the tint "makes it look like it has a rut at the top"): the hump tint and crown lip are gone;
the deck is plain, even paving.

Checked: frames 0, 10, 20 and 29 of the A and B loops at 2x of board size. Feet and shadows sit on the paving, no gap.
The deck reads flat, matching the walkers at lift 0.

## What the game would need

- A per-bridge lift factor, `liftK` (default 1), on the bridge entry or the realm's bridge kind. A flat-deck
  span sets 0 (or a small number) and the lift is multiplied by it wherever walkers are lifted.
- `bridgeLift`, `archAt` and `BRIDGE_RISE` (8, `BRIDGE_HALF` 35) live in src/data/terrain.js. The consumers are
  src/render/draw.js `onDeck` (via `OVH.deckLift` under the overhaul, else `bridgeLift`) and src/render/builders.js
  (about line 169, same split).
- The drawn arch comes from `archAt` in src/render/bridge.js `frameOf`. Scaling only the lift would separate
  walkers from the drawn hump, so the same `liftK` must scale the drawn arch, or the span must be flagged flat.
- The concept does this in `deckLift` in concept/ovi5-water.js (`LIFT_K`).
