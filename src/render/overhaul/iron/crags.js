// The Iron overhaul, Ironford: CRAGS (art/briefs/overhaul-build-ironford.md, builder C). The owner's pick B, the
// ERRATICS (concept/ovi5-crags.js with round 6's tops): every `ircrag` DECOR piece becomes a GROUP of pale granite
// boulders by the rock rule (one big loaf, one or two small ones beside it, never a stack), standing in crimson / rust
// shrub clumps on olive turf, with a few live tufts of bracken and straw at its foot; every `irheather` piece (the
// purple patches) becomes a low crimson / rust shrub clump.
//
// Exports (the lead wires them in iron/wire.js):
//   ownsCrag(d)                       -> bool: an ircrag or irheather piece (the slot `owns` ORs it with the trees')
//   drawCrag(ctx, d, time)            FRAME, `drawDecor`: blits the group (or the clump) at the piece's foot + live tufts
//   cragShadowItem(d)                 BAKE, `shadowItem`: the group's silhouette as scenery.js decorShadowItem wants it
//   cragGroundMarks(ctx)              BAKE, `groundMarks`: shrub drifts round every board crag's foot, contact shadows,
//                                     then the paved road's wear (road.js roadGroundMarks)
//   cragGround(ctx)                   BAKE, `ground` (after the turf art, before the road): the purple heather the turf stamped
//                                     is painted out and redrawn as crimson / rust shrub clumps (see below)
//   cragKey()                         the ground bake's version for `key`
//   cragWind                          { k }: the live tufts' sway strength (1 = mild; the wind builder may drive it)
//   cragStats()                       { n, bytes } of the bakes kept
// Light: every rock is sculpted under the level's WEST twin sun and the baked group is flipped under an eastern sun
// (decor.js does the same), so the shaded east shoulder always lands on the shaded side. Bakes are kept per sun and
// dropped on onBoard. A frame only blits (plus ~1500 one-pixel fills for the tufts).
import { DAY, onBoard } from "../../../data/sun.js";
import { DECOR } from "../../../data/terrain.js";
import { REALM } from "../../../data/maps.js";
import { releaseDeep } from "../../release.js";
import { hash, rng, rockMass, drift, shrubDrift, CACHE, ROAD } from "./crags-kit.js";
import { roadGroundMarks, roadKey } from "./road.js";

export const cragKey = () => `c2.${roadKey()}`;
export const cragWind = { k: 1 };

const FOOT = 8;                       // today's crag stands its foot 8 below the piece's y (scenery-iron.js crag: gy = y + 8)
const snap = (v) => Math.round(v * 2) / 2;
const mirrorNow = () => DAY.on && DAY.side === 1;
const isCrag = (d) => d.t === "ircrag";
const isHeather = (d) => d.t === "irheather";
export const ownsCrag = (d) => d.t === "ircrag" || d.t === "irheather";

// ---- the bakes ----
let GROUPS = new Map();
onBoard(() => { releaseDeep(GROUPS); releaseDeep(CACHE); GROUPS = new Map(); CACHE.clear(); });
export const cragStats = () => { let n = 0, bytes = 0; for (const g of GROUPS.values()) { n++; const l = Array.isArray(g) ? g : [g]; for (const q of l) { const c = q.cv || q; bytes += c.width * c.height * 4; } } for (const r of CACHE.values()) { n++; bytes += r.cv.width * r.cv.height * 4; } return { n, bytes }; };

// a piece's own variant (bounded, so the apron's hundreds of pieces share a few bakes) and size bucket
const variantOf = (d) => Math.floor(hash(Math.round(d.x), Math.round(d.y)) * 6);
const sizeOf = (d) => Math.max(0.8, Math.min(1.8, Math.round((d.s || 1) * 5) / 5));

// one group: the main erratic (a pale single loaf pair) with one or two small boulders beside it, composed on one canvas
// about the main rock's foot. All in art px; `blades` are the live tufts' roots; `contact` the contact shadows' [dx, dy, half-width].
// option C, THE CRAG LINE (Greyhelm, Crowstair, Blackcliff; concept/ovi5-crags.js): the wood's edge crags are big woolpack tors
// (84-124 art px, the round-6 tops), the open crags a mid erratic (14-30 art px) with one pebble boulder
const C_BOARDS = new Set(["greyhelm", "crowstair", "blackcliff"]);
const lineOn = () => !!REALM && C_BOARDS.has(REALM.id);
const buildGroup = (v, sz, line, forest) => {
  const R = rng(900 + v * 37 + Math.round(sz * 10) * 5);
  const tor = line && forest, mid = line && !forest;
  const main = tor ? 84 + Math.round(R() * 40) : mid ? 14 + Math.round(R() * 16) + (v % 2) * 6 : Math.max(38, Math.min(58, Math.round(30 + 22 * sz)));
  const parts = [[tor ? rockMass(main, "tor", 900 + v * 11, { pale: true, cap: false, heath: 0, pebbles: 4 }) : rockMass(main, "tor", 700 + v * 11 + Math.round(sz * 10), { pale: true, single: true, moss: v % 3 === 0, pebbles: 3 }), 0, 0, main]];
  const n = tor ? (v % 2) : mid ? 0 : 1 + (R() > 0.4 ? 1 : 0) + (main > 44 && R() > 0.55 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const s = 10 + Math.floor(R() * 12), side = i % 2 === 0 ? (v % 2 ? 1 : -1) : (v % 2 ? -1 : 1);
    const dx = side * (main * 0.5 + 2 + R() * 8 + i * 4), dy = Math.floor(R() * 5) - 1;
    parts.push([rockMass(s, "tor", 760 + v * 7 + i, { pale: true, single: true, skirt: i % 2 === 0, moss: false, pebbles: 1 }), Math.round(dx), dy, s]);
  }
  parts.sort((a, b) => a[2] - b[2]);                     // back to front
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [s, dx, dy] of parts) { x0 = Math.min(x0, dx - s.ox); y0 = Math.min(y0, dy - s.oy); x1 = Math.max(x1, dx - s.ox + s.cv.width); y1 = Math.max(y1, dy - s.oy + s.cv.height); }
  const cv = document.createElement("canvas"); cv.width = x1 - x0; cv.height = y1 - y0;
  const c = cv.getContext("2d"); c.imageSmoothingEnabled = false;
  const flipIt = mirrorNow(), W = cv.width;
  let ox = -x0;
  for (const [s, dx, dy] of parts) {
    const left = dx - s.ox - x0;                         // 0..W
    if (flipIt) { c.save(); c.translate(W, 0); c.scale(-1, 1); c.drawImage(s.cv, left, dy - s.oy - y0); c.restore(); }
    else c.drawImage(s.cv, left, dy - s.oy - y0);
  }
  if (flipIt) ox = W - ox;
  // live tufts at the foot: roots in art px about the anchor
  const blades = [];
  const T = [["bracken", -main * 0.5 - 2], ["straw", main * 0.35], ["bracken", main * 0.62 + 4], ["straw", -main * 0.2]];
  T.slice(0, main > 40 ? 4 : 3).forEach(([kind, tx], i) => blades.push({ kind, x: Math.round(tx * (flipIt ? -1 : 1) + (R() - 0.5) * 6), y: 3 + Math.floor(R() * 4), seed: v * 10 + i }));
  const contact = parts.map(([s, dx, dy, w]) => [flipIt ? -dx : dx, dy, Math.round(s.contact || w * 0.5)]);
  return { cv, ox, oy: -y0, blades, contact };
};
const groupOf = (d) => {
  const v = variantOf(d), sz = sizeOf(d), line = lineOn(), key = `g|${v}|${sz}|${line ? 1 : 0}|${d.forest ? 1 : 0}`;
  let g = GROUPS.get(key);
  if (!g) { g = buildGroup(v, sz, line, !!d.forest); GROUPS.set(key, g); }
  return g;
};

// a shrub clump sprite for an irheather piece (the old purple patch): a small ragged drift of wine / rust clumps
const clumpOf = (d) => {
  const v = Math.floor(hash(Math.round(d.x), Math.round(d.y) + 3) * 5), key = `h|${v}`;
  let g = GROUPS.get(key);
  if (!g) {
    const W = 64, H = 28, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d"); ROAD.avoid = false;
    try { shrubDrift(c, W >> 1, H - 9, 20 + v * 2, 4 + (v % 3), 500 + v * 7, 0); } finally { ROAD.avoid = true; }
    g = { cv, ox: W >> 1, oy: H - 5, blades: [], contact: [] };
    GROUPS.set(key, g);
  }
  return g;
};
const pieceOf = (d) => (isCrag(d) ? groupOf(d) : clumpOf(d));

// ---- live tufts (whole art px, a seamless sway) ----
const TUFT = {
  bracken: { cols: ["#7c4224", "#a85a2c", "#c47a34", "#d8944a"], h: 8 },
  straw: { cols: ["#8e7c36", "#bca64e", "#d8c46a", "#e8d886"], h: 7 },
};
// each tuft is baked as POSES (six whole-pixel sways, -1.6 .. +1.6 of the concept's amplitude) so a frame blits one small canvas
// a tuft instead of filling every blade pixel (1.2 ms a frame for 19 crags the other way)
const POSES = 6, AMP = 1.6, TW = 26, TH = 16;
const poseSet = (b) => {
  const key = `t|${b.kind}|${b.seed}`;
  let set = GROUPS.get(key);
  if (set) return set;
  const R = rng(b.seed + 1), T = TUFT[b.kind], n = 3 + ((R() * 3) | 0), blades = [];
  for (let k = 0; k < n; k++) blades.push({ dx: Math.round((R() - 0.5) * 7), h: Math.round(T.h * (0.6 + R() * 0.7)), lean: (R() - 0.5) * 2, c: (R() * 4) | 0 });
  set = [];
  for (let i = 0; i < POSES; i++) {
    const sway = (i / (POSES - 1) * 2 - 1) * AMP, cv = document.createElement("canvas"); cv.width = TW; cv.height = TH;
    const c = cv.getContext("2d");
    for (const bl of blades) for (let y = 0; y < bl.h; y++) {
      const f = y / bl.h, off = Math.round(bl.lean * f * 1.5 + sway * f * (b.kind === "bracken" ? 2.6 : 1.9));
      c.fillStyle = T.cols[Math.min(3, Math.floor(f * 3.2) + (bl.c > 2 ? 1 : 0))];
      c.fillRect(TW / 2 + bl.dx + off, TH - 2 - y, 1, 1);
      if (b.kind === "bracken" && y > bl.h * 0.55) c.fillRect(TW / 2 + bl.dx + off + (bl.lean > 0 ? 1 : -1), TH - 2 - y + 1, 1, 1);
    }
    set.push(cv);
  }
  GROUPS.set(key, set);
  return set;
};
const drawTufts = (ctx, g, fx, fy, time) => {
  if (!g.blades.length) return;
  const t = (time * 0.33) % 1, kk = cragWind.k;
  for (const b of g.blades) {
    const sway = Math.max(-AMP, Math.min(AMP, Math.sin((t + (b.seed % 7) * 0.05 + (fx + b.x * 0.5) / 180) * 6.283) * kk));
    const cv = poseSet(b)[Math.round((sway / AMP + 1) / 2 * (POSES - 1))];
    ctx.drawImage(cv, fx + (b.x - TW / 2) * 0.5, fy + (b.y - (TH - 2)) * 0.5, TW / 2, TH / 2);
  }
};

// ---- the slots ----
export const drawCrag = (ctx, d, time = 0) => {
  if (typeof document === "undefined") return;
  const g = pieceOf(d), x = snap(d.x), y = snap(d.y + FOOT);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(g.cv, x - g.ox / 2, y - g.oy / 2, g.cv.width / 2, g.cv.height / 2);
  if (time && (!d.forest || lineOn())) drawTufts(ctx, g, x, y, time);   // (the wood's crags stand among trunks: no live tufts there)
};
export const cragShadowItem = (d) => {
  if (!DAY.on || typeof document === "undefined" || !isCrag(d)) return null;
  const g = groupOf(d);
  return { sp: { cv: g.cv, hw: g.ox / 2, top: g.oy / 2, bot: (g.cv.height - g.oy) / 2 }, x: snap(d.x), y: snap(d.y + FOOT), lift: 0, mirror: false, round: true };
};

// BAKE (the ground layer, world units): shrub drifts round every board crag's foot, a contact shadow under each rock, then the road
export const cragGroundMarks = function* (ctx) {   // (in steps, as cragGround: ../../steps.js)
  if (typeof document === "undefined") return;
  ctx.save();
  ctx.scale(0.5, 0.5);
  ctx.imageSmoothingEnabled = false;
  for (const d of DECOR) {
    if (!isCrag(d)) continue;
    yield;
    const gx = Math.round(d.x * 2), gy = Math.round((d.y + FOOT) * 2), s = sizeOf(d), sd = Math.round(d.x * 3 + d.y * 7) & 1023;
    if (!d.forest || lineOn()) {   // (the wood's own crags stand among its trees: no clumps there, except on the crag-line boards)
      const rx = Math.round(44 + 26 * s) + (d.forest ? 30 : 0), ry = Math.round(11 + 5 * s);
      drift(ctx, gx, gy, rx, ry, "olive", sd, 0.5);
      shrubDrift(ctx, gx, gy, rx, ry, sd, 0, [[gx, gy + 3, 34 + 10 * s]]);
    }
    const g = groupOf(d);
    for (const [dx, dy, n] of g.contact) {   // the concept's contact band: a dark line under each rock, fading to its ends
      for (let i = -n; i <= n; i++) { const e = 1 - Math.abs(i) / n; if (e < 0.08) continue; ctx.fillStyle = `rgba(36,30,40,${0.42 * Math.min(1, e * 2.5)})`; ctx.fillRect(gx + dx + i, gy + dy - 1, 1, e > 0.35 ? 3 : 2); }
    }
  }
  ctx.restore();
  yield* roadGroundMarks(ctx);
};

// BAKE (the ground layer, after the turf art and before the road): the old PURPLE heather. ironTurf (scenery-iron.js) stamps its
// heath tufts straight into the ground (and the wood's hem), so there is no piece to hide: every strongly purple pixel is painted
// out with the grass beside it, then each patch (a cluster of them) is redrawn as one ragged drift of crimson / rust shrub clumps.
// (A cleaner seam, for the lead: ironTurf skipping its "heath" / "dryheath" items under ovhOn(); this works without it.)
export const cragGround = function* (ctx) {
  if (typeof document === "undefined") return;
  const cv = ctx.canvas, PW = cv.width, PH = cv.height, k = PW / 840, img = ctx.getImageData(0, 0, PW, PH), d = img.data;
  // (two million pixels, a few thousand of them purple: only the first look goes over the whole ground, the rest over LIST)
  const m2 = new Uint8Array(PW * PH), LIST = [];
  for (let i = 0, o = 0, n = PW * PH; i < n; i++, o += 4) { const r = d[o]; if (r <= 56) continue; const g = d[o + 1], b = d[o + 2]; if ((r > g + 8 && b > g + 4) || (r > g + 6 && b > g - 2) || (b > g + 8 && r >= g - 2)) { m2[i] = 1; LIST.push(i); } }
  yield;
  const put = (x, y) => { const i = y * PW + x; if (x > 0 && y > 0 && x < PW - 1 && y < PH - 1 && !m2[i]) { m2[i] = 1; LIST.push(i); } };
  for (let q = 0, n = LIST.length; q < n; q++) { const i = LIST[q], x = i % PW, y = (i / PW) | 0; put(x - 1, y); put(x + 1, y); put(x, y - 1); put(x, y + 1); }   // dilated by one px: the outline's anti-aliasing
  yield;
  // the coarse cells (4 canvas px) holding any: connected (touching cells) into the old tufts' clusters
  const C = 4, GW = Math.ceil(PW / C), GH = Math.ceil(PH / C), cnt = new Uint32Array(GW * GH);
  for (const i of LIST) cnt[(((i / PW) | 0) / C | 0) * GW + ((i % PW) / C | 0)]++;
  const lab = new Int32Array(GW * GH), boxes = [];
  for (let s = 0; s < GW * GH; s++) {
    if (!cnt[s] || lab[s]) continue;
    const id = boxes.length + 1, st = [s], bb = { x0: 1e9, y0: 1e9, x1: -1, y1: -1, n: 0 };
    lab[s] = id;
    while (st.length) {
      const c = st.pop(), cx = c % GW, cy = (c / GW) | 0;
      bb.x0 = Math.min(bb.x0, cx); bb.x1 = Math.max(bb.x1, cx); bb.y0 = Math.min(bb.y0, cy); bb.y1 = Math.max(bb.y1, cy); bb.n += cnt[c];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue; const q = ny * GW + nx; if (cnt[q] && !lab[q]) { lab[q] = id; st.push(q); } }
    }
    boxes.push(bb);
  }
  yield;
  // paint out: each masked px takes the mean of the clear px round it (13 x 13, every 3rd), with a little grain
  // (written straight back: a masked px is never read)
  const paintOut = (i) => {
    const x = i % PW, y = (i / PW) | 0;
    let r = 0, g = 0, b = 0, n = 0;
    for (let v = -6; v <= 6; v += 3) for (let u = -6; u <= 6; u += 3) { const nx = x + u, ny = y + v; if (nx < 0 || ny < 0 || nx >= PW || ny >= PH) continue; const q = ny * PW + nx; if (!m2[q]) { r += d[q * 4]; g += d[q * 4 + 1]; b += d[q * 4 + 2]; n++; } }
    if (n) { const j = (hash(x, y) - 0.5) * 7; d[i * 4] = r / n + j; d[i * 4 + 1] = g / n + j; d[i * 4 + 2] = b / n + j; }
  };
  for (let q = 0, n = LIST.length; q < n; q++) { paintOut(LIST[q]); if (!(q & 4095)) yield; }
  ctx.putImageData(img, 0, 0);
  yield;
  // redraw each patch: one ragged drift of clumps over what it covered (art px about the patch's middle)
  ctx.save();
  ctx.scale(0.5, 0.5);
  ctx.imageSmoothingEnabled = false;
  const toArt = 2 / k * C;     // coarse cell -> art px
  for (let i = 0; i < boxes.length; i++) {
    const bb = boxes[i];
    if (bb.n < 12) continue;
    // a cluster whose ground turned out to be sand (a beach board: the turf's heath stamps lie on it) gets no clump: sand is not green
    const cx0 = Math.min(PW - 1, Math.round((bb.x0 + bb.x1 + 1) * C / 2)), cy0 = Math.min(PH - 1, Math.round((bb.y0 + bb.y1 + 1) * C / 2)), q = (cy0 * PW + cx0) * 4;
    if (d[q] > d[q + 1] + 2) continue;
    const gx = Math.round((bb.x0 + bb.x1 + 1) / 2 * toArt), gy = Math.round((bb.y0 + bb.y1 + 1) / 2 * toArt);
    const rx = Math.max(9, Math.round((bb.x1 - bb.x0 + 1) * toArt * 0.5) + 3), ry = Math.max(4, Math.round((bb.y1 - bb.y0 + 1) * toArt * 0.5) + 1);
    shrubDrift(ctx, gx, gy + 2, rx, ry, 500 + i * 7, 0, [[gx, gy + 3, rx * 0.9]]);   // (one ragged cluster each, solid at its middle)
    yield;
  }
  ctx.restore();
};
