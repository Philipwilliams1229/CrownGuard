// DEV ONLY (builder O's lab, ovib-work.html): registers the work places' slots for the "iron" set ON TOP of what
// iron/wire.js combines (the same lists plus places-work.js's halves), so the lab can show them before the lead wires
// them. Never imported by the game. The lines the lead needs in wire.js are the same additions:
//   import * as WK from "./places-work.js";
//   owns: ... || WK.ownsWork(d);  shadowExtras: ...WK.workShadowExtras();  groundMarks: each(..., WK.workGroundMarks);
//   drawables: each(..., WK.workDrawables);  key: [..., WK.workKey()]
import { register } from "../index.js";
import { steps, finish } from "../../steps.js";
import * as T from "./trees.js";
import * as C from "./crags.js";
import * as P from "./places.js";
import * as WTR from "./water.js";
import * as WK from "./places-work.js";
const I = "iron";
const each = (...fns) => (...a) => { for (const f of fns) if (f) finish(steps(f(...a))); };
const T0 = (window.__workMs = { draw: 0, marks: 0, n: 0, stats: WK.workStats });
register("shadowExtras", () => [...(T.treeShadowExtras() || []), ...(P.placeShadowExtras() || []), ...(WK.workShadowExtras() || [])], I);
register("groundMarks", each(C.cragGroundMarks, T.treeGroundMarks, P.placeGroundMarks, (ctx) => { const t = performance.now(); finish(WK.workGroundMarks(ctx)); T0.marks += performance.now() - t; }), I);
register("drawables", each(T.treeDrawables, P.placeDrawables, (l, c, g) => { const t = performance.now(); WK.workDrawables(l, c, g); T0.draw += performance.now() - t; T0.n++; }), I);
register("key", () => [WTR.waterKey(), C.cragKey(), T.treeKey(), P.placeKey(), WK.workKey()].filter(Boolean).join("."), I);
