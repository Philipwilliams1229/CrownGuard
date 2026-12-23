// ============ THE WORLD MAP: the Greenwood's skin and hooks (the paint run, 2026-12-13/14) ============
// Tones from the approved patch, concept/worldmap/style-greenwood-r2.js (MEAD3, SEA5, RIV3, LAKE3, WETM, REED, SAND,
// ROCK, DIRT). Summer meadow; three flat greens in broad shapes; sandy bays; the delta's wet meadow and reed.
//
// The area's own painting (the Greenwood area lead; the seats are the place files mapgen/places/greenwood-*.js):
//   settle   the default pass tuned denser: fields in patchworks round the roads and lanes, more farms
//   build    the SIDE LANES through the country the march never crosses (the north shore and the headland, the vale,
//            the Wolfrun coast, the Gull Bay coast, the delta's meadow side, the Kingstones' flats), each routed on
//            land by the kit (roads.route, dry: never across a river), with villages along them (settle.village /
//            hamlet, a croft behind every house), one market town in the vale, farms with a track to their lane;
//            the RUINS and outposts of an older realm (sites.js makers); and the lone-tree rule (no single tree in
//            the open meadow: trees stand in woods, at their edges, in copses, along the water)
//   layers   "gw:polish" (before the fields): the north-west shoulder's sea-meadow and the Ravenbeak's green side as
//            rough upland grass with bracken and gorse by height and slope, the delta's meadow side as water
//            meadow with drains (all from terrain fields: height, slope, wetness, distance to the shore and water)
//   sprites  the ruins and outposts, the Ravenbeak's sheepfolds
// Seams: everything from world values (lanes and sites decided once in build; layers from world fields; sprites
// emitted whole for every window that can see their foot).
import { R, INK, hx, mix, pick, grade, clamp, sstep, lerp, h2, vn, fbm, edt, dSeg, bay } from "../kit/core.js";
import { sprite, sset, rect, cached, sunLeft } from "../kit/stamp.js";

const GW = 3;   // RID.greenwood

// ---------------------------------------------------------------- the side lanes (waypoints in world units)
// Each lane starts on the march (or another lane) and is routed leg by leg on dry land. `v` = villages / hamlets
// along it at [from, to] fractions of its length; `farms` = fractions where a farm stands off it (side +1 / -1).
const LANES = [
  { id: "north", pts: [[566, 334], [505, 304], [430, 300], [362, 326], [314, 354], [262, 382], [205, 418]],
    v: [{ kind: "village", f: [0.22, 0.4] }, { kind: "hamlet", f: [0.62, 0.7] }], farms: [[0.1, 1], [0.5, -1], [0.8, 1]] },
  { id: "vale", pts: [[486, 377], [560, 412], [640, 432], [712, 444], [756, 440]],
    v: [{ kind: "town", f: [0.45, 0.68] }, { kind: "hamlet", f: [0.86, 0.95] }], farms: [[0.2, 1], [0.3, -1], [0.78, -1]] },
  { id: "wolfcoast", pts: [[368, 578], [322, 576], [290, 592], [262, 618], [246, 646]],
    v: [{ kind: "hamlet", f: [0.3, 0.45] }], farms: [[0.7, 1]] },
  { id: "kingflats", pts: [[378, 552], [430, 560], [478, 576]],
    v: [{ kind: "hamlet", f: [0.55, 0.8] }], farms: [[0.3, 1]] },
  { id: "gullcoast", pts: [[247, 842], [232, 882], [218, 930], [178, 958], [140, 962]],
    v: [{ kind: "village", f: [0.48, 0.68] }], farms: [[0.25, 1], [0.85, -1]] },
  { id: "delta", pts: [[352, 1150], [330, 1192], [318, 1240], [350, 1282], [398, 1296]],
    v: [{ kind: "hamlet", f: [0.42, 0.52] }, { kind: "hamlet", f: [0.86, 0.96] }], farms: [[0.25, -1], [0.62, 1]] },
  { id: "deltaeast", pts: [[324, 1232], [372, 1226], [416, 1244]],
    v: [{ kind: "hamlet", f: [0.72, 0.95] }], farms: [[0.35, -1], [0.5, 1]] },
];
// the older realm's ruins and outposts (world units); kind: castle | tower | hall | wall | watch | beacon | fold
const SITES = [
  { kind: "castle", x: 200, y: 436 },              // the headland: a broken keep and its fallen curtain
  { kind: "watch", x: 522, y: 296 },               // the north shore: a timber watch over the Bramble Bight
  { kind: "tower", x: 546, y: 198 },               // the Ravenbeak's green side: a broken tower on the spine's foot
  { kind: "fold", x: 566, y: 205 }, { kind: "fold", x: 525, y: 206 },
  { kind: "hall", x: 128, y: 948 },                // the Gull Bay coast: a roofless hall
  { kind: "tower", x: 772, y: 472 },               // the vale: a broken tower at the Eldscarp's foot
  { kind: "wall", x: 300, y: 1268 },               // the delta's meadow side: a fallen wall
  { kind: "beacon", x: 238, y: 600 },              // the Wolfrun coast
];

function inPoly(p, x, y) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }
const accOf = (pts) => { const a = [0]; for (let i = 1; i < pts.length; i++) a.push(a[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return a; };
function sliceAt(pts, f0, f1) {
  const acc = accOf(pts), L = acc.at(-1), a = f0 * L, b = f1 * L, out = [];
  const at = (s) => { let i = 1; while (i < acc.length - 1 && acc[i] < s) i++; const t = (s - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1); return [lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t), pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]; };
  out.push(at(a).slice(0, 2)); for (let i = 0; i < pts.length; i++) if (acc[i] > a && acc[i] < b) out.push(pts[i]); out.push(at(b).slice(0, 2));
  return { pts: out, at };
}

function build(W, M) {
  const roads = W.kit?.roads, settle = W.kit?.settle;
  W.gwLanes = [];
  if (roads && settle) for (const ln of LANES) {
    let line = [];
    for (let i = 0; i + 1 < ln.pts.length; i++) {
      const seg = roads.route(W, ln.pts[i], ln.pts[i + 1], { dry: true, reuse: false, step: 5, dense: 3 });
      if (!seg) { line = null; break; }
      line.push(...(line.length ? seg.slice(1) : seg));
    }
    if (!line || line.length < 3) continue;
    M.addWay(W, { pts: line, kind: "lane", hw: 0.7, owner: "region:greenwood:" + ln.id });
    W.gwLanes.push({ id: ln.id, line });
    let n = 0;
    for (const v of ln.v || []) {
      const st = sliceAt(line, v.f[0], v.f[1]).pts, seed = Math.round(st[0][0] * 7 + st[0][1] * 13);
      const fn = v.kind === "town" ? settle.town : v.kind === "hamlet" ? settle.hamlet : settle.village;
      fn(W, M, { street: st, hw: v.kind === "town" ? 0.8 : 0.7, style: "greenwood", seed, n: v.kind === "town" ? 34 : v.kind === "hamlet" ? 6 : 18 });
      n++;
    }
    for (const [f, side] of ln.farms || []) {
      const s = sliceAt(line, f, Math.min(1, f + 0.01)), p = s.at(f * accOf(line).at(-1));
      const l = Math.hypot(p[2], p[3]) || 1, nx = -p[3] / l * side, ny = p[2] / l * side, off = 13;
      const fx = p[0] + nx * off, fy = p[1] + ny * off;
      settle.farm(W, M, { x: fx, y: fy, ang: Math.atan2(p[3], p[2]), style: "greenwood", track: false, seed: Math.round(fx * 11 + fy * 5) });
      // its track to the lane (straight, the farm's yard to the lane's edge)
      const tr = [[fx - nx * 3.6, fy - ny * 3.6], [p[0] + nx * 1.2 + (h2(fx | 0, fy | 0, 901) - 0.5) * 2, p[1] + ny * 1.2], [p[0], p[1]]];
      if (tr.every(([x, y]) => W.landAt(x, y) && !W.waterAt(x, y))) M.addWay(W, { pts: tr, kind: "track", hw: 0.35, owner: "region:greenwood:farm" });
    }
  }
  // WATER: an old meander of the Gullwater cut off in the meadow north of it (an oxbow lake, the kit's maker)
  if (W.kit?.water?.addOxbow) W.kit.water.addOxbow(W, { x: 431, y: 1097, r: 5.5, ang: Math.PI / 2, hw: 0.9, open: 0.8 });
  // the ruins' ground: the woods and settle keep off
  for (const s of SITES) M.claim(W, { x: s.x, y: s.y, r: s.kind === "castle" ? 11 : s.kind === "fold" ? 4 : 6, noTrees: s.kind !== "fold" }, "region:greenwood:site");
  // the lone-tree rule: the distance to the layout's woods (3-unit cells over the Greenwood's box)
  woodsDist(W);
  // COPSES instead of lone trees: small spinneys in the open meadow, decided by world cell (the woods kit paints them
  // from W.L.woods; a COPY of the layout object is extended, the layout file is untouched)
  const cop = [];
  for (const c of W.scatter ? W.scatter(42, 961, 60, 160, 900, 1400) : []) {
    const { x, y } = c; if (h2(Math.round(x), Math.round(y), 962) > 0.55) continue;
    if (W.regionAt(x, y) !== GW || !W.landAt(x, y) || W.waterAt(x, y)) continue;
    if (woodD(W, x, y) < 20 || bilD(W, x, y) < 6 || M.onWay(W, x, y, 7) || W.roadIx.near(x, y, 12)?.d < 9) continue;
    if (W.stops.some((s) => Math.hypot(s.x - x, s.y - y) < 24) || M.claimedBy(W, x, y)) continue;
    if (W.heightAt(x, y) > 11) continue;
    const rx = 2.6 + 3.4 * h2(Math.round(x), 1, 963), ry = rx * (0.55 + 0.3 * h2(Math.round(y), 2, 964));
    cop.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, rx, ry, kind: "broadleaf", copse: true });
  }
  W.L = { ...W.L, woods: [...(W.L.woods || []), ...cop] };
  W.gwCopses = cop; woodsDist(W);
  const nt = W.noTrees;
  W.noTrees = (x, y) => {
    if (nt(x, y)) return true;
    if (W.regionAt(x, y) !== GW) return false;
    const d = woodD(W, x, y); if (d < 14) return false;                       // the woods and their scattered edge
    if (W.waterAt(x, y)) return false;
    const dr = W.dRiv ? bilD(W, x, y) : 99; if (dr < 5) return false;          // alders and willows along the water
    const fi = W.fieldAt?.(x, y); if (fi && fi.farmed && (fi.lane < 0.9 || fi.hedge < 0.6)) return false;   // hedgerow trees
    return fbm(x / 16, y / 16, 414, 3) < 0.7;                                  // in the open only the copses (woods.js's copse noise)
  };
}
// distance (units) from the layout's woods, on a 3-unit grid
function woodsDist(W) {
  const C = 3, x0 = 40, y0 = 120, w = Math.ceil((900 - x0) / C), h = Math.ceil((1420 - y0) / C), m = new Uint8Array(w * h);
  for (const wd of W.L.woods || []) {
    let b, ins;
    if (wd.pts) { b = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of wd.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } ins = (x, y) => inPoly(wd.pts, x, y); }
    else if (wd.rx) { b = [wd.x - wd.rx, wd.y - wd.ry, wd.x + wd.rx, wd.y + wd.ry]; ins = (x, y) => ((x - wd.x) / wd.rx) ** 2 + ((y - wd.y) / wd.ry) ** 2 < 1; }
    else continue;
    for (let j = Math.max(0, Math.floor((b[1] - y0) / C)); j <= Math.min(h - 1, Math.ceil((b[3] - y0) / C)); j++)
      for (let i = Math.max(0, Math.floor((b[0] - x0) / C)); i <= Math.min(w - 1, Math.ceil((b[2] - x0) / C)); i++)
        if (ins(x0 + (i + 0.5) * C, y0 + (j + 0.5) * C)) m[j * w + i] = 1;
  }
  W.gwWood = { C, x0, y0, w, h, d: edt(m, w, h) };
}
function woodD(W, x, y) {
  const g = W.gwWood; if (!g) return 99;
  const i = Math.floor((x - g.x0) / g.C), j = Math.floor((y - g.y0) / g.C);
  if (i < 0 || j < 0 || i >= g.w || j >= g.h) return 99;
  return g.d[j * g.w + i] * g.C;
}
function bilD(W, x, y) {
  const g = W.grid, i = clamp(Math.floor(x - g.x0), 0, g.w - 1), j = clamp(Math.floor(y - g.y0), 0, g.h - 1);
  return W.dRiv[j * g.w + i];
}

// ---------------------------------------------------------------- the polish layer
// Rough upland grass, bracken and gorse on the high and the exposed ground (the north-west shoulder, the Ravenbeak's
// green side); water meadow with drains on the delta's meadow side. Only open meadow is touched (the ground layer's
// meadow tones), never fields, roads, water, shore or rock (those come later or are left alone by their colour test).
const ROUGH = R("#4e5a2c", "#5f6c33", "#72803c", "#879546", "#9aa752");          // bent and fescue on the tops
const BRACKEN = R("#34481f", "#425a24", "#526c2a", "#668032", "#7c943c");        // summer bracken, a deeper green than the turf
const GORSE = R("#2e4420", "#3c5626", "#4e6a2c", "#c8a83a", "#e2c454");          // dark gorse, its gold flower
const WMEAD = R("#3a5e2e", "#467034", "#55833c", "#679646", "#7aa652");          // the water meadow, lush
const DRAIN = R("#24403a", "#2e5a54", "#3c7470");
function polish(S, W) {
  const { gw, gh, sun, px } = S;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i; if (!S.land[k] || S.region[k] !== GW || S.road[k] < 3 || S.way[k] < 2.5 || S.snow[k]) continue;
    if (S.dw[k] < 1.6 || S.shore[k] < 2.2 || S.noTree[k] || S.lshore[k]) continue;
    const x = S.xs(i), y = S.ys(j), ax = S.AX + i - 1, ay = S.AY + j - 1;
    const h = S.h[k], sl = S.slope[k], sunward = S.light[k] - sun.L[2];
    const t0 = 0.52 + sunward * 2.2 + (fbm(x / 26, y / 26, 21, 3) - 0.5) * 0.4 - (S.shade[k] ? 0.3 : 0);
    // 1. rough ground from the terrain: the tops (height) and the salt-wind band along the open coast (the north-west
    //    shoulder, the Ravenbeak's green side, the west coast); crossed into the meadow in dithered steps, never a blob
    const coast = sstep(24, 5, S.shore[k]) * (S.ck[k] ? 1 : 0.7), top = sstep(5, 10, h);
    const u = Math.max(top, 0.8 * coast) + (fbm(x / 40, y / 40, 931, 2) - 0.5) * 0.35 + (bay(ax, ay) - 0.5) * 0.3;
    if (u > 0.5 && sl < 0.9) {
      let c;
      const cell = Math.floor(x / 3) * 7919 + Math.floor(y / 3), gx = (Math.floor(x / 3) + 0.5) * 3, gy = (Math.floor(y / 3) + 0.5) * 3;
      const bush = h2(Math.floor(x / 3), Math.floor(y / 3), 937) < 0.07 * Math.max(coast, top) && Math.hypot(x - gx, y - gy) < 0.9 + 0.5 * h2(cell, 1, 938);
      if (bush) c = grade(pick(GORSE, h2(ax, ay, 936) < 0.3 ? 0.85 : 0.25 + (x - gx) * -0.2, ax, ay), t0, sun);
      else if (sl > 0.14 && fbm(x / 12, y / 9, 933, 3) > 0.56) c = grade(pick(BRACKEN, t0 - 0.05, ax, ay), t0, sun);
      else c = grade(pick(ROUGH, t0, ax, ay), t0, sun);
      S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2];
      continue;
    }
    // 2. the delta's meadow side: one terrain-driven grade toward the water (lusher, darker by level), drains only
    //    in the wettest band; the band's west edge eased so it never ends on a straight line
    const gate = sstep(1140, 1175, y) * sstep(240, 275, x) * sstep(490, 455, x);
    if (gate > 0) {
      const wm = (sstep(70, 10, S.dw[k]) * 0.6 + S.wet[k] * 0.6) * gate;
      if (wm > 0.3) {
        const u = x * Math.cos(0.3) + y * Math.sin(0.3), v = -x * Math.sin(0.3) + y * Math.cos(0.3);
        const du = Math.abs(((u % 26) + 26) % 26 - 13), dv = Math.abs(((v % 34) + 34) % 34 - 17);
        const ditch = wm > 0.55 && ((du > 12.6 && vn(v / 9, Math.floor(u / 26), 943) > 0.35) || (dv > 16.6 && vn(u / 9, Math.floor(v / 34), 944) > 0.45));
        const lvl = 0.75 - clamp((wm - 0.3) / 0.6) * 0.6;
        const c = ditch && px >= 2 ? pick(DRAIN, 0.4 + sunward * 2, ax, ay) : grade(pick(WMEAD, lvl + sunward * 1.6 - (S.shade[k] ? 0.2 : 0), ax, ay), t0, sun);
        S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2];
      }
    }
  }
  S._gwPre = S.rgb.slice();
}

// ---------------------------------------------------------------- the farm layer (after the kit's fields)
// The kit's Greenwood crops are pale and, under 3 px, unhedged, so plots read as stickers. Every field pixel the kit
// painted (changed since the polish snapshot, and farmed by W.fieldAt) is recoloured in crops that sit inside the
// meadow's values, one crop a block, and every patch gets a closed dark hedge outline, strip hedges from 2 px.
const CROP = [
  [R("#3f7030", "#4b8234", "#5a943a", "#6ba544"), 0.44],    // pasture
  [R("#5d8436", "#6e963c", "#80a646", "#92b452"), 0.22],    // mown hay
  [R("#6a8a34", "#7e9a3a", "#93a842", "#a6b44e"), 0.16],    // green corn
  [R("#8c8a38", "#a39a40", "#b8aa4c", "#c8ba5e"), 0.10],    // ripe corn, the only pale accent
  [R("#56482e", "#685636", "#7a6640", "#8a764c"), 0.08]];   // plough
const HG = R("#1b351c", "#24441f", "#2f5525", "#3c682c");
function farm(S, W) {
  const P0 = S._gwPre; if (!P0 || !W.fieldAt) return;
  const { gw, gh, px } = S, e = 1 / px, Lz = S.sun.L[2], N = gw * gh;
  const F = new Uint8Array(N), K = new Int32Array(N);
  for (let k = 0; k < N; k++) {
    if (!S.land[k] || (S.region[k] !== GW && S.r2[k] !== GW)) continue;
    if (S.rgb[k * 3] === P0[k * 3] && S.rgb[k * 3 + 1] === P0[k * 3 + 1] && S.rgb[k * 3 + 2] === P0[k * 3 + 2]) continue;
    const f = W.fieldAt(S.xs(k % gw), S.ys((k / gw) | 0)); if (!f.farmed) continue;   // crofts and tofts stay the kit's
    // (phase 3, Fable) a block is the Greenwood's or not as a whole, by its centre: no fen-dithered holes in a field
    if (W.regionAt(f.cx, f.cy) !== GW) continue;
    F[k] = (f.lane < e || (px >= 2 && f.hedge < e)) ? 2 : 1; K[k] = f.key;
  }
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i; if (!F[k]) continue;
    const ax = S.AX + i - 1, ay = S.AY + j - 1, t = 0.5 + (S.light[k] - Lz) * 1.6 - (S.shade[k] ? 0.2 : 0);
    const out = (i > 0 && !F[k - 1]) || (i < gw - 1 && !F[k + 1]) || (j > 0 && !F[k - gw]) || (j < gh - 1 && !F[k + gw]);
    const put3 = (c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
    if (F[k] === 2 || out) { put3(pick(HG, px < 2 ? 0.55 : 0.3 + t * 0.4, ax, ay)); continue; }
    const blk = Math.floor(K[k] / 4);
    let g = h2(blk & 65535, (blk / 65536) | 0, 71), n = 0; while (n < 4 && g > CROP[n][1]) g -= CROP[n++][1];
    const c = pick(CROP[n][0], t + (h2(K[k] & 65535, 5, 72) - 0.5) * 0.12, ax, ay);
    let o = px >= 3 ? mix([S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]], c, 0.7) : c;
    if (j > 0 && (F[k - gw] === 2 || !F[k - gw])) o = mix(o, INK, 0.14);
    put3(o);
  }
}

// ---------------------------------------------------------------- sprites: ruins, outposts, sheepfolds
function foldSprite(seed, sun) {
  return cached("gw:fold:" + seed, () => {
    const s = sprite(16, 9, 8, 7), st = R("#4a4540", "#6a645c", "#8e877c", "#aea594"), L = sunLeft(sun);
    // a drystone fold: an open-fronted ring of stone, a few sheep in it
    const pts = [];
    for (let a = 0; a < Math.PI * 2; a += 0.12) { const i = Math.round(8 + Math.cos(a) * 6.5), j = Math.round(5 + Math.sin(a) * 3); if (a > 1.2 && a < 1.9) continue; pts.push([i, j, a]); }
    for (const [i, j, a] of pts) { const lit = (Math.cos(a) < 0) === L; sset(s, i, j, st[lit ? 3 : 1], lit ? 0.9 : 0.3); sset(s, i, j - 1, st[2], 0.7); }
    const wool = hx("#e8e4d6"), face = hx("#2a2420");
    for (let n = 0; n < 4; n++) { const i = 5 + Math.floor(h2(seed, n, 951) * 7), j = 4 + Math.floor(h2(seed, n, 952) * 2); sset(s, i, j, wool, 0.9); sset(s, i + 1, j, wool, 0.8); sset(s, i + (h2(seed, n, 953) < 0.5 ? -1 : 2), j, face, 0.4); }
    return s;
  });
}
function sitesItems(W, px, sun) {
  const K = W.kit?.sites; if (!K) return [];
  const key = "gwsites:" + px + ":" + (sun.id || "noon");
  if (W[key]) return W[key];
  const out = [];
  for (const [n, s] of SITES.entries()) {
    const id = "gw:ruin:" + n;
    if (s.kind === "castle") {
      out.push({ x: s.x, y: s.y - 1, s: K.keep("greenwood", { w: 20, d: 9, h: 15, broken: true, sun }), foot: 2.2, id });
      const wall = [[s.x - 9, s.y - 3], [s.x - 8, s.y + 5], [s.x + 3, s.y + 7], [s.x + 9, s.y + 2], [s.x + 7, s.y - 6]];
      out.push(...K.wallRun(wall, "greenwood", { W, px, sun, kind: "stone", h: 5, closed: false, breaches: 2, towerR: 2, seed: n, key: "gw:castle:" + n, id: id + ":w" }));
    } else if (s.kind === "tower") out.push({ x: s.x, y: s.y, s: K.ruin("greenwood", { kind: "tower", seed: n + 3, sun }), foot: 1.2, id });
    else if (s.kind === "hall") out.push({ x: s.x, y: s.y, s: K.ruin("greenwood", { kind: "hall", seed: n + 5, sun }), foot: 1.6, id });
    else if (s.kind === "wall") out.push({ x: s.x, y: s.y, s: K.ruin("greenwood", { kind: "wall", seed: n + 7, sun }), foot: 1.4, id });
    else if (s.kind === "watch" || s.kind === "beacon") out.push(...K.outpost("greenwood", { W, px, sun, x: s.x, y: s.y, kind: s.kind, seed: n, id }));
    else if (s.kind === "fold") out.push({ x: s.x, y: s.y, s: foldSprite(n, sun), foot: 1.4, id });
  }
  // never on a way, never over a marker
  const keep = out.filter((it) => !M_onWay(W, it.x, it.y, (it.foot || 0.8)) && !(K.hidesStop && K.hidesStop(W, it.x, it.y, it.s.h, it.s.w)));
  W[key] = keep; return keep;
}
const M_onWay = (W, x, y, pad) => {
  const q = W.roadIx.near(x, y, 6 + pad); if (q && q.d < (W.marchHW ?? 1.5) + pad) return true;
  let hit = false; if (W.wayIx) W.wayIx.each(x, y, (s, d) => { if (d < s.hw + pad) hit = true; }); return hit;
};
function sprites(Q, W) {
  const K = W.kit?.sites; if (!K) return;
  K.emit(Q, sitesItems(W, Q.px, Q.sun));
}

export default {
  id: "greenwood", name: "The Greenwood", season: "summer", ink: INK,
  ground: {
    base: R("#467a31", "#558d38", "#68a043", "#7fb04c"),                     // MEAD3: the meadow
    alt: R("#38662c", "#467a31", "#558d38", "#68a043"),                      // LUSH: the broad darker shapes
    wet: R("#3c5b30", "#4b6c35", "#5b7d3c", "#6d8e46"),                      // WETM: wet meadow
    reed: R("#435a2f", "#566f36", "#6c8340", "#86954c", "#a3a65c"),          // REED: the delta's reed beds
    shore: R("#b19868", "#c6ad7a", "#d8c18e", "#e6d3a4"),                    // SAND: the bays
    high: R("#50562c", "#666c36", "#7e8042", "#96944f"),                     // rough grass on the fells' feet
  },
  altK: 0.3, shoreW: 1.6, highFrom: 7,
  rock: R("#342f30", "#4b4543", "#635b56", "#7d746b", "#988e82", "#b3a998", "#cdc4b0"),
  scree: R("#635b56", "#7d746b", "#988e82", "#b3a998"),
  snow: R("#94a2c4", "#bcc8e0", "#dde4f0", "#f4f6fb"),
  snowline: 15, rockSlope: 0.95, rockline: 14, treeline: 12,
  sea: R("#e6f5ec", "#8fd4c4", "#4daeae", "#2d7d99", "#1f4a6c"),             // SEA5: foam, pale teal, teal, blue, navy
  river: R("#9ad4c6", "#4f9eac", "#347f98"),                                 // RIV3
  lake: R("#86c4b6", "#4a90a0", "#2e6a86"),                                  // LAKE3
  road: R("#80623e", "#987850", "#ae8e62", "#c3a477", "#d5b98d"),            // DIRT
  // settle.js's default pass, denser than the kit's: fields in patchworks round every road and lane, more farms
  settle: { fields: 0.95, near: 38, lattice: [18, 26, 14, 18], farms: 1, farFarm: 42, villages: 0.9 },
  build,
  layers: [{ name: "polish", before: "fields", fn: polish }, { name: "farm", before: "water", fn: farm }],
  sprites,
};
