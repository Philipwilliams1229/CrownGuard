// The Iron set's SHARED slots, combined (the lead's file; art/briefs/overhaul-build-ironford.md). A slot more than
// one Iron builder needs is registered here for the "iron" set, after every Iron builder's module has loaded
// (iron/all.js imports this last), so it overrides their own dev registrations. Builders export their halves:
//   trees (T): ownsTree, drawTreeDecor, treeShadowItem, treeShadowExtras, treeGroundMarks, treeFrame, treeDrawables, treeKey
//   crags + road (C): ownsCrag, drawCrag, cragShadowItem, cragGround, cragGroundMarks, cragKey; roadGroundMarks, roadKey
//   places (P): placeDrawables, placeShadowExtras, placeGroundMarks, placeKey
//   water + bridges (W): their own slots (bakeWater, waterLive, openWater, apronRiver, bridgesBack, bridgeFronts,
//     deckLift, drawnSpans), registered in their modules; waterKey here
// Every function is a no-op on any board but its own (each checks REALM / the set itself).
import { register } from "../index.js";
import { steps } from "../../steps.js";
import * as T from "./trees.js";
import * as C from "./crags.js";
import * as P from "./places.js";
import * as WTR from "./water.js";
import * as S from "./storm.js";
import * as WK from "./places-work.js";

const I = "iron";
const each = (...fns) => (...a) => { for (const f of fns) if (f) f(...a); };
const eachStep = (...fns) => function* (...a) { for (const f of fns) if (f) { yield* steps(f(...a)); yield; } };   // (a BAKE slot: ../../steps.js)
const crag = (d) => C.ownsCrag(d);
const tree = (d) => T.ownsTree(d);
const place = (d) => !!(P.ownsPlace && P.ownsPlace(d)) || !!WK.ownsWork(d);

register("owns", (d) => crag(d) || tree(d) || place(d), I);
register("drawDecor", (ctx, d, t) => (crag(d) ? C.drawCrag(ctx, d, t) : tree(d) ? T.drawTreeDecor(ctx, d, t) : undefined), I);   // a place's decor piece is drawn by the place itself
register("shadowItem", (d) => (crag(d) ? C.cragShadowItem(d) : tree(d) ? T.treeShadowItem(d) : null), I);   // a place casts through shadowExtras
register("shadowExtras", () => [...(T.treeShadowExtras() || []), ...(P.placeShadowExtras() || []), ...(WK.workShadowExtras() || [])], I);
register("ground", eachStep(C.cragGround), I);
register("groundMarks", eachStep(C.cragGroundMarks, T.treeGroundMarks, P.placeGroundMarks, WK.workGroundMarks), I);   // cragGroundMarks paints the road too
register("frame", each(T.treeFrame), I);
register("drawables", each(T.treeDrawables, P.placeDrawables, WK.workDrawables), I);
register("key", () => [WTR.waterKey(), C.cragKey(), T.treeKey(), P.placeKey(), WK.workKey()].filter(Boolean).join("."), I);

// the storm's look (S): every slot answers "draw today's" when it does not draw
register("stormBolt", S.stormBoltSprite, I);
register("stormFoot", S.stormStrikeFoot, I);
register("stormFlash", S.stormFlash, I);
register("stormGround", S.stormGround, I);
register("stormWetRoad", S.stormWetRoad, I);
register("stormWetJobs", S.stormWetJobs, I);
register("stunSparks", S.stunSparks, I);
register("unitSparks", S.unitSparks, I);
register("stormNoteHall", S.stormNoteHall, I);
register("stormHallShock", S.stormHallShock, I);
