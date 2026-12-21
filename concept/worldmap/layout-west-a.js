// SKETCH (2026-12-21, owner: "a more expansive forest on that western edge, it would take space out of the ocean"):
// layout-final with the Greenwood's west coast pushed 40-50 units out to sea from Gull Head to Wolfrun Bay, and a new
// wood (the Westwood) over the new land, joining the west's woods. Stops, march, rivers and every other coast unchanged.
import F from "./layout-final.js";
export const NEW_WEST_A = [
  // Gull Head, further out, still short, square and cliffed
  [128, 1072], [108, 1068], [86, 1060], [70, 1046], [64, 1026], [72, 1008],
  // the long west shore, gently waved
  [62, 990], [52, 960], [46, 930], [44, 900], [40, 872], [38, 846], [44, 822],
  // Hart Head, out to sea with the coast
  [36, 806], [32, 790], [40, 774],
  // on to Wolfrun Bay's south-west corner
  [50, 760], [48, 740], [56, 722], [70, 708], [92, 698],
];
export function withWest(L, coastPts, coastKinds, woods, end = [90, 720]) {
  const land0 = L.land[0];
  const a = land0.findIndex((p) => p[0] === 116 && p[1] === 1062), b = land0.findIndex((p) => p[0] === end[0] && p[1] === end[1]);
  if (a < 0 || b < a) throw new Error("west coast anchors not found");
  const land = [[...land0.slice(0, a), ...coastPts, ...land0.slice(b + 1)], ...L.land.slice(1)];
  const old = (k) => k.from[0] <= 120 && k.from[1] >= 700 && k.from[1] <= 1070;   // the replaced west stretches
  const coast = L.coast.flatMap((k) => (k.from[0] === 96 && k.from[1] === 782 ? [] : old(k) ? [] : [k]));
  const at = L.coast.findIndex((k) => k.from[0] === 490 && k.from[1] === 1082);
  coast.splice(at + 1, 0, ...coastKinds);
  return { ...L, name: L.name + " + the west sketch", land, coast, woods: [...L.woods, ...woods] };
}
export const KINDS_A = [
  { from: [128, 1072], to: [72, 1008], kind: "cliff" },
  { from: [72, 1008], to: [44, 822], kind: "beach" },
  { from: [44, 822], to: [40, 774], kind: "cliff" },
  { from: [40, 774], to: [330, 540], kind: "beach" },
];
export const WOOD_A = { kind: "broadleaf", pts: [[66, 1004], [56, 960], [50, 910], [46, 860], [50, 806], [58, 760], [70, 722],
  [100, 708], [134, 704], [150, 736], [140, 790], [122, 830], [118, 880], [132, 930], [126, 980], [104, 1008]] };
export default withWest(F, NEW_WEST_A, KINDS_A, [WOOD_A]);
