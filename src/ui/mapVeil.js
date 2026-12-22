// ============ THE CAMPAIGN MAP'S UNDISCOVERED LAND ============
// Every level owns a patch of the continent (the country nearest its stop and its road, inside its own chapter's land; the
// sea goes with the nearest coast). Winning the level clears its patch; the next stop on the march gets a small clearing of
// its own with the road to it, so there is always somewhere to go (owner, 2026-12-21: "the first mission would clear that
// area, and then as the player advances to the next level, the clouds ( or whatever) clear from the map").
// This file knows WHAT is hidden: `F(x, y)` = how far a spot is from discovered land in map units (+ hidden, - discovered).
// HOW it looks is a painter: { reach, paint(ctx, env) }, painted once into 512-px tiles (header of `env` below).
import { LEVELS as ALL_LEVELS, isUnlocked } from "../data/campaign.js";
import { ROAD_LINES } from "./mapRoads.js";
import { release } from "../render/release.js";

const W = 760, H = 715, U = 2, MW = 1520, MH = 1430;   // the grid: 1 cell = 2 map units
const STOPS = ALL_LEVELS.filter((l) => l.pos), IDX = new Map(STOPS.map((l, i) => [l.id, i]));
// The Citadel stands clear from the first day (owner, 2026-12-21: "that is where the game will start in the story"): an oval
// round the King's city [x, y, rx, ry], and its stop always shown.
export const CITADEL = "ir5";
const CLEAR = [755, 706, 122, 104];
const AHEAD = 46, ROAD = 15;   // the clearing round the next stop, and half the width opened along the road to it
// a stop shows once the march has reached it (won, or next to fight); the Citadel always
export const inSight = (lv, progress) => lv.id === CITADEL || isUnlocked(lv.id, progress);

const wob = (x, y) => [x + 11 * Math.sin(y / 23 + 1) + 6 * Math.sin((x + y) / 13), y + 10 * Math.sin(x / 27) + 6 * Math.sin((x - y) / 15 + 2)];
const CHAPS = ["iron", "rime", "hollow", "greenwood"];
let OWN = null;   // { own: whose patch each cell is, rank: when it opens (0..1, out from the stop), box: each patch's bounds, coast }
function patches(px) {
  if (OWN) return OWN;
  const seeds = [];
  STOPS.forEach((lv, i) => seeds.push([lv.pos[0], lv.pos[1], i]));
  for (const r of ROAD_LINES) {   // half of each road belongs to the stop at its end
    const a = IDX.get(r.from), b = IDX.get(r.to), n = r.pts.length;
    if (r.boat || a == null || b == null) continue;
    r.pts.forEach(([x, y], k) => seeds.push([x, y, k < n * 0.35 ? a : b]));
  }
  const chap = (i) => CHAPS.indexOf(STOPS[i].chapter.id);
  const own = new Uint8Array(W * H), rank = new Float32Array(W * H), B = 12;
  for (let by = 0; by < H; by += B) for (let bx = 0; bx < W; bx += B) {
    // the seeds that can matter in this block, chapter by chapter
    const cx = (bx + B / 2) * U, cy = (by + B / 2) * U, best = [1e9, 1e9, 1e9, 1e9], d = seeds.map(([x, y, i]) => { const v = Math.hypot(x - cx, y - cy), c = chap(i); if (v < best[c]) best[c] = v; return v; });
    const near = seeds.filter(([, , i], k) => d[k] < best[chap(i)] + 80);
    for (let y = by; y < Math.min(H, by + B); y++) for (let x = bx; x < Math.min(W, bx + B); x++) {
      const c = px[y * W + x] - 2, [X, Y] = wob(x * U, y * U);
      let m = 1e12, o = 0;
      for (const [sx, sy, i] of near) { let v = (sx - X) ** 2 + (sy - Y) ** 2; if (c >= 0 && c < 4 && chap(i) !== c) v += 1e8; if (v < m) { m = v; o = i; } }
      own[y * W + x] = o; rank[y * W + x] = Math.hypot(STOPS[o].pos[0] - X, STOPS[o].pos[1] - Y);
    }
  }
  const box = STOPS.map(() => [1e9, 1e9, -1e9, -1e9, 1]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, b = box[own[i]]; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; if (px[i] && rank[i] > b[4]) b[4] = rank[i]; }
  for (let i = 0; i < rank.length; i++) rank[i] = Math.min(1, rank[i] / box[own[i]][4]);
  // the coast: + inland, - out at sea (units)
  return (OWN = { own, rank, box, coast: signed(px, (v) => v === 0) });
}
// a two-pass distance to every 0 in `a`, 2 units a step
function spread(a) {
  const D = 2, G = 2.83;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let v = a[i]; if (x && a[i - 1] + D < v) v = a[i - 1] + D; if (y) { if (a[i - W] + D < v) v = a[i - W] + D; if (x && a[i - W - 1] + G < v) v = a[i - W - 1] + G; if (x < W - 1 && a[i - W + 1] + G < v) v = a[i - W + 1] + G; } a[i] = v; }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; let v = a[i]; if (x < W - 1 && a[i + 1] + D < v) v = a[i + 1] + D; if (y < H - 1) { if (a[i + W] + D < v) v = a[i + W] + D; if (x && a[i + W - 1] + G < v) v = a[i + W - 1] + G; if (x < W - 1 && a[i + W + 1] + G < v) v = a[i + W + 1] + G; } a[i] = v; }
  return a;
}
// the signed distance to the edge of the cells `out` picks: + outside them, - inside (0 = the edge)
function signed(cells, out) {
  const p = new Float32Array(W * H), q = new Float32Array(W * H);
  for (let i = 0; i < p.length; i++) { if (out(cells[i])) q[i] = 1e6; else p[i] = 1e6; }
  spread(p); spread(q);
  for (let i = 0; i < p.length; i++) p[i] = p[i] ? p[i] - 1 : 1 - q[i];
  return p;   // + on the cells `out` does not pick
}
const sampler = (a) => (x, y) => {
  const X = Math.max(0, Math.min(W - 1.001, x / U)), Y = Math.max(0, Math.min(H - 1.001, y / U)), i = X | 0, j = Y | 0, u = X - i, v = Y - j, k = j * W + i;
  return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + W] * (1 - u) + a[k + W + 1] * u) * v;
};

// what is discovered: `opening` { id, t } = the level just won, its patch t (0..1) of the way open
let HELD = { key: null };
function fieldFor(px, progress, opening) {
  const t = opening ? opening.t : 1, fresh = opening ? IDX.get(opening.id) : -1;
  const won = STOPS.map((l) => !!progress.cleared[l.id]), ahead = STOPS.map((l, i) => !won[i] && isUnlocked(l.id, progress));
  const key = won.map((w, i) => (w ? 1 : ahead[i] ? 2 : 0)).join("") + (opening ? `|${fresh}|${t.toFixed(3)}` : "");
  if (HELD.key === key) return HELD;
  const { own, rank } = patches(px), seen = new Uint8Array(W * H);
  if (won.every(Boolean) && !opening) return (HELD = { key, all: true });
  for (let i = 0; i < seen.length; i++) { const o = own[i]; seen[i] = won[o] && (o !== fresh || rank[i] < t * 1.02 - 0.01) ? 1 : 0; }
  const disc = (cx, cy, rx, ry, ragged = 1) => {
    if (rx < 1) return;
    for (let y = Math.max(0, ((cy - ry - 18) / U) | 0); y < Math.min(H, (cy + ry + 18) / U); y++) for (let x = Math.max(0, ((cx - rx - 18) / U) | 0); x < Math.min(W, (cx + rx + 18) / U); x++) {
      const [X, Y] = ragged ? wob(x * U, y * U) : [x * U, y * U], [ox, oy] = ragged ? wob(cx, cy) : [cx, cy];
      if (((X - ox) / rx) ** 2 + ((Y - oy) / ry) ** 2 < 1) seen[y * W + x] = 1;
    }
  };
  disc(...CLEAR, 0);
  STOPS.forEach((l, i) => {
    // the level just won had its own small clearing already; the next one's opens with the patch
    if (i === fresh) disc(l.pos[0], l.pos[1], AHEAD, AHEAD * 0.86);
    if (!ahead[i]) return;
    const k = fresh >= 0 && i === fresh + 1 ? Math.max(0, t * 1.6 - 0.6) : 1;
    disc(l.pos[0], l.pos[1], AHEAD * k, AHEAD * 0.86 * k);
    const leg = ROAD_LINES.find((r) => r.to === l.id);
    if (leg && won[IDX.get(leg.from)]) leg.pts.slice(0, Math.ceil(leg.pts.length * k)).forEach(([x, y]) => disc(x, y, ROAD, ROAD, 0));
  });
  return (HELD = { key, a: signed(seen, (v) => v === 1) });
}

// ---- the tiles ----
// A painter's paint(ctx, env) covers one tile (ctx: S x S px, already clear; leave discovered land transparent). env:
//   x0, y0  the tile's corner in map units;  px  art px a unit (1, 2 or 4);  S  512
//   F(x, y)      + hidden / - discovered, units from the edge (map units in, smooth)
//   coast(x, y)  + inland / - out at sea, units from the coastline
//   land(x, y)   "greenwood" | "rime" | "iron" | "hollow" | "" (sea, the border hills, the far isle)
//   base(ctx)    draws the REAL map's own picture of this tile on ctx (false = not all of it has loaded yet)
//   stops        [{ id, x, y, won, open, chapter, boss }] every level;  roads  the march's legs { from, to, pts, boat }
//   W, H         the map's size
// `reach` = how far (units) the painter draws INTO discovered land (an edge's shadow, a glow).
const TS = 512, KEEP = 40;
let TILES = new Map(), TKEY = null;
export function drawVeil(g, { z, ox, oy, cw, ch, best }, { px, progress, opening, painter, base }) {
  const f = fieldFor(px, progress, opening);
  const key = painter.name + f.key;
  if (key !== TKEY) {
    // (while a patch opens only the tiles it touches are painted again)
    const b = opening && TKEY?.startsWith(painter.name) ? OWN.box[IDX.get(opening.id)] : null, nx = opening && STOPS[IDX.get(opening.id) + 1], r = (painter.reach || 0) + 70;
    for (const [k, t] of TILES) {
      const s = TS / t.px, hit = (x0, y0, x1, y1) => t.x0 < x1 + r && t.x0 + s > x0 - r && t.y0 < y1 + r && t.y0 + s > y0 - r;
      if (b && !hit(b[0] * U, b[1] * U, b[2] * U, b[3] * U) && !(nx && hit(nx.pos[0] - 160, nx.pos[1] - 160, nx.pos[0] + 160, nx.pos[1] + 160))) continue;
      if (t.cv) release(t.cv);
      TILES.delete(k);
    }
    TKEY = key;
  }
  if (f.all) return;
  const F = sampler(f.a), coast = sampler(OWN.coast), side = TS / best, seen = new Set();
  const land = (x, y) => ["iron", "rime", "hollow", "greenwood"][px[Math.max(0, Math.min(H - 1, y >> 1)) * W + Math.max(0, Math.min(W - 1, x >> 1))] - 2] || "";
  const stops = STOPS.map((l) => ({ id: l.id, x: l.pos[0], y: l.pos[1], won: !!progress.cleared[l.id], open: isUnlocked(l.id, progress), chapter: l.chapter.id, boss: l.index === l.chapter.levels.length - 1 }));
  g.imageSmoothingEnabled = z < best * 1.05;
  for (let r = Math.max(0, Math.floor(-oy / z / side)); r * side < MH && oy + r * side * z < ch; r++) for (let c = Math.max(0, Math.floor(-ox / z / side)); c * side < MW && ox + c * side * z < cw; c++) {
    const k = `${best}|${c}|${r}`, x0 = c * side, y0 = r * side;
    seen.add(k);
    let t = TILES.get(k);
    if (!t) {
      t = { px: best, x0, y0, cv: null };
      let any = false;
      for (let y = Math.max(0, y0 / U | 0); y <= Math.min(H - 1, (y0 + side) / U) && !any; y++) for (let x = Math.max(0, x0 / U | 0); x <= Math.min(W - 1, (x0 + side) / U); x++) if (f.a[y * W + x] > -(painter.reach || 0) - 2) { any = true; break; }
      let whole = true;
      if (any) {
        t.cv = document.createElement("canvas"); t.cv.width = t.cv.height = TS;
        const cx = t.cv.getContext("2d");
        whole = painter.paint(cx, { x0, y0, px: best, S: TS, F, coast, land, stops, roads: ROAD_LINES, W: MW, H: MH, base: (to) => { const ok = base(to, best, x0, y0, TS); if (!ok) t.wait = true; return ok; } }) !== false && !t.wait;
      }
      if (whole) TILES.set(k, t);
    }
    if (!t.cv) continue;
    const x = Math.round(ox + x0 * z), y = Math.round(oy + y0 * z);
    g.drawImage(t.cv, x, y, Math.round(ox + (x0 + side) * z) - x, Math.round(oy + (y0 + side) * z) - y);
  }
  for (const [k, t] of TILES) { if (TILES.size <= KEEP) break; if (!seen.has(k)) { if (t.cv) release(t.cv); TILES.delete(k); } }
}
