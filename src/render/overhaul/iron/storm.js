// The Iron overhaul's STORM LOOK (art/briefs/overhaul-build-ironford.md, builder S): the approved concept
// (concept/ovi5-storm.js, option A, with the round-7 paralyze sparks: owner, "That's perfect!") in the real game.
// This module only DRAWS: every export is called from a seam the lead puts in a shared file,
//     ovhOn() && ovhSet() === "iron" ? <mine> : <today's>
// and returns true when it drew (false: draw today's). Nothing here changes a rule or reads a pixel per frame:
// silhouettes are read once per frame canvas / hall form (at most BAKES_PER_FRAME bakes a frame, the rest wait a
// frame), every picture is baked per (shape, loop step) and kept in LRU caches with a byte budget (stormStats()).
//
//   stormBoltSprite(x, y, seed, hot)      -> { cv, x, y } a yellow bolt from above the board down to (x, y)
//   stormStrikeFoot(ctx, fx, age)         -> true: the strike's foot (a small lit burst, no ground circle)
//   stormFlash(ctx, a)                    -> true: the flash, a yellow screen wash (a = today's flash 0..0.5)
//   stormGround(ctx, g)                   -> true: a puddle / flooded stretch struck lights up in its own shape
//   stormWetRoad(ctx, g, wet, flash)      -> true: wet dark paving, some flags holding a mirror stripe
//   stunSparks(ctx, e, time, feet)        -> true: the yellow paralyze on a stunned foe (reads e._rf)
//   unitSparks(ctx, u, tms)               -> true: the same on one of ours dazed by a stroke (reads u._rf)
//   stormNoteHall(H, x, y, dir)           -> (nothing) note a hall's drawn form (pix/halls.js drawHallBack)
//   stormHallShock(ctx, g, h)             -> true: sparks crackling over a struck hall
//   stormStats()                          -> { bytes, entries, bakes, ms }
import { PX } from "../../paint.js";
import { rigSil } from "../../rigs.js";
import { cutCanvas, cutPixels } from "../../trim.js";
import { BOX } from "./storm-art.js";
import { isViewSheet } from "../../pix/pixrigs.js";
import * as WB from "../../weatherbake.js";
import { VIEW } from "../../view.js";
import { puddles, bridgePools, onDeck } from "../../../engine/puddles.js";
import { PTS, TOTAL_LEN } from "../../../engine/path.js";
import { REALM } from "../../../data/maps.js";
import { W, H as BH, PATH_HALF } from "../../../data/constants.js";
import { release, releaseDeep } from "../../release.js";
import { onBoard } from "../../../data/sun.js";
import { edgeRing, paintSparks, boltPlan, paintBolt, paintFoot, paintLitPool, paintLitLobe, wetPixel, h2 } from "./storm-art.js";

const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
const STEPS = 24;            // the paralyze loop: 24 steps at 12 a second (the concept's loop)
const PAD = 12;              // art px round a silhouette for sparks that leave it
const SPARK_BUDGET = 10 * 1024 * 1024;
const BAKES_PER_FRAME = 3;

// ---- the caches -----------------------------------------------------------------------------------------------------
const STAT = { bakes: 0, ms: 0 };
let frameT = NaN, frameN = 0;
const budget = (t) => { if (t !== frameT) { frameT = t; frameN = 0; } return frameN < BAKES_PER_FRAME; };
const spend = () => { frameN++; };
const SPARKS = new Map();    // key -> { cv, x, y } (its corner from the silhouette's, art px) most recently used last
let sparkBytes = 0;
const sparkGet = (key) => { const s = SPARKS.get(key); if (s) { SPARKS.delete(key); SPARKS.set(key, s); } return s; };
const sparkPut = (key, s) => {
  SPARKS.set(key, s); sparkBytes += s.cv.width * s.cv.height * 4;
  while (sparkBytes > SPARK_BUDGET && SPARKS.size > 1) { const k = SPARKS.keys().next().value, o = SPARKS.get(k); SPARKS.delete(k); sparkBytes -= o.cv.width * o.cv.height * 4; release(o.cv); }
};
const timed = (fn) => { const t0 = performance.now(); const r = fn(); STAT.ms += performance.now() - t0; STAT.bakes++; return r; };
export const stormWetInfo = () => { const S = WB.held("ironwet"); return S && { tiles: S.tiles.length, bytes: S.bytes, ms: +S.ms.toFixed(1) }; };
export const stormStats = () => ({ bytes: sparkBytes + boltBytes() + wetBytes() + litBytes(), entries: SPARKS.size, bakes: STAT.bakes, ms: +STAT.ms.toFixed(1) });

// a canvas's silhouette: alpha > 20 as a mask, its box (read once per canvas, off a copy, as statusfx.js alphaOf has it: a
// picture the board stamps every frame is never read back itself)
const SIL = new WeakMap();
let SIL_ID = 1, READ = null;
const pixels = (cv, w, h, x, y) => {
  if (!READ || READ.canvas.width < w || READ.canvas.height < h) { const old = READ?.canvas; READ = mk(Math.max(128, w, old?.width || 0), Math.max(128, h, old?.height || 0)).getContext("2d", { willReadFrequently: true }); release(old); }
  READ.clearRect(0, 0, w, h); READ.drawImage(cv, x, y);
  return READ.getImageData(0, 0, w, h).data;
};
const silOf = (cvs, w, h, x = 0, y = 0) => {      // (the canvas standing at x, y in w x h)
  const m = new Uint8Array(w * h);
  for (const cv of cvs) { if (!cv) continue; const d = pixels(cv, w, h, x, y); for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 20) m[i] = 1; }
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { m, w, h, b: x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, id: SIL_ID++ };
};
// the sparks for silhouette S at loop step f, variant v: painted with PAD to spare all round, kept as big as they are
const sparksFor = (S, ringKey, f, v, n, front, cut, deep) => {
  if (!S.b) return null;
  if (!S[ringKey]) S[ringKey] = edgeRing(S.m, S.w, S.h, S.b, cut);
  const cv = mk(S.w + PAD * 2, S.h + PAD * 2), c = cv.getContext("2d");
  c.translate(PAD, PAD);
  BOX[0] = BOX[1] = 1e9; BOX[2] = BOX[3] = -1e9;
  paintSparks(c, S[ringKey], n, f, v * 101 + 7, cut, front, deep);
  const s = cutCanvas(cv, [BOX[0] + PAD, BOX[1] + PAD, BOX[2] + PAD, BOX[3] + PAD]);
  s.x -= PAD; s.y -= PAD;
  return s;
};

// ---- the struck figure: a foe (e._rf) or one of ours (u._rf) -------------------------------------------------------------------
// _rf = { skin, ps, pf } as enemies.js leaves it for the burn (and, for this, while stunned / dazed; a unit's may carry
// face, x, y: where and how drawRig drew it)
const LIT_NOW = [];          // puddles lit this moment (stormGround): a body standing in one gets the deeper amber edge
const inLit = (x, y) => LIT_NOW.some((p) => ((x - p.x) / p.rx) ** 2 + ((y - p.y) / p.ry) ** 2 <= 1);
const figureSparks = (ctx, rf, id, x, feet, face, time, n, front) => {
  const sf = rf && rigSil(rf.skin, rf.ps, rf.pf);
  if (!sf || !sf.cv) return false;
  const B = sf.stand || { w: sf.cv.width, h: sf.cv.height, x: 0, y: 0 };
  let S = SIL.get(sf.cv);
  if (!S) { if (!budget(time)) return true; spend(); S = timed(() => silOf([sf.cv], B.w, B.h, B.x, B.y)); SIL.set(sf.cv, S); }
  if (!S.b) return false;
  const f = ((Math.floor(time * 12 + id * 5) % STEPS) + STEPS) % STEPS, v = ((id % 3) + 3) % 3, deep = inLit(x, feet);
  const key = `f|${S.id}|${f}|${v}|${deep ? 1 : 0}|${n}|${front}`;
  let s = sparkGet(key);
  if (!s) { if (!budget(time)) return true; spend(); s = timed(() => sparksFor(S, "ring", f, v, n, front, 0, deep)); if (!s) return false; sparkPut(key, s); }
  const view = isViewSheet(rf.ps), flip = face < 0 && !view;
  const X = Math.round(x * PX) / PX, Y = Math.round(feet * PX) / PX;
  const cv = s.cv, ox = (s.x - B.x) / PX - sf.ax, oy = (s.y - B.y) / PX - sf.ay, w = cv.width / PX, h = cv.height / PX;
  if (!flip) ctx.drawImage(cv, X + ox, Y + oy, w, h);
  else { ctx.save(); ctx.translate(X, Y); ctx.scale(-1, 1); ctx.drawImage(cv, ox, oy, w, h); ctx.restore(); }
  return true;
};
// fx.js (the status tells, where statusStun is called): a stunned foe
export const stunSparks = (ctx, e, time, feet) => {
  if (!e._rf) return false;
  return figureSparks(ctx, e._rf, e.id | 0, e.x, feet, e._rf.face ?? e.face, time, 5, 2);
};
// weatherfx.js dazed(): one of ours dazed by a stroke (engine/weather.js sets u.dazedUntil with u.downUntil)
export const unitSparks = (ctx, u, tms) => {
  if (!(u.dazedUntil > tms) || !u._rf) return false;
  const rf = u._rf;
  return figureSparks(ctx, rf, (u.id | 0) + 11, rf.x ?? u.x, rf.y ?? u.y + 9, rf.face ?? u.face, tms / 1000, 5, 2);
};

// ---- the struck hall -------------------------------------------------------------------------------------------------------
// pix/halls.js drawHallBack notes each hall form it lays (H, its anchor, its facing); the shock finds it by place
const NOTES = new Map();
export const stormNoteHall = (H, x, y, dir) => {
  if (!H || !H.back) return;
  if (NOTES.size > 120) NOTES.clear();
  NOTES.set(`${Math.round(x)}|${Math.round(y)}`, { H, x, y, dir: dir < 0 ? -1 : 1 });
};
const noteNear = (h) => {
  let best = null, bd = 30 * 30;
  for (const n of NOTES.values()) { const d = (n.x - h.x) ** 2 + (n.y - h.y) ** 2; if (d < bd) { bd = d; best = n; } }
  return best;
};
// weatherfx.js hallShocks(): one hall with h.shockLeft > 0 (today: a blue glow at its foot and blue zaps)
export const stormHallShock = (ctx, g, h) => {
  const n = noteNear(h);
  if (!n) return false;
  const H = n.H, B = H.box, time = g.time;
  let S = SIL.get(H);
  if (!S) { if (!budget(time)) return true; spend(); S = timed(() => silOf([H.back, H.front], H.back.width, H.back.height)); SIL.set(H, S); }
  if (!S.b) return false;
  const q = Math.max(0, Math.min(1, h.shockLeft / (h.shockMax || 3000)));
  const f = ((Math.floor(time * 12 + (h.id | 0) * 7) % STEPS) + STEPS) % STEPS;
  if (q < 0.12 && (f & 1)) return true;                                  // flickering out
  const v = (h.id | 0) & 1, key = `h|${S.id}|${f}|${v}`;
  let s = sparkGet(key);
  if (!s) { if (!budget(time)) return true; spend(); s = timed(() => sparksFor(S, "hring", f, v, 9, 3, 0.07, false)); if (!s) return false; sparkPut(key, s); }
  const cv = s.cv, sc = B.w / H.back.width;   // canvas px to the box (1 for every hall today)
  const ox = (B.ox - s.x * sc) / 2, oy = (B.oy - s.y * sc) / 2, dw = cv.width * sc / 2, dh = cv.height * sc / 2;
  if (n.dir >= 0) ctx.drawImage(cv, n.x - ox, n.y - oy, dw, dh);
  else { ctx.save(); ctx.translate(n.x, n.y); ctx.scale(-1, 1); ctx.drawImage(cv, -ox, -oy, dw, dh); ctx.restore(); }
  return true;
};

// ---- the bolt --------------------------------------------------------------------------------------------------------------
// weatherbake.js boltSprite's shape: { cv (PX px a unit), x, y (its top-left, units) }; the same 8-deep cache
const BOLTS = new Map();
const boltBytes = () => { let b = 0; for (const s of BOLTS.values()) b += s.cv.width * s.cv.height * 4; return b; };
export const stormBoltSprite = (x, y, seed, hot) => {
  const key = `${Math.round(x)}|${Math.round(y)}|${seed}|${hot ? 1 : 0}|${WB.boltTop()}`;
  let s = BOLTS.get(key);
  if (s) return s;
  s = timed(() => {
    const bx = x * PX, by = y * PX, sx = bx + 44 + h2(seed, 1) * 40, sy = WB.boltTop() * PX;   // (the VIEW's top, agent 3 2026-12-11: -12 in labs)
    const plan = boltPlan(bx, by, seed, sx, sy), all = [...plan.main, ...plan.forks.flat()];
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [px, py] of all) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    x0 = Math.floor(x0) - 8; y0 = Math.floor(y0) - 8; x1 = Math.ceil(x1) + 8; y1 = Math.ceil(y1) + 8;
    const cv = mk(x1 - x0, y1 - y0), c = cv.getContext("2d");
    c.translate(-x0, -y0);
    paintBolt(c, plan, hot);
    return { cv, x: x0 / PX, y: y0 / PX };
  });
  BOLTS.set(key, s);
  if (BOLTS.size > 8) { const k = BOLTS.keys().next().value; release(BOLTS.get(k).cv); BOLTS.delete(k); }
  return s;
};
// the strike's foot, while the bolt stands (age < 330 ms): big for its first two frames, then small
const FEET = [null, null];
export const stormStrikeFoot = (ctx, fx, age) => {
  if (age >= 330) return true;
  const big = age < 170 ? 1 : 0;
  if (!FEET[big]) FEET[big] = timed(() => { const cv = mk(32, 18), c = cv.getContext("2d"); paintFoot(c, 16, 9, !!big); return cv; });
  const cv = FEET[big];
  ctx.globalAlpha = age < 250 ? 1 : 0.5;
  ctx.drawImage(cv, Math.round(fx.x * PX) / PX - 8, Math.round(fx.y * PX) / PX - 4.5, 16, 9);
  ctx.globalAlpha = 1;
  return true;
};
// the flash: a warm yellow screen over the board (concept: rgba(255,244,160, fl x 0.42) in screen)
export const stormFlash = (ctx, a) => {
  if (a <= 0.005) return true;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = `rgba(255,244,160,${(a * 0.42).toFixed(3)})`;
  ctx.fillRect(VIEW.x0 - 8, VIEW.y0 - 8, VIEW.x1 - VIEW.x0 + 16, VIEW.y1 - VIEW.y0 + 16);   // the whole VIEW (render/view.js; the board in labs)
  ctx.restore();
  return true;
};

// ---- the struck puddle (engine/weather.js poolMark: fx.pool = { x, y, wu, i } or fx.flood = { d0, d1 }) ----------------------
// Lit for ~1 s from the stroke in the puddle's OWN shape: white-hot at its middle, lemon to its edge, a see-through
// dither. A stroke on dry road leaves nothing round it (owner: the area is invisible).
const LIT = [1, 0.78, 0.63, 0.48, 0.33, 0.18];        // the concept's steps at 12 a second: 2 at full, then fading
const LITS = new Map();
const litBytes = () => { let b = 0; for (const s of LITS.values()) b += s.cv.width * s.cv.height * 4; return b; };
const litPool = (wu, v, kind, li) => {
  const key = `p|${wu}|${v}|${kind}|${li}`;
  let s = LITS.get(key);
  if (s) return s;
  s = timed(() => {
    const P = WB.puddle(wu, v, kind), w = P.cv.width, h = P.cv.height;
    const d = P.cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3];
    const rx = (wu / 2) * PX, ry = rx * 0.42, cv = mk(w, h);
    paintLitPool(cv.getContext("2d"), a, w, h, P.ax, P.ay, rx, ry, LIT[li]);
    return { cv, ax: P.ax, ay: P.ay };
  });
  LITS.set(key, s);
  if (LITS.size > 48) { const k = LITS.keys().next().value; release(LITS.get(k).cv); LITS.delete(k); }
  return s;
};
const litLobe = (li) => {
  const key = `l|${li}`;
  let s = LITS.get(key);
  if (!s) { s = timed(() => { const cv = mk(56, 26), c = cv.getContext("2d"); paintLitLobe(c, 28, 13, 26, 11, LIT[li]); return { cv, ax: 28, ay: 13 }; }); LITS.set(key, s); }
  return s;
};
const SEEN = new WeakSet();
let STRUCK = [];
// another board, or another sun: the sparks go (up to SPARK_BUDGET of them, and no storm but this one draws them), and with
// them the struck water and the halls noted where the last board's stood
onBoard(() => {
  for (const m of [SPARKS, BOLTS, LITS]) { releaseDeep(m); m.clear(); }
  sparkBytes = 0; NOTES.clear(); STRUCK = [];
});
// weatherfx.js stormGround, in place of the scorch's dark blot and its afterglow (the cracks may stay): draws the lit
// water of every recent puddle strike, under the bodies standing in it. Returns true (today's blot is not drawn).
export const stormGround = (ctx, g) => {
  const t = g.time;
  for (const fx of g.effects) {
    if (fx.type !== "wxbolt" || SEEN.has(fx)) continue;
    SEEN.add(fx);
    if (fx.pool || fx.flood) STRUCK.push({ t: t - (fx.life - fx.ttl) / 1000, pool: fx.pool, flood: fx.flood });
  }
  LIT_NOW.length = 0;
  if (!STRUCK.length) return true;
  STRUCK = STRUCK.filter((s) => t - s.t < 1.05 && s.t <= t + 0.1);
  const live = STRUCK.filter((s) => t >= s.t);
  const pools = [...puddles(), ...bridgePools()];
  for (const s of live) {
    const d = Math.floor((t - s.t) * 12), li = d < 2 ? 0 : Math.min(LIT.length - 1, 1 + Math.floor((d - 2) / 2));
    if (s.pool) {
      const p = pools.find((q) => q.i === s.pool.i) || { v: 0, edge: false, mud: false };
      const sp = litPool(s.pool.wu, p.v, p.mud ? "mud" : p.edge ? "grass" : "road", li);
      ctx.globalAlpha = 0.92;
      ctx.drawImage(sp.cv, s.pool.x - sp.ax / PX, s.pool.y - sp.ay / PX, sp.cv.width / PX, sp.cv.height / PX);
      if (li < 3) LIT_NOW.push({ x: s.pool.x, y: s.pool.y, rx: s.pool.wu / 2 + 6, ry: s.pool.wu * 0.21 + 6 });
    } else {
      const F = (g.weather?.floods || []).find((f) => f.d0 === s.flood.d0 && f.d1 === s.flood.d1);
      if (!F || !F.pts) continue;
      const sp = litLobe(li);
      ctx.globalAlpha = 0.85;
      F.pts.forEach(([x, y], i) => { if (!(i & 1)) ctx.drawImage(sp.cv, x - sp.ax / PX, y - sp.ay / PX, sp.cv.width / PX, sp.cv.height / PX); });
    }
  }
  ctx.globalAlpha = 1;
  return true;
};

// ---- the wet paving (option A: dark stone, each flag a mirror, some with a bright upper edge) ------------------------------------
// Baked once per board: the road's own pixels (the path stroked PATH_HALF wide, bridge decks left out), in tiles that hold
// road only. Drawn at the soak's strength (w.wet), in place of today's thin wet film.
const TILE = 128;
const wetBytes = () => WB.held("ironwet")?.bytes || 0;
// (all of it at once is a 90 ms stop: `rows` rows of tiles at a time, so weatherfx.js can warm it in idle slices; the painter,
// if it gets there first, bakes whatever is left. Kept as weatherbake.js's big layers are: one board's, given back with them)
const wetTiles = (rows = 1e9) => {
  const S = WB.big("ironwet", "storm", `${REALM?.id || "?"}|${REALM?.seed || 0}|${TOTAL_LEN | 0}`, "", () => timed(() => {
    const PW = W * PX, PH = BH * PX, m = mk(PW, PH), mc = m.getContext("2d", { willReadFrequently: true });
    mc.strokeStyle = "#fff"; mc.lineWidth = PATH_HALF * 0.97 * 2 * PX; mc.lineJoin = "round"; mc.lineCap = "butt";
    mc.beginPath(); PTS.forEach(([x, y], i) => (i ? mc.lineTo(x * PX, y * PX) : mc.moveTo(x * PX, y * PX))); mc.stroke();
    const d = mc.getImageData(0, 0, PW, PH).data;
    release(m);
    return { tiles: [], bytes: 0, ms: 0, d, PW, PH, ty: 0 };   // d: the road's mask, until the last row is done
  }));
  if (S.d && rows > 0) wetRows(S, rows);
  return S;
};
const wetRows = (S, rows) => timed(() => {
  const t0 = performance.now();
  const { d, PW, PH, tiles } = S;
  for (; rows > 0 && S.ty < PH; rows--, S.ty += TILE) {
    const ty = S.ty;
    for (let tx = 0; tx < PW; tx += TILE) {
      const w = Math.min(TILE, PW - tx), h = Math.min(TILE, PH - ty);
      let any = false;
      for (let y = ty; y < ty + h && !any; y += 2) for (let x = tx; x < tx + w; x += 2) if (d[(y * PW + x) * 4] > 128) { any = true; break; }
      if (!any) continue;
      const o = new Uint8ClampedArray(w * h * 4);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const X = tx + x, Yy = ty + y;
        if (d[(Yy * PW + X) * 4] < 128) continue;
        if (((X | Yy) & 3) === 0 && onDeck(X / PX, Yy / PX, 2)) { for (let j = 0; j < 4 && y + j < h; j++) for (let i = 0; i < 4 && x + i < w; i++) o[((y + j) * w + x + i) * 4 + 3] = 1; }
        const j = (y * w + x) * 4; if (o[j + 3] === 1) { o[j + 3] = 0; continue; }
        const [r, gg, b, A] = wetPixel(X, Yy);
        o[j] = r; o[j + 1] = gg; o[j + 2] = b; o[j + 3] = Math.round(A * 255);
      }
      const { cv, x, y } = cutPixels(o, w, h);      // (the road crosses a corner of most tiles)
      tiles.push({ cv, x: (tx + x) / PX, y: (ty + y) / PX, w: cv.width / PX, h: cv.height / PX }); S.bytes += cv.width * cv.height * 4;
    }
  }
  if (S.ty >= PH) S.d = null;
  S.ms += performance.now() - t0;
});
export const stormWetJobs = () => [() => wetTiles(0), ...Array.from({ length: Math.ceil((BH * PX) / TILE) }, () => () => wetTiles(1))];
// weatherfx.js stormGround's "soaked road" block (wetRoadArt's film and its flash sheen)
export const stormWetRoad = (ctx, g, wet, flash = 0) => {
  if (wet <= 0.02) return true;
  const T = wetTiles();
  ctx.globalAlpha = Math.round(Math.min(1, wet) * 8) / 8;
  for (const t of T.tiles) ctx.drawImage(t.cv, t.x, t.y, t.w, t.h);
  ctx.globalAlpha = 1;
  return true;
};
