// The Iron overhaul, Ironford: THE PAVED ROAD (art/briefs/overhaul-build-ironford.md, builder C). Today's flags
// (scenery-iron.js ironRoad, painted by world.js paintRoad) stay; this lays what the approved concept
// (concept/ovi5-crags.js, option B's road) did over them: patches of newer flags in rows, weeds in the joints and
// at the verge, a few worn hollows (round smudges where feet land: NEVER ruts, never lanes), and loose stones and
// dressed kerbstones along the verge. Everything is painted into the ground bake, after the road
// (`groundMarks` slot), in whole art px (0.5 board unit), so a frame costs nothing.
// The concept's two cool puddles are NOT here: puddles are the storm's (weatherfx / engine puddles).
// Entry: roadGroundMarks(ctx) (ctx = the ground layer in world units; crags.js cragGroundMarks calls it last).
import { nearestOnPath, posAt, angleAt, TOTAL_LEN } from "../../../engine/path.js";
import { PATH_HALF } from "../../../data/constants.js";
import { inRiver, underBridge, COAST, inSea, onSand } from "../../../data/terrain.js";
import { DAY } from "../../../data/sun.js";
import { hash, rng, rockMass, dressed } from "./crags-kit.js";

export const roadKey = () => "r1";
const px1 = (ctx, x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
// the beach (terrain's own sand and sea tests, as trees.js okSpot reads them): nothing of the road's wear lies on it
const wet = (x, y, m = 0) => !!COAST && (onSand(x, y) || inSea(x, y, m));
const dAt = (ax, ay) => nearestOnPath(ax / 2, ay / 2).d;   // distance from the road's centre line at art px (ax, ay)

const FW = 42, FH = 24;   // one flag in art px
const PAT = {   // flag tones: [base, lit, shade, mortar]
  fresh: [["#a49c8c", "#b8b09e", "#867e70", "#6a6458"], ["#9c9484", "#b0a896", "#80786c", "#6a6458"], ["#aaa290", "#beb6a2", "#8a8274", "#6a6458"]],
};
// one flag at art px (fx, fy) clipped to the road: a lit top-left edge, a shaded bottom-right, a mortar joint round it
const flag = (ctx, fx, fy, w, h, tones, seed, o = {}) => {
  const [b, l, s, mo] = tones, lim = PATH_HALF * 0.97;
  // a pixel is no further from the flag's middle than half its diagonal, so the middle alone tells for most flags that
  // every pixel lies on the road, or none; only one across the edge asks pixel by pixel
  const mid = dAt(fx + (w - 1) / 2, fy + (h - 1) / 2), half = Math.hypot(w - 1, h - 1) / 4 + 0.01;
  if (mid - half > lim) return;
  const ask = mid + half > lim;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (ask && dAt(fx + i, fy + j) > lim) continue;
    const n = hash(fx + i, fy + j + seed);
    if (o.chip && ((i < 2 && j < 2) || (i >= w - 3 && j >= h - 2)) && hash(seed, i + j) > 0.35) continue;   // a chipped corner: leave what is under it
    let c = b;
    if (i === 0 || j === 0) c = mo;
    else if (i === 1 || j === 1) c = l;
    else if (i >= w - 2 || j >= h - 2) c = s;
    else if (n > 0.93) c = l; else if (n < 0.06) c = s;
    px1(ctx, fx + i, fy + j, c);
  }
};
// where the road runs straight (a multiple of 90 degrees), clear of the water and the bridges: centre points in board units
const straights = (seed, n) => {
  const out = [], R = rng(seed);
  for (let tries = 0; tries < 2400 && out.length < n; tries++) {
    const d = R() * TOTAL_LEN, [x, y] = posAt(d), a = angleAt(d), q = Math.abs(((a / (Math.PI / 2)) % 1 + 1) % 1);
    if (!(q < 0.02 || q > 0.98)) continue;
    if (x < 40 || x > 800 || y < 36 || y > 524) continue;
    if (inRiver(x, y, 16) || underBridge(x, y, 36) || wet(x, y, 30)) continue;
    if (out.some(([ox, oy]) => Math.hypot(ox - x, oy - y) < 100)) continue;
    out.push([x, y, Math.abs(Math.cos(a)) > 0.7]);
  }
  return out;
};
// patches of newer flags laid into the old paving: a few rows, uneven, a tone apart, weeds in the joint beside
const patchRoad = function* (ctx, seed, n) {
  for (const [bx, by, horiz] of straights(seed, n)) {
    yield;
    const R = rng(Math.round(bx * 7 + by));
    const cols = horiz ? 2 + Math.floor(R() * 2) : 1 + Math.floor(R() * 2), rows = horiz ? 1 + Math.floor(R() * 2) : 2 + Math.floor(R() * 2);
    const px0 = Math.round(bx * 2 + (R() - 0.5) * 20), py0 = Math.round(by * 2 + (R() - 0.5) * 20);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const fx = px0 + c * FW - (r % 2 ? FW / 2 : 0) + Math.floor(R() * 3) - 1, fy = py0 + r * FH + Math.floor(R() * 2);
      flag(ctx, fx, fy, FW - 1, FH - 1, PAT.fresh[(R() * PAT.fresh.length) | 0], Math.round(R() * 99), { chip: R() > 0.4 });
    }
    for (let k = 0; k < 7; k++) { const wx = px0 + Math.floor(R() * cols * FW), wy = py0 + (R() > 0.5 ? -1 : rows * FH - 1); px1(ctx, wx, wy, R() > 0.5 ? "#6b7a3a" : "#7e8c44"); px1(ctx, wx, wy - 1, "#8a9a4c"); }
  }
};
// the old flags worn: weeds in the joints, tufts at the verge, and a few dark worn hollows (no lanes)
const wearRoad = function* (ctx, seed, density = 1.1) {
  const R = rng(seed);
  for (let k = 0; k < 520 * 4 * density; k++) {
    if (!(k & 255)) yield;
    const i = Math.floor(R() * 1680), j = Math.floor(R() * 1120), d = dAt(i, j);
    if (d > PATH_HALF * 0.95) continue;
    const edge = d > PATH_HALF * 0.78;
    if (!edge && R() > 0.18) continue;
    if (inRiver(i / 2, j / 2, 4) || underBridge(i / 2, j / 2, 30) || wet(i / 2, j / 2, 8)) continue;
    const c = R() > 0.5 ? "#6b7a3a" : R() > 0.5 ? "#566228" : "#7e8c44";
    px1(ctx, i, j, c); if (edge) { px1(ctx, i, j - 1, "#7e8c44"); if (R() > 0.5) px1(ctx, i + 1, j, c); }
  }
  yield;
  for (let k = 0; k < 14 * 4 * density; k++) {   // worn hollows: a few round-ended smudges where feet land
    const i = Math.floor(R() * 1640 + 20), j = Math.floor(R() * 1080 + 20);
    if (dAt(i, j) > PATH_HALF * 0.55 || inRiver(i / 2, j / 2, 6) || underBridge(i / 2, j / 2, 34) || wet(i / 2, j / 2, 8)) continue;
    const rx = 6 + R() * 10, ry = 3 + R() * 4;
    for (let v = -ry; v <= ry; v++) for (let u = -rx; u <= rx; u++) if (Math.hypot(u / rx, v / ry) < 1 && hash(u + k, v) > 0.45) { const cx = i + Math.round(u), cy = j + Math.round(v); if (dAt(cx, cy) < PATH_HALF * 0.9) { ctx.fillStyle = "rgba(40,34,44,0.16)"; ctx.fillRect(cx, cy, 1, 1); } }
  }
};
// loose stones and a few dressed kerbstones of the old road along the verge (baked into the ground, a contact line under each;
// drawn from a pool of a dozen sculpts so the bake stays cheap)
const verge = function* (ctx, seed) {
  const R = rng(seed), mirror = DAY.on && DAY.side === 1, N = Math.round(TOTAL_LEN / 55);
  for (let k = 0; k < N; k++) {
    yield;
    const dist = R() * TOTAL_LEN, [px, py] = posAt(dist), a = angleAt(dist), side = R() > 0.5 ? 1 : -1, off = PATH_HALF + 2 + R() * 6;
    const x = px + Math.cos(a + Math.PI / 2) * off * side, y = py + Math.sin(a + Math.PI / 2) * off * side;
    if (x < 8 || x > 832 || y < 8 || y > 552) continue;
    const near = nearestOnPath(x, y).d;
    if (near < PATH_HALF + 2 || near > PATH_HALF + 8) continue;
    if (inRiver(x, y, 10) || underBridge(x, y, 38) || wet(x, y, 12)) continue;
    const spr = R() > 0.6 ? dressed(8 + (k % 4) * 2, seed + (k % 4)) : rockMass(4 + (k % 4), "grit", seed + (k % 6) + 5, { skirt: false, pebbles: 0, moss: false });
    const ax = Math.round(x * 2), ay = Math.round(y * 2);
    ctx.fillStyle = "rgba(36,30,40,0.34)"; ctx.fillRect(ax - 3, ay, 7, 1);
    ctx.save(); ctx.translate(ax, ay); if (mirror) ctx.scale(-1, 1); ctx.drawImage(spr.cv, -spr.ox, -spr.oy); ctx.restore();
  }
};

// BAKE: the ground layer (world units), after the road's own paving (in steps: ../../steps.js)
export const roadGroundMarks = function* (ctx) {
  if (typeof document === "undefined") return;
  ctx.save();
  ctx.scale(0.5, 0.5);
  ctx.imageSmoothingEnabled = false;
  yield* patchRoad(ctx, 8, 10);
  yield* wearRoad(ctx, 9, 1.1);
  yield* verge(ctx, 140);
  ctx.restore();
};
