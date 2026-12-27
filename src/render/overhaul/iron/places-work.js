// The Iron overhaul's WORK places (builder O, art/briefs/overhaul-iron-rollout.md): the drover's inn on the King's
// Road, the grindstone at Gallows Cross, quarry B on Stonewatch and quarry C on Ironmouth, ported from the approved
// concept painters (concept/ovi5-inn.js, the round-6 1.3x redraw; concept/ovi5-places.js hillsS B / C and the
// sharpener). Nothing here imports concept/: the sculpting lives in work-kit.js, work-inn.js, work-grind.js.
//   - the INN (ir1 kingsroad): north of the road's top stretch, its door to the road, a trodden path down to it; the
//     sign, trough and door lantern are the inn's own; the lantern and the lit windows are real lamps at night
//     (noteLamp, as the Greenwood's farm lanterns); the windows are lit at the warm hours and the night (a lit twin,
//     lights.js windowsLit); the chimney smokes.
//   - the GRINDSTONE (gallowscross): beside the gibbet in the top field, a seated man turning the wheel, his near arm
//     two fixed bones every frame (work-grind.js), sparks off the blade; 24 baked frames at 10 a second.
//   - QUARRY B (ir2 stonewatch, where round 5 / 6 showed it): the sunk working floor, two cut faces, a derrick held
//     still with its winch, a spoil heap, a row of loose blocks and a stack of crates, every stone on the ground with
//     its own contact shadow (owner: "floating rocks"). No inn, no wagon, no workers.
//   - QUARRY C (ironmouth): the top-left field between the wood and the river: the floor, two cut faces, two derricks,
//     a tidy block stack, a short palisade run. No workers, no wagon; clear of the river.
// Every piece is sculpted under the level's sun (its WEST twin, the bake mirrored about the piece's own foot under an
// eastern sun, as places.js / decor.js do), except the derricks, which always swing WEST over their face and are lit
// by the true sun (work-kit.js mkpWest). Baked per sun, dropped on onBoard (releaseDeep); nothing per pixel in a frame.
//
// Exports (the lead combines them in iron/wire.js):
//   ownsWork(d)                    -> false (no decor piece is replaced)
//   workDrawables(list, ctx, g)    slot `drawables`: the standing pieces, the grindstone's frame, the inn's smoke, lamps
//   workShadowExtras()             slot `shadowExtras`: the long shadows under a low sun
//   workGroundMarks(ctx)           slot `groundMarks`: the quarry floors, mud, the inn's yard and path, contact shadows
//   workKey()                      joins the ground's cache key
//   workBlocks(id)                 ellipses for the realm's `blocks`
//   workStats()                    labs: bakes kept now ({ n, bytes, ms })
import { DAY, onBoard } from "../../../data/sun.js";
import { REALM } from "../../../data/maps.js";
import { prefs } from "../../../data/prefs.js";
import * as K from "../decor-kit.js";
import { lampsOn, noteLamp } from "../../nightlight.js";
import { windowsLit } from "../lights.js";
import { releaseDeep } from "../../release.js";
import * as W from "./work-kit.js";
import { innSprite } from "./work-inn.js";
import { grindFrame, GRIND_N } from "./work-grind.js";

// ---- where each place stands (board units; a piece's (x, y) is its FOOT) ----
// make(): a sprite { cv, ox, oy } in canvas px of the 2x board. fixed: never mirrored (faces one way whatever the sun).
const LAYOUT = {
  kingsroad: {
    // the inn 1.5x (owner, 2026-11-30): its foot moved north-to-south 66 -> 98 so the taller roof and chimney stay on the
    // board; the block covers the house both ways round (mirrored under an eastern sun) and the ground behind its roof
    blocks: [{ x: 405, y: 64, rx: 96, ry: 48 }],
    inn: { x: 405, y: 98 },
    ground: (c) => {
      K.worn(c, 405 * 2, 102 * 2, 176, 15, W.EARTH, 8, 0.85);                         // the yard before the door
      K.path(c, [[402 * 2, 102 * 2], [404 * 2, 118 * 2], [405 * 2, 140 * 2]], 6, W.EARTH, 4);   // down to the road
    },
    pieces: [],
  },
  gallowscross: {
    blocks: [{ x: 324, y: 74, rx: 21, ry: 10 }],
    grind: { x: 322, y: 80 },
    ground: (c) => { K.worn(c, 324 * 2, 81 * 2, 34, 8, W.EARTH, 12, 0.9); },
    pieces: [],
  },
  stonewatch: {
    blocks: [{ x: 305, y: 482, rx: 100, ry: 40 }, { x: 322, y: 524, rx: 112, ry: 16 }],   // the faces, derrick and floor; the spoil, blocks, mud and crates
    ground: (c) => { W.pit(c, 300 * 2, 500 * 2, 100, 22, 5); W.mudPatch(c, 320 * 2, 524 * 2, 100, 14, 4); },
    pieces: [
      { id: "faceA", x: 302, y: 462, make: () => W.cutFace(140, 21, { seed: 5 }) },
      { id: "faceB", x: 282, y: 484, make: () => W.cutFace(90, 13, { seed: 13 }) },
      { id: "crane", x: 360, y: 486, fixed: true, make: () => W.crane(0.42) },
      { id: "winch", x: 373.5, y: 491, fixed: true, noShade: true, make: () => W.winch() },
      { id: "spoil", x: 252, y: 518, make: () => W.spoil(18, { seed: 2 }) },
      { id: "blocks", x: 310, y: 520, make: () => W.blocks(7, { seed: 4, tidy: false }) },
      { id: "crates", x: 396, y: 532, make: () => W.crates({ seed: 8 }) },
    ],
  },
  ironmouth: {
    blocks: [{ x: 262, y: 64, rx: 116, ry: 40 }, { x: 347, y: 88, rx: 32, ry: 12 }],   // the faces (and the terrace above them), derricks, floor; the block stack
    ground: (c) => { W.pit(c, 245 * 2, 84 * 2, 100, 22, 7); K.worn(c, 292 * 2, 94 * 2, 100, 8, W.EARTH, 6, 0.8); },
    pieces: [
      { id: "faceA", x: 247, y: 46, make: () => W.cutFace(140, 22, { seed: 8 }) },
      { id: "faceB", x: 225, y: 68, make: () => W.cutFace(96, 14, { seed: 14 }) },
      { id: "craneE", x: 305, y: 70, fixed: true, make: () => W.crane(0.42, { high: 26 }) },
      { id: "winch", x: 318.5, y: 75, fixed: true, noShade: true, make: () => W.winch() },
      { id: "craneW", x: 215, y: 66, fixed: true, make: () => W.crane(0.7, { high: 16 }) },
      { id: "blocks", x: 345, y: 94, make: () => W.blocks(6, { seed: 7 }) },
      { id: "pal", x: 152, y: 78, make: () => W.palisade(40, { seed: 2 }) },   // closing the yard off from the wood
    ],
  },
};
const lay = () => (REALM && LAYOUT[REALM.id]) || null;
export const workBlocks = (id) => (LAYOUT[id] ? LAYOUT[id].blocks : []);
export const ownsWork = () => false;
export const workKey = () => (lay() ? "w1" : "");

// ---- bakes (per sun) ----
const mirrorNow = () => DAY.on && DAY.side === 1;
let BAKE = new Map(), MS = 0;
onBoard(() => { for (const m of [BAKE]) releaseDeep(m); BAKE = new Map(); MS = 0; });
const timed = (fn) => { const t = typeof performance !== "undefined" ? performance.now() : 0, r = fn(); if (t) MS += performance.now() - t; return r; };
// sculpt under the west twin (unless fixed), mirror under an eastern sun
const sculpt = (make, fixed) => {
  K.SUNM.twin = true;
  try { const s = make(); return !fixed && mirrorNow() ? { ...s, ...W.flipSprite(s) } : s; } finally { K.SUNM.twin = true; }
};
const bakeOf = (key, make, fixed) => { let b = BAKE.get(key); if (!b) { b = timed(() => sculpt(make, fixed)); BAKE.set(key, b); } return b; };
const pieceBake = (p) => bakeOf(`${REALM.id}:${p.id}`, p.make, p.fixed);
// the inn: lit or dark windows; its lamps, chimney and windows follow the mirror
const innBake = (lit) => bakeOf(`inn:${lit ? 1 : 0}`, () => {
  const s = innSprite({ lit, seed: 7 });
  return { cv: s.cv, ox: s.ox, oy: s.oy, lamps: s.lamps, chimney: s.chimney };
});
const innOf = (lit) => {
  const b = innBake(lit);
  if (!b._m) { const m = mirrorNow(); b._m = { lamps: b.lamps.map(([x, y, r, c]) => [m ? -x : x, y, r, c]), chimney: [m ? -b.chimney[0] : b.chimney[0], b.chimney[1]] }; }
  return b;
};
const grindOf = (f) => bakeOf(`grind:${f}`, () => grindFrame(f), false);
export const workStats = () => { let n = 0, bytes = 0; for (const b of BAKE.values()) { n++; bytes += b.cv.width * b.cv.height * 4; } return { n, bytes, ms: +MS.toFixed(1) }; };

const snap = (v) => Math.round(v * 2) / 2;
const blit = (ctx, b, x, y) => ctx.drawImage(b.cv, snap(x) - b.ox / 2, snap(y) - b.oy / 2, b.cv.width / 2, b.cv.height / 2);

// ---- the chimney's smoke (places.js's smoke recipe, smaller: puffs rise, grow, lean downwind, thin; stepped alpha,
// Bayer edges, no outline; lit from the upper left). 24 frames, baked once per sun.
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const GREY = [[222, 220, 228], [188, 186, 198], [152, 150, 164], [120, 118, 134]];
const SMOKE_N = 24;
const smokeFrame = (i) => bakeOf(`smoke:${i}`, () => {
  const ph = i / SMOKE_N, h = 70, k = 1.1, wind = 1.1, W_ = Math.ceil(h * 0.85 + 30), H = h + 18, ox = 12, oy = H - 3, N = 8;
  const dens = new Float32Array(W_ * H), lit = new Float32Array(W_ * H);
  for (let n = 0; n < N; n++) {
    const p = (n / N + ph) % 1, rad = (2.5 + p * 9) * k, cy = oy - p * h, cx = ox + wind * Math.pow(p, 1.5) * h * 0.3 + Math.sin(p * 5.2 + n * 2.3) * (1.2 + 3 * p), a0 = Math.min(1, p * 5) * Math.pow(1 - p, 0.9) * 0.85;
    for (let j = Math.floor(-rad - 1); j <= rad + 1; j++) for (let i2 = Math.floor(-rad - 1); i2 <= rad + 1; i2++) {
      const X = Math.round(cx + i2), Y = Math.round(cy + j); if (X < 0 || Y < 0 || X >= W_ || Y >= H) continue;
      const d = Math.hypot(i2, j * 1.1) / rad; if (d >= 1) continue;
      const a = a0 * (1 - d * d) * (1 - d * 0.3); dens[Y * W_ + X] = 1 - (1 - dens[Y * W_ + X]) * (1 - a); lit[Y * W_ + X] += a * ((-i2 - j * 0.8) / rad);
    }
  }
  const cv = document.createElement("canvas"); cv.width = W_; cv.height = H; const c = cv.getContext("2d");
  const STEP = [0.28, 0.45, 0.62, 0.78];
  for (let y = 0; y < H; y++) for (let x = 0; x < W_; x++) {
    const d = dens[y * W_ + x]; if (d < 0.05) continue;
    const q = Math.min(3.99, d * 4.4), lv = Math.floor(q), fr = q - lv, L = lv + (BAY[(x & 3) + ((y & 3) << 2)] / 16 < fr ? 1 : 0);
    if (L <= 0) continue;
    const t = Math.max(0, Math.min(3, Math.floor(1.7 - lit[y * W_ + x] / Math.max(0.05, d) * 2.2 + (L > 2 ? 0.6 : 0))));
    const [r, g, b] = GREY[t];
    c.fillStyle = `rgba(${r},${g},${b},${STEP[Math.min(3, L - 1)]})`; c.fillRect(x, y, 1, 1);
  }
  return { cv, ox, oy };
}, true);

// ---- every standing piece of this board, placed (sprite + foot) ----
const placed = (time = 0) => {
  const L = lay(); if (!L) return [];
  const out = L.pieces.map((p) => ({ b: pieceBake(p), x: p.x, y: p.y, shade: !p.noShade }));
  if (L.inn) out.push({ b: innOf(windowsLit(time)), x: L.inn.x, y: L.inn.y, shade: true, inn: true });
  if (L.grind) out.push({ b: grindOf(0), x: L.grind.x, y: L.grind.y, shade: true, grind: true });
  return out;
};

// ---- the shadows under a low sun (items as scenery.js decorShadowItem returns them) ----
const spOf = (b) => ({ cv: b.cv, hw: b.ox / 2, top: b.oy / 2, bot: (b.cv.height - b.oy) / 2 });
export const workShadowExtras = () => {
  if (!lay() || !DAY.on || typeof document === "undefined") return [];
  return placed(0).filter((p) => p.shade).map((p) => ({ sp: spOf(p.inn ? innOf(false) : p.b), x: snap(p.x), y: snap(p.y), lift: 0, mirror: false, round: false }));
};

// ---- ground: the places' own earth, then a soft contact shadow and a dark earth line under every standing piece ----
const contact = (c, b, x, y) => {
  const bot = K.bottoms(b), X0 = Math.round(x * 2) - b.ox, Y = Math.round(y * 2);
  let u0 = 1e9, u1 = -1;
  for (let u = 0; u < bot.length; u++) if (bot[u] >= b.oy - 3 && bot[u] <= b.oy + 3) { if (u < u0) u0 = u; if (u > u1) u1 = u; }
  if (u1 >= u0) {
    const cx = X0 + (u0 + u1) / 2, rx = (u1 - u0) / 2 + 2;
    for (let dy = -1; dy <= 3; dy++) { const w = rx * Math.sqrt(Math.max(0, 1 - (dy - 1) * (dy - 1) / 5)); c.fillStyle = `rgba(22,18,28,${dy === 1 ? 0.3 : 0.18})`; c.fillRect(Math.round(cx - w), Y + dy, Math.round(w * 2), 1); }
  }
  c.fillStyle = "rgba(30,24,30,0.5)";
  for (let u = 0; u < bot.length; u++) { const v = bot[u]; if (v < 0 || v < b.oy - 3 || v > b.oy + 3) continue; c.fillRect(X0 + u, Y - b.oy + v + 1, 1, 1); }
};
export const workGroundMarks = function* (ctx) {   // (in steps: ../../steps.js)
  const L = lay(); if (!L || typeof document === "undefined") return;
  ctx.save(); ctx.scale(0.5, 0.5); ctx.imageSmoothingEnabled = false;
  L.ground(ctx);
  yield;
  for (const p of L.pieces) { pieceBake(p); yield; }
  for (const p of placed(0)) { contact(ctx, p.b, snap(p.x), snap(p.y)); yield; }
  ctx.restore();
};

// ---- the frame: the standing pieces sorted with the actors; the grindstone's turn; the inn's smoke and lamps ----
const FLICK = [1, 0.9, 0.96, 0.86, 1, 0.93];
export const workDrawables = (list, ctx, g) => {
  const L = lay(); if (!L || typeof document === "undefined") return;
  const time = g.time || 0;
  for (const p of L.pieces) { const b = pieceBake(p); list.push({ y: p.y, fn: () => blit(ctx, b, p.x, p.y) }); }
  if (L.grind) { const b = grindOf(Math.floor(time * 10) % GRIND_N), { x, y } = L.grind; list.push({ y, fn: () => blit(ctx, b, x, y) }); }
  if (L.inn) {
    const { x, y } = L.inn, b = innOf(windowsLit(time)), m = b._m;
    list.push({ y, fn: () => blit(ctx, b, x, y) });
    const sm = smokeFrame(Math.floor(time * 2.4) % SMOKE_N), cx = x + m.chimney[0] / 2, cy = y + m.chimney[1] / 2;
    list.push({ y: y + 900, fn: () => ctx.drawImage(sm.cv, snap(cx) - sm.ox / 2, snap(cy) - sm.oy / 2, sm.cv.width / 2, sm.cv.height / 2) });
    // night and fog: the door lantern (and the taproom's glow through it) as a real lamp
    if (lampsOn(time) && prefs.spellLight !== false) {
      let i = 0;
      for (const [ax, ay, r, col] of m.lamps) { const fl = FLICK[Math.floor(time * 7 + i * 1.7) % 6]; noteLamp(x + ax / 2, y + ay / 2, Math.max(9, r / 2), col || "#ffb24a", 0.72 * fl, Math.max(2, -ay / 2)); i++; }
    }
  }
};
