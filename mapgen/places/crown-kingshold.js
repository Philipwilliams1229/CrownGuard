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
//   * bridges: roads.build resets W.bridges after the places' build, so a bridge added with roads.bridge() from here
//     is lost. W.bridges is made an accessor that puts this place's bridge records back into whatever array roads.build
//     assigns (they go in before the march's own crossings, so the deck index built from W.bridges includes them).
//   * the citadel's rock raises S.h inside this place's own claim (the projection reads S.h after the layers).
import { R, hx, h2, vn, fbm, clamp, sstep, lerp, mix, LIFT, grade } from "../kit/core.js";
import { sprite, sset, cached, sunLeft } from "../kit/stamp.js";
import { tower, keep, gate, wallRun, emit, hidesStop, prop } from "../kit/sites.js";
import { houseSprite } from "../kit/settle.js";
import { onWay } from "../world.js";

const OWNER = "place:crown-kingshold";
const C0 = [758, 730];                      // a point inside the island (the rays start here)
const INSET = 2.6;                          // the wall stands this far in from the water's edge (the quay between)
const ROCK = { x: 791, y: 726.5, rx: 9.5, ry: 7, h: 8.5 };   // on the east run: the rock is its own wall there   // the citadel's rock (units; h its top over the ground)
// the squares (polygons, squared to their streets): the citadel square before its gate (the Citadel Gate's stop stands
// in it), the market where the north street leaves the high street
const SQ = [[[779.2, 738.6], [793.6, 738.4], [795.2, 746.8], [777.6, 747.8]], [[745.4, 740.4], [757.8, 739.8], [757.8, 750.6], [745.2, 751.8]]];
const inSq = (x, y, pad = 0) => SQ.some((P) => inPoly(P, x, y) || (pad > 0 && polyD(P, x, y) < pad));
const CLOSE = { x0: 722, y0: 709, x1: 741, y1: 719.5 };   // the cathedral close
const CATH = { x: 731.5, y: 716.5 };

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
  const d = Math.hypot((x - ROCK.x) / ROCK.rx, (y - ROCK.y) / ROCK.ry) + (fbm(x / 2.2, y / 2.2, 913, 2) - 0.5) * 0.16;
  return sstep(1.0, 0.8, d);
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
  addW([[wgx, 727.5], [730, 726.2], [750.7, 724.6], [779, 724.2]], "street", 0.7);
  const wgate = [wgx, 727.5];
  addW([[786.2, 741.6], [786.3, 734.6]], "street", 0.7);                                                      // the citadel's approach
  addW([[mN[0] - 11, mN[1] + 0.8], [739, 734], [741, 726]], "street", 0.5);                                  // the back streets
  addW([[mS[0] + 6, mS[1] - 2], [776, 738], [779.5, 733.5]], "street", 0.5);
  addW([[730.5, 726], [728.5, 738], [731.2, 754.8]], "street", 0.5);
  addW([[750.6, 712], [762, 710.5], [776, 713]], "street", 0.5);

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
  let arr = W.bridges || []; arr.push(...recs);
  Object.defineProperty(W, "bridges", { configurable: true, enumerable: true, get: () => arr,
    set: (v) => { arr = v; if (Array.isArray(v)) for (const r of recs) if (!v.includes(r)) v.push(r); } });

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
            t = 0.12 + 0.75 * li + strata + crack + (vn(x * 3, y * 3, 921) - 0.5) * 0.12;
            c = rp(ROCKC, t);
            if (rf < 0.12 && h2(ax, ay, 923) < 0.35) c = rp(ROCKC, t * 0.6);          // fallen scree at its foot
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
            // a square: big pale flags, their joints
            const fx = ((ax % 5) + 5) % 5, fy = ((ay + (Math.floor(ax / 5) & 1) * 2) % 4 + 4) % 4;
            t = 0.7 + lt * 0.3 - (fx === 0 || fy === 0 ? 0.16 : 0) + (h2(Math.floor(ax / 5), Math.floor(ay / 4), 925) - 0.5) * 0.1;
            c = rp(PAVE, t);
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
function sprites(Q, W) {
  if (!G) return;
  const b = G.bb;
  if (b[2] < Q.x0 - 30 || b[0] > Q.x1 + 30 || b[3] < Q.y0 - 30 || b[1] > Q.y1 + 30) { mills(Q, W); return; }
  const sun = Q.sun, items = [];
  // the curtain wall: straight runs, drum towers at the turns and every ~15 units, gatehouses where the streets
  // pass, the bastions bigger, a water gate on the west run
  const wallItems = wallRun(G.wall, "crown", { W, px: Q.px, sun, closed: true, h: 10, thick: 1.2, towerR: 4, towerEvery: 15, key: "kh-wall", id: "kh:wall" });
  for (const it0 of wallItems) {
    let it = it0;
    if (it.id === "kh:wall:tower" && G.bast.some((p) => Math.hypot(p[0] - it.x, p[1] - it.y) < 1.5)) it = { ...it, s: tower("crown", { r: 6, h: 17, top: "cone", banner: true, sun }), foot: 1.6, id: "kh:bastion" };
    if (rockF(it.x, it.y) > 0.45) continue;                      // the rock is its own wall: the curtain ends against it
    if (it.onRoad || !onWay(W, it.x, it.y, it.foot)) { items.push(it); continue; }
    if (!it.native) continue;                                   // a tower in a gate's gap: the gatehouse stands there
    const moved = refoot(W, Q, it); if (moved) items.push(moved);
  }
  // the citadel's rock top: a ring wall on its lip, the keep, the donjon, the great hall (all dark, raised by dz)
  const dz = ROCK.h, cring = [];
  for (let n = 0; n < 9; n++) { const a = (n / 9) * Math.PI * 2 + 0.3; cring.push([ROCK.x + Math.cos(a) * ROCK.rx * 0.7, ROCK.y + Math.sin(a) * ROCK.ry * 0.62]); }
  for (const it of wallRun(cring, "crown", { W, px: Q.px, sun, closed: true, h: 7, thick: 0.9, towerR: 3, gates: false, key: "kh-cit", id: "kh:cit" })) {
    const s = it.native ? darken(it.s) : it.s;
    items.push({ ...it, s, dz, id: it.id, darkLater: !it.native });
  }
  const cit = [
    { s: keep("crown", { w: 22, d: 9, h: 26, sun }), x: ROCK.x - 2.5, y: ROCK.y + 1.2 },
    { s: tower("crown", { r: 5, h: 46, top: "cone", banner: true, sun }), x: ROCK.x + 3.4, y: ROCK.y - 0.4 },
    { s: tower("crown", { r: 3, h: 34, top: "cone", banner: true, sun }), x: ROCK.x + 6.4, y: ROCK.y - 3.0 },
    { s: tower("crown", { r: 3, h: 26, top: "cone", banner: true, sun }), x: ROCK.x - 5.2, y: ROCK.y - 2.6 },
    { s: houseSprite({ w: 20, d: 7, wh: 8, roof: SLATE, wall: STONE, rise: 4, door: false }, sun), x: ROCK.x + 0.5, y: ROCK.y - 2.8 },
  ];
  for (const c of cit) items.push({ x: c.x, y: c.y, s: c.s, dz, foot: 1.2, id: "kh:citadel", darkLater: true });
  // the citadel's gate at the rock's foot, its approach from the square
  items.push({ x: 786.4, y: 734.0, s: gate("crown", { w: 15, h: 12, sun }), foot: 1, onRoad: true, id: "kh:citgate", darkLater: true });
  // the cathedral: a long slate nave, a spired tower at its west end
  items.push({ x: CATH.x + 2, y: CATH.y, s: houseSprite({ w: 30, d: 8, wh: 11, roof: SLATE, wall: STONE, rise: 4, door: false }, sun), foot: 1.4, id: "kh:cathedral" });
  items.push({ x: CATH.x - 2.4, y: CATH.y + 0.6, s: tower("crown", { r: 4, h: 28, top: "cone", sun }), foot: 1.1, id: "kh:spire" });
  for (const [x, y] of [[724, 711], [739.5, 711.5], [724.5, 718.5], [739, 718.6]]) items.push({ x, y, s: treeSprite(AUT, Math.round(x + y), sun), foot: 0.3, shadow: 0.8, id: "kh:tree" });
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
