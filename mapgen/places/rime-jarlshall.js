// ============ THE WORLD MAP: JARLSHALL on the Jarl's Ness (the Rimewater's last level, the Jarl's Fjord) ============
// The paint run, 2026-12-14 (brief: the Rimewater artists' shared brief; look: .shots/wms_rime-jarlshall.png, recipes
// copied from concept/worldmap/style-rime-jarlshall.js, never its positions).
//
// What stands here (world units; the stop `jarlsfjord` is at (1312, 770), its quay lane runs south to the jetty at
// (1309.5, 794) where the boat to the Hollowfen puts out: everything below is built round it, east of it):
//   the STOCKADE   a timber palisade on the Ness's high ground east of the stop, x 1320-1344.5, y 758.5-778: squared to
//                  the rock with its east end cut back where the Ness narrows (never a ring: Glacier Foot is the area's
//                  one ring-fort), corner towers, and the GATE on its south run at x 1330, two gate towers and a roofed
//                  lintel with the jarl's banner; round shields hung on the south run
//   the HALL       the jarl's great hall (30 art px, the biggest roof in the area: a bowed ridge, crossed gable boards),
//                  a second hall, a stilted storehouse, a byre, a well, banners by the gate; a trampled yard
//   the HARBOUR    a lane (the harbour street) from the quay lane east along the sheltered south shore to the point;
//                  three longhouses above it, each with its croft behind (lazy-beds under snow, a fence); four nausts
//                  (boathouses, their mouths to the sea) on the strand below with shingle slips; two jetties, a longship
//                  moored at each, one under sail in the basin
//   the SEA-MARK   a dry-stone beacon tower on the Ness's point (1350.3, 772.4) with its fire basket lit, a track to it
// Seam safety: one plan per world (world values only), the layer paints per sample from world coordinates, the sprites
// are emitted whole for every window whose rect holds their foot.
import { R, hx, mix, clamp, h2, vn, bay } from "../kit/core.js";
import { sprite, sset, cached, sunLeft, flip } from "../kit/stamp.js";

const OWNER = "place:rime-jarlshall";
const PLANS = new WeakMap();

// ---------------------------------------------------------------- the plan (world units)
const STOCKADE = [[1328, 775.7], [1320.5, 776], [1320, 757.5], [1338.5, 757.5], [1344.5, 765], [1341.5, 775.3], [1332, 775.5]];   // open at the gate
const YARD = [[1320.5, 776], [1320, 757.5], [1338.5, 757.5], [1344.5, 765], [1341.5, 775.3]];
const CLAIM = [[1317.5, 756], [1339, 755.5], [1346, 760], [1355, 768], [1355, 779], [1346, 790], [1340, 799], [1318, 801.5], [1316.6, 790], [1317.5, 776]];
const STREET = [[1315.0, 786.4], [1321, 787.9], [1328, 787.3], [1335, 785.6], [1341, 782.6], [1345.5, 778.4]];
const GATE_LANE = [[1330, 772.4], [1330, 775.6], [1330.2, 781], [1330, 787.2]];
const MARK_TRACK = [[1345.5, 778.4], [1347.4, 776], [1348.6, 774.6]];
const GATE = [1330, 775.6], MARK = [1350.3, 772.4];
const HOUSES = [{ x: 1320.6, w: 14, pair: 0 }, { x: 1325.6, w: 13, pair: 1 }, { x: 1332.4, w: 10, pair: 0 }, { x: 1336.6, w: 14, pair: 2 }];
const NAUSTS = [1318.4, 1327.2, 1333.6, 1340.6];
const JETTIES = [1322.6, 1337.2];

const lineY = (pts, x) => {            // a polyline's y at x (pts run west to east)
  for (let n = 1; n < pts.length; n++) if (x <= pts[n][0]) { const [ax, ay] = pts[n - 1], [bx, by] = pts[n]; return ay + (by - ay) * (x - ax) / (bx - ax); }
  return pts[pts.length - 1][1];
};
const inPoly = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
const dSeg = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = clamp(((x - ax) * dx + (y - ay) * dy) / l); return Math.hypot(x - ax - dx * t, y - ay - dy * t); };

function makePlan(W) {
  const sea = (x, y) => !W.landAt(x, y) || !!W.waterAt(x, y);
  const shoreY = (x, from) => { let y = from; while (y < from + 20 && !sea(x, y)) y += 0.25; return y; };
  const houses = HOUSES.map((h, k) => { const sy = lineY(STREET, h.x); return { ...h, y: sy - 2.5, croft: [h.x - h.w / 8 - 0.3, sy - 8.7, h.x + h.w / 8 + 0.3, sy - 5.3], k }; });
  const nausts = NAUSTS.map((x) => { const sy = shoreY(x, lineY(STREET, x) + 1); return { x, y: sy - 2.0, shore: sy }; });
  const jetties = JETTIES.map((x) => { const sy = shoreY(x, lineY(STREET, x) + 1); return { x, y0: sy - 0.6, y1: sy + 4.4 }; });
  const ships = jetties.map((j, k) => ({ x: j.x + 0.95 + 4.25, y: j.y1 - 0.2, flip: k & 1, sail: false }));
  if (sea(1322, 812) && sea(1316, 812) && sea(1328, 812)) ships.push({ x: 1322, y: 812, flip: 1, sail: true });
  return { houses, nausts, jetties, ships };
}
const planOf = (W) => { let p = PLANS.get(W); if (!p) PLANS.set(W, (p = makePlan(W))); return p; };

// ---------------------------------------------------------------- build: ground, ways
function build(W, M) {
  M.claim(W, { pts: CLAIM, noTrees: true }, OWNER);
  M.addWay(W, { pts: STREET, kind: "lane", hw: 0.65, owner: OWNER });
  M.addWay(W, { pts: GATE_LANE, kind: "lane", hw: 0.55, owner: OWNER });
  M.addWay(W, { pts: MARK_TRACK, kind: "track", hw: 0.35, owner: OWNER });
  planOf(W);
}

// ---------------------------------------------------------------- the layer: yard, tofts, crofts, slips, jetties
const TRAMP = R("#6c7099", "#7f88a8", "#979fbb", "#a6b1d6", "#bcc6e2");
const SNOWR = R("#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd");
const GRAV = R("#45414a", "#5f5960", "#7c7474", "#9c938c", "#b8afa4");
const TIMB = R("#3a2619", "#553823", "#74503a", "#94704e", "#b08c66");
const WATERD = hx("#16263a");
function jarlLayer(S, W) {
  const P = planOf(W), { px, gw, gh, x0, y0 } = S, north = S.north || 0;
  const bx0 = 1316, by0 = 754, bx1 = 1356, by1 = 803;
  if (S.xs(gw - 1) < bx0 || S.xs(0) > bx1 || S.ys(gh - 1) < by0 || S.ys(0) > by1) return;
  const i0 = Math.max(0, Math.floor((bx0 - x0) * px)), i1 = Math.min(gw - 1, Math.ceil((bx1 - x0) * px) + 2);
  const j0 = Math.max(0, Math.floor((by0 - y0) * px + north)), j1 = Math.min(gh - 1, Math.ceil((by1 - y0) * px + north) + 2);
  const L2 = S.sun.L[2], fine = px >= 3;
  const set = (k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
  const cur = (k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
  for (let j = j0; j <= j1; j++) {
    const y = S.ys(j), ay = S.AY + j - 1;
    for (let i = i0; i <= i1; i++) {
      const x = S.xs(i), ax = S.AX + i - 1, k = j * gw + i;
      if (!inPoly(CLAIM, x, y)) continue;
      const water = S.kind[k] !== 0;
      // ---- the jetties: planks across, a dark rail each side, posts standing in the water ----
      if (water) {
        for (const J of P.jetties) {
          const u = x - J.x; if (Math.abs(u) > 0.95 || y < J.y0 || y > J.y1 + 0.3) continue;
          if (Math.abs(u) > 0.72) { if (y > J.y0 + 0.8 && ((y - J.y0) % 1.5) < 0.45) set(k, TIMB[0]); else if (Math.abs(u) < 0.85 && y > J.y0) set(k, mix(cur(k), WATERD, 0.45)); continue; }
          if (y > J.y1) { set(k, mix(cur(k), WATERD, 0.5)); continue; }                       // its shadow on the water
          const plank = Math.floor((y - J.y0) * 2) & 1;
          set(k, Math.abs(u) > 0.5 ? (u < 0 ? TIMB[1] : TIMB[0]) : plank ? TIMB[2] : TIMB[3]);
          if (fine && plank === 0 && h2(ax, ay, 717) < 0.12) set(k, SNOWR[3]);
        }
        continue;
      }
      const lt = S.light[k] - L2, li = S.shade[k] || lt < -0.08 ? -1 : lt > 0.06 ? 1 : 0;
      // ---- the stockade's yard: packed snow, a worn path from the gate to the hall door ----
      if (inPoly(YARD, x, y)) {
        const path = dSeg(x, y, 1330, 776, 1330, 768.6) / 0.9, F = vn(x * 0.7, y * 0.7, 931);
        let c = F > 0.62 ? TRAMP[2 + li] : F < 0.3 ? mix(TRAMP[1 + li], TRAMP[2 + li], 0.35) : TRAMP[1 + li];
        if (path < 1 || (path < 1.35 && bay(ax, ay) > (path - 1) / 0.35)) c = TRAMP[Math.max(0, li)];
        set(k, c); S.noTree[k] = 1; continue;
      }
      // ---- the harbour: tofts before the houses, crofts behind them, shingle slips under the nausts ----
      let done = false;
      for (const H of P.houses) {
        const [cx0, cy0, cx1, cy1] = H.croft;
        if (x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1) {
          const e = Math.min(x - cx0, cx1 - x, y - cy0, cy1 - y);
          let c;
          if (e < 0.26) c = fine ? ((Math.floor((x + y) * 2.2) & 1) ? TIMB[1] : mix(cur(k), TIMB[1], 0.45)) : mix(cur(k), TIMB[1], 0.55);   // the croft's fence
          else c = (Math.floor((y - cy0) * 1.6) & 1) ? mix(cur(k), SNOWR[1 + Math.max(0, li)], 0.4) : cur(k);                          // lazy-beds under snow
          set(k, c); S.noTree[k] = 1; done = true; break;
        }
        const tx = Math.abs(x - H.x), ty = y - H.y;
        if (tx < H.w / 8 + 0.5 && ty > -0.8 && ty < 1.9) {                                             // the toft: trampled to the street
          const F = Math.max(tx / (H.w / 8 + 0.5), Math.abs(ty - 0.5) / 1.4);
          if (F < 0.8 || bay(ax, ay) > (F - 0.8) / 0.2) { set(k, mix(cur(k), TRAMP[2 + li], 0.55)); S.noTree[k] = 1; done = true; break; }
        }
      }
      if (done) continue;
      for (const N of P.nausts) {
        const u = Math.abs(x - N.x); if (u > 1.6 || y < N.y - 0.4 || y > N.shore + 0.3) continue;
        const F = u / 1.6;
        if (F < 0.75 || bay(ax, ay) > (F - 0.75) / 0.25) { set(k, GRAV[(Math.floor(y * 2 + (x > N.x ? 1 : 0)) & 1) ? 2 + Math.max(0, li) : 1 + Math.max(0, li)]); S.noTree[k] = 1; }
        break;
      }
      // the strand by the jetties: trampled shingle where they come ashore
      for (const J of P.jetties) {
        const u = Math.abs(x - J.x), v = J.y0 - y; if (u > 1.4 || v < -0.6 || v > 1.6) continue;
        const F = Math.max(u / 1.4, v / 1.6);
        if (F < 0.7 || bay(ax, ay) > (F - 0.7) / 0.3) { set(k, GRAV[2 + Math.max(0, li)]); S.noTree[k] = 1; }
      }
    }
  }
}

// ---------------------------------------------------------------- the sprites (art px at 4 px a unit; west-lit, flipped for an east sun)
const SN = hx("#f3f7fc"), WH = hx("#ffffff"), RL = hx("#c9d3ea"), RD = hx("#8d97c0"), RDD = hx("#6c7099");
const TIMBER = R("#3a2619", "#553823", "#74503a", "#94704e");
const DOORC = hx("#2a1a14"), MOUTH = hx("#1c1420"), GOLD = hx("#d8b060");
const SAILR = hx("#b8402e"), SAILW = hx("#ece2cc"), SAILY = hx("#e8c050"), SAILB = hx("#3a5a8a");
const STONE = R("#3a3644", "#5a5464", "#7c7686", "#a29cac", "#c4c0cc");
const FIRE = [hx("#a03a18"), hx("#e86a20"), hx("#ffb040"), hx("#ffe08a")];
const INKR = hx("#1a1626");
const fin = (s, lw) => { s.ink = INKR; return lw ? s : flip(s); };

// the great hall (and the smaller halls): a long turf-and-timber house, its ridge bowed down to each end, snow on the
// lit slope, crossed gable boards (gold-tipped on the jarl's hall), a smoke hole, a dark door in the middle
function hallSprite(W0, H0, jarl, lw) {
  return cached(`jh:hall:${W0}:${H0}:${jarl ? 1 : 0}:${lw ? 1 : 0}`, () => {
    const top = 2, s = sprite(W0, H0 + top, W0 >> 1, H0 + top - 1), k = H0 / 16;
    const eave = Math.round(9 * k), base = H0 - 1;
    const P = (x, y, c, l) => sset(s, x, y + top, c, l);
    for (let x = 0; x < W0; x++) {
      const u = (x - (W0 - 1) / 2) / ((W0 - 1) / 2), ridge = Math.round(1 + 2.2 * k * u * u);
      for (let y = ridge; y <= eave; y++) {
        if ((x === 0 || x === W0 - 1) && y < ridge + 2) continue;
        const up = y < (ridge + eave) / 2;
        let c = x < W0 * 0.5 ? (up ? SN : RL) : (up ? RL : RD), l = x < W0 * 0.5 ? (up ? 0.95 : 0.75) : (up ? 0.72 : 0.42);
        if (x > W0 - 6) { c = RD; l = 0.4; } if (x > W0 - 3) { c = RDD; l = 0.25; }
        if (y === ridge) { c = x < W0 - 6 ? WH : RL; l = 1; }
        if (y === eave) { c = RDD; l = 0.22; }
        if (jarl && y > ridge + 1 && y < eave - 1 && (x * 7 + y * 3) % 13 === 0 && x < W0 - 6) { c = RL; l = 0.7; }   // turf showing through
        P(x, y, c, l);
      }
    }
    for (let y = eave + 1; y < base; y++) for (let x = 1; x < W0 - 1; x++) {
      const dk = x > W0 - 8, st = x % 4 === 0;
      P(x, y, dk ? TIMBER[1] : st ? TIMBER[1] : TIMBER[2], dk ? 0.25 : st ? 0.35 : 0.55);
    }
    for (let x = 1; x < W0 - 1; x++) P(x, base, TIMBER[0], 0.15);
    const dx = Math.round(W0 / 2) - 1, dh = base - eave - 1;
    for (let y = eave + 2; y < eave + 1 + dh; y++) for (let q = 0; q < (jarl ? 3 : 2); q++) P(dx + q, y, DOORC, 0.08);
    if (jarl) { P(dx - 1, eave + 1, GOLD, 0.8); P(dx + 3, eave + 1, GOLD, 0.8); for (let q = -1; q <= 3; q++) P(dx + q, eave + 1, TIMBER[3], 0.6); }
    for (const wx of [Math.round(W0 * 0.2), Math.round(W0 * 0.75)]) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) P(wx + a, eave + 2 + b, TIMBER[0], 0.1);
    P(0, 1, TIMBER[3], 0.7); P(1, 0, TIMBER[3], 0.8); P(W0 - 1, 1, TIMBER[2], 0.4); P(W0 - 2, 0, TIMBER[2], 0.45);
    if (jarl) {                                                                                  // the crossed gable boards above each end
      for (const gx of [1, W0 - 4]) for (let q = 0; q < 3; q++) { sset(s, gx + q, 2 - q, TIMBER[2], 0.6); sset(s, gx + 2 - q, 2 - q, TIMBER[1], 0.4); }
      sset(s, 1, 0, GOLD, 0.9); sset(s, 3, 0, GOLD, 0.9); sset(s, W0 - 4, 0, GOLD, 0.7); sset(s, W0 - 2, 0, GOLD, 0.7);
    }
    const sh = Math.round(W0 * 0.64); P(sh, 2, hx("#3a3044"), 0.1); P(sh + 1, 2, hx("#3a3044"), 0.1);   // the smoke hole
    return fin(s, lw);
  });
}
// a storehouse on stilts (the stabbur): a small snowy roof over a raised timber box on posts
function storeSprite(lw) {
  return cached(`jh:store:${lw ? 1 : 0}`, () => {
    const s = sprite(9, 12, 4, 11);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) { if (y === 0 && (x === 0 || x === 8)) continue; sset(s, x, y, y === 0 ? WH : x < 5 ? SN : RD, y === 0 ? 1 : x < 5 ? 0.92 : 0.42); }
    for (let x = 0; x < 9; x++) sset(s, x, 3, RDD, 0.2);
    for (let y = 4; y < 8; y++) for (let x = 1; x < 8; x++) sset(s, x, y, x > 5 ? TIMBER[1] : TIMBER[2], x > 5 ? 0.25 : 0.55);
    sset(s, 3, 5, DOORC, 0.08); sset(s, 3, 6, DOORC, 0.08);
    for (let y = 8; y < 12; y++) for (const x of [1, 4, 7]) sset(s, x, y, TIMBER[x === 7 ? 0 : 1], 0.35);
    return fin(s, lw);
  });
}
// a naust: a long low boathouse along the strand (the patch's boatshed), its roof down nearly to the ground, the open
// end dark with a prow in it
function naustSprite(w, lw) {
  return cached(`jh:naust:${w}:${lw ? 1 : 0}`, () => {
    const s = sprite(w, 9, w >> 1, 8);
    for (let x = 0; x < w; x++) for (let y = 0; y < 7; y++) {
      const east = x > w - 4;
      sset(s, x, y, y === 0 ? (east ? RL : WH) : y < 3 ? (east ? RL : SN) : y < 6 ? (east ? RD : RL) : RD, y === 0 ? 1 : y < 3 ? (east ? 0.6 : 0.92) : y < 6 ? (east ? 0.35 : 0.7) : 0.3);
    }
    for (let x = 0; x < w; x++) { sset(s, x, 7, TIMBER[1], 0.3); sset(s, x, 8, TIMBER[0], 0.12); }
    for (let y = 3; y < 9; y++) for (let x = 0; x < 3; x++) sset(s, x, y, MOUTH, 0.05);           // the dark mouth
    sset(s, 1, 5, TIMBER[3], 0.6); sset(s, 1, 6, TIMBER[2], 0.5); sset(s, 2, 7, TIMBER[2], 0.4);    // a prow in it
    for (let y = 1; y < 7; y++) sset(s, 3, y, TIMBER[2], 0.55);                                    // the end post and barge board
    return fin(s, lw);
  });
}
// a longship: 34 px hull, a row of shields, the dragon prow; moored with its sail furled on the yard, or under sail
function shipSprite(sailing, f, lw) {
  return cached(`jh:ship:${sailing ? 1 : 0}:${f}:${lw ? 1 : 0}`, () => {
    const LW = 34, H = sailing ? 16 : 9, b = sailing ? 8 : 1, s = sprite(LW, H, LW >> 1, b + 6);
    const P = (x, y, c, l) => sset(s, x, y, c, l);
    for (let x = 3; x < LW - 3; x++) { P(x, b + 3, TIMBER[2], 0.55); P(x, b + 4, TIMBER[1], 0.35); P(x, b + 5, TIMBER[0], 0.18); }
    for (let x = 4; x < LW - 4; x++) P(x, b + 2, TIMBER[3], 0.8);
    for (let x = 5; x < LW - 5; x += 2) P(x, b + 3, [SAILR, SAILY, SAILW, SAILB][((x - 5) / 2) % 4], 0.7);   // the shield row
    P(2, b + 2, TIMBER[2], 0.6); P(1, b + 1, TIMBER[2], 0.6); P(1, b, TIMBER[2], 0.6); P(0, b - 1, GOLD, 0.9);    // the dragon prow
    P(LW - 3, b + 2, TIMBER[2], 0.5); P(LW - 2, b + 1, TIMBER[2], 0.5); P(LW - 2, b, TIMBER[3], 0.6);
    P(3, b + 6, TIMBER[0], 0.1); P(LW - 4, b + 6, TIMBER[0], 0.1);
    if (sailing) {
      for (let y = 0; y < 8; y++) for (let x = 11; x < 23; x++) P(x, y, (x >> 1) % 2 ? SAILR : SAILW, 0.75 - y * 0.03);
      for (let x = 11; x < 23; x++) P(x, 7, (x >> 1) % 2 ? hx("#8a2e22") : hx("#c4b89e"), 0.35);
      for (let x = 10; x < 24; x++) P(x, 0, TIMBER[1], 0.5);
      for (let x = 5; x < LW - 6; x += 3) P(x + 1, b + 6, TIMBER[1], 0.3);                       // the oars
    } else {
      for (let x = 8; x < LW - 8; x++) P(x, b + 1, (x >> 1) % 2 ? SAILR : SAILW, 0.7);         // the sail furled on its yard
      for (let x = 7; x < 12; x++) P(x, b, SN, 0.95);
    }
    s.ink = hx("#20283e");
    return (f ? !lw : lw) ? s : flip(s);
  });
}
// the sea-mark: a dry-stone tower tapering up, snow on its ledges, an iron basket on top with the beacon lit
function markSprite(lw) {
  return cached(`jh:mark:${lw ? 1 : 0}`, () => {
    const W0 = 9, H = 24, s = sprite(W0, H, 4, H - 1);
    for (let y = 6; y < H; y++) {
      const t = (y - 6) / (H - 7), hw = 2.6 + 1.6 * t;
      for (let x = 0; x < W0; x++) {
        const d = x - 4; if (Math.abs(d) > hw) continue;
        const side = d / hw, course = (y % 3 === 0 && (x + (y >> 1)) % 3 !== 0) ? -0.1 : 0;
        const l = clamp(0.62 - 0.45 * side + course - (y === H - 1 ? 0.15 : 0));
        sset(s, x, y, STONE[clamp(Math.round(l * 4), 0, 4)], l);
      }
    }
    for (const y of [11, 17]) for (let x = 1; x < 6; x++) if (Math.abs(x - 4) <= 2.6 + 1.6 * (y - 6) / (H - 7)) sset(s, x, y, SN, 0.9);   // snow on two ledges
    sset(s, 4, 14, hx("#141018"), 0.05); sset(s, 4, 15, hx("#141018"), 0.05);                 // a slit window
    for (let x = 1; x < 8; x++) sset(s, x, 5, hx("#2a2630"), 0.2);                              // the iron basket
    sset(s, 1, 4, hx("#2a2630"), 0.3); sset(s, 7, 4, hx("#2a2630"), 0.2);
    for (const [x, y, c] of [[2, 4, 1], [3, 4, 2], [4, 4, 3], [5, 4, 2], [6, 4, 1], [3, 3, 2], [4, 3, 3], [5, 3, 1], [4, 2, 2], [3, 2, 1], [4, 1, 1], [5, 1, 0]]) sset(s, x, y, FIRE[c], 1);
    s.ink = INKR; return lw ? s : flip(s);
  });
}
// the gate: a roofed lintel between the two gate towers, the dark gateway under it, the jarl's banner above
function gateSprite(lw) {
  return cached(`jh:gate:${lw ? 1 : 0}`, () => {
    const s = sprite(9, 19, 4, 18);
    for (let y = 9; y < 19; y++) for (let x = 0; x < 9; x++) sset(s, x, y, x < 2 || x > 6 ? TIMBER[x < 2 ? 2 : 1] : MOUTH, x < 2 ? 0.55 : x > 6 ? 0.3 : 0.05);
    for (let x = 0; x < 9; x++) { sset(s, x, 6, SN, 0.95); sset(s, x, 7, TIMBER[2], 0.6); sset(s, x, 8, TIMBER[0], 0.15); }
    for (let x = 1; x < 8; x += 2) sset(s, x, 5, SN, 0.9);
    for (let y = 0; y < 5; y++) sset(s, 4, y, TIMBER[1], 0.4);
    for (let y = 0; y < 3; y++) for (let x = 5; x < 9; x++) if (!(y === 1 && x === 8)) sset(s, x, y, y === 1 && x < 7 ? SAILW : SAILR, 0.8);
    s.ink = INKR; return lw ? s : flip(s);
  });
}
// a banner pole with a red-and-white swallowtail
function bannerSprite(k, lw) {
  return cached(`jh:banner:${k & 1}:${lw ? 1 : 0}`, () => {
    const s = sprite(5, 11, 0, 10);
    for (let y = 0; y < 11; y++) sset(s, 0, y, TIMBER[1], 0.5);
    for (let y = 0; y < 4; y++) for (let x = 1; x < 5; x++) if (!(x === 4 && (y === 1 || y === 2))) sset(s, x, y, (k & 1 ? y < 2 : y === 1 || y === 2) ? SAILW : SAILR, 0.8);
    s.ink = INKR; return lw ? s : flip(s);
  });
}
// a round shield hung on the palisade (3 px, its boss in gold), mid-height on the stakes
function shieldSprite(k) {
  return cached(`jh:shield:${k % 4}`, () => {
    const s = sprite(3, 7, 1, 6), C = [SAILR, SAILY, SAILW, SAILB][k % 4];
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (Math.abs(x - 1) + Math.abs(y - 1) < 2 || k % 2) sset(s, x, y, C, 0.7);
    sset(s, 1, 1, hx("#c8a040"), 0.9); s.ink = INKR; return s;
  });
}
// a hide tent: lit west flank, dark east, snow on the ridge, a dark door (the patch's tent)
function tentSprite(k, lw) {
  return cached(`jh:tent:${k & 1}:${lw ? 1 : 0}`, () => {
    const s = sprite(11, 8, 5, 7), L = hx(k & 1 ? "#b89c74" : "#a88a64"), D = hx("#7a5e42");
    for (let y = 1; y < 8; y++) { const hw = Math.round(y * 0.75); for (let x = 5 - hw; x <= 5 + hw; x++) sset(s, x, y, y === 1 ? SN : x < 5 ? L : x === 5 ? hx("#5a4430") : D, y === 1 ? 0.95 : x < 5 ? 0.75 : 0.3); }
    sset(s, 5, 0, TIMBER[1], 0.4); sset(s, 4, 0, TIMBER[2], 0.6); sset(s, 6, 0, TIMBER[2], 0.4);
    for (let y = 5; y < 8; y++) for (let x = 4; x < 6; x++) sset(s, x, y, hx("#241a14"), 0.05);
    return fin(s, lw);
  });
}
function woodpileSprite() {
  return cached("jh:wood", () => { const s = sprite(5, 4, 2, 3); for (let y = 1; y < 4; y++) for (let x = 0; x < 5; x++) sset(s, x, y, (x + y) % 2 ? TIMBER[2] : TIMBER[1], 0.5); for (let x = 0; x < 5; x++) sset(s, x, 0, SN, 0.9); s.ink = INKR; return s; });
}

// ---------------------------------------------------------------- the sprite pass
function jarlSprites(Q, W) {
  if (Q.x1 < 1300 || Q.x0 > 1370 || Q.y1 < 750 || Q.y0 > 830) return;
  const K = W.kit, sites = K.sites, settle = K.settle, P = planOf(W), lw = sunLeft(Q.sun), sun = Q.sun, items = [];
  const add = (it) => { if (sites.hidesStop(W, it.x, it.y, it.s.h, it.s.w)) return; items.push(it); };
  // the stockade (an open run: its two ends are the gate towers)
  items.push(...sites.wallRun(STOCKADE, "rime", { W, px: Q.px, sun, kind: "palisade", h: 7, gates: false, towerR: 2, id: "jarlshall:stockade", key: "jarlshall:stockade" }));
  add({ x: GATE[0], y: GATE[1] - 0.1, s: gateSprite(lw), foot: 0.5, onRoad: true, id: "jarlshall:gate" });
  // shields on the south run, either side of the gate
  [1322, 1323.8, 1325.6, 1334, 1335.8, 1337.6, 1339.4].forEach((x, k) => {
    const y = x < 1330 ? lineY([[1320.5, 776], [1328, 775.7]], x) : lineY([[1332, 775.5], [1341.5, 775.3]], x);
    add({ x, y: y + 0.12, s: shieldSprite(k + (x > 1330 ? 1 : 0)), foot: 0.2, shadow: 0, id: "jarlshall:shield" });
  });
  // inside: the great hall, a second hall, a storehouse, a byre, the well, banners by the gate, woodpiles
  add({ x: 1329.5, y: 767.8, s: hallSprite(32, 16, true, lw), foot: 3.0, id: "jarlshall:hall" });
  add({ x: 1324.2, y: 762.6, s: hallSprite(17, 11, false, lw), foot: 2, id: "jarlshall:hall2" });
  add({ x: 1337.6, y: 762.8, s: storeSprite(lw), foot: 1, id: "jarlshall:store" });
  add({ x: 1338, y: 771.8, s: settle.itemSprite({ t: "barn", style: "rime", look: { kind: "barn", style: "rime", w: 13, d: 5, wh: 3, pair: 1, gable: false, chim: false } }, sun, 1), foot: 1.6, id: "jarlshall:byre" });
  add({ x: 1324.4, y: 772, s: sites.prop("well", "rime", { sun }), foot: 0.8, id: "jarlshall:well" });
  add({ x: 1327.3, y: 773.6, s: bannerSprite(0, lw), foot: 0.3, id: "jarlshall:banner" });
  add({ x: 1333, y: 773.4, s: bannerSprite(1, lw), foot: 0.3, id: "jarlshall:banner" });
  add({ x: 1335.4, y: 766.2, s: woodpileSprite(), foot: 0.6, id: "jarlshall:wood" });
  add({ x: 1321.8, y: 772.6, s: woodpileSprite(), foot: 0.6, id: "jarlshall:wood" });
  add({ x: 1323.1, y: 767.9, s: settle.itemSprite({ t: "house", style: "rime", look: { kind: "house", style: "rime", w: 11, d: 5, wh: 3, pair: 2, gable: false, chim: false } }, sun, 1), foot: 1.3, id: "jarlshall:house" });
  add({ x: 1340.6, y: 768.2, s: tentSprite(0, lw), foot: 0.9, id: "jarlshall:tent" });
  add({ x: 1335.3, y: 770.7, s: tentSprite(1, lw), foot: 0.9, id: "jarlshall:tent" });
  // the harbour: longhouses above the street, nausts on the strand, ships at the jetties and one under sail
  for (const H of P.houses) {
    const s = settle.itemSprite({ t: "house", style: "rime", look: { kind: "house", style: "rime", w: H.w, d: 6, wh: 3, pair: H.pair, gable: false, chim: false } }, sun, 1);
    add({ x: H.x, y: H.y, s, foot: 1.2, id: "jarlshall:house" });
  }
  P.nausts.forEach((N, k) => add({ x: N.x, y: N.y, s: naustSprite([15, 17, 14, 16][k], lw), foot: 1.1, id: "jarlshall:naust" }));
  P.ships.forEach((S0, k) => add({ x: S0.x, y: S0.y, s: shipSprite(S0.sail, S0.flip, lw), foot: 0.6, shadow: 0.4, id: "jarlshall:ship" }));
  add({ x: 1344.2, y: 782.6, s: sites.prop("netrack", "rime", { sun }), foot: 0.8, id: "jarlshall:netrack" });
  add({ x: 1316.9, y: 791.2, s: woodpileSprite(), foot: 0.6, id: "jarlshall:wood" });
  // the sea-mark on the point
  add({ x: MARK[0], y: MARK[1], s: markSprite(lw), foot: 0.9, id: "jarlshall:seamark" });
  sites.emit(Q, items);
}

export default {
  id: "rime-jarlshall", region: "rime",
  build,
  layers: [{ name: "jarlshall", before: "roads", fn: jarlLayer }],
  sprites: jarlSprites,
};
