// ============ RENDER: RIVERS RUN ON PAST THE BOARD ============
// (2026-12-11, the extend-view pass: on an iPad the rivers stopped dead at the board's top / bottom edge.)
// ONE course for a river past the board, shared by everything that draws it there: the overhaul's water
// field (overhaul/field.js extends its bodies along it), the old look's live current (water.js), and the
// land beyond (apron.js riversOut builds the same course with its own copy of runOut: keep the numbers
// here and there in step, or better, import riverOut from here).
// A river whose end lies off the left, top or bottom edge runs on from it: straight for `calm` units along
// the line from its third-last point through its last, then wandering gently (render only: the engine's
// RIVERS are untouched). A leaf: only the board's size.
import { H } from "../data/constants.js";

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

// the wandering run (apron.js runOut, verbatim): points every `step` from (x, y) heading `ang`
export const runOut = (x, y, ang, seed, len = 1400, step = 8, calm = 60) => {
  const pts = [];
  for (let s = step; s <= len; s += step) {
    const k = smooth((s - calm) / 160);
    const a = ang + k * (0.32 * Math.sin(s * 0.0065 + seed) + 0.14 * Math.sin(s * 0.019 + seed * 2.1));
    x += Math.cos(a) * step; y += Math.sin(a) * step;
    pts.push([x, y]);
  }
  return pts;
};

export const RUN_STEP = 10, RUN_CALM = 30;
export const offEdge = ([x, y]) => x < 0 || y < 0 || y > H;   // (the right end goes in under the castle)
// the river `rv` (RIVERS[i]) run on: { head (points before pts[0], in the river's order), tail (after its last) }
// Rivers whose ends meet at one point off the board (Glacier Foot's two arms) run on as ONE: every one of them
// takes the heading their ends share (the sum of their own) and the lowest river's wander.
// `all` (optional): the board's rivers, to find such meetings (water.js, field.js pass RIVERS).
const endOf = (rv, tail) => { const p = rv.pts, n = p.length; return tail ? [p[n - 1], p[Math.max(0, n - 3)]] : [p[0], p[Math.min(2, n - 1)]]; };
export const riverRun = (rv, i, len = 1400, all = null) => {
  const run = (tail) => {
    const [a, b] = endOf(rv, tail);
    if (!offEdge(a)) return [];
    let ux = 0, uy = 0, seed = i;
    const mates = all ? all.map((r, j) => [r, j]).filter(([r]) => { const [e] = endOf(r, tail); return offEdge(e) && Math.hypot(e[0] - a[0], e[1] - a[1]) < 6; }) : [[rv, i]];
    for (const [r, j] of mates) { const [e, f] = endOf(r, tail), l = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1; ux += (e[0] - f[0]) / l; uy += (e[1] - f[1]) / l; seed = Math.min(seed, j); }
    if (Math.hypot(ux, uy) < 1e-3) { ux = a[0] - b[0]; uy = a[1] - b[1]; }
    return runOut(a[0], a[1], Math.atan2(uy, ux), seed * 3.1 + 1.7, len, RUN_STEP, RUN_CALM);
  };
  const head = run(false).reverse(), tail = run(true);
  return { head, tail };
};

const segsOf = (pts) => {
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], len = Math.hypot(x2 - x1, y2 - y1);
    if (len > 0.001) segs.push({ x1, y1, x2, y2, len });
  }
  return segs;
};
// the whole river as apron.js's riversOut gives it ({ pts, w, segs }, no widths per point: water.js borrows
// the board river's), cached on the board river's identity
const OUT = new WeakMap();
export const riverOut = (rv, i, len = 1400, all = null) => {
  const k = `${i}|${len}|${all ? all.length : 0}`;
  let m = OUT.get(rv);
  if (m && m[k]) return m[k];
  if (!m) { m = {}; OUT.set(rv, m); }
  const { head, tail } = riverRun(rv, i, len, all);
  const pts = [...head, ...rv.pts, ...tail];
  return (m[k] = { pts, w: rv.w, segs: segsOf(pts) });
};
// how far past the board the land beyond can show (view.js MARGIN_CAP 160) plus room for a bank
export const RUN_NEED = 260;
