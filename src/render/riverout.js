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
export const riverRun = (rv, i, len = 1400) => {
  const pts = rv.pts, n = pts.length;
  const grow = (a, b) => runOut(a[0], a[1], Math.atan2(a[1] - b[1], a[0] - b[0]), i * 3.1 + 1.7, len, RUN_STEP, RUN_CALM);
  const head = offEdge(pts[0]) ? grow(pts[0], pts[Math.min(2, n - 1)]).reverse() : [];
  const tail = offEdge(pts[n - 1]) ? grow(pts[n - 1], pts[Math.max(0, n - 3)]) : [];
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
export const riverOut = (rv, i, len = 1400) => {
  const k = `${i}|${len}`;
  let m = OUT.get(rv);
  if (m && m[k]) return m[k];
  if (!m) { m = {}; OUT.set(rv, m); }
  const { head, tail } = riverRun(rv, i, len);
  const all = [...head, ...rv.pts, ...tail];
  return (m[k] = { pts: all, w: rv.w, segs: segsOf(all) });
};
// how far past the board the land beyond can show (view.js MARGIN_CAP 160) plus room for a bank
export const RUN_NEED = 260;
