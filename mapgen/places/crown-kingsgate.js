// ============ THE WORLD MAP: the Kingsgate Wall (the Crownlands; 2026-12-14) ============
// The owner: "Let's put a similar fortified wall at the opening in the mountains where the river comes through." The
// Aldwater leaves the Rimewater through the Kingsgate Gorge in a fall; below the fall, where the gorge is narrow, the
// crown has walled it cliff to cliff: a curtain with drum towers climbing each side of the gorge to the rim, and on the
// river a WATER GATE: two squat water towers standing on the banks with the river running free between them, a boom
// chain slung across the water from foot to foot. No routed road passes through the gorge (the march crosses the Drake
// and the Aldwater upstream, east of the fall), so there is no road gate. Same masonry as the Marshal's Wall (the kit's
// crown wallRun, darkened toward slate) so the two read as one kingdom's works; the banners stay the crown's blue.
//
// Placed by WORLD QUERIES at build time (the gorge's heights are being reworked): the layout's `pts` (place "The
// Kingsgate Wall") only say roughly where; the painter finds the river there, its flow, the banks, and walks out
// square to the flow until the ground has risen a cliff's height above the bank on each side.
import * as WM from "../world.js";
import { LIFT, R, hx, tint, clamp } from "../kit/core.js";
import { sprite, sset, cached, sunLeft } from "../kit/stamp.js";
import { tower, wallRun, emit } from "../kit/sites.js";

const OWN = "place:crown-kingsgate";
const GUIDE = [[955, 566], [981, 614]];    // fallback if the layout entry is missing
const FALL = [989, 574];                   // the fall's lip (water.js); the wall stands downstream of it
const RISE = 12;                           // a side ends once the ground stands this far above its bank (the cliff top)
const BOOM = 1.5;                          // the boom's offset downstream of the towers' line
const SLATE = hx("#24222c");
const IRON = R("#1c1c22", "#2e2e36", "#4a4a56", "#6c6c7a");

function guide(W) {
  const pl = W.L && (W.L.places || []).find((p) => p.name === "The Kingsgate Wall");
  return pl && Array.isArray(pl.pts) && pl.pts.length > 1 ? pl.pts : GUIDE;
}

// ---------------------------------------------------------------- the plan (once per world)
function plan(W) {
  const G = guide(W), A = G[0], B = G[G.length - 1], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
  const river = (x, y) => W.waterAt(x, y) === "river";
  // the river's samples near the guide's middle: their mean is the crossing, their main axis the flow
  let n = 0, sx = 0, sy = 0; const S = [];
  for (let dy = -14; dy <= 14; dy += 0.5) for (let dx = -14; dx <= 14; dx += 0.5) {
    if (dx * dx + dy * dy > 196) continue;
    const x = mx + dx, y = my + dy; if (river(x, y)) { S.push([x, y]); sx += x; sy += y; n++; }
  }
  if (n < 12) return null;
  const cx = sx / n, cy = sy / n;
  let xx = 0, xy = 0, yy = 0; for (const [x, y] of S) { xx += (x - cx) ** 2; xy += (x - cx) * (y - cy); yy += (y - cy) ** 2; }
  const th = 0.5 * Math.atan2(2 * xy, xx - yy); let fx = Math.cos(th), fy = Math.sin(th);
  if (fx * (cx - FALL[0]) + fy * (cy - FALL[1]) < 0) { fx = -fx; fy = -fy; }   // downstream
  // the crossing: the river's middle across the flow at (cx, cy)
  let px = -fy, py = fx; if (py > 0) { px = -px; py = -py; }                   // p points north(-ish): side 0 north, 1 south
  const sides = [];
  for (const sg of [1, -1]) {
    const ux = px * sg, uy = py * sg;
    let t = 0; while (t < 20 && river(cx + ux * t, cy + uy * t)) t += 0.25;
    const tb = t;
    const hb = W.heightAt(cx + ux * (tb + 1), cy + uy * (tb + 1));
    while (t < 45 && W.heightAt(cx + ux * t, cy + uy * t) < hb + RISE) t += 0.5;
    const te = Math.min(t + 2, 48), t0 = tb + 1.0;
    const pts = [];
    for (let s = t0; s < te; s += 2) pts.push([cx + ux * s, cy + uy * s]);
    pts.push([cx + ux * te, cy + uy * te]);
    sides.push({ ux, uy, tb, te, foot: [cx + ux * (tb + 1.0), cy + uy * (tb + 1.0)], pts: pts.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]) });
  }
  // the two banks' half-widths: the crossing's true middle sits between the banks
  const mid = (sides[0].tb - sides[1].tb) / 2, c = [cx + px * mid, cy + py * mid];
  return { c, f: [fx, fy], p: [px, py], sides, fallD: Math.hypot(c[0] - FALL[0], c[1] - FALL[1]) };
}

export function build(W, M) {
  const P = plan(W);
  W.kingsgate = P;
  if (!P) { console.warn("kingsgate: no river found at the guide"); return; }
  for (const sd of P.sides) {
    const a = sd.pts[0], b = sd.pts[sd.pts.length - 1], nx = -sd.uy * 3.2, ny = sd.ux * 3.2;
    M.claim(W, { pts: [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], noTrees: true }, OWN + ":wall");
    M.claim(W, { x: sd.foot[0], y: sd.foot[1], r: 3, noTrees: true }, OWN + ":tower");
  }
}

// ---------------------------------------------------------------- sprites made here
const DARK = new WeakMap();
// the kingdom's wall stone, darkened toward slate as the Marshal's is (its blue banners kept)
function slate(s, k = 0.3) {
  if (!s) return s;
  let m = DARK.get(s); if (!m) DARK.set(s, (m = new Map()));
  let g = m.get(k); if (g) return g;
  g = { ...s, c: s.c.map((c) => (c ? tint(c, k, SLATE) : c)), lk: s.lk };
  m.set(k, g); return g;
}
// the boom chain: slung from one water tower's foot to the other's, sagging to the water in the middle; links of iron
// in two tones, a dark line of shadow under it on the water. Built at 4 px in absolute art px, anchored on the river's
// middle (so its foot sorts with the towers).
function chainSprite(W, P) {
  // slung from iron rings on the towers' DOWNSTREAM faces (BOOM units down the flow), so it hangs in front of the river
  // and clear of the south tower's body, which stands nearer the camera
  const [fx, fy] = P.f, off = (q) => [q[0] + fx * BOOM, q[1] + fy * BOOM];
  const A = off(P.sides[0].foot), B = off(P.sides[1].foot), C = off(P.c), H = (x, y) => W.heightAt(x, y);
  const pr = ([x, y], up = 0) => [x * 4, (y - H(x, y) * LIFT) * 4 - up];
  const [ax, ay] = pr(A, 4), [bx, by] = pr(B, 4), [cx0, cy0] = pr(C, 0);
  const n = Math.ceil(Math.hypot(bx - ax, by - ay)) * 2, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = ax + (bx - ax) * t, yl = ay + (by - ay) * t, yw = cy0 - 0.5;
    const sag = 4 * t * (1 - t);                                   // 0 at the towers, 1 at the middle
    pts.push([Math.round(x), Math.round(yl + (Math.max(yl, yw) - yl) * sag)]);
  }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y + 1); }
  const s = sprite(x1 - x0 + 1, y1 - y0 + 1, Math.round(cx0) - x0, Math.round(cy0) - y0), seen = new Set();
  let k = 0;
  for (const [x, y] of pts) {
    const key = x * 10000 + y; if (seen.has(key)) continue; seen.add(key);
    sset(s, x - x0, y - y0, IRON[(k++ >> 1) & 1 ? 3 : 1], 0.4);
    if (!seen.has(x * 10000 + y + 1)) sset(s, x - x0, y + 1 - y0, IRON[0], 0.1);
  }
  s.noInk = true;
  return s;
}

// ---------------------------------------------------------------- the sprite pass
const ITEMS = new Map();
function kingsgateSprites(Q, W) {
  const P = W.kingsgate; if (!P || Q.px < 1) return;
  const xs = [], ys = []; for (const sd of P.sides) for (const [x, y] of sd.pts) { xs.push(x); ys.push(y); }
  if (Math.max(...xs) < Q.x0 - 4 || Math.min(...xs) > Q.x1 + 4 || Math.max(...ys) < Q.y0 - 4 || Math.min(...ys) > Q.y1 + 4) return;
  const sun = Q.sun, key = `${Q.px}:${sunLeft(sun) ? 1 : 0}`;
  let items = ITEMS.get(key);
  if (!items) {
    items = [];
    P.sides.forEach((sd, i) => {
      // the curtain (its drums placed here, so none doubles the water tower on the bank)
      for (const it of wallRun(sd.pts, "crown", { W, px: Q.px, sun, h: 10, thick: 1.2, towers: false, gates: false, key: "kingsgate:wall" + i, id: "kingsgate:wall" + i }))
        items.push({ ...it, s: slate(it.s) });
      const L = Math.hypot(sd.pts[sd.pts.length - 1][0] - sd.pts[0][0], sd.pts[sd.pts.length - 1][1] - sd.pts[0][1]);
      const drums = [L]; for (let a = 9; a < L - 5; a += 9) drums.push(a);
      for (const a of drums) {
        const x = sd.pts[0][0] + sd.ux * a, y = sd.pts[0][1] + sd.uy * a;
        items.push({ x, y: y + 0.05, s: slate(tower("crown", { r: 4, h: 16, top: "cone", sun }), 0.3), foot: 1, id: "kingsgate:tower" });
      }
      // the water tower on the bank: squat and broad (the near one must not hide the river), the crown's banner on it
      items.push({ x: sd.foot[0], y: sd.foot[1] + 0.2, s: slate(tower("crown", { r: 5, h: 15, top: "flat", banner: true, sun }), 0.26), foot: 1.2, shadow: 0.5, id: "kingsgate:watertower" });
    });
    items.push({ x: P.c[0] + P.f[0] * BOOM, y: P.c[1] + P.f[1] * BOOM, s: chainSprite(W, P), foot: 0.2, shadow: 0, onRoad: true, id: "kingsgate:chain" });
    ITEMS.set(key, items);
  }
  emit(Q, items);
}

export default {
  id: "crown-kingsgate", region: "crown",
  build,
  sprites: kingsgateSprites,
};
