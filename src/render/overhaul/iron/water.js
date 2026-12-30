// Ironford's water, builder W (art/briefs/overhaul-build-ironford.md): option B, the granite gorge, on the engine's
// own river course and widths (art only; a bank face lies on the LAND side of the waterline, as in the Greenwood).
// The pond at (132, 300) is a small gorge pool: granite far shore, a turf lip nearer us, no reeds.
// Slots: bakeWater, waterLive, openWater, apronRiver (set "iron"). Bridges: ./bridges.js.
// Exports: waterDist / openWater (the field's, for the other builders), waterMB, STATS.
// BAKE once per sun (groundLayer rebuilds on a new sun): field -> colour pass -> overlay, the live pieces take their
// lanes and foam feet from the same field. FRAME: ../waterlive.js only (blits).
import { register, ovhFlags } from "../index.js";
import { buildField, bodies, riverIndex, clipToBody, HFACE, openWater as fieldOpen, waterDist as fieldDist } from "../field.js";
import { release } from "../../release.js";
import { RIVERS } from "../../../data/terrain.js";
import { W, H } from "../../../data/constants.js";
import { buildLive, dropLive, drawLive, liveMB } from "../waterlive.js";
import { ovhBridgePiers } from "./bridges.js";
import { REALM } from "../../../data/maps.js";
import { paintField, dress, dressWalled, KINDS } from "./water-paint.js";
import "./bridges.js";

export const waterDist = fieldDist;
export const openWater = fieldOpen;
export const STATS = { bakeMs: 0, px: 0 };

// WHICH water a board gets (realm id -> kind; the default is the granite gorge):
//   gorge  pale granite loaves tumbled up the banks, boulders at the lip, a turf-lipped pool for a pond (Ironford, Ironmouth, Undercliff)
//   walled dressed slate masonry banks with a paved apron and bollards (Coldwater's two rivers and their confluence)
//   tank   the ponds are stone-lined tanks, coped and walled (the Muster's two ponds)
const WATER_KIND = { coldwater: "walled", muster: "tank" };
const kindOf = () => WATER_KIND[REALM && REALM.id] || "gorge";
const planBodies = () => {
  const K = KINDS[kindOf()], kind = kindOf();
  for (const B of bodies()) {
    if (B.type === "river") B.plan = { def: K.def, flow: 1, faceMax: K.faceMax, sq: K.sq, zones: [] };
    else if (B.type === "lake") B.kind = kind === "gorge" ? () => "lip" : () => "quay";
  }
};
// HFACE is the Greenwood's shared table: ours only while a step of an Iron bake runs, never between two (../../steps.js)
function* withGorge(it) {
  const was = { cut: HFACE.cut, quay: HFACE.quay }, K = KINDS[kindOf()];
  for (;;) {
    HFACE.cut = K.cut; HFACE.quay = K.quay;
    let s;
    try { s = it.next(); } finally { HFACE.cut = was.cut; HFACE.quay = was.quay; }
    if (s.done) return;
    yield;
  }
}
const dressFor = (F, img, ext = false) => { const k = kindOf(); if (k === "gorge") dress(F, img, ext); else if (k === "walled") dressWalled(F, img, ext); };
const boardRect = () => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const B of bodies()) { x0 = Math.min(x0, B.box[0]); y0 = Math.min(y0, B.box[1]); x1 = Math.max(x1, B.box[2]); y1 = Math.max(y1, B.box[3]); }
  return [Math.max(-2, Math.floor(x0)), Math.max(-2, Math.floor(y0)), Math.min(W + 2, Math.ceil(x1)), Math.min(H + 2, Math.ceil(y1))];
};
const toCanvas = (img) => { const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height; cv.getContext("2d").putImageData(img, 0, 0); return cv; };

function* bakeWater(ctx) {
  dropLive();
  if (!bodies().length) return;
  const T0 = performance.now();
  planBodies();
  yield* withGorge((function* () {
    const [x0, y0, x1, y1] = boardRect();
    const F = yield* buildField(x0, y0, x1, y1, 2);
    STATS.px = F.w * F.h;
    const img = yield* paintField(F);
    yield;
    dressFor(F, img);
    yield;
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    { const t = toCanvas(img); ctx.drawImage(t, x0, y0, F.w / 2, F.h / 2); release(t); }
    ctx.imageSmoothingEnabled = sm;
    yield;
    yield* buildLive(F, img, ovhBridgePiers);
  })());
  STATS.bakeMs = performance.now() - T0;
}
function* apronRiver(ctx, rv, rect, k) {
  // (rv may be the board's river or apron.js's copy run on past the board: the same points inside)
  const ri = riverIndex(rv); planBodies(); const B = bodies()[ri]; if (!B) return;
  const cr = clipToBody(B, rect); if (!cr) return;
  const [a, b, c, e] = cr, kk = Math.max(1, Math.min(4, Math.round(k)));
  yield* withGorge((function* () {
    const F = yield* buildField(a, b, c, e, kk, [B]), img = yield* paintField(F);
    yield;
    if (kk === 2) dressFor(F, img, true);
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    { const t = toCanvas(img); ctx.drawImage(t, a, b, F.w / kk, F.h / kk); release(t); }
    ctx.imageSmoothingEnabled = sm;
  })());
}
export const waterMB = () => liveMB();
ovhFlags("iron").bridgeCast = false;
register("bakeWater", bakeWater, "iron");
register("waterLive", (ctx, g) => drawLive(ctx, g), "iron");
register("openWater", (x, y) => openWater(x, y), "iron");
register("apronRiver", apronRiver, "iron");
// the ground layer's cache key part: bump when the bake must change (the lead folds it into iron/wire.js's key)
const WATER_V = 2;
export const waterKey = () => `iw${WATER_V}`;
