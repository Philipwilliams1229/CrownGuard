// SKETCH B (2026-12-21): sketch A plus a broad wooded shoulder filling the west half of Wolfrun Bay: the coast runs on
// north from Hart Head and swings east to meet the bay's shore just west of the Wolfrun's mouth (258, 600), which is
// kept, as are Ravenscar's cliffs on the bay's north side. The bay is shorter and opens north-west.
import F from "./layout-final.js";
import { withWest, NEW_WEST_A, KINDS_A, WOOD_A } from "./layout-west-a.js";
const SHORE = NEW_WEST_A.slice(0, -3).concat([
  [54, 700], [56, 672], [66, 644], [82, 618], [104, 596], [128, 580], [154, 570], [180, 572], [202, 582], [222, 594], [240, 600],
]);
const KINDS = KINDS_A.slice(0, 3).concat([
  { from: [40, 774], to: [104, 596], kind: "beach" },
  { from: [104, 596], to: [180, 572], kind: "cliff" },
  { from: [180, 572], to: [330, 540], kind: "beach" },
]);
const WOOD_SHOULDER = { kind: "broadleaf", pts: [[66, 706], [70, 664], [86, 632], [110, 608], [140, 592], [176, 588], [206, 600],
  [212, 630], [180, 650], [150, 680], [120, 704], [92, 712]] };
export default withWest(F, SHORE, KINDS, [WOOD_A, WOOD_SHOULDER], [215, 630]);
