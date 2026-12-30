// The Iron Marches' overhaul trees (art/briefs/overhaul-build-ironford.md, builder T; the Greenwood's worked example is
// ../trees.js). Every DECOR irpine / irspruce piece of an overhaul "iron" board, the wood's edge (DECOR pieces with
// `forest`) and a few moor groves are drawn in the approved Iron set (tree-art.js, from concept/ovi4-trees.js):
//   - conifers (spruce, Scots pine) are always dark green; the colour is the broadleaves' and the larch's:
//     gold airy larch, rust-red rowan, orange oak, ochre aspen, a bent thorn, leaning Scots pines
//   - the wood keeps today's mass (a piece is dealt a species by its place; a share is left out: 90 / 78 / 66% by depth
//     are kept, as the concept), the deep wood's broadleaves in their full colour (the owner's pick)
//   - WIND FOLLOWS THE STORM: calm with no storm, mild at a mild storm's height, strong at a fierce one's, eased by the
//     storm's k (g.weather, art only). A pose is the base sprite with every ROW shifted by lean x height^1.3, trunk and
//     crown together, so they stay welded in every pose; poses are cut lazily, a couple a frame at most
//   - falling leaves (a quarter of round 2's: 3 a broadleaf / larch), a shade pool under the wood, needle floors and leaf
//     litter, the crimson shrub carpet where today's irheather clumps stood (CLAIM_HEATHER)
// EXPORTS for the lead's combined slots (iron/wire.js): ownsTree, drawTreeDecor, treeShadowItem, treeShadowExtras,
// treeGroundMarks, treeFrame, treeDrawables, treeKey. Importing this module also registers them as dev registrations
// in the "iron" set (wire.js overrides them). Nothing here runs at module load but that.

import { register, ovhFlags } from "../index.js";
import { boxOf, cutCanvas } from "../../trim.js";
import { IRON, IREACH, standRing, shrub, bracken, leafLitter, rng, h2 } from "./tree-art.js";
import { DECOR, PONDS, COAST, FOREST, forestDepthAt, inRiver, inSea, onSand } from "../../../data/terrain.js";
import { REALM } from "../../../data/maps.js";
import { PATH_HALF, W, H, WALL_W } from "../../../data/constants.js";
import { PTS, nearestOnPath } from "../../../engine/path.js";
import { DAY, onBoard } from "../../../data/sun.js";
import { releaseDeep, release } from "../../release.js";

const CLAIM_HEATHER = false;             // own the irheather clumps too (draw nothing, lay the shrub carpet in the ground)
const WALL_GAP = 16;                     // board units a tree's crown (+ wind, shadow) keeps off the castle wall
const FOOT = 10;                         // a trunk's foot below the DECOR anchor, board units (as the Greenwood's)
const SIZE_K = 1.25;                     // the concept's scale for every tree
const KEEP = [0.9, 0.78, 0.66];          // the wood's share kept by depth (front, middle, roof)
const OWNED = new Set(["irpine", "irspruce"]);
const LEAFY = { larch: ["#e2bc50", "#d6aa3c", "#c68a38"], rowan: ["#c4622c", "#b0502a", "#d27c36"], oak: ["#c4742c", "#d48434", "#b4642a"], aspen: ["#d8b840", "#c8a638", "#e0c85a"], birch: ["#e2c44c", "#d0b048", "#dcc058"] };
export const STATS = { bakes: 0, bakeMs: 0, poses: 0, poseMs: 0, ghosts: 0, bytes: 0, frames: 0, frameMs: 0, drawn: 0 };
if (typeof window !== "undefined") window.__ibTrees = STATS;

// ---- the plans ----
const PLANS = new WeakMap();
let REALM_ID = null, EXTRAS = null, ALL = null, ALL_FOR = null;
const reset = () => { if (REALM_ID !== REALM.id) { REALM_ID = REALM.id; EXTRAS = null; ALL = null; dropBakes(); } };
const sprKey = (sp, k, slot, o) => `${sp}|${k}|${slot}|${JSON.stringify(o)}`;
const mk = (sp, x, foot, k, slot, o = {}, extra = {}) => {
  k = Math.round(k * SIZE_K * 20) / 20;
  const p = { sp, kind: sp, x, foot, k, slot, o, seed: 3 + slot * 11 + sp.length * 7, ph: h2(x | 0, foot | 0, 61) * 0.22, key: sprKey(sp, k, slot, o), ...extra };
  p.dk = extra.dk || 0; p.leafy = !!LEAFY[sp];
  // never touch the castle: the whole crown (plus its wind and shadow) stays WALL_GAP clear of the wall face and its towers
  const rc = (IREACH[sp] || IREACH.spruce)[1], lean = ((o && o.lean) || 0) * 0.25;
  const fits = (k) => x + rc * k + lean + WALL_GAP <= W - WALL_W;
  if (!fits(p.k)) { for (const q of [0.85, 0.72, 0.6]) { const k2 = Math.round(p.k * q * 100) / 100; if (fits(k2)) { p.k = k2; p.key = sprKey(sp, k2, slot, o); break; } } if (!fits(p.k)) p.hidden = true; }
  p.sway = !p.hidden && p.dk < 2;
  return p;
};
// a crown must clear the road's lanes: shrunk (never moved), as the Greenwood's trees
const laneOk = (p, k) => { if (!PTS.length) return true; const [hc, rc] = IREACH[p.sp] || IREACH.spruce; return nearestOnPath(p.x, p.foot - hc * k).d >= PATH_HALF + rc * k * 0.9; };
const shrink = (p) => { if (laneOk(p, p.k)) return; for (const q of [0.85, 0.72]) { const k = Math.round(p.k * q * 100) / 100; p.k = k; p.key = sprKey(p.sp, k, p.slot, p.o); if (laneOk(p, k)) break; } };
const onBeach = (x, y) => !!COAST && (onSand(x, y) || inSea(x, y, 50));

// the wood's deal: the concept's layout "M" (one mixed set), by depth; broadleaves keep their full colour at every depth
function woodPlan(d) {
  const x = d.x, foot = d.y + FOOT, dep = forestDepthAt(d.x, d.y), dk = dep > 46 ? 2 : dep > 16 ? 1 : 0;
  const hv = h2(d.x | 0, d.y | 0, 41), r = h2(d.x | 0, d.y | 0, 43), slot = Math.floor(h2(d.x | 0, d.y | 0, 47) * 3);
  if (hv > KEEP[dk] || onBeach(x, foot)) return { none: true, hidden: true };
  const road = PTS.length ? nearestOnPath(x, foot).d : 999;
  const spr = () => mk("spruce", x, foot, dk === 0 ? 1 : dk === 1 ? 0.9 : 0.8, slot, {}, { dk, forest: true, dy: dk >= 1 && slot === 0 ? 9 : 0 });
  const sco = (o) => (road < PATH_HALF + 44 ? spr() : mk("scots", x, foot, dk === 0 ? 0.9 : 0.8, slot, o, { dk, forest: true }));
  const br = (sp, k, o) => mk(sp, x, foot, k, slot, o, { dk: 0, forest: true, deep: dk });       // full colour, the wood's depth only in its size
  if (dk === 0) {
    if (r < 0.2) return br("larch", 1.05, { tall: 0.9 + slot * 0.12 });
    if (r < 0.4) return br("rowan", 1);
    if (r < 0.54) return br("aspen", 0.78, { lean: 10 });
    if (r < 0.66) return br("oak", 0.8, { step: 1 + (slot % 2) });
    if (r < 0.78) return sco({ lean: 24, tall: 0.95 });
    return spr();
  }
  if (dk === 1) {
    if (r < 0.17) return br("larch", 0.92, { tall: 0.95 });
    if (r < 0.34) return br("rowan", 0.9);
    if (r < 0.46) return br("oak", 0.75, { step: 1 + (slot % 2) });
    if (r < 0.52) return br("aspen", 0.72, { lean: 8 });
    if (r < 0.58) return sco({ lean: 18, tall: 0.92 });
    return spr();
  }
  if (r < 0.14) return br("larch", 0.88, {});
  if (r < 0.26) return br("rowan", 0.85, {});
  if (r < 0.34) return br("oak", 0.7, { step: 1 + (slot % 2) });
  if (r < 0.4) return br("aspen", 0.68, { lean: 8 });
  return spr();
}
export function planOf(d) {
  reset();
  let p = PLANS.get(d);
  if (p && p.realm === REALM.id) return p;
  p = { none: true, realm: REALM.id };
  if (d.t === "irheather" && CLAIM_HEATHER) p = { none: true, heather: true, x: d.x, y: d.y, s: d.s || 1, realm: REALM.id };
  else if (OWNED.has(d.t)) {
    const wood = d.forest || forestDepthAt(d.x, d.y) > -6;
    if (wood) p = woodPlan(d);
    else if (onBeach(d.x, d.y + FOOT)) p = { none: true, hidden: true };
    else {
      const s = d.s || 1, foot = d.y + FOOT;
      p = d.t === "irpine" ? mk("scots", d.x, foot, 0.9 * s, (d.x | 0) % 3, { lean: ((h2(d.x | 0, d.y | 0, 5) - 0.5) * 36) | 0, tall: 0.95 })
        : mk("spruce", d.x, foot, 0.95 * s, (d.x | 0) % 3, {});
      p.lone = true; shrink(p);
    }
    p.d = d;
  }
  p.realm = REALM.id;
  PLANS.set(d, p);
  return p;
}
export const ownsTree = (d) => { if (!OWNED.has(d.t) && !(CLAIM_HEATHER && d.t === "irheather")) return false; return true; };

// the moor's groves (the concept's M layout), seeded by the board: larch + spruce groves, aspen, rowan, orange oaks, leaning pines, a thorn
// the engine's own buildableAt, loaded late (actions.js <-> update.js is an import cycle: a static import here breaks the page)
let BUILD = null;
if (typeof window !== "undefined") import("../../../engine/actions.js").then((m) => { BUILD = m.buildableAt; EXTRAS = null; ALL = null; });
// per-board mood: [groves, lone trees], species mixes dealt by the board's character
const MOOD = {
  moor: { groves: 8, lone: 10, grove: [["larch", 1, { tall: 1 }], ["rowan", 0.95, {}], ["larch", 1, { tall: 0.85 }], ["aspen", 0.75, { lean: 12 }], ["spruce", 0.9, {}]], lone: [["rowan", 0.95, {}], ["oak", 0.8, { step: 1 }], ["thorn", 1, { lean: 36 }], ["larch", 1, { tall: 1 }]] },
  crag: { groves: 7, lone: 11, grove: [["scots", 0.9, { lean: 28, tall: 0.95 }], ["scots", 0.85, { lean: 18 }], ["spruce", 0.85, {}], ["scots", 0.95, { lean: 34 }]], lone: [["scots", 0.9, { lean: 30, tall: 0.95 }], ["thorn", 1, { lean: 36 }], ["rowan", 0.85, {}]] },
  dark: { groves: 8, lone: 7, grove: [["spruce", 0.95, {}], ["spruce", 0.85, {}], ["scots", 0.85, { lean: 14 }], ["spruce", 1, {}]], lone: [["spruce", 0.9, {}], ["scots", 0.85, { lean: 20 }], ["thorn", 0.9, { lean: 30 }]] },
  ford: { groves: 2, lone: 2, grove: [["larch", 1, { tall: 1 }], ["rowan", 0.95, {}], ["spruce", 0.9, {}]], lone: [["scots", 0.9, { lean: 28 }], ["thorn", 1, { lean: 36 }]] },
};
const BOARD_MOOD = { kingsroad: "moor", ir1: "moor", muster: "moor", stonewatch: "moor", ir2: "moor", gallowscross: "moor", wardenmoor: "moor", brinewick: "moor",
  greyhelm: "crag", ir4: "crag", crowstair: "crag", blackcliff: "crag", kestrel: "crag", ironmouth: "crag",
  coldwater: "dark", undercliff: "dark", citadel: "dark", ir5: "dark", ironford: "ford" };
let BLOCKS = null;       // places' / works' blocks, read late and guarded (a missing module or export is fine)
if (typeof window !== "undefined") {
  const got = [];
  const ld = (load, f) => load.then((m) => { if (m[f]) got.push(m[f]); BLOCKS = got.slice(); EXTRAS = null; ALL = null; }).catch(() => {});
  // (the paths written out: a path in a variable is left as it stands by the build, and the live game then asks for files that do not exist)
  ld(import("./places.js"), "placeBlocks"); ld(import("./places-work.js"), "workBlocks");
}
// (the block's whole box, not its oval: the tents and walls at a place's ends stand in the oval's corners; plus half a crown to
// either side, and in front as far as a tall tree would reach up over it)
const blocksHere = () => (BLOCKS || []).flatMap((f) => { try { return f(REALM.id) || []; } catch (e) { return []; } });
const inBlocks = (bl, x, y) => { for (const b of bl) if (Math.abs(x - b.x) < b.rx + 24 && y > b.y - b.ry - 8 && y < b.y + b.ry + 56) return true; return false; };
let OPEN = null;     // the river field's own open-water test, read late
if (typeof window !== "undefined") import("./water.js").then((m) => { OPEN = m.openWater; EXTRAS = null; ALL = null; }).catch(() => {});
// water under a trunk's foot OR its crown (crowns stand ~28 units above the foot): ponds with a 14 margin, then the field's open water
const wet = (x, y) => PONDS.some((q) => Math.abs(x - q.x) < q.w / 2 + 14 && Math.abs(y - q.y) < q.h / 2 + 14) || (OPEN ? !!OPEN(x, y) : false);
function extras() {
  reset();
  if (!BUILD) return [];
  if (EXTRAS) return EXTRAS;
  const NOHALLS = { towers: [], enemies: [], bands: [] };
  const mood = MOOD[BOARD_MOOD[REALM.id] || "moor"];
  const out = [], taken = [], R = rng((REALM.seed | 0) ^ 0x7ee5 || 77);
  const others = DECOR.filter((d) => !d.forest && d.t !== "irheather" && !OWNED.has(d.t));
  const bl = blocksHere();
  // (the cheap questions first: some three thousand spots are asked)
  const okSpot = (x, y, rad) => x > 24 && x < W - WALL_W + 4 && y > 24 && y < H - 16 && !inBlocks(bl, x, y) && others.every((d) => Math.hypot(d.x - x, d.y - y) > 26)
    && forestDepthAt(x, y) < -10 && (!PTS.length || nearestOnPath(x, y).d >= PATH_HALF + 18) && !inRiver(x, y, 12) && !onBeach(x, y)
    && !wet(x, y) && !wet(x, y - 14) && !wet(x, y - 28)
    && !BUILD(NOHALLS, x, y, "bladewheel");           // a tree stands only where no hall can (the smallest footing)
  // every unbuildable, dry, clear cell on a 12-unit grid is a candidate
  const cand = [];
  for (let y = 28; y < H - 16; y += 12) for (let x = 28; x < W - WALL_W + 4; x += 12) if (x + (h2(x, y, 5) - 0.5) * 8 <= W - WALL_W - WALL_GAP - 9 && okSpot(x + (h2(x, y, 5) - 0.5) * 8, y + (h2(x, y, 7) - 0.5) * 8, 12)) cand.push([x + (h2(x, y, 5) - 0.5) * 8, y + (h2(x, y, 7) - 0.5) * 8]);
  const pick = (sep) => { for (let n = 0; n < 400 && cand.length; n++) { const c = cand[Math.floor(R() * cand.length)]; if (taken.every(([a, b]) => Math.hypot(a - c[0], b - c[1]) > sep)) { taken.push(c); return c; } } return null; };
  const add = (sp, x, y, k, slot, o) => { if (!okSpot(x, y, 12)) return; const p = mk(sp, x, y, k, slot, o, { extra: true, lone: true }); if (p.hidden) return; shrink(p); out.push(p); };
  // groves grow from candidate cells: a centre, then the free candidate cells nearest it (trees ~14 apart)
  const used = [];
  const near = (c, n, gap) => { const r = []; for (const q of cand.slice().sort((p, o) => Math.hypot(p[0] - c[0], p[1] - c[1]) - Math.hypot(o[0] - c[0], o[1] - c[1]))) { if (Math.hypot(q[0] - c[0], q[1] - c[1]) > 62) break; if ([...used, ...r].every((u) => Math.hypot(u[0] - q[0], u[1] - q[1]) > gap)) r.push(q); if (r.length >= n) break; } return r; };
  for (let i = 0; i < mood.groves; i++) {
    const c = pick(34); if (!c) break;
    const spots = near(c, 3 + Math.floor(R() * 3), 13);
    spots.forEach((q, j) => { used.push(q); const m = mood.grove[(j + i) % mood.grove.length]; add(m[0], q[0], q[1], m[1], (j + i) % 3, m[2]); });
  }
  for (let i = 0; i < mood.lone; i++) { const c = pick(22); if (!c) break; const m = mood.lone[i % mood.lone.length]; add(m[0], c[0], c[1], m[1], i % 3, m[2]); }
  EXTRAS = out; ALL = null;
  STATS.extraAt = out.map((p) => [p.sp, Math.round(p.x), Math.round(p.foot)]);
  STATS.cands = cand.length;
  return out;
}
const allPlans = () => {
  reset();
  if (ALL && ALL_FOR === DECOR) return ALL;
  const out = [];
  for (const d of DECOR) { const p = planOf(d); if (p && !p.none && !p.hidden) out.push(p); }
  ALL = out.concat(extras()); ALL_FOR = DECOR;
  return ALL;
};

// ---- the bakes (dropped on a new sun) ----
let BASE = new Map(), POSES = new Map(), GHOSTS = new Map();
const dropBakes = () => { releaseDeep(BASE); releaseDeep(POSES); releaseDeep(GHOSTS); BASE = new Map(); POSES = new Map(); GHOSTS = new Map(); STATS.bytes = 0; };
onBoard(dropBakes);
const baseOf = (p) => {
  let s = BASE.get(p.key);
  if (s) return s;
  const t0 = performance.now();
  const o = IRON[p.sp](p.k, 0, p.seed, p.o);
  // the drawn part of it (its top row is also the lean's height), once. `w0` is the width it was painted on, which the layout
  // still goes by (the litter, the wood's shade, what counts as in front of a hall); `ex`, `ey` its corner on that sheet, for the
  // ghost's checker
  const w = o.cv.width, h = o.cv.height, box = boxOf(o.cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data, w, h);
  const { cv, x, y } = cutCanvas(o.cv, box), ay = o.ay - y;
  s = { cv, ax: o.ax - x, ay, top: Math.min((box ? box[1] : h) - y, ay - 8), w0: w, ex: x, ey: y };
  s.sp = { cv, hw: s.ax / 2, top: ay / 2, bot: (cv.height - ay) / 2 };
  STATS.bakes++; STATS.bakeMs += performance.now() - t0; STATS.bytes += cv.width * cv.height * 4;
  BASE.set(p.key, s);
  return s;
};
// ---- wind ----
// the storm's k (0 none .. 0.65 a mild storm's height .. 1 a fierce one's) -> the concept's three levels, eased
const CALM = [0.3, 0.05], MILD = [0.8, 0.25], STRONG = [1.5, 0.5];
const lerp = (a, b, t) => a + (b - a) * t;
export function windOf(g) {
  const w = g && g.weather, k = w && w.paint === "storm" ? Math.max(0, Math.min(1, w.k || 0)) : 0;
  if (k <= 0.65) { const t = k / 0.65; return [lerp(CALM[0], MILD[0], t), lerp(CALM[1], MILD[1], t)]; }
  const t = (k - 0.65) / 0.35;
  return [lerp(MILD[0], STRONG[0], t), lerp(MILD[1], STRONG[1], t)];
}
const AMP = { larch: 10, scots: 9, thorn: 6, spruce: 8, birch: 8, rowan: 6, oak: 4, aspen: 13 };
const PAD = 26, STEP = 2, PER = 2.0, MAXPOSE = 700;
let LEVEL = CALM, BUDGET = 0, MSF = 0, FRAMES = 0;
// the pose a tree takes now: whole art pixels of lean at the crown's top (even numbers, as the concept's loops)
const leanNow = (p, time) => {
  const f = p.dk >= 1 ? 0.6 : 1;
  const u = time / PER + p.ph - p.x / 520, w = Math.sin(2 * Math.PI * u), gust = 0.62 + 0.38 * Math.sin(2 * Math.PI * (2 * u + p.ph * 2));
  const a = AMP[p.sp] * f * LEVEL[0] * (w * gust * 0.8 + LEVEL[1]);
  return Math.max(-PAD + 2, Math.min(PAD - 2, STEP * Math.round(a / STEP)));
};
// a pose: every row of the base shifted by a x (height above the foot / the crown's height)^1.3, wood and leaves
// together, so the trunk and the crown never part
const poseOf = (p, a) => {
  const b = baseOf(p);
  if (!a) return b;
  const key = p.key + "~" + a;
  let s = POSES.get(key);
  if (s) return s;
  if (BUDGET <= 0 || MSF > 2.5) return null;
  BUDGET--;
  const t0 = performance.now();
  const w = b.cv.width, h = b.cv.height, left = a < 0 ? -a : 0, c = document.createElement("canvas");   // (room on the side it leans to only)
  c.width = w + Math.abs(a); c.height = h;
  const x = c.getContext("2d"), ay = b.ay, H0 = Math.max(8, ay - b.top);
  const sh = (j) => (j >= ay ? 0 : Math.round(a * Math.pow(Math.min(1, (ay - j) / H0), 1.3)));
  for (let j0 = 0; j0 < h;) {
    const d0 = sh(j0);
    let j1 = j0 + 1;
    while (j1 < h && sh(j1) === d0) j1++;
    x.drawImage(b.cv, 0, j0, w, j1 - j0, left + d0, j0, w, j1 - j0);
    j0 = j1;
  }
  s = { cv: c, ax: b.ax + left, ay: b.ay, base: b, w0: b.w0 + PAD * 2, ex: b.ex - left, ey: b.ey };
  STATS.poses++; STATS.bytes += c.width * c.height * 4;
  if (POSES.size >= MAXPOSE) { // forget the oldest poses
    let n = 0;
    for (const [k2, v] of POSES) { release(v.cv); POSES.delete(k2); if (++n >= 60) break; }
  }
  POSES.set(key, s);
  const ms = performance.now() - t0; STATS.poseMs += ms; MSF += ms;
  return s;
};
// the nearest pose already cut (the tree holds its last one until the new exists)
const nearest = (p, a) => {
  for (let d = STEP; d <= PAD; d += STEP) for (const q of [a - Math.sign(a) * d, a + Math.sign(a) * d]) { const s = POSES.get(p.key + "~" + q); if (s) return s; }
  return baseOf(p);
};
// ---- the see-through crown in front of a hall: the crown's rows on a checker, the trunk kept ----
let CHECK = null;
const checker = () => { if (CHECK) return CHECK; const c = document.createElement("canvas"); c.width = 2; c.height = 2; const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 1, 1); x.fillRect(1, 1, 1, 1); return (CHECK = c); };
const ghostOf = (s, key) => {
  let g = GHOSTS.get(key);
  if (g) return g;
  if (BUDGET <= 0 || MSF > 2.5) return null;
  BUDGET--;
  const b = s.base || s, w = s.cv.width, h = s.cv.height, c = document.createElement("canvas");
  c.width = w; c.height = h;
  const x = c.getContext("2d");
  const y1 = Math.round(b.top + (b.ay - b.top) * 0.62);                        // the crown's rows (the top 62%)
  x.drawImage(s.cv, 0, y1, w, h - y1, 0, y1, w, h - y1);                       // below: as it stands
  const t = document.createElement("canvas"); t.width = w; t.height = y1;
  const tx = t.getContext("2d"); tx.drawImage(s.cv, 0, 0, w, y1, 0, 0, w, y1);
  tx.globalCompositeOperation = "destination-out"; tx.fillStyle = tx.createPattern(checker(), "repeat");
  tx.translate(-(s.ex & 1), -(s.ey & 1)); tx.fillRect(0, 0, w + 1, y1 + 1);       // (the same squares whatever was cut off)
  x.drawImage(t, 0, 0); release(t);
  GHOSTS.set(key, c); STATS.ghosts++; STATS.bytes += w * h * 4;
  return c;
};

// ---- FRAME ----
let GHOST = new Set();
export function treeFrame(g) {
  const t0 = performance.now();
  STATS.frames++;
  BUDGET = g.dry || FRAMES++ === 0 ? 0 : 6; MSF = 0;   // (`dry`: a board made ready before its level opens, ahead.js: not a frame)
  LEVEL = windOf(g);
  GHOST = new Set();
  const halls = [];
  for (const t of g.towers || []) halls.push([t.x, t.y]);
  if (g.buildMode && g.hover) halls.push([g.hover[0], g.hover[1]]);
  if (halls.length) for (const p of allPlans()) {
    const s = BASE.get(p.key);
    if (!s) continue;
    const bx0 = p.x - s.w0 / 4, bx1 = p.x + s.w0 / 4, by0 = p.foot - (s.ay - s.top) / 2, by1 = p.foot - (s.ay - s.top) * 0.18;
    for (const [hx, hy] of halls) {
      if (hy >= p.foot - 2) continue;                               // a hall in front of the tree needs nothing
      if (hx + 16 > bx0 && hx - 16 < bx1 && hy + 2 > by0 && hy - 50 < by1) { GHOST.add(p); break; }
    }
  }
  if (STATS.frames > 30) STATS.frameMs += performance.now() - t0;
}

// ---- one tree, drawn (the y-sorted actors, or a drawable) ----
const leaves = (ctx, p, s, time) => {
  const pal = LEAFY[p.sp];
  if (!pal || !time) return;
  const b = s.base || s, cw = (b.w0 / 2) * 0.5, top = p.foot - (b.ay - b.top) / 2, hh = p.foot - top, wind = 6 + 14 * LEVEL[0];
  for (let n = 0; n < 3; n++) {
    const r1 = h2(p.x | 0, n, 71), r2 = h2(p.x | 0, n, 72), r3 = h2(p.foot | 0, n, 73), t = (time / 3.2 + (n / 3 + r3 * 0.1)) % 1;
    if (t < 0.06 || t > 0.9) continue;
    const x0 = p.x + (r1 - 0.5) * cw * 0.9, y0 = top + hh * (0.15 + 0.45 * r2), gy = p.foot + (r3 - 0.3) * 8;
    const X = x0 + t * wind * (0.7 + r2) + Math.sin(2 * Math.PI * (t * 3 + r3)), Y = y0 + (gy - y0) * t;
    const rx = Math.round(X * 2) / 2, ry = Math.round(Y * 2) / 2;
    ctx.fillStyle = "rgba(30,20,10,0.4)"; ctx.fillRect(rx + 0.5, ry + 1, 1.5, 1);
    ctx.fillStyle = pal[(n + (r1 * 3 | 0)) % pal.length]; ctx.fillRect(rx, ry, 1.5, 1);
  }
};
function drawPlan(ctx, p, time) {
  const a = p.sway && time ? leanNow(p, time) : 0;
  let s = a ? (poseOf(p, a) || nearest(p, a)) : baseOf(p), img = s.cv;
  if (GHOST.has(p)) { const g = ghostOf(s, p.key + "~" + (a || 0)); if (g) img = g; }
  const X = p.x - s.ax / 2, Y = p.foot + (p.dy || 0) - s.ay / 2;
  ctx.drawImage(img, X, Y, img.width / 2, img.height / 2);
  leaves(ctx, p, s, time);
  STATS.drawn++;
}
export function drawTreeDecor(ctx, d, time) {
  const p = planOf(d);
  if (!p || p.none || p.hidden) return;
  drawPlan(ctx, p, time);
}
export function treeDrawables(list, ctx, g) {
  for (const p of extras()) list.push({ y: p.foot + 4, fn: () => drawPlan(ctx, p, (g && g.time) || 0) });
}

// ---- BAKE: cast shadows (sceneryday.js reads the sprite's silhouette) ----
export function treeShadowItem(d) {
  const p = planOf(d);
  if (!p || p.none || p.hidden || typeof document === "undefined") return null;
  return { sp: baseOf(p).sp, x: p.x, y: p.foot + (p.dy || 0), lift: 0, mirror: false, round: true };
}
export const treeShadowExtras = () => (typeof document === "undefined" ? [] : extras().map((p) => ({ sp: baseOf(p).sp, x: p.x, y: p.foot, lift: 0, mirror: false, round: true })));

// ---- BAKE: into the ground: a dappled shade under the wood, needle floors, leaf litter, the crimson shrub carpet ----
export function* treeGroundMarks(ctx) {   // (in steps: ../../steps.js)
  const plans = allPlans();
  for (const p of plans) { baseOf(p); yield; }              // every base is baked in the loading moment
  ctx.save(); ctx.scale(0.5, 0.5);
  let sd = 5;
  for (const d of DECOR) if (d.t === "irheather" && CLAIM_HEATHER) {
    const x = d.x * 2, y = d.y * 2, rx = 24 * (d.s || 1);
    if (PTS.length && nearestOnPath(d.x, d.y).d < PATH_HALF + 4) continue;
    shrub(ctx, x, y, rx, ++sd, 1.1);
    if (h2(sd, 5, 5) < 0.3) bracken(ctx, x - 10, y + 4, 12, sd, 0, 1);
  }
  for (const p of plans) {
    yield;
    const s = BASE.get(p.key), px = Math.round(p.x * 2), py = Math.round(p.foot * 2) + 1, cw = s ? s.cv.width * 0.5 : 60;
    if (p.forest) {                                          // the wood's floor: a dappled shade (the concept darkened it)
      const rx = Math.round((s ? s.w0 / 2 : cw) * 0.42), ry = Math.max(3, Math.round(rx * 0.4));
      ctx.fillStyle = "rgba(18,22,14,0.2)";
      for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const dd = Math.hypot(i / rx, j / ry); if (dd > 1 || (dd > 0.6 && ((i + j) & 1))) continue; ctx.fillRect(px + i, py + j, 1, 1); }
    }
    const rc = Math.round((IREACH[p.sp] || IREACH.spruce)[1] * p.k * 1.9);
    if (LEAFY[p.sp]) leafLitter(ctx, px, py, Math.round(rc * 1.2 * (p.forest ? 0.6 : 1)), px + py, LEAFY[p.sp].map((c) => c));
    else if (p.sp === "thorn") leafLitter(ctx, px, py, Math.round(rc * 0.8), px + py, ["#8a5a38", "#7a4a30"]);
    else if (p.lone || !p.forest || h2(px, py, 5) < 0.5) standRing(ctx, px, py, Math.round(rc * (p.forest ? 0.8 : 1)), px * 3 + py, true);
    // the crimson shrub carpet in drifts at the foot of a lone tree and along the wood's edge (Ironford has no irheather pieces)
    if ((p.lone && h2(px, py, 11) < 0.55) || (p.forest && p.dk === 0 && h2(px, py, 12) < 0.22)) shrub(ctx, px + 14, py + 6, 20 + (h2(px, py, 13) * 10 | 0), px + py + 7, 0.9);
    if (p.lone && h2(px, py, 9) < 0.4) bracken(ctx, px + 24, py + 6, 12, px + py + 3, p.o && p.o.lean > 20 ? 1.4 : 0, 1);
  }
  ctx.restore();
}
export const treeKey = () => (BUILD ? (BLOCKS ? "ibt3" : "ibt2") : "ibt1");

// the wood's hem (today's bushes and litter at the treeline) and the butterflies do not belong in the Iron autumn
ovhFlags("iron").hem = false;
ovhFlags("iron").butterflies = false;
// dev registrations (iron/wire.js combines the shared slots over these)
register("owns", ownsTree, "iron");
register("drawDecor", drawTreeDecor, "iron");
register("shadowItem", treeShadowItem, "iron");
register("shadowExtras", treeShadowExtras, "iron");
register("groundMarks", treeGroundMarks, "iron");
register("frame", treeFrame, "iron");
register("drawables", treeDrawables, "iron");
register("key", treeKey, "iron");
