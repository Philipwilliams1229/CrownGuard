// The Iron overhaul's PLACES (art/briefs/overhaul-build-ironford.md and overhaul-iron-rollout.md, builder P).
//
// A per-board LAYOUT table (places-layout.js, generated: where each place stands, the decor pieces it replaces, its blocks
// ellipses) and Ironford's beacon (below). Kinds:
//   beacon   the timber tower on its granite tor inside a palisade (the owner's pick, concept beacon C). Its fire is always
//            lit: the game's torch flame, the shared smoke, a warm glow stronger the lower the sun, addLight, and at night /
//            in fog a real lamp through noteLamp (as the Greenwood's lanterns). variants: beacon (two 105 palisades), beaconS.
//   camp     camp B (tents, cauldron fire and its smoke, wash line, crates, fletcher's bench, shield trestle, weapon rack,
//            standard, forge, pavilion); campS is its west half. No wagon, no people (the grindstone is builder O's).
//   stockade stockade C (palisade runs, fire towers, gateway, tents, cauldron, standard); stockS its compact form.
//   ruin     round 5's solid masonry: fall (ruined tower, wall stub, stump), stubs (stub + stump), whole (an aged watchtower
//            and a whole wall stub). side -1 runs the group west of its anchor.
// Pieces are sculpted under the sun's WEST twin (the kit's default) and flipped under an eastern sun; baked per sun and dropped
// on onBoard; nothing per pixel in a frame. Board units; (x, y) is each piece's FOOT.
//
// Exports (the lead combines them in iron/wire.js):
//   ownsPlace(d)                   true for a decor piece a place replaces (it stops drawing)
//   placeDrawables(list, ctx, g)   slot `drawables`
//   placeShadowExtras()            slot `shadowExtras`
//   placeGroundMarks(ctx)          slot `groundMarks`
//   placeKey()                     joins the ground's cache key
//   placeBlocks(id)                ellipses for the realm's `blocks` (every board)
//   placeStats()                   labs: bakes kept now ({ n, bytes })
import { DAY, onBoard } from "../../../data/sun.js";
import { REALM } from "../../../data/maps.js";
import { prefs } from "../../../data/prefs.js";
import * as K from "../decor-kit.js";
import { lampsOn, noteLamp, nightOn } from "../../nightlight.js";
import { stampTorch, torchLate } from "../../torchflame.js";
import { addLight } from "../../pix/pixrigs.js";
import { releaseDeep } from "../../release.js";
import * as Q from "./places-kit.js";
import { LAYOUTS } from "../../../data/iron-places-layout.js";
import { beaconTower, beaconFlameRoot, BEACON_K, BEACON_FLAME } from "./work-beacon.js";   // the beacon's platform and fire pit (builder O)

const { I } = Q;
const TAU = Math.PI * 2;

// ---- Ironford's one beacon (the owner's first pick), written in the same table as the rest ----
export const BEACON_BLOCKS = [{ x: 530, y: 90, rx: 126, ry: 40 }];   // tor, tower, both palisade runs
const IRONFORD = { places: [{ k: "beacon", v: "beacon", x: 530, y: 112, side: 1, blocks: BEACON_BLOCKS }], take: [] };
const layoutOf = (id) => (id === "ironford" ? IRONFORD : LAYOUTS[id] || null);
export const placeBlocks = (id) => { const L = layoutOf(id); return L ? L.places.flatMap((p) => p.blocks) : []; };

// ---- what each kind is made of: items = standing pieces (key, offset from the anchor, make(T)); flames = fires ----
const FLAME_BEACON = { dy: -beaconFlameRoot(38) * BEACON_K / 2,   // the flame's root on the pit's logs
  size: 24, smoke: { h: 56, wind: 1.3, k: 1.8, dark: 0 }, seed: 9 };
const it = (key, dx, dy, make, o = {}) => ({ key, dx, dy, make, ...o });
const CS = [I.can, I.canB, I.can, I.canB, I.can];
const tentAt = (i, dx, dy) => it(`tent${i}`, dx, dy, (T) => Q.tent(i % 2 ? 22 : 25, 19 + (i % 3), { seed: 5 + i, c1: CS[i], c2: I.ox, patches: i % 3 === 0 ? 2 : 0, t: T + i, sideC: CS[i] === I.can ? I.canD : I.canB }), { anim: true });
const fl = (dx, dy, size, seed, smoke, light = 18) => ({ dx, dy, size, seed, smoke, light });
const KIND = {
  beacon: (v) => {
    const L = v === "beaconS" ? 64 : 110, px = v === "beaconS" ? 48 : 72;
    return { ground: v === "beaconS" ? 120 : 250,
      items: [it("tor", 0, 0, () => K.rockMass(150, "granite", 3, { tall: 1.5 }), { round: true }),
        it(`palW${L}`, -px, 2, () => Q.palisade(L, { seed: 3 })), it(`palE${L}`, px + 4, 4, () => Q.palisade(L, { seed: 5 })),
        it("tower", 0, 0, () => beaconTower(38, { seed: 9 })),
        it("rockW", -44, 12, () => K.rockMass(64, "granite", 6), { round: true }), it("rockE", 46, 14, () => K.rockMass(54, "granite", 7), { round: true }),
        ...(v === "beaconS" ? [] : [it("wood", 38, 6, () => K.woodpile(2))])],
      flames: [{ ...fl(0, FLAME_BEACON.dy, BEACON_FLAME, 9, FLAME_BEACON.smoke, 36), beacon: true }] };
  },
  camp: (v) => {
    const full = v === "camp", o = full ? [214, 246] : [120, 246], P = (x, y) => [x - o[0], y - o[1]];
    const at = (key, x, y, make, ex) => it(key, ...P(x, y), make, ex);
    const items = full ? [
      tentAt(0, ...P(30, 214)), tentAt(1, ...P(90, 236)), tentAt(2, ...P(142, 212)), tentAt(3, ...P(34, 264)), tentAt(4, ...P(102, 272)),
      at("wash", 204, 238, (T) => Q.washLine(T), { anim: true }), at("crA", 252, 280, () => Q.crates({ seed: 7, sacks: false })),
      at("flb", 262, 247, () => Q.fletchBench()), at("sht", 306, 236, () => Q.shieldTrestle()), at("rack", 342, 232, () => Q.rack({ seed: 3 })),
      at("std", 352, 218, (T) => Q.standard(T, { h: 34, amp: 2, seed: 9 }), { anim: true }),
      at("forge", 372, 270, () => Q.forge({ seed: 3 })), at("pav", 398, 224, (T) => Q.pavilion(40, 40, { t: T }), { anim: true }), at("crB", 232, 226, () => Q.crates({ seed: 6 })),
      at("caul", 192, 268, () => Q.cauldron({ seed: 1 })),
    ] : [
      tentAt(1, ...P(90, 236)), tentAt(2, ...P(142, 212)), tentAt(4, ...P(102, 272)), tentAt(3, ...P(34, 262)),
      at("wash", 204, 238, (T) => Q.washLine(T), { anim: true }), at("crB", 176, 224, () => Q.crates({ seed: 6 })),
      at("std", 60, 222, (T) => Q.standard(T, { h: 34, amp: 2, seed: 9 }), { anim: true }), at("caul", 192, 268, () => Q.cauldron({ seed: 1 })),
    ];
    const flames = [{ ...fl(...P(192, 265), 11, 0, { h: 70, wind: 1.1, k: 1.2, dark: 0 }) }];
    if (full) flames.push(fl(...P(372, 262), 7, 2, { h: 44, wind: 0.35, k: 1.1, dark: 1 }, 14));
    return { ground: full ? 200 : 110, items, flames };
  },
  stockade: (v) => {
    const full = v === "stock", o = full ? [219, 246] : [130, 246], P = (x, y) => [x - o[0], y - o[1]];
    const at = (key, x, y, make, ex) => it(key, ...P(x, y), make, ex);
    if (v === "stockT") return { ground: 105, items: [it("pa1", -62, 0, () => Q.palisade(110, { seed: 3 })), it("pa2", 64, 2, () => Q.palisade(70, { seed: 4 })),
      it("gate", 0, 4, (T) => Q.gateway({ t: T }), { anim: true }), it("std", 96, 12, (T) => Q.standard(T, { h: 36, amp: 2 }), { anim: true })], flames: [] };   // no fire tower: it rose over the road's edge (owner: nothing in the path)
    const items = full ? [
      at("pa1", 108, 200, () => Q.palisade(220, { seed: 3 })), at("pa2", 330, 200, () => Q.palisade(130, { seed: 4 })),
      at("t1", 236, 210, () => Q.timberTower(36, { fire: true })), at("t2", 28, 214, () => Q.timberTower(36, { seed: 5 })), at("t3", 410, 214, () => Q.timberTower(36, { seed: 6, fire: true })),
      tentAt(0, ...P(60, 234)), tentAt(1, ...P(124, 246)), tentAt(2, ...P(188, 232)), tentAt(3, ...P(352, 236)),
      at("caul", 252, 262, () => Q.cauldron({ seed: 4 })), at("sht", 92, 268, () => Q.shieldTrestle()), at("flb", 160, 270, () => Q.fletchBench()),
      at("gate", 236, 270, (T) => Q.gateway({ t: T }), { anim: true }), at("pa3", 96, 280, () => Q.palisade(100, { seed: 7 })), at("pa4", 380, 280, () => Q.palisade(100, { seed: 8 })),
      at("std", 190, 266, (T) => Q.standard(T, { h: 36, amp: 2 }), { anim: true }), at("crS", 330, 252, () => Q.crates({ seed: 5 })),
    ] : [
      at("pa1", 90, 204, () => Q.palisade(120, { seed: 3 })), at("pa2", 190, 204, () => Q.palisade(70, { seed: 4 })),
      at("t1", 140, 212, () => Q.timberTower(36, { fire: true })), tentAt(1, ...P(70, 238)), tentAt(2, ...P(118, 250)),
      at("caul", 176, 250, () => Q.cauldron({ seed: 4 })), at("gate", 140, 268, (T) => Q.gateway({ t: T }), { anim: true }),
      at("std", 214, 238, (T) => Q.standard(T, { h: 36, amp: 2 }), { anim: true }),
    ];
    const flames = full ? [fl(...P(236, 210 - (36 + 9) * 2.3 / 2), 14, 2, { h: 70, wind: 1.2, k: 1.1, dark: 0 }), fl(...P(410, 214 - (36 + 9) * 2.3 / 2), 14, 4, null, 14), fl(...P(252, 259), 10, 0, { h: 60, wind: 1.1, k: 1.1, dark: 0 }, 16)]
      : [fl(...P(140, 212 - (36 + 9) * 2.3 / 2), 14, 2, { h: 70, wind: 1.2, k: 1.1, dark: 0 }), fl(...P(176, 247), 10, 0, { h: 60, wind: 1.1, k: 1.1, dark: 0 }, 16)];
    return { ground: full ? 200 : 115, items, flames };
  },
  ruin: (v, seed, side) => {
    const s = side, at = (key, dx, dy, make, ex) => it(key + seed, dx * s, dy, make, ex);
    if (v === "fall") return { ground: 0, items: [at("rt", 0, 0, () => Q.watchtower({ ruin: true, seed: 70 + seed, h: 34 + (seed % 4) * 4 })),
      at("rs", 52, 1, () => Q.wallStub(44, { seed: 80 + seed, h: 17 })), at("ru", 100, 1, () => Q.wallStub(22, { seed: 90 + seed, h: 12, from: 0.3 }))], flames: [] };
    if (v === "whole") return { ground: 0, items: [at("wt", 0, 0, (T) => Q.watchtower({ seed: 70 + seed, h: 38 + (seed % 3) * 2, t: T }), { anim: true }),
      at("ws", 44, 1, () => Q.wallStub(34, { seed: 80 + seed, whole: true, h: 17 }))], flames: [] };
    return { ground: 0, items: [at("sa", 8, 0, () => Q.wallStub(44, { seed: 80 + seed, h: 17 })), at("sb", 48, 1, () => Q.wallStub(22, { seed: 90 + seed, h: 12, from: 0.3 })),
      ...(seed % 3 === 1 ? [at("sc", 78, -1, () => Q.heather(6, seed, true))] : [])], flames: [] };
  },
};

// ---- the plan for the loaded board: every standing item at its board position ----
let PLAN = null, PLAN_FOR = null;
const plan = () => {
  const id = REALM ? REALM.id : "";
  if (PLAN && PLAN_FOR === id) return PLAN;
  PLAN_FOR = id; releaseDeep(SMOKE); BAKE = new Map(); SMOKE = new Map();
  const L = layoutOf(id), items = [], flames = [], grounds = [];
  (L ? L.places : []).forEach((p, n) => {
    const spec = (p.k === "ruin" ? KIND.ruin(p.v, n, p.side) : KIND[p.k](p.v));
    const base = `${p.k}${p.v}${n}`;
    for (const q of spec.items) items.push({ ...q, key: `${base}|${q.key}`, x: p.x + q.dx, y: p.y + q.dy });
    for (const f of spec.flames) flames.push({ ...f, x: p.x + f.dx, y: p.y + f.dy, sortY: p.y + (f.beacon ? 0.5 : 4) });
    if (spec.ground) grounds.push({ x: p.x, y: p.y + 2, rx: spec.ground });
  });
  return (PLAN = { items, flames, grounds, id });
};

// ---- bakes (per sun) ----
const flip = (s) => {
  const c = document.createElement("canvas"); c.width = s.cv.width; c.height = s.cv.height;
  const x = c.getContext("2d"); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(s.cv, 0, 0);
  return { cv: c, ox: c.width - s.ox, oy: s.oy };
};
const mirrorNow = () => DAY.on && DAY.side === 1;
let BAKE = new Map(), SMOKE = new Map(), GLOW = new Map();
onBoard(() => { releaseDeep(BAKE); releaseDeep(SMOKE); releaseDeep(GLOW); BAKE = new Map(); SMOKE = new Map(); GLOW = new Map(); });
const PHASES = 4, phaseOf = (time) => Math.floor(time * 1.6) % PHASES;
const bakeOf = (p, phase = 0) => {
  const key = p.anim ? `${p.key}|${phase}` : p.key;
  let b = BAKE.get(key);
  if (!b) {
    K.SUNM.twin = true;   // sculpted under the sun's west twin; flipped below when the sun is in the east
    const s = p.make((phase / PHASES) * TAU);
    b = mirrorNow() ? flip(s) : { cv: s.cv, ox: s.ox, oy: s.oy };
    BAKE.set(key, b);
  }
  return b;
};
export const placeStats = () => { let n = 0, bytes = 0; for (const m of [BAKE, SMOKE, GLOW]) for (const b of m.values()) { n++; bytes += b.cv.width * b.cv.height * 4; } const k = Q.kitStats(); return { n: n + k.n, bytes: bytes + k.bytes }; };
const snap = (v) => Math.round(v * 2) / 2;
const blit = (ctx, b, x, y) => ctx.drawImage(b.cv, snap(x) - b.ox / 2, snap(y) - b.oy / 2, b.cv.width / 2, b.cv.height / 2);

// ---- the shared smoke (the concept's smokeSpr: puffs rise from the root, grow, lean downwind, thin; stepped alpha,
// Bayer-dithered edges, no outline; lit from the upper left) ----
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const GREY = [[222, 220, 228], [188, 186, 198], [152, 150, 164], [120, 118, 134]];
const SMOKE_N = 24;
const smokeFrame = (i, sm) => {
  const key = `${i}|${sm.h}|${sm.wind}|${sm.k}|${sm.dark}`;
  let s = SMOKE.get(key);
  if (s) return s;
  const ph = i / SMOKE_N, h = sm.h, W = Math.ceil(h * 0.85 + 34), H = h + 22, ox = 14, oy = H - 3, N = 9, k = sm.k;
  const dens = new Float32Array(W * H), lit = new Float32Array(W * H);
  for (let n = 0; n < N; n++) {
    const p = (n / N + ph) % 1, rad = (3 + p * 11) * k, cy = oy - p * h, cx = ox + sm.wind * Math.pow(p, 1.5) * h * 0.3 + Math.sin(p * 5.2 + n * 2.3) * (1.5 + 4 * p), a0 = Math.min(1, p * 5) * Math.pow(1 - p, 0.8);
    for (let j = Math.floor(-rad - 1); j <= rad + 1; j++) for (let i2 = Math.floor(-rad - 1); i2 <= rad + 1; i2++) {
      const X = Math.round(cx + i2), Y = Math.round(cy + j); if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const d = Math.hypot(i2, j * 1.1) / rad; if (d >= 1) continue;
      const a = a0 * (1 - d * d) * (1 - d * 0.3); dens[Y * W + X] = 1 - (1 - dens[Y * W + X]) * (1 - a); lit[Y * W + X] += a * ((-i2 - j * 0.8) / rad);
    }
  }
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
  const STEP = [0.3, 0.5, 0.7, 0.85];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = dens[y * W + x]; if (d < 0.045) continue;
    const q = Math.min(3.99, d * 4.4), lv = Math.floor(q), fr = q - lv, L = lv + (BAY[(x & 3) + ((y & 3) << 2)] / 16 < fr ? 1 : 0);
    if (L <= 0) continue;
    const t = Math.max(0, Math.min(3, Math.floor(1.7 - lit[y * W + x] / Math.max(0.05, d) * 2.2 + sm.dark + (L > 2 ? 0.6 : 0))));
    let [r, g, b] = GREY[t]; if (y > oy - 6) { r = (r + 200) / 2; g = (g + 160) / 2; b = (b + 120) / 2; }   // the root glows warm
    c.fillStyle = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${STEP[Math.min(3, L - 1)]})`; c.fillRect(x, y, 1, 1);
  }
  s = { cv, ox, oy }; SMOKE.set(key, s);
  return s;
};

// ---- the glow round a beacon's cage: stepped warm light, baked once (a soft disc dithered in four steps) ----
const glowSprite = () => {
  let g = GLOW.get("g");
  if (g) return g;
  const R = 60, S = R * 2 + 2, cv = document.createElement("canvas"); cv.width = S; cv.height = S; const c = cv.getContext("2d");
  const RING = ["", "rgba(240,100,30,0.16)", "rgba(255,170,70,0.27)", "rgba(255,225,150,0.40)"];   // outer to inner
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x - R, (y - R) * 1.1) / R; if (d >= 1) continue;
    const q = Math.pow(1 - d, 0.8) * 3.3, lv = Math.min(3, Math.floor(q)), fr = q - Math.floor(q), L = Math.min(3, lv + (BAY[(x & 3) + ((y & 3) << 2)] / 16 < fr ? 1 : 0));
    if (L <= 0) continue;
    c.fillStyle = RING[L]; c.fillRect(x, y, 1, 1);
  }
  g = { cv, R }; GLOW.set("g", g);
  return g;
};

// ---- ownership: the decor pieces a place replaces stop drawing ----
let TAKE = null, TAKE_FOR = null;
export const ownsPlace = (d) => {
  const id = REALM ? REALM.id : "";
  if (TAKE_FOR !== id) { TAKE_FOR = id; TAKE = new Set(((layoutOf(id) || {}).take || []).map((t) => `${t.t}|${t.x}|${t.y}`)); }
  return TAKE.size > 0 && TAKE.has(`${d.t}|${Math.round(d.x)}|${Math.round(d.y)}`);
};

// ---- the shadows under a low sun (items as scenery.js decorShadowItem returns them) ----
const spOf = (b) => ({ cv: b.cv, hw: b.ox / 2, top: b.oy / 2, bot: (b.cv.height - b.oy) / 2 });
export const placeShadowExtras = () => {
  if (!DAY.on || typeof document === "undefined") return [];
  const P = plan();
  return P.items.map((p) => ({ sp: spOf(bakeOf(p, 0)), x: snap(p.x), y: snap(p.y), lift: 0, mirror: false, round: !!p.round }));
};
export const placeKey = () => { const L = layoutOf(REALM ? REALM.id : ""); return L ? "p2" : ""; };

// ---- ground: trodden earth under each place, the dark line under every standing piece ----
const EARTH = ["#6a5a44", "#7a6a50", "#8a7a5c", "#5a4a38"];
const contact = (c, b, x, y) => {
  const bot = K.bottoms(b), X0 = Math.round(x * 2) - b.ox, Y0 = Math.round(y * 2) - b.oy, cx = DAY.on && DAY.fall[0] < 0 ? -1 : 1;
  for (let u = 0; u < bot.length; u++) {
    const v = bot[u]; if (v < 0) continue;
    if (v < b.oy - 3 || v > b.oy + 3) continue;
    const X = X0 + u, Y = Y0 + v;
    c.fillStyle = "rgba(30,24,30,0.5)"; c.fillRect(X, Y + 1, 1, 1);
    c.fillStyle = "rgba(30,24,30,0.24)"; c.fillRect(X + cx, Y + 2, 1, 1);
    if (bot[u - 1] === undefined || bot[u - 1] < 0) c.fillRect(X - 1, Y + 1, 1, 1);
    if (bot[u + 1] === undefined || bot[u + 1] < 0) { c.fillStyle = "rgba(30,24,30,0.4)"; c.fillRect(X + 1, Y + 1, 1, 1); }
  }
};
export const placeGroundMarks = function* (ctx) {   // (in steps: ../../steps.js)
  if (typeof document === "undefined") return;
  const P = plan(); if (!P.items.length) return;
  ctx.save(); ctx.scale(0.5, 0.5); ctx.imageSmoothingEnabled = false;
  for (const g of P.grounds) { K.worn(ctx, g.x * 2, g.y * 2, g.rx, 22, EARTH, 5, 0.9); yield; }
  for (const p of P.items) if (!p.round || p.key.endsWith("|tor")) { contact(ctx, bakeOf(p, 0), snap(p.x), snap(p.y)); yield; }
  ctx.restore();
  for (const p of P.items) if (p.anim) for (let f = 1; f < PHASES; f++) { bakeOf(p, f); yield; }
};

// ---- the frame: standing pieces sorted with the actors; each fire's flame, smoke, glow and light ----
const FLICK = [1, 0.9, 0.96, 0.86, 1, 0.93];
export const placeDrawables = (list, ctx, g) => {
  if (typeof document === "undefined") return;
  const P = plan(); if (!P.items.length) return;
  const time = g.time, ph = phaseOf(time), low = DAY.on ? 1 - DAY.elev : 0, fk = FLICK[Math.floor(time * 7) % 6], night = lampsOn(time) && prefs.spellLight !== false;
  for (const p of P.items) { const b = bakeOf(p, ph); list.push({ y: p.y, fn: () => blit(ctx, b, p.x, p.y) }); }
  P.flames.forEach((f, i) => {
    const w = Math.max(4, Math.round(f.size * 0.85)), h = Math.max(6, Math.round(f.size * 1.7)), fx = f.x, fy = f.y;
    list.push({ y: f.sortY, fn: () => { if (nightOn(time)) torchLate(ctx, (c) => stampTorch(c, fx, fy, w, h, time, f.seed, 3 + i)); else stampTorch(ctx, fx, fy, w, h, time, f.seed, 3 + i); } });
    if (f.smoke) { const sm = smokeFrame(Math.floor(time * 2.4 + i * 5) % SMOKE_N, f.smoke); list.push({ y: f.sortY + 900, fn: () => ctx.drawImage(sm.cv, snap(fx + 0.5) - sm.ox / 2, snap(fy - h * 0.5 * 0.92 + 1) - sm.oy / 2, sm.cv.width / 2, sm.cv.height / 2) }); }
    if (f.beacon) {   // the glow: weak at noon, strong under a low sun (additive, so it never darkens)
      const k = Math.min(1, 0.3 + 0.7 * low) * (0.86 + 0.14 * fk), gs = glowSprite();
      list.push({ y: f.sortY + 0.5, fn: () => {
        const pa = ctx.globalAlpha, op = ctx.globalCompositeOperation;
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = pa * k;
        ctx.drawImage(gs.cv, snap(fx) - gs.R / 2, snap(fy - 4) - gs.R / 2, gs.cv.width / 2, gs.cv.height / 2);
        ctx.globalCompositeOperation = op; ctx.globalAlpha = pa;
        addLight(fx, fy, 36, "#ff9a3a", 0.5 * k);   // figures and halls near it take its colour
      } });
    } else list.push({ y: f.sortY, fn: () => addLight(fx, fy, f.light, "#ff9a3a", 0.32 * (0.86 + 0.14 * fk)) });
    if (night) noteLamp(fx, fy, f.beacon ? 30 : 18, "#ff8a2a", 0.85 * fk, f.beacon ? 54 : 6);   // night and fog: a real lamp (the bloom is laid by the night painter)
  });
};
