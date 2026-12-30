// ============ THE CITIES THAT STAND IN THE CASTLE'S PLACE ============
// On some boards the castle down the right edge is a walled town (owner, 2026-12-30: "put the forest city in the game for the
// first 7 levels of greenwood vale"; the same day: "put it in for all the greenwood"). citySpots.js (GENERATED, scripts/build-city.mjs) lists them; render/city/ draws them;
// what the RULES know of a city is here. The road, the gate's place, every reach (counted along the road) and what a foe that
// gets through costs are the old castle's: only where the wall's crews stand, and the ground its gate towers take, differ.
import { CITY } from "./citySpots.js";

let HERE = null;
export const setCity = (realm) => { HERE = CITY[realm] || null; };   // (terrain.js regenTerrain, with every board chosen)
export const cityOf = () => HERE;
export const hasCity = (realm) => !!CITY[realm];
// The gate is an arch over the whole road, turned to look down the field, a round tower on the grass each side. Its foot
// line, x by the distance south of the road's middle; the north tower's foot is a circle of 17 at (746, -48).
// (r 7, not the foot's own 17: a hall may lean against the tower. At 19 the nook beside the gate was lost and Wolfrun Ford
// (Greenwood 9) let twice as much through.)
const footX = (dy) => 773 + dy / 0.669 / 1.881;
const TOWER = { x: 746, y: -48, r: 7 };
// no tree or rock where the gate stands, nor in front of its north tower (it would hide the way in)
export const underGate = (x, dy) => (x > footX(dy) - 28 && x > 722 && Math.abs(dy) < 62) || (x > 708 && dy > -104 && dy < -30);
// The wall's own towers stand on the field side of it, at these distances south of the road's middle (castle-city-g2.js,
// `fence()`): no tree's crown in front of one (owner, 2026-12-30: "lots of overlapping elements")
const TOWERS = [-716, -628, -546, -456, -376, -296, -214, 106, 190, 262, 350, 426, 512, 594], CROWN = { tree: 25, pine: 16 };
export const hidesTower = (d, dy) => !!CROWN[d.t] && d.x + CROWN[d.t] * (d.s || 1) > 736 && TOWERS.some((t) => dy > t - 50 && dy - 72 * (d.s || 1) < t + 6);
// does a hall's footing (half width rx, from `up` above its point to `down` below) touch the north tower's foot?
export const onGateTower = (x, dy, rx, up, down) => {
  const ny = Math.max(dy - up, Math.min(dy + down, TOWER.y)), nx = Math.min(x + rx, TOWER.x);
  return Math.hypot(nx - TOWER.x, ny - TOWER.y) < TOWER.r;
};
