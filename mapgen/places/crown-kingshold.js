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
import { tower, keep, gate, wallRun, emit, hidesStop, prop, scaled } from "../kit/sites.js";
import { houseSprite } from "../kit/settle.js";
import { onWay } from "../world.js";
import { roadRamp, roadHalf } from "../kit/roads.js";
import { curtain, drum, drumsAlong, alongAt } from "./crown-masonry.js";

const OWNER = "place:crown-kingshold";
const C0 = [758, 730];                      // a point inside the island (the rays start here)
const INSET = 2.6;                          // the wall stands this far in from the water's edge (the quay between)
// the citadel's rock (units; h its top over the ground): a broad, squarish crag in the north-east quarter (round 7,
// owner: "make the main castle bigger, it should be impressive"); its outline a superellipse, so its flat top holds the
// whole castle square
const ROCK = { x: 788, y: 712, rx: 20, ry: 13, h: 11 };
const WALL_H = 14;                          // (r5) the curtain's height (px at 4 px): its walk is the gatehouses' deck level
const CAST = { x: 788, y: 720 };            // the castle's front foot (the gate's sill), on the rock's top
const RAMP = { x0: 781.5, x1: 788 };        // the ramp up the rock's south face: its foot (west) .. its head at the gate
// the squares (polygons, squared to their streets): the citadel square before its gate (the Citadel Gate's stop stands
// in it), the market where the north street leaves the high street
// (painted r4 note 3, "buff out the market area a bit more": the market nearly three times its old size, its south edge
// along the march, its north edge under the first terrace's foot)
const SQ = [[[779.2, 738.6], [793.6, 738.4], [795.2, 746.8], [777.6, 747.8]], [[740.4, 737.6], [762.6, 737.2], [763.2, 748.4], [751.8, 751.7], [740.6, 755.2]]];
const MKT = { x0: 740.4, x1: 763, y0: 737.4, y1: 752 };
const inSq = (x, y, pad = 0) => SQ.some((P) => inPoly(P, x, y) || (pad > 0 && polyD(P, x, y) < pad));
const CLOSE = { x0: 718.5, y0: 701, x1: 747.5, y1: 719 };   // the cathedral close (the north-west quarter)
const CATH = { x: 734, y: 715.5 };          // the cathedral's foot: the south transept's portal (the crossing 4.5 north)
// THE TERRACES (painted r4 note 3: "make the city more tiered, like the steps going from greenwood to crown lands"): the
// city climbs from the river-side quarters in the south to the castle's rock in two broad steps, each riser an irregular
// run across the island (a jog every few units, following the streets: the cross street runs along the middle tier, the
// cathedral close stands on the top one), rising to the NORTH so its face looks south at the camera. Each riser is part
// crag, part retaining wall; the main streets climb it by a ramp, the lanes by a flight of steps. h: each step's rise.
const TIERS = [
  { h: 3.4, seed: 1001, pts: [[688, 742.4], [702, 741.4], [713, 739.6], [724, 736.2], [736, 735.4], [748, 735.6], [758, 735.2], [766, 733.6], [774, 731.4], [790, 731.2], [800, 732.6], [812, 733.4], [832, 734]] },
  { h: 3.4, seed: 1003, pts: [[688, 725], [702, 724.2], [713, 722.6], [726, 721.8], [740, 721.6], [752, 720.6], [760, 719.4], [769, 717.4], [790, 714], [832, 714]] },
];
const lineY = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let n = 1; n < P.length; n++) if (x <= P[n][0]) { const a = P[n - 1], b = P[n]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return P[P.length - 1][1]; };
// the run's jogs: a hashed offset every 3.6 units, eased between, so no riser is a ruled line
const jag = (x, s) => { const u = x / 3.6, i = Math.floor(u), f = sstep(0.25, 0.75, u - i); return (lerp(h2(i, s, 1007), h2(i + 1, s, 1007), f) - 0.5) * 1.3; };
// the nearest street to (x, y): [distance past its kerb, its half-width]
function wayNear(x, y) {
  let best = 1e9, hw = 0;
  for (const s of G.segs) { const d = segD(x, y, s.a, s.b) - s.hw; if (d < best) { best = d; hw = s.hw; } }
  return [best, hw];
}
// the riser's half-width here: a crisp face, widened to a ramp where a main street climbs it, to a flight where a lane does
function riserW(x, y) {
  if (y > CW.fy0 && y < CW.y1 && Math.abs(x - CW.x) < CW.hw + 0.6) return 1.3;     // the cathedral's flight
  const [wd, hw] = wayNear(x, y);
  if (wd > 1.5) return 0.32;
  return lerp(hw >= 0.68 ? 2.4 : 1.0, 0.32, sstep(0.15, 1.5, wd));
}
// the terraces' height over the world here (units): 0 by the walls (the town slopes down to its curtain), each step's
// rise north of its riser; o.d gets the nearest riser's signed distance (> 0 above it), o.T it, o.rw its half-width
function tierAt(x, y, o) {
  if (!G || x < G.bb[0] || x > G.bb[2] || y < G.bb[1] || y > G.bb[3]) return 0;
  const fade = sstep(1.6, 5.5, sdPoly(G.wall, x, y));
  if (fade <= 0) return 0;
  let h = 0, bd = 1e9;
  for (const T of TIERS) {
    const d = lineY(T.pts, x) + jag(x, T.seed) - y;
    if (o && Math.abs(d) < Math.abs(bd)) { bd = d; o.T = T; o.d = d; }
    if (d < -3) continue;
    if (d > 3) { h += T.h; continue; }
    const rw = riserW(x, y); if (o && o.T === T) o.rw = rw;
    h += T.h * sstep(-rw, rw, d);
  }
  if (o) o.fade = fade;
  return h * fade;
}
// THE CATHEDRAL'S APPROACH (r5 note 5, "a road with some stairs up to the doors ... a patio with trees out front"): a
// paved way north from the cross street, a broad ceremonial flight up the upper riser between low side walls, a flagged
// forecourt on the close before the south portal with two pairs of trees in stone pits; the place paints all of it
const CW = { x: 734.4, hw: 2.3, fx0: 728.4, fx1: 740.4, fy0: 715.9, y1: 725.8 };
const CW_TREES = [[729.7, 717.3], [729.7, 719.9], [739.1, 717.3], [739.1, 719.9]];
const upD = (x, y) => lineY(TIERS[1].pts, x) + jag(x, TIERS[1].seed) - y;   // > 0 above the upper riser
function inCW(x, y) {
  if (y < CW.fy0 || y > CW.y1 || x < CW.fx0 - 0.5 || x > CW.fx1 + 0.5) return false;
  if (Math.abs(x - CW.x) < CW.hw + 0.5) return true;
  return x >= CW.fx0 && x <= CW.fx1 && upD(x, y) > 0.3;
}
// a lane's flight of steps up a riser (the place paints it, so roads.js leaves it: W.paved)
function stepAt(x, y) {
  if (!G || x < G.bb[0] || x > G.bb[2] || y < G.bb[1] || y > G.bb[3]) return false;
  let near = false;
  for (const T of TIERS) if (Math.abs(lineY(T.pts, x) + jag(x, T.seed) - y) < 1.15) near = true;
  if (!near) return false;
  for (const s of G.segs) if (s.hw < 0.68 && segD(x, y, s.a, s.b) < s.hw + 0.1) return true;
  return false;
}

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

// ---------- the walls' ground (r6) ----------
let G0lane = null, G0mills = [];
const WALL_CLR = 3.6;        // the inner curtain's line from the water: its biggest tower's radius + 1.5 of dry bank
const OUT_CLR = 3.4;         // the outer curtain's (smaller towers)
// the outer ward's curtain (the owner's drawn ring, p6_after, in straight runs; kept clear of Ironmouth to the north-east
// and of the march where it turns east at y ~635); clearRing then keeps it off the river's banks
const OUTER = [[848, 708], [843, 750], [823, 781], [792, 794], [760, 795.5], [722, 790], [683, 780], [663, 759], [660, 722], [669, 689],
  [692, 662], [726, 646], [768, 645], [800, 646], [818, 651], [840, 672]];
// is there water within r of (x, y)? (a ring of 16 rays, in half-unit steps)
function wetNear(W, x, y, r) {
  if (W.waterAt(x, y)) return true;
  for (let rr = 0.5; rr <= r + 1e-6; rr += 0.5) for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8; if (W.waterAt(x + Math.cos(a) * rr, y + Math.sin(a) * rr)) return true; }
  return false;
}
// keep a closed wall line `clr` clear of the water: a point too near is pushed along dir(x, y) (away from the water) until
// dry, moving the corner it sits on or putting in a new one; a run that crosses the water (cross: the outer ward's arches
// over the Aldwater) is left as it is
function clearRing(W, ring, dir, clr, cross = false) {
  // the crossings (the outer ward's): no point within 8 units of one is pushed (the wall runs straight over to the arch)
  const xing = [];
  if (cross) for (let i = 0; i < ring.length; i++) { const A = ring[i], B = ring[(i + 1) % ring.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; for (let s = 0; s <= L; s += 0.25) { const x = A[0] + (B[0] - A[0]) * s / L, y = A[1] + (B[1] - A[1]) * s / L; if (W.waterAt(x, y)) xing.push([x, y]); } }
  for (let pass = 0; pass < 60; pass++) {     // each pass mends at most one point a run, every run
    let moved = false;
    for (let i = 0; i < ring.length; i++) {
      const A = ring[i], B = ring[(i + 1) % ring.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
      if (cross) { let wet = false; for (let s = 0; s <= L && !wet; s += 0.25) if (W.waterAt(A[0] + (B[0] - A[0]) * s / L, A[1] + (B[1] - A[1]) * s / L)) wet = true; if (wet) continue; }
      for (let s = 0; s <= L; s += 0.5) {
        const x = A[0] + (B[0] - A[0]) * s / L, y = A[1] + (B[1] - A[1]) * s / L;
        if (xing.some(([qx, qy]) => Math.hypot(qx - x, qy - y) < (cross ? 8 : 0.3)) || !wetNear(W, x, y, clr)) continue;
        const [dx0, dy0] = dir(x, y), dl = Math.hypot(dx0, dy0) || 1;
        let px = x, py = y;
        for (let k = 0; k < 60 && wetNear(W, px, py, clr); k++) { px += (dx0 / dl) * 0.3; py += (dy0 / dl) * 0.3; }
        if (wetNear(W, px, py, clr)) { xing.push([x, y]); continue; }   // cannot be cleared (a bridge head): left to its gate
        if (s < 1) ring[i] = [px, py]; else if (s > L - 1) ring[(i + 1) % ring.length] = [px, py]; else ring.splice(i + 1, 0, [px, py]);
        moved = true; break;
      }
    }
    if (!moved) break;
  }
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
  // (r6 note 8, "were kina going in to the river here") the curtain and its towers stand on DRY bank: every point of the
  // wall's line keeps WALL_CLR units clear of the water (a tower's radius plus 1.5 of bank), pulled in toward the city
  // where it was not, a new corner put in where a straight run cut across a bend of the river
  clearRing(W, wall, (x, y) => [C0[0] - x, C0[1] - y], WALL_CLR);
  for (let i = 0; i < bast.length; i++) { let best = 0; for (let j = 1; j < wall.length; j++) if (Math.hypot(wall[j][0] - bast[i][0], wall[j][1] - bast[i][1]) < Math.hypot(wall[best][0] - bast[i][0], wall[best][1] - bast[i][1])) best = j; bast[i] = wall[best]; }


  // the streets (ways). Each crossing runs STRAIGHT over the water (the deck is the street continued).
  const ways = [];
  const addW = (pts, kind, hw) => { M.addWay(W, { pts, kind, hw, owner: OWNER }); ways.push({ pts, kind, hw }); };
  // a point on the march (snapped from a guess near it)
  const onM = (x, y) => { const q = W.roadIx.near(x, y, 8); if (!q) return [x, y]; const s = q.s; return [s.ax + q.t * (s.bx - s.ax), s.ay + q.t * (s.by - s.ay)]; };
  const mN = onM(751.5, 753), mS = onM(766, 749);
  addW([[mN[0], mN[1] - 1], [751.2, 735], [750.6, 712], [750.5, 704], [750.5, 683]], "street", 0.9);          // the north street, its bridge
  // the north road: (r6) on through the outer ward's north gate to the march where it turns east for Ironmouth
  // (r8 note 1) square through the outer north gate: straight north across the wall line, bending on either side
  addW([[750.5, 683], [751.6, 676], [754, 667], [757.5, 657.5], [760.6, 651], [761.7, 648.6], [761.7, 641.6], [763.6, 638.4], [775, 636.6], onM(789.6, 634.8)], "road", 1.0);
  addW([[788.5, 744.4], [798, 745.2], [819, 745.2]], "street", 0.9);                                          // the east street, its bridge
  // the east road: (r8 note 1) square through the outer east gate, ending just past its arch (the old stub beyond is gone)
  addW([[819, 745.2], [828, 743.4], [835.8, 739.6], [840.6, 735.5], [848.8, 736.4]], "road", 1.0);
  // (full paint, the open ask: no gate onto nothing) a field track on from the east gate's road along the fields' south
  // side to the march where it comes down past the Moor Tarn
  addW([[848.8, 736.4], [858, 739.5], [870, 740.5], [882, 735], [891, 726], onM(896.5, 718)], "track", 0.6);
  addW([[mS[0], mS[1] + 1], [766, 757], [766.2, 777]], "street", 0.85);                                       // the south street, its bridge
  // (r7 note 4, "seemingly a road to nowhere? Seems unnecesary") no road out through the outer wall's south: the south
  // bridge lands in the ward, and a lane runs from its foot along the ward to the east road (laid below, once the outer
  // ring is known)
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
  clearRing(W, wall, (x, y) => [C0[0] - x, C0[1] - y], WALL_CLR);      // (r6) a corner dropped for a gate must not let the run cut into the river
  // claims: the island (no trees, no fields, no settle), and the suburbs' ground along the roads out
  M.claim(W, { pts: isle, noTrees: true }, OWNER);
  // (r6 note 1) THE OUTER WARD: "a secondary wall along this white circle, and then this area can have like stables and
  // some ranches and vegetable gardens". Its curtain follows the owner's ring in straight runs, kept off the river bank;
  // where the Aldwater comes in and goes out it crosses on water arches. The whole ward is this place's ground.
  const outer = OUTER.map((p) => p.slice());
  clearRing(W, outer, (x, y) => [x - C0[0], y - C0[1]], OUT_CLR, true);
  M.claim(W, { pts: outer, noTrees: true }, OWNER);
  // (r8 note 1, the red lane through the outer south-west gate) the skirt outside the south-west wall is the town's too:
  // settle's march villages keep off it, so no village lane is laid from the march up through that wall
  M.claim(W, { pts: [[736, 792.5], [722, 790], [683, 780], [668, 765], [661, 770], [678, 789], [719, 799.5], [735, 802]] }, OWNER);
  // (r7) THE WARD LANE: from the south bridge's foot east along the ward, midway between the outer wall and the river,
  // to the east road inside the east gate (the outflow lies west of the bridge, so the lane runs east, not west)
  {
    const oring = [...outer, outer[0]], ocum = [0];
    for (let n = 1; n < oring.length; n++) ocum.push(ocum[n - 1] + Math.hypot(oring[n][0] - oring[n - 1][0], oring[n][1] - oring[n - 1][1]));
    const aOf = (px0, py0) => { let best = 1e9, a = 0; for (let n = 1; n < oring.length; n++) { const A = oring[n - 1], B = oring[n], dx = B[0] - A[0], dy = B[1] - A[1], l = dx * dx + dy * dy || 1, t = clamp(((px0 - A[0]) * dx + (py0 - A[1]) * dy) / l), d = Math.hypot(px0 - A[0] - t * dx, py0 - A[1] - t * dy); if (d < best) { best = d; a = ocum[n - 1] + t * Math.sqrt(l); } } return a; };
    const foot = [766.2, 777], join = [834, 740.8], aS = aOf(foot[0], foot[1] + 6), aE = aOf(join[0], join[1]);
    // the lane keeps 2.6 off the river where the strip is narrow (so the outer wall, standing in front, does not hide
    // it), 6 where it is wide enough for a mill between lane and river
    const mid = [], cand = [];
    for (let a = aE + 7; a <= aS - 3; a += 1.5) {
      const [x, y] = alongAt(oring, a), dx = C0[0] - x, dy = C0[1] - y, l = Math.hypot(dx, dy);
      let t = 2.5; while (t < 30 && !W.waterAt(x + dx / l * t, y + dy / l * t)) t += 0.25;
      const wide = t >= 12, m = Math.max(2.6, t - (wide ? 6 : 2.6));
      mid.push([x + dx / l * m, y + dy / l * m]);
      if (wide) cand.push({ a, ex: x + dx / l * t, ey: y + dy / l * t, nx: dx / l, ny: dy / l });
    }
    // (r7 note 4) the mills on the river's bank between the lane and the water, reached from the lane
    const lane = dp([join, ...mid, [foot[0] + 1.5, foot[1] + 5], foot], 0.5);
    const laneD = (x, y) => { let d = 1e9; for (let i = 0; i + 1 < lane.length; i++) d = Math.min(d, segD(x, y, lane[i], lane[i + 1])); return d; };
    const mills = [];
    for (const c of cand) {
      const hx0 = c.ex - c.nx * 2.9, hy0 = c.ey - c.ny * 2.9;
      if (laneD(hx0, hy0) < 3.4 || laneD(hx0 + 2.3, hy0) < 2.6 || laneD(hx0 - 2.3, hy0) < 2.6) continue;     // the house and its wheel clear of the lane
      if (!mills.some((q) => Math.abs(q.a - c.a) < 16) && mills.length < 2 && c.a > aE + 12) mills.push(c);
    }
    G0mills = mills;
    addW(lane, "road", 0.8);
    G0lane = lane;
    // and a ring lane round the ward's west and north, midway between the wall and the river, from the march inside its
    // gate to the north road (so the ward's big west and north are lanes' land, cut into plots, not one field)
    const mj = onM(719.5, 779), nj = [754.6, 664], aM = aOf(mj[0], mj[1] + 9), aN = aOf(nj[0], nj[1] - 19), ring2 = [];
    for (let a = aM + 6; a <= aN - 6; a += 1.5) {
      const [x, y] = alongAt(oring, a), dx = C0[0] - x, dy = C0[1] - y, l = Math.hypot(dx, dy);
      let t = 2.5; while (t < 40 && !W.waterAt(x + dx / l * t, y + dy / l * t)) t += 0.25;
      const m = (2.6 + Math.max(2.6, t - 2.6)) / 2;
      ring2.push([x + dx / l * m, y + dy / l * m]);
    }
    if (ring2.length > 2) addW(dp([mj, ...ring2, nj], 0.6), "road", 0.8);
    // (r8 note 1, the owner's yellow lines, "interior highway type deal") the ward road round the north-east, from the
    // north road to the east road, midway between the outer wall and the island (it bridges the incoming Aldwater),
    // and the south bank road between the two south bridges (it bridges the outflow)
    const otot = ocum[ocum.length - 1], ne = [], aN2 = aOf(761.7, 645.2), aE2 = aOf(844.7, 735.9);
    for (let a = aN2 + 7; a <= aE2 + otot - 7; a += 1.5) {
      const [x, y] = alongAt(oring, a % otot), dx = C0[0] - x, dy = C0[1] - y, l = Math.hypot(dx, dy);
      let t = 2.5; while (t < 60 && !inPoly(isle, x + dx / l * t, y + dy / l * t)) t += 0.25;
      const m = Math.max(4, t * 0.42);
      ne.push([x + dx / l * m, y + dy / l * m]);
    }
    // (r9, "make it go like dat") the ward road leaves the north road at the SAME point the west ring lane meets it,
    // running straight on east as one through road (a clean crossing): the old diagonal spur up to the road is gone
    const neRoad = dp([nj, ...ne.filter((p) => p[0] >= 766), [833, 741.2]], 0.6);
    addW(neRoad, "road", 0.8);
    // the south bank road: off the south bridge's landing, square across the outflow just below its mouth, then west
    // along the bank 1.6 off the water (so the outer wall in front does not hide it) to the march
    const bankY = (x) => { let y = 770, wet = false; while (y < 792 && !(wet && !W.waterAt(x, y))) { if (W.waterAt(x, y)) wet = true; y += 0.25; } return wet ? y : null; };
    let land = 783; while (land < 792 && W.waterAt(766.2, land)) land += 0.25;            // the south bridge's landing
    const yX = land + 1.6;                                                                  // where it crosses the outflow
    let east = 766.2; while (east > 745 && !W.waterAt(east, yX)) east -= 0.2;
    let westX = east; while (westX > 745 && W.waterAt(westX, yX)) westX -= 0.2;
    const sb = [];
    for (let x = Math.floor(westX - 4); x >= 728; x -= 2) { const y = bankY(x); if (y != null) sb.push([x, Math.min(y + 1.6, 789)]); }
    const sbRoad = dp([[766.2, 777], [766.2, land + 0.4], [east + 1.4, yX], [westX - 1.4, yX], ...sb, onM(722.4, 780.5)], 0.5);
    addW(sbRoad, "road", 0.8);
    // bridges where these roads cross water
    const before = recs.length;
    for (const [line, hw] of [[neRoad, 0.8], [sbRoad, 0.8]]) {
      let run = null;
      for (let i = line === sbRoad ? 1 : 0; i + 1 < line.length; i++) {      // (the south road's first leg is the old bridge)
        const A = line[i], B = line[i + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]);
        for (let u = 0; u <= L; u += 0.25) {
          const x = A[0] + (B[0] - A[0]) * u / L, y = A[1] + (B[1] - A[1]) * u / L, wet = W.waterAt(x, y) === "river";
          if (wet && !run) run = { pts: [] };
          if (wet) run.pts.push([x, y, Math.atan2(B[1] - A[1], B[0] - A[0])]);
          if (!wet && run) { const m = run.pts[run.pts.length >> 1]; cross([m[0], m[1]], m[2], hw, "The Aldwater"); run = null; }
        }
      }
    }
    W.bridges.push(...recs.slice(before));
  }
  const corridor = (pts, w) => { const L = [], Rr = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); Rr.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); } return [...L, ...Rr.reverse()]; };
  const subN = [[750.5, 683], [751.6, 676], [754, 667], [757.5, 655]], subE = [[819, 745.2], [828, 743.4], [838, 739.2], [850, 733]], subS = [[766.2, 777], [767, 786], [766.4, 797]];
  for (const p of [subN, subE]) M.claim(W, { pts: corridor(p, 13), noTrees: true }, OWNER);
  // the march south of the city's bridge (a suburb at the bridge's foot): its points, snapped
  const subM = [onM(722.5, 768.5), onM(718.6, 776), onM(715.6, 784), onM(713.6, 792)];
  M.claim(W, { pts: corridor(subM, 11), noTrees: true }, OWNER);
  // the suburbs' streets: [points, which sides (+1 the street's left as it runs, -1 its right), half-width, seed]
  const subs = [[subN, [1, -1], 1.0, 4101], [subE, [1, -1], 1.0, 4102], [subS, [-1], 1.0, 4103], [subM, [1, -1], 1.5, 4104]];
  G = { mills: G0mills, outer, isle, bank, wall, bast, crossAt, ways, recs, subs, wgate, bb: [Math.min(...isle.map((p) => p[0])) - 1, Math.min(...isle.map((p) => p[1])) - 1, Math.max(...isle.map((p) => p[0])) + 1, Math.max(...isle.map((p) => p[1])) + 1] };
  G.segs = []; for (const w of ways) for (let i = 0; i + 1 < w.pts.length; i++) G.segs.push({ a: w.pts[i], b: w.pts[i + 1], hw: w.hw });
  W.kingshold = G;
  // the squares are paved as one with the streets running in (roads.js skips W.paved ground), and so are the lanes'
  // flights of steps up the terraces (painted here, tread by tread)
  (W.paved ||= []).push((x, y) => inSq(x, y) || stepAt(x, y) || inCW(x, y));
}

// ---------- a terrace's riser (painted r4 note 3) ----------
// zf: 0 at the riser's foot .. 1 at its lip. A lane's flight: treads lit, risers dark. Elsewhere part retaining wall
// (coursed blocks, a lit coping on top, a dark wet foot, rain streaks) and part crag (ledges with lit tops, cracks, a
// turf lip, scree at the foot), changing every few units along the run; a ramp's flanks are always walling.
function riserPaint(x, y, to, lt, L) {
  const rw = to.rw || 0.32, zf = sstep(-rw, rw, to.d), e = 0.18;
  const gx = tierAt(x + e, y) - tierAt(x - e, y), gy = tierAt(x, y + e) - tierAt(x, y - e);
  const nx = -gx / (2 * e), ny = -gy / (2 * e), nl = Math.hypot(nx, ny, 1);
  const li = clamp(0.3 + 0.7 * (nx * L[0] + ny * L[1] + L[2]) / nl);
  let t, c;
  if (stepAt(x, y)) {
    const n = Math.round(to.T.h * 3), q = zf * n, fq = q - Math.floor(q);
    t = fq > 0.42 ? 0.5 + lt * 0.2 : 0.24; c = rp(PAVE, t);
    return [c, t];
  }
  const ramp = rw > 0.6, mason = ramp || vn(x / 5.5, to.T.seed * 0.01, 1011) > 0.46;
  if (zf > 0.86) {                                                   // the lip: a lit coping, or the turf's edge
    if (mason) { t = 0.46 + lt * 0.25; c = rp(PAVE, t); }                 // (r5) a modest lit top course, no white line
    else { t = 0.55 + lt * 0.3 + (h2(Math.floor(x * 4), Math.floor(y * 4), 1021) - 0.5) * 0.2; c = rp(LAWN, t); }
  } else if (zf < 0.1) {                                             // the foot: wet stone and scree
    const g = h2(Math.floor(x * 4), Math.floor(y * 4), 1023);
    t = mason ? 0.14 : 0.2 + g * 0.35; c = rp(mason ? CSTONE : STONE, t);
  } else if (mason) {
    const zr = zf * to.T.h * 3.4, row = Math.floor(zr), fz = zr - row;
    const u = x * 1.7 + (row & 1) * 0.5 + h2(row, 0, 1012) * 0.3, blk = Math.floor(u);
    t = 0.12 + 0.52 * li + (h2(blk, row, 1013) - 0.5) * 0.16;
    if (fz < 0.2 || u - blk < 0.1) t -= 0.14;                          // the joints
    if (h2(Math.floor(x * 4), 0, 1015) < 0.07 && zf > 0.3) t -= 0.12;   // a rain streak from the coping
    c = rp(CSTONE, t);
  } else {
    const band = zf * 2.6 + (vn(x * 0.9, y, 1017) - 0.5) * 0.7, bf = band - Math.floor(band);
    const ledge = bf > 0.8 ? 0.2 : bf < 0.16 ? -0.1 : 0;
    const crk = (h2(Math.floor(x * 2.5), Math.floor(band), 1019) < 0.13 && bf > 0.2) ? -0.22 : 0;
    t = 0.1 + 0.55 * li + ledge + crk + (vn(x * 3, y * 3, 1025) - 0.5) * 0.1;
    c = rp(STONE, t);
  }
  return [c, t];
}

// ---------- the layer: the city's ground, the quays, the rock ----------
function layer(S, W) {
  if (!G) return;
  wardLayer(S, W);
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
      const rf = rockF(x, y), to = {}, th = sd > 0.6 ? tierAt(x, y, to) : 0;
      if (rf > 0.002 && ROCK.h * rf > th + 0.05) {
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
        S.h[k] += th;
        if (inCW(x, y)) {
          // the cathedral's approach: one paved surface with the streets (their own ramp), the flight, the forecourt
          const rpv = roadRamp(S.region[k], "street"), n = rpv.length, sh = S.shade[k] ? -1 : 0, at = (q) => rpv[clamp(q + sh, 0, n - 1)];
          const ud = upD(x, y), off = Math.abs(x - CW.x), rw = 1.3;
          let cc;
          if (Math.abs(ud) < rw + 0.1 && off < CW.hw + 0.5) {
            const zf = sstep(-rw, rw, ud);
            if (off > CW.hw) cc = rp(CSTONE, zf > 0.85 ? 0.5 + lt * 0.2 : 0.22 + zf * 0.18);   // the low side walls
            else { const q = zf * 12, fq = q - Math.floor(q); cc = fq > 0.4 ? at(3) : fq > 0.25 ? at(2) : at(0); }   // treads lit, risers dark
          } else {
            const AX = S.AX + i - 1, AY = S.AY + j - 1;
            const pit = CW_TREES.some(([tx, ty]) => Math.hypot(x - tx, (y - ty) * 1.4) < 0.75);
            const soil = CW_TREES.some(([tx, ty]) => Math.hypot(x - tx, (y - ty) * 1.4) < 0.45);
            if (soil) cc = rp(SOIL, 0.35);
            else if (pit) cc = rp(CSTONE, 0.42 + lt * 0.2);
            else if (px < 3) cc = at(2);
            else { const fx = Math.floor(AX / 5 + (Math.floor(AY / 3) & 1) * 0.5), fy = Math.floor(AY / 3); cc = (AY % 3 === 0 || (AX + (fy & 1) * 2) % 5 === 0) ? at(1) : at(h2(fx, fy, 1041) > 0.6 ? 3 : 2); }   // flags
          }
          S.rgb[k * 3] = cc[0]; S.rgb[k * 3 + 1] = cc[1]; S.rgb[k * 3 + 2] = cc[2];
          continue;
        }
        if (to.T && Math.abs(to.d) < (to.rw || 0.32) + 0.12 && to.fade > 0.15) {
          [c, t] = riserPaint(x, y, to, lt, L);
        } else {
          if (inSq(x, y)) {
            // a square (painted r3 note 2): the streets' own setts carried across it, so every street that runs in
            // meets it as ONE surface (roads.js leaves W.paved ground to us); the same pattern, art px and shade
            const rpv = roadRamp(S.region[k], "street"), n = rpv.length, sh = S.shade[k] ? -1 : 0;
            const AX = S.AX + i - 1, AY = S.AY + j - 1, at = (q) => rpv[clamp(q + sh, 0, n - 1)];
            let cc;
            if (px < 3) cc = rpv[S.shade[k] ? 1 : 2];
            else { const row = AY >> 1, lx = (AX + (row & 1) * 2) & 3, cell = h2((AX + (row & 1) * 2) >> 2, row, 71); cc = ((AY & 1) && lx === 3) ? at(1) : at(cell > 0.7 ? 3 : 2); }
            // (r8, the owner's rule for every road: flat, no light edge one side and dark the other) where the square meets
            // what is not road: one flat edge tone all round and a soft dithered verge inside it
            const e = Math.max(0.3, 1.05 / px);
            if (px >= 3 && SQ.some((Q) => inPoly(Q, x, y) && polyD(Q, x, y) < 2 * e)) {
              for (const [dx, dy] of [[-e, 0], [0, -e], [e, 0], [0, e], [-2 * e, 0], [0, -2 * e], [2 * e, 0], [0, 2 * e]]) {
                const qx = x + dx, qy = y + dy, near = Math.abs(dx) + Math.abs(dy) < 1.5 * e;
                if (!inSq(qx, qy) && !onWay(W, qx, qy, 0)) { if (near || ((AX + AY) & 1)) cc = at(1); break; }
              }
            }
            S.rgb[k * 3] = cc[0]; S.rgb[k * 3 + 1] = cc[1]; S.rgb[k * 3 + 2] = cc[2];
            continue;
          } else if (x > CLOSE.x0 && x < CLOSE.x1 && y > CLOSE.y0 && y < CLOSE.y1) {
            // the cathedral close: a lawn, a gravel walk round it
            const edge = Math.min(x - CLOSE.x0, CLOSE.x1 - x, y - CLOSE.y0, CLOSE.y1 - y);
            if (edge < 0.8) { t = 0.45 + lt * 0.25; c = rp(PAVE, t); }
            else { t = 0.5 + lt * 0.4 + (vn(x * 2, y * 2, 927) - 0.5) * 0.25; c = rp(LAWN, t); }
          } else {
            // the town's lanes and yards between the houses: dark cobbles, a little trodden earth
            t = 0.32 + lt * 0.3 + (h2(ax >> 1, ay >> 1, 929) - 0.5) * 0.18 + (((ax + ay) & 3) === 0 ? -0.06 : 0) + th * 0.012;   // a higher step a touch lighter
            c = rp(PAVE, t);
            if (vn(x / 3, y / 3, 931) > 0.72) c = mix(c, [86, 70, 50], 0.35);
          }
        }
      }
      // the riser's shadow on the step below it (the light falls from the north-west, over the lip)
      if (to.T && to.d < -(to.rw || 0.32) && to.d > -(to.rw || 0.32) - 1.6 + (vn(x * 1.3, y, 1027) - 0.5) * 0.5 && to.fade > 0.15) c = mix(c, [30, 26, 36], 0.42);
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
// (r4) the masonry's warm grey lifted toward Kingshold's own pale limestone (the blue cones, banners and windows kept)
const PALE = new WeakMap(), CREAM = hx("#e6dcc6");
function paleStone(it) {
  const s = it.s; let o = PALE.get(s);
  if (!o) {
    o = { ...s, c: s.c.map((c) => (!c || (c[2] > c[0] + 12) ? c : mix(c, CREAM, 0.16))), lk: s.lk };
    PALE.set(s, o);
  }
  return { ...it, s: o };
}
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
    const s = sprite(6, 6, 3, 5), A = [[hx("#a83a2a"), hx("#e0d0b0")], [hx("#2c4a9a"), hx("#e0d0b0")], [hx("#4e7a2e"), hx("#d8c890")], [hx("#c89a2a"), hx("#7a3a22")], [hx("#6a3a7a"), hx("#e0d0b0")]][v];
    for (let i = 0; i < 6; i++) { sset(s, i, 0, A[i & 1][0] ? A[i & 1] : A[0], 0.8); sset(s, i, 1, A[i & 1], 0.55); }
    for (let j = 2; j < 6; j++) { sset(s, 0, j, TIMBER[1], 0.4); sset(s, 5, j, TIMBER[1], 0.4); }
    for (let i = 1; i < 5; i++) { sset(s, i, 3, TIMBER[3], 0.7); sset(s, i, 4, TIMBER[1], 0.3); }
    sset(s, 2, 2, hx("#c8a040"), 0.7); sset(s, 3, 2, hx("#8a5a3a"), 0.6);
    return s;
  });
}
// (r4) a handcart: a plank bed on two spoked wheels, shafts out to the west, a load (sacks, a hay heap, casks) by v
function cartSprite(v) {
  return cached(`kh:cart:${v}`, () => {
    const s = sprite(9, 6, 5, 5), LOAD = [[hx("#c8b48a"), hx("#9c8660")], [hx("#d8c060"), hx("#a89038")], [hx("#7a5a3a"), hx("#54402a")]][v];
    for (let i = 2; i < 9; i++) { sset(s, i, 3, TIMBER[3], 0.75); sset(s, i, 4, TIMBER[1], 0.35); }
    sset(s, 0, 3, TIMBER[2], 0.5); sset(s, 1, 3, TIMBER[2], 0.5);                        // the shafts
    for (let i = 3; i < 8; i++) for (let j = 1; j < 3; j++) if (!(j === 1 && (i === 3 || i === 7))) sset(s, i, j, LOAD[(i + j) % 2 && j === 2 ? 1 : 0], j === 1 ? 0.8 : 0.55);
    for (const wx of [3, 7]) { sset(s, wx, 5, hx("#2a221c"), 0.3); sset(s, wx - 1, 4, hx("#3a2e24"), 0.35); sset(s, wx + 1, 4, hx("#3a2e24"), 0.35); }
    return s;
  });
}
// (r4) a cluster of casks: two or three hooped barrels
function barrelsSprite(v) {
  return cached(`kh:barrels:${v}`, () => {
    const s = sprite(6, 4, 3, 3), at = v ? [[0, 1], [2, 1], [1, 0], [4, 1]] : [[0, 1], [2, 1], [4, 1]];
    for (const [i, j] of at) {
      sset(s, i, j, TIMBER[3], 0.8); sset(s, i + 1, j, TIMBER[2], 0.6);
      sset(s, i, j + 1, hx("#4a4038"), 0.45); sset(s, i + 1, j + 1, TIMBER[1], 0.35);
      sset(s, i, j + 2, TIMBER[1], 0.3); sset(s, i + 1, j + 2, TIMBER[0], 0.25);
    }
    return s;
  });
}
// (r4) the market fountain: an octagonal stone basin of bright water, a column with a bowl spilling into it
function fountainSprite() {
  return cached("kh:fountain", () => {
    const s = sprite(15, 13, 7, 11), W2 = [hx("#2e5c7a"), hx("#4a82a2"), hx("#8cbcd2"), hx("#e8f4f8")];
    for (let j = 7; j <= 12; j++) for (let i = 0; i < 15; i++) {
      const dx = (i - 7) / 7.4, dy = (j - 9.6) / 2.9, d = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.74);
      if (d > 1.02) continue;
      if (d > 0.76) sset(s, i, j, rp(LIME, j >= 10 ? (j === 12 ? 0.3 : 0.5) : 0.95), j >= 10 ? 0.5 : 0.85);   // the rim
      else sset(s, i, j, W2[(i * 3 + j) % 7 === 0 ? 3 : j < 9 ? 1 : (i + j) % 3 === 0 ? 2 : 0], 0.7);
    }
    for (let j = 2; j <= 9; j++) { sset(s, 7, j, rp(LIME, 0.9), 0.8); sset(s, 8, j, rp(LIME, 0.5), 0.5); }
    for (let i = 4; i <= 11; i++) { sset(s, i, 3, rp(LIME, i < 8 ? 0.92 : 0.62), 0.8); sset(s, i, 4, rp(LIME, 0.35), 0.4); }
    sset(s, 7, 1, W2[3], 0.9); sset(s, 7, 0, W2[2], 0.8); sset(s, 6, 1, W2[2], 0.7); sset(s, 8, 1, W2[2], 0.7);
    for (const i of [4, 11]) { sset(s, i, 5, W2[2], 0.7); sset(s, i, 6, W2[1], 0.6); sset(s, i, 7, W2[3], 0.6); }
    return s;
  });
}
// (r4) THE GUILDHALL on the market's north-east side: an open arcade on the ground floor (the market runs under it),
// a row of tall windows above, a steep tile roof with a little slate bell turret on its ridge, a clock in its gable
function guildhallSprite(sun) {
  const lw = sunLeft(sun);
  return cached(`kh:guildhall:${sun.id}:${lw ? 1 : 0}`, () => {
    const P = [], S = CSTONE, X0 = -14, X1 = 14, Y0 = -12, Y1 = 0, EH = 18;
    P.push(box(X0, X1, Y0, Y1, 0, EH, S, 1, (x, y, z, f, t) => {
      if (f !== "S") return null;
      const e0 = x - X0, e1 = X1 - x;
      if (e0 < 1.6 || e1 < 1.6) return { t: (Math.floor(z / 2) % 2 ? 0.92 : 0.78) };       // quoins
      const bay = (x - X0 - 2) / 6, bi = Math.floor(bay), dx = Math.abs(bay - bi - 0.5) * 6;
      if (z < 8) {                                                                    // the open arcade, four bays
        const top = 5 + Math.sqrt(Math.max(0, 4 - dx * dx)) * 0.9;
        if (dx < 2 && z < top) return { t: z < 1 ? 0.12 : 0.03 + z * 0.006, ramp: S };
        if (dx < 2.6 && z < top + 1) return { t: 0.9 };
        return { t: courses(x, z, t, EH) };
      }
      if (Math.abs(z - 8.5) < 0.6) return { t: 0.9 };                                // the string course
      if (z > 10 && z < 15 && dx < 0.8) return { t: z > 14 ? 0.3 : 0.06, ramp: SLATE };   // a window a bay
      if (Math.abs(z - 9.6) < 0.5 && dx < 1.4) return { t: 0.86 };                   // its sill
      return { t: courses(x, z, t, EH) };
    }));
    P.push(roof(X0 - 0.5, X1 + 0.5, Y0 - 0.5, Y1 + 0.5, EH, 9, "x", TILE, 2));
    // the bell turret: a little square lantern, open, under a slate spike
    P.push(box(-2, 2, -8, -4, EH + 6, EH + 12, S, 3, (x, y, z, f) => (f === "S" && Math.abs(x) < 1 && z > EH + 8 && z < EH + 11 ? { t: 0.05, ramp: S } : null)));
    P.push(pyramid(0, -6, 2.6, EH + 12, 7, SLATE, 4));
    const [sp] = model(P, sun, [0]);
    // a gilt weathercock, the town's blue banner on the west end
    const i = sp.ox, j = sp.oy - 6 - (EH + 19);
    sset(sp, i, j, hx("#e0b84a"), 0.9); sset(sp, i, j - 1, hx("#e0b84a"), 0.9); sset(sp, i + 1, j - 1, hx("#a88a30"), 0.6);
    return sp;
  });
}
// (r4) the market place: the guildhall on its north-east, the fountain and the old cross, rows of stalls under striped
// awnings, carts, casks and a well; nothing on the streets running through it (the north street, the march)
function marketItems(W, sun, items) {
  const put = (x, y, s, foot, id, ok = true) => { if (ok && !onWay(W, x, y, foot + 0.15) && inPoly(SQ[1], x, y)) items.push({ x, y, s, foot, id }); };
  put(758.6, 741.2, guildhallSprite(sun), 1.4, "kh:guildhall");
  put(745.6, 744.8, fountainSprite(), 0.7, "kh:fountain");
  put(755.6, 748.6, prop("cross", "crown", { sun }), 0.4, "kh:cross");
  put(742.2, 751.0, prop("well", "crown", { sun }), 0.5, "kh:well");
  let n = 0;
  // the stall rows: along the north edge, two rows in the west half, a row before the guildhall, one by the march
  const rows = [[741.8, 739.4, 748.8], [741.8, 742.2, 744.0], [748.0, 742.2, 749.2], [742.0, 747.6, 744.4], [747.6, 747.4, 749.4],
    [753.4, 739.8, 755.6], [753.4, 744.2, 762.2], [753.2, 746.8, 757.2], [744.8, 750.4, 749.6]];
  for (const [xa, y, xb] of rows) for (let x = xa; x <= xb + 0.01; x += 2.2) put(x + (h2(Math.round(x * 5), Math.round(y * 5), 1031) - 0.5) * 0.3, y, stallSprite(n++ % 5), 0.5, "kh:stall");
  for (const [x, y, v] of [[750.2, 739.8, 0], [753.0, 749.8, 1], [761.6, 746.6, 2], [745.0, 753.0, 0], [758.6, 749.0, 1]]) put(x, y, cartSprite(v), 0.6, "kh:cart");
  for (const [x, y, v] of [[744.0, 739.8, 1], [752.8, 742.8, 0], [760.6, 744.0, 1], [747.8, 745.6, 0], [756.8, 744.3, 0], [741.4, 745.6, 1]]) put(x, y, barrelsSprite(v), 0.4, "kh:casks");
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
    if (x > CW.fx0 - 2.2 && x < CW.fx1 + 2.2 && y > CW.fy0 - 0.5 && y < CW.y1 + 2.4 && (inCW(x, y) || inCW(x - 1.4, y) || inCW(x + 1.4, y) || inCW(x, y - 1.2) || Math.abs(x - CW.x) < CW.hw + 2)) continue;   // (r5) the cathedral's approach kept clear
    if (x > CLOSE.x0 - 1 && x < CLOSE.x1 + 1 && y > CLOSE.y0 - 0.6 && y < CLOSE.y1 + 1.6) continue;
    if (onWay(W, x, y, 1.0)) continue;
    const lk = houseLook(x, y);
    if (hidesStop(W, x, y, lk.d + lk.wh + 6, lk.w + 2)) continue;
    // (r4) each house on ONE terrace: none on a riser, none in the lane along a riser's foot (so its face shows) or
    // on its lip; its back (d/4 units north) on the same step as its front
    const to = {}, dz = tierAt(x, y, to), back = tierAt(x, y - lk.d / 4 - 0.3);
    if (to.T && to.d > -2.0 && to.d < 0.9 && to.fade > 0.15) continue;
    if (Math.abs(back - dz) > 0.25) continue;
    out.push({ x, y, lk, dz });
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
// a gatehouse's measures (model px, 4 a unit) at scale k: (r6 note 7, "make the gates here bigger too") the inner ring's
// at 1.4, the outer ward's a little smaller; span: a WATER gate, the half-width of the river it arches over (px)
// skew: the angle between the road and the gate's own axis (r8 note 1, "the gate should always go with the wall first":
// a gate is turned square to its wall and a road that meets the wall slantwise passes a wider arch)
function gateDims(roadHw, k, span, skew = 0) {
  const sk = Math.min(0.75, Math.abs(skew));
  const aw2 = span ? 0 : Math.max(4 * k, (roadHw * 4 / Math.cos(sk) + 1) * k) + 5 * k * Math.tan(sk), BH = Math.round(WALL_H * k), hu = 5 * k, pier = 2.5 * k, tw = 4.5 * k;
  const hv = (span || aw2) + pier, TH = BH + Math.round(7 * k);
  return { aw2, BH, hu, pier, tw, hv, TH, spring: span ? 2 : Math.max(4.5, BH - 3.2 - aw2 * 0.95), GH: (hv + 2 * tw) / 4 - 0.35 };
}
// (r7 note 5, "the wall should be covering the gate here, not vice versa") the gatehouse's FRONT in world y: the curtain
// keeps its pixels nearer than this (crown-masonry's front.footY), so on an up-screen wall the run and tower south of the
// gate cover the gatehouse's lower part, while an across-screen gate still stands whole in front of its wall
function gateFootY(y, ang, roadHw, k, span = 0, skew = 0) {
  const D = gateDims(roadHw, k, span, skew), c = Math.abs(Math.cos(ang)), sn = Math.abs(Math.sin(ang));
  return y + (sn * Math.max(D.hu, D.tw) + c * (D.hv + 2 * D.tw)) / 4 - 0.3;
}
// the gate on a wall line at distance a along it, for a road heading roadAng: turned square to the wall there (the
// wall first), and the skew the road meets it at
function wallGate(ring, cum, a, roadAng) {
  let n = 1; while (n < ring.length - 1 && cum[n] < a) n++;
  const A = ring[n - 1], B = ring[n], th = Math.atan2(B[1] - A[1], B[0] - A[0]);
  let ang = th + Math.PI / 2, d = Math.atan2(Math.sin(roadAng - ang), Math.cos(roadAng - ang));
  if (Math.abs(d) > Math.PI / 2) { ang += Math.PI; d = Math.atan2(Math.sin(roadAng - ang), Math.cos(roadAng - ang)); }
  return { ang, skew: Math.abs(d) };
}
function cityGate(ang, roadHw, sun, k = 1.4, span = 0, skew = 0) {
  const lw = sunLeft(sun), aq = Math.round(((ang % Math.PI) + Math.PI) % Math.PI * 24 / Math.PI) % 24, sq = Math.round(Math.min(0.75, skew) * 20) / 20;
  return cached(`kh:gate:${aq}:${roadHw.toFixed(2)}:${k}:${span.toFixed(1)}:${sq}:${sun.id}:${lw ? 1 : 0}`, () => {
    const a = (aq * Math.PI) / 24, S = CSTONE, P = [];
    // (r5 note 3) the block's top is a FIGHTING DECK, crenellated front and back; (r6 note 2, "only do the cones above the
    // gate") the flanking towers carry short slate cones. A water gate (span): a run of arches over the river, each with
    // its grille let down to the water
    const D = gateDims(roadHw, k, span, sq), { aw2, BH, hu, hv, TH, tw, spring } = D;
    const deck = (x, y, t) => ({ t: 0.6 + (t - 0.86) * 0.3 - (((Math.floor(x / 2) + Math.floor(y / 1.5)) % 2) && (Math.floor(x) % 2 === 0) ? 0.06 : 0) });   // flags, a modest lit tone
    const nA = span ? Math.max(1, Math.ceil((2 * span) / 14)) : 1, wA = span ? (2 * span) / nA : 0, aA = span ? wA / 2 - 1.3 : aw2;
    const local = (v) => (span ? ((((v + span) % wA) + wA) % wA) - wA / 2 : v);   // across one arch
    const archTop = (v) => spring + Math.sqrt(Math.max(0, aA * aA - local(v) ** 2)) * 0.95;
    const inArch = (v) => Math.abs(local(v)) < aA && Math.abs(v) < (span || aw2);
    const hole = span
      ? (u, v, z) => inArch(v) && z < archTop(v) && !(Math.abs(u) > hu - 1.4 && Math.round(local(v) + 20) % 2 === 0)   // the grille, down to the water
      : (u, v, z) => inArch(v) && z < archTop(v) && !(Math.abs(u) > hu - 1.2 && z > archTop(v) - 2 && (Math.round(v + 20) % 2 === 0));   // the raised portcullis's teeth at each end
    const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [u * c - v * s, u * s + v * c];
    const blockP = (x, y, z, f, t) => {
      if (f === "TUN") return { t: 0.12 + z * 0.006, ramp: S };
      if (f === "T") return deck(x, y, t);
      if (f !== "R") return null;
      const [, v] = P[0].loc(x, y), lv = Math.abs(local(v));
      if (Math.abs(v) < (span || aw2) + 1.2 && lv < aA + 1.2 && lv >= aA - 0.01 && z < archTop(v) + 1.3) return { t: 0.8 };      // voussoirs
      if (lv < aA + 1.2 && z > archTop(v) - 0.5 && z < archTop(v) + 1.3 && Math.abs(v) < (span || aw2)) return { t: lv < 0.9 ? 0.86 : 0.78 };   // the keystone
      if (z > BH - 2.2 && z < BH - 1) return { t: Math.round(v + 30) % 3 === 0 ? t - 0.05 : t - 0.26 };                  // corbels
      return { t: courses(x + y, z, t, BH) };
    };
    P.push(rbox(0, 0, hu, hv, 0, BH, a, S, 1, { hole, paint: blockP, aw2: span || aw2 }));
    P[0].paint = blockP;
    // its merlons along both faces
    for (let v = -hv + 0.8; v <= hv - 0.8; v += 3) for (const u of [-hu + 0.8, hu - 0.8]) { const [x, y] = at(u, v); P.push(rbox(x, y, 0.8, 0.8, BH, BH + 3, a, S, 1)); }
    // the flanking towers, a slit or two, short slate cones
    const coneH = Math.round(7 * k);
    for (const sv of [-1, 1]) {
      const [x, y] = at(0, sv * (hv + tw)), pt = 2 + (sv > 0);
      P.push(rbox(x, y, tw, tw, 0, TH, a, S, pt, { paint: (xx, yy, z, f, t) => {
        if (f === "T") return deck(xx, yy, t);
        if (f !== "R") return null;
        const [u, v] = P.find((q) => q.part === pt).loc(xx, yy);
        if (Math.abs(v) < 0.6 && ((z > 4 && z < 8) || (z > BH + 1 && z < BH + 5))) return { t: 0.04, ramp: S };
        if (Math.abs(z - (BH - 1)) < 0.6) return { t: 0.74 };
        return { t: courses(xx + yy, z, t, TH) };
      } }));
      P.push(cone(x, y, tw + 1.2, TH, coneH, SLATE, pt + 4));
    }
    const [sp] = model(P, sun, [0]);
    // a blue pennant on each cap
    for (const sv of [-1, 1]) {
      const [x, y] = at(0, sv * (hv + tw)), i = Math.round(x) + sp.ox, j = sp.oy + Math.round(y) - TH - coneH;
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
  if (b[2] < Q.x0 - 30 || b[0] > Q.x1 + 30 || b[3] < Q.y0 - 30 || b[1] > Q.y1 + 30) { mills(Q, W); wardSprites(Q, W); return; }
  const sun = Q.sun, items = [];
  // the curtain wall: straight runs, drum towers at the turns and every ~15 units, gatehouses where the streets
  // pass, the bastions bigger, a water gate on the west run
  const wallItems = wallRun(G.wall, "crown", { W, px: Q.px, sun, closed: true, h: 10, thick: 1.2, towerR: 4, towerEvery: 15, key: "kh-wall", id: "kh:wall" });
  const gates = [];
  for (const it of wallItems) if (it.id === "kh:wall:gate") gates.push(it);   // (r4) only its gate places are kept
  // the gatehouses, each on its road's centre line where it crosses the wall, turned to the road
  const ring = [...G.wall, G.wall[0]], cum = [0];
  for (let n = 1; n < ring.length; n++) cum.push(cum[n - 1] + Math.hypot(ring[n][0] - ring[n - 1][0], ring[n][1] - ring[n - 1][1]));
  const tot = cum[cum.length - 1];
  const alongOf = (x, y) => { let best = 1e9, a = 0; for (let n = 1; n < ring.length; n++) { const A = ring[n - 1], B = ring[n], dx = B[0] - A[0], dy = B[1] - A[1], l = dx * dx + dy * dy || 1, t = clamp(((x - A[0]) * dx + (y - A[1]) * dy) / l), d = Math.hypot(x - A[0] - t * dx, y - A[1] - t * dy); if (d < best) { best = d; a = cum[n - 1] + t * Math.sqrt(l); } } return a; };
  const gaps = [], keep = [], gateFront = [];
  for (const g0 of gates) {
    const g = G.gates?.get(g0.x * 1000 + g0.y) ?? gateAt(W, g0.x, g0.y - 0.1);
    (G.gates ||= new Map()).set(g0.x * 1000 + g0.y, g);
    if (!g) continue;
    // (r8 note 1) the gatehouse square to its wall; the road passes its arch at whatever slant it meets the wall
    const a = alongOf(g.x, g.y), wg = wallGate(ring, cum, a, g.ang);
    const gs = cityGate(wg.ang, g.hw, sun, 1.4, 0, wg.skew);
    items.push({ x: g.x, y: g.y + 0.1, s: gs, foot: 1, onRoad: true, id: "kh:gate" });
    gateFront.push({ x: g.x, y: g.y + 0.1, s: scaled(gs, Q.px / 4), footY: gateFootY(g.y, wg.ang, g.hw, 1.4, 0, wg.skew) });   // the curtain drops what lies under it and behind its front
    // the curtain's gap: the gatehouse's own width (its block and both flanking towers), so the wall runs INTO the
    // towers and nothing of it shows beside or across them (no gap left either side)
    const GH = gateDims(g.hw, 1.4, 0, wg.skew).GH;
    gaps.push([a - GH, a + GH]); keep.push([a - GH - 2.5, a + GH + 2.5]);
  }
  // (r4 note 4, "they look kinda flat, like they don't have the back part of the wall or anywhere to stand") THE CURTAIN in
  // the crown's finished masonry (crown-masonry.js): a thick wall with a lit wall-walk, a crenellated outer parapet, the
  // inner face, coursed stone and a battered foot; drum towers at the turns and every ~14 units, the walk running into
  // them, the four bastions bigger with the town's banner; nothing where the castle's rock is its own wall
  const k4 = Q.px / 4, lw = sunLeft(sun), onRock = (a) => { const [x, y] = alongAt(ring, ((a % tot) + tot) % tot); return rockF(x, y) > 0.3; };
  for (let a = 0; a < tot; a += 0.5) if (onRock(a)) { let b = a; while (b < tot && onRock(b)) b += 0.5; gaps.push([a - 0.5, b]); keep.push([a - 3, b + 3]); a = b; }
  for (const L2 of [gaps, keep]) for (const [a0, a1] of L2.slice()) { if (a0 < 0) L2.push([tot + a0, tot + 1]); if (a1 > tot) L2.push([-1, a1 - tot]); }   // the ring closes at 0 = tot
  // (2026-12-14, the owner on the walls' new towers: "Have that artist do the walls and towers around the towns too")
  // the drums are built INTO the curtain (crown-masonry.js o.drums: one depth-tested body, the drum's axis on the wall's
  // line, wider than the wall, each column on its own ground, the walk landing level and running into it, a doorway
  // where it meets a face turned to the camera); the gatehouses stand whole in front as before
  const drums = [], cover = gateFront;
  for (const a of drumsAlong(ring, 14, keep)) {
    if (a > tot - 1 || keep.some(([k0, k1]) => a > k0 && a < k1)) continue;
    if (drums.some((d) => Math.abs(d.a - a) < 5)) continue;
    const [x, y] = alongAt(ring, a), big = G.bast.some((p) => Math.hypot(p[0] - x, p[1] - y) < 3);
    // (r6 note 2, "only do the cones above the gate, the other ones can be like towers that have a 'trap door'") flat tops
    drums.push(big ? { a, r: 8, h: 26, top: "flat", banner: BANNER, seed: drums.length } : { a, r: 6.5, h: 21, top: "flat", door: drums.length % 4 === 1, seed: drums.length });
  }
  G.idrums = drums.map((d) => ({ ...d, xy: alongAt(ring, d.a) }));        // for scripts/worldmap-kingshold-dry.cjs
  if (Q.px >= 1) {
    for (const it of curtain(W, ring, { px: Q.px, sun, key: "kh:curtain", id: "kh:wall", h: WALL_H, thick: 1.4, gaps, butEvery: 0, panel: 6, slitEvery: 3.8, seed: 47, drums, front: cover }))
      items.push(paleStone(it));
  }
  // THE CASTLE on its rock (based on the home screen's castle): one model, cut into three sprites by depth (the rear
  // wall and towers, the keep, the front with its gatehouse) so no sprite outgrows the bake's margins
  const cs = castleSprites(sun), h0 = W.heightAt(CAST.x, CAST.y);
  for (const p of cs) {
    const y = CAST.y + p.dy;
    items.push({ x: CAST.x, y, s: p.s, dz: ROCK.h + h0 - W.heightAt(CAST.x, y), foot: 1.2, id: "kh:castle" });
  }
  // the castle's lower gate at the ramp's foot, on the approach from the square
  items.push({ x: RAMP.x0, y: 726.4, s: gate("crown", { w: 13, h: 11, sun }), foot: 1, dz: tierAt(RAMP.x0, 726.4), onRoad: true, id: "kh:citgate" });
  // THE CATHEDRAL on its close, on the top terrace
  items.push({ x: CATH.x, y: CATH.y, s: cathedralSprite(sun), foot: 1.4, dz: tierAt(CATH.x, CATH.y), id: "kh:cathedral" });
  for (const [x, y] of CW_TREES) items.push({ x, y, s: treeSprite(ORCH, Math.round(x * 7 + y), sun), foot: 0.3, shadow: 0.8, dz: tierAt(x, y), id: "kh:fore-tree" });
  for (const [x, y, a] of [[721.5, 704.5, 1], [744.5, 704, 1], [721, 711, 0], [745, 710.5, 0], [721.5, 717.5, 1], [745, 717.5, 1], [743, 717.8, 0]])
    items.push({ x, y, s: treeSprite(a ? AUT : ORCH, Math.round(x * 3 + y), sun), foot: 0.3, shadow: 0.8, dz: tierAt(x, y), id: "kh:tree" });
  // a boat moored at the water gate's stair
  items.push({ x: G.wgate[0] - 2.2, y: G.wgate[1] + 0.8, s: prop("boat", "crown", { sun, dir: 1 }), foot: 0.6, shadow: 0.3, id: "kh:boat" });
  marketItems(W, sun, items);
  // the houses
  for (const h of cityPlan(W)) items.push({ x: h.x, y: h.y, s: cityHouse(h.lk, sun), foot: 0.9, dz: h.dz, id: "kh:house" });
  for (const it of items) if (it.darkLater) { it.s = darken(it.s); delete it.darkLater; }
  emit(Q, items);
  mills(Q, W);
  wardSprites(Q, W);
}
// the mills on the outflow south of the city, and the orchard by the north suburb
function mills(Q, W) {
  const sun = Q.sun, items = [];
  // (r7 note 4) both inside the ward on the Aldwater's south bank, between the river and the ward lane (their yard on
  // it), each wheel at the water's edge beside its house
  for (const c of G.mills || []) {
    const x = c.ex - c.nx * 2.9, y = c.ey - c.ny * 2.9, wx = c.ex - c.nx * 0.2 + 2.3, wy = c.ey - c.ny * 0.2;
    items.push({ x, y, s: houseSprite({ w: 12, d: 6, wh: 6, roof: TILE, wall: STONE, rise: 3, chim: true }, sun), foot: 1, id: "kh:mill" });
    items.push({ x: wx, y: wy, s: wheelSprite(), foot: 0.3, shadow: 0.5, id: "kh:wheel" });
  }
  emit(Q, items);
}

// ============ THE OUTER WARD (painted r6 note 1, 2026-12-14) ============
// "lemme get a secondary wall along this white circle, and then this area can have like stables and some ranches and
// vegetable gardens and stuff." Between the Aldwater's ring and the outer curtain: NOT streets but horse country and market
// gardens. Plots on a world grid of 11 x 8 units (bounded by fences, lanes, the river and the wall; a plot the wall or the
// river cuts to a sliver is left rough grass, unfenced): vegetable gardens in beds with cold frames, horse paddocks behind
// rail fences, orchards, hay meadows with ricks, a pond or two; the plots along the roads are yards, the stables, barns and
// ranch houses fronting the road. Decided from world values only (seam-safe).
const LETT = R("#3e5a22", "#567a2e", "#729a3a", "#90b84a"), STRAW = R("#7a6a32", "#98864a", "#b8a25c", "#d0bc74"), GLASS = R("#5a6a70", "#8a9ca2", "#bccccc", "#e0eaea");
const POND = R("#1e3a4c", "#2a5064", "#3a687c", "#5e8ea0", "#8cb4c0");
const inWard = (W, x, y) => G.outer && inPoly(G.outer, x, y) && !inPoly(G.isle, x, y);
// (r7, the lead's review: "the 11 x 8 grid reads as a quilt of equal squares") the plots are laid off the LANES: each
// point of the ward belongs to its nearest lane (the march, the roads through the gates, the ward lane, a settle lane),
// the land between two lanes split where they are equally near (a hedge), each lane's side cut into strips of unequal
// width turned square to it (no two neighbours the same), each strip into a front plot and one or two back plots; the
// wall, the river and the lanes bound them. Decided from world values only (seam-safe).
const hstr = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 1000003; return h; };
function laneNet(W) {
  if (G.lnet) return G.lnet;
  const O = G.outer, xs = O.map((p) => p[0]), ys = O.map((p) => p[1]);
  const bb = [Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 1, Math.max(...ys) + 1];
  const segs = [];
  const take = (ax, ay, bx, by, li, s0, hw, e0 = false, e1 = false) => {
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    if (inPoly(G.isle, mx, my) || !(inPoly(O, mx, my) || inPoly(O, ax, ay) || inPoly(O, bx, by))) return;
    segs.push({ ax, ay, bx, by, li, s0, hw, e0, e1, len: Math.hypot(bx - ax, by - ay) || 1e-6 });
  };
  for (const q of W.marchSegs || []) take(q.ax, q.ay, q.bx, q.by, "m" + q.ch, q.al, roadHalf("march", 4), q.al < 1e-6, q.al + Math.hypot(q.bx - q.ax, q.by - q.ay) > q.tot - 1e-3);
  (W.ways || []).forEach((w, wi) => {
    if (!/^(road|street|lane|track)$/.test(w.kind) || !w.pts) return;     // drawn ways only (no boat lanes, quays)
    let acc = 0;
    for (let k = 0; k + 1 < w.pts.length; k++) { const A = w.pts[k], B = w.pts[k + 1]; take(A[0], A[1], B[0], B[1], "w" + wi + w.kind, acc, roadHalf(w.kind, 4, w.hw), k === 0, k === w.pts.length - 2); acc += Math.hypot(B[0] - A[0], B[1] - A[1]); }
  });
  { const m = new Map(); for (const q of segs) { const r = m.get(q.li) || [1e9, 1e9, -1e9, -1e9, 0]; r[0] = Math.min(r[0], q.ax, q.bx); r[1] = Math.min(r[1], q.ay, q.by); r[2] = Math.max(r[2], q.ax, q.bx); r[3] = Math.max(r[3], q.ay, q.by); r[4]++; m.set(q.li, r); } }
  const CELL = 2, cells = new Map();
  for (let cy = Math.floor(bb[1] / CELL); cy <= Math.ceil(bb[3] / CELL); cy++) for (let cx = Math.floor(bb[0] / CELL); cx <= Math.ceil(bb[2] / CELL); cx++) {
    const x = (cx + 0.5) * CELL, y = (cy + 0.5) * CELL, ds = segs.map((q) => { const dx = q.bx - q.ax, dy = q.by - q.ay, t = clamp(((x - q.ax) * dx + (y - q.ay) * dy) / (q.len * q.len)); return Math.hypot(x - q.ax - t * dx, y - q.ay - t * dy); });
    const dm = Math.min(...ds), byLi = new Map();
    ds.forEach((d, i) => { if (d <= dm + CELL * 1.5 + 0.5 || d <= (byLi.get(segs[i].li) ?? 1e9)) byLi.set(segs[i].li, Math.min(d, byLi.get(segs[i].li) ?? 1e9)); });
    // the candidates: every segment near the nearest, and each other lane's nearest within reach (for the hedge between)
    const cand = []; ds.forEach((d, i) => { if (d <= dm + CELL * 1.5 + 0.5 || (d <= byLi.get(segs[i].li) + CELL * 1.5 + 0.5 && d <= dm + 30)) cand.push(i); });
    cells.set(cy * 4096 + cx, cand);
  }
  return (G.lnet = { segs, cells, CELL, bb, strips: new Map() });
}
// the nearest lane at (x, y): its id, the distance along it, the distance off it, the side, the next lane's distance
function laneAt(N, x, y) {
  const c = N.cells.get(Math.floor(y / N.CELL) * 4096 + Math.floor(x / N.CELL));
  if (!c || !c.length) return null;
  const per = new Map();
  for (const i of c) {
    const q = N.segs[i], dx = q.bx - q.ax, dy = q.by - q.ay, tr = ((x - q.ax) * dx + (y - q.ay) * dy) / (q.len * q.len), t = clamp(tr), d = Math.hypot(x - q.ax - t * dx, y - q.ay - t * dy);
    const o = per.get(q.li); if (!o || d < o.d) per.set(q.li, { q, t, tr, d });
  }
  // past a lane's END (where it meets another lane, or stops) the land goes to the next lane, not to a thin wedge
  // fanning out of the end point
  const L0 = [...per.values()].sort((a, b) => a.d - b.d);
  let best = L0[0];
  const past = (b) => (b.q.e0 && b.tr < 0) || (b.q.e1 && b.tr > 1);
  if (past(best)) { const o = L0.find((b) => !past(b) && b.d < best.d + 14); if (o) best = o; }
  let d2 = 1e9; for (const b of L0) if (b.q.li !== best.q.li && !past(b)) d2 = Math.min(d2, b.d);
  const q = best.q, side = ((q.bx - q.ax) * (y - q.ay) - (q.by - q.ay) * (x - q.ax)) >= 0 ? 1 : -1;
  return { li: q.li, s: q.s0 + best.tr * q.len, d: best.d, dd: best.d - q.hw, d2, side, hw: q.hw, q };
}
// a lane side's strips: their bounds along the lane (unequal widths 8-18, no two neighbours within 2 of each other)
function stripOf(N, li, side, s) {
  const key = li + ":" + side, hk = hstr(key);
  let B = N.strips.get(key);
  if (!B) N.strips.set(key, (B = [-h2(hk, 1, 1201) * 9 - 2000]));
  while (B[B.length - 1] <= s + 20) {
    const k = B.length, prev = k > 1 ? B[k - 1] - B[k - 2] : 0;
    let w = 8 + h2(hk, k, 1203) * 10; if (Math.abs(w - prev) < 2) w += w < 13 ? 3 : -3;
    B.push(B[k - 1] + w);
  }
  let k = 1; while (B[k] <= s) k++;
  return { k, s0: B[k - 1], s1: B[k], key, hk };
}
// the plot at (x, y), or null off the lanes' land
function plotAt(N, x, y, W) {
  const L = laneAt(N, x, y); if (!L) return null;
  // land cut off from its lane by water (across the river) is a plot of its own
  let wet = "";
  if (W) { const q = L.q, t = clamp(L.s - q.s0 === 0 ? 0 : (L.s - q.s0) / q.len), lx = q.ax + (q.bx - q.ax) * t, ly = q.ay + (q.by - q.ay) * t; for (let f = 0.2; f < 1; f += 0.2) if (W.waterAt(x + (lx - x) * f, y + (ly - y) * f)) { wet = ":x"; break; } }
  const S = stripOf(N, L.li, L.side, L.s), ph = h2(S.hk, S.k, 1205);
  const F = 5.5 + ph * 5, Bk = 10 + h2(S.hk, S.k, 1209) * 10;          // a front plot, then back plots 10-20 deep
  const tier = L.dd < F ? 0 : 1 + Math.floor((L.dd - F) / Bk), r0 = tier ? (L.dd - F) % Bk : 0;
  const e0 = tier === 0 ? F - L.dd : Math.min(r0, Bk - r0);
  return { L, S, tier, id: S.key + ":" + S.k + ":" + tier + wet, ph, edge: Math.min(Math.abs(L.s - S.s0), Math.abs(S.s1 - L.s), e0, (L.d2 - L.d) / 2) };
}
function wardPlan(W) {
  if (G.ward) return G.ward;
  const N = laneNet(W), O = G.outer, bb = N.bb;
  const land = (x, y) => inPoly(O, x, y) && sdPoly(O, x, y) > 1.8 && !inPoly(G.isle, x, y) && !W.waterAt(x, y) && !wetNear(W, x, y, 0.6);
  // each plot's area and middle, counted on a unit grid
  const plots = new Map();
  for (let y = Math.floor(bb[1]) + 0.5; y < bb[3]; y += 1) for (let x = Math.floor(bb[0]) + 0.5; x < bb[2]; x += 1) {
    if (!land(x, y)) continue;
    const P = plotAt(N, x, y, W); if (!P || P.L.dd < 0.3) continue;
    let r = plots.get(P.id); if (!r) plots.set(P.id, (r = { n: 0, sx: 0, sy: 0, li: P.L.li, side: P.L.side, k: P.S.k, tier: P.tier, w: P.S.s1 - P.S.s0, h: h2(P.S.hk, P.S.k * 3 + P.tier, 1211), road: /m|road/.test(P.L.li) }));
    r.n++; r.sx += x; r.sy += y;
  }
  for (const r of plots.values()) {
    const h = r.h;
    r.kind = r.n < 26 ? "rough"
      : r.tier === 0 ? (h < (r.road ? 0.55 : 0.4) ? "yard" : r.w >= 11 && h < 0.82 ? "garden" : "orchard")
      : r.tier === 1 ? (h < 0.45 ? "paddock" : h < 0.8 ? "meadow" : "orchard")
      : h < 0.55 ? "paddock" : "meadow";
  }
  // what stands in each plot
  const items = [], foots = [];
  const free = (x, y, hw, d, id) => {
    for (const [qx, qy] of [[x - hw, y], [x + hw, y], [x, y], [x - hw, y - d], [x + hw, y - d], [x, y - d / 2]]) { if (!land(qx, qy) || onWay(W, qx, qy, 1.0)) return false; const P = plotAt(N, qx, qy, W); if (!P || P.id !== id || P.edge < 0.6) return false; }
    if (hidesStop(W, x, y, d * 4 + 12, hw * 8 + 2)) return false;
    return !foots.some((f) => Math.abs(f.x - x) < f.hw + hw + 0.8 && y > f.y - f.d - d - 0.8 && y - d < f.y + 0.8);
  };
  const put = (x, y, hw, d, id, it) => { if (!free(x, y, hw, d, id)) return false; foots.push({ x, y, hw, d }); items.push({ x, y, ...it }); return true; };
  for (const [id, r] of plots) {
    const cx = r.sx / r.n, cy = r.sy / r.n, rr = (k) => h2(hstr(id), k, 1213);
    // points of this plot, nearest the lane first (for things that front it) or spread through it
    const pts = [];
    for (let dy = -9; dy <= 9; dy += 1.5) for (let dx = -12; dx <= 12; dx += 1.5) { const x = cx + dx, y = cy + dy, P = plotAt(N, x, y, W); if (P && P.id === id) pts.push([x, y, P.L.dd]); }
    if (!pts.length) continue;
    const near = pts.slice().sort((a, b) => a[2] - b[2] || a[0] - b[0]);
    const spread = pts.slice().sort((a, b) => h2(Math.round(a[0] * 2), Math.round(a[1] * 2), 1215) - h2(Math.round(b[0] * 2), Math.round(b[1] * 2), 1215));
    const tryAt = (list, hw, d, it) => { for (const [x, y] of list) if (put(x, y, hw, d, id, it)) return true; return false; };
    if (r.kind === "yard") {
      // a stable range or a barn fronting the lane, a ranch house beside it, a rick or a shed behind
      tryAt(near, ...(rr(1) < 0.55 ? [3.0, 1.9, { kind: "stable" }] : [2.3, 2.6, { kind: "barn" }]));
      tryAt(near, 1.5, 1.6, { kind: "house", seed: Math.round(rr(2) * 999) });
      tryAt(spread, ...(rr(3) < 0.5 ? [0.6, 0.8, { kind: "rick" }] : [1.0, 1.1, { kind: "shed", seed: Math.round(rr(4) * 999) }]));
    } else if (r.kind === "paddock") {
      tryAt(near, 0.5, 0.4, { kind: "trough" });
      const nH = 2 + Math.floor(rr(5) * Math.min(5, r.n / 40));
      for (let k = 0; k < nH; k++) tryAt(spread.slice(k * 3), 0.6, 0.5, { kind: "horse", v: Math.floor(rr(30 + k) * 8) });
    } else if (r.kind === "orchard") {
      for (const [x, y] of pts) if (((Math.round(x / 1.5) + Math.round(y / 1.5)) & 1) === 0) put(x, y, 0.5, 0.4, id, { kind: "tree", seed: Math.round(x * 3 + y) });
    } else if (r.kind === "meadow") {
      const nR = 1 + Math.floor(rr(7) * Math.min(4, r.n / 50));
      for (let k = 0; k < nR; k++) tryAt(spread.slice(k * 5), 0.6, 0.8, { kind: "rick" });
    } else if (r.kind === "garden") {
      if (rr(8) < 0.7) tryAt(near, 0.8, 1.0, { kind: "shed", seed: Math.round(rr(9) * 999) });
    }
  }
  return (G.ward = { bb, plots, items, N });
}
// the ward's ground (in the city layer, before the roads)
function wardLayer(S, W) {
  if (!G.outer) return;
  const P = wardPlan(W), b = P.bb, { px, gw, gh } = S, N = P.N;
  const i0 = Math.max(0, Math.floor((b[0] - S.xs(0)) * px)), i1 = Math.min(gw - 1, Math.ceil((b[2] - S.xs(0)) * px));
  const j0 = Math.max(0, Math.floor((b[1] - S.ys(0)) * px)), j1 = Math.min(gh - 1, Math.ceil((b[3] - S.ys(0)) * px));
  if (i0 > i1 || j0 > j1) return;
  for (let j = j0; j <= j1; j++) {
    const y = S.ys(j);
    for (let i = i0; i <= i1; i++) {
      const x = S.xs(i), k = j * gw + i;
      if (S.kind[k] !== 0 || !inWard(W, x, y)) continue;
      const lt = (S.light[k] || 0.6) - 0.6, ax = Math.floor(x * 4), ay = Math.floor(y * 4), sd = sdPoly(G.outer, x, y);
      const Pl = plotAt(N, x, y, W), r = Pl && P.plots.get(Pl.id);
      let c, t;
      const kind = sd < 1.4 ? "foot" : r ? r.kind : "rough";
      const fence = Pl && Pl.edge < 0.26 && Pl.L.dd > 0.3 && kind !== "rough" && kind !== "foot";
      const u = Pl ? Pl.L.s - Pl.S.s0 : 0, v = Pl ? Pl.L.dd : 0;      // along the plot's lane, off it
      if (kind === "foot") { t = 0.42 + lt * 0.3 + (h2(ax, ay, 1111) - 0.5) * 0.2; c = rp(TOFT, t); }   // the trodden strip inside the wall
      else if (fence && kind === "paddock") {
        const along = Math.abs(Pl.L.s - Pl.S.s0) < 0.3 || Math.abs(Pl.S.s1 - Pl.L.s) < 0.3 ? v : Pl.L.s, post = Math.floor(along * 2) % 3 === 0;   // post and rail
        t = post ? 0.3 : 0.7 + lt * 0.2; c = rp(TIMBER, t);
      } else if (fence) { t = 0.4 + lt * 0.3 + (h2(ax >> 1, ay >> 1, 1113) - 0.5) * 0.3; c = rp(kind === "yard" ? TIMBER : HEDGE, kind === "yard" ? 0.45 + lt * 0.2 : t); }
      else if (kind === "garden") {
        // beds in rows along the lane, a path between, cold frames at the plot's lane end
        const row = Math.floor(v / 0.7), bed = (row + Pl.S.k) % 5, pathRow = (v / 0.7) % 1 < 0.22;
        if (u > 0.8 && u < 3.4 && v > 0.8 && v < 2.2) {
          const cf = (ax % 4 === 0) || (ay % 3 === 0); t = cf ? 0.4 : 0.6 + lt * 0.3; c = cf ? rp(TIMBER, t) : rp(GLASS, t);
        } else if (pathRow) { t = 0.4 + lt * 0.2; c = rp(SOIL, t); }
        else if (bed === 0) { t = 0.45 + lt * 0.3 + ((ax & 1) ? 0.1 : -0.05); c = rp(KALE, t); }                 // kale and cabbages
        else if (bed === 1) { t = 0.5 + lt * 0.3 + (h2(ax, ay, 1115) < 0.3 ? 0.15 : 0); c = rp(LETT, t); }     // lettuces
        else if (bed === 2) { t = 0.4 + lt * 0.2; c = (ax % 3 === 0) ? rp(TIMBER, 0.25) : (h2(ax, ay, 1117) < 0.55 ? rp(LETT, 0.35 + lt * 0.2) : rp(SOIL, 0.35)); }   // bean poles
        else if (bed === 3) { t = 0.4 + lt * 0.3; c = (ax + ay) % 2 ? rp(LETT, t - 0.1) : rp(SOIL, t); }        // carrot rows
        else { t = 0.42 + lt * 0.2; c = rp(SOIL, t + (h2(ax, ay, 1119) - 0.5) * 0.2); }                          // dug ground
      } else if (kind === "paddock") {
        const worn = v < 1.6 + vn(x, y, 1121) * 1.4 && u < 6;               // trodden by the gate, along the lane
        t = 0.48 + lt * 0.35 + (vn(x * 1.5, y * 1.5, 1123) - 0.5) * 0.2; c = worn ? rp(TOFT, t - 0.05) : rp(GRAZE, t);
      } else if (kind === "orchard") { t = 0.55 + lt * 0.35 + (vn(x * 2, y * 2, 1125) - 0.5) * 0.15; c = rp(GRAZE, t); }
      else if (kind === "meadow") { const mow = Math.floor(u / 0.8) & 1; t = 0.5 + lt * 0.3 + (mow ? 0.12 : -0.04); c = rp(STRAW, t); }   // mown in swathes square to the lane
      else if (kind === "yard") { t = 0.45 + lt * 0.3 + (h2(ax >> 1, ay >> 1, 1131) - 0.5) * 0.15; c = rp(TOFT, t); }
      else { t = 0.47 + lt * 0.35 + (vn(x * 1.3, y * 1.3, 1133) - 0.5) * 0.08 + (h2(ax, ay, 1135) < 0.06 ? 0.14 : 0); c = rp(GRAZE, t); }   // rough grass, a few tufts
      c = grade(c, clamp(t), S.sun);
      S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2];
    }
  }
}
// the ward's small sprites (4 px a unit)
function horseSprite(v) {
  return cached(`kh:horse:${v}`, () => {
    const C = [["#5a3420", "#7a4a2c", "#2a1a12"], ["#8a8680", "#b0aca4", "#4a4642"], ["#7a3a1c", "#a0542a", "#3a1c0e"], ["#2a2624", "#443e3a", "#141210"]][v % 4].map(hx), L = v & 4;
    const s = sprite(7, 6, 3, 5), X = (i) => (L ? 6 - i : i);
    for (const i of [1, 2, 3, 4]) { sset(s, X(i), 2, C[1], 0.8); sset(s, X(i), 3, C[0], 0.45); }
    sset(s, X(5), 1, C[1], 0.8); sset(s, X(5), 2, C[0], 0.6); sset(s, X(6), 1, C[0], 0.5); sset(s, X(5), 0, C[2], 0.4);   // neck, head, mane
    sset(s, X(0), 2, C[2], 0.4); sset(s, X(0), 3, C[2], 0.3);                                                              // the tail
    for (const i of [1, 4]) { sset(s, X(i), 4, C[2], 0.3); sset(s, X(i), 5, C[2], 0.25); }
    return s;
  });
}
function troughSprite() {
  return cached("kh:trough", () => { const s = sprite(4, 2, 2, 1); for (let i = 0; i < 4; i++) { sset(s, i, 0, i === 0 || i === 3 ? rp(STONE, 0.8) : rp(POND, 0.6), 0.7); sset(s, i, 1, rp(STONE, 0.35), 0.4); } return s; });
}
function rickSprite(seed) {
  return cached(`kh:rick:${seed & 1}`, () => {
    const s = sprite(5, 5, 2, 4);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const d = Math.hypot((i - 2) / 2.4, (j - 2.6) / 2.4); if (d > 1 || (j === 0 && (i === 0 || i === 4))) continue; sset(s, i, j, rp(STRAW, 0.85 - j * 0.1 - (i > 2 ? 0.12 : 0) + ((i + j + seed) % 3 === 0 ? 0.06 : 0)), clamp(0.8 - j * 0.12)); }
    return s;
  });
}
// a stable range: a long low timber building under a tile roof, a row of half-doors (the upper leaves open, dark)
function stableSprite(sun) {
  const lw = sunLeft(sun);
  return cached(`kh:stable:${sun.id}:${lw ? 1 : 0}`, () => {
    const P = [], X1 = 12;
    P.push(box(-X1, X1, -7, 0, 0, 7, TIMBER, 1, (x, y, z, f, t) => {
      if (f !== "S") return null;
      const m = ((x + X1) % 4 + 4) % 4;
      if (m > 1 && m < 3.6 && z < 5.2) return z < 2.8 ? { t: 0.32 + (Math.floor(x) % 2 ? 0.05 : 0) } : { t: 0.03 };   // the half-doors
      return { t: t + (Math.floor(x) % 3 === 0 ? -0.08 : 0.04) };
    }));
    P.push(roof(-X1 - 0.6, X1 + 0.6, -7.6, 0.6, 7, 6, "x", TILE, 2));
    return model(P, sun, [0])[0];
  });
}
// a barn: tall, a steep tile roof, great double doors with a cross brace
function barnSprite(sun) {
  const lw = sunLeft(sun);
  return cached(`kh:barn:${sun.id}:${lw ? 1 : 0}`, () => {
    const P = [];
    P.push(box(-9, 9, -10, 0, 0, 10, TIMBER, 1, (x, y, z, f, t) => {
      if (f !== "S") return null;
      if (Math.abs(x) < 3.5 && z < 8) return { t: Math.abs(Math.abs(x) - (z * 3.5) / 8) < 0.6 || Math.abs(x) < 0.4 ? 0.62 : 0.22 };   // the doors and their brace
      return { t: t + (Math.floor(x) % 2 ? -0.06 : 0.03) };
    }));
    P.push(roof(-9.6, 9.6, -10.6, 0.6, 10, 9, "x", TILE, 2));
    return model(P, sun, [0])[0];
  });
}
// the outer curtain, its gatehouses and water arches (computed once a world, at first use: the roads are known then)
function outerPlan(W) {
  if (G.oplan) return G.oplan;
  const ring = [...G.outer, G.outer[0]], cum = [0];
  for (let n = 1; n < ring.length; n++) cum.push(cum[n - 1] + Math.hypot(ring[n][0] - ring[n - 1][0], ring[n][1] - ring[n - 1][1]));
  const tot = cum[cum.length - 1], segAt = (a) => { let n = 1; while (n < ring.length - 1 && cum[n] < a) n++; return [ring[n - 1], ring[n]]; };
  const ways = W.ways || [];
  // where a road's centre line crosses the line: the nearest approach along the run, the road's own heading there
  const roadD = (x, y) => {
    let best = { d: 1e9 };
    const m = W.roadIx.near(x, y, 3); if (m && m.d < best.d) best = { d: m.d, ang: Math.atan2(m.s.by - m.s.ay, m.s.bx - m.s.ax), hw: roadHalf("march", 4) };
    if (W.wayIx) W.wayIx.each(x, y, (sg, d) => { const w = ways[sg.wi]; if (w && w.kind !== "quay" && d < best.d) best = { d, ang: Math.atan2(sg.by - sg.ay, sg.bx - sg.ax), hw: roadHalf(w.kind, 4, w.hw) }; });
    return best;
  };
  const gates = [], waters = [];
  let wet0 = -1;
  for (let a = 0, prev = null; a <= tot; a += 0.2) {
    const [x, y] = alongAt(ring, a), wet = !!W.waterAt(x, y);
    if (wet && wet0 < 0) wet0 = a;
    if (!wet && wet0 >= 0) { waters.push([wet0, a]); wet0 = -1; }
    const r = roadD(x, y);
    if (prev && prev.d < 0.5 && prev.d <= r.d && prev.d <= prev.pd && !wet && !gates.some((g) => Math.abs(g.a - prev.a) < 4)) gates.push({ a: prev.a, x: prev.x, y: prev.y, ang: prev.ang, hw: prev.hw });
    prev = { ...r, pd: prev ? prev.d : 1e9, a, x, y };
  }
  const gaps = [], keep = [], items = [];
  for (const g of gates) {
    // a road crossing the wall slantwise: the gatehouse (turned to the road) takes more of the wall's length
    // (r8 note 1, "the gate should always go with the wall first ... no holes, no broken edges") square to the wall, its
    // towers touching the wall ends; a road meeting the wall slantwise passes a wider arch
    const wg = wallGate(ring, cum, g.a, g.ang), D = gateDims(g.hw, 1.15, 0, wg.skew);
    gaps.push([g.a - D.GH, g.a + D.GH]); keep.push([g.a - D.GH - 2.5, g.a + D.GH + 2.5]);
    items.push({ x: g.x, y: g.y + 0.1, kind: "gate", ang: wg.ang, hw: g.hw, skew: wg.skew });
  }
  for (const [a0, a1] of waters) {
    const a = (a0 + a1) / 2, [x, y] = alongAt(ring, a), [A, B] = segAt(a), span = ((a1 - a0) / 2 + 0.6) * 4, D = gateDims(0, 1.15, span);
    gaps.push([a - D.GH, a + D.GH]); keep.push([a - D.GH - 2.5, a + D.GH + 2.5]);
    items.push({ x, y: y + 0.1, kind: "water", ang: Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI / 2, span });
  }
  for (const L2 of [gaps, keep]) for (const [a0, a1] of L2.slice()) { if (a0 < 0) L2.push([tot + a0, tot + 1]); if (a1 > tot) L2.push([-1, a1 - tot]); }
  const drums = [];
  for (const a of drumsAlong(ring, 14, keep)) {
    if (a > tot - 1 || keep.some(([k0, k1]) => a > k0 && a < k1) || drums.some((d) => Math.abs(d.a - a) < 5)) continue;
    drums.push({ a, r: 5, h: 16, top: "flat", door: drums.length % 3 === 1, seed: 40 + drums.length });
  }
  const xs = G.outer.map((p) => p[0]), ys = G.outer.map((p) => p[1]);
  return (G.oplan = { ring, tot, gaps, drums, items, waters, bb: [Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2] });
}
function wardSprites(Q, W) {
  if (!G.outer) return;
  const O = outerPlan(W), b = O.bb;
  if (b[2] < Q.x0 - 30 || b[0] > Q.x1 + 30 || b[3] < Q.y0 - 30 || b[1] > Q.y1 + 30) return;
  const sun = Q.sun, items = [], cover = [];
  for (const it of O.items) {
    const s = it.kind === "gate" ? cityGate(it.ang, it.hw, sun, 1.15, 0, it.skew) : cityGate(it.ang, 0, sun, 1.15, it.span);
    items.push({ x: it.x, y: it.y, s, foot: 1, onRoad: true, id: it.kind === "gate" ? "kh:ogate" : "kh:watergate" });
    cover.push({ x: it.x, y: it.y, s: scaled(s, Q.px / 4), footY: it.kind === "gate" ? gateFootY(it.y, it.ang, it.hw, 1.15, 0, it.skew) : gateFootY(it.y, it.ang, 0, 1.15, it.span) });
  }
  if (Q.px >= 1) for (const it of curtain(W, O.ring, { px: Q.px, sun, key: "kh:outer", id: "kh:outer", h: 11, thick: 1.2, gaps: O.gaps, butEvery: 0, panel: 7, slitEvery: 4.6, seed: 61, drums: O.drums, front: cover }))
    items.push(paleStone(it));
  for (const it of wardPlan(W).items) {
    let s, foot = 0.8, shadow;
    if (it.kind === "stable") { s = stableSprite(sun); foot = 1.2; }
    else if (it.kind === "barn") s = barnSprite(sun);
    else if (it.kind === "house") s = cityHouse({ ...houseLook(it.x, it.y), roof: 0, gable: true, w: 7, d: 6 }, sun);
    else if (it.kind === "shed") s = houseSprite({ w: 5, d: 4, wh: 3, roof: TIMBER, wall: TIMBER }, sun);
    else if (it.kind === "rick") { s = rickSprite(Math.round(it.x * 3)); foot = 0.5; }
    else if (it.kind === "horse") { s = horseSprite(it.v); foot = 0.4; shadow = 0.5; }
    else if (it.kind === "trough") { s = troughSprite(); foot = 0.4; }
    else if (it.kind === "tree") { s = treeSprite(h2(Math.round(it.x), 3, 1) < 0.3 ? AUT : ORCH, it.seed, sun); foot = 0.3; shadow = 0.8; }
    if (s) items.push({ x: it.x, y: it.y, s, foot, shadow, id: "kh:ward:" + it.kind });
  }
  emit(Q, items);
}

// (full paint, the owner's open ask "bend the march square to Kingshold's gate"; the wall decides a gate, the road bends
// to the arch) every place the routed march crosses the outer ring, the last OUT units before the wall and the first IN
// after it are replaced by a smooth bend that meets the wall square (along the wall's normal there). Runs on the first
// build's routes (install.js), so the ramps, the gate (placed from the road's crossing) and the bake all follow it.
function squareMarch(R) {
  const OUT = 20, IN = 7;
  const edgeN = (x, y) => {           // the outer ring's unit normal near (x, y) (edges within 3 units averaged: corners), pointing out
    let nx = 0, ny = 0;
    for (let i = 0; i < OUTER.length; i++) {
      const a = OUTER[i], b = OUTER[(i + 1) % OUTER.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)), d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t);
      if (d < 3) { const l = Math.sqrt(l2), w = 3 - d; let ex = dy / l, ey = -dx / l; if (inPoly(OUTER, x + ex * 4, y + ey * 4)) { ex = -ex; ey = -ey; } nx += ex * w; ny += ey * w; }
    }
    const l = Math.hypot(nx, ny) || 1; return [nx / l, ny / l];
  };
  const bez = (A, a1, b1, B, n) => { const o = []; for (let k = 1; k < n; k++) { const t = k / n, u = 1 - t; o.push([u * u * u * A[0] + 3 * u * u * t * a1[0] + 3 * u * t * t * b1[0] + t * t * t * B[0], u * u * u * A[1] + 3 * u * u * t * a1[1] + 3 * u * t * t * b1[1] + t * t * t * B[1]]); } return o; };
  for (const k in R) {
    let line = R[k].line;
    for (let guard = 0, from = 0; guard < 8; guard++) {
      const cum = [0]; for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
      let ci = -1; for (let i = from; i + 1 < line.length; i++) if (inPoly(OUTER, line[i][0], line[i][1]) !== inPoly(OUTER, line[i + 1][0], line[i + 1][1])) { ci = i; break; }
      if (ci < 0) break;
      const a = line[ci], b = line[ci + 1], ina = inPoly(OUTER, a[0], a[1]);
      let lo = 0, hi = 1; for (let it = 0; it < 30; it++) { const m = (lo + hi) / 2; (inPoly(OUTER, a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m) === ina ? (lo = m) : (hi = m)); }
      const P = [a[0] + (b[0] - a[0]) * lo, a[1] + (b[1] - a[1]) * lo], sP = cum[ci] + Math.hypot(P[0] - a[0], P[1] - a[1]);
      const [nx, ny] = edgeN(P[0], P[1]), sgn = ina ? 1 : -1;          // sgn +1: the line runs from inside out
      const at = (s) => { s = Math.max(0, Math.min(cum[cum.length - 1], s)); let i = 0; while (i + 2 < cum.length && cum[i + 1] < s) i++; const f = (s - cum[i]) / ((cum[i + 1] - cum[i]) || 1); return [line[i][0] + (line[i + 1][0] - line[i][0]) * f, line[i][1] + (line[i + 1][1] - line[i][1]) * f]; };
      const sO = sP + sgn * OUT, sI = sP - sgn * IN;
      (globalThis.__sqDbg ||= []).push({ k: k.slice(0, 20), P, n: [nx, ny], sgn, ci, len: line.length });                     // the outside and inside ends of the stretch replaced
      const O = at(sO), I = at(sI), dO = [at(sO + sgn)[0] - O[0], at(sO + sgn)[1] - O[1]], dI = [I[0] - at(sI - sgn)[0], I[1] - at(sI - sgn)[1]];
      // a straight run square to the wall for the last 7 units before the arch, the bend beyond it
      const Qo = [P[0] + nx * 7, P[1] + ny * 7], Qi = [P[0] - nx * 2.5, P[1] - ny * 2.5];
      const outPart = [...bez(O, [O[0] - dO[0] * OUT * 0.3, O[1] - dO[1] * OUT * 0.3], [Qo[0] + nx * OUT * 0.3, Qo[1] + ny * OUT * 0.3], Qo, 10), Qo, [P[0] + nx * 4.5, P[1] + ny * 4.5]];
      const inPart = bez(Qi, [Qi[0] - nx * IN * 0.35, Qi[1] - ny * IN * 0.35], [I[0] + dI[0] * IN * 0.35, I[1] + dI[1] * IN * 0.35], I, 5);
      const mid = sgn > 0 ? [I, ...inPart.reverse(), Qi, P, ...outPart.reverse(), O] : [O, ...outPart, P, Qi, ...inPart, I];
      const s0 = Math.min(sO, sI), s1 = Math.max(sO, sI);
      const before = line.filter((_, i) => cum[i] < s0), after = line.filter((_, i) => cum[i] > s1);
      line = [...before, ...mid, ...after];
      from = before.length + mid.length;
    }
    R[k].line = line;
  }
}

export default {
  routes: squareMarch,
  id: "crown-kingshold",
  region: "crown",
  build,
  layers: [{ name: "city", before: "roads", fn: layer }],
  sprites,
};
