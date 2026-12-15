// ============ THE WORLD MAP: roads, bridges, fords, causeways, quays, boat lanes (kit artist B, 2026-12-13) ============
// Replaces world.js's `roads` layer and gives the march a real route.
//
// BUILD (once, after water): the march is RE-ROUTED between the fixed stops (W.chapters in map order, the story's
// links between chapters; never a boat leg) over the land with the router in roads-route.js (a 2-unit cost grid: slope,
// rivers dear, lakes / sea / glaciers barred, the passes cheap, a gentle world noise), one chain a chapter run so the
// line passes smoothly THROUGH each stop. Where the line crosses a river it is spliced STRAIGHT across (the deck is the
// road continued: same centre line and width; the road bends on land before the bank). The result replaces W.roadIx and
// W.marchSegs (each segment carries ch, al (arc), deck (bridge index or -1), cw (causeway)); the crossings go to
// W.bridges. The boat legs (W.boats) get a quay at each stop (a short "quay" way down to the water, a jetty, boats)
// and a sea lane routed over open water (W.lanes, W.laneIx), drawn as pale dashes.
//
// LAYER `roads`: the march and every way (W.ways) by kind and region: Greenwood dirt with broken ruts, Crownlands
// paving setts, Rimewater packed snow with sledge ruts, Hollowfen cobble (the patch's 3 x 2 bond), Ashcrown grit; a lit
// 1-px north-west edge and a tinted south-east edge; at 2 px a calm line, at 1 px a thread. Decks are lifted to their
// banks (S.h), stone or timber by region, parapets as edge lines; fords dither the road into shallow water with
// stepping stones; causeways are a raised cobbled bank with a wet ditch line. A bridge's FACE is painted on the water
// just south of its deck (arches mirrored about the span's middle, one long span under 15 units, three with the middle
// the widest above; a timber trestle's posts at 0.3 / 0.7), so it follows the deck at any heading; an up-screen deck
// shows a dark east flank. SPRITES `roads`: the boats moored at each quay.
//
// EXPORTS (the frozen API; see the end of the file):
//   route(W, a, b, opts)       a land-following line between two points (for lanes), opts in route()
//   bridge(W, spec)            add a bridge record (and its deck segment) for a way an area lays (build hooks only)
//   quay(W, M, stop, toward)   a quay + jetty at a stop on the shore facing a point; returns { land, tip, ang }
//   roadRamp(r, kind)          the road tones of a region (and a way kind), roadHalf(kind, px) its half-width
//   stats()                    the layer's time ({ ms, n, perWindow })
import { register, registerSprites, REGIONS, RID, WK, addWay, STORY } from "../world.js";
import { clamp, sstep, tint, mix, pick, bay, h2, vn, fbm, smooth, SegIndex, segsOf, R, INK } from "./core.js";
import { sprite, sset, rect, cached, sunLeft } from "./stamp.js";
import { costGrid, findPath, shape, crossings, atArc, arcLen, kindAt, CK, CELL, GW, GH } from "./roads-route.js";

// ---------- tunables ----------
const MARCH_HW = 1.5;        // the march at 4 px: 12 px
const KIND_HW = { road: 1.15, street: 0.9, lane: 0.65, track: 0.35, causeway: 1.3, quay: 0.8, ford: 1.0, bridge: 1.2 };
const FORD_HW = 1.25;        // a river narrower than this half-width (units) is forded, wider is bridged
const FOOT = 1.6;            // a deck reaches this far onto dry bank each end
const APPROACH = 4;          // the straight run of road before a deck's end (the road bends before the bank)
const WOOD = R("#3a2a1e", "#56402a", "#735638", "#8e6e48", "#a88a5e");
const STONE_DEF = R("#3a3638", "#55504e", "#706a64", "#8c857a", "#a89f90", "#c0b8a6");
// bridge material by region: crown, rime, hollow, greenwood, ash
const DECK = ["stone", "timber", "stone", "stone", "stone"];

const ramp = (r) => REGIONS[r]?.road || REGIONS[RID.crown].road;
// lanes and tracks: earth, not the march's paving (a region skin may set its own `lane` ramp)
const LANE = [R("#4e4232", "#66573f", "#7e6e50", "#958562", "#a89a74"), null, R("#3a3226", "#4c4232", "#5e5440", "#70664e", "#82785c"), null, null];
const stoneOf = (r) => { const R0 = REGIONS[r]; return R0?.stone || (R0?.rock && R0.rock.length >= 5 ? R0.rock : STONE_DEF); };
export const roadRamp = (r, kind = "road") => (kind === "track" || kind === "lane") ? (REGIONS[r]?.lane || LANE[r] || ramp(r)) : ramp(r);
// the surface pattern a way takes: the region's own on the march, roads and streets; plain earth on lanes and tracks
const matOfKind = (r, kind) => (kind === "lane" || kind === "track") && r !== RID.rime ? RID.greenwood : r;
export function roadHalf(kind, px = 4, hw) {
  const h = hw ?? (kind === "march" ? MARCH_HW : KIND_HW[kind] ?? 0.8);
  if (px >= 3) return h;
  if (px >= 2) return kind === "march" ? 0.95 : h >= 1 ? 0.7 : h >= 0.6 ? 0.45 : 0;
  return kind === "march" ? 0.6 : h >= 1 ? 0.45 : 0;
}

// ============================================================ build
let Mref = null;
export function build(W, M) {
  Mref = M || Mref;
  const t0 = Date.now();
  costGrid(W);
  const pos = Object.fromEntries(W.stops.map((s) => [s.id, [s.x, s.y]]));
  const isBoat = (a, b) => (W.boats || []).some((o) => (o.from === a && o.to === b) || (o.from === b && o.to === a));
  // chains: each chapter's stops split at its boat legs, then the story's links (that are not boats)
  const chains = [];
  for (const ch in W.chapters) {
    let run = [];
    for (const id of W.chapters[ch]) {
      if (!pos[id]) continue;
      if (run.length && isBoat(run[run.length - 1], id)) { if (run.length > 1) chains.push({ ch, ids: run }); run = []; }
      run.push(id);
    }
    if (run.length > 1) chains.push({ ch, ids: run });
  }
  const order = STORY || Object.keys(W.chapters);
  for (let i = 0; i + 1 < order.length; i++) {
    const a = W.chapters[order[i]]?.at(-1), b = W.chapters[order[i + 1]]?.[0];
    if (a && b && pos[a] && pos[b] && !isBoat(a, b)) chains.push({ ch: "link", ids: [a, b] });
  }
  // keep crossings a place or region added in its own build (bridge()) before roads.build ran
  W.bridges = (W.bridges || []).slice(); W.march = [];
  const segs = [], deckSegs = [];
  for (const c of chains) {
    // a second build (install.js) hands back the first build's routes, so the road the ramps were cut for is the road drawn
    const key = c.ids.join(">"), line = W.opt?.routes?.[key]?.line || routeChain(W, c.ids.map((id) => pos[id]));
    (W.routes ||= {})[key] = { ch: c.ch, line };
    if (!line) continue;
    const decks = placeCrossings(W, line, c.ch);
    W.march.push({ ch: c.ch, ids: c.ids, line });
    const tot = arcLen(line); let al = 0;
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const sm = al + l / 2, d = decks.find((q) => sm >= q.s0 && sm <= q.s1);
      segs.push({ ax: a[0], ay: a[1], bx: b[0], by: b[1], ch: c.ch, al, tot, deck: d ? d.bi : -1, cw: d ? 0 : causewayAt(W, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2) });
      al += l;
    }
  }
  // the causeways: each run of the march over the fen's wet ground, recorded beside the bridges
  for (let i = 0; i < segs.length;) {
    if (!segs[i].cw) { i++; continue; }
    let j = i, len = 0; while (j < segs.length && segs[j].cw && segs[j].ch === segs[i].ch && (j === i || segs[j].al > segs[j - 1].al)) { len += Math.hypot(segs[j].bx - segs[j].ax, segs[j].by - segs[j].ay); j++; }
    if (len > 8) { const m = segs[(i + j) >> 1]; W.bridges.push({ kind: "causeway", mat: "causeway", x: m.ax, y: m.ay, ang: Math.atan2(m.by - m.ay, m.bx - m.ax), span: len, len, ch: m.ch, ax: segs[i].ax, ay: segs[i].ay, bx: segs[j - 1].bx, by: segs[j - 1].by, hw: MARCH_HW }); }
    i = j;
  }
  W.marchSegs = segs;
  W.roadIx = new SegIndex(segs, 5, 8);
  // the decks' own index (march decks and any bridge an area adds later through bridge())
  W.bridges.forEach((b, bi) => { if (b.kind !== "causeway") deckSegs.push(deckSeg(b, bi)); });
  W._deckSegs = deckSegs;
  W.deckIx = new SegIndex(deckSegs, 4, 8);
  // the boat legs: quays and sea lanes
  W.lanes = [];
  const laneSegs = [];
  for (const bt of W.boats || []) {
    const A = quay(W, M, bt.from, pos[bt.to]), B = quay(W, M, bt.to, pos[bt.from]);
    if (!A || !B) continue;
    const lane = seaLane(W, A.tip, B.tip);
    if (!lane) continue;
    W.lanes.push({ from: bt.from, to: bt.to, line: lane, qa: A, qb: B });
    let al = 0;
    for (let i = 0; i + 1 < lane.length; i++) { const a = lane[i], b = lane[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); laneSegs.push({ ax: a[0], ay: a[1], bx: b[0], by: b[1], al }); al += l; }
  }
  W.laneIx = new SegIndex(laneSegs, 3, 8);
  W.roadsMs = Date.now() - t0;
}

// the plateau steps (world.js W.RV: signed distance to the nearest riser, + uphill; W.RH its half-width)
const STEP_KEEP = 9;              // units a road keeps back from a step's face, top and foot
const fieldAt_ = (W, A, x, y) => { const g = W.grid, i = Math.floor(x - g.x0), j = Math.floor(y - g.y0); return i < 0 || j < 0 || i >= g.w || j >= g.h ? 99 : A[j * g.w + i]; };
// the longest stretch (units) of a line within STEP_KEEP - 2 of a face on one side of it (a climb crosses, so it ends a run)
function edgeRun(W, pts) {
  let best = 0, run = 0, side = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i], rv = fieldAt_(W, W.RV, x, y), d = Math.abs(rv) - fieldAt_(W, W.RH, x, y), sg = Math.sign(rv);
    if (d < STEP_KEEP - 2 && (run === 0 || sg === side)) { run += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); side = sg; }
    else { best = Math.max(best, run); run = d < STEP_KEEP - 2 ? 0.01 : 0; side = sg; }
  }
  return Math.max(best, run);
}
// the cost multiplier's extra near a face (none on a named place's ground: its streets and gates sit on today's road)
function edgeK(W, x, y, PB) {
  const rv = Math.abs(fieldAt_(W, W.RV, x, y)), rh = fieldAt_(W, W.RH, x, y);
  if (rv >= rh + STEP_KEEP || PB.some((q) => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3])) return 0;
  return 6 * sstep(rh + STEP_KEEP, rh + 2, rv);
}
// the named places' claimed ground, as boxes + 24 units
function placeBoxes(W) {
  if (W._pb) return W._pb;
  const out = [];
  for (const c of W.claims || []) {
    if (!String(c.owner || "").startsWith("place:")) continue;
    const b = c.rect ? c.rect.slice() : c.pts ? [Infinity, Infinity, -Infinity, -Infinity] : c.r ? [c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r] : null;
    if (c.pts) for (const [x, y] of c.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
    if (b) out.push([b[0] - 24, b[1] - 24, b[2] + 24, b[3] + 24]);
  }
  return (W._pb = out);
}

// one chain of stops -> one smooth line through every stop
function routeChain(W, P) {
  const cells = [], pins = new Set();
  for (let i = 0; i + 1 < P.length; i++) {
    let p = findPath(W, P[i], P[i + 1]);
    // (owner note 8, 2026-12-14) a leg that runs ALONG a plateau step's lip or foot (not climbing it) is routed again
    // with the step's band made dear, and the new line kept if it runs along less
    if (p && W.RV && W.RH && edgeRun(W, p.cells) > 8) {
      const PB = placeBoxes(W);
      const q = findPath(W, P[i], P[i + 1], { costK: (x, y) => 1 + edgeK(W, x, y, PB) });
      if (q && edgeRun(W, q.cells) < edgeRun(W, p.cells)) p = q;
    }
    const seg = p ? p.cells : [P[i], P[i + 1]];
    if (cells.length) { pins.add(cells.length - 1); seg.shift(); }
    cells.push(...seg);
  }
  return shape(W, cells, { pins }).line;
}

// a river crossing on a line: splice the line STRAIGHT across it (deck square to the river, a little toward the road's
// heading), the deck reaching FOOT onto dry bank each end, APPROACH more straight road beyond; record it in W.bridges.
// Returns the decks [{ s0, s1, bi }] in arc positions of the FINAL line (which is changed in place).
function placeCrossings(W, line, ch) {
  const first = crossings(W, line);
  if (!first.length) return [];
  // splice back to front so earlier arc positions stay valid
  const plans = [];
  for (const c of first) {
    const sm = (c.s0 + c.s1) / 2, P = atArc(line, sm), seg = c.seg;
    let nx = -seg.fy, ny = seg.fx; if (nx * P.dx + ny * P.dy < 0) { nx = -nx; ny = -ny; }
    let dx = nx + P.dx, dy = ny + P.dy; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    // the water's extent along the deck from the crossing's middle
    const wet = (x, y) => W.waterAt(x, y) === "river";
    let e1 = 0, e2 = 0;
    while (e1 < 24 && wet(P.x - dx * (e1 + 0.25), P.y - dy * (e1 + 0.25))) e1 += 0.25;
    while (e2 < 24 && wet(P.x + dx * (e2 + 0.25), P.y + dy * (e2 + 0.25))) e2 += 0.25;
    const span = e1 + e2, cx = P.x + dx * (e2 - e1) / 2, cy = P.y + dy * (e2 - e1) / 2;
    const half = span / 2 + FOOT;
    plans.push({ sm, cx, cy, dx, dy, span, half, seg, hw: c.hw });
  }
  plans.sort((a, b) => b.sm - a.sm);
  // merge plans that overlap (a road crossing two arms close together): keep each, but never splice twice over one stretch
  let kept = [];
  for (const p of plans) if (!kept.some((q) => Math.abs(q.sm - p.sm) < q.half + p.half + APPROACH * 2)) kept.push(p);
  for (const p of kept) {
    const cut0 = p.sm - p.half - APPROACH - 14, cut1 = p.sm + p.half + APPROACH + 14;
    // the line's points before cut0 and after cut1, the straight run between
    const pre = [], post = []; let s = 0;
    for (let i = 0; i < line.length; i++) {
      if (i) s += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
      if (s < cut0) pre.push(line[i]); else if (s > cut1) post.push(line[i]);
    }
    if (pre.length < 2 || post.length < 2) continue;    // a crossing right at a chain's end: left as it is
    // never move a stop: a crossing whose straight run would reach a stop runs straight FROM the stop instead
    const near = W.stops.filter((st) => Math.hypot(st.x - p.cx, st.y - p.cy) < p.half + APPROACH + 4);
    if (near.length > 1) continue;
    if (near.length === 1 && fromStop(W, line, p, [near[0].x, near[0].y])) continue;
    if (near.length === 1) continue;
    const A0 = [p.cx - p.dx * (p.half + APPROACH), p.cy - p.dy * (p.half + APPROACH)], D0 = [p.cx - p.dx * p.half, p.cy - p.dy * p.half];
    const D1 = [p.cx + p.dx * p.half, p.cy + p.dy * p.half], A1 = [p.cx + p.dx * (p.half + APPROACH), p.cy + p.dy * (p.half + APPROACH)];
    // re-smooth the joins only: Catmull-Rom over the last / first few points of each side and the straight run
    const k = 2, joinA = smooth([...pre.slice(-k), A0, D0], false, 6).slice(0, -1), joinB = smooth([D1, A1, ...post.slice(0, k)], false, 6).slice(1);
    const out = [...pre.slice(0, -k), ...joinA, D0, D1, ...joinB, ...post.slice(k)];
    line.length = 0; line.push(...out);
  }
  // the decks on the final line: re-walk it, each run in a river is a deck / ford (by the river's width there)
  const fin = crossings(W, line), out = [];
  for (const c of fin) {
    const sm = (c.s0 + c.s1) / 2, P = atArc(line, sm), hw = c.hw;
    const kind = hw < FORD_HW ? "ford" : "bridge";
    const s0 = Math.max(0, c.s0 - FOOT), s1 = c.s1 + FOOT;
    const A = atArc(line, s0), B = atArc(line, s1);
    const rec = { x: P.x, y: P.y, ang: Math.atan2(P.dy, P.dx), span: c.s1 - c.s0, len: s1 - s0, kind, river: c.seg.name, ch,
      ax: A.x, ay: A.y, bx: B.x, by: B.y, za: W.heightAt(A.x, A.y), zb: W.heightAt(B.x, B.y), rw: hw * 2, hw: MARCH_HW, mat: null };
    rec.mat = matOf(W, rec);
    const bi = W.bridges.push(rec) - 1;
    out.push({ s0, s1, bi });
  }
  return out;
}
// a crossing next to a stop: the road leaves the stop STRAIGHT through the crossing (stop, deck, the far bank's
// straight run), the stop never moves. Changes the line in place; false when it cannot (the stop in the water).
function fromStop(W, line, p, st) {
  let iS = 0, bd = 1e9; for (let i = 0; i < line.length; i++) { const d = Math.hypot(line[i][0] - st[0], line[i][1] - st[1]); if (d < bd) { bd = d; iS = i; } }
  if (bd > 0.5) return false;
  let sS = 0; for (let i = 1; i <= iS; i++) sS += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
  let ux = p.cx - st[0], uy = p.cy - st[1]; const ul = Math.hypot(ux, uy); if (ul < 0.5) return false; ux /= ul; uy /= ul;
  let e0 = -1, e1 = -1;
  for (let t = 0; t < ul + 24; t += 0.25) { const w = W.waterAt(st[0] + ux * t, st[1] + uy * t) === "river"; if (w && e0 < 0) e0 = t; if (!w && e0 >= 0) { e1 = t; break; } }
  if (e0 < 0.5 || e1 < 0) return false;
  const at = (t) => [st[0] + ux * t, st[1] + uy * t];
  const N0 = e0 > FOOT + 0.4 ? at(e0 - FOOT) : null, F1 = at(e1 + FOOT), F2 = at(e1 + FOOT + APPROACH), reach = e1 + FOOT + APPROACH + 14;
  const sOf = []; let s = 0; for (let i = 0; i < line.length; i++) { if (i) s += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); sOf.push(s); }
  let out;
  if (sS < p.sm) {
    const post = line.filter((_, i) => sOf[i] > sS + reach); if (post.length < 3) return false;
    out = [...line.slice(0, iS + 1), ...(N0 ? [N0] : []), F1, ...smooth([F1, F2, ...post.slice(0, 2)], false, 6).slice(1), ...post.slice(2)];
  } else {
    const pre = line.filter((_, i) => sOf[i] < sS - reach); if (pre.length < 3) return false;
    out = [...pre.slice(0, -2), ...smooth([...pre.slice(-2), F2, F1], false, 6).slice(0, -1), F1, ...(N0 ? [N0] : []), ...line.slice(iS)];
  }
  line.length = 0; line.push(...out);
  return true;
}
function matOf(W, b) {
  const r = W.regionAt(b.x, b.y), rr = r < 0 ? RID.rime : r;
  if (b.kind === "ford") return "ford";
  if (DECK[rr] === "timber" || (rr === RID.greenwood && b.span < 6)) return "timber";
  return "stone";
}
const deckSeg = (b, bi) => ({ ax: b.ax, ay: b.ay, bx: b.bx, by: b.by, bi, hw: b.hw });
// the fen's raised causeway: the march over wet low ground in the Hollowfen
function causewayAt(W, x, y) {
  if (W.regionAt(x, y) !== RID.hollow) return 0;
  const ci = Math.floor(x - W.grid.x0), cj = Math.floor(y - W.grid.y0), k = cj * W.grid.w + ci;
  return W.wet[k] > 0.42 && W.heightAt(x, y) < 3.5 ? 1 : 0;
}

// ---------- route(): a lane for an area or for settle ----------
// route(W, a, b, { margin, reuse: true (cheaper along the march, so lanes join it), step, dense, ford: false })
//   -> [[x, y], ...] a smooth land-following line from a to b (exactly), or null when there is no way by land.
//   Deterministic and quick (a few ms for 100 units). Crossings are NOT spliced or recorded: an area that lays a lane
//   over a river calls bridge() for it, or keeps the lane off the water (opts.dry: true bars every river cell).
export function route(W, a, b, o = {}) {
  const p = findPath(W, a, b, { margin: o.margin, reuse: o.reuse ? W.roadIx : null, costK: o.dry ? (x, y) => (kindAt(W, x, y) === CK.RIVER ? 1e6 : 1) : o.costK });
  if (!p) return null;
  return shape(W, p.cells, { step: o.step ?? 5, dense: o.dense ?? 3 }).line;
}

// ---------- bridge(): add a bridge for a way (build hooks only, before the bake) ----------
// spec { x, y, ang (radians, along the road), span (water width, units), kind: "bridge"|"ford"|"causeway", hw (road
// half-width), mat: "stone"|"timber"|"ford" (default by region), river, ch }. The deck runs span + 2 x FOOT along ang
// through (x, y); the layer draws it whatever way the road under it belongs to. Returns the record's index.
export function bridge(W, spec) {
  const half = spec.span / 2 + FOOT, dx = Math.cos(spec.ang), dy = Math.sin(spec.ang);
  const rec = { kind: "bridge", hw: 1.15, ch: "area", ...spec, len: half * 2,
    ax: spec.x - dx * half, ay: spec.y - dy * half, bx: spec.x + dx * half, by: spec.y + dy * half };
  rec.za = W.heightAt(rec.ax, rec.ay); rec.zb = W.heightAt(rec.bx, rec.by);
  rec.mat ||= matOf(W, rec); rec.rw ||= spec.span;
  W.bridges ||= []; const bi = W.bridges.push(rec) - 1;
  (W._deckSegs ||= []).push(deckSeg(rec, bi)); W.deckIx = new SegIndex(W._deckSegs, 4, 8);
  return bi;
}

// ---------- quays and sea lanes ----------
// quay(W, M, stop, toward): at a stop on the shore, the nearest open-water point (at least 3 units out) toward `toward`;
// adds a "quay" way from the stop down to the water's edge and records the jetty (W.quays). -> { land, tip, ang, stop }
export function quay(W, M, stop, toward) {
  const s = typeof stop === "string" ? W.stops.find((q) => q.id === stop) : stop;
  if (!s) return null;
  W.quays ||= [];
  const have = W.quays.find((q) => q.stop === s.id); if (have) return have;
  const sea = (x, y) => W.waterAt(x, y) === "sea";
  let best = null, bd = 1e9;
  const tx = toward ? toward[0] - s.x : 0, ty = toward ? toward[1] - s.y : 1, tl = Math.hypot(tx, ty) || 1;
  for (let a = 0; a < 64; a++) {
    const dx = Math.cos(a / 64 * Math.PI * 2), dy = Math.sin(a / 64 * Math.PI * 2);
    for (let r = 0.5; r < 60; r += 0.5) if (sea(s.x + dx * r, s.y + dy * r)) {
      // r: the shore along this bearing; score by distance and by facing the other end
      const sc = r - 6 * (dx * tx + dy * ty) / tl;
      if (sc < bd) { bd = sc; best = { r, dx, dy }; }
      break;
    }
  }
  if (!best) return null;
  const { r, dx, dy } = best, edge = [s.x + dx * r, s.y + dy * r];
  const land = [s.x + dx * Math.max(0, r - 0.6), s.y + dy * Math.max(0, r - 0.6)], tip = [s.x + dx * (r + 4), s.y + dy * (r + 4)];
  const q = { stop: s.id, land, edge, tip, ang: Math.atan2(dy, dx) };
  if (M) {
    // the stop's way down to the shore (routed over the land when the shore is far), then the jetty out over the water
    if (r > 6) { const ln = route(W, [s.x, s.y], land, { reuse: true }); if (ln) addWay(W, { pts: ln, kind: "lane", hw: 0.65, owner: "roads:quay" }); }
    else if (r > 1.5) addWay(W, { pts: [[s.x, s.y], land], kind: "quay", hw: 0.7, owner: "roads:quay" });
    addWay(W, { pts: [land, tip], kind: "quay", hw: 0.7, owner: "roads:jetty" });
  }
  W.quays.push(q);
  return q;
}
// a sea lane between two points on the water, routed over open water a few units off every shore and islet
let SEA = null;
function seaCost(W) {
  if (SEA && SEA.W === W) return SEA.cost;
  const n = GW * GH, cost = new Float32Array(n), g = W.grid;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = i * CELL, y = j * CELL, kk = Math.max(0, Math.min(g.h - 1, Math.floor(y - g.y0))) * g.w + Math.max(0, Math.min(g.w - 1, Math.floor(x - g.x0)));
    const off = -W.shore[kk];
    cost[j * GW + i] = W.landM[kk] || off < 1 ? 1e9 : 1 + 4 * sstep(9, 2, off) + 0.25 * fbm(x / 60, y / 60, 931, 2);
  }
  SEA = { W, cost }; return cost;
}
function seaLane(W, a, b) {
  const cost = seaCost(W), save = W._rc;
  W._rc = { cost, kind: new Uint8Array(GW * GH), riv: null };
  let p;
  try { p = findPath(W, a, b, { margin: 90 }); } finally { W._rc = save; }
  if (!p) return null;
  // light shaping only (no land-cost shortcutting): every 8th cell, Catmull-Rom
  const pts = p.cells.filter((_, i) => i % 6 === 0 || i === p.cells.length - 1);
  pts[0] = a; pts[pts.length - 1] = b;
  return smooth(pts, false, 4);
}

// ============================================================ the layer
const put = (S, k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
const get = (S, k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
const blend = (a, b, m) => [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m];

// the road's surface at one sample: v = signed distance across (+ north-west), hw = half-width, ax / ay global art px
// flat (painted r8 note 3, the owner on the Barrowfields' lanes: "that should be the rule for roads everywhere"): no lit
// north-west edge and no dark south-east one; the layer gives the road a soft dithered verge instead. Fords and the
// fen's causeway (flat false) keep their old edged look.
function surface(r, rp, v, hw, ax, ay, px, kind, shade, ink, flat = false) {
  const av = Math.abs(v), eps = Math.max(0.3, 1.05 / px);
  if (px >= 3 && hw * px >= 3.5) {
    if (!flat && av > hw - eps) return v > 0 ? rp[rp.length - 1] : tint(rp[0], 0.35, ink);
  } else if (px >= 3) {
    // a track: a 2-3 px line (flat: one tone; else its south-east px darker)
    return flat ? rp[2] : v < -hw * 0.3 ? rp[1] : rp[2];
  }
  // at 2 px a calm line (the snow's road a step darker, or it vanishes on the snow)
  if (px < 3) { const b0 = r === RID.rime ? 1 : 2; return !flat && v < -(hw - eps) && hw * px >= 2.5 ? tint(rp[1], 0.3, ink) : rp[shade ? b0 - 1 : b0]; }
  const sh = shade ? -1 : 0, n = rp.length, top = n - 2;
  const at = (i) => rp[clamp(i + sh, 0, n - 1)];
  if (r === RID.crown) {
    // paving setts: rows 2 px tall, stones 4 px long, every other row offset 2; mortar the dark tone
    const row = ay >> 1, lx = (ax + (row & 1) * 2) & 3, cell = h2((ax + (row & 1) * 2) >> 2, row, 71);
    if ((ay & 1) && lx === 3) return at(1);
    return at(cell > 0.7 ? 3 : 2);
  }
  if (r === RID.hollow) {
    // the patch's cobble: 3 x 2 bond
    const ry = ay >> 1, lx = (ax + (ry & 1) * 2) % 3, cell = h2(Math.floor((ax + (ry & 1) * 2) / 3), ry, 62);
    if ((ay & 1) && (lx === 2 || cell > 0.75)) return at(1);
    return at(clamp(Math.round(2 + (cell - 0.5) * 1.4 + ((ay & 1) ? 0 : 0.4)), 2, top));
  }
  const rut = hw * px >= 6 && av > hw * 0.3 && av < hw * 0.3 + 1.05 / px;
  if (r === RID.rime) {
    // packed snow, two sledge ruts the length of the way, a glint now and then
    // (full paint: the ruts "read as edges") dithered, so a rut is a faint track, never a line
    if (rut && ((ax ^ ay) & 1)) return at(top - 1);
    return h2(ax >> 1, ay, 73) > 0.96 ? at(top + 1) : at(top);
  }
  // dirt (Greenwood, Ashcrown): two broken wheel ruts, broad lighter patches worn by feet
  // (full paint: the dark ruts read as the road's edges) broken more, dithered, one step darker than the bed, not two
  if (rut && vn(ax / 9, ay / 9, 74) > 0.45 && ((ax ^ ay) & 1)) return at(1);
  return at(vn(ax / 14, ay / 14, 75) > 0.62 ? 3 : 2);
}

// the verge's width (units) and how far past the road's half-width it reaches; narrow ways get a thinner one
const verge = (hw, px) => Math.min(0.55, hw * 0.55);
const vOut = (hw, px) => px >= 3 && hw * px >= 3.5 ? verge(hw, px) * 0.4 : 0;

function roadsLayer(S, W) {
  const { gw, gh, px } = S, ink = INK;
  const mh = roadHalf("march", px), eps = Math.max(0.3, 1.05 / px);
  const ways = W.ways || [];
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i, dm = S.road[k], dw = S.way[k];
    const nearM = dm < mh + 2.5, nearW = dw < 2.6;
    const ax = S.AX + i - 1, ay = S.AY + j - 1;
    // ---- the boat lanes: pale dashes on open water ----
    if (S.kind[k] === WK.SEA) {
      if (px >= 2 && W.laneIx) {
        const q = W.laneIx.near(S.xs(i), S.ys(j), 1.2);
        if (q && q.d < (px >= 3 ? 0.32 : 0.5)) {
          const s = q.s.al + q.t * Math.hypot(q.s.bx - q.s.ax, q.s.by - q.s.ay);
          if ((s % 5) < 2.6) put(S, k, blend(get(S, k), REGIONS[S.region[k]].sea[0], 0.7));
        }
      }
      if (!nearW && !nearM) continue;
    }
    if (!nearM && !nearW) continue;
    const x = S.xs(i), y = S.ys(j), r = S.region[k], kind = S.kind[k];
    // ---- a bridge deck or a ford here? ----
    let deck = null, dq = null;
    if (W.deckIx) { const q = W.deckIx.near(x, y, 3); if (q && q.d < (W.bridges[q.s.bi]?.hw ?? 1.2) + 2.4) { deck = W.bridges[q.s.bi]; dq = { d: q.d, t: q.t, s: q.s }; } }
    if (deck && deck.kind !== "causeway" && paintDeck(S, W, k, i, j, x, y, deck, dq, ax, ay, px)) continue;
    // a place's own paved ground (a square: W.paved, predicates a place registers): the place paints it as one surface
    if (W.paved && W.paved.some((f) => f(x, y))) continue;
    // ---- the march wins over a way ----
    let hw, v, wkind, wi = -1;
    if (nearM && dm < mh + vOut(mh, px)) { hw = mh; v = S.roadNW[k] > 0 ? dm : -dm; wkind = "march"; }
    else if (nearW && S.wayI[k] >= 0) {
      wi = S.wayI[k]; const w = ways[wi]; wkind = w.kind; hw = roadHalf(w.kind, px, w.hw);
      if (!(dw < hw + (w.kind === "quay" ? 0 : vOut(hw, px)))) continue; v = S.wayNW[k] > 0 ? dw : -dw;
    } else continue;
    // joins blend (painted r3 note 2, "the same fix we got in the rivers"): roads that overlap are ONE surface, so a
    // sample on this road's edge that lies well inside another road (the march, or another way) is not edged
    if (Math.abs(v) > hw - eps && wkind !== "quay") {
      let inside = wi >= 0 && dm < mh - eps;
      if (!inside && W.wayIx) W.wayIx.each(x, y, (s, d) => {
        if (inside || s.wi === wi) return; const w2 = ways[s.wi];
        if (w2 && w2.kind !== "quay" && d < roadHalf(w2.kind, px, w2.hw) - eps) inside = true;
      });
      if (inside) v = 0;
    }
    // water: a way over water only as a quay's jetty (timber), a ford's stones; else the water stays
    if (kind === WK.SEA || kind === WK.LAKE) {
      if (wkind === "quay" && px >= 2) { put(S, k, Math.abs(v) > hw - eps ? tint(WOOD[1], 0.3, ink) : WOOD[(ay & 1) ? 2 : 3]); }
      continue;
    }
    if (kind === WK.RIVER) continue;
    const rp = roadRamp(r, wkind);
    let c;
    if (px < 2) {
      // a thread: the road's tone laid into the ground
      const m = wkind === "march" ? 0.45 : 0.28;
      c = blend(get(S, k), rp[S.shade[k] ? 1 : 2], m);
    } else {
      // the causeway (march in the fen over wet ground): a raised cobbled bank, a dark wet ditch line beside it
      let cw = 0;
      if (wkind === "march" && r === RID.hollow) { const q = W.roadIx.near(x, y, 2); cw = q ? q.s.cw : 0; }
      if (cw && Math.abs(v) >= hw) continue;  // the causeway keeps its own hard edge (no verge past it)
      // the verge: a soft uneven band stepped in by dither across the road's edge, the ground showing through
      // (the Barrowfields' lanes' recipe; world values and the global Bayer only, so seam-safe)
      if (!cw && px >= 3 && hw * px >= 3.5) {
        const vg = verge(hw, px), f = (Math.abs(v) - hw + vg * 0.6 + (vn(x * 1.4, y * 1.4, 741) - 0.5) * 0.3) / vg;
        if (f > 0 && bay(ax, ay) <= f) continue;
      } else if (Math.abs(v) >= hw) continue;
      c = surface(cw ? RID.hollow : matOfKind(r, wkind), rp, v, hw, ax, ay, px, wkind, S.shade[k], ink, !cw);
      if (cw && px >= 3) S.h[k] += 0.9;      // the causeway stands a little proud of the fen (its south face shows)
    }
    put(S, k, c);
  }
  // ---- the causeway's ditch: one px of wet dark beside it (on land, just outside the road) ----
  if (px >= 3) for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) {
    const k = j * gw + i, d = S.road[k];
    if (!(d >= mh && d < mh + 0.55) || S.kind[k] !== WK.LAND || S.region[k] !== RID.hollow) continue;
    const q = W.roadIx.near(S.xs(i), S.ys(j), 3); if (!q || !q.s.cw) continue;
    const H = REGIONS[RID.hollow], fw = H.lake || H.river;
    put(S, k, d < mh + 0.28 ? mix(fw[1], H.ground.shore[1], 0.4) : fw[Math.min(2, fw.length - 1)]);
  }
}

// a deck (bridge) or a ford at one sample
function paintDeck(S, W, k, i, j, x, y, b, q, ax, ay, px) {
  const ink = INK, r = S.region[k], len = b.len || Math.hypot(b.bx - b.ax, b.by - b.ay), t = q.t, along = t * len;
  // signed across distance: + north-west of the deck line
  const dx = (b.bx - b.ax) / len, dy = (b.by - b.ay) / len, ox = x - b.ax - dx * along, oy = y - b.ay - dy * along;
  // signed across (+ on the north-west side): the left normal (dy, -dx) faces north-west when dx - dy > 0
  const vn_ = (ox * dy - oy * dx) * (dx - dy > 0 ? 1 : -1), hw = b.hw, eps = Math.max(0.3, 1.05 / px), av = Math.abs(vn_), water = S.kind[k] !== WK.LAND;
  const rp = roadRamp(r, "march");
  if (b.mat === "ford") {
    // the road's own material dithered into the shallows, a line of stepping stones down the middle
    if (av > hw) return false;
    if (!water) { put(S, k, surface(r, rp, vn_, hw, ax, ay, px, "march", S.shade[k], ink)); return true; }
    if (px < 2) return true;
    const st = stoneOf(r), stone = px >= 3 && av < 0.45 && (Math.floor(along * px / 3) & 1) === 0;
    if (stone) { put(S, k, (ay & 1) ? st[2] : st[3]); return true; }
    const sh = REGIONS[r].river || REGIONS[RID.crown].river;
    put(S, k, bay(ax, ay) < 0.5 ? sh[0] : blend(sh[0], rp[2], 0.5));
    return true;
  }
  const pw = hw + (px >= 3 ? 0.55 : 0.25);     // the parapet's outer edge (2 px wider than the road each side at 4 px)
  // the deck stands on its banks: its height runs from bank to bank with a slight hump for stone
  const tt = clamp(t), hump = b.mat === "stone" ? Math.min(1.2, b.span * 0.12) * 4 * tt * (1 - tt) : 0;
  const z = b.za + (b.zb - b.za) * tt + hump;
  const st = b.mat === "timber" ? WOOD : stoneOf(r), n = st.length;
  const wu0 = (along - FOOT) / Math.max(0.5, b.span);
  // past the water's ends the deck is simply the road (no parapet blobs on the bank)
  if (!water && (wu0 < -0.2 || wu0 > 1.2)) return false;
  if (av > pw) {
    // off the deck: on the water just SOUTH of an across span, its face (the arch / the trestle) and the arch's shadow;
    // beside an up-screen span, a dark flank on its east side
    if (!water || px < 3) return false;
    const nyAbs = Math.abs(dx), south = y > b.ay + dy * along, east = x > b.ax + dx * along;
    const wu = (along - FOOT) / Math.max(0.5, b.span);                 // 0..1 across the water
    if (nyAbs < 0.35) {
      if (east && av - pw < 0.3 && wu > -0.05 && wu < 1.05) { put(S, k, tint(st[1], 0.45, ink)); return true; }
      return false;
    }
    if (!south) return false;
    // the deck stands lift px over this water (the projection draws that much of the face as a wall already); the
    // face rows painted here are the rest of a 3-px face
    const liftPx = clamp(Math.round((z - S.h[k]) * 0.45 * px), 0, 3);
    const fh = (av - pw) / nyAbs, FH = (3 - liftPx) / px, row = Math.floor(fh * px) + liftPx;
    if (fh < FH && wu > -0.08 && wu < 1.08) {
      if (b.mat === "timber") {
        const posts = b.span >= 4 && (Math.abs(wu - 0.3) * b.span < 0.28 || Math.abs(wu - 0.7) * b.span < 0.28);
        if (row === 0) put(S, k, WOOD[2]); else if (posts || wu < 0.02 || wu > 0.98) put(S, k, WOOD[1]); else return false;
        return true;
      }
      // a stone face: the ring on top, then the opening(s), mirrored about the middle (the middle one the widest)
      const arches = b.span >= 15 ? [[0.3, 0.7], [0.04, 0.27], [0.73, 0.96]] : [[0.05, 0.95]];
      let hole = false;
      for (const [a0, a1] of arches) { const m = (wu - a0) / (a1 - a0); if (m > 0 && m < 1 && row >= 1 && Math.sqrt(1 - (2 * m - 1) ** 2) * 3 > 2.8 - row) hole = true; }
      put(S, k, hole ? tint(get(S, k), 0.6, ink) : row === 0 ? st[n - 3] : st[2]);
      return true;
    }
    if (b.mat === "stone" && fh < FH + 2 / px && wu > 0.15 && wu < 0.98) { put(S, k, tint(get(S, k), 0.25, ink)); return true; }
    return false;
  }
  if (S.h[k] < z) S.h[k] = z;
  if (px < 2) { put(S, k, blend(get(S, k), st[3], 0.6)); return true; }
  let c;
  if (av > hw) {
    // the parapets / rails: lit on the north-west, the south-east one the dark face the projection stands up
    // pale parapet tops (the north-west one lit), a 1-px tinted line outside them
    c = av > pw - 1.05 / px ? tint(vn_ > 0 ? st[2] : st[1], 0.45, ink) : vn_ > 0 ? st[n - 1] : b.mat === "timber" ? WOOD[2] : st[n - 2];
  } else if (b.mat === "timber") {
    // planks across the deck (1 px gaps every 3 px along)
    c = (Math.floor(along * px) % 3 === 0) ? WOOD[1] : vn_ > hw - eps * 1.5 ? WOOD[4] : WOOD[3];
  } else {
    // the road's own paving carried across, edged by the parapets
    c = av > hw - eps ? (vn_ > 0 ? st[n - 2] : st[1]) : surface(r, rp, vn_, hw, ax, ay, px, "march", 0, ink);
  }
  put(S, k, c);
  return true;
}

// ============================================================ sprites: the boats at the quays
// (a bridge's face, arches and piers are painted in the layer, on the water just south of its deck, so they follow
// the deck's own edge at any heading; the projection stands the lifted deck's south edge up as its wall)
function quaySprites(Q, W) {
  for (const q of W.quays || []) {
    if (q.tip[0] < Q.x0 || q.tip[0] > Q.x1 || q.tip[1] < Q.y0 || q.tip[1] > Q.y1) continue;
    const c = Math.cos(q.ang), s = Math.sin(q.ang), side = [-s, c];
    Q.emit({ x: q.tip[0] - c * 1.2 + side[0] * 1.7, y: q.tip[1] - s * 1.2 + side[1] * 1.7, s: boatSprite(q, Q.sun, 0), foot: 0.6, onRoad: true, id: "roads:boat:" + q.stop });
    Q.emit({ x: q.tip[0] - c * 3 - side[0] * 1.7, y: q.tip[1] - s * 3 - side[1] * 1.7, s: boatSprite(q, Q.sun, 1), foot: 0.6, onRoad: true, id: "roads:boat2:" + q.stop });
  }
}
function boatSprite(q, sun, v) {
  return cached(`boat:${v}:${sunLeft(sun)}`, () => {
    // a moored boat: a 10-px hull (lit gunwale, dark waterline), a mast and a furled pale sail on the first
    const s = sprite(10, 9, 5, 8), hull = R("#2a1c14", "#4a3424", "#6a4e34", "#8a6a48"), sail = R("#a89e88", "#d0c6ae", "#ece4d0");
    for (let i = 1; i < 9; i++) sset(s, i, 8, hull[0], 0.2);
    for (let i = 0; i < 10; i++) sset(s, i, 7, i < 2 || i > 7 ? hull[1] : hull[2], 0.45);
    for (let i = 1; i < 9; i++) sset(s, i, 6, hull[3], 0.85);
    if (!v) { for (let j = 0; j < 6; j++) sset(s, 5, j, hull[1], 0.4); rect(s, 3, 1, 4, 4, sail[1], 0.9); sset(s, 3, 1, sail[2], 1); sset(s, 4, 4, sail[0], 0.5); sset(s, 6, 2, sail[0], 0.5); }
    else { sset(s, 3, 5, hull[1], 0.4); sset(s, 6, 5, hull[1], 0.4); }
    return s;
  });
}

const now = () => (typeof performance !== "undefined" ? performance : Date).now();
// stats(): the layer's total time and windows painted (for the lead's speed checks)
const STATS = { ms: 0, n: 0 };
export const stats = () => ({ ...STATS, perWindow: STATS.n ? STATS.ms / STATS.n : 0 });
export function install(M) {
  Mref = M;
  register("roads", (S, W) => { const t = now(); roadsLayer(S, W); STATS.ms += now() - t; STATS.n++; });
  registerSprites("roads", quaySprites);
}
// the frozen API (phase 1): install, build, route, bridge, quay, roadRamp, roadHalf; W.bridges, W.march, W.lanes,
// W.quays, W.deckIx, W.laneIx (see the header)
