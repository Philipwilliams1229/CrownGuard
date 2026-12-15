// ============ THE WORLD MAP: the Barrowfields, the Greenwood's mid-chapter boss seat (level 8, stop gw4) ============
// The paint run, 2026-12-13 (Opus artist, brief scratchpad greenwood-artist-brief.md). Look: concept/worldmap/
// style-greenwood-barrow.js (its recipes, never its positions; the barrows are OUT, owner 2026-12-12).
//
// A captured human burgh of grey stone, cut out of the broadleaf wood WEST of the march at the stop (240, 735):
//   - the curtain on an irregular plan (straight runs and turns, never an oval): towers at the turns and along the long
//     runs, some whole with a lime-washed cap, some re-roofed in hides by the goblins, some broken; one open breach on
//     the north run (rubble spilled), one on the west run stopped with a goblin palisade;
//   - the gatehouse on the SOUTH run (a cross-screen stretch), skulls on its top, a crude timber barricade at its foot;
//   - inside: the old keep (the horde's hall now: its broken top re-roofed in hides, timber hoardings, the great
//     banner), the roofless church, houses packed along a main street and a cross lane, lived in or burnt out, the
//     chief's tent on the square, banners, a well;
//   - outside the gate the goblin war camp: hide tents in loose knots, fires, totems and skull poles flanking the
//     approach, wolf pens of hurdles, stakes, churned mud and a trampled muster ground; the street runs from the
//     gate through the camp to the march just south of the stop.
// The farm hamlet (the reference's street village) is settle's own lane village east of the march (not drawn here).
//
// Seams: the plan is built once from world values (cached on W), the layer paints only inside its claim from world
// coordinates, the sprites are emitted whole for any window whose Q holds their foot.
import { R, hx, mix, clamp, h2, vn, fbm, bay, pick, dSeg, sunOf, INK } from "../kit/core.js";
import { sprite, sset, cached, sunLeft } from "../kit/stamp.js";
import { wallRun, emit, prop, hidesStop, scaled } from "../kit/sites.js";
import { curtain, STONE as CSTONE } from "./crown-masonry.js";
import { houseSprite, STYLES } from "../kit/settle.js";

const ID = "greenwood-barrowfields", OWNER = "place:" + ID;

// ============================================================ the ground plan (world units)
// the curtain, clockwise from the north-west corner (a closed run)
const WALL = [[181, 727], [186, 717], [204, 715], [205.5, 722.5], [219, 721], [225.5, 724.5], [225, 744], [219, 751.5], [196, 752.5], [186.5, 747.5], [181, 738]];
// the street: from the square, out through the gate, through the camp to the march (joins it just south of the stop)
const STREET = [[205.5, 737.5], [207.2, 743.5], [208.1, 749], [208.6, 754.5], [211.5, 759.4], [218, 761.6], [226, 762.4], [233, 761.6], [238.3, 760.6]];
// the cross lane inside the walls, and the lane to the keep's door
const LANE = [[185.5, 740.8], [193, 740.2], [200, 739.2], [205.5, 737.5], [212, 737.8], [220.5, 738.6]];
const KEEPWAY = [[205.5, 737.5], [202.5, 734.2], [199.2, 732.1]];
const NLANE = [[205.5, 737.5], [208.5, 734.4], [212.5, 731.6], [218.5, 731], [222.4, 731.6]];
// the ground the place owns (the burgh with a cleared ring, and the camp): the woods and settle keep off it
const CLAIM = [[177.5, 721], [186, 714.5], [193, 711.5], [212, 710.5], [227.5, 714.5], [230, 729], [228.3, 744], [227, 752],
  [234.3, 757], [233.8, 768], [229, 775.5], [214, 777.5], [202, 773.5], [199.5, 761], [189, 754.5], [178.5, 748.5], [175.5, 735]];
// the camp's churned ground (an uneven polygon outside the gate)
const CAMP = [[203.5, 753.5], [213, 754.5], [222, 756.5], [232, 757.8], [232.5, 766.5], [228, 774], [214, 776], [203.5, 772], [201.5, 762]];
const MUSTER = { x: 219.5, y: 768.2, rx: 5.2, ry: 3.1 };
// reserved inside: the keep, the church, the square
const KEEP = { x: 198, y: 730.4 }, CHURCH = { x: 215, y: 728 }, SQUARE = { x: 205.2, y: 737.8, r: 2.6 };
const RESERVE = [[192.5, 719.5, 203.8, 732.2], [210, 721, 220.5, 729.6], [202.2, 734.6, 208.4, 740.4]];

// ============================================================ colour (the reference patch's ramps)
const STONE = R("#5e5758", "#776e6c", "#908680", "#a99e94", "#c1b7a8", "#d6ccbc");
const TIMBER = R("#3a291b", "#523b27", "#6c5134", "#866942");
const HIDE = R("#3e2c20", "#5a402c", "#79583a", "#987650", "#b39467", "#c9ae82");
const CHAR = R("#1c1714", "#2a221d", "#3a2f27", "#4c3e32");
const TRAMP = R("#5e5034", "#74643f", "#8a784c", "#9e8c5c", "#b0a06e");
const MUD = R("#4a4234", "#5c5544", "#6e6652", "#817862", "#948a72");
const DIRT = R("#6a4f34", "#80623e", "#987850", "#ae8e62", "#c3a477");
const WALLC = R("#968669", "#b3a17e", "#cdbd98", "#e2d4af", "#efe5c8");
const LEAF = R("#1f3c1e", "#2b5225", "#3a692d", "#4d8236", "#669c41");
const BONE = hx("#e8e0c8"), BLOOD = hx("#8e2a22"), BLACKC = hx("#2a2228"), WIN = hx("#2c2838"), ARCH = hx("#141016");
const FIRE = [hx("#a03a18"), hx("#e86a20"), hx("#ffb040"), hx("#ffe08a")];

// ============================================================ geometry helpers
function inPoly(P, x, y) {
  let ins = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins;
  return ins;
}
function edgeD(P, x, y, closed = true) {
  let d = Infinity; const n = P.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = P[i], b = P[(i + 1) % n]; d = Math.min(d, dSeg(x, y, a[0], a[1], b[0], b[1])); }
  return d;
}
const lineD = (P, x, y) => edgeD(P, x, y, false);
const bbox = (P) => [Math.min(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[0])), Math.max(...P.map((p) => p[1]))];
const CB = bbox(CLAIM);
// a point at distance a along the closed wall
const WCUM = (() => { const c = [0]; for (let n = 1; n <= WALL.length; n++) { const A = WALL[n - 1], B = WALL[n % WALL.length]; c.push(c[n - 1] + Math.hypot(B[0] - A[0], B[1] - A[1])); } return c; })();
function wallAt(a) {
  let n = 1; while (n < WCUM.length - 1 && WCUM[n] < a) n++;
  const A = WALL[n - 1], B = WALL[n % WALL.length], t = clamp((a - WCUM[n - 1]) / (WCUM[n] - WCUM[n - 1] || 1));
  return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
}
// the breaches: [a0, a1] along the wall; the north one open (rubble), the west one stopped with a palisade
const BREACH_OPEN = [19.5, 22.7], BREACH_PAL = [135.4, 138.6];

// ============================================================ the plan (built once per world, from world values)
function plan(W) {
  if (W._gwb) return W._gwb;
  const P = { houses: [], tents: [], camp: [], props: [] };
  const onAny = (x, y, pad) => {
    if (lineD(STREET, x, y) < 0.9 + pad || lineD(LANE, x, y) < 0.7 + pad || lineD(KEEPWAY, x, y) < 0.6 + pad || lineD(NLANE, x, y) < 0.6 + pad) return true;
    const q = W.roadIx.near(x, y, 6 + pad); if (q && q.d < 1.5 + pad) return true;
    let hit = false; if (W.wayIx) W.wayIx.each(x, y, (s, d) => { if (d < s.hw + pad) hit = true; });
    return hit;
  };
  P.onAny = onAny;
  const inRes = (x, y, m = 0) => RESERVE.some(([a, b, c, d]) => x > a - m && x < c + m && y > b - m && y < d + m);
  // ---- houses inside the walls: first a row FRONTING every street and lane (both sides, gable or eaves to the way),
  // then a thinner fill in the backlands; lived in or burnt out
  const taken = [];
  const clear = (x, y, hw, hd) => taken.every(([tx, ty, tw, td]) => Math.abs(tx - x) > tw + hw + 0.3 || Math.abs(ty - y) > td + hd + 0.2);
  const fits = (x, y, hw) => inPoly(WALL, x, y) && edgeD(WALL, x, y) >= 1.9 && edgeD(WALL, x, y - 1.4) >= 1.5 && !inRes(x, y, 0.5) && !inRes(x, y - 1.3, 0.3)
    && !onAny(x - hw, y, 0.3) && !onAny(x + hw, y, 0.3) && !onAny(x, y - 1.4, 0.3) && !onAny(x - hw, y - 1.2, 0.3) && !onAny(x + hw, y - 1.2, 0.3) && !onAny(x, y, 0.9);
  const add = (x, y, wpx, back) => {
    const hw = wpx / 8, hd = 0.75, q = Math.round(x * 4) * 7 + Math.round(y * 4);
    if (!fits(x, y, hw) || !clear(x, y, hw, hd)) return false;
    taken.push([x, y, hw, hd]);
    P.houses.push({ x, y, w: wpx, burnt: h2(q, 3, 45) < (back ? 0.4 : 0.24), pair: Math.floor(h2(q, 5, 46) * 5), gable: h2(q, 7, 47) < 0.45, seed: q });
    return true;
  };
  for (const [way, hwW] of [[STREET, 0.85], [LANE, 0.65], [NLANE, 0.6]]) {
    const cum = [0]; for (let n = 1; n < way.length; n++) cum.push(cum[n - 1] + Math.hypot(way[n][0] - way[n - 1][0], way[n][1] - way[n - 1][1]));
    for (const side of [-1, 1]) for (let a = 0.6; a < cum[cum.length - 1]; ) {
      let n = 1; while (n < way.length - 1 && cum[n] < a) n++;
      const A = way[n - 1], B = way[n], l = cum[n] - cum[n - 1] || 1, t = (a - cum[n - 1]) / l;
      const ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, nx = -uy * side, ny = ux * side;
      const wpx = 7 + Math.floor(h2(Math.round(a * 10), side + 5, 43 + way.length) * 4);
      let ok = false;
      for (const o of [0.25, 0.6, 1.0, 1.4]) {
        // the house's front to the way: south of it the foot stands back by the house's depth, north of it close in
        const off = hwW + 0.35 + o + (ny > 0.3 ? 1.6 : 0) + Math.abs(nx) * (wpx / 8);
        const x = A[0] + ux * l * t + nx * off, y = A[1] + uy * l * t + ny * off;
        if (add(x, y, wpx, false)) { ok = true; break; }
      }
      a += ok ? wpx / 4 + 0.3 + h2(Math.round(a * 10), side, 48) * 0.5 : 0.7;
    }
  }
  for (let gy = 721; gy <= 750.5; gy += 2.5) for (let gx = 182; gx <= 225; gx += 1.4) {
    const x = gx + (h2(gx * 10, gy * 10, 41) - 0.5) * 0.7, y = gy + (h2(gx * 10, gy * 10, 42) - 0.5) * 0.6;
    if (h2(Math.round(x * 4), Math.round(y * 4), 44) < 0.5) continue;
    add(x, y, 7 + Math.floor(h2(Math.round(x * 4), Math.round(y * 4), 49) * 3), true);
  }
  // ---- goblin tents pitched among the houses (a few), and on the square the chief's tent
  P.props.push({ t: "tent", x: 201.5, y: 736.6, w: 13, chief: 1, foot: 1.1 });
  P.props.push({ t: "banner", x: 207.6, y: 738.9, c: 1, foot: 0.4 });
  P.props.push({ t: "fire", x: 209.4, y: 739.7, foot: 0.5 });
  P.props.push({ t: "well", x: 211.6, y: 741.5, foot: 0.7 });
  for (const [x, y, w] of [[221.5, 734.2, 9], [188.4, 731.5, 10], [214.8, 746.2, 9], [190.5, 748.2, 10]]) {
    if (!onAny(x, y, 0.8) && clear(x, y, w / 8, 0.7)) { taken.push([x, y, w / 8, 0.7]); P.props.push({ t: "tent", x, y, w, paint: (x | 0) & 1, foot: 1 }); }
  }
  for (const [x, y, c] of [[219.5, 744.8, 0], [186.9, 737.2, 1], [212.6, 731.2, 0]]) if (!onAny(x, y, 0.4)) P.props.push({ t: "banner", x, y, c, foot: 0.4 });
  // ---- the approach: skull poles and totems flanking the street outside the gate
  for (const [s, side, k] of [[0.0, -1, "skull"], [0.0, 1, "skull"], [0.33, -1, "totem"], [0.33, 1, "skull"], [0.62, -1, "skull"], [0.62, 1, "totem"]]) {
    const A = [208.6, 754.5], B = [211.5, 759.4], x = A[0] + (B[0] - A[0]) * s, y = A[1] + (B[1] - A[1]) * s;
    const ux = B[0] - A[0], uy = B[1] - A[1], l = Math.hypot(ux, uy), nx = -uy / l, ny = ux / l;
    P.props.push({ t: k, x: x + nx * side * 1.9, y: y + ny * side * 1.9, foot: 0.3 });
  }
  // ---- the camp: wolf pens, fires, the chief's banners, then tents in loose knots (never a ring)
  const pens = [[206.2, 769.4, 3.2, 1.9], [227.6, 770.6, 2.6, 1.6]];
  for (const [x, y, rx, ry] of pens) P.camp.push({ t: "pen", x, y, rx, ry, foot: 0.4 });
  const fires = [[219.8, 768.4], [213.4, 764.4], [225.5, 765.6], [210, 772.2]];
  for (const [x, y] of fires) P.camp.push({ t: "fire", x, y, foot: 0.4 });
  for (const [x, y, c] of [[219.6, 765.6, 0], [215.2, 757.6, 1], [229.4, 763.4, 0], [205.2, 764.2, 1]]) if (!onAny(x, y, 0.5)) P.camp.push({ t: "banner", x, y, c, foot: 0.4 });
  for (const [x, y, k] of [[224.6, 771.6, "totem"], [214.8, 770.8, "skull"], [231, 760.4, "skull"]]) if (!onAny(x, y, 0.5)) P.camp.push({ t: k, x, y, foot: 0.3 });
  const ctaken = pens.map(([x, y, rx, ry]) => [x, y - ry * 0.5, rx + 0.4, ry * 0.5 + 0.6]);
  const cclear = (x, y, hw, hd) => ctaken.every(([tx, ty, tw, td]) => Math.abs(tx - x) > tw + hw + 0.3 || Math.abs(ty - y) > td + hd + 0.3);
  for (let gy = 755; gy <= 775; gy += 1.9) for (let gx = 202; gx <= 233; gx += 1.6) {
    const x = gx + (Math.round((gy - 755) / 1.9) & 1) * 0.8 + (h2(gx * 10, gy * 10, 61) - 0.5) * 1.5, y = gy + (h2(gx * 10, gy * 10, 62) - 0.5) * 1.3;
    if (vn(x * 0.32, y * 0.32, 66) < 0.4) continue;                 // tents in loose knots, bare ground between
    const w = 9 + Math.floor(h2(Math.round(x * 4), Math.round(y * 4), 63) * 4), hw = w / 8, hd = 0.65;
    if (!inPoly(CAMP, x, y) || edgeD(CAMP, x, y) < 1.4) continue;
    if (onAny(x, y, 1.0) || onAny(x, y - 1, 0.6)) continue;
    const mu = Math.hypot((x - MUSTER.x) / (MUSTER.rx + 1.2), (y - MUSTER.y) / (MUSTER.ry + 1));
    if (mu < 1) continue;
    if (fires.some(([fx, fy]) => Math.hypot(fx - x, (fy - y) * 1.4) < 2.2)) continue;
    if (h2(Math.round(x * 3), Math.round(y * 3), 64) < 0.2) continue;
    if (!cclear(x, y, hw, hd)) continue;
    ctaken.push([x, y, hw, hd]);
    P.camp.push({ t: "tent", x, y, w, paint: h2(Math.round(x * 4), 3, 65) < 0.3 ? 1 : 0, foot: 1 });
  }
  for (const [x, y, n] of [[203.8, 760.2, 1], [231.4, 769.4, 2], [216.4, 774.4, 3], [226.6, 758.8, 4]]) if (!onAny(x, y, 0.6)) P.camp.push({ t: "stakes", x, y, n, foot: 0.6 });
  P.props = P.props.filter((o) => !onAny(o.x, o.y, o.foot) && !(o.t !== "fire" && o.t !== "well" && taken.some(([tx, ty, tw, td]) => Math.abs(tx - o.x) < tw + 0.3 && Math.abs(ty - o.y) < td + 0.3)));
  P.camp = P.camp.filter((o) => !onAny(o.x, o.y, o.foot));
  W._gwb = P; return P;
}

// ============================================================ build: the claim and the ways
function build(W, M) {
  M.claim(W, { pts: CLAIM, noTrees: true }, OWNER);
  M.addWay(W, { pts: STREET, kind: "street", hw: 0.85, owner: OWNER });
  M.addWay(W, { pts: LANE, kind: "street", hw: 0.65, owner: OWNER });
  M.addWay(W, { pts: KEEPWAY, kind: "street", hw: 0.6, owner: OWNER });
  M.addWay(W, { pts: NLANE, kind: "street", hw: 0.6, owner: OWNER });
  // (round 10, owner: "Don't love how the road looks 3d, with the dark and light bottom and top. Make it flatter
  // please."): the burgh paints its own streets flat (the ground layer below, `laneAt`); roads.js leaves them to it
  (W.paved ||= []).push((x, y) => laneAt(x, y) < 0.2);
}
// the burgh's streets: how far (units) a point is from a street's edge (negative inside); the verge wanders a little
const LANES = [[STREET, 0.85], [LANE, 0.65], [KEEPWAY, 0.6], [NLANE, 0.6]];
function laneAt(x, y) {
  let d = 1e9;
  for (const [P, hw] of LANES) d = Math.min(d, lineD(P, x, y) - hw);
  return d;
}

// ============================================================ the layer: the burgh's ground and the camp's mud
function ground(S, W) {
  const { px, gw, gh } = S;
  if (S.xs(gw - 1) < CB[0] - 1 || S.xs(0) > CB[2] + 1 || S.ys(gh - 1) < CB[1] - 1 || S.ys(0) > CB[3] + 1) return;
  const P = plan(W), L2 = S.sun.L[2];
  const burnt = P.houses.filter((h) => h.burnt);
  const fires = P.camp.filter((o) => o.t === "fire").concat(P.props.filter((o) => o.t === "fire"));
  const i0 = Math.max(0, Math.floor((CB[0] - S.x0) * px)), i1 = Math.min(gw - 1, Math.ceil((CB[2] - S.x0) * px) + 2);
  for (let j = 0; j < gh; j++) {
    const y = S.ys(j); if (y < CB[1] || y > CB[3]) continue;
    const ay = S.AY + j - 1;
    for (let i = i0; i <= i1; i++) {
      const k = j * gw + i; if (S.kind[k] !== 0) continue;
      const x = S.xs(i);
      // the streets: ONE flat packed-earth tone, a soft uneven verge stepped in by dither, no edge line either side
      const dl = laneAt(x, y);
      if (dl < 0.2) {
        const ax = S.AX + i - 1, f = (dl + 0.35 + (vn(x * 1.4, y * 1.4, 741) - 0.5) * 0.3) / 0.55;   // 0 inside .. 1 at the verge's outer edge
        if (f <= 0 || bay(ax, ay) > f) { const c = h2(ax >> 1, ay >> 1, 743) < 0.1 ? DIRT[3] : DIRT[4]; S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; S.noTree[k] = 1; continue; }
      }
      if (!inPoly(CLAIM, x, y)) continue;
      const ax = S.AX + i - 1, lt = S.light[k] - L2, li = S.shade[k] || lt < -0.08 ? -1 : lt > 0.06 ? 1 : 0;
      const cur = [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
      let c = null;
      const inW = inPoly(WALL, x, y), dW = edgeD(WALL, x, y);
      if (inW) {
        // inside: packed earth, weedy yards, the wall's foot trodden dark, soot round the burnt houses
        const g = vn(x * 0.42, y * 0.42, 701) + (vn(x * 1.3, y * 1.3, 703) - 0.5) * 0.3;
        if (dW < 1.1) c = TRAMP[1 + li > 0 ? 1 + li : 0];
        else if (g > 0.6) c = bay(ax, ay) > (g - 0.6) / 0.12 ? mix(cur, TRAMP[3 + li], 0.35) : cur;
        else c = g < 0.32 ? TRAMP[1 + li + 1] : pick(TRAMP, 0.52 + 0.18 * li + (vn(x * 0.9, y * 0.9, 705) - 0.5) * 0.35, ax, ay);
        for (const h of burnt) {
          const d = Math.hypot((x - h.x) / (h.w / 8 + 0.9), (y - h.y + 0.7) / 1.5);
          if (d < 1 && bay(ax, ay) < (1 - d) * 1.6) { c = CHAR[(h2(ax >> 1, ay, 707) > 0.6 ? 2 : 1)]; break; }
        }
      } else if (inPoly(CAMP, x, y)) {
        // the camp: churned mud in stepped tones, ruts, the muster ground trodden bare and dark
        const dE = edgeD(CAMP, x, y), mu = Math.hypot((x - MUSTER.x) / MUSTER.rx, (y - MUSTER.y) / MUSTER.ry) + (vn(x * 0.8, y * 0.8, 711) - 0.5) * 0.45;
        const n = fbm(x * 0.35, y * 0.35, 713, 3), rut = Math.abs(Math.sin((x * 0.9 + y * 0.35) * 1.7 + vn(x * 0.3, y * 0.3, 715) * 3)) < 0.12;
        let v = 0.35 + (n - 0.5) * 0.9 + 0.15 * li;
        if (rut) v -= 0.22;
        c = pick(MUD, v, ax, ay);
        if (mu < 1) c = mu < 0.8 || bay(ax, ay) > (mu - 0.8) / 0.2 ? pick(DIRT, 0.32 + 0.12 * li + (vn(x * 1.1, y * 1.1, 717) - 0.5) * 0.4, ax, ay) : c;
        if (dE < 1.4) { const f = dE / 1.4 + (vn(x * 1.2, y * 1.2, 719) - 0.5) * 0.5; if (f < 0.55 && bay(ax, ay) > f / 0.55) c = mix(cur, MUD[2 + li], 0.55); }
        for (const f of fires) { const d = Math.hypot(x - f.x, (y - f.y) * 1.3); if (d < 1.5 && bay(ax, ay) < (1.5 - d) * 1.2) { c = CHAR[d < 0.7 ? 0 : 1]; break; } }
      } else {
        // the cleared ring round the walls and the stumps' ground: worn grass, the wood's edge felled back
        const f = dW / 3.4 + (vn(x * 0.7, y * 0.7, 721) - 0.5) * 0.6;
        if (f < 0.35) c = mix(cur, TRAMP[3 + li], 0.5);
        else if (f < 0.75) c = bay(ax, ay) > (f - 0.35) / 0.4 ? mix(cur, TRAMP[3 + li], 0.32) : null;
        // rubble spilled out of the open breach
        const bo = wallAt((BREACH_OPEN[0] + BREACH_OPEN[1]) / 2);
        const db = Math.hypot((x - bo[0]) / 2.6, (y - bo[1] + 0.8) / 1.6);
        if (db < 1 && h2(ax, ay, 723) < 0.35 * (1 - db) + 0.1) c = STONE[h2(ax, ay, 724) > 0.5 ? 3 : 1];
        // stumps of the felled wood toward the trees
        if (dW > 2.4 && h2(Math.floor(x * 1.5), Math.floor(y * 1.5), 725) > 0.985) c = TIMBER[2];
      }
      if (c) { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; S.noTree[k] = 1; }
    }
  }
}

// ============================================================ sprite recipes (4 px a unit; the reference's, sized down)
const rp = (ramp, t) => ramp[clamp(Math.round(t * (ramp.length - 1)), 0, ramp.length - 1)];
// a round wall tower seen from the south: "whole" (lime cap, a slit), "hide" (a goblin hide cone on its broken top),
// "broken" (gutted, jagged, ivy on the stump), "gate"
function towerS(state, seed, lw, fl = -1) {
  return cached(`gwb:tw:${state}:${seed}:${fl}:${lw ? 1 : 0}`, () => {
    const r = 5, Ht = state === "broken" ? 8 : state === "gate" ? 13 : 11, ry = Math.round(r * 0.45), topM = ry + 12;
    const w = 2 * r + 4, cx = r + 2, s = sprite(w, topM + Ht + ry + 1, cx, topM + Ht), sx = lw ? -1 : 1;
    const jag = []; for (let i = 0; i < w; i++) jag.push(state === "broken" ? Math.round(h2(i, seed, 3) * 2.4) + ((sx < 0 ? i > cx : i < cx) ? 2 : 0) : 0);
    for (let i = 0; i < w; i++) {
      const n = (i - cx + 0.5) / r; if (Math.abs(n) >= 1) continue;
      const zs = Math.sqrt(1 - n * n), foot = s.oy + Math.round(zs * ry), lit = n * sx;
      const topY = s.oy - Ht + jag[i] + Math.round(zs * ry);
      for (let y = topY; y <= foot; y++) {
        const v = 0.48 + 0.45 * lit - (y >= foot - 1 ? 0.2 : 0) - ((y + i) % 4 === 0 && h2(i, y, seed) > 0.6 ? 0.1 : 0);
        sset(s, i, y, pick(STONE, v, i, y), clamp(0.35 + lit * 0.5));
      }
      for (let y = s.oy - Ht + jag[i] - Math.round(zs * ry); y < topY; y++) {
        const ey = (y - (s.oy - Ht + jag[i])) / Math.max(1, ry), rim = Math.abs(n) > 0.7 || Math.abs(ey) > 0.55;
        sset(s, i, y, state === "broken" && !rim ? CHAR[1] : rim ? STONE[5] : STONE[4], rim ? 0.95 : 0.6);
      }
      if (state !== "broken" && state !== "hide" && i % 2 === 0) sset(s, i, s.oy - Ht - Math.round(zs * ry) - 1, STONE[5], 0.95);
    }
    if (state === "hide") {
      const cy0 = s.oy - Ht;
      for (let j = 0; j < 7; j++) for (let i = 0; i < w; i++) {
        const n = (i - cx + 0.5) / (r + 0.6), hw = (j + 1) / 7; if (Math.abs(n) > hw) continue;
        const lit = n * sx < 0 ? 0 : 1;
        sset(s, i, cy0 - 6 + j + 1, HIDE[j === 6 ? 1 : lit ? (j % 3 ? 4 : 3) : (j % 3 ? 2 : 1)], lit ? 0.85 : 0.35);
      }
      sset(s, cx, cy0 - 6, TIMBER[0]); sset(s, cx - 1, cy0 - 6, TIMBER[0]); sset(s, cx, cy0 - 7, TIMBER[1]); sset(s, cx + 1, cy0 - 8, TIMBER[1]);
    }
    if (state !== "broken") { const wy = s.oy - Ht + 5; sset(s, cx, wy, WIN, 0.3); sset(s, cx, wy + 1, WIN, 0.3); }
    else { sset(s, cx - 1, s.oy - 3, LEAF[3]); sset(s, cx, s.oy - 2, LEAF[2]); sset(s, cx + 2, s.oy - 4, LEAF[3]); sset(s, cx + 2, s.oy - 3, LEAF[1]); }
    if (fl >= 0 && state === "hide") { const t0 = s.oy - Ht - 6; for (let j = 1; j < 5; j++) sset(s, cx + 1, t0 - j, TIMBER[0], 0.5); flag(s, cx + 2, t0 - 4, fl, false); }
    if (state === "gate") { sset(s, cx, s.oy - Ht - ry - 4, BONE); sset(s, cx, s.oy - Ht - ry - 3, TIMBER[0]); sset(s, cx, s.oy - Ht - ry - 2, TIMBER[0]); }
    return s;
  });
}
// the gatehouse over the gap: a stone block, a dark arch, a crude timber barricade at its foot, skulls on its top
function gateS(lw, SR = STONE) {
  return cached(`gwb:gate:${lw ? 1 : 0}:${SR === STONE ? 0 : 1}`, () => {
    const S5 = SR[SR.length - 1 - (SR.length - 6)], S4 = SR[SR.length - 2 - (SR.length - 6)], S2 = SR[2];
    const w = 18, h = 11, d = 5, s = sprite(w, h + d + 6, w >> 1, h + d + 4), sx = lw ? -1 : 1;
    for (let i = 0; i < w; i++) {
      const edge = (sx < 0 ? i < 2 : i > w - 3) ? 0.18 : (sx < 0 ? i > w - 3 : i < 2) ? -0.2 : 0;
      for (let j = 0; j < h; j++) {
        const ax = Math.abs(i - w / 2 + 0.5), inArch = ax < 3 && j < 7 && (j < 5 || ax < 3 - (j - 5) * 1.3);
        sset(s, i, s.oy - j, inArch ? ARCH : pick(SR, 0.5 + edge - (j === 0 ? 0.2 : 0) - (j % 3 === 2 && h2(i, j, 7) > 0.5 ? 0.1 : 0), i, j), inArch ? 0.1 : 0.45);
      }
      for (let j = 0; j < d; j++) sset(s, i, s.oy - h - j, j === d - 1 ? (i % 3 === 1 ? S2 : S5) : S4, 0.9);
    }
    for (const i of [5, 12]) sset(s, i, s.oy - 8, WIN, 0.3);
    for (const i of [2, 15]) { sset(s, i, s.oy - h - d, TIMBER[0]); sset(s, i, s.oy - h - d - 1, BONE); sset(s, i + 1, s.oy - h - d - 1, BONE); sset(s, i, s.oy - h - d - 2, BONE); }
    for (let i = (w >> 1) - 3; i < (w >> 1) + 3; i++) { sset(s, i, s.oy - 1, TIMBER[2], 0.5); if (i % 2) sset(s, i, s.oy - 2, TIMBER[1], 0.4); }
    // the horde's rag on the gate: a pole and a red cloth with a bone mark
    for (let j = 0; j < 6; j++) sset(s, w >> 1, s.oy - h - d - j, TIMBER[0], 0.5);
    flag(s, (w >> 1) + 1, s.oy - h - d - 5, 0, false);
    return s;
  });
}
// a flag's cloth (red with a bone mark, or black with a red one; big = the horde's great banner), flapping east
function flag(s, x, y, c, big) {
  const bw = big ? 8 : 5, bh = big ? 6 : 4, cloth = c === 1 ? BLACKC : BLOOD, mark = c === 1 ? BLOOD : BONE;
  for (let i = 0; i < bw; i++) {
    const wave = Math.round(Math.sin(1.3 - i * 0.9) * (i / bw) * (big ? 1.4 : 0.9));
    for (let j = 0; j < bh - (i === bw - 1 ? 1 : 0); j++) {
      const m = big ? (Math.abs(i - 3.5) <= 1 && j >= 1 && j <= 3 && !(i === 4 && j === 2)) || (i === 4 && j === 4) : (i === 2 && j === 1) || (i === 2 && j === 2 && c === 1);
      sset(s, x + i, y + j + wave, m ? mark : (j === bh - 1 ? mix(cloth, INK, 0.3) : cloth), 0.7);
    }
  }
}
function bannerS(c, lw) {
  return cached(`gwb:bn:${c}:${lw ? 1 : 0}`, () => { const h = 12, s = sprite(7, h + 3, 0, h + 1); for (let j = 0; j <= h; j++) sset(s, 0, h + 1 - j, TIMBER[j === 0 ? 0 : 1], 0.5); flag(s, 1, 2, c, false); return s; });
}
// the old keep, the horde's hall: stone, its broken top re-roofed in banded hides, timber hoardings, the great banner
function keepS(lw) {
  return cached(`gwb:keep:${lw ? 1 : 0}`, () => {
    const w = 26, h = 19, rh = 10, pole = 12, s = sprite(w + 10, h + rh + pole + 4, (w >> 1) + 1, h + rh + pole + 2), sx = lw ? -1 : 1, yb = s.oy;
    for (let i = 0; i < w; i++) {
      const awayS = sx < 0 ? i >= w - 4 : i < 4, sunS = sx < 0 ? i < 2 : i > w - 3;
      for (let j = 0; j < h; j++) {
        let v = awayS ? 0.18 : sunS ? 0.72 : 0.5; if (j === 0) v -= 0.2; if ((j + (i >> 2)) % 4 === 0 && h2(i, j, 71) > 0.55) v -= 0.1;
        let c = pick(STONE, v, i, j);
        if (j >= h - 3) c = j === h - 1 ? TIMBER[3] : TIMBER[(i & 1) + (awayS ? 0 : 1)];
        sset(s, i + 1, yb - j, c, awayS ? 0.3 : 0.6);
      }
    }
    const ry = yb - h;
    for (let j = 0; j < rh; j++) for (let i = -1; i <= w; i++) {
      const inset = Math.round((rh - j) * 0.35); if (i < inset - 1 || i > w - inset) continue;
      if (i > w - 8 && j < 7) continue;                           // the broken stone corner stands clear of the roof
      const endS = sx < 0 ? i < inset + 2 : i > w - inset - 3, endA = sx < 0 ? i > w - inset - 3 : i < inset + 2;
      let t = endA ? 1 : endS ? 4 : (j % 4 === 3 ? 2 : 3); if (j === rh - 1) t = 0; if (j === 0) t = 5;
      if (h2((i + 3) >> 2, j >> 2, 72) > 0.82 && !endA) t = Math.max(1, t - 1);
      sset(s, i + 1, ry - rh + j + 1, HIDE[t], endA ? 0.3 : 0.8);
    }
    for (let i = w - 6; i < w; i++) { const top = 9 - ((i * 7) % 3); for (let j = 0; j < top; j++) sset(s, i + 1, ry - j, pick(STONE, sx < 0 ? 0.25 : 0.65, i, j), 0.5); sset(s, i + 1, ry - top, STONE[5], 0.95); }
    for (const [i, j] of [[5, 8], [11, 8], [18, 8], [8, 14], [15, 14]]) for (let k = 0; k < 2; k++) sset(s, i + 1, yb - j - k, WIN, 0.3);
    for (let j = 0; j < 5; j++) for (let i = 11; i < 15; i++) if (!(j === 4 && (i === 11 || i === 14))) sset(s, i + 1, yb - j, hx("#1a1216"), 0.1);
    for (let j = 0; j < pole; j++) sset(s, 14, ry - rh - j + 1, TIMBER[0], 0.5);
    sset(s, 13, ry - rh - pole + 1, BONE); sset(s, 15, ry - rh - pole + 1, BONE);
    flag(s, 15, ry - rh - pole + 2, 2, true);
    return s;
  });
}
// the roofless church: nave walls round a rubble floor, the west tower gutted, daylight through its belfry
function churchS(lw) {
  return cached(`gwb:ch:${lw ? 1 : 0}`, () => {
    const w = 26, h = 7, d = 9, s = sprite(w + 2, h + d + 22, (w >> 1) + 1, h + d + 20), sx = lw ? -1 : 1, yb = s.oy;
    for (let i = 8; i < w; i++) {
      for (let j = 0; j < h; j++) sset(s, i, yb - j, pick(STONE, (sx < 0 && i >= w - 2) || (sx > 0 && i < 10) ? 0.2 : 0.5 - (j === 0 ? 0.2 : 0) - (h2(i, j, 81) > 0.85 ? 0.12 : 0), i, j), 0.45);
      for (let j = 0; j < d; j++) {
        const wallTop = j < 2 || j >= d - 2 || i >= w - 2;
        sset(s, i, yb - h - j, wallTop ? STONE[j === d - 1 ? 5 : 4] : h2(i, j, 82) > 0.7 ? LEAF[3] : h2(i, j, 83) > 0.6 ? STONE[2] : CHAR[2], wallTop ? 0.9 : 0.3);
      }
    }
    for (const i of [13, 18, 22]) for (let j = 2; j < 5; j++) sset(s, i, yb - j, CHAR[0], 0.1);
    for (let i = 15; i < 18; i++) sset(s, i, yb - h - d + 1, STONE[2]);
    for (let i = 0; i < 8; i++) {
      const awayS = sx < 0 ? i >= 6 : i < 2, top = 18 - ((i * 5) % 4) - (i > 5 ? 3 : 0);
      for (let j = 0; j < top; j++) sset(s, i, yb - j, pick(STONE, awayS ? 0.2 : 0.55 - (j === 0 ? 0.2 : 0), i, j), 0.5);
      for (let j = 0; j < 3; j++) sset(s, i, yb - top - j, j === 2 ? STONE[5] : i > 1 && i < 6 && j < 2 ? CHAR[1] : STONE[4], 0.9);
    }
    for (let j = 9; j < 13; j++) for (let i = 3; i < 5; i++) sset(s, i, yb - j, j === 12 ? CHAR[1] : hx("#558d38"), 0.6);
    sset(s, 2, yb - 16, LEAF[3]); sset(s, 3, yb - 17, LEAF[4]); sset(s, 2, yb - 18, LEAF[2]);
    return s;
  });
}
// a burnt house: walls only, charred tops, a fallen beam inside, a gable stub
function burntS(w, seed, lw) {
  return cached(`gwb:bt:${w}:${seed % 7}:${lw ? 1 : 0}`, () => {
    const h = 4, d = 5, s = sprite(w + 2, h + d + 5, (w >> 1) + 1, h + d + 3), sx = lw ? -1 : 1, yb = s.oy;
    for (let i = 0; i < w; i++) {
      for (let j = 0; j < h; j++) { const soot = j >= h - 2 - (h2(i, seed, 1) > 0.5 ? 1 : 0); sset(s, i + 1, yb - j, soot ? CHAR[2 + (i & 1)] : WALLC[(sx < 0 ? i === w - 1 : i === 0) ? 0 : j === 0 ? 1 : 2], 0.5); }
      for (let j = 0; j < d; j++) { const edge = j === 0 || j === d - 1 || i === 0 || i === w - 1; sset(s, i + 1, yb - h - j, edge ? WALLC[j === d - 1 ? 3 : 1] : h2(i, j, seed) > 0.88 ? hx("#8a8278") : CHAR[h2(i >> 1, j, seed + 1) > 0.7 ? 2 : 1], edge ? 0.7 : 0.2); }
    }
    const b0 = 1 + (seed % 3); for (let k = 0; k < Math.min(w - 3, 6); k++) sset(s, b0 + k + 1, yb - h - 1 - Math.floor(k / 2), TIMBER[0], 0.3);
    for (let j = 0; j < 3; j++) sset(s, sx < 0 ? 1 : w, yb - h - d - j + 1, STONE[3]);
    return s;
  });
}
function houseS(hh, sun) {
  const pair = STYLES.greenwood.pairs[hh.pair % STYLES.greenwood.pairs.length];
  return cached(`gwb:h:${hh.w}:${hh.pair}:${hh.gable ? 1 : 0}:${sun.id}`, () => houseSprite({ w: hh.w, d: 5, wh: 4, roof: pair[0], wall: pair[1], gable: hh.gable, chim: true, frame: hh.pair === 0 }, sun));
}
// a hide tent: ridge running into the picture, the sunward slope lit, a dark door, crude paint, a bone on the pole
function tentS(w, paint, chief, lw) {
  return cached(`gwb:tn:${w}:${paint}:${chief}:${lw ? 1 : 0}`, () => {
    const h = chief ? 8 : 5, s = sprite(w + 8, h + 9, (w >> 1) + 1, h + 7), mid = (w - 1) / 2;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const half = (j + 1) / h * (w / 2 + 0.4); if (Math.abs(i - mid) > half) continue;
      const lit = lw ? i < mid : i > mid, ridge = Math.abs(i - mid) < 0.6;
      let t = ridge ? 5 : lit ? 4 : 2; if (j === h - 1) t -= 1;
      if (paint && j === h - 2 && !ridge) sset(s, i + 1, s.oy - h + j + 1, lit ? BLOOD : mix(BLOOD, INK, 0.4), 0.6);
      else sset(s, i + 1, s.oy - h + j + 1, HIDE[clamp(t, 0, 5)], lit ? 0.8 : 0.35);
    }
    const dx = Math.round(mid) + 1;
    for (let j = 0; j < (chief ? 3 : 2); j++) sset(s, dx, s.oy - j, hx("#1e1612"), 0.2);
    sset(s, dx, s.oy - h, TIMBER[0]); sset(s, dx, s.oy - h - 1, BONE);
    if (chief) { for (let j = 1; j < 6; j++) sset(s, dx, s.oy - h - j, TIMBER[0], 0.5); flag(s, dx + 1, s.oy - h - 5, 1, false); }
    return s;
  });
}
function fireS() {
  return cached("gwb:fire", () => {
    const s = sprite(6, 5, 3, 3);
    for (const [i, j] of [[0, 3], [5, 3], [1, 4], [4, 4], [1, 2], [4, 2]]) sset(s, i, j, STONE[1], 0.3);
    for (const [i, j, c] of [[2, 3, 2], [3, 3, 1], [2, 2, 3], [3, 2, 2], [3, 4, 0], [2, 4, 1], [2, 1, 2]]) sset(s, i, j, FIRE[c], 1);
    s.raw = true; s.noInk = true; return s;
  });
}
function totemS(seed, lw) {
  return cached(`gwb:tt:${seed % 6}:${lw ? 1 : 0}`, () => {
    const s = sprite(5, 13, 2, 11);
    for (let j = 0; j < 9; j++) { const b = [TIMBER[2], TIMBER[1], BLOOD, TIMBER[2], BONE, TIMBER[1]][(j + seed) % 6]; sset(s, lw ? 1 : 3, 11 - j, b, 0.6); sset(s, 2, 11 - j, mix(b, INK, 0.3), 0.4); }
    for (const [i, j] of [[0, 1], [4, 1], [0, 0], [4, 0]]) sset(s, i, j + 1, BONE, 0.9);
    for (const [i, j] of [[1, 2], [2, 2], [3, 2], [1, 3], [3, 3]]) sset(s, i, j, BONE, 0.9); sset(s, 2, 3, CHAR[0]);
    return s;
  });
}
function skullS() {
  return cached("gwb:sk", () => { const s = sprite(3, 11, 1, 9); for (let j = 0; j < 7; j++) sset(s, 1, 9 - j, TIMBER[j < 1 ? 0 : 1], 0.5); for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [1, 2]]) sset(s, i, j, BONE, 0.9); sset(s, 1, 1, CHAR[0]); return s; });
}
// a wolf pen: wattle hurdles on a square-ish plan round trampled dirt, gnawed bones (rx, ry in units)
function penS(rx, ry, lw) {
  return cached(`gwb:pen:${rx}:${ry}:${lw ? 1 : 0}`, () => {
    const W2 = Math.round(rx * 4), H2 = Math.round(ry * 4), s = sprite(2 * W2 + 3, 2 * H2 + 5, W2 + 1, 2 * H2 + 2);
    for (let j = 0; j <= 2 * H2; j++) for (let i = 0; i <= 2 * W2; i++) {
      const edge = i === 0 || i === 2 * W2 || j === 0 || j === 2 * H2;
      const X = i + 1, Y = j + 1;
      if (!edge) { sset(s, X, Y, h2(i, j, 91) > 0.95 ? BONE : TRAMP[h2(i >> 1, j, 92) > 0.6 ? 0 : 1], 0.4); continue; }
      sset(s, X, Y, (i + j) % 3 ? TIMBER[2] : TIMBER[3], 0.7);
      if (j === 2 * H2 || i === 0 || i === 2 * W2) { sset(s, X, Y - 1, TIMBER[(i + j) % 2 ? 1 : 2], 0.5); }
      if (j === 2 * H2) sset(s, X, Y + 1, TIMBER[0], 0.3);
    }
    void lw; return s;
  });
}
function stakesS(n) {
  return cached(`gwb:st:${n}`, () => { const s = sprite(9, 7, 4, 5); for (let k = 0; k < 4; k++) { const i = 1 + k * 2, hgt = 3 + ((h2(n, k, 3) * 2) | 0); for (let j = 0; j < hgt; j++) sset(s, i, 5 - j, TIMBER[j === hgt - 1 ? 3 : 1], 0.6); } return s; });
}

// ============================================================ the sprite pass
const ITEMS = new Map();
function itemsFor(W, px, sun) {
  const key = `${px}|${sun.id}`; let got = ITEMS.get(key); if (got) return got;
  const P = plan(W), lw = sunLeft(sun), out = [];
  // the curtain (owner, 2026-12-14: "greenwood will have similar walls to what weve been doing in crownlands, but
  // broken, in disrepair ... clearly from the same builder"): the Crownlands' masonry (crown-masonry.js) in RUIN, on the
  // same plan, breaches and gate. The kit's run is still asked where its towers and gate stand (unchanged), and those
  // become the curtain's drums (roofless, broken by how far gone each is) and its gate piece; its own wall is not drawn.
  const run = wallRun(WALL, "greenwood", { W, px, sun, closed: true, h: 9, thick: 1.2, towerR: 5, towerEvery: 15, breaches: [BREACH_OPEN, BREACH_PAL], seed: 8, key: "gwb:wall", id: "gwb:wall" });
  const ringL = [...WALL, WALL[0]], alongOf = (x, y) => { let ba = 0, bd = 1e9; for (let a = 0; a < WCUM[WALL.length]; a += 0.1) { const [u, v] = wallAt(a), d = Math.hypot(u - x, v - y); if (d < bd) { bd = d; ba = a; } } return ba; };
  const gates = run.filter((it) => it.id.endsWith(":gate"));
  const bp = wallAt((BREACH_PAL[0] + BREACH_PAL[1]) / 2);
  const drums = []; let tn = 0;
  for (const it of run) {
    if (!it.id.endsWith(":tower")) continue;
    if (gates.some((g) => Math.hypot(g.x - it.x, g.y - it.y) < 4.2)) continue;   // an every-15 tower that fell on the gate
    if (Math.hypot(bp[0] - it.x, bp[1] - it.y) < 3.2) continue;                     // nor in the stopped breach
    const st = ["hide", "whole", "broken", "hide", "whole", "hide", "broken", "whole", "hide", "whole", "hide"][tn % 11]; tn++;
    const DR = { whole: [17, 0.3], hide: [15, 0.55], broken: [12, 0.85] }[st];
    drums.push({ a: alongOf(it.x, it.y), r: 6, h: DR[0], top: "flat", ruin: DR[1], seed: 40 + tn, door: st === "whole" && tn % 2 === 0 });
  }
  const RSTONE = CSTONE.map((c) => mix(c, [70, 76, 58], 0.22));       // the same courses, weathered and greened
  const gFront = gates.map((g) => ({ x: g.x, y: g.y, s: scaled(gateS(lw, RSTONE), px / 4), footY: g.y + 0.2 }));
  const gGaps = gates.map((g) => { const a = alongOf(g.x, g.y); return [a - 2.3, a + 2.3]; });
  out.push(...curtain(W, ringL, { px, sun, key: "gwb:curtain", id: "gwb:curtain", h: 9, thick: 1.2, gaps: [...gGaps, BREACH_OPEN, BREACH_PAL],
    breaches: [BREACH_OPEN, BREACH_PAL], ruin: 0.75, flights: 0, butEvery: 0, slitEvery: 4.3, seed: 81, drums, front: gFront, stone: RSTONE, centre: [203, 734] }));
  for (const g of gates) out.push({ ...g, native: false, s: gateS(lw, RSTONE), foot: 1, onRoad: true, id: "gwb:gate" });
  // the palisade the goblins drove across the west breach (a little inside the line), and the breach behind it
  {
    const a = wallAt(BREACH_PAL[0] - 0.4), b = wallAt(BREACH_PAL[1] + 0.4), m = wallAt((BREACH_PAL[0] + BREACH_PAL[1]) / 2);
    const ix = 203 - m[0], iy = 734 - m[1], il = Math.hypot(ix, iy), sh = 0.55;
    const pal = wallRun([[a[0] + ix / il * sh, a[1] + iy / il * sh], [m[0] + ix / il * (sh + 0.5), m[1] + iy / il * (sh + 0.5)], [b[0] + ix / il * sh, b[1] + iy / il * sh]], "greenwood",
      { W, px, sun, kind: "palisade", towers: false, gates: false, h: 6, key: "gwb:pal", id: "gwb:pal" });
    out.push(...pal);
  }
  out.push({ x: KEEP.x, y: KEEP.y, s: keepS(lw), foot: 1.0, id: "gwb:keep" });
  out.push({ x: CHURCH.x, y: CHURCH.y, s: churchS(lw), foot: 1.4, id: "gwb:church" });
  for (const h of P.houses) out.push({ x: h.x, y: h.y, s: h.burnt ? burntS(h.w, h.seed, lw) : houseS(h, sun), foot: 0.8, shadow: h.burnt ? 0.6 : 1, id: h.burnt ? "gwb:burnt" : "gwb:house" });
  for (const o of [...P.props, ...P.camp]) {
    let s = null, shadow = 1, ink;
    if (o.t === "tent") { s = tentS(o.w, o.paint ? 1 : 0, o.chief ? 1 : 0, lw); ink = 0.5; }
    else if (o.t === "banner") { s = bannerS(o.c, lw); shadow = 0.6; ink = 0.5; }
    else if (o.t === "fire") { s = fireS(); shadow = 0; }
    else if (o.t === "well") s = prop("well", "greenwood", { sun });
    else if (o.t === "totem") { s = totemS(Math.round(o.x + o.y), lw); ink = 0.6; }
    else if (o.t === "skull") { s = skullS(); ink = 0.5; }
    else if (o.t === "pen") { s = penS(o.rx, o.ry, lw); shadow = 0; ink = 0.3; }
    else if (o.t === "stakes") { s = stakesS(o.n); ink = 0.6; }
    if (!s) continue;
    if (hidesStop(W, o.x, o.y, s.oy, s.w)) continue;
    out.push({ x: o.x, y: o.y, s, foot: o.foot, shadow, ink, id: "gwb:" + o.t });
  }
  ITEMS.set(key, out); if (ITEMS.size > 12) ITEMS.delete(ITEMS.keys().next().value);
  return out;
}
function sprites(Q, W) {
  if (Q.x1 < CB[0] - 4 || Q.x0 > CB[2] + 4 || Q.y1 < CB[1] - 4 || Q.y0 > CB[3] + 4) return;
  emit(Q, itemsFor(W, Q.px, Q.sun || sunOf("noon")));
}

export default { id: ID, region: "greenwood", build, layers: [{ name: "ground", before: "woods", fn: ground }], sprites };
