// ============ THE WORLD MAP: the kingdom's fortification masonry (2026-12-14) ============
// One finished masonry for the crown's great walls, shared by the Marshal's Wall (crown-marshal.js) and the Kingsgate
// Wall (crown-kingsgate.js) so the two read as one kingdom's works (the owner, on the first painting: "I assume this is
// just a sketch!"). The kit's wallRun stays as it is for its other callers; this is the walls' own painter:
//   curtain(W, pts, o)  a curtain wall along a polyline, rasterised NATIVELY at the bake's px (so 16 px shows its stones):
//     coursed stone (staggered courses, a few lighter / darker blocks, joints a step darker), a lit wall-walk on top with
//     a crenellated parapet on its near edge and a low lip on its far edge, the far face shaded by its own light, a
//     battered plinth at the foot, buttresses at intervals on long runs, arrow slits, rain streaks from the top and moss
//     low down, and the ground lapping the foot (turf, scree, wet stone and foam by the world's ground). Every pattern is
//     keyed on the distance ALONG the wall and the height, never on the window: seam-safe.
//   drum(k4, o, lw)     a drum tower at scale k4 (= px / 4): coursed, a string course, slits, a corbelled crenellated
//     parapet, a tiled cone roof lit on the sun's side (or a flat fighting top with a brazier), a door, wet stone and
//     foam at a sea tower's foot, a banner.
//   gatehouse(k4, lw, o) a shut gatehouse: two square flanking towers, the gate block with machicolations over the arch,
//     a portcullis groove, two iron-banded studded leaves, slits, string courses, crenels, torches, a banner.
// Sprites from drum / gatehouse are built at the bake's px (native: emit does not rescale them).
import { LIFT, R, hx, mix, tint, clamp, h2, INK } from "../kit/core.js";
import { sprite, sset, cached, sunLeft } from "../kit/stamp.js";
import * as WM from "../world.js";

export const STONE = R("#3e3834", "#5a524a", "#7a7064", "#998e7e", "#b6aa96", "#d0c6b0", "#e4dccc");
const ROOFB = R("#1c2234", "#28324a", "#384868", "#4e6690", "#6a84ac", "#8aa2c4");
const WET = R("#161c1e", "#222a2c", "#323c3c", "#465050");
const MOSS = R("#26301c", "#34401f", "#465426", "#5a6830");
const TURF = R("#2e3a1c", "#3e4c24", "#52602c", "#687436");
const SCREE = R("#3a3432", "#544c46", "#6e665c", "#8a8072");
const TIMB = R("#2a1c14", "#3e2a1e", "#5a4030", "#7a5a44", "#9c7c60");
const IRON = R("#141418", "#24242c", "#3a3a46", "#5c5c6a", "#8e8e9c");
const FOAM = hx("#e6eeec"), FIRE = [hx("#8a2a10"), hx("#d85a18"), hx("#ffa830"), hx("#ffe48a")];
const rp = (ramp, t) => ramp[clamp(Math.round(clamp(t) * (ramp.length - 1)), 0, ramp.length - 1)];
const fr = (v) => v - Math.floor(v);

// ---------------------------------------------------------------- the stone of a face
// t: the face's tone; a: distance along the wall (units); z: px above the foot at this scale; k4: px / 4; zt: the top
function faceTone(t, a, z, k4, zt, o = {}) {
  // courses 2 px (at 4 px a unit) high, blocks ~0.8 units long, staggered by half a block a course; each block one of
  // three close values; joints one pixel a step darker
  const cH = Math.max(2, Math.round(2 * k4)), row = Math.floor(z / cH), zi = Math.floor(z), px = 4 * k4;
  const L = 0.8 + 0.25 * h2(row, 3, 915), u = a / L + (row & 1) * 0.5 + h2(row, 1, 916) * 0.3, bi = Math.floor(u);
  if (k4 >= 2 && zi % cH === 0 && zi > 0) return t - 0.09;                        // a bed joint
  if (k4 >= 2 && fr(u) * L * px < 1) return t - 0.07;                               // a head joint
  const q = h2(bi, row, o.seed ?? 917);
  let v = t + (q < 0.18 ? 0.06 : q > 0.9 ? -0.06 : 0);
  if (k4 < 2 && (row & 1) && fr(u) < 0.5) v -= 0.03;                               // at 4 px: a faint stagger only
  const col = Math.floor(a * 3);
  if (zt - z < zt * 0.55 && h2(col, 5, 921) < 0.1) v -= 0.08 * (1 - (zt - z) / (zt * 0.55));   // a rain streak from the top
  return v;
}

// ---------------------------------------------------------------- the curtain
const RUNS = new Map();
// o: { px, sun, key, h (px at 4 px), thick (units), gaps: [[a0, a1]], towers: [{ a, r (units) }], butEvery, slitEvery,
//      seed, foot: "auto" }
export function curtain(W, pts, o) {
  const px = o.px, k4 = px / 4, sun = o.sun, lw = sunLeft(sun), key = `${o.key}:${px}:${lw ? 1 : 0}:${sun.id || ""}`;
  let got = RUNS.get(key); if (got) return got;
  const hp = Math.max(3, Math.round(o.h * k4)), T = o.thick ?? 1.2, H = (x, y) => W.heightAt(x, y), L = sun.L;
  const cum = [0]; for (let n = 1; n < pts.length; n++) cum.push(cum[n - 1] + Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]));
  const tot = cum[cum.length - 1];
  const at = (a) => { let n = 1; while (n < pts.length - 1 && cum[n] < a) n++; const t = clamp((a - cum[n - 1]) / (cum[n] - cum[n - 1] || 1)); return [pts[n - 1][0] + (pts[n][0] - pts[n - 1][0]) * t, pts[n - 1][1] + (pts[n][1] - pts[n - 1][1]) * t]; };
  const gaps = o.gaps || [], towers = o.towers || [];
  // the wall-walk climbs in FLIGHTS OF STEPS (owner: "add some stairs on the top of the wall for these sections going up
  // cliffs"): the walk's level is the ground under the wall's centre line, held level over each tread of TR units along
  // the run; where the ground climbs, each tread steps up from the last (a riser), where it is flat the treads meet level.
  // o.tread: the height of one step (units of ground height; ~1.6 px at 4 px a unit, ~6 at 16), so a steep climb takes
  // many short treads and a gentle one few long ones; flat ground is one level walk. The level is the centre line's
  // ground averaged over 1.5 units (so a bump never flickers a step) and rounded to whole steps.
  const TR = o.tread ?? 0.9;
  const gAt = (a) => { const [x, y] = at(clamp(a, 0, tot)); return H(x, y); };
  const gc = (a) => (gAt(a - 0.75) + gAt(a - 0.25) + gAt(a + 0.25) + gAt(a + 0.75)) / 4;
  const gs = (a) => Math.round(gc(a) / TR) * TR;
  const inGap = (a) => gaps.some(([g0, g1]) => a > g0 && a < g1);
  const inTower = (a, e) => towers.some((t) => Math.hypot(a - t.a, e) < t.r * 0.92);
  const bE = o.butEvery ?? 0, bHalf = 0.32, bOut = 0.5;
  const butAt = (a) => {
    if (!bE) return false;
    const m = Math.round(a / bE) * bE;
    if (m <= 2 || m >= tot - 2 || Math.abs(a - m) > bHalf) return false;
    return !towers.some((t) => Math.abs(t.a - m) < t.r + 1.5) && !gaps.some(([g0, g1]) => m > g0 - 1.5 && m < g1 + 1.5);
  };
  const sE = o.slitEvery ?? 4.3, slitW = Math.max(0.5, Math.round(k4 * 0.6)) / px;
  const slitAt = (a) => { const m = Math.round((a - 1.9) / sE) * sE + 1.9; return Math.abs(a - m) < slitW / 2 + 1e-6 && !butAt(a) && !towers.some((t) => Math.abs(t.a - a) < t.r + 0.6); };
  const mP = 1.0;                                  // a merlon and a gap every unit along the parapet
  const mH = Math.max(1, Math.round(2 * k4)), sZ0 = Math.round(hp * 0.42), sZ1 = sZ0 + Math.max(2, Math.round(3 * k4));
  // what laps the foot: the world's ground under it
  const lap = (x, y, X, zi) => {
    const wa = W.waterAt(x, y);
    if (wa === "sea" || !W.landAt(x, y)) return zi === 0 && h2(X, 3, 931) < 0.45 ? FOAM : rp(WET, 1 + (h2(X, zi, 933) < 0.5 ? 1 : 0));
    if (wa) return rp(WET, 2);
    const hh = H(x, y);
    if (hh > 14 && h2(X, zi, 935) < 0.6) return rp(SCREE, 1 + (h2(X, 7, 936) < 0.5 ? 1 : 0));
    return h2(X, zi, 937) < 0.55 ? rp(TURF, 1 + (h2(X, 9, 938) < 0.4 ? 1 : 0)) : null;
  };
  const MAPX = new Map(), ds = 0.35 / px, PIECE = 3;
  for (let n = 1; n < pts.length; n++) {
    let A = pts[n - 1], B = pts[n], a0 = cum[n - 1], a1 = cum[n], rev = false;
    if (B[1] < A[1]) { [A, B] = [B, A]; rev = true; }
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / len, uy = (B[1] - A[1]) / len;
    let nx = -uy, ny = ux; if (ny < 0 || (Math.abs(ny) < 1e-6 && nx < 0)) { nx = -nx; ny = -ny; }
    const lit = clamp(0.35 + 0.65 * (nx * L[0] + ny * L[1] + 0.15 * L[2])), litB = clamp(0.35 + 0.65 * (-nx * L[0] - ny * L[1] + 0.15 * L[2]));
    const tF = 0.2 + 0.5 * lit, tB = 0.16 + 0.42 * litB;           // the near face, the far face
    // e from the far side to the near side, then the plinth and buttress rows beyond the near face
    const NE = Math.max(2, Math.ceil(T * px / 0.7) + 1), rows = [];
    for (let ei = 0; ei < NE; ei++) rows.push({ e: -T / 2 + (T * ei) / (NE - 1), kind: ei === 0 ? "far" : ei === NE - 1 ? "near" : "mid" });
    const PN = Math.max(1, Math.ceil(0.32 * px / 0.7)); for (let k = 1; k <= PN; k++) rows.push({ e: T / 2 + 0.32 * k / PN, kind: "plinth" });
    const BN = Math.max(1, Math.ceil(bOut * px / 0.7)); if (bE) for (let k = 1; k <= BN; k++) rows.push({ e: T / 2 + bOut * k / BN, kind: "but" });
    for (const R0 of rows) {
      const e = R0.e;
      for (let s = 0; s <= len + 1e-6; s += ds) {
        const a = rev ? a1 - s : a0 + s;
        if (inGap(a) || inTower(a, e)) continue;
        const x = A[0] + ux * s + nx * e, y = A[1] + uy * s + ny * e;
        const X = Math.floor(x * px), Y = Math.floor((y - H(x, y) * LIFT) * px), piece = Math.floor(a / PIECE);
        const set = (yy, c, lk) => MAPX.set(yy * 1e6 + X, [c, lk, piece]);
        if (R0.kind === "plinth") {                                   // the battered base course, sloping in to the wall
          const ph = Math.max(1, Math.round((2.5 - 1.8 * (e - T / 2) / 0.32) * k4));
          for (let z = 0; z < ph; z++) { const g = z < Math.max(1, k4) ? lap(x, y, X, z) : null; const t = tF - 0.1 + (Math.floor(a / 1.35 + 0.25) % 2 ? 0.04 : 0); set(Y - z, g || rp(STONE, z === ph - 1 ? t + 0.18 : t), 0.4); }
          continue;
        }
        if (R0.kind === "but") {
          if (!butAt(a)) continue;
          const f = (e - T / 2) / bOut, bt = Math.round((hp - 3 * k4) * (1 - 0.55 * f)), m = Math.round(a / bE) * bE;
          const sideLit = (a - m) * (lw ? -1 : 1) * (rev ? -1 : 1) > bHalf * 0.55;
          for (let z = 0; z <= bt; z++) {
            const g = z < Math.max(1, k4) ? lap(x, y, X, z) : null;
            let t = z === bt ? 0.82 : tF + 0.04 - (z % Math.max(2, Math.round(2 * k4)) === 0 && k4 >= 2 ? 0.08 : 0) + (sideLit ? 0.14 : Math.abs(a - m) > bHalf * 0.6 ? -0.12 : 0);
            set(Y - z, g || rp(STONE, t), t);
          }
          continue;
        }
        const near = R0.kind === "near";
        const lvl = gs(a), hpe = Math.max(2, Math.round(hp + (H(x, y) - lvl) * LIFT * px));   // this column's height to the stepped walk
        const dn = Math.max(1, k4 * 0.7) / px, lv2 = gs(a - dn), lv3 = gs(a + dn);
        const rise = Math.round((Math.max(lvl, lv2, lv3) - Math.min(lvl, lv2, lv3)) * LIFT * px), stepEdge = lv2 !== lvl || lv3 !== lvl;
        for (let z = 0; z < hpe; z++) {
          let t = faceTone(near ? tF : tB, a, z, k4, hpe, o), c;
          if (near && slitAt(a) && z >= sZ0 && z < sZ1) { c = rp(STONE, 0.02); set(Y - z, c, 0.05); continue; }
          if (near && Math.abs(a - (Math.round((a - 1.9) / sE) * sE + 1.9)) < slitW * 1.6 && z === sZ0 - 1 && !butAt(a)) t += 0.18;   // the slit's lit sill
          if (z < Math.max(1, Math.round(1.5 * k4))) { const g = lap(x, y, X, z); if (g) { set(Y - z, g, 0.3); continue; } t -= 0.12; }
          if (z < 3 * k4 && h2(Math.floor(a * px), z, 941) < 0.22) { set(Y - z, rp(MOSS, 1 + (h2(Math.floor(a * px), 2, 942) < 0.5 ? 1 : 0)), 0.25); continue; }
          if (near && o.panel) {                                     // a slight change of plane every panel along long runs
            const pu = a / o.panel, pi = Math.floor(pu), pp = fr(pu) * o.panel * px;
            if (!towers.some((tt) => Math.abs(tt.a - pi * o.panel) < tt.r + 1) && pi > 0) {
              if (pp < Math.max(1, k4 * 0.6)) t += 0.13; else if (pp < Math.max(2, k4 * 1.2)) t -= 0.1;
            }
            t += (pi & 1) ? 0.025 : -0.02;
          }
          // the riser of a step on the walk: its face in shade, the walk's step read as a flight of stairs
          if (stepEdge && !near && lvl >= Math.max(lv2, lv3) && z >= hpe - rise) t = 0.34;
          c = rp(STONE, t);
          set(Y - z, c, t);
        }
        // the wall-walk (lit, flagged every unit), the parapet on the near edge, a low lip on the far edge
        // the tread: lit; its nosing a step darker where it rises from the last one (the riser's shadow line)
        const pv = stepEdge && rise >= 1 ? (lvl >= Math.max(lv2, lv3) ? 0.92 : 0.5) : fr(a) < 1 / px ? 0.62 : 0.8;
        set(Y - hpe, rp(STONE, R0.kind === "far" ? 0.66 : pv), 0.8);
        if (near) {
          const mer = fr(a / mP + 0.25) < 0.5;
          const top = mer ? mH + 1 : 1;
          for (let z = 1; z <= top; z++) set(Y - hpe - z, rp(STONE, z === top ? 0.88 : tF + 0.08), 0.8);
        } else if (R0.kind === "far" && k4 >= 2) set(Y - hpe - 1, rp(STONE, 0.7), 0.7);
      }
    }
  }
  // what stands IN FRONT of the curtain (its drums, its gatehouse: o.front, sprites at this px placed as the stage places
  // them): the curtain's pixels under their opaque pixels are dropped, so a tower stands whole on the wall line and the
  // walk runs into it, whatever order the stage sorts the pieces in
  for (const f of o.front || []) {
    if (!f || !f.s) continue;
    const fs = f.s, X0 = Math.floor(f.x * px) - fs.ox, Y0 = Math.floor((f.y - H(f.x, f.y) * LIFT) * px) - fs.oy;
    for (let j = 0; j < fs.h; j++) for (let i = 0; i < fs.w; i++) if (fs.c[j * fs.w + i]) MAPX.delete((Y0 + j) * 1e6 + X0 + i);
  }
  // the ink: a tinted rim on the whole run (the stage's rule), so the pieces meet with no line
  const side = L[0] <= 0 ? 1 : -1, pieces = new Map();
  for (const [key2, [c, lk, piece]] of MAPX) {
    const Y = Math.floor(key2 / 1e6), X = key2 - Y * 1e6;
    const e = (dx, dy) => !MAPX.has((Y + dy) * 1e6 + X + dx);
    let cc = c;
    if (e(0, 1) || e(side, 0)) cc = tint(c, 0.6, INK); else if (e(0, -1) || e(-side, 0)) cc = tint(c, 0.26, INK);
    let P2 = pieces.get(piece); if (!P2) pieces.set(piece, (P2 = []));
    P2.push([X, Y, cc, lk]);
  }
  const items = [];
  for (const [piece, list] of pieces) {
    const a = clamp((piece + 0.5) * PIECE, 0, tot), [fx, fy] = at(a);
    const X0 = Math.floor(fx * px), Y0 = Math.floor((fy - H(fx, fy) * LIFT) * px);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const [X, Y] of list) { mx = Math.min(mx, X); my = Math.min(my, Y); Mx = Math.max(Mx, X); My = Math.max(My, Y); }
    const s = sprite(Mx - mx + 1, My - my + 1, X0 - mx, Y0 - my);
    for (const [X, Y, c, lk] of list) { s.c[(Y - my) * s.w + (X - mx)] = c; s.lk[(Y - my) * s.w + (X - mx)] = lk; }
    s.noInk = true;
    items.push({ x: fx, y: fy, s, foot: T, native: true, id: (o.id || "curtain") + ":" + piece });
  }
  RUNS.set(key, items); if (RUNS.size > 200) RUNS.delete(RUNS.keys().next().value);
  return items;
}

// where a run's drums stand: its open ends, its turns over ~35 degrees, and every `every` units (distances along)
export function drumsAlong(pts, every, keepOff = []) {
  const cum = [0]; for (let n = 1; n < pts.length; n++) cum.push(cum[n - 1] + Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]));
  const tot = cum[cum.length - 1], out = [0, tot];
  for (let n = 1; n < pts.length - 1; n++) {
    const a = pts[n - 1], b = pts[n], c = pts[n + 1];
    const a1 = Math.atan2(b[1] - a[1], b[0] - a[0]), a2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
    if (Math.abs(((a2 - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) > 0.6) out.push(cum[n]);
  }
  if (every > 0) for (let a = every; a < tot - every * 0.5; a += every) if (!out.some((t) => Math.abs(t - a) < every * 0.5)) out.push(a);
  return out.filter((a) => !keepOff.some(([g0, g1]) => a > g0 - 1.2 && a < g1 + 1.2)).sort((p, q) => p - q);
}
export function alongAt(pts, a) {
  for (let n = 1; n < pts.length; n++) {
    const l = Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]);
    if (a <= l || n === pts.length - 1) { const t = clamp(a / (l || 1)); return [pts[n - 1][0] + (pts[n][0] - pts[n - 1][0]) * t, pts[n - 1][1] + (pts[n][1] - pts[n - 1][1]) * t]; }
    a -= l;
  }
  return pts[0];
}

// ---------------------------------------------------------------- a drum tower
// o: { r (px at 4 px), h (px at 4 px), top: "cone" | "flat", door, wet, brazier, banner: rgb, seed }
export function drum(k4, o, lw) {
  return cached(`msn:drum:${k4}:${o.r}:${o.h}:${o.top}:${o.door ? 1 : 0}:${o.wet ? 1 : 0}:${o.brazier ? 1 : 0}:${o.banner ? o.banner.join(",") : 0}:${lw ? 1 : 0}`, () => {
    const r = Math.max(2, Math.round(o.r * k4)), wh = Math.round(o.h * k4), ry = Math.max(1, Math.round(r * 0.45));
    const c = Math.max(1, Math.round(k4)), R2 = r + c, parH = Math.max(2, Math.round(3 * k4)), mH = Math.max(1, Math.round(2 * k4));
    const ry2 = Math.max(1, Math.round(R2 * 0.45)), cone = o.top === "cone", coneH = cone ? Math.round(R2 * 1.9) + 1 : 0;
    const banH = o.banner ? Math.round(8 * k4) : 0, braH = o.brazier ? Math.round(5 * k4) : 0;
    const w = 2 * R2 + 3 + (o.banner ? Math.round(5 * k4) : 0), hgt = wh + parH + mH + coneH + ry2 * 2 + ry + 4 + banH + braH;
    const cx = R2 + 1, foot = hgt - 1, s = sprite(w, hgt, cx, foot);
    const put = (i, j, ramp, t, lk) => { if (j >= 0 && j < hgt && i >= 0 && i < w) sset(s, i, j, rp(ramp, t), lk ?? clamp(t)); };
    const cH = Math.max(2, Math.round(3 * k4)), bw = Math.max(3, Math.round(4 * k4));
    const sideT = (x, rad) => { const nx = x / (rad + 0.5); return (lw ? -nx : nx); };
    const bodyTop = (x) => foot - Math.round(ry * Math.sqrt(Math.max(0, 1 - (x / (r + 0.5)) ** 2))) - wh;
    const sc = Math.round(wh * 0.64), slitZ = [Math.round(wh * 0.22), Math.round(wh * 0.72)].filter((z) => z + 3 * k4 < wh - 1);
    // the body
    for (let x = -r; x <= r; x++) {
      const f = Math.sqrt(Math.max(0, 1 - (x / (r + 0.5)) ** 2)), yb = foot - Math.round(ry * f), sd = sideT(x, r);
      for (let z = 0; z < wh; z++) {
        const row = Math.floor(z / cH), j = yb - z;
        let t = 0.46 + 0.3 * sd - (Math.abs(x) >= r - Math.max(0, Math.round(k4 * 0.5)) ? 0.08 : 0);
        if (z % cH === 0 && z > 0) t -= 0.1;
        else if (((x + r + (row & 1) * (bw >> 1)) % bw) === 0) t -= 0.07;
        else if (h2(Math.floor((x + r + (row & 1) * (bw >> 1)) / bw), row, 951 + (o.seed || 0)) < 0.2) t += 0.06;
        if (z === sc) t = 0.72 + 0.18 * sd; else if (z === sc - 1) t -= 0.14;       // the string course
        let ramp = STONE;
        if (slitZ.some((zz) => z >= zz && z < zz + Math.max(2, Math.round(3 * k4))) && Math.abs(x) <= Math.max(0, Math.round(k4 * 0.5) - 1)) { t = 0.02; }
        else if (slitZ.some((zz) => z === zz - 1) && Math.abs(x) <= Math.round(k4)) t = 0.84;
        if (o.door && Math.abs(x) < Math.max(1.5, 1.6 * k4) && z < Math.round(5 * k4)) {
          const dz = Math.round(5 * k4) - z;
          if (dz <= 1 && Math.abs(x) < Math.max(1, 1.2 * k4)) { t = 0.86; } else { ramp = TIMB; t = (z % Math.max(2, Math.round(2 * k4)) === 0) ? 0.15 : (lw ? (x < 0 ? 0.55 : 0.35) : (x > 0 ? 0.55 : 0.35)); }
        }
        if (o.wet && z < Math.round(3 * k4)) { ramp = WET; t = z === 0 && h2(x, 1, 953) < 0.5 ? -1 : 0.3 + 0.4 * (sd > 0 ? 1 : 0) * (z / (3 * k4)); }
        else if (!o.door && z < Math.round(2 * k4) && h2(x, z, 955) < 0.25) { ramp = MOSS; t = 0.5; }
        if (t < 0) { sset(s, cx + x, j, FOAM, 0.9); continue; }
        put(cx + x, j, ramp, t);
      }
    }
    // the corbelled parapet, overhanging by c
    const p0 = foot - wh;                                         // the parapet's foot at the front middle
    for (let x = -R2; x <= R2; x++) {
      const f = Math.sqrt(Math.max(0, 1 - (x / (R2 + 0.5)) ** 2)), yb = p0 - Math.round(ry * f) + Math.round(ry - ry2 * f) * 0, sd = sideT(x, R2);
      const yF = p0 - Math.round(ry2 * f);
      for (let z = 0; z < parH; z++) {
        let t = 0.52 + 0.3 * sd;
        if (z === 0) t = (((x + R2) % Math.max(2, Math.round(2 * k4))) === 0) ? 0.06 : t - 0.24;     // the corbels and their shadows
        else if (z === parH - 1) t += 0.12;
        put(cx + x, yF - z, STONE, t);
      }
      // the merlons on the near edge
      if (Math.floor((x + R2) / Math.max(1, Math.round(1.5 * k4))) % 2 === 0) for (let z = 0; z < mH; z++) put(cx + x, yF - parH - z, STONE, z === mH - 1 ? 0.9 : 0.55 + 0.3 * sd);
    }
    const pTop = p0 - parH;                                       // the parapet's top ellipse centre row (front)
    if (cone) {
      const base = pTop - ry2 - 1;                                // the cone's base (the ellipse's middle)
      for (let k = 0; k <= coneH; k++) {
        const hw2 = Math.round(R2 * (1 - k / coneH)), j = base + Math.round(ry2 * 0.6) - k;
        for (let x = -hw2; x <= hw2; x++) {
          const sd = hw2 ? (lw ? -x : x) / (hw2 + 0.5) : 0;
          let t = sd > 0.15 ? 0.66 : sd < -0.25 ? 0.28 : 0.46;
          if (k % Math.max(2, Math.round(2 * k4)) === 0) t -= 0.1;                        // the tile courses
          else if (((x + (Math.floor(k / Math.max(2, Math.round(2 * k4))) & 1) * 2) % Math.max(2, Math.round(2 * k4)) === 0)) t -= 0.05;
          if (Math.abs(sd - 0.15) < 1 / (hw2 + 1) && k > 1) t = 0.86;                      // the lit ridge line
          put(cx + x, j, ROOFB, t);
        }
      }
      if (o.banner) {
        const tip = base + Math.round(ry2 * 0.6) - coneH;
        for (let k = 1; k <= banH; k++) sset(s, cx, tip - k, TIMB[1], 0.3);
        const fh = Math.max(2, Math.round(3 * k4)), fw = Math.max(3, Math.round(5 * k4));
        for (let a = 0; a < fw; a++) for (let b = 0; b < fh; b++) sset(s, cx + 1 + a, tip - banH + 1 + b + (a > fw * 0.6 ? 1 : 0), b === 0 ? mix(o.banner, [255, 255, 255], 0.3) : b === fh - 1 ? mix(o.banner, [0, 0, 0], 0.35) : o.banner, 0.7);
      }
    } else {
      // a flat fighting top: the walk inside the parapet, merlons round its far edge, a brazier in the middle
      const mid = pTop - ry2;
      for (let x = -R2 + 1; x <= R2 - 1; x++) {
        const f = Math.sqrt(Math.max(0, 1 - (x / (R2 + 0.5)) ** 2)), h0 = Math.round(ry2 * f);
        for (let j = mid - h0; j <= mid + h0 - 1; j++) put(cx + x, j, STONE, ((x + j) % 3 === 0) ? 0.66 : 0.76);
        if (Math.floor((x + R2) / Math.max(1, Math.round(1.5 * k4))) % 2 === 1) for (let z = 1; z <= mH; z++) put(cx + x, mid - h0 - z, STONE, 0.62);
      }
      if (o.brazier) {
        const bw2 = Math.max(1, Math.round(1.6 * k4)), by = mid - Math.round(k4);
        for (let x = -bw2; x <= bw2; x++) { put(cx + x, by, IRON, 0.5); if (Math.abs(x) < bw2) put(cx + x, by + 1, IRON, 0.2); }
        for (let k = 1; k <= braH - 1; k++) for (let x = -bw2 + 1; x <= bw2 - 1; x++) {
          const fl = bw2 * (1 - k / braH);
          if (Math.abs(x) > fl + 0.3 || h2(x, k, 961) < 0.15) continue;
          sset(s, cx + x, by - k, FIRE[clamp(Math.floor(3.2 - (k / braH) * 3 - Math.abs(x) / (bw2 + 1)), 0, 3)], 1);
        }
      }
      if (o.banner) {
        const tip = mid - Math.round(ry2 * 0.4);
        for (let k = 1; k <= banH; k++) sset(s, cx + R2 - 1, tip - k, TIMB[1], 0.3);
        const fh = Math.max(2, Math.round(3 * k4)), fw = Math.max(3, Math.round(5 * k4));
        for (let a = 0; a < fw; a++) for (let b = 0; b < fh; b++) sset(s, cx + R2 + a, tip - banH + 1 + b + (a > fw * 0.6 ? 1 : 0), b === 0 ? mix(o.banner, [255, 255, 255], 0.3) : b === fh - 1 ? mix(o.banner, [0, 0, 0], 0.35) : o.banner, 0.7);
      }
    }
    return s;
  });
}

// ---------------------------------------------------------------- the shut gatehouse
// Drawn in model px (4 px a unit) and sampled at the bake's scale, so its stones resolve at 16 px.
// o: { banner: rgb, torches }
export function gatehouse(k4, lw, o = {}) {
  return cached(`msn:gh:${k4}:${lw ? 1 : 0}:${o.banner ? o.banner.join(",") : 0}`, () => {
    const MW = 34, TW = 9, TH = 32, BH = 25, TOP = 14, MH = TOP + TH + 3;   // model px
    const w = Math.round(MW * k4), h = Math.round(MH * k4), s = sprite(w, h, Math.round(MW / 2 * k4), h - 1);
    const q = 1 / k4, line = (v, p) => ((v % p) + p) % p < q;
    const footM = MH - 1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const mx = (i + 0.5) / k4, my = (j + 0.5) / k4, z = footM + 1 - my;      // z: model px above the foot
      const inTowerL = mx < TW, inTowerR = mx >= MW - TW, inTower = inTowerL || inTowerR;
      const top = inTower ? TH : BH;
      let ramp = STONE, t = null;
      if (z >= 0 && z < top) {
        const tx0 = inTowerL ? 0 : inTowerR ? MW - TW : TW, tx1 = inTowerL ? TW : inTowerR ? MW : MW - TW, lx = mx - tx0;
        const litEdge = lw ? lx < 1.5 : (tx1 - mx) < 1.5, darkEdge = lw ? (tx1 - mx) < 1.5 : lx < 1.5;
        t = inTower ? (litEdge ? 0.78 : darkEdge ? 0.26 : 0.5) : 0.44;
        const row = Math.floor(z / 3);
        if (line(z, 3)) t -= 0.1;
        else if (line(mx + (row & 1) * 2.5, 5)) t -= 0.08;
        else if (h2(Math.floor((mx + (row & 1) * 2.5) / 5), row, 971) < 0.2) t += 0.06;
        if (inTower) {
          const c0 = tx0 + TW / 2;
          if (Math.abs(z - 21) < 0.6) t = 0.86; else if (Math.abs(z - 20) < 0.6) t -= 0.14;          // string course
          for (const zz of [9, 24]) { if (Math.abs(mx - c0) < 0.55 && z > zz && z < zz + 4) t = 0.02; if (Math.abs(mx - c0) < 1.4 && Math.abs(z - zz) < 0.55) t = 0.86; }
          if (z >= TH - 3) {                                                                        // the corbelled parapet
            if (z < TH - 2) t = (Math.floor(mx) % 2 === 0) ? 0.05 : t - 0.2;
            else t += 0.1;
          }
        } else {
          const ax = mx - MW / 2, archTop = 10 + Math.sqrt(Math.max(0, 25 - ax * ax));
          if (Math.abs(ax) < 5 && z < archTop) {
            // the shut leaves: planks, two iron bands with studs, the meeting seam
            ramp = TIMB;
            const band = Math.abs(z - 3.5) < 0.6 || Math.abs(z - 9.5) < 0.6;
            if (band) { ramp = IRON; t = (Math.floor(mx * 2) % 3 === 0) ? 0.9 : 0.4; }
            else if (Math.abs(ax) < 0.55) t = 0.08;
            else t = (line(mx, 1.5) ? 0.22 : (lw ? (ax < 0 ? 0.62 : 0.46) : (ax > 0 ? 0.62 : 0.46))) - (z > archTop - 1.2 ? 0.2 : 0);
          } else if (Math.abs(ax) < 6.6 && z < archTop + 1.6) {
            t = (Math.floor(Math.atan2(z - 10, ax) * 6) % 2 === 0) ? 0.86 : 0.7;                     // the voussoirs
          } else if (Math.abs(Math.abs(ax) - 5.8) < 0.5 && z < 10) t = 0.06;                          // the portcullis groove
          if (z >= BH - 4 && z < BH - 1.5) {                                                         // the machicolations
            const m = ((mx - TW) % 3 + 3) % 3;
            t = m < 1.2 ? 0.66 : z < BH - 3 ? 0.02 : 0.18;
          } else if (z >= BH - 1.5) t = 0.74;
          if (Math.abs(z - 18) < 0.55 && Math.abs(ax) < 1) t = 0.02;                                    // a slit over the arch
        }
        if (z < 1.2) t -= 0.12;
        if (z < 2 && !(Math.abs(mx - MW / 2) < 5) && h2(Math.floor(mx), Math.floor(z), 973) < 0.3) { ramp = MOSS; t = 0.5; }
      } else if (z >= top && z < top + 2.5) {
        // merlons on the parapets
        const per = inTower ? 3 : 3, m = (((mx + (inTower ? 0 : 1.5)) % per) + per) % per;
        if (m < 1.6) { t = z > top + 1.5 ? 0.9 : 0.56; }
      }
      if (t !== null) sset(s, i, j, rp(ramp, t), clamp(t));
    }
    // torches either side of the arch, the banner over the gate block
    const tz = 13, put = (mx, mz, c, lk) => { const i = Math.round(mx * k4), j = Math.round((footM + 1 - mz) * k4); for (let a = 0; a < Math.max(1, Math.round(k4)); a++) for (let b = 0; b < Math.max(1, Math.round(k4)); b++) sset(s, i + a, j + b, c, lk); };
    for (const tx of [MW / 2 - 8, MW / 2 + 7]) { put(tx, tz - 1, hx("#2a2228"), 0.3); put(tx, tz, FIRE[2], 1); put(tx, tz + 1, FIRE[3], 1); }
    if (o.banner) {
      const fx = MW / 2;
      for (let k = 0; k < TOP - 2; k++) put(fx, BH + 2 + k, TIMB[1], 0.3);
      for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) put(fx + 1 + a, BH + TOP - 1 - b - (a > 3 ? 1 : 0), b === 0 ? mix(o.banner, [255, 255, 255], 0.3) : b === 3 ? mix(o.banner, [0, 0, 0], 0.35) : o.banner, 0.7);
    }
    return s;
  });
}

export default { id: "crown-masonry" };
