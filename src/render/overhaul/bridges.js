// the overhaul: bridges (see art/briefs/overhaul-build-millrace.md). Registers its OVH slots at load.
//
// Which kind where (Millrace, measured at load from terrain.js BRIDGES, never changed):
//   the Foxwater's across span (the wider river)       -> the TOLL trestle (hut, bar, lanterns, banners)
//   the race's across span                             -> the MILL trestle with its sluice upstream
//   any span running up the screen (the race's skew)   -> the FARM trestle (post and rail, no lamps)
// The engine spans (d0 / d1) stay as they are; each drawn span runs on R units of ramp onto land at
// both ends (bridge-bake.js planSpan), and deckLift / drawnSpans follow the drawn plateau.
//
// Slots: bridgesBack (the back layers, the wakes, lamps noted at night), bridgeFronts (the standing
// pieces sorted with the actors: rails, posts, the hut, the sluice; flames, banners, falls live),
// deckLift (the plateau: walkers, builders), drawnSpans (puddles and floods stay off the ramps too).
// The thrown shadow is baked into each back layer (cast from the span's own members, dithered rim),
// so today's bridge cast is off (OVH.flags.bridgeCast = false); bridgeShadowExtras() is [] for that.
// ovhBridgePiers(): every foot standing in the water, for the water's painter (as bridge.js bridgePiers).
//
// Cost: three spans bake ~0.6 MB (a fresh bake on each sun: onBoard drops them); a frame blits ~3
// canvases a span plus a few pixels for wakes, flames, banners and falls.

import { register, OVH } from "./index.js";
import { BRIDGES, RIVERS, riverPast } from "../../data/terrain.js";
import { REALM } from "../../data/maps.js";
import { DAY, onBoard } from "../../data/sun.js";
import { lampsOn, noteLamp } from "../nightlight.js";
import { prefs } from "../../data/prefs.js";
import { planSpan, bakeSpan, LAMP } from "./bridge-bake.js";
import { releaseDeep } from "../release.js";

OVH.flags.bridgeCast = false;

// ---- which kind on which span, per realm, in BRIDGES order (spans listed west to east / as terrain finds them)
//   thornbrook: its one span sits in the bottom of a U (the road turns within ~30 of each end): no room
//               for a trestle's ramps, so today's bridge, updated, with lanterns (the board's only crossing)
//   millrace:   toll (Foxwater) / mill (the race's north span) / today's bridge on the race's skew span up the screen (it read better at board size than the farm trestle: ?bk=2:farm shows that)
//   wolfrun:    four fords up the screen, all toll trestles (owner, 2026-11-26: "make them all like the
//               bridge closest to the castle"; they were today's bridge / farm / lit bridge / toll)
const KINDS = {
  thornbrook: ["flatlamp"],
  millrace: ["toll", "mill", "flat"],
  wolfrun: ["toll", "toll", "toll", "toll"],
};
// lab only: ?bk=2:flat,0:toll overrides span kinds by index (never set in the game's own URL)
const labKinds = () => {
  const out = {};
  try { const q = new URLSearchParams(globalThis.location?.search || "").get("bk"); if (q) for (const p of q.split(",")) { const [i, k] = p.split(":"); out[+i] = k; } } catch { /* no location */ }
  return out;
};

// ---- the plan: one per realm load (BRIDGES is rebuilt by regenTerrain on every select) -------------
let PLAN = null, PLAN_KEY = null, PLAN_OF = null;
const plans = () => {
  if (PLAN && PLAN_OF === BRIDGES) return PLAN;
  PLAN_OF = BRIDGES;
  const key = BRIDGES.length ? `${REALM.id}|${BRIDGES.map((b) => `${b.x},${b.y},${b.a},${b.d0},${b.d1}`).join(";")}` : REALM && REALM.id;
  if (PLAN && PLAN_KEY === key) return PLAN;
  PLAN_KEY = key;
  const set = KINDS[REALM.id] || [], ovr = labKinds();
  PLAN = BRIDGES.map((b, i) => {
    const up = Math.abs(Math.sin(b.a)) > 0.7;
    const rv = RIVERS.find((r) => riverPast(r, b.x, b.y) < 0);
    // a span over no river (a pond, the coast) or one the table does not name: today's bridge, updated
    const kind = ovr[i] || set[i] || (!rv ? "flat" : up ? "farm" : rv.w >= 24 ? "toll" : "flat");
    return planSpan(b, kind);
  });
  releaseDeep(SPR); SPR.clear();
  return PLAN;
};

// ---- the bakes, one per span and sun ---------------------------------------------------------------
const SPR = new Map();
onBoard(() => { releaseDeep(SPR); SPR.clear(); });
const spriteOf = (pl, k) => {
  const key = `${PLAN_KEY}|${k}|${DAY.id}`;
  let s = SPR.get(key);
  if (!s) { s = bakeSpan(pl); SPR.set(key, s); }
  return s;
};
register("bridgesReady", function* () { for (const [k, pl] of plans().entries()) { yield; spriteOf(pl, k); } });
export const bridgeMB = () => { let n = 0; for (const s of SPR.values()) n += s.bytes; return n / 1048576; };

let NOW = 0;
const NIGHT = () => lampsOn(NOW) && prefs.spellLight !== false;

// ---- the slots -------------------------------------------------------------------------------------
register("bridgesBack", (ctx, g) => {
  NOW = g.time;
  const P = plans(), night = NIGHT();
  P.forEach((pl, k) => {
    const s = spriteOf(pl, k), B = s.back;
    ctx.drawImage(B.cv, B.x0, B.y0, B.w, B.h);
    // (the white water at each pile's foot is the water's painter's, from ovhBridgePiers(): B1)
    if (night) {
      for (const l of s.lamps) noteLamp(l.x, l.y, 13, "#ffb84a", 0.75, 7);
      if (s.hutWin) noteLamp(s.hutWin.x, s.hutWin.y + 2, 9, "#ffb84a", 0.5, 3);
    }
  });
});

// the flame in a lantern: a 4-frame flicker, each lamp on its own beat
const flame = (ctx, l, t) => {
  const k = Math.floor(t * 8 + l.x * 0.37) & 3, x = Math.round(l.x * 2) / 2, y = Math.round(l.y * 2) / 2;
  ctx.fillStyle = "#ffd27a"; ctx.fillRect(x - 0.75, y - 1.25, 1.5, 2.5);
  ctx.fillStyle = "#fff6d8"; ctx.fillRect(x - 0.25, y - (k === 2 ? 0.75 : 0.25), 0.5, k === 2 ? 1 : 0.5);
  if (k === 1) { ctx.fillStyle = "#ffb048"; ctx.fillRect(x - 0.75, y - 1.25, 0.5, 0.5); }
  if (k === 3) { ctx.fillStyle = "#ffe6a8"; ctx.fillRect(x + 0.25, y - 1.25, 0.5, 0.5); }
};
// a sluice's fall: white sheets pouring down, the churn at the foot
const fall = (ctx, f, t) => {
  const w = f.x1 - f.x0, h = f.y1 - f.y0, off = (t * 10) % 1.5;
  ctx.fillStyle = "rgba(170,214,222,0.45)"; ctx.fillRect(f.x0, f.y0, w, h);
  ctx.fillStyle = "rgba(244,250,246,0.75)";
  for (let x = f.x0; x < f.x1 - 0.25; x += 0.5) {
    const ph = (off + ((x * 7.3) | 0) % 3 * 0.5) % 1.5;
    for (let y = f.y0 + ph; y < f.y1; y += 1.5) ctx.fillRect(x, y, 0.5, 0.5);
  }
  const k = Math.floor(t * 6) % 3;
  ctx.fillStyle = "rgba(244,250,246,0.85)";
  for (let x = f.x0 - 0.5; x < f.x1 + 0.5; x += 0.5) if ((((x * 2) | 0) + k) % 3) ctx.fillRect(x, f.y1 + (((x * 4) | 0) % 2) * 0.5, 0.5, 0.5);
};

register("bridgeFronts", (list, ctx) => {
  const P = plans(), t = NOW, night = NIGHT();
  P.forEach((pl, k) => {
    const s = SPR.get(`${PLAN_KEY}|${k}|${DAY.id}`) || spriteOf(pl, k);
    for (const f of s.front) list.push({ y: f.key, fn: () => {
      ctx.drawImage(f.cv, f.x0, f.y0, f.w, f.h);
      // the live bits that hang on this piece (found by position: they were noted while it was baked)
      for (const l of s.lamps) if (inBox(f, l.x, l.y)) { if (l.lit || night) flame(ctx, l, t); }
      for (const bn of s.banners) if (inBox(f, bn.x, bn.y)) {
        const cv = bn.frames[Math.floor(t * 4 + bn.x * 0.13) & 3];
        ctx.drawImage(cv, bn.flip < 0 ? bn.x - cv.width / 2 + 0.5 : bn.x - 0.5, bn.y, cv.width / 2, cv.height / 2);
      }
      for (const fl of s.falls) if (inBox(f, (fl.x0 + fl.x1) / 2, fl.y0)) fall(ctx, fl, t);
      if (s.hutWin && night && inBox(f, s.hutWin.x, s.hutWin.y)) { ctx.fillStyle = "#ffcf6a"; ctx.fillRect(s.hutWin.x - 1.25, s.hutWin.y - 0.75, 2.5, 1.5); }
    } });
  });
});
const inBox = (f, x, y) => x >= f.x0 && x <= f.x0 + f.w && y >= f.y0 && y <= f.y0 + f.h;

// the plateau: a figure at (x, y) on a drawn deck (ramps included) is raised by its profile
register("deckLift", (x, y) => {
  for (const pl of plans()) {
    const b = pl.b, dx = x - b.x, dy = y - b.y, u = dx * pl.Fr.c + dy * pl.Fr.s, v = -dx * pl.Fr.s + dy * pl.Fr.c;
    if (u > pl.lo && u < pl.hi && Math.abs(v) < pl.hw + 3) return pl.z(u);
  }
  return 0;
});

// where a walker is drawn on a deck (art/BRIDGES.md section 4 and checklist 7). The engine's lanes run
// +-LANE_REACH of the road's centre by a figure's (x, y), but its FEET are drawn `foot` south of that
// (a goblin ~8): on a span across the screen the near lane's feet stood ~6 past the deck's 26 edge,
// legs hanging below the near rail. On a deck, the feet go where the body's lane is, the lanes eased
// into the walkway by how far up the ramp the figure is, so nothing jumps. The walkway leaves room for
// the figure's own width (about BODY_HALF x foot each side of its feet), so the outer lanes on a span
// up the screen walk beside the rails, not on them.
const LANE_REACH = 24, WALK_MARGIN = 3, BODY_HALF = 0.6;
register("deckPose", (x, y, foot) => {
  for (const pl of plans()) {
    const b = pl.b, c = pl.Fr.c, s = pl.Fr.s, fy = y + foot;
    const uF = (x - b.x) * c + (fy - b.y) * s, vF = -(x - b.x) * s + (fy - b.y) * c, vB = vF - foot * c;
    if (!(uF > pl.lo && uF < pl.hi && Math.abs(vB) < pl.hw + 3)) continue;
    const lift = pl.z(uF), frac = Math.max(0, Math.min(1, lift / pl.Z));
    const want = (Math.max(-LANE_REACH, Math.min(LANE_REACH, vB)) * (pl.hw - WALK_MARGIN - BODY_HALF * foot)) / LANE_REACH;
    const dv = (want - vF) * frac;
    return { dx: -s * dv, dy: c * dv, lift };
  }
  return null;
});

// the decks as drawn, ramps and all: [{ x, y, a, d0, d1 }] (centre moved along the road)
register("drawnSpans", () => plans().map((pl) => {
  const b = pl.b, m = (pl.lo + pl.hi) / 2, mid = (b.d0 + b.d1) / 2;
  return { ...b, x: b.x + m * pl.Fr.c, y: b.y + m * pl.Fr.s, d0: mid + pl.lo, d1: mid + pl.hi };
}));

// the thrown shadow is baked into the back layers: nothing for the ground layer's cast
export const bridgeShadowExtras = () => [];
// every foot standing in the water: [{ x, y, r, kind: "pile" | "wall", bridge }] on the ground plane
export const ovhBridgePiers = () => {
  const out = [];
  plans().forEach((pl, k) => { for (const f of spriteOf(pl, k).feet) out.push({ x: f.x, y: f.y, r: f.r, kind: f.wall ? "wall" : "pile", bridge: k }); });
  return out;
};
// where the toll hut stands (for the lead's build blocks): [{ x, y, rx, ry }] board units
export const bridgeBlocks = () => plans().filter((pl) => pl.hut).map((pl) => ({ x: pl.hut.x, y: pl.hut.y, rx: 9, ry: 7 }));
export { LAMP };
