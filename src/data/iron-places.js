// The Iron overhaul's places as ENGINE truth (art/briefs/overhaul-iron-rollout.md). A leaf: data only.
// What stands on each Iron board under the overhaul (render/overhaul/iron/places.js and places-work.js draw them) takes
// ground of its own, so the engine must know two things the pictures decide:
//   - `ironBlocks(id)`: the ellipses no hall may stand in (camps, stockade, beacons, ruins, the inn, the grindstone,
//     the quarries), laid on the realm as its `blocks` (data/maps.js, `ironOverhaul`).
//   - `ironDrops(id)`: the decor pieces a place REPLACES. They are removed from DECOR (data/terrain.js, the end of the
//     decor build), so an old tent whose camp now stands elsewhere no longer blocks halls where nothing is drawn. Every
//     old `irbeacon` torch post goes too: the beacon C places replace them.
// Ironford keeps its own numbers in maps.js (its beacon, written before this file).
import { LAYOUTS } from "./iron-places-layout.js";

// builder O's work places (render/overhaul/iron/places-work.js LAYOUT[...].blocks, copied: the render may change its
// pictures, but a block moved here moves the board's ground, so re-sim the board)
const WORK_BLOCKS = {
  kingsroad: [{ x: 405, y: 64, rx: 96, ry: 48 }],   // the inn at 1.5x (2026-11-30)
  gallowscross: [{ x: 324, y: 74, rx: 21, ry: 10 }],
  stonewatch: [{ x: 305, y: 482, rx: 100, ry: 40 }, { x: 322, y: 524, rx: 112, ry: 16 }],
  ironmouth: [{ x: 262, y: 64, rx: 116, ry: 40 }, { x: 347, y: 88, rx: 32, ry: 12 }],
};

// the Iron boards that wear the overhaul (Ironford's realm sets its own fields)
export const IRON_OVH = ["kingsroad", "muster", "stonewatch", "brinewick", "ironmouth", "gallowscross", "kestrel",
  "greyhelm", "coldwater", "crowstair", "wardenmoor", "blackcliff", "undercliff", "citadel"];

export const ironBlocks = (id) => [
  ...((LAYOUTS[id] && LAYOUTS[id].places) || []).flatMap((p) => p.blocks || []),
  ...(WORK_BLOCKS[id] || []),
].map((b) => ({ ...b }));

// "type|x|y" (rounded board units, as the decor stands after the grounding pass) of every piece a place replaces
export const ironDrops = (id) => new Set(((LAYOUTS[id] && LAYOUTS[id].take) || []).map((t) => `${t.t}|${t.x}|${t.y}`));
export const DROP_TYPES = new Set(["irbeacon"]);
