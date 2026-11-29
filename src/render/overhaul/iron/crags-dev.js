// DEV ONLY (builder C): registers the shared slots by hand so the crags and road can be looked at before the lead's
// iron/wire.js combines them. NOT part of the build: the lead wires the exports of crags.js instead.
import { register } from "../index.js";
import { ownsCrag, drawCrag, cragShadowItem, cragGroundMarks, cragGround, cragKey } from "./crags.js";
register("owns", ownsCrag, "iron");
register("drawDecor", (ctx, d, t) => drawCrag(ctx, d, t), "iron");
register("shadowItem", cragShadowItem, "iron");
register("ground", cragGround, "iron");
register("groundMarks", cragGroundMarks, "iron");
register("key", cragKey, "iron");
