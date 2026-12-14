// ============ THE WORLD MAP: Kingshold, the capital of the Crownlands (a place; the paint run, 2026-12-14) ============
// The look: concept/worldmap/style-crown-fix.js (a walled city packed with slate and tile roofs on the Aldwater's river
// island, a paved square and streets, the dark CITADEL on its rock; bridges to both banks, suburbs along the roads).
// Its recipes, never its positions: everything here is read from the world (the island's banks from W.waterAt, the
// march from W.marchSegs) and placed by world values only.
//
//   build    the island's shape (rays from its middle to the river), the curtain wall's line (the banks inset, cut into
//            straight runs), the citadel's rock, the streets (ways) and their bridges, the suburbs (houses
//            fronting the roads out, a croft behind each), the claims.
//   layer    (before "roads") the city's ground: cobbled lanes between the houses, the paved squares, the cathedral
//            close, the quays between the wall and the water, and the citadel's ROCK (raised in S.h, so the projection
//            stands it up as real relief; its faces painted per sample).
//   sprites  the wall (sites.wallRun) with drum towers, bastions, gatehouses and a water gate; the houses; the
//            cathedral; the citadel on the rock (dz = the rock's height); the mills on the outflow; the orchard.
//
// OUTSIDE THE KIT'S API (told to the lead in the report):
//   * bridges: three stone bridges pushed into W.bridges (roads.build keeps them and draws their decks).
//   * the citadel's rock raises S.h inside this place's own claim (the projection reads S.h after the layers).
import { R, hx, h2, vn, fbm, clamp, sstep, lerp, mix, LIFT, grade } from "../kit/core.js";
import { sprite, sset, cached, sunLeft } from "../kit/stamp.js";
import { tower, keep, gate, wallRun, emit, hidesStop, prop } from "../kit/sites.js";
import { houseSprite } from "../kit/settle.js";
import { onWay } from "../world.js";
import { roadRamp, roadHalf } from "../kit/roads.js";

const OWNER = "place:crown-kingshold";
const C0 = [758, 730];                      // a point inside the island (the rays start here)
const INSET = 2.6;                          // the wall stands this far in from the water's edge (the quay between)
// the citadel's rock (units; h its top over the ground): a broad, squarish crag in the north-east quarter (round 7,
// owner: "make the main castle bigger, it should be impressive"); its outline a superellipse, so its flat top holds the
// whole castle square
const ROCK = { x: 788, y: 712, rx: 20, ry: 13, h: 11 };
const CAST = { x: 788, y: 720 };            // the castle's front foot (the gate's sill), on the rock's top
const RAMP = { x0: 781.5, x1: 788 };        // the ramp up the rock's south face: its foot (west) .. its head at the gate
// the squares (polygons, squared to their streets): the citadel square before its gate (the Citadel Gate's stop stands
// in it), the market where the north street leaves the high street
const SQ = [[[779.2, 738.6], [793.6, 738.4], [795.2, 746.8], [777.6, 747.8]], [[745.4, 740.4], [757.8, 739.8], [757.8, 750.6], [745.2, 751.8]]];
const inSq = (x, y, pad = 0) => SQ.some((P) => inPoly(P, x, y) || (pad > 0 && polyD(P, x, y) < pad));
const CLOSE = { x0: 718.5, y0: 701, x1: 747.5, y1: 719 };   // the cathedral close (the north-west quarter)
const CATH = { x: 734, y: 715.5 };          // the cathedral's foot: the south transept's portal (the crossing 4.5 north)

// ---------- palettes (the patch's) ----------
const TILE = R("#3a1c18", "#5c2a20", "#80402c", "#a0583a", "#bc7450");
const SLATE = R("#22242e", "#33374a", "#474e64", "#5f687e", "#7a8498");
const LIME = R("#5a524a", "#80766a", "#a29682", "#c0b4a0", "#d8ceb8");
const STONE = R("#3c3a40", "#58565a", "#767270", "#958f88", "#b2aba0");
const TIMBER = R("#3a2a20", "#5a4232", "#7a5e48", "#a08468", "#c0a888");
const PAVE = R("#4e4844", "#68605a", "#827870", "#9c9184", "#b0a594");
const QUAY = R("#5a524a", "#80766a", "#a29682", "#c0b4a0", "#d8ceb8");
const ROCKC = R("#211c24", "#2c2630", "#3a323c", "#4a4048", "#5e5256", "#766a66");
const LAWN = R("#36421f", "#435026", "#535f2d", "#646f36", "#76803f");
const AUT = R("#4a2e16", "#7a4c18", "#a86e22", "#c8922e", "#e0b44a");
const ORCH = R("#2b4420", "#3a5a26", "#4c702e", "#5f8638", "#749a44");
const BANNER = hx("#2c4a9a");
const rp = (ramp, t) => ramp[clamp(Math.round(t * (ramp.length - 1)), 0, ramp.length - 1)];

// ---------- geometry helpers ----------
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
const polyD = (P, x, y) => { let d = 1e9; for (let i = 0; i < P.length; i++) d = Math.min(d, segD(x, y, P[i], P[(i + 1) % P.length])); return d; };
// signed distance to a closed polygon: > 0 inside
const sdPoly = (P, x, y) => (inPoly(P, x, y) ? 1 : -1) * polyD(P, x, y);
function dp(pts, tol) {          // Douglas-Peucker on an open polyline
  if (pts.length < 3) return pts.slice();
  let best = -1, bi = 0; for (let i = 1; i < pts.length - 1; i++) { const d = segD(pts[i][0], pts[i][1], pts[0], pts[pts.length - 1]); if (d > best) { best = d; bi = i; } }
  if (best <= tol) return [pts[0], pts[pts.length - 1]];
  const a = dp(pts.slice(0, bi + 1), tol), b = dp(pts.slice(bi), tol); return [...a.slice(0, -1), ...b];
}
// the rock: 0 off it .. 1 on its flat top (a little ragged at the rim, by world noise)
function rockF(x, y) {
  const u = Math.abs(x - ROCK.x) / ROCK.rx, v = Math.abs(y - ROCK.y) / ROCK.ry;
  if (u > 1.2 || v > 1.2) return 0;
  const d = Math.pow(u ** 4 + v ** 4, 0.25) + (fbm(x / 2.2, y / 2.2, 913, 2) - 0.5) * 0.12;
  return sstep(1.0, 0.82, d);
}
const rockH = (x, y) => ROCK.h * rockF(x, y);
// would the rock stand in front of something whose foot is at (x, y)? (its projected top hides what is behind it)
function behindRock(x, y) {
  for (let t = 0; t <= 16; t += 0.5) if (rockH(x, y + t) * LIFT > t + 0.4) return true;
  return false;
}

// ---------- build ----------
let G = null;            // the plan (one world a page)
export function build(W, M) {
  // the island: rays from C0 to the river
  const N = 120, tb = [];
  for (let n = 0; n < N; n++) {
    const a = (n / N) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); let t = 4;
    while (t < 75 && W.waterAt(C0[0] + ca * t, C0[1] + sa * t) !== "river") t += 0.2;
    tb.push(t);
  }
  const sm = tb.map((_, n) => { let s = 0; for (let k = -3; k <= 3; k++) s += tb[(n + k + N) % N]; return s / 7; });
  const ray = (n, r) => { const a = (n / N) * Math.PI * 2; return [C0[0] + Math.cos(a) * r, C0[1] + Math.sin(a) * r]; };
  const bank = tb.map((t, n) => ray(n, t));
  const isle = tb.map((t, n) => ray(n, t + 0.6));                    // the claim: the island to the water's middle
  const ring = sm.map((t, n) => ray(n, Math.min(t, tb[n]) - INSET));
  // straight runs: Douglas-Peucker round the ring (a coarse tolerance, so the wall reads as runs between towers,
  // never an oval), then any run under 6 units folded into its neighbour
  let wall = dp([...ring, ring[0]], 2.4).slice(0, -1);
  for (let it = 0; it < 8; it++) {
    let short = -1, sl = 6;
    for (let i = 0; i < wall.length; i++) { const p = wall[i], q = wall[(i + 1) % wall.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < sl) { sl = l; short = i; } }
    if (short < 0) break;
    const p = wall[short], q = wall[(short + 1) % wall.length];
    wall[short] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; wall.splice((short + 1) % wall.length, 1);
  }
  // the bastions: the sharpest turns, four of them
  const turn = wall.map((b, i) => { const a = wall[(i - 1 + wall.length) % wall.length], c = wall[(i + 1) % wall.length];
    const a1 = Math.atan2(b[1] - a[1], b[0] - a[0]), a2 = Math.atan2(c[1] - b[1], c[0] - b[0]); return Math.abs(((a2 - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); });
  const bi4 = turn.map((t, i) => [t, i]).sort((a, b) => b[0] - a[0]).slice(0, 4).map((q) => q[1]);
  // each bastion's corner thrust out toward the water (a salient), never closer than 1 unit to it
  for (const i of bi4) {
    const p = wall[i], dx = p[0] - C0[0], dy = p[1] - C0[1], l = Math.hypot(dx, dy) || 1;
    let push = 1.6; while (push > 0 && W.waterAt(p[0] + dx / l * (push + 1.0), p[1] + dy / l * (push + 1.0))) push -= 0.2;
    wall[i] = [p[0] + dx / l * Math.max(0, push), p[1] + dy / l * Math.max(0, push)];
  }
  const bast = bi4.map((i) => wall[i]);


  // the streets (ways). Each crossing runs STRAIGHT over the water (the deck is the street continued).
  const ways = [];
  const addW = (pts, kind, hw) => { M.addWay(W, { pts, kind, hw, owner: OWNER }); ways.push({ pts, kind, hw }); };
  // a point on the march (snapped from a guess near it)
  const onM = (x, y) => { const q = W.roadIx.near(x, y, 8); if (!q) return [x, y]; const s = q.s; return [s.ax + q.t * (s.bx - s.ax), s.ay + q.t * (s.by - s.ay)]; };
  const mN = onM(751.5, 753), mS = onM(766, 749);
  addW([[mN[0], mN[1] - 1], [751.2, 735], [750.6, 712], [750.5, 704], [750.5, 683]], "street", 0.9);          // the north street, its bridge
  addW([[750.5, 683], [751.6, 676], [754, 667], [757.5, 655]], "road", 1.0);                                   // the north road
  addW([[788.5, 744.4], [798, 745.2], [819, 745.2]], "street", 0.9);                                          // the east street, its bridge
  addW([[819, 745.2], [828, 743.4], [838, 739.2], [850, 733]], "road", 1.0);                                  // the east road
  addW([[mS[0], mS[1] + 1], [766, 757], [766.2, 777]], "street", 0.85);                                       // the south street, its bridge
  addW([[766.2, 777], [767, 786], [766.4, 797]], "road", 1.0);                                                // the south road
  // the cross street, from the water gate on the west run (its stair down to the quay) to the citadel's rock
  let wgx = 713; while (wgx > 690 && sdPoly(wall, wgx, 727.5) > -1.3) wgx -= 0.2;
  addW([[wgx, 727.5], [730, 726.2], [750.7, 724.6], [776, 725.6]], "street", 0.7);
  const wgate = [wgx, 727.5];
  addW([[786.2, 741.6], [784.6, 733], [RAMP.x0, 726.2]], "street", 0.7);                                     // the citadel's approach, to the ramp's foot
  addW([[mN[0] - 11, mN[1] + 0.8], [739, 734], [741, 726]], "street", 0.5);                                  // the back streets
  addW([[mS[0] + 6, mS[1] - 2], [776, 738], [778.5, 731.5]], "street", 0.5);
  addW([[730.5, 726], [728.5, 738], [731.2, 754.8]], "street", 0.5);
  addW([[750.6, 712], [760, 710.5], [766, 711]], "street", 0.5);
  // (round 7) the bigger city's outer quarters: a lane down the west quarter, one across the south-east
  addW([[714, 727.4], [713.4, 741], [716, 755]], "street", 0.5);
  addW([[768, 757], [790, 757.5], [806, 755.5]], "street", 0.5);

  // bridges where the streets meet the river
  const recs = [];
  const cross = (p, ang, hw, river) => {
    const dx = Math.cos(ang), dy = Math.sin(ang), wet = (x, y) => W.waterAt(x, y) === "river";
    let s0 = -1, s1 = -1;
    let any = false;
    for (let t = -14; t <= 14; t += 0.2) { if (wet(p[0] + dx * t, p[1] + dy * t)) { if (!any) s0 = t; any = true; s1 = t; } }
    if (!any) return;
    const span = s1 - s0 + 0.2, cx = p[0] + dx * (s0 + s1) / 2, cy = p[1] + dy * (s0 + s1) / 2, half = span / 2 + 1.6;
    const rec = { kind: "bridge", hw, ch: "area", x: cx, y: cy, ang, span, len: half * 2, rw: span, mat: "stone", river,
      ax: cx - dx * half, ay: cy - dy * half, bx: cx + dx * half, by: cy + dy * half };
    rec.za = W.heightAt(rec.ax, rec.ay); rec.zb = W.heightAt(rec.bx, rec.by);
    recs.push(rec);
  };
  cross([750.5, 693.5], -Math.PI / 2, 0.9, "The Aldwater");
  cross([808.5, 745.2], 0, 0.9, "Kingshold's east arm");
  cross([766.1, 767.5], Math.PI / 2, 0.85, "The Aldwater");
  (W.bridges ||= []).push(...recs);          // roads.build keeps records added before it (lead fix 5e4240f0)

  // no wall corner (so no corner tower) where a street or the march passes the wall: the gate stands there alone
  const crossAt = [];
  for (const w of ways) for (let i = 0; i + 1 < w.pts.length; i++) for (let t = 0; t <= 1; t += 0.05) { const x = w.pts[i][0] + (w.pts[i + 1][0] - w.pts[i][0]) * t, y = w.pts[i][1] + (w.pts[i + 1][1] - w.pts[i][1]) * t; if (Math.abs(sdPoly(wall, x, y)) < 0.3) crossAt.push([x, y]); }
  for (let a = 0; a < 200; a++) { const q = W.roadIx.near(C0[0] + Math.cos(a / 200 * 6.283) * 40, C0[1] + Math.sin(a / 200 * 6.283) * 36, 30); if (q) { const x = q.s.ax + q.t * (q.s.bx - q.s.ax), y = q.s.ay + q.t * (q.s.by - q.s.ay); if (Math.abs(sdPoly(wall, x, y)) < 0.4) crossAt.push([x, y]); } }
  for (let i = wall.length - 1; i >= 0; i--) if (wall.length > 6 && crossAt.some((c) => Math.hypot(c[0] - wall[i][0], c[1] - wall[i][1]) < 4.5)) { if (bast.includes(wall[i])) bast.splice(bast.indexOf(wall[i]), 1); wall.splice(i, 1); }
  // claims: the island (no trees, no fields, no settle), and the suburbs' ground along the roads out
  M.claim(W, { pts: isle, noTrees: true }, OWNER);
  const corridor = (pts, w) => { const L = [], Rr = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); Rr.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); } return [...L, ...Rr.reverse()]; };
  const subN = [[750.5, 683], [751.6, 676], [754, 667], [757.5, 655]], subE = [[819, 745.2], [828, 743.4], [838, 739.2], [850, 733]], subS = [[766.2, 777], [767, 786], [766.4, 797]];
  for (const p of [subN, subE, subS]) M.claim(W, { pts: corridor(p, 13), noTrees: true }, OWNER);
  // the march south of the city's bridge (a suburb at the bridge's foot): its points, snapped
  const subM = [onM(722.5, 768.5), onM(718.6, 776), onM(715.6, 784), onM(713.6, 792)];
  M.claim(W, { pts: corridor(subM, 11), noTrees: true }, OWNER);
  // the suburbs' streets: [points, which sides (+1 the street's left as it runs, -1 its right), half-width, seed]
  const subs = [[subN, [1, -1], 1.0, 4101], [subE, [1, -1], 1.0, 4102], [subS, [-1], 1.0, 4103], [subM, [1, -1], 1.5, 4104]];
  G = { isle, bank, wall, bast, crossAt, ways, recs, subs, wgate, bb: [Math.min(...isle.map((p) => p[0])) - 1, Math.min(...isle.map((p) => p[1])) - 1, Math.max(...isle.map((p) => p[0])) + 1, Math.max(...isle.map((p) => p[1])) + 1] };
  W.kingshold = G;
  // the squares are paved as one with the streets running in (roads.js skips W.paved ground)
  (W.paved ||= []).push((x, y) => inSq(x, y));
}

// ---------- the layer: the city's ground, the quays, the rock ----------
function layer(S, W) {
  if (!G) return;
  suburbLayer(S, W);
  const { px, gw, gh } = S, b = G.bb;
  const i0 = Math.max(0, Math.floor((b[0] - S.xs(0)) * px)), i1 = Math.min(gw - 1, Math.ceil((b[2] - S.xs(0)) * px));
  const j0 = Math.max(0, Math.floor((b[1] - S.ys(0)) * px)), j1 = Math.min(gh - 1, Math.ceil((b[3] - S.ys(0)) * px));
  if (i0 > i1 || j0 > j1) return;
  const L = S.sun.L;
  for (let j = j0; j <= j1; j++) {
    const y = S.ys(j);
    for (let i = i0; i <= i1; i++) {
      const x = S.xs(i), k = j * gw + i;
      if (S.kind[k] !== 0 || !inPoly(G.isle, x, y)) continue;
      const sd = sdPoly(G.wall, x, y), lt = (S.light[k] || 0.6) - 0.6;
      const ax = Math.floor(x * 4), ay = Math.floor(y * 4);
      let c, t;
      const rf = rockF(x, y);
      if (rf > 0.002) {
          // the citadel's rock: raised; its faces lit by their slope, strata, the flat top paved
          const e = 0.25, hx0 = rockH(x - e, y), hx1 = rockH(x + e, y), hy0 = rockH(x, y - e), hy1 = rockH(x, y + e);
          const nx = -(hx1 - hx0) / (2 * e), ny = -(hy1 - hy0) / (2 * e), nl = Math.hypot(nx, ny, 1);
          S.h[k] += ROCK.h * rf;
          if (rf > 0.985) { t = 0.42 + lt * 0.3 + ((ax % 6 === 0 || ay % 4 === 0) ? -0.1 : 0); c = rp(STONE, t); }
          else {
            const li = clamp(0.3 + 0.7 * (nx * L[0] + ny * L[1] + L[2]) / nl);
            const strata = ((Math.floor(rf * 9 + vn(x * 1.5, y, 917) * 0.8)) % 2) ? -0.08 : 0, crack = h2(ax, ay >> 2, 919) < 0.08 ? -0.15 : 0;
            // (round 3, owner: "more detail") the face in ledges: each band's top lit, a crack now and then down it
            const band = rf * 4 + (vn(x * 0.9, y, 917) - 0.5) * 0.9, bf = band - Math.floor(band);
            const ledge = bf > 0.86 ? 0.16 : bf < 0.12 ? -0.08 : 0;
            const crk = (h2(Math.floor(x * 2), Math.floor(band), 919) < 0.1 && bf > 0.2) ? -0.18 : 0;
            t = 0.34 + 0.62 * li + ledge + crk + (vn(x * 3, y * 3, 921) - 0.5) * 0.08;
            c = rp(ROCKC, t);
            if (rf > 0.93) { t = 0.78 + lt * 0.2; c = rp(ROCKC, t); }                  // the lit lip under the castle's footing
            if (rf < 0.14) {                                                          // the foot: scree and tufts of grass
              const g = h2(ax, ay, 923);
              if (g < 0.3) { t = 0.35 + h2(ax, ay, 924) * 0.45; c = rp(STONE, t); }
              else if (g > 0.62) { t = 0.45 + lt * 0.3 + (g > 0.85 ? 0.15 : 0); c = rp(LAWN, t); }
            }
            // the ramp: a paved way cut slantwise up the south face, from the square's street to the castle gate,
            // a low parapet on its outer (south) edge
            if (y > ROCK.y + 4) {
              const rx = lerp(RAMP.x0, RAMP.x1, clamp(rf)), dd = x - rx;
              if (Math.abs(dd) < 1.15) {
                t = 0.62 + lt * 0.3 - (Math.abs(dd) > 0.8 ? 0.22 : 0) + (((ax + ay) % 3 === 0) ? -0.06 : 0);
                c = rp(PAVE, t);
              } else if (Math.abs(dd) < 1.5) { t = 0.25; c = rp(STONE, t); }
            }
          }
      } else if (sd < -0.7) {
        // outside the wall: the bank's grass, and a quay of dressed stone along the water by the gates
        const dw = polyD(G.isle, x, y);
        if (dw > 1.4 + (vn(x / 3, y / 3, 933) - 0.5) * 0.6) continue;
        t = 0.42 + lt * 0.4 + ((ay % 3 === 0) ? -0.1 : 0) + (((ax + (ay >> 1) * 3) % 7 === 0) ? -0.08 : 0) - sstep(-1.6, -3.2, sd) * 0.15;
        c = rp(QUAY, t);
      } else if (sd < 0.6) {
        t = 0.3; c = rp(PAVE, t);                 // the wall's foot (the wall sprite stands on it)
      } else {
        {
          if (inSq(x, y)) {
            // a square (painted r3 note 2): the streets' own setts carried across it, so every street that runs in
            // meets it as ONE surface (roads.js leaves W.paved ground to us); the same pattern, art px and shade
            const rpv = roadRamp(S.region[k], "street"), n = rpv.length, sh = S.shade[k] ? -1 : 0;
            const AX = S.AX + i - 1, AY = S.AY + j - 1, at = (q) => rpv[clamp(q + sh, 0, n - 1)];
            let cc;
            if (px < 3) cc = rpv[S.shade[k] ? 1 : 2];
            else { const row = AY >> 1, lx = (AX + (row & 1) * 2) & 3, cell = h2((AX + (row & 1) * 2) >> 2, row, 71); cc = ((AY & 1) && lx === 3) ? at(1) : at(cell > 0.7 ? 3 : 2); }
            // its kerb only where the square meets what is not road (the lit north-west side, the shaded south-east)
            const e = Math.max(0.3, 1.05 / px);
            if (px >= 3 && SQ.some((Q) => inPoly(Q, x, y) && polyD(Q, x, y) < e)) {
              for (const [dx, dy, lit] of [[-e, 0, 1], [0, -e, 1], [e, 0, 0], [0, e, 0]]) {
                const qx = x + dx, qy = y + dy;
                if (!inSq(qx, qy) && !onWay(W, qx, qy, 0)) { cc = lit ? rpv[n - 1] : rpv[0]; break; }
              }
            }
            S.rgb[k * 3] = cc[0]; S.rgb[k * 3 + 1] = cc[1]; S.rgb[k * 3 + 2] = cc[2];
            continue;
          } else if (x > CLOSE.x0 && x < CLOSE.x1 && y > CLOSE.y0 && y < CLOSE.y1) {
            // the cathedral close: a lawn, a gravel walk round it
            const edge = Math.min(x - CLOSE.x0, CLOSE.x1 - x, y - CLOSE.y0, CLOSE.y1 - y);
            if (edge < 0.8) { t = 0.55 + lt * 0.3; c = rp(PAVE, t); }
            else { t = 0.5 + lt * 0.4 + (vn(x * 2, y * 2, 927) - 0.5) * 0.25; c = rp(LAWN, t); }
          } else {
            // the town's lanes and yards between the houses: dark cobbles, a little trodden earth
            t = 0.32 + lt * 0.3 + (h2(ax >> 1, ay >> 1, 929) - 0.5) * 0.18 + (((ax + ay) & 3) === 0 ? -0.06 : 0);
            c = rp(PAVE, t);
            if (vn(x / 3, y / 3, 931) > 0.72) c = mix(c, [86, 70, 50], 0.35);
          }
        }
      }
      c = grade(c, clamp(t), S.sun);
      S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2];
    }
  }
}

// the suburbs' ground: a trodden toft before each house, its croft behind (garden rows, orchard grass, kale, a paddock)
// edged with a hedge
const SOIL = R("#3a2a1c", "#4e3a26", "#634c32", "#7a6040"), KALE = R("#2a3c2c", "#365038", "#446444", "#557852");
const GRAZE = R("#3e4a24", "#4c5a2a", "#5c6a32", "#6c7a3a", "#7e8a44"), HEDGE = R("#1e2616", "#2a3420", "#36452a"), TOFT = R("#4e4232", "#66573f", "#7e6e50", "#958562");
function suburbLayer(S, W) {
  const sub = suburbPlan(W), { px, gw, gh } = S;
  if (!sub.bb) { let b = [1e9, 1e9, -1e9, -1e9]; for (const c of sub.crofts) for (const [u, v] of [[c.u0, c.toft], [c.u1, c.toft], [c.u0, c.v1], [c.u1, c.v1]]) { const x = c.ox + c.ux * u + c.nx * v, y = c.oy + c.uy * u + c.ny * v; b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; } sub.bb = b; }
  const b = sub.bb;
  const i0 = Math.max(0, Math.floor((b[0] - S.xs(0)) * px)), i1 = Math.min(gw - 1, Math.ceil((b[2] - S.xs(0)) * px));
  const j0 = Math.max(0, Math.floor((b[1] - S.ys(0)) * px)), j1 = Math.min(gh - 1, Math.ceil((b[3] - S.ys(0)) * px));
  if (i0 > i1 || j0 > j1) return;
  for (let j = j0; j <= j1; j++) {
    const y = S.ys(j);
    for (let i = i0; i <= i1; i++) {
      const x = S.xs(i), k = j * gw + i;
      if (S.kind[k] !== 0) continue;
      let hit = null, cc = null;
      for (const c of sub.crofts) { const dx = x - c.ox, dy = y - c.oy, u = dx * c.ux + dy * c.uy, v = dx * c.nx + dy * c.ny; if (u >= c.u0 && u <= c.u1 && v >= c.toft && v <= c.v1) { hit = [u, v]; cc = c; break; } }
      if (!hit) continue;
      const [u, v] = hit, lt = (S.light[k] || 0.6) - 0.6, ax = Math.floor(x * 4), ay = Math.floor(y * 4);
      let c, t;
      if (v < cc.v0) { t = 0.45 + lt * 0.3 + (h2(ax, ay, 981) - 0.5) * 0.15; c = rp(TOFT, t); }
      else if (u - cc.u0 < 0.45 || cc.u1 - u < 0.45 || cc.v1 - v < 0.45) { t = 0.4 + lt * 0.3 + (h2(ax >> 1, ay >> 1, 983) - 0.5) * 0.3; c = rp(HEDGE, t); }
      else if (cc.kind === 0) { const row = Math.floor(v * 4 / 1.5) % 2 === 0; t = 0.45 + lt * 0.3; c = row ? rp(KALE, t + 0.1) : rp(SOIL, t); }
      else if (cc.kind === 2) { const row = Math.floor(u * 4 / 1.5) % 2 === 0; t = 0.45 + lt * 0.3; c = row ? rp(SOIL, t - 0.05) : rp(GRAZE, t + 0.15); }
      else { t = 0.5 + lt * 0.35 + (vn(x * 2, y * 2, 985) - 0.5) * 0.2; c = rp(GRAZE, t); }
      c = grade(c, clamp(t), S.sun);
      S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2];
    }
  }
}

// ---------- sprites ----------
// darken a sprite to the citadel's dark stone (the banner kept); cached per sprite
const DARK = new WeakMap();
function darken(s) {
  let o = DARK.get(s); if (o) return o;
  o = sprite(s.w, s.h, s.ox, s.oy);
  for (let n = 0; n < s.c.length; n++) {
    const c = s.c[n]; if (!c) continue;
    const blueish = c[2] > c[0] + 40 && c[2] > 120;               // the banner
    o.c[n] = blueish ? mix(c, [30, 34, 52], 0.25) : [c[0] * 0.46 + 8, c[1] * 0.46 + 8, c[2] * 0.5 + 16]; o.lk[n] = s.lk[n];
  }
  for (const k of ["noInk", "raw", "ink"]) if (s[k] !== undefined) o[k] = s[k];
  DARK.set(s, o); return o;
}
function treeSprite(ramp, seed, sun) {
  return cached(`kh:tr:${seed & 3}:${sun.id}:${ramp === AUT ? 1 : 0}`, () => {
    const r = 2, w = 5, s = sprite(w, 7, 2, 6), west = sunLeft(sun);
    for (let j = 0; j <= 4; j++) for (let i = 0; i < w; i++) {
      if (Math.hypot(i - r, j - r) > r + 0.45) continue;
      const l = (west ? r - i : i - r) * 0.22 + (r - j) * 0.18 + (h2(seed & 3, i * 7 + j, 951) - 0.5) * 0.25;
      sset(s, i, j, rp(ramp, 0.5 + l), clamp(0.5 + l));
    }
    sset(s, 2, 5, TIMBER[0], 0.3); sset(s, 2, 6, TIMBER[0], 0.3);
    return s;
  });
}
// a market stall: a striped awning on two posts, a table under it
function stallSprite(v) {
  return cached(`kh:stall:${v}`, () => {
    const s = sprite(6, 6, 3, 5), A = [[hx("#a83a2a"), hx("#e0d0b0")], [hx("#2c4a9a"), hx("#e0d0b0")], [hx("#4e7a2e"), hx("#d8c890")]][v];
    for (let i = 0; i < 6; i++) { sset(s, i, 0, A[i & 1][0] ? A[i & 1] : A[0], 0.8); sset(s, i, 1, A[i & 1], 0.55); }
    for (let j = 2; j < 6; j++) { sset(s, 0, j, TIMBER[1], 0.4); sset(s, 5, j, TIMBER[1], 0.4); }
    for (let i = 1; i < 5; i++) { sset(s, i, 3, TIMBER[3], 0.7); sset(s, i, 4, TIMBER[1], 0.3); }
    sset(s, 2, 2, hx("#c8a040"), 0.7); sset(s, 3, 2, hx("#8a5a3a"), 0.6);
    return s;
  });
}
// a mill's wheel (a dark spoked ring standing in the race)
function wheelSprite() {
  return cached("kh:wheel", () => {
    const s = sprite(9, 9, 4, 8);
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) {
      const d = Math.hypot(i - 4, j - 4);
      if (d > 4.3) continue;
      const rim = d > 3.2, spoke = (i === 4 || j === 4 || i === j || i + j === 8) && d < 3.3;
      if (rim) sset(s, i, j, rp(TIMBER, (i + j) % 2 ? 0.25 : 0.45), 0.4);
      else if (spoke) sset(s, i, j, rp(TIMBER, 0.35), 0.4);
    }
    sset(s, 4, 4, STONE[1], 0.3);
    return s;
  });
}
function houseLook(x, y) {
  const r = (n) => h2(Math.round(x * 8), Math.round(y * 8), 940 + n);
  const gable = r(1) < 0.24;
  return { w: gable ? 7 + Math.floor(r(2) * 2) : 8 + Math.floor(r(2) * 4), d: gable ? 6 : 4 + Math.floor(r(3) * 2), wh: 4 + Math.floor(r(4) * 2.2),
    roof: r(5) < 0.55 ? 0 : 1, wall: r(6) < 0.5 ? 0 : r(6) < 0.75 ? 1 : 2, gable, chim: r(7) < 0.3 };
}
const ROOFS = [TILE, SLATE], WALLS = [LIME, TIMBER, STONE];
function cityHouse(lk, sun) {
  return cached(`kh:h:${lk.w}:${lk.d}:${lk.wh}:${lk.roof}:${lk.wall}:${lk.gable ? 1 : 0}:${lk.chim ? 1 : 0}:${sun.id}`,
    () => houseSprite({ w: lk.w, d: lk.d, wh: lk.wh, roof: ROOFS[lk.roof], wall: WALLS[lk.wall], gable: lk.gable, chim: lk.chim }, sun));
}

// the houses: a jittered lattice on world cells, kept where the city has room (computed once a world, on first use)
function cityPlan(W) {
  if (G.houses) return G.houses;
  const out = [], DX = 2.45, DY = 2.3;
  const b = G.bb;
  for (let cj = Math.floor(b[1] / DY); cj <= Math.ceil(b[3] / DY); cj++) for (let ci = Math.floor(b[0] / DX) - 1; ci <= Math.ceil(b[2] / DX); ci++) {
    const x = (ci + (cj & 1) * 0.45) * DX + (h2(ci, cj, 961) - 0.5) * 0.5, y = cj * DY + (h2(ci, cj, 963) - 0.5) * 0.35;
    if (sdPoly(G.wall, x, y) < 1.9) continue;
    if (h2(ci, cj, 965) < 0.03) continue;
    if (rockF(x, y) > 0 || Math.hypot((x - ROCK.x) / (ROCK.rx + 1.8), (y - ROCK.y) / (ROCK.ry + 1.2)) < 1 || behindRock(x, y)) continue;
    if (inSq(x, y, 1.1)) continue;
    if (x > CLOSE.x0 - 1 && x < CLOSE.x1 + 1 && y > CLOSE.y0 - 0.6 && y < CLOSE.y1 + 1.6) continue;
    if (onWay(W, x, y, 1.0)) continue;
    const lk = houseLook(x, y);
    if (hidesStop(W, x, y, lk.d + lk.wh + 6, lk.w + 2)) continue;
    out.push({ x, y, lk });
  }
  return (G.houses = out);
}

// the suburbs (computed once a world, on first use, when every way is known): houses fronting each road out, a toft
// before each and a croft behind it (garden, orchard, kale, paddock) back to a hedge; a gap now and then for a yard
function suburbPlan(W) {
  if (G.sub) return G.sub;
  const houses = [], crofts = [], trees = [];
  for (const [pts, sides, hw, seed] of G.subs) {
    const acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = acc[acc.length - 1];
    const at = (s) => { let i = 1; while (i < pts.length - 1 && acc[i] < s) i++; const a = pts[i - 1], b = pts[i], l = acc[i] - acc[i - 1] || 1, t = clamp((s - acc[i - 1]) / l); return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, ux: (b[0] - a[0]) / l, uy: (b[1] - a[1]) / l }; };
    for (const sg of sides) {
      let k = 0;
      for (let s = 1.8 + h2(seed, sg + 3, 971) * 1.5; s < L - 1.5; k++) {
        const slot = 3.6 + h2(seed + k, sg, 973) * 1.2, p = at(s + slot / 2), n = [-p.uy * sg, p.ux * sg];
        s += slot;
        if (h2(seed + k, sg, 975) < 0.12) continue;                                  // a yard, a gap
        const lk = houseLook(p.x * 3 + sg, p.y * 3 + k);
        const up = (lk.d + lk.wh + 4) / 4, off = hw + 1.7 + (n[1] > 0 ? up * n[1] * 0.85 : 0);
        const x = p.x + n[0] * off, y = p.y + n[1] * off;
        const fine = (qx, qy) => W.landAt(qx, qy) && !W.waterAt(qx, qy) && !inPoly(G.isle, qx, qy);
        let ok = fine(x, y) && !onWay(W, x, y, 1.0) && !hidesStop(W, x, y, lk.d + lk.wh + 6, lk.w + 2);
        for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (ok && !fine(x + dx, y + dy)) ok = false;
        if (!ok) continue;
        houses.push({ x, y, lk });
        // the croft behind: depth by hash, shortened where the ground runs out (water, a way, another croft)
        let dep = 6 + h2(seed + k, sg, 977) * 5;
        const kind = [0, 1, 2, 0, 3, 1][(k + (sg > 0 ? 0 : 3) + seed) % 6];
        while (dep > 2.5) {
          const v1 = off + 1.0 + dep, test = [[-slot / 2 + 0.3, v1], [slot / 2 - 0.3, v1], [0, v1], [-slot / 2 + 0.3, (off + v1) / 2], [slot / 2 - 0.3, (off + v1) / 2]];
          if (test.every(([a, b]) => { const qx = p.x + p.ux * a + n[0] * b, qy = p.y + p.uy * a + n[1] * b; return fine(qx, qy) && !onWay(W, qx, qy, 0.6) && !crofts.some((c) => inCroft(c, qx, qy)); })) break;
          dep *= 0.7;
        }
        if (dep > 2.5) {
          const c = { ox: p.x, oy: p.y, ux: p.ux, uy: p.uy, nx: n[0], ny: n[1], u0: -slot / 2, u1: slot / 2, v0: off + 1.0, v1: off + 1.0 + dep, kind, toft: hw + 0.2 };
          crofts.push(c);
          if (kind === 1) for (let a = -slot / 2 + 1; a < slot / 2 - 0.5; a += 2.1) for (let b = off + 2.4; b < off + dep; b += 2.2)
            trees.push({ x: p.x + p.ux * a + n[0] * b, y: p.y + p.uy * a + n[1] * b, seed: Math.round(a * 7 + b * 13 + k) });
        }
      }
    }
  }
  return (G.sub = { houses, crofts, trees });
}
function inCroft(c, x, y) {
  const dx = x - c.ox, dy = y - c.oy, u = dx * c.ux + dy * c.uy, v = dx * c.nx + dy * c.ny;
  return u >= c.u0 && u <= c.u1 && v >= c.v0 && v <= c.v1 ? [u, v] : null;
}
// a wall piece beside a gate: its pixels stop at the gate's gap, but its foot (the piece's middle) can fall within a
// way's reach. Move the foot to the point of the piece farthest from any way, the picture kept where it was.
function refoot(W, Q, it) {
  const pc = +it.id.split(":").pop(); if (!(pc >= 0)) return null;
  const P = [...G.wall, G.wall[0]], cum = [0];
  for (let n = 1; n < P.length; n++) cum.push(cum[n - 1] + Math.hypot(P[n][0] - P[n - 1][0], P[n][1] - P[n - 1][1]));
  const at = (a) => { let n = 1; while (n < P.length - 1 && cum[n] < a) n++; const t = clamp((a - cum[n - 1]) / (cum[n] - cum[n - 1] || 1)); return [P[n - 1][0] + (P[n][0] - P[n - 1][0]) * t, P[n - 1][1] + (P[n][1] - P[n - 1][1]) * t]; };
  let best = null;
  for (let a = pc * 3; a <= pc * 3 + 3; a += 0.1) { const [x, y] = at(a); if (!onWay(W, x, y, it.foot + 0.05)) { const d = Math.min(...G.crossAt.map((c) => Math.hypot(c[0] - x, c[1] - y))); if (!best || d > best[2]) best = [x, y, d]; } }
  if (!best) return null;
  const px = Q.px, sy = (x, y) => Math.floor((y - W.heightAt(x, y) * LIFT) * px);
  const dX = Math.floor(best[0] * px) - Math.floor(it.x * px), dY = sy(best[0], best[1]) - sy(it.x, it.y);
  const s = { ...it.s, ox: it.s.ox + dX, oy: it.s.oy + dY };
  return { ...it, x: best[0], y: best[1], s };
}
// ---------- a small solid modeller for the two set pieces (the castle, the cathedral) ----------
// Each is built of solids in ART px (4 a unit): x east, y SOUTH (0 at the foot, north negative), z up in SCREEN px (a
// height as the map stands it up). A pixel (sx, sy) sees the ray y - z = sy (the map's camera: ground 1:1, heights
// lifted); the nearest solid along it (largest y) wins. Light from the solid's own normal (z turned back to world
// height), mapped so a south face reads mid (0.55), a flat top bright (0.88), sunward slopes and drums between.
// Each solid: { b: [x0, x1, y0, y1, z0, z1], in(x, y, z), n(x, y, z) -> [nx, ny, nz] (world), part, mat, paint? }.
const ZW = 1 / LIFT;
const box = (x0, x1, y0, y1, z0, z1, mat, part, paint) => ({ b: [x0, x1, y0, y1, z0, z1], mat, part, paint,
  in: (x, y, z) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1,
  n: (x, y) => (y >= y1 - 0.26 ? [0, 1, 0] : [0, 0, 1]), face: (x, y) => (y >= y1 - 0.26 ? "S" : "T") });
// a pitched roof over [x0, x1] x [y0, y1], its eave at e and its ridge r higher; ridge along x ("x") or along y ("y")
function roof(x0, x1, y0, y1, e, r, along, mat, part) {
  const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, hx2 = (x1 - x0) / 2, hy2 = (y1 - y0) / 2;
  const top = along === "x" ? (x, y) => e + r * (1 - Math.abs(y - ym) / hy2) : (x, y) => e + r * (1 - Math.abs(x - xm) / hx2);
  return { b: [x0, x1, y0, y1, e, e + r], mat, part, roof: true,
    in: (x, y, z) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= e && z <= top(x, y) + 0.01,
    n: (x, y) => along === "x" ? [0, Math.sign(y - ym || 1) * r * ZW / hy2, 1] : (y >= y1 - 0.26 ? [0, 1, 0] : [Math.sign(x - xm || 1) * r * ZW / hx2, 0, 1]),
    face: (x, y) => (along === "y" && y >= y1 - 0.26 ? "S" : "R") };
}
// a pyramid roof (square, centre cx, cy, half a) from z b, h high; a cone (spire) the same, round
function pyramid(cx, cy, a, b, h, mat, part) {
  return { b: [cx - a, cx + a, cy - a, cy + a, b, b + h], mat, part, roof: true,
    in: (x, y, z) => z >= b && z <= b + h * (1 - Math.max(Math.abs(x - cx), Math.abs(y - cy)) / a) + 0.01,
    n: (x, y) => (Math.abs(x - cx) > Math.abs(y - cy) ? [Math.sign(x - cx) * h * ZW / a, 0, 1] : [0, Math.sign(y - cy || 1) * h * ZW / a, 1]), face: () => "R" };
}
function cone(cx, cy, a, b, h, mat, part) {
  return { b: [cx - a, cx + a, cy - a, cy + a, b, b + h], mat, part, roof: true,
    in: (x, y, z) => z >= b && z <= b + h * (1 - Math.hypot(x - cx, y - cy) / a) + 0.01,
    n: (x, y) => { const r = Math.hypot(x - cx, y - cy) || 1; return [(x - cx) / r * h * ZW / a, (y - cy) / r * h * ZW / a, 1]; }, face: () => "R" };
}
// a drum (cx, cy, radius a) from z0 to z1; half: only its east half (an apse)
function drumS(cx, cy, a, z0, z1, mat, part, half, paint) {
  return { b: [half ? cx : cx - a, cx + a, cy - a, cy + a, z0, z1], mat, part, paint,
    in: (x, y, z) => (!half || x >= cx) && z >= z0 && z <= z1 && Math.hypot(x - cx, y - cy) <= a,
    n: (x, y, z) => (z >= z1 - 0.3 && Math.hypot(x - cx, y - cy) < a - 0.6 ? [0, 0, 1] : [(x - cx), (y - cy), 0]), face: (x, y, z) => (z >= z1 - 0.3 ? "T" : "S") };
}
// merlons round the top of a box (2 px teeth, 2 px gaps), on its south, west and east edges
function merlons(out, x0, x1, y0, y1, z, mat, part, h = 3) {
  for (let x = x0; x + 1.6 <= x1 + 0.01; x += 4) out.push(box(x, x + 1.6, y1 - 1.6, y1, z, z + h, mat, part));
  for (let y = y0; y + 1.6 <= y1 - 2; y += 4) { out.push(box(x0, x0 + 1.6, y, y + 1.6, z, z + h, mat, part)); out.push(box(x1 - 1.6, x1, y, y + 1.6, z, z + h, mat, part)); }
}
// render the solids; group(prim) -> which sprite a pixel goes to (feet: the groups' foot y in model px)
function model(prims, sun, feet, group = () => 0) {
  const L = sun.L, lw = sunLeft(sun);
  const dot = (n) => { const l = Math.hypot(n[0], n[1], n[2]) || 1; return (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / l; };
  const dS = dot([0, 1, 0]), dT = dot([0, 0, 1]);
  let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9;
  for (const p of prims) { const [a, b, c, d, e, f] = p.b; X0 = Math.min(X0, a); X1 = Math.max(X1, b); Y0 = Math.min(Y0, c - f); Y1 = Math.max(Y1, d - e); }
  X0 = Math.floor(X0) - 1; X1 = Math.ceil(X1) + 1; Y0 = Math.floor(Y0) - 1; Y1 = Math.ceil(Y1) + 1;
  const w = X1 - X0, h = Y1 - Y0, hit = new Array(w * h).fill(null);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = X0 + i + 0.5, sy = Y0 + j + 0.5; let best = null;
    for (const p of prims) {
      const [a, b, c, d, e, f] = p.b; if (x < a || x > b || sy < c - f || sy > d - e) continue;
      for (let y = Math.min(d, f + sy); y >= Math.max(c, e + sy) - 1e-6; y -= 0.25) {
        if (best && y <= best.y) break;
        if (p.in(x, y, y - sy)) { best = { p, y, z: y - sy }; break; }
      }
    }
    if (best) hit[j * w + i] = { ...best, x };
  }
  const sprites = feet.map((fy) => sprite(w, h, -X0, fy - Y0));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const H = hit[j * w + i]; if (!H) continue;
    const { p, x, y, z } = H, face = p.face(x, y, z);
    let t = 0.46 + ((dot(p.n(x, y, z)) - dS) / ((dT - dS) || 1)) * 0.4;
    if (face === "T") t = 0.86;
    if (face === "S" && !p.round) {          // a flat south face: its ends turned to and from the sun, a lit lip, a shaded foot
      const [a, b, , , z0, z1] = p.b, wide = b - a > 5;
      t = 0.44;
      if (wide && x - a < 2) t += lw ? 0.24 : -0.2; else if (wide && b - x < 2) t += lw ? -0.2 : 0.24;
      if (z1 - z > -0.01 && z1 - z < 1) t += 0.16;
      else if (z1 - z0 > 6) t -= 0.12 * clamp(1 - (z - z0) / 10);
    }
    let ramp = p.mat;
    const o = p.paint ? p.paint(x, y, z, face, t) : null;
    if (o) { if (o.t !== undefined) t = o.t; if (o.ramp) ramp = o.ramp; }
    // the internal line: one pixel of ink where a part meets a nearer or farther one
    const nb = [hit[j * w + i + 1], hit[(j + 1) * w + i], hit[j * w + i - 1], hit[(j - 1) * w + i]];
    const edge = nb.some((q) => q && q.p.part !== p.part && Math.abs(q.y - y) > 2.5);
    let c = rp(ramp, clamp(t, 0.04, 0.97));
    if (edge && !(o && o.t !== undefined && o.t < 0.1)) c = mix(c, [36, 26, 38], 0.45);
    const s = sprites[Math.min(sprites.length - 1, group(p))];
    sset(s, i, j, c, clamp(t));
  }
  return sprites;
}
// stone courses on a south face: a joint every 5 px, the blocks staggered
// (round 3) each block one of two close values, its joints a step darker, rain streaks down from the top (zt)
const courses = (x, z, t, zt) => {
  const r = Math.floor(z / 4), bx = Math.floor((x + (r & 1) * 3) / 6), xi = Math.floor(x), zi = Math.floor(z);
  if (zt !== undefined && zt - z < 9 && zt - z > 0.5 && h2(xi, 7, 911) < 0.16 && h2(xi, zi, 912) < 0.85) return t - 0.13;
  if (zi % 4 === 0) return t - 0.09;
  if (Math.floor(x + (r & 1) * 3) % 6 === 0) return t - 0.07;
  return t + (h2(bx, r, 913) < 0.45 ? 0.07 : 0);
};
// red tiles: rows across the slope, a lit / shaded half, a pale ridge on each hip
const tiles = (cx, cy) => (x, y, z, f, t) => {
  const dx = x - cx, dy = y - cy, hip = Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.7;
  if (hip) return { t: t + 0.22 };
  return { t: t + (Math.floor(z) % 2 ? -0.1 : 0) + ((Math.floor(x + Math.floor(z) * 1.5) % 3 === 0) ? -0.05 : 0) };
};
const DOOR = [20, 16, 22];

// THE CASTLE (the home screen's, stood on the map): a square curtain with merlons, four square corner towers (the
// front two with red-roofed stair turrets), a gatehouse of two towers and a tall arch with its portcullis half raised,
// the tall square keep behind with its own red-roofed turret, red pyramid roofs on the rear towers, blue banners.
// Width 108 px (27 units), front to back 64 px. Three sprites: 0 rear (foot y -48), 1 keep (-20), 2 front (0).
const CSTONE = R("#4e4640", "#70665c", "#948a7c", "#b0a694", "#cac0ac", "#e0d8c4");
const RTILE = R("#4a1c1c", "#6e2a28", "#943a34", "#b04e44", "#c86a58");
function castleSprites(sun) {
  const lw = sunLeft(sun);
  return cached(`kh:castle:${sun.id}:${lw ? 1 : 0}`, () => {
    const P = [], S = CSTONE, T = RTILE;
    const wallP = (zt) => (x, y, z, f, t) => (f === "S" ? { t: courses(x, z, t, zt) } : null);
    // a tower's face: arrow slits (a dark loop, a lit sill under it), a string course at sc, buttress strips at its
    // corners (a lit edge on the sun's side), coursing and streaks
    const slits = (cx, every, zs, x0, x1, zt, sc) => (x, y, z, f, t) => {
      if (f !== "S") return null;
      for (const zz of zs) {
        if (Math.abs(x - cx) < 0.55 && z > zz && z < zz + 5) return { t: z > zz + 4 ? 0.12 : 0.03, ramp: S };
        if (Math.abs(x - cx) < 1.6 && z > zz - 1 && z <= zz) return { t: 0.86 };
      }
      if (sc && Math.abs(z - sc) < 0.6) return { t: 0.84 };
      if (sc && Math.abs(z - sc + 1) < 0.6) return { t: t - 0.18 };
      if (x0 !== undefined) {
        const e0 = x - x0, e1 = x1 - x;
        if (e0 > 2 && e0 < 3) return { t: t + (lw ? 0.18 : -0.12) };
        if (e1 > 2 && e1 < 3) return { t: t + (lw ? -0.12 : 0.18) };
      }
      return { t: courses(x, z, t, zt) };
    };
    // a parapet's face over a corbel table (alternate corbels and shadow on its bottom row); mach: machicolations
    const parP = (z0, mach) => (x, y, z, f, t) => {
      if (f !== "S") return null;
      if (z < z0 + 1.01) return { t: (Math.floor(x) % 3 === 0) ? (mach ? 0.03 : t - 0.06) : t - (mach ? 0.3 : 0.24) };
      if (mach && z < z0 + 2.01) return { t: (Math.floor(x) % 3 === 0) ? t : 0.05 };
      return { t: courses(x, z, t) + 0.06 };
    };
    // the rear: curtain, side walls, rear corner towers with pyramid roofs (group 0)
    P.push(box(-46, 46, -60, -56, 0, 24, S, 1, wallP(24))); merlons(P, -46, 46, -60, -56, 24, S, 1);
    for (const sx of [-1, 1]) {
      const a = sx < 0 ? -46 : 42, b = a + 4;
      P.push(box(a, b, -58, -10, 0, 24, S, 2 + (sx > 0), wallP(24))); merlons(P, a, b, -58, -10, 24, S, 2 + (sx > 0));
      const tx0 = sx < 0 ? -54 : 40, tx1 = tx0 + 14;
      P.push(box(tx0, tx1, -64, -50, 0, 44, S, 4 + (sx > 0), slits((tx0 + tx1) / 2, 0, [14, 28], tx0, tx1, 44, 22)));
      P.push(box(tx0 - 1, tx1 + 1, -65, -49, 44, 47, S, 4 + (sx > 0), parP(44)));
      P.push(Object.assign(pyramid((tx0 + tx1) / 2, -57, 8.5, 47, 16, T, 6 + (sx > 0)), { paint: tiles((tx0 + tx1) / 2, -57) }));
    }
    // the courtyard's paving
    P.push(box(-42, 42, -56, -10, 0, 1, S, 8, (x, y, z, f, t) => ({ t: t - ((Math.floor(x) + Math.floor(y) * 2) % 5 === 0 ? 0.12 : 0) })));
    // inside the ward: the great hall along the west wall, the stables along the east, a well (their roofs show over
    // the front curtain)
    P.push(box(-38, -22, -34, -14, 0, 18, S, 9, wallP(18)));
    P.push(Object.assign(roof(-38.5, -21.5, -34.5, -13.5, 18, 8, "x", T, 9.1), { paint: (x, y, z, f, t) => ({ t: t + (Math.floor(z) % 2 ? -0.08 : 0) + (Math.abs(y + 24) < 0.6 ? 0.2 : 0) }) }));
    P.push(box(22, 38, -32, -14, 0, 16, S, 9.2, wallP(16)));
    P.push(Object.assign(roof(21.5, 38.5, -32.5, -13.5, 16, 7, "x", TILE, 9.3), { paint: (x, y, z, f, t) => ({ t: t + (Math.floor(z) % 2 ? -0.08 : 0) + (Math.abs(y + 23) < 0.6 ? 0.2 : 0) }) }));
    // the keep (group 1): a tall square tower house, its parapet on corbels, a turret at its north-east with a red roof
    const kx0 = -18, kx1 = 18, ky0 = -44, ky1 = -20, KH = 66;
    P.push(box(kx0, kx1, ky0, ky1, 0, KH, S, 10, (x, y, z, f, t) => {
      if (f !== "S") return null;
      const col = Math.round(x - kx0) % 8, row = [46, 56].find((r) => z > r && z < r + 6);
      if (row !== undefined && (col === 2 || col === 4) && x > kx0 + 2 && x < kx1 - 2) return { t: z > row + 4.5 ? 0.14 : 0.03, ramp: S };
      if (col >= 1 && col <= 5 && x > kx0 + 2 && x < kx1 - 2 && [46, 56].some((r) => Math.abs(z - r) < 0.6)) return { t: 0.85 };   // the lit sill
      if (Math.abs(z - 40) < 0.6) return { t: 0.84 };                               // a string course
      if (Math.abs(z - 39) < 0.6) return { t: t - 0.16 };
      const e0 = x - kx0, e1 = kx1 - x;
      if (e0 > 2 && e0 < 3) return { t: t + (lw ? 0.18 : -0.12) };
      if (e1 > 2 && e1 < 3) return { t: t + (lw ? -0.12 : 0.18) };
      return { t: courses(x, z, t, KH) };
    }));
    P.push(box(kx0 - 1.5, kx1 + 1.5, ky0 - 1.5, ky1 + 1.5, KH, KH + 4, S, 11, parP(KH)));
    merlons(P, kx0 - 1.5, kx1 + 1.5, ky0 - 1.5, ky1 + 1.5, KH + 4, S, 11);
    P.push(box(8, 17, -43, -34, KH + 4, KH + 16, S, 12, wallP(KH + 16)));
    P.push(Object.assign(pyramid(12.5, -38.5, 6, KH + 16, 14, T, 13), { paint: tiles(12.5, -38.5) }));
    P.push(box(-15, -10, -42, -37, KH + 4, KH + 9, S, 14));        // a chimney stack
    // the front (group 2): the curtain, the corner towers with stair turrets, the gatehouse
    P.push(box(-40, 40, -10, -5, 0, 28, S, 20, wallP(28))); merlons(P, -40, 40, -10, -5, 28, S, 20);
    for (const sx of [-1, 1]) {
      const tx0 = sx < 0 ? -56 : 38, tx1 = tx0 + 18, pt = 21 + (sx > 0);
      P.push(box(tx0, tx1, -16, 2, 0, 48, S, pt, slits((tx0 + tx1) / 2, 0, [12, 26, 38], tx0, tx1, 48, 33)));
      P.push(box(tx0 - 1.5, tx1 + 1.5, -17.5, 3.5, 48, 52, S, pt, parP(48)));
      merlons(P, tx0 - 1.5, tx1 + 1.5, -17.5, 3.5, 52, S, pt);
      const ux = sx < 0 ? tx0 + 1 : tx1 - 8;           // the stair turret on the outer corner, a red roof
      P.push(box(ux, ux + 7, -16, -9, 52, 62, S, pt + 2, wallP(62)));
      P.push(Object.assign(pyramid(ux + 3.5, -12.5, 4.8, 62, 11, T, pt + 4), { paint: tiles(ux + 3.5, -12.5) }));
    }
    // the gatehouse: two towers, the gate wall between, a tall round arch, the portcullis
    for (const sx of [-1, 1]) {
      const gx0 = sx < 0 ? -18 : 6, gx1 = gx0 + 12, pt = 30 + (sx > 0);
      P.push(box(gx0, gx1, -12, 4, 0, 40, S, pt, slits((gx0 + gx1) / 2, 0, [14, 28], gx0, gx1, 40, 23)));
      P.push(box(gx0 - 1, gx1 + 1, -13, 5, 40, 43, S, pt, parP(40, true)));
      merlons(P, gx0 - 1, gx1 + 1, -13, 5, 43, S, pt);
    }
    P.push(box(-6, 6, -10, 1, 0, 34, S, 32, (x, y, z, f, t) => {
      if (f !== "S") return null;
      const ax = Math.abs(x), archTop = 14 + Math.sqrt(Math.max(0, 25 - x * x));
      if (ax < 5 && z < archTop) {
        // the portcullis hangs over the upper half of the passage, the dark way under it
        if (z > 9 && (Math.round(x + 10) % 2 === 0 || Math.round(z) % 3 === 0)) return { t: 0.22, ramp: TIMBER };
        if (z <= 9 && ax > 0.6) return { t: (Math.round(x) % 2 === 0 && Math.round(z) % 3 === 1) ? 0.7 : (ax > 4 ? 0.25 : 0.4), ramp: TIMBER };   // the doors, iron studs
        return { t: 0.03, ramp: S };
      }
      if (ax < 6.2 && z < archTop + 1.3) return { t: 0.9 };         // the voussoirs' lit ring
      return { t: courses(x, z, t) };
    }));
    merlons(P, -6, 6, -10, 1, 34, S, 32);
    const sp = model(P, sun, [-48, -20, 0], (p) => (p.part < 10 ? 0 : p.part < 20 ? 1 : 2));
    // banners: on the keep's turret, the gate towers and the stair turrets (pole + a blue flag lifting to the east)
    const B = [hx("#1e3474"), hx("#2c4a9a"), hx("#4a6ac0")], POLE = hx("#3a3236");
    const flag = (s, mx, mz, my) => {       // model point of the pole's foot -> sprite pixel
      const i = mx + s.ox, j = s.oy + (my - (s === sp[0] ? -48 : s === sp[1] ? -20 : 0)) - mz;
      for (let k = 0; k < 8; k++) sset(s, i, j - k, POLE, 0.5);
      for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) sset(s, i + 1 + a, j - 7 + b + (a > 2 ? 1 : 0), a === 2 ? B[0] : B[b === 0 ? 2 : b === 1 ? 1 : 0], a === 2 ? 0.3 : 0.7);
      sset(s, i, j - 8, hx("#e0b84a"), 0.9);
    };
    // torches in brackets either side of the gate arch
    for (const tx of [-8, 8]) {
      const s = sp[2], i = tx + s.ox, j = s.oy + 1 - 12;
      sset(s, i, j + 1, hx("#2a2228"), 0.3); sset(s, i, j, hx("#ffb040"), 1); sset(s, i, j - 1, hx("#ffe08a"), 1);
    }
    flag(sp[1], 12, KH + 30, -38); flag(sp[1], -12, KH + 4, -32);
    flag(sp[2], -12, 43, -4); flag(sp[2], 12, 43, -4);
    return sp.map((s, n) => ({ s, dy: [-48, -20, 0][n] / 4 }));
  });
}

// THE CATHEDRAL (seen from the south): a cross plan, nave west to east with low aisles and buttresses, the transepts
// north and south with a great portal and rose window on the south gable, a square crossing tower, the choir and a
// round apse, and the WEST TOWER with corner pinnacles and a tall broach spire. Foot = the south portal's sill.
const LIMEST = R("#5e564c", "#80766a", "#a29684", "#beb29c", "#d6ccb4", "#e8e0cc");
const LEAD = R("#262a36", "#363c4e", "#4a5268", "#626c84", "#7e889e");
function cathedralSprite(sun) {
  const lw = sunLeft(sun);
  return cached(`kh:cath:${sun.id}:${lw ? 1 : 0}`, () => {
    const P = [], S = LIMEST, Ld = LEAD, ny0 = -25, ny1 = -11;       // the nave's walls (the axis at y -18)
    // tall pointed windows on a south face every `step` px between x0 and x1, from z0 up h
    const lancets = (x0, x1, step, z0, h) => (x, y, z, f, t) => {
      if (f !== "S") return null;
      const k = x - x0, inW = k > 1 && x < x1 - 1 && (Math.floor(k) % step === Math.floor(step / 2));
      if (inW && z > z0 && z < z0 + h + (Math.floor(k) % step === Math.floor(step / 2) ? 1 : 0)) return { t: z > z0 + h - 1.5 ? 0.12 : 0.05, ramp: Ld };
      if (inW && Math.abs(z - z0) < 0.6) return { t: 0.9 };
      return { t: courses(x, z, t) };
    };
    // nave (west of the crossing) and choir (east of it): clerestory walls, lead roofs
    P.push(box(-34, -7, ny0, ny1, 0, 22, S, 1, lancets(-34, -7, 5, 13, 6)));
    P.push(roof(-34, -7, ny0 - 0.5, ny1 + 0.5, 22, 9, "x", Ld, 2));
    P.push(box(7, 22, ny0, ny1, 0, 22, S, 3, lancets(7, 22, 5, 13, 6)));
    P.push(roof(7, 22, ny0 - 0.5, ny1 + 0.5, 22, 9, "x", Ld, 4));
    // the apse: a half drum with a half cone of lead
    P.push(Object.assign(drumS(22, -18, 7, 0, 22, S, 5, true, (x, y, z, f, t) => (f === "S" && Math.abs(Math.atan2(y + 18, x - 22) - 0.9) < 0.12 && z > 9 && z < 17 ? { t: 0.05, ramp: Ld } : { t: courses(x, z, t) })), { round: true }));
    P.push((() => { const c = cone(22, -18, 7.5, 22, 9, Ld, 6); const inn = c.in; c.in = (x, y, z) => x >= 22 && inn(x, y, z); c.b[0] = 22; return c; })());
    // the south aisle: a lower wall, a lean-to of lead, buttresses between its windows
    for (const [a, b] of [[-34, -7], [7, 22]]) {
      P.push(box(a, b, ny1, ny1 + 5, 0, 12, S, 7, lancets(a, b, 5, 3, 6)));
      P.push({ ...roof(a, b, ny1 - 5, ny1 + 5, 12, 6, "x", Ld, 8), in: ((r) => (x, y, z) => y >= ny1 && r.in(x, y, z))(roof(a, b, ny1 - 5, ny1 + 5, 12, 6, "x", Ld, 8)) });
      for (let x = a + 2.5; x < b - 1; x += 5) P.push(box(x - 0.8, x + 0.8, ny1 + 5, ny1 + 7, 0, 14, S, 9, (xx, y, z, f, t) => ({ t: f === "S" ? (z > 12 ? 0.85 : t + 0.05) : 0.85 })));
    }
    // the transepts (ridge north-south): the south one's gable faces the camera with a great portal and a rose window
    P.push(box(-7, 7, -36, 0, 0, 22, S, 10, (x, y, z, f, t) => {
      if (f !== "S") return null;
      const ax = Math.abs(x), archTop = 6 + Math.sqrt(Math.max(0, 9 - x * x));
      if (ax < 3 && z < archTop) return { t: z < 1 ? 0.2 : 0.03, ramp: z < 5 && ax < 2.5 ? TIMBER : Ld };   // the doors
      if (ax < 4.2 && z < archTop + 1.3) return { t: 0.9 };                                                   // the portal's arch
      const rr = Math.hypot(x, z - 16);
      if (rr < 3.2) return { t: rr < 1 ? 0.3 : (Math.round(Math.atan2(z - 16, x) * 2.5) % 2 ? 0.1 : 0.04), ramp: Ld };   // the rose
      if (rr < 4.2) return { t: 0.9 };
      return { t: courses(x, z, t) };
    }));
    P.push(roof(-7.5, 7.5, -36.5, 0, 22, 9, "y", Ld, 11));
    // buttresses either side of the south gable
    for (const x of [-8.5, 8.5]) P.push(box(x - 1.2, x + 1.2, -3, 1.5, 0, 18, S, 12));
    // the crossing tower: a square lantern of two stages, a low pyramid of lead
    P.push(box(-7.5, 7.5, ny0 - 0.5, ny1 + 0.5, 22, 38, S, 13, lancets(-7.5, 7.5, 5, 28, 6)));
    merlons(P, -8, 8, ny0 - 1, ny1 + 1, 38, S, 13, 2);
    P.push(pyramid(0, -18, 7.5, 38, 8, Ld, 14));
    // the west tower: square, three stages with string courses, a pinnacle at each corner and a tall spire
    const wx0 = -48, wx1 = -34, wy0 = -25.5, wy1 = -10.5, WH = 50;
    P.push(box(wx0, wx1, wy0, wy1, 0, WH, S, 15, (x, y, z, f, t) => {
      if (f !== "S") return null;
      if (Math.abs(z - 18) < 0.6 || Math.abs(z - 34) < 0.6) return { t: 0.9 };
      const mid = Math.abs(x - (wx0 + wx1) / 2);
      if (mid < 1.6 && ((z > 22 && z < 31) || (z > 38 && z < 47))) return { t: mid < 0.6 ? 0.18 : 0.05, ramp: Ld };   // belfry lights
      if (mid < 2.2 && z < 9) return { t: z < 7 ? 0.05 : 0.9, ramp: z < 7 ? Ld : S };                                    // the west door's porch
      return { t: courses(x, z, t) };
    }));
    for (const x of [wx0 - 1, wx1 - 1]) P.push(box(x, x + 2, wy1 - 1, wy1 + 1, 0, WH - 4, S, 16));                  // corner buttresses
    for (const [x, y] of [[wx0 + 1, wy0 + 1], [wx1 - 1, wy0 + 1], [wx0 + 1, wy1 - 1], [wx1 - 1, wy1 - 1]]) {
      P.push(box(x - 1, x + 1, y - 1, y + 1, WH, WH + 4, S, 17));
      P.push(pyramid(x, y, 1.2, WH + 4, 6, S, 17));
    }
    P.push(box(wx0 + 2, wx1 - 2, wy0 + 2, wy1 - 2, WH, WH + 2, S, 18));
    P.push(pyramid((wx0 + wx1) / 2, -18, 5.5, WH + 2, 30, Ld, 19));
    const [s] = model(P, sun, [0]);
    // a gilt finial on the spire
    const tx = Math.round((wx0 + wx1) / 2) + s.ox, ty = s.oy + (-18) - (WH + 32);
    sset(s, tx, ty, hx("#e0b84a"), 0.9); sset(s, tx, ty - 1, hx("#e0b84a"), 0.9); sset(s, tx - 1, ty, hx("#a88a30"), 0.6); sset(s, tx + 1, ty, hx("#a88a30"), 0.6);
    return s;
  });
}

// ---------- the city gates (painted r3 note 2: "the gates from the other fix should be applied here too") ----------
// Ironmouth's approach in Kingshold's stone: a gatehouse bonded into the curtain, the road running THROUGH an open arch,
// the whole block turned to the road's own heading and its arch centred on the road's centre line (read at the wall line
// at build time), two square flanking towers symmetric about it under blue slate caps. Built with the solid modeller, so
// any heading reads true: the passage is a real hole, the road shows through it.
// a box turned to heading ang (u along the passage, v across it), centre (cx, cy) in model px; hole(u, v, z) cuts it
function rbox(cx, cy, hu, hv, z0, z1, ang, mat, part, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), ex = Math.abs(c) * hu + Math.abs(s) * hv, ey = Math.abs(s) * hu + Math.abs(c) * hv;
  const loc = (x, y) => [(x - cx) * c + (y - cy) * s, -(x - cx) * s + (y - cy) * c];
  return { b: [cx - ex, cx + ex, cy - ey, cy + ey, z0, z1], mat, part, paint: o.paint, round: true,
    in: (x, y, z) => { if (z < z0 || z > z1) return false; const [u, v] = loc(x, y); return Math.abs(u) <= hu && Math.abs(v) <= hv && !(o.hole && o.hole(u, v, z)); },
    n: (x, y, z) => {
      const [u, v] = loc(x, y);
      if (o.hole && Math.abs(u) < hu - 0.4 && o.hole(u, v * 0.92, z + 0.6) !== o.hole(u, v, z)) { const sv = -Math.sign(v || 1); return [-s * sv, c * sv, 0.15]; }
      const du = hu - Math.abs(u), dv = hv - Math.abs(v), dz = z1 - z;
      if (dz < 0.35 && dz <= du + 0.3 && dz <= dv + 0.3) return [0, 0, 1];
      if (du < dv) { const su = Math.sign(u || 1); return [c * su, s * su, 0]; }
      const sv = Math.sign(v || 1); return [-s * sv, c * sv, 0];
    },
    face: (x, y, z) => { const [u, v] = loc(x, y); return z1 - z < 0.35 && Math.min(hu - Math.abs(u), hv - Math.abs(v)) > 0.3 ? "T" : (o.hole && Math.abs(u) < hu - 0.4 && Math.abs(v) < o.aw2 + 0.6 ? "TUN" : "R"); },
    loc };
}
function cityGate(ang, roadHw, sun) {
  const lw = sunLeft(sun), aq = Math.round(((ang % Math.PI) + Math.PI) % Math.PI * 24 / Math.PI) % 24;
  return cached(`kh:gate:${aq}:${roadHw.toFixed(2)}:${sun.id}:${lw ? 1 : 0}`, () => {
    const a = (aq * Math.PI) / 24, S = CSTONE, P = [];
    const aw2 = Math.max(4, roadHw * 4 + 1), spring = 10, hu = 5, pier = 2.5, hv = aw2 + pier, BH = 21, TH = 29, tw = 4.5;
    const archTop = (v) => spring + Math.sqrt(Math.max(0, aw2 * aw2 - v * v)) * 0.95;
    const hole = (u, v, z) => Math.abs(v) < aw2 && z < archTop(v) && !(Math.abs(u) > hu - 1.2 && z > archTop(v) - 2 && (Math.round(v + 20) % 2 === 0));   // the raised portcullis's teeth at each end
    const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [u * c - v * s, u * s + v * c];
    const blockP = (x, y, z, f, t) => {
      if (f === "TUN") return { t: 0.12 + z * 0.006, ramp: S };
      if (f !== "R") return null;
      const [, v] = P[0].loc(x, y);
      if (Math.abs(v) < aw2 + 1.2 && z < archTop(v) + 1.3 && Math.abs(v) >= aw2 - 0.01) return { t: 0.9 };                 // voussoirs
      if (z > archTop(0) - 0.5 && Math.abs(v) < aw2 + 1.2 && z < archTop(0) + 1.3) return { t: Math.abs(v) < 0.9 ? 0.97 : 0.85 };   // the keystone
      if (z > BH - 2.2 && z < BH - 1) return { t: Math.round(v + 30) % 3 === 0 ? t - 0.05 : t - 0.26 };                  // corbels
      return { t: courses(x + y, z, t, BH) };
    };
    P.push(rbox(0, 0, hu, hv, 0, BH, a, S, 1, { hole, paint: blockP, aw2 }));
    P[0].paint = blockP;
    // its merlons along both faces
    for (let v = -hv + 0.8; v <= hv - 0.8; v += 3) for (const u of [-hu + 0.8, hu - 0.8]) { const [x, y] = at(u, v); P.push(rbox(x, y, 0.8, 0.8, BH, BH + 3, a, S, 1)); }
    // the flanking towers, a slit or two, blue slate caps
    for (const sv of [-1, 1]) {
      const [x, y] = at(0, sv * (hv + tw)), pt = 2 + (sv > 0);
      P.push(rbox(x, y, tw, tw, 0, TH, a, S, pt, { paint: (xx, yy, z, f, t) => {
        if (f !== "R") return null;
        const [u, v] = P.find((q) => q.part === pt).loc(xx, yy);
        if (Math.abs(v) < 0.6 && ((z > 9 && z < 13) || (z > 17 && z < 21))) return { t: 0.04, ramp: S };
        if (Math.abs(z - 15) < 0.6) return { t: 0.84 };
        return { t: courses(xx + yy, z, t, TH) };
      } }));
      P.push(cone(x, y, tw + 1.2, TH, 11, SLATE, pt + 4));
    }
    const [sp] = model(P, sun, [0]);
    // a blue pennant on each cap
    for (const sv of [-1, 1]) {
      const [x, y] = at(0, sv * (hv + tw)), i = Math.round(x) + sp.ox, j = sp.oy + Math.round(y) - (TH + 11);
      for (let q = 0; q < 4; q++) sset(sp, i, j - q, hx("#3a3236"), 0.5);
      for (let q = 0; q < 3; q++) { sset(sp, i + 1 + q, j - 3, hx("#4a6ac0"), 0.7); sset(sp, i + 1 + q, j - 2, hx("#2c4a9a"), 0.6); }
    }
    return sp;
  });
}
// where a gate's road crosses the wall: the wall point nearest the road's centre line near (gx, gy), the road's heading and
// half-width there (the march or the place's own streets)
function gateAt(W, gx, gy) {
  let best = null;
  const P = [...G.wall, G.wall[0]];
  for (let n = 1; n < P.length; n++) {
    const A = P[n - 1], B = P[n], L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    for (let s = 0; s <= L; s += 0.05) {
      const x = A[0] + (B[0] - A[0]) * s / L, y = A[1] + (B[1] - A[1]) * s / L;
      if (Math.hypot(x - gx, y - gy) > 3.5) continue;
      const m = W.roadIx.near(x, y, 3);
      if (m && (!best || m.d < best.d)) best = { d: m.d, x, y, ang: Math.atan2(m.s.by - m.s.ay, m.s.bx - m.s.ax), hw: roadHalf("march", 4) };
      for (const w of G.ways) for (let k = 0; k + 1 < w.pts.length; k++) {
        const a = w.pts[k], b = w.pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1;
        const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l), d = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
        if (!best || d < best.d) best = { d, x, y, ang: Math.atan2(dy, dx), hw: roadHalf("street", 4, w.hw) };
      }
    }
  }
  return best;
}

function sprites(Q, W) {
  if (!G) return;
  const b = G.bb;
  if (b[2] < Q.x0 - 30 || b[0] > Q.x1 + 30 || b[3] < Q.y0 - 30 || b[1] > Q.y1 + 30) { mills(Q, W); return; }
  const sun = Q.sun, items = [];
  // the curtain wall: straight runs, drum towers at the turns and every ~15 units, gatehouses where the streets
  // pass, the bastions bigger, a water gate on the west run
  const wallItems = wallRun(G.wall, "crown", { W, px: Q.px, sun, closed: true, h: 10, thick: 1.2, towerR: 4, towerEvery: 15, key: "kh-wall", id: "kh:wall" });
  const gates = [];
  for (const it0 of wallItems) {
    let it = it0;
    if (it.id === "kh:wall:gate") { gates.push(it); continue; }
    if (it.id === "kh:wall:tower" && G.bast.some((p) => Math.hypot(p[0] - it.x, p[1] - it.y) < 1.5)) it = { ...it, s: tower("crown", { r: 6, h: 17, top: "cone", banner: true, sun }), foot: 1.6, id: "kh:bastion" };
    if (rockF(it.x, it.y) > 0.45) continue;                      // the rock is its own wall: the curtain ends against it
    if (it.onRoad || !onWay(W, it.x, it.y, it.foot)) { items.push(it); continue; }
    if (!it.native) continue;                                   // a tower in a gate's gap: the gatehouse stands there
    const moved = refoot(W, Q, it); if (moved) items.push(moved);
  }
  // the gatehouses, each on its road's centre line where it crosses the wall, turned to the road
  for (const g0 of gates) {
    const g = G.gates?.get(g0.x * 1000 + g0.y) ?? gateAt(W, g0.x, g0.y - 0.1);
    (G.gates ||= new Map()).set(g0.x * 1000 + g0.y, g);
    if (!g) continue;
    items.push({ x: g.x, y: g.y + 0.1, s: cityGate(g.ang, g.hw, sun), foot: 1, onRoad: true, id: "kh:gate" });
  }
  // THE CASTLE on its rock (based on the home screen's castle): one model, cut into three sprites by depth (the rear
  // wall and towers, the keep, the front with its gatehouse) so no sprite outgrows the bake's margins
  const cs = castleSprites(sun), h0 = W.heightAt(CAST.x, CAST.y);
  for (const p of cs) {
    const y = CAST.y + p.dy;
    items.push({ x: CAST.x, y, s: p.s, dz: ROCK.h + h0 - W.heightAt(CAST.x, y), foot: 1.2, id: "kh:castle" });
  }
  // the castle's lower gate at the ramp's foot, on the approach from the square
  items.push({ x: RAMP.x0, y: 726.4, s: gate("crown", { w: 13, h: 11, sun }), foot: 1, onRoad: true, id: "kh:citgate" });
  // THE CATHEDRAL on its close
  items.push({ x: CATH.x, y: CATH.y, s: cathedralSprite(sun), foot: 1.4, id: "kh:cathedral" });
  for (const [x, y, a] of [[721.5, 704.5, 1], [744.5, 704, 1], [721, 711, 0], [745, 710.5, 0], [721.5, 717.5, 1], [745, 717.5, 1], [743, 717.8, 0]])
    items.push({ x, y, s: treeSprite(a ? AUT : ORCH, Math.round(x * 3 + y), sun), foot: 0.3, shadow: 0.8, id: "kh:tree" });
  // a boat moored at the water gate's stair
  items.push({ x: G.wgate[0] - 2.2, y: G.wgate[1] + 0.8, s: prop("boat", "crown", { sun, dir: 1 }), foot: 0.6, shadow: 0.3, id: "kh:boat" });
  // the market cross
  items.push({ x: 748.2, y: 744.6, s: prop("cross", "crown", { sun }), foot: 0.4, id: "kh:cross" });
  // the market's stalls under striped awnings, in two rows either side of the north street
  for (const [x, y, n] of [[746.6, 742.6, 0], [748.8, 742.4, 1], [753.8, 742.2, 2], [756.0, 742.0, 3], [746.8, 747.6, 4], [754.0, 747.0, 5], [756.2, 746.9, 6]])
    if (!onWay(W, x, y, 0.6)) items.push({ x, y, s: stallSprite(n % 3), foot: 0.5, id: "kh:stall" });
  // the houses
  for (const h of cityPlan(W)) items.push({ x: h.x, y: h.y, s: cityHouse(h.lk, sun), foot: 0.9, id: "kh:house" });
  for (const it of items) if (it.darkLater) { it.s = darken(it.s); delete it.darkLater; }
  emit(Q, items);
  mills(Q, W);
}
// the mills on the outflow south of the city, and the orchard by the north suburb
function mills(Q, W) {
  const sun = Q.sun, items = [];
  for (const [x, y, wx] of [[761.6, 783.5, 759.2], [761.2, 792.5, 758.8]]) {
    items.push({ x, y, s: houseSprite({ w: 12, d: 6, wh: 6, roof: TILE, wall: STONE, rise: 3, chim: true }, sun), foot: 1, id: "kh:mill" });
    items.push({ x: wx, y: y + 0.3, s: wheelSprite(), foot: 0.3, shadow: 0.5, id: "kh:wheel" });
  }
  const sub = suburbPlan(W);
  for (const h of sub.houses) items.push({ x: h.x, y: h.y, s: cityHouse(h.lk, sun), foot: 0.9, id: "kh:suburb" });
  for (const t of sub.trees) items.push({ x: t.x, y: t.y, s: treeSprite(ORCH, t.seed, sun), foot: 0.3, shadow: 0.8, id: "kh:croft" });
  for (let a = 0; a < 4; a++) for (let b2 = 0; b2 < 7; b2++) {
    const x = 729 + a * 2.4 + (b2 & 1) * 1.2, y = 665 + b2 * 2.2;
    if (W.waterAt(x, y) || onWay(W, x, y, 1.2) || sub.crofts.some((c) => inCroft(c, x, y))) continue;
    items.push({ x, y, s: treeSprite(ORCH, a * 5 + b2, sun), foot: 0.3, shadow: 0.8, id: "kh:orchard" });
  }
  emit(Q, items);
}

export default {
  id: "crown-kingshold",
  region: "crown",
  build,
  layers: [{ name: "city", before: "roads", fn: layer }],
  sprites,
};
