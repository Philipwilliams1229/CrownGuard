// SKETCH C (2026-12-21, the owner's drawing on the draw-on page, "fill that whole area with dark forest"): Wolfrun Bay
// is filled in. The new coast follows the owner's red line from Hart Head (90, 720) straight up to Ravenscar's headland
// (176, 418), and the whole new land is one dark old wood (kind "dark": old oak and yew). The Wolfrun now runs on
// west through the wood to the new shore. Stops, march and every other coast unchanged.
import F from "./layout-final.js";
const SHORE = [
  [90, 720], [88, 702], [91, 686], [89, 668], [95, 652], [103, 638], [111, 624], [117, 611], [127, 599], [136, 586],
  [145, 572], [158, 554], [170, 538], [176, 523], [181, 508], [182, 491], [185, 472], [183, 455], [184, 438],
];
const DARK = { kind: "dark", pts: [[98, 712], [96, 676], [106, 640], [130, 600], [158, 562], [176, 528], [184, 488], [190, 456],
  [214, 456], [262, 472], [310, 488], [334, 506], [332, 536], [304, 570], [272, 594], [246, 624], [210, 652], [170, 676],
  [132, 698]] };
const land0 = F.land[0];
const a = land0.findIndex((p) => p[0] === 90 && p[1] === 720), b = land0.findIndex((p) => p[0] === 176 && p[1] === 418);
if (a < 0 || b < a) throw new Error("bay anchors not found");
const land = [[...land0.slice(0, a), ...SHORE, ...land0.slice(b)], ...F.land.slice(1)];
const coast = F.coast.flatMap((k) => {
  if (k.from[0] === 96 && k.from[1] === 782) return [
    { from: [96, 782], to: [103, 638], kind: "beach" },
    { from: [103, 638], to: [184, 438], kind: "cliff" },
  ];
  if (k.from[0] === 345 && k.from[1] === 515) return [];
  if (k.from[0] === 200 && k.from[1] === 445) return [{ ...k, from: [176, 418] }];
  return [k];
});
const rivers = F.rivers.map((r) => (r.name !== "The Wolfrun" ? r : { ...r,
  pts: [...r.pts, [244, 590], [222, 588], [200, 594], [178, 590], [156, 594], [136, 598], [118, 602]] }));
const pos = { ...F.pos, ravenscar: [322, 368] };   // Ravenscar is a coast board: onto the north shore
export default { ...F, name: F.name + " + the bay filled (sketch C)", land, coast, rivers, pos, woods: [...F.woods, DARK] };
