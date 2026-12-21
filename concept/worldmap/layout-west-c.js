// SKETCH C (2026-12-21, the owner's drawing on the draw-on page, "fill that whole area with dark forest"): Wolfrun Bay
// is filled in. The new coast follows the owner's red line from Hart Head (90, 720) straight up to Ravenscar's headland
// (176, 418), and the whole new land is one dark old wood (kind "dark": old oak and yew). The Wolfrun now runs on
// west through the wood to the new shore. Stops, march and every other coast unchanged.
import F from "./layout-final.js";
const SHORE = [
  [90, 720], [88, 702], [91, 686], [89, 668], [95, 652], [103, 638], [111, 624], [117, 611], [127, 599], [136, 586],
  [145, 572], [158, 554], [170, 538], [176, 523], [181, 508], [182, 491], [185, 472], [183, 455], [184, 438],
];
// The owner's second drawing (whole map, red = the dark wood's edge, yellow dots = where it has faded into the
// Greenwood's usual mix): `darkwood.inner` is the red region (its west side runs out to sea), `darkwood.fade` the yellow
// line; woods.js turns trees dark inside the red and fades them out to the yellow (layout field read by kit/woods.js).
const OFF = [[60, 782], [56, 700], [70, 610], [118, 520], [150, 430], [150, 360], [200, 336], [272, 336]];
const RED = [[277, 352], [272, 385], [272, 409], [276, 429], [283, 445], [294, 462], [309, 473], [324, 487], [334, 504],
  [334, 515], [314, 523], [302, 549], [266, 573], [236, 625], [209, 645], [155, 672], [138, 695], [136, 724], [134, 745],
  [127, 763], [114, 761], [104, 769], [96, 786]];
const YELLOW = [[292, 340], [292, 397], [301, 433], [307, 456], [326, 474], [340, 502], [331, 535], [320, 561], [304, 567],
  [283, 589], [264, 598], [233, 638], [214, 652], [179, 675], [159, 688], [147, 704], [142, 728], [140, 758], [114, 767], [108, 790]];
const darkwood = { inner: [...OFF, ...RED], fade: YELLOW };
// the trees themselves: one wood out to the yellow line (the old woods there stay too)
// out at sea by 60+ units on its west side, so the wood is deep (dense) right to the shore
const FAR = [[10, 800], [10, 600], [40, 480], [90, 360], [130, 290], [292, 280]];
const DARK = { kind: "broadleaf", pts: [...FAR, ...YELLOW] };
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
export default { ...F, name: F.name + " + the bay filled (sketch C)", land, coast, rivers, pos, darkwood, woods: [...F.woods, DARK] };
