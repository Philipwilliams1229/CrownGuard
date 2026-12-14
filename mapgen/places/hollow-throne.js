// ============ THE WORLD MAP: THE THRONE OF DUST (hl5), the Hollowfen's last level (a place file; the paint run) ============
// Brief: the hollow artists' shared brief + the lead's message (shot prefix hth). Look: concept/worldmap/style-hollow-throne.js
// (Dusthold: its stone, witch-light, black banners, grave-rows, blighted grey dust), NOT its positions.
//
// WHERE: the Hollow King's seat stands NORTH-EAST of the marker (995,1170) at the fen's edge, where the Crownlands' step
// ends in a high tongue of rock (heights 7-9, x 1003-1034, y 1106-1124). The UPPER WARD sits on that tongue: an angular
// eight-sided curtain with drum towers at its turns, the roofless throne hall along its north wall, the tall throne-tower
// (gutted, witch-lit, the black banner) in its north-east corner, a small inner gate on its south side. The step's rock
// face below it is the castle's own crag. The OUTER WARD spreads over the dry dust at the crag's foot (a low terrace with a
// rubble scarp on its south and east), its lower curtain broken through on the east, its towers broken, house shells of
// the dead town inside, and its GATEHOUSE in the south-west wall facing the march; a paved way leaves it for the march
// just north of the marker. East of the walls: the field of the dead in ranks. Round it all, a ragged claim of grey dust,
// ash and bone-white rubble with dead grey trees, fading into the fen. The march (and its ford of the Sallow at the stop)
// is the kit's.
//
// HOW: every built thing is EXTRUDED from a world-unit footprint (a polygon or a drum) through the map's own projection
// (each art-px column stands on W.heightAt at its own sample), so a wall climbing the crag sits on the crag; each piece
// is ONE sprite (all under ~110 px), sorted by its foot (its southmost screen point). Everything from world data, built
// once per sun side (lit from the west or the east), the same items for every window.
import { LIFT, R, hx, mix, clamp, sstep, h2, vn, fbm } from "../kit/core.js";
import { sprite, sset, sunLeft } from "../kit/stamp.js";

const OWNER = "place:hollow-throne";
let MM = null;                                                     // world.js's module (set in build: onWay for the trees)
const snap = (v) => Math.floor(v * 4) / 4 + 0.125;                 // a sample centre of the extruder's grid
// (round 9, the owner: "put the castle on the south side of the river and move the rest of the walled in area down. That
// way the river runs behind the castle") the whole fortress is drawn in its old frame (every coordinate below) and stands
// (TX, TY) south-east of it in the world, all of it south of the Dust Water. The world's ground there is the flat fen, so
// the castle's own crag is a PLINTH this place raises (plinth(), laid into S.h by the dust layer, read by the extruder
// and handed to the sprite stage as dz), its foot ~4 units outside the upper ward, the river's bank clear beyond it.
const TX = 10, TY = 11;
const PL_TOP = 8;                                                   // the crag's top (units above the fen)

// ============================================================ the layout (world units)
const UP = [[1007, 1119], [1011, 1111], [1021, 1108], [1030, 1107], [1031.5, 1114], [1027, 1120], [1016, 1123], [1009, 1124]];
const UP_T = [ // towers at the upper ward's turns: [x, y, r, h px, broken, banner]
  [1007, 1119, 1.9, 34, 0, 0], [1011, 1111, 2.0, 40, 0, 1], [1021, 1108, 1.7, 30, 1, 0], [1030, 1107, 2.1, 44, 0, 0],
  [1031.5, 1114, 1.8, 32, 1, 0], [1027, 1120, 2.0, 38, 0, 1], [1009, 1124, 1.8, 30, 0, 0],
];
const IGATE = { x: 1020.5, y: 1122, ax: -0.94, ay: 0.29 };           // the inner gate on the U5-U6 wall (ax/ay: along the wall)
const OW = [[1037, 1118], [1045, 1114], [1053, 1120], [1056, 1132], [1051, 1143], [1039, 1150], [1026, 1153], [1013, 1150],
  [1007, 1142], [1008, 1134]];
// the outer curtain: runs between OW points [from, to, h px, breach [t0, t1] | null]; the face base O9 -> O0 has no wall (the crag)
const OW_RUNS = [[0, 1, 11, null], [1, 2, 11, null], [2, 3, 10, [0.55, 0.85]], [3, 4, 11, [0.25, 0.7]], [4, 5, 11, null],
  [5, 6, 11, [0.6, 0.78]], [7, 8, 11, null], [8, 9, 11, null]];
const OW_T = [[1045, 1114, 1.8, 30, 0, 1], [1053, 1120, 1.7, 22, 1, 0], [1056, 1132, 1.9, 32, 0, 0], [1051, 1143, 1.8, 20, 1, 0],
  [1039, 1150, 1.9, 30, 0, 1], [1013, 1150, 1.8, 26, 0, 0], [1007, 1142, 1.6, 20, 1, 0], [1008, 1134, 1.8, 28, 0, 0]];
const GATE = { x: 1019.5, y: 1151.5, ax: -0.974, ay: -0.225 };      // the gatehouse in the O6-O7 wall, facing the march
const CLIMB = [[[1008, 1134], [1009, 1124]], [[1037, 1118], [1031.5, 1114]]];   // curtains climbing the crag to the upper ward
const KEEP = [[1022.5, 1108.6], [1028.4, 1108.4], [1028.6, 1113.6], [1022.6, 1113.8]];   // the throne-tower
const HALL = { x0: 1012.6, x1: 1021.8, y0: 1111.4, y1: 1115.8 };     // the throne hall (roofless), along the north wall
const PATH = [[1019.4, 1153.6], [1019.7, 1146], [1020.2, 1138], [1020.8, 1129], [1020.6, 1123]];   // gate to inner gate
// the lane from the gatehouse to the march, in WORLD units (the gate moved, the march did not)
const WAY_W = [[1029.3, 1165.2], [1025.5, 1168.6], [1018, 1171], [1008, 1172], [1000.5, 1171.2], [996.6, 1170.3]];   // ends at the stop (995,1170), the march spur's end
const WAY = [[1019.3, 1154.2], [1016.2, 1156.8], [1010, 1158.4], [1004, 1158.6], [998.8, 1157.9]];               // to the march
// the dead town: house shells along the way up (a street), more in the east yard [x, y, w, d, seed]
const SHELLS = [[1015, 1146.6, 3.6, 2.4, 1], [1015.4, 1140.2, 4.0, 2.6, 2], [1015.8, 1133.6, 3.4, 2.4, 3], [1024.6, 1146.2, 4.2, 2.6, 4],
  [1025, 1139.4, 3.8, 2.4, 5], [1025.4, 1132.6, 3.4, 2.4, 6], [1036, 1140, 4.4, 2.8, 7], [1044, 1131, 3.6, 2.6, 8], [1034.5, 1128.6, 3.2, 2.2, 9],
  [1042, 1144.4, 3.4, 2.4, 10]];
const GRAVES = [[1062, 1120], [1082, 1118], [1088, 1132], [1086, 1148], [1066, 1151], [1060, 1137]];
const CORE = [OW, UP, GRAVES];                                      // the dust reaches ~14 units round these
const CLAIM = [[995, 1112], [997, 1088], [1020, 1082], [1040, 1082], [1058, 1086], [1080, 1098], [1100, 1100], [1110, 1112],
  [1114, 1134], [1112, 1158], [1100, 1176], [1078, 1182], [1050, 1180], [1030, 1178], [1018, 1180], [1003, 1168], [999, 1135]];

// ============================================================ palettes (the Hollow's dark, rotten stone; pale ash dust)
const STONE = R("#141213", "#1c1919", "#252120", "#2f2a27", "#3a3430", "#463f39", "#524a42", "#5f564c", "#6c6257");
const MOSS = R("#232a1c", "#2c3522", "#364029", "#424b2f");
const IN = R("#0e0c0e", "#161315", "#1e1a1b", "#28221f");          // inside a gutted tower / hall: dark rubble
const BANNER = R("#110e13", "#1b161e", "#26202a", "#332b37");
const POLE = hx("#2a2018");
const WITCH = hx("#68cc96"), WITCH_D = hx("#2e5a46");
const HOLE = hx("#0c0a0c");
const BONE = R("#5e5951", "#7a746a", "#958f82", "#b0aa9a", "#c8c2b0");
const DUST = R("#3a3633", "#47433f", "#55504b", "#625d56", "#706a62", "#7e776d", "#8c857a");
const CRAG = R("#2f2b27", "#403b35", "#524c45", "#655e55", "#797066", "#8d8477", "#a19888", "#b6ad9b");   // the crag: dry dust-grey rock
const ASH = R("#27242a", "#312d30", "#3b3638");
const EARTH = R("#211c19", "#2c2520", "#382f28", "#453a30");
const DEADG = R("#4a4636", "#5c563f", "#6e664a");                   // dead grass, grey-ochre

// ============================================================ geometry
function sdPoly(P, x, y) {                                          // signed distance, > 0 inside
  let d = 1e9, inside = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[j], [bx, by] = P[i];
    if ((by > y) !== (ay > y) && x < ((ax - bx) * (y - by)) / (ay - by) + bx) inside = !inside;
    const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)), qx = ax + dx * t - x, qy = ay + dy * t - y;
    d = Math.min(d, qx * qx + qy * qy);
  }
  d = Math.sqrt(d); return inside ? d : -d;
}
// the castle's crag (local frame): full height ~2.3 units outside the upper ward's curtain (its towers stand on it), its
// foot ~4.2 out, the edge broken by noise; the ground everywhere is the world's or this, whichever is higher
function plinth(x, y) {
  const d = sdPoly(UP, x, y) + (vn(x * 0.35, y * 0.35, 7140) - 0.5) * 1.4;
  return d < -5 ? 0 : PL_TOP * sstep(-4.2, -2.3, d);
}
const G = (W, x, y) => Math.max(W.heightAt(x + TX, y + TY), plinth(x, y));
const boxOf = (P, m = 0) => [Math.min(...P.map((p) => p[0])) - m, Math.min(...P.map((p) => p[1])) - m, Math.max(...P.map((p) => p[0])) + m, Math.max(...P.map((p) => p[1])) + m];
function dSegs(L, x, y) {
  let d = 1e9;
  for (let i = 0; i < L.length - 1; i++) { const [ax, ay] = L[i], [bx, by] = L[i + 1], dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
    d = Math.min(d, Math.hypot(ax + dx * t - x, ay + dy * t - y)); }
  return d;
}
// a thin quad along A -> B (thickness th), shortened by cutA / cutB at the ends (where a tower stands)
function quad(A, B, th, cutA = 0, cutB = 0) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, nx = -uy * th / 2, ny = ux * th / 2;
  const a = [A[0] + ux * cutA, A[1] + uy * cutA], b = [B[0] - ux * cutB, B[1] - uy * cutB];
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
}
const polyPrim = (P, o) => ({ ...o, box: boxOf(P, 0.3), sd: (x, y) => sdPoly(P, x, y) });
const drumPrim = (cx, cy, r, o) => ({ ...o, box: [cx - r - 0.3, cy - r - 0.3, cx + r + 0.3, cy + r + 0.3], sd: (x, y) => r - Math.hypot(x - cx, y - cy),
  nrm: (x, y) => { const l = Math.hypot(x - cx, y - cy) || 1; return [(x - cx) / l, (y - cy) / l]; } });

// ============================================================ the extruder: footprints stood up through the map's projection
// prims: { box, sd(x, y) (> 0 inside), nrm?, h: px | (x, y, d) => px, cren: merlons on the rim, hollow: { rim, drop } (a gutted
// top: dark within), top: "walk" | "rubble" | "grass", ramp, marks: [{ x, y, r, k0, k1, c, lk }] (windows, arches),
// banner: { x, y, h } }. Returns { s, x, y } (the sprite and its foot in world units) or null.
function extrude(W, prims, lw, seed) {
  const cols = [];
  for (const p of prims) {
    const [x0, y0, x1, y1] = p.box;
    for (let y = Math.floor(y0 * 4) / 4 + 0.125; y <= y1; y += 0.25) for (let x = Math.floor(x0 * 4) / 4 + 0.125; x <= x1; x += 0.25) {
      const d = p.sd(x, y); if (d < 0) continue;
      const g = G(W, x, y), X = Math.floor((x + TX) * 4), Y = Math.floor((y + TY - g * LIFT) * 4);
      let H = Math.round(typeof p.h === "function" ? p.h(x, y, d) : p.h); if (H < 0) continue;
      const edge = d < 0.32;
      let n = null;
      if (edge) {
        if (p.nrm) n = p.nrm(x, y);
        else { const e = 0.12, gx = p.sd(x - e, y) - p.sd(x + e, y), gy = p.sd(x, y - e) - p.sd(x, y + e), l = Math.hypot(gx, gy) || 1; n = [gx / l, gy / l]; }
      }
      let inner = false;
      if (p.hollow && d > p.hollow.rim) { inner = true; H = Math.max(0, H - p.hollow.drop); }
      if (p.cren && edge && !inner && ((((X >> 1) + (Y >> 1)) & 1) === 0)) H += 2;
      cols.push({ X, Y, H, n, edge, inner, p, x, y });
    }
  }
  if (!cols.length) return null;
  cols.sort((a, b) => a.Y - b.Y || a.X - b.X);
  let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9, foot = cols[0];
  for (const c of cols) {
    const ext = c.p.banner && Math.hypot(c.x - c.p.banner.x, c.y - c.p.banner.y) < 0.1 ? c.p.banner.h + 2 : 0;
    mnX = Math.min(mnX, c.X - (ext ? 1 : 0)); mxX = Math.max(mxX, c.X + (ext ? 10 : 0)); mnY = Math.min(mnY, c.Y - c.H - ext - 1); mxY = Math.max(mxY, c.Y);
    if (c.Y > foot.Y) foot = c;
  }
  const s = sprite(mxX - mnX + 1, mxY - mnY + 1, foot.X - mnX, foot.Y - mnY);
  const ramp = STONE, nR = ramp.length - 1;
  for (const c of cols) {
    const p = c.p, i = c.X - mnX, b = c.Y - mnY, rp = p.ramp || ramp;
    for (let k = 0; k <= c.H; k++) {
      const j = b - k; let col, lk;
      if (k === c.H) {                                              // the top
        if (c.inner) { col = IN[h2(c.X, c.Y, seed) > 0.7 ? 3 : h2(c.X >> 1, c.Y, seed + 1) > 0.5 ? 2 : 1]; lk = 0.1;
          if (h2(c.X, c.Y, seed + 2) > 0.86) { col = MOSS[1]; lk = 0.3; } }
        else {
          const t = p.top === "rubble" ? 0.45 + h2(c.X, c.Y, seed + 3) * 0.4 : 0.74 + (c.edge ? 0.12 : 0) + (h2(c.X, c.Y, seed + 4) - 0.5) * 0.16;
          col = rp[clamp(Math.round(t * (rp.length - 1)), 0, rp.length - 1)]; lk = 0.85;
          if ((p.top === "grass" || p.top === "rubble") && h2(c.X, c.Y, seed + 5) > 0.8) { col = MOSS[h2(c.X, 1, seed) > 0.5 ? 3 : 2]; lk = 0.6; }
          else if (h2(c.X, c.Y, seed + 6) > 0.9) { col = MOSS[3]; lk = 0.7; }
        }
      } else {                                                      // a face
        const n = c.n || [0, 1];
        let lit = (lw ? -n[0] : n[0]), t = 0.44 + 0.32 * lit + 0.05 * Math.max(0, n[1]);
        if (n[1] < -0.35) t = 0.22;                                 // a north (inner) face, seen over a lower floor
        if (c.inner) t = 0.12;
        if (((c.Y - k) & 3) === 0 && h2(c.X >> 1, c.Y - k, seed + 7) > 0.45) t -= 0.12;   // the courses
        if (k <= 1) t -= 0.12;                                      // the dark foot
        t += (h2(c.X, c.Y * 7 + k, seed + 8) - 0.5) * 0.08;
        col = rp[clamp(Math.round(t * nR + 0.4), 0, nR)]; lk = clamp(t + 0.1, 0.05, 0.95);
        // rot and moss: low on the face and in streaks down from the top
        const streak = h2(c.X, 3, seed + 9) > 0.78 && k > c.H - 6;
        if ((k <= 2 && h2(c.X, k, seed + 10) > 0.45) || (streak && h2(c.X, k, seed + 11) > 0.4)) { col = MOSS[clamp(Math.round(t * 3), 0, 3)]; lk *= 0.8; }
      }
      for (const m of p.marks || []) if (!c.inner && c.edge && k >= m.k0 && k <= m.k1 && Math.hypot(c.x - m.x, c.y - m.y) <= m.r && (!c.n || c.n[1] > -0.2)) { col = m.c; lk = m.lk ?? 1; }
      sset(s, i, j, col, lk);
    }
    if (p.banner && Math.hypot(c.x - p.banner.x, c.y - p.banner.y) < 0.1) {   // a black banner on its pole (tattered tail, a bone sigil)
      const top = b - c.H - 1, ph = p.banner.h, big = p.banner.big ? 1 : 0, bw = 6 + big * 3, bh = 5 + big * 3;
      for (let k = 0; k < ph; k++) sset(s, i, top - k, POLE, 0.4);
      for (let yy = 0; yy < bh; yy++) for (let xx = 1; xx <= bw; xx++) {
        if (yy >= bh - 2 && xx > bw / 2 + ((xx + yy) & 1)) continue;   // the torn tail
        if (xx === bw && (yy === 2 || yy === bh - 3)) continue;
        sset(s, i + xx, top - ph + 1 + yy, BANNER[yy === 0 ? 3 : xx < 3 ? 2 : yy > bh - 3 ? 0 : 1], 0.3);
      }
      sset(s, i + 3 + big, top - ph + 3 + big, BONE[3], 0.6); if (big) { sset(s, i + 5, top - ph + 4, BONE[2], 0.5); sset(s, i + 4, top - ph + 5, BONE[2], 0.5); }
    }
  }
  return { s, x: foot.x + TX, y: foot.y + TY, dz: G(W, foot.x, foot.y) - W.heightAt(foot.x + TX, foot.y + TY) };
}

// ============================================================ the castle's pieces (world items)
const slit = (x, y, k0, k1) => ({ x, y, r: 0.22, k0, k1, c: WITCH, lk: 1 });
function towerPrims(x, y, r, h, broken, banner, sd) {
  const hf = broken ? (px, py) => { const a = Math.atan2(py - y, px - x); return h * (0.55 + 0.45 * clamp(0.5 + 0.5 * Math.cos(a - (h2(sd, 1, 77) * 6.28)))) + (h2(Math.round(px * 4), Math.round(py * 4), sd) > 0.7 ? -2 : 0); } : h;
  const sx = x - r * 0.62, sy = y + r * 0.78;                       // slits on the south-west face
  return [drumPrim(x, y, r, { h: hf, hollow: { rim: 0.55, drop: broken ? 6 : 3 }, cren: !broken, top: broken ? "rubble" : "walk",
    marks: [slit(sx, sy, Math.round(h * 0.45), Math.round(h * 0.45) + 2), slit(x + r * 0.2, y + r * 0.98, Math.round(h * 0.7), Math.round(h * 0.7) + 2),
      ...(broken ? [] : [slit(x + r * 0.75, y + r * 0.65, Math.round(h * 0.25), Math.round(h * 0.25) + 2)])],
    banner: banner && !broken ? { x: snap(x - r + 0.25), y: snap(y), h: 12 } : null })];
}
// a run of curtain between two tower spots, stepped down where it is broken (rubble where it has fallen to the ground)
function runPrims(A, B, h, th, cutA, cutB, breach, sd) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const hf = breach ? (x, y) => {
    const t = ((x - A[0]) * (B[0] - A[0]) + (y - A[1]) * (B[1] - A[1])) / (L * L), [t0, t1] = breach;
    if (t <= t0 || t >= t1) return h;
    const e = Math.min(t - t0, t1 - t) / (t1 - t0) * 2, down = Math.min(1, e * 2.5);
    return Math.max(1, Math.round((h * (1 - down)) / 2) * 2 + (h2(Math.round(x * 4), Math.round(y * 4), sd) > 0.7 ? 1 : 0));
  } : h;
  const prims = [polyPrim(quad(A, B, th, cutA, cutB), { h: hf, cren: true, top: breach ? "rubble" : "walk" })];
  return prims;
}
// fallen blocks below a breach (a low rubble spill)
function spillPrims(cx, cy, ux, uy, n, sd) {
  const out = [];
  for (let k = 0; k < n; k++) { const a = (h2(k, sd, 3) - 0.5) * 3.2, b = 0.4 + h2(k, sd, 4) * 2.6;
    const x = cx + ux * a + -uy * b * 0.3 + (h2(k, sd, 6) - 0.5), y = cy + uy * a + Math.abs(ux) * b, r = 0.3 + h2(k, sd, 5) * 0.4;
    out.push(drumPrim(x, y, r, { h: 1 + Math.round(h2(k, sd, 7) * 2), top: "rubble" })); }
  return out;
}
function gatePrims(G, h) {                                          // two half-drums, the block over the arch, a black arch, witch braziers
  const px = G.ay, py = -G.ax;                                       // outward (south) normal of the wall
  const t1 = [G.x - G.ax * 2.3 + px * 0.7, G.y - G.ay * 2.3 + py * 0.7], t2 = [G.x + G.ax * 2.3 + px * 0.7, G.y + G.ay * 2.3 + py * 0.7], r = 1.65;
  const arch = { x: G.x + px * 1.2, y: G.y + py * 1.2, r: 0.85, k0: 0, k1: 9, c: HOLE, lk: 0.05 };
  return [
    polyPrim(quad([G.x - G.ax * 2.0, G.y - G.ay * 2.0], [G.x + G.ax * 2.0, G.y + G.ay * 2.0], 2.4), { h: h, cren: true,
      marks: [arch, { ...arch, r: 0.55, k0: 10, k1: 10 }, { ...arch, x: arch.x - G.ax * 0.9, y: arch.y - G.ay * 0.9, r: 0.2, k0: 13, k1: 15, c: WITCH, lk: 1 }] }),
    drumPrim(t1[0], t1[1], r, { h: h + 8, cren: true, hollow: { rim: 0.5, drop: 3 }, marks: [slit(t1[0] + px * r * 0.95, t1[1] + py * r * 0.95, h - 2, h + 1)],
      banner: { x: snap(t1[0] - r + 0.3), y: snap(t1[1]), h: 13 } }),
    drumPrim(t2[0], t2[1], r, { h: h + 4, cren: false, hollow: { rim: 0.5, drop: 6 }, top: "rubble", marks: [slit(t2[0] + px * r * 0.95, t2[1] + py * r * 0.95, h - 4, h - 1)] }),
  ];
}
function keepPrims() {
  // the throne-tower: square, very tall, its crown broken down in steps toward the shade, gutted (dark within), witch-lit
  // lancets on its west and south faces, ivy up the west, the great black banner on its highest corner
  const top = (x, y) => { const u = (x - 1022.5) / 6, v = (y - 1108.5) / 5;
    return 92 - Math.round(Math.max(0, u - 0.35) * 26) - Math.round(Math.max(0, v - 0.55) * 14) - (h2(Math.round(x * 4), 5, 991) > 0.75 ? 2 : 0); };
  const L = [];
  for (const [kk, f] of [[30, 0.25], [46, 0.55], [62, 0.35], [72, 0.7]]) L.push({ x: 1022.5 + 6 * f, y: 1113.8, r: 0.3, k0: kk, k1: kk + 4, c: WITCH, lk: 1 });
  for (const [kk, f] of [[38, 0.3], [56, 0.65], [70, 0.45]]) L.push({ x: 1022.6, y: 1108.6 + 5 * f, r: 0.3, k0: kk, k1: kk + 3, c: WITCH, lk: 1 });
  L.push({ x: 1025.5, y: 1113.8, r: 0.55, k0: 0, k1: 5, c: HOLE, lk: 0.05 });                       // the door, black within
  const ivy = { x: 1022.6, y: 1111, r: 2.4, k0: 4, k1: 40, c: MOSS[2], lk: 0.5 };
  return [polyPrim(KEEP, { h: top, hollow: { rim: 0.6, drop: 4 }, cren: false, top: "rubble", marks: [...L, ivy],
    banner: { x: 1022.875, y: 1109.125, h: 16, big: true } })];
}
function hallPrims() {
  const { x0, x1, y0, y1 } = HALL, th = 0.8, H = 17, gab = 11;
  const wallH = (x, y) => { const ex = Math.min(x - x0, x1 - x); if (ex < th + 0.05) return H + Math.round(gab * clamp(1 - Math.abs(y - (y0 + y1) / 2) / ((y1 - y0) / 2))); return H; };
  const southH = (x) => { const u = (x - x0) / (x1 - x0); return Math.max(4, H - Math.round(9 * Math.max(0, Math.sin(u * Math.PI * 2.2 + 0.4)) + 5 * (h2(Math.round(x * 2), 9, 851) > 0.6 ? 1 : 0))); };
  const lancets = [0.2, 0.42, 0.64].map((f) => ({ x: x0 + (x1 - x0) * f, y: y0 + 0.4, r: 0.3, k0: 7, k1: 12, c: WITCH, lk: 1 }));   // the north wall's inner face, witch-lit
  return [
    polyPrim([[x0, y0], [x1, y0], [x1, y0 + th], [x0, y0 + th]], { h: H, marks: lancets }),               // north wall
    polyPrim([[x0, y0], [x0 + th, y0], [x0 + th, y1], [x0, y1]], { h: wallH, marks: [{ x: x0, y: (y0 + y1) / 2, r: 0.35, k0: 12, k1: 18, c: WITCH, lk: 1 }] }),   // west gable
    polyPrim([[x1 - th, y0], [x1, y0], [x1, y1], [x1 - th, y1]], { h: wallH }),                          // east gable
    polyPrim([[x0, y1 - th], [x1, y1 - th], [x1, y1], [x0, y1]], { h: (x) => southH(x), top: "rubble",
      marks: [0.15, 0.37, 0.6, 0.82].map((f) => ({ x: x0 + (x1 - x0) * f, y: y1, r: 0.32, k0: 3, k1: 8, c: HOLE, lk: 0.05 })) }),   // south wall, broken, empty lancets
    polyPrim([[x0 + th, y0 + th], [x1 - th, y0 + th], [x1 - th, y1 - th], [x0 + th, y1 - th]], { h: 0, top: "rubble", ramp: IN }),   // the floor
    polyPrim([[x1 - 2.4, y0 + 1.0], [x1 - 1.2, y0 + 1.0], [x1 - 1.2, y0 + 2.6], [x1 - 2.4, y0 + 2.6]], { h: 7, ramp: R("#0c0a0d", "#151217", "#1e1a20", "#2a2430"),
      marks: [{ x: x1 - 1.8, y: y0 + 2.6, r: 0.3, k0: 4, k1: 4, c: WITCH, lk: 1 }] }),                    // the black throne on its dais
  ];
}
function shellPrims(cx, cy, w, d, sd) {                            // a roofless house of the dead town
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2, th = 0.55, H = 9;
  const hf = (x, y) => { const end = Math.min(x - x0, x1 - x) < th + 0.05, broke = sd % 2 ? x > cx : x < cx;
    const g = end ? (broke ? 2 : 5) * clamp(1 - Math.abs(y - cy) / (d / 2)) : 0;
    return Math.max(2, H + Math.round(g) - (h2(Math.round(x * 4), Math.round(y * 4), sd) > 0.6 ? 2 : 0) - ((x > cx && y > cy - 0.3 && sd % 3 === 0) ? 4 : 0)); };
  return [
    polyPrim([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { h: hf, hollow: { rim: 0.42, drop: 7 }, top: "rubble",
      marks: [{ x: cx + (sd % 2 ? 0.6 : -0.6), y: y1, r: 0.4, k0: 0, k1: 4, c: HOLE, lk: 0.05 }, { x: cx - w * 0.3, y: y1, r: 0.25, k0: 5, k1: 6, c: HOLE, lk: 0.05 },
        { x: cx + w * 0.32, y: y1, r: 0.25, k0: 5, k1: 6, c: sd % 4 === 1 ? WITCH : HOLE, lk: sd % 4 === 1 ? 1 : 0.05 }] }),
  ];
}

// dead trees: bleached grey, bare limbs (the concept's recipe on the place's own bone ramp)
function deadTree(seed, lw) {
  const r = (k) => h2(seed, k, 4401), h = 13 + Math.round(r(1) * 7), w = 13, s = sprite(w, h, 6, h - 1), lean = (r(2) - 0.5) * 3;
  const B = BONE, line = (x0, y0, x1, y1, f) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let k = 0; k <= n; k++) { const t = k / n; f(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), t); } };
  const limb = (x0, y0, x1, y1, thick) => line(x0, y0, x1, y1, (x, y, t) => { sset(s, x, y, B[thick && t < 0.6 ? 1 : 0], 0.5); if (thick && t < 0.7) sset(s, x + 1, y, STONE[3], 0.3); });
  limb(6, h - 1, 6 + lean, 4, true);
  limb(6 + lean * 0.6, h * 0.5, 1 + r(3) * 2, h * 0.22, false);
  limb(6 + lean * 0.7, h * 0.4, 11 - r(4) * 2, 2 + r(5) * 3, false);
  if (r(6) > 0.4) limb(6 + lean, 6, 6 + lean + (r(7) - 0.5) * 6, 0, false);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = y * w + x; if (s.c[q] && (lw ? !(x > 0 && s.c[q - 1]) : !(x < w - 1 && s.c[q + 1]))) { s.c[q] = B[2]; s.lk[q] = 0.85; } }
  return s;
}
function grave(seed, lw) {
  const kind = seed % 5, s = sprite(3, 5, 1, 4), L = lw ? 0 : 2;
  if (kind === 0) { sset(s, 1, 0, BONE[3], 0.8); sset(s, 0, 1, BONE[3], 0.8); sset(s, 1, 1, BONE[2], 0.6); sset(s, 2, 1, BONE[1], 0.4); for (let y = 2; y < 5; y++) sset(s, 1, y, BONE[y < 4 ? 2 : 1], 0.5); }
  else { const top = kind === 3 ? 1 : 2; for (let y = top; y < 5; y++) { sset(s, L === 0 ? 0 : 1, y, BONE[y === top ? 3 : 2], 0.8); sset(s, L === 0 ? 1 : 0, y, BONE[y === top ? 2 : 1], 0.45); }
    if (kind === 4) sset(s, 1, top - 1 < 0 ? 0 : top - 1, BONE[1], 0.4); }
  return s;
}

// ============================================================ all the items, once per sun side
const MEMO = new WeakMap();
function itemsFor(W, lw) {
  let m = MEMO.get(W); if (!m) MEMO.set(W, (m = {}));
  if (m[lw]) return m[lw];
  const out = [], add = (r, id, extra = {}) => { if (r) out.push({ x: r.x, y: r.y, dz: r.dz, s: r.s, foot: 0.6, shadow: 1, id: OWNER + ":" + id, ...extra }); };
  // --- the upper ward: curtain runs between its towers (an inner gate on the south run), the throne hall, the throne-tower
  const tR = (P, T, i) => T.find((t) => t[0] === P[i][0] && t[1] === P[i][1]);
  for (let i = 0; i < UP.length; i++) {
    const A = UP[i], B = UP[(i + 1) % UP.length], ta = tR(UP, UP_T, i), tb = tR(UP, UP_T, (i + 1) % UP.length);
    const ca = ta ? ta[2] * 0.7 : 0, cb = tb ? tb[2] * 0.7 : 0;
    if (i === 5) {                                                   // U5 -> U6: split round the inner gate
      const G = IGATE, ga = [G.x - G.ax * 1.4, G.y - G.ay * 1.4], gb = [G.x + G.ax * 1.4, G.y + G.ay * 1.4];
      add(extrude(W, runPrims(A, gb, 15, 1.2, ca, 0, null, 500 + i), lw, 500 + i), "uwall" + i + "a");
      add(extrude(W, runPrims(ga, B, 15, 1.2, 0, cb, [0.3, 0.75], 520 + i), lw, 520 + i), "uwall" + i + "b");
      const px = G.ay, py = -G.ax;
      add(extrude(W, [polyPrim(quad(gb, ga, 1.6), { h: 17, cren: true, marks: [{ x: G.x + px * 0.6, y: G.y + py * 0.6, r: 0.55, k0: 0, k1: 6, c: HOLE, lk: 0.05 }] }),
        drumPrim(gb[0] + px * 0.3, gb[1] + py * 0.3, 1.05, { h: 22, hollow: { rim: 0.4, drop: 3 }, cren: true }),
        drumPrim(ga[0] + px * 0.3, ga[1] + py * 0.3, 1.05, { h: 20, hollow: { rim: 0.4, drop: 4 }, top: "rubble", marks: [slit(ga[0] + px * 1.3, ga[1] + py * 0.9, 12, 14)] })], lw, 540), "igate");
      continue;
    }
    add(extrude(W, runPrims(A, B, 15, 1.2, ca, cb, i === 2 ? [0.55, 0.8] : null, 500 + i), lw, 500 + i), "uwall" + i);
  }
  UP_T.forEach(([x, y, r, h, br, bn], k) => add(extrude(W, towerPrims(x, y, r, h, br, bn, 600 + k), lw, 600 + k), "utower" + k));
  add(extrude(W, keepPrims(), lw, 650), "keep");
  add(extrude(W, hallPrims(), lw, 660), "hall");
  // --- the curtains climbing the crag
  CLIMB.forEach(([A, B], k) => add(extrude(W, runPrims(A, B, 12, 1.1, 1.3, 1.3, null, 680 + k), lw, 680 + k), "climb" + k));
  // --- the outer ward: its runs, towers, the gatehouse, the breach's spill
  for (const [a, b, h, br] of OW_RUNS) {
    const A = OW[a], B = OW[b], ta = tR(OW, OW_T, a), tb = tR(OW, OW_T, b);
    add(extrude(W, runPrims(A, B, h, 1.1, ta ? ta[2] * 0.7 : 0, tb ? tb[2] * 0.7 : 0, br, 700 + a), lw, 700 + a), "owall" + a);
    if (br && a === 3) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, t = (br[0] + br[1]) / 2;
      add(extrude(W, spillPrims(A[0] + (B[0] - A[0]) * t + 1.2, A[1] + (B[1] - A[1]) * t + 0.4, ux, uy, 9, 731), lw, 731), "spill"); }
  }
  { // O6 -> O7 split round the gatehouse
    const A = OW[6], B = OW[7], G = GATE, ga = [G.x - G.ax * 2.4, G.y - G.ay * 2.4], gb = [G.x + G.ax * 2.4, G.y + G.ay * 2.4];
    add(extrude(W, runPrims(A, ga, 11, 1.1, 0, 0, null, 741), lw, 741), "owall6a");
    add(extrude(W, runPrims(gb, B, 11, 1.1, 0, OW_T[5][2] * 0.7, null, 742), lw, 742), "owall6b");
    add(extrude(W, gatePrims(G, 18), lw, 745), "gate", { onRoad: true });
  }
  OW_T.forEach(([x, y, r, h, br, bn], k) => add(extrude(W, towerPrims(x, y, r, h, br, bn, 760 + k), lw, 760 + k), "otower" + k));
  SHELLS.forEach(([x, y, w, d, sd]) => add(extrude(W, shellPrims(x, y, w, d, sd), lw, 780 + sd), "shell" + sd));
  // --- the field of the dead: markers in ranks
  { const [gx0, gy0, gx1, gy1] = boxOf(GRAVES);
    for (let r = 0, y = gy0 + 2.5; y < gy1 - 1; r++, y += 2.2) for (let c = 0, x = gx0 + 1.5 + (r & 1) * 0.6; x < gx1 - 1; c++, x += 1.55) {
      if (sdPoly(GRAVES, x, y) < 1.2 || h2(c, r, 962) < 0.1 || rankCut(c, r, x)) continue;
      const gx = x + (h2(c, r, 963) - 0.5) * 0.3;
      out.push({ x: gx + TX, y: y + TY, s: grave(c * 7 + r * 3, lw), foot: 0.2, shadow: 1, id: OWNER + ":grave" }); } }
  // --- dead trees on the dust, never on a way, a wall, the crag face, the graves or the water
  for (let cj = Math.floor(1096 / 3.2); cj <= Math.floor(1166 / 3.2); cj++) for (let ci = Math.floor(1000 / 3.2); ci <= Math.floor(1100 / 3.2); ci++) {
    if (h2(ci, cj, 4402) > 0.2) continue;
    const x = (ci + 0.2 + 0.6 * h2(ci, cj, 4403)) * 3.2, y = (cj + 0.2 + 0.6 * h2(ci, cj, 4404)) * 3.2, dc = sdPoly(CLAIM, x, y);
    const inOW = sdPoly(OW, x, y) > 2.5 && dSegs(PATH, x, y) > 2.5 && SHELLS.every(([sx, sy]) => Math.hypot(x - sx, y - sy) > 3.5);
    if (dc < 1.5 || dustAt(W, x, y) < 0.5 || (sdPoly(OW, x, y) > -2.5 && !inOW) || sdPoly(UP, x, y) > -3 || sdPoly(GRAVES, x, y) > -1.5) continue;
    if (inOW && h2(ci, cj, 4405) > 0.35) continue;
    const X = x + TX, Y = y + TY;
    if (plinth(x, y) > 0.05 || W.waterAt(X, Y) || W.waterAt(X, Y + 1) || W.waterAt(X, Y - 2) || Math.abs(W.heightAt(X, Y - 1) - W.heightAt(X, Y + 1)) > 0.9) continue;
    if (W.kit.sites.hidesStop(W, X, Y, 18, 13) || (MM && MM.onWay(W, X, Y, 1.4))) continue;
    out.push({ x: X, y: Y, s: deadTree(ci * 31 + cj, lw), foot: 0.5, shadow: 1, id: OWNER + ":tree" });
  }
  m[lw] = out; return out;
}

// ============================================================ the ground: grey dust, ash, bone rubble, the terrace, the graves
const coreD = (x, y) => Math.max(sdPoly(OW, x, y), sdPoly(UP, x, y), sdPoly(GRAVES, x, y));
// how much dust (0..1): ragged, ~14 units round the walls and the graves, never west of the march, never on the stop's
// clearing, inside the claim only
function dustAt(W, x, y) {
  const dc = sdPoly(CLAIM, x, y); if (dc <= 0) return 0;
  const jit = (fbm(x * 0.07, y * 0.08, 7101) - 0.5) * 12 + (vn(x * 0.35, y * 0.4, 7102) - 0.5) * 3;
  const cd = coreD(x, y);
  // the blight's body round the walls, and its fingers and patches reaching out over the fen (up to ~30 units)
  let w = Math.max(sstep(-12, -3, cd + jit), sstep(0.56, 0.66, fbm(x * 0.045, y * 0.06, 7130) + (vn(x * 0.3, y * 0.3, 7131) - 0.5) * 0.06) * sstep(-30, -8, cd) * 0.9);
  w *= sstep(0, 4, dc) * sstep(14, 21, Math.hypot(x + TX - 995, y + TY - 1170));
  if (w <= 0) return 0;
  const q = W.roadIx.near(x + TX, y + TY, 7);
  if (q && q.s) { const s = q.s, dx = s.bx - s.ax, dy = s.by - s.ay, cr = (dx * (y + TY - s.ay) - dy * (x + TX - s.ax)) / (Math.hypot(dx, dy) || 1);
    w *= sstep(0.3, 2.2, cr); }                                      // cr > 0: east of the northbound march (the castle's side)
  return w;
}
// each rank starts and ends at its own place (ragged ends, never a clean block)
const rankCut = (c, r, x) => { const [gx0, , gx1] = boxOf(GRAVES); return x < gx0 + 2 + h2(r, 1, 964) * 4.5 || x > gx1 - 2 - h2(r, 2, 964) * 5; };
// a grave's plot of turned earth just south of each marker: 0 (its lit crown) .. 1 (its foot), or -1
function gravePlot(x, y) {
  const [gx0, gy0, gx1, gy1] = boxOf(GRAVES), r = Math.floor((y - gy0 - 2.5 - 0.15) / 2.2);
  if (r < 0 || y > gy1) return -1;
  const f = y - (gy0 + 2.5 + r * 2.2); if (f < 0.15 || f > 1.25) return -1;
  const xo = gx0 + 1.5 + (r & 1) * 0.6, c = Math.round((x - xo) / 1.55), gx = xo + c * 1.55;
  if (c < 0 || gx >= gx1 - 1 || Math.abs(x - gx) > 0.42) return -1;
  const gy = gy0 + 2.5 + r * 2.2; if (sdPoly(GRAVES, gx, gy) < 1.2 || h2(c, r, 962) < 0.1 || rankCut(c, r, gx)) return -1;
  return (f - 0.15) / 1.1;
}
function dustLayer(S, W) {
  const [bx0, by0, bx1, by1] = boxOf(CLAIM), L3 = S.sun.L[2], lw = sunLeft(S.sun);
  for (let j = 0; j < S.gh; j++) {
    const y = S.ys(j) - TY; if (y < by0 || y > by1) continue;          // x, y: the fortress's own frame
    for (let i = 0; i < S.gw; i++) {
      const x = S.xs(i) - TX; if (x < bx0 || x > bx1) continue;
      const k = j * S.gw + i; if (!S.land[k] || S.kind[k]) continue;
      const pl = plinth(x, y); if (pl > S.h[k]) S.h[k] = pl;         // the crag stands up through the projection
      let crag = S.slope[k] > 0.55;
      if (pl > 0.05) { const e = 0.4, gx = G(W, x + e, y) - G(W, x - e, y), gy = G(W, x, y + e) - G(W, x, y - e); crag = Math.hypot(gx, gy) / (2 * e) > 0.55; }
      let w = dustAt(W, x, y);
      if (crag) w = Math.max(w, sstep(0, 4, sdPoly(CLAIM, x, y)));     // the step's face beyond the river is the same dry rock
      if (w <= 0.01) continue;
      const q = k * 3, c0 = [S.rgb[q], S.rgb[q + 1], S.rgb[q + 2]];
      const ax = Math.floor((x + TX) * 4), ay = Math.floor((y + TY) * 4);
      let c;
      if (crag) {                                                   // the crag under the wards: dry warm-grey rock in ledges, lit from the sun's side
        // (the Hollow's own rock tones, never the dark of water): courses, cracks, a lit lip at its top, scree at its foot
        const g0 = S.h[k], e = 0.5, gx = G(W, x + e, y) - G(W, x - e, y), gy = G(W, x, y + e) - G(W, x, y - e), gl = Math.hypot(gx, gy) || 1;
        const ux = gx / gl, uy = gy / gl;                             // uphill
        const up = G(W, x + ux * 0.9, y + uy * 0.9) - g0, dn = g0 - G(W, x - ux * 0.9, y - uy * 0.9);
        const lit = (lw ? ux : -ux) * 0.7 + uy * 0.55;                // the face's outward normal is -uphill; the light comes from the upper left / right
        const hh = g0 * 1.35 + (vn(x * 0.6, y * 0.25, 7120) - 0.5) * 1.1, f = hh - Math.floor(hh);
        let t = 3.3 + lit * 1.6 + (h2(ax, ay, 7121) - 0.5) * 0.7 + (fbm(x * 0.3, y * 0.3, 7127) - 0.5) * 1.2;
        if (f < 0.2) t += 1.5; else if (f < 0.36) t -= 1.3;           // a ledge's lit lip, the shade under it
        if (vn(x * 1.5, y * 0.3, 7122) > 0.74) t -= 1.4;              // vertical cracks
        c = CRAG[clamp(Math.round(t), 1, CRAG.length - 1)];
        if (up < 0.32) c = h2(ax, ay, 7128) > 0.7 ? CRAG[7] : CRAG[6];   // the top's lit lip, where the ground above flattens
        else if (dn < 0.5 && h2(ax, ay, 7123) > 0.35) c = h2(ax >> 1, ay, 7124) > 0.5 ? BONE[2] : CRAG[5];   // scree at its foot
        else if (f < 0.2 && h2(ax, ay, 7125) > 0.82) c = MOSS[3];     // a tuft on a ledge
      } else {
        let t = 3.2 + (S.light[k] - L3) * 7 + (fbm(x * 0.22, y * 0.24, 7103) - 0.5) * 2.2;
        // the rise: just outside the walls the dust falls away, its north-west slopes lit, its south-east ones in shade
        const dk = coreD(x, y);
        if (dk < 0 && dk > -10) { const e = 0.2, gx = coreD(x - e, y) - coreD(x + e, y), gy = coreD(x, y - e) - coreD(x, y + e), l = Math.hypot(gx, gy) || 1;
          const lit = (lw ? -1 : 1) * gx / l * 0.75 - gy / l * 0.66;   // outward normal (gx, gy) / l dotted with the light
          t += lit * 1.6 * sstep(0, 1.5, -dk) * sstep(10, 4, -dk); }
        if (S.shade[k]) t -= 1.2;
        if (sdPoly(OW, x, y) > 0.6 || sdPoly(UP, x, y) > 0.6) t -= 0.9 - (((Math.floor(x * 1.2) + Math.floor(y * 1.6)) & 1) ? 0.25 : 0) * (fbm(x * 0.3, y * 0.3, 7116) > 0.55 ? 1 : 0);   // the wards' trodden yards, old flags showing
        const ash = fbm(x * 0.11, y * 0.13, 7104);
        c = DUST[clamp(Math.round(t + (h2(ax, ay, 7105) - 0.5) * 0.9), 0, DUST.length - 1)];
        if (ash > 0.6) c = mix(c, ASH[clamp(Math.round((ash - 0.6) * 12 + (S.light[k] - L3) * 4), 0, 2)], clamp((ash - 0.6) * 5));
        // bone-white rubble and stones near the walls, cracks through the dust
        const dw = Math.min(Math.abs(sdPoly(OW, x, y)), Math.abs(sdPoly(UP, x, y)));
        if (dw < 2.6 && h2(ax, ay, 7106) > 0.84 + dw * 0.05) c = BONE[h2(ax >> 1, ay, 7107) > 0.5 ? 3 : 2];
        else if (h2(ax, ay, 7108) > 0.965) c = BONE[2];
        const cr = vn(x * 0.45, y * 0.45, 7109); if (Math.abs(cr - 0.5) < 0.014 && w > 0.7 && fbm(x * 0.09, y * 0.09, 7115) > 0.55) c = mix(c, ASH[0], 0.6);
        // dead grass at the fading rim
        if (w < 0.75 && h2(ax, ay, 7110) > 0.55 + w * 0.35) c = DEADG[clamp(Math.round(1 + (S.light[k] - L3) * 4 + h2(ax, 1, 7111)), 0, 2)];
        // the paved way up from the gatehouse to the inner gate (dark worn setts; steps across it on the crag)

        // the outer ward's terrace: a rubble scarp outside its south and east walls (lit rim, dark face, a scree foot)
        const dO = sdPoly(OW, x, y);
        if (dO < 0 && dO > -2.6) {
          const e = 0.12, gx = sdPoly(OW, x - e, y) - sdPoly(OW, x + e, y), gy = sdPoly(OW, x, y - e) - sdPoly(OW, x, y + e), l = Math.hypot(gx, gy) || 1;
          const ny = -gy / l, nx = -gx / l;                         // outward normal
          if (ny > -0.2 && !(y < 1137 && x < 1040)) {
            const f = -dO - 0.5, lit = (lw ? -nx : nx);
            if (f < 0) { /* under the wall */ }
            else if (f < 0.45) c = DUST[6];
            else if (f < 1.9) { const tt = 1.8 + lit * 1.2 + (h2(ax, ay, 7112) - 0.5) * 1.2; c = STONE[clamp(Math.round(tt + 2), 1, 6)]; if (h2(ax, ay, 7113) > 0.8) c = BONE[1]; }
            else c = mix(c, STONE[2], 0.5);
          }
        }
        // a scree fan at the crag's foot: fallen stones spilt out onto the dust
        { const hu = G(W, x, y - 1.6) - S.h[k];
          if (hu > 1.6 && h2(ax, ay, 7129) > 0.55 - Math.min(0.3, (hu - 1.6) * 0.08)) c = h2(ax >> 1, ay >> 1, 7130) > 0.45 ? CRAG[6] : CRAG[3]; }
        // the graves: each rank a low mound of turned dark earth
        const gp = gravePlot(x, y);
        if (gp >= 0) c = mix(c, EARTH[gp < 0.35 ? 3 : gp < 0.8 ? 2 : 1], 0.75);
      }
      // the paved way up from the gatehouse to the inner gate: worn setts on the yard, cut steps up the crag
      const dp = dSegs(PATH, x, y);
      if (dp < 1.15) { const e = dp > 0.85;
        if (crag) { const st = S.h[k] * 2.2 - Math.floor(S.h[k] * 2.2); c = e ? STONE[2] : st < 0.4 ? BONE[1] : STONE[3]; }
        else c = e ? STONE[3] : h2(ax >> 1, ay >> 1, 7126) > 0.5 ? DUST[2] : DUST[1]; }
      const o = mix(c0, c, w); S.rgb[q] = o[0]; S.rgb[q + 1] = o[1]; S.rgb[q + 2] = o[2];
    }
  }
}

export default {
  id: "hollow-throne",
  region: "hollow",
  build(W, M) {
    MM = M;
    M.claim(W, { pts: CLAIM.map(([x, y]) => [x + TX, y + TY]), noTrees: true }, OWNER);
    M.addWay(W, { pts: WAY_W, kind: "lane", hw: 1.1, owner: OWNER });
  },
  layers: [{ name: "dust", before: "roads", fn: dustLayer }],
  sprites(Q, W) {
    if (Q.x1 < 995 + TX || Q.x0 > 1100 + TX || Q.y1 < 1095 + TY || Q.y0 > 1170 + TY) return;
    const lw = sunLeft(Q.sun);
    W.kit.sites.emit(Q, itemsFor(W, lw));
  },
};
