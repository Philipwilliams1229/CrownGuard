// DEV ONLY (builder C): registers the shared slots by hand so the crags and road can be looked at before the lead's
// iron/wire.js combines them (and times them: window.__cragMs). NOT part of the build: the lead wires crags.js's exports.
import { register } from "../index.js";
import { steps, finish } from "../../steps.js";
import { ownsCrag, drawCrag, cragShadowItem, cragGroundMarks, cragGround, cragKey, cragStats } from "./crags.js";
const T = (window.__cragMs = { ground: 0, marks: 0, draw1: 0, shadow: 0, stats: cragStats });
T.calls = [];
const timed = (k, f) => (...a) => { const t = performance.now(), r = f(...a), dt = performance.now() - t; T[k] += dt; if (k === "draw") T.calls.push(dt); return r; };
register("owns", ownsCrag, "iron");
T.draw = 0; register("drawDecor", timed("draw", (ctx, d, t) => drawCrag(ctx, d, t)), "iron");
register("shadowItem", timed("shadow", cragShadowItem), "iron");
register("ground", timed("ground", (c) => finish(steps(cragGround(c)))), "iron");
register("groundMarks", timed("marks", (c) => finish(steps(cragGroundMarks(c)))), "iron");
register("key", cragKey, "iron");
