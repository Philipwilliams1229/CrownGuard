// ============ THE WORLD MAP: the Hollowfen's thirteen level stops, its two towns and its ruins (hollow place artist, 2026-12-14) ============
// One place file (mapgen/kit/README.md is the contract). Every Hollowfen stop but the two seats (hl3 Wightwood, hl5 the
// Throne of Dust: their own artists) gets a CHARACTER of its own that shows its board's water kind, in the fen's style
// (black-tarred timber, reed thatch, stilts, dark rotten stone, crosses, lanterns on poles, punts, eel traps):
//   hl1 Grave Road (river)        a landing hamlet on the Grave Water, old leaning crosses along the road out (east)
//   saltgrave (pond)              salt pans by the Saltgrave Pool, a boiling house with its smoke
//   hl2 Sunken Causeway (river)   an old stone causeway broken and half under the Saltwater beside today's road, a toll post
//   bellmarsh (river)             THE FEN'S MARKET TOWN on the Bellwater: tall dark houses along the march (settle.town),
//                                 a church with a bell tower, a quay with boats
//   stillmere (pond)              a fishers' stilt hamlet on the shore, punts, net racks, eel traps
//   lanternfen (river)            a boardwalk across the carr with lanterns on poles, the lantern-keeper's hut
//   abbeymere (pond)              an abbey's ruined arcade standing IN the mere's edge, a few graves
//   drownholm (river)             a drowned village: roofs and a church tower out of a flooded patch by the river
//   barrowdowns (dry)             a low heath rise, a broken watchtower, a shepherd's fold with sheep
//   hl4 Cairnfields (river)       a ruined farmstead, old tumbled field walls on stony ground, a footbridge
//   reedmaze (pond)               reed-cutters' huts, stacked reed bundles, cut channels in the reeds running into the mere
//   lichgate (dry)                a roofless chapel, its lych-gate, a walled graveyard
//   deadweir (river)              the weir across the Sallow by the Weir Pool, a sluice, a mill ruin and its broken wheel
//   Saltmouth (1470,1215)         the fen's harbour town: a street (settle.town), quays, boats, warehouses, a harbour light
//   Mourn Abbey (1350,1360)       a great ruined abbey on its ness: nave walls, an arcade, a broken tower, graves
//   + three dilapidated outposts in the empty fen (the kit's outpost, dirtied)
//
// HOW: build() reads only world data (stops, the march, water, land) and plans per place: claims, ground patches (the
// layer paints them inside the claims), items (sprites with world feet) and settle calls (Bellmarsh, Saltmouth). The
// items' final spots are settled ONCE when the ways are final (first sprite pass): nudged off every way, off the
// markers' keep-out, off the water (or kept in it for the things that stand in water), off each other; dropped if no
// room. The hollow stone is darkened and rotted (`dirty`). No randomness but h2 / rng(seed); world values only.
import { R, hx, mix, clamp, h2, vn, rng, bay } from "../kit/core.js";
import { sprite, sset, cached, sunLeft, flip } from "../kit/stamp.js";

const OWN = "hse";
const IDS = ["hl1", "saltgrave", "hl2", "bellmarsh", "stillmere", "lanternfen", "abbeymere", "drownholm", "barrowdowns", "hl4",
  "reedmaze", "lichgate", "deadweir"];

// ============================================================ palettes (the fen at dusk, early autumn: style-hollow-fix's P)
const ST = R("#211e1c", "#2d2926", "#3b3631", "#4a443d", "#5a5248", "#6a6153", "#776c5c");     // dark rotten stone
const MOSS = R("#26301e", "#323e24", "#3e4a2a", "#4c5830");
const TB = R("#171310", "#221c17", "#2f271f", "#3d3328", "#4c4032", "#5c4e3c");                // black-tarred timber
const BONE = R("#36322e", "#4e4a44", "#6a655c", "#888276");
const THATCH = R("#2e2618", "#423620", "#584a2a", "#6e5c34", "#84703e", "#9a8448");
const SLATE = R("#1e2024", "#2a2c30", "#383a40", "#46484e", "#56585c");
const REEDR = R("#2e2a1e", "#433c26", "#58502e", "#6e6436", "#847840", "#9a8c4c");
const SALT = R("#4e504a", "#5e5f58", "#6e6e64", "#7e7c70", "#8c897c");
const BRINE = R("#202a28", "#283432", "#303e3a", "#3a4842");
const MUD = R("#2a2420", "#3a3228", "#4a4032", "#5a503e", "#6c624c");
const FEN = R("#273224", "#303d2a", "#3a4830", "#455436", "#52603c");
const SEDGE = R("#283024", "#323c2a", "#3e4830", "#4a5436", "#58603e");
const HEATH = R("#32282a", "#433436", "#544240", "#64504a");
const OCHRE = R("#383824", "#4c4a2a", "#625a30", "#786c38", "#8c7e42");
const FENW = R("#0e1816", "#12201c", "#182822", "#1e3029", "#263a31", "#30443a");
const PALE = hx("#8e9a84");
const HOLE = hx("#141014"), WIN = hx("#c08a3e"), LAMP = hx("#ffcc66"), SMOKE = R("#4a4648", "#5e5a5a", "#74706c", "#8a8680");
const SHEEP = R("#7a7468", "#9a9284", "#b4ac9a");

const rp = (ramp, t) => ramp[clamp(Math.round(t * (ramp.length - 1)), 0, ramp.length - 1)];
const put = (s, i, j, ramp, t) => sset(s, i, j, rp(ramp, t), clamp(t, 0, 1));
const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const segD = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1; let t = ((x - ax) * dx + (y - ay) * dy) / l2; t = clamp(t); return Math.hypot(x - ax - dx * t, y - ay - dy * t); };
const lineD = (pts, x, y) => { let d = 1e9; for (let i = 1; i < pts.length; i++) d = Math.min(d, segD(x, y, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1])); return d; };
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };

// ============================================================ build
export default {
  id: "hollow-seats", region: "hollow",
  build(W, M) {
    const H = (W.hse = { items: [], patches: [], out: null, at: -1, M });
    globalThis.__hseSettle = W.kit.settle;
    for (const id of IDS) {
      const st = W.stops.find((s) => s.id === id); if (!st) continue;
      const C = ctx(W, st.x, st.y, id, W.stops.indexOf(st) * 17 + 5);
      try { RECIPE[id](C, W, M); } catch (e) { console.error("hse " + id, e); }
      flush(W, M, H, C);
    }
    // the two fen places stand where the layout puts them (round 8 moved both: the old spots are sea now)
    const placeAt = (name, x, y) => { const p = (W.L?.places || []).find((q) => q.name === name); return p ? [p.x, p.y] : [x, y]; };
    // the abbey's whole yard must be dry ground, off every way, clear of stops and of others' claims: the layout's spot
    // (beside Abbeymere, in the Wightwood's drowned pools) is not, so it stands at the nearest spot that is
    const dryFor = (x0, y0, bx0, by0, bx1, by1) => {
      for (const [sx, sy] of [[0, 0], ...Array.from({ length: 96 }, (_, k) => { const r = 3 + Math.floor(k / 12) * 4, a = (k % 12) / 12 * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; })]) {
        const cx = x0 + sx, cy = y0 + sy; let ok = true;
        for (let a = bx0; a <= bx1 && ok; a += 2) for (let b = by0; b <= by1 && ok; b += 2) {
          const x = cx + a, y = cy + b;
          if (!W.landAt(x, y) || W.waterAt(x, y) || M.onWay(W, x, y, 1.5) || M.claimedBy(W, x, y) || W.stopNear(x, y, 12)) ok = false;
        }
        if (ok) return [cx, cy];
      }
      return [x0, y0];
    };
    const mournAt = placeAt("Mourn Abbey", 1002, 1318);
    for (const [id, x, y] of [["saltmouth", ...placeAt("Saltmouth", 1322, 1160)], ["mourn", ...dryFor(mournAt[0], mournAt[1], -18, -9, 18, 11)]]) {
      const C = ctx(W, x, y, id, id.length * 31);
      try { RECIPE[id](C, W, M); } catch (e) { console.error("hse " + id, e); }
      flush(W, M, H, C);
    }
    outposts(W, M, H);
  },
  layers: [{ name: "ground", before: "roads", fn: groundLayer }, { name: "late", before: "~end", fn: (S, W) => groundLayer(S, W, true) }],
  sprites(Q, W) {
    const H = W.hse; if (!H || Q.px < 1) return;
    const items = settleItems(W, H), lw = sunLeft(Q.sun), k = Q.px / 4;
    for (const it of items) {
      if (it.x < Q.x0 || it.x > Q.x1 || it.y < Q.y0 || it.y > Q.y1) continue;
      if (it.native) { const s = it.make(Q); for (const p of s) if (p.x >= Q.x0 && p.x <= Q.x1 && p.y >= Q.y0 && p.y <= Q.y1) Q.emit({ ...p, native: true, s: dirty(p.native ? p.s : scaledS(p.s, k), 3) }); continue; }
      if (Q.px < 2 && TINY.has(it.mk)) continue;                           // from far up only the buildings stand
      const s = make(it, lw, Q.sun); if (!s) continue;
      Q.emit({ x: it.x, y: it.y, s: scaledS(s, k), foot: it.foot, shadow: it.shadow ?? 1, dz: it.dz || 0, id: `${OWN}:${it.place}:${it.mk}` });
    }
  },
};

// a stop's (or a place's) frame: u along the march (east-going), n its north normal; water seekers
function ctx(W, x, y, id, seed) {
  const q = W.roadIx && W.roadIx.near(x, y, 30);
  let u = [1, 0];
  if (q) { const s = q.s; u = unit(s.bx - s.ax, s.by - s.ay); if (u[0] < 0) u = [-u[0], -u[1]]; }
  let n = [-u[1], u[0]]; if (n[1] > 0) n = [-n[0], -n[1]];
  const C = { id, x, y, u, n, seed, items: [], patches: [], claims: [], ways: [], calls: [] };
  C.P = (a, b) => [x + u[0] * a + n[0] * b, y + u[1] * a + n[1] * b];
  C.add = (pt, mk, o = {}) => { C.items.push({ x: pt[0], y: pt[1], mk, place: id, foot: 0.9, seed: seed + C.items.length * 7, ...o }); };
  C.patch = (k, o) => C.patches.push({ k, ...o });
  C.claim = (area) => C.claims.push(area);
  // a point a units out into the nearest water of a kind from pt (for things that float or stand in the water)
  C.wq = (kind, pt, a = 1.6) => { const s = seek(W, pt[0], pt[1], kind, 14, 32); return s ? s.Q(a, 0) : pt; };
  return C;
}
function flush(W, M, H, C) {
  for (const a of C.claims) M.claim(W, { ...a }, OWN + ":" + C.id + (a.own ? "-" + a.own : ""));
  for (const p of C.patches) { p.box ||= boxOf(p); H.patches.push(p); }
  H.items.push(...C.items);
  for (const f of C.calls) { try { f(); } catch (e) { console.error("hse call " + C.id, e); } }
}
function boxOf(p) {
  if (p.pts) { const xs = p.pts.map((q) => q[0]), ys = p.pts.map((q) => q[1]), m = (p.w || 1) + 1.5; return [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m]; }
  if (p.lines) { const all = p.lines.flat(); const xs = all.map((q) => q[0]), ys = all.map((q) => q[1]); const b = [Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2];
    if (p.ra) { b[0] = Math.min(b[0], p.cx - p.ra - 2); b[1] = Math.min(b[1], p.cy - p.ra - 2); b[2] = Math.max(b[2], p.cx + p.ra + 2); b[3] = Math.max(b[3], p.cy + p.ra + 2); } return b; }
  const r = Math.max(p.ra || 4, p.rb || 4) + 2; return [p.cx - r, p.cy - r, p.cx + r, p.cy + r];
}
// the nearest water of a kind ("river" | "lake" | "sea"; "any") from (x, y): E the last dry point, d, u toward it, p across
function seek(W, x, y, kind = "any", far = 44, dirs = 48) {
  let best = null;
  const isW = (px, py) => { const w = W.waterAt(px, py); if (kind === "sea") return !W.landAt(px, py) || w === "sea"; if (kind === "any") return !!w || !W.landAt(px, py); return w === kind; };
  for (let a = 0; a < dirs; a++) {
    const ang = (a / dirs) * Math.PI * 2, ux = Math.cos(ang), uy = Math.sin(ang);
    let px = x, py = y;
    for (let d = 0.5; d < far; d += 0.5) {
      const qx = x + ux * d, qy = y + uy * d;
      if (isW(qx, qy)) { if (!best || d < best.d) best = { d, E: [px, py], X: [qx, qy], u: [ux, uy], p: [-uy, ux] }; break; }
      px = qx; py = qy;
    }
  }
  if (best) best.Q = (a, b) => [best.E[0] + best.u[0] * a + best.p[0] * b, best.E[1] + best.u[1] * a + best.p[1] * b];
  return best;
}
// the river's flow at a point (water.js riverAt), else null
const flowAt = (W, x, y) => { const r = W.kit.water?.riverAt?.(W, x, y); return r ? { f: unit(r.fx, r.fy), hw: r.hw, name: r.name } : null; };

// ============================================================ the recipes (a along the march, b north of it; units)
const RECIPE = {
  // ---- hl1 the Grave Road: a landing hamlet on the Grave Water, old leaning crosses lining the road out east ----
  hl1(C, W) {
    const w = seek(W, C.x, C.y, "river", 30);
    if (w) {
      // three stilt houses along the bank (back from the water), a jetty-side net rack, punts at the water
      const H = [[-3.2, -7], [-3.6, 0.5], [-3.0, 7.5]];
      H.forEach(([a, b], i) => C.add(w.Q(a, b + 9), "house", { look: { w: 8 - (i & 1), d: 5, wh: 3, stilts: 2, roof: i === 1 ? "slate" : "reed", chim: i !== 2 }, foot: 1.2 }));
      C.add(w.Q(-1.2, 13), "rack", { foot: 1.0 });
      C.add(C.wq("river", w.Q(-1, 4), 1.2), "punt", { wet: "water", foot: 0.5, dir: w.p, shadow: 0.4 });
      C.add(C.wq("river", w.Q(-1, 14), 1.2), "punt", { wet: "water", foot: 0.5, dir: w.p, shadow: 0.4 });
      C.add(w.Q(-1.0, 2.5), "lamp", { foot: 0.4 });
      C.patch("trod", { cx: w.Q(-2.5, 9)[0], cy: w.Q(-2.5, 9)[1], ra: 7, rb: 3.2, ang: Math.atan2(w.p[1], w.p[0]) });
      C.claim({ x: w.Q(-3, 9)[0], y: w.Q(-3, 9)[1], r: 9, noTrees: true });
    }
    // the crosses: along the road's verge, both sides by turns, out to the east; a lych-post at the start
    for (let k = 0; k < 9; k++) {
      const a = 7 + k * 3.4 + h2(k, 1, C.seed) * 1.2, b = (k & 1 ? 1 : -1) * (2.5 + h2(k, 2, C.seed) * 0.8);
      C.add(C.P(a, b), k % 3 === 2 ? "crossS" : "cross", { foot: 0.35, lean: (h2(k, 3, C.seed) - 0.5) * 2.4, shadow: 0.7, sideRoad: true });
    }
  },
  // ---- saltgrave: salt pans by the Saltgrave Pool, a boiling house and its smoke ----
  saltgrave(C, W) {
    const w = seek(W, C.x, C.y, "lake", 34); if (!w) return;
    // the pans: a block of 3 x 2 shallow pans on the pool's landward side, square to the shore, a bund round each
    const c = w.Q(-4.6, -7.5), ang = Math.atan2(w.p[1], w.p[0]);
    C.patch("pans", { cx: c[0], cy: c[1], ux: w.p[0], uy: w.p[1], nu: 3, nv: 2, cw: 3.4, ch: 2.8, ra: 8, rb: 8 });
    C.claim({ x: c[0], y: c[1], r: 8, noTrees: true });
    const bh = w.Q(-11.5, -4);
    C.add(bh, "boil", { foot: 1.4 });
    C.add([bh[0] + 0.6, bh[1] - 0.2], "smoke", { foot: 0.1, shadow: 0, dz: 3 });
    C.add(w.Q(-9.5, -13), "rick", { foot: 0.7, salt: true });
    C.add(w.Q(-9.8, -1.5), "rick", { foot: 0.7, salt: true });
    C.patch("trod", { cx: bh[0], cy: bh[1], ra: 4.5, rb: 3, ang });
    C.claim({ x: bh[0], y: bh[1], r: 5, noTrees: true });
  },
  // ---- hl2 the Sunken Causeway: the old stone causeway broken and half under the river beside the road; a toll post ----
  hl2(C, W) {
    const rv = seek(W, C.x + C.n[0] * 6, C.y + C.n[1] * 6, "river", 10) || seek(W, C.x, C.y, "river", 10);
    // the old line runs parallel to the march, 6.5 units to its north side, across the water
    const piers = [], line = [];
    for (let a = -15; a <= 15; a += 0.5) {
      const p = C.P(a, 6.5); line.push(p);
      if (Math.abs(a - Math.round(a / 2.5) * 2.5) < 0.01 && W.waterAt(p[0], p[1])) piers.push(p);
    }
    C.patch("piers", { pts: line, piers, w: 1.4 });
    // two broken arch stubs standing in the water, the rest fallen (piers alone)
    let n = 0;
    for (const p of piers) { if (n < 2 && h2(Math.round(p[0]), Math.round(p[1]), 41) > 0.35) { C.add(p, "stub", { wet: "water", foot: 0.7, k: n }); n++; } }
    if (!n && piers.length) C.add(piers[piers.length >> 1], "stub", { wet: "water", foot: 0.7, k: 0 });
    // the toll post on the dry bank by today's road: a hut and a raised bar
    for (const s of [1, -1]) {
      const t = C.P(9 * s, -3.4);
      if (W.landAt(t[0], t[1]) && !W.waterAt(t[0], t[1])) {
        C.add(t, "house", { look: { w: 6, d: 4, wh: 3, stilts: 0, roof: "reed", chim: true }, foot: 0.9 });
        C.add(C.P(7.2 * s, -2.2), "bar", { foot: 0.4, flipX: s < 0 });
        C.add(C.P(10.6 * s, -2.6), "lamp", { foot: 0.3 });
        C.patch("trod", { cx: t[0], cy: t[1], ra: 3.2, rb: 2.2, ang: Math.atan2(C.u[1], C.u[0]) });
        C.claim({ x: t[0], y: t[1], r: 3.5, noTrees: true });
        break;
      }
    }
    C.claim({ x: C.P(0, 6.5)[0], y: C.P(0, 6.5)[1], r: 11, noTrees: true });
  },
  // ---- bellmarsh: the fen's market town on the Bellwater ----
  bellmarsh(C, W, M) {
    const S = W.kit.settle;
    // the town fronts the march north-east of the bridge (settle.town on the march's own points)
    const st0 = C.P(13, 0), pts = S.followRoad(W, st0[0], st0[1], C.u[0], C.u[1], 40);
    const own = OWN + ":bellmarsh";
    if (pts.length > 4) {
      const mid = pts[pts.length >> 1];
      C.claim({ x: mid[0], y: mid[1], r: 26 });
      C.calls.push(() => S.town(W, M, { street: pts, style: "hollow", n: 30, owner: own, church: false, green: false, seed: 77 }));
    }
    // the church with its bell tower, standing back on the north side near the bridge-end; its yard
    const ch = C.P(6, 8.5);
    C.add(ch, "church", { foot: 2.0 });
    C.patch("yard", { pts: [C.P(1.5, 5), C.P(11, 5), C.P(11.5, 10), C.P(10, 12.5), C.P(1.5, 12.5)], cx: ch[0], cy: ch[1], soft: true });
    for (let g = 0; g < 5; g++) C.add(C.P(2.5 + g * 1.7, 5.9 + (g & 1) * 0.6), "grave", { foot: 0.25, shadow: 0.6 });
    C.claim({ pts: [C.P(0, 4.5), C.P(12.5, 4.5), C.P(12.5, 19), C.P(0, 19)], noTrees: true, own: "church" });   // its tower stands over the ground behind
    // the quay on the Bellwater: a timber edge along the bank on the town side, boats moored, a crane, warehouses
    let w = null;
    for (const [a, b] of [[24, 5], [28, 5], [20, 6], [32, 4]]) {
      const p = C.P(a, b), q = seek(W, p[0], p[1], "river", 16);
      if (q && !(W.bridges || []).some((g) => g.kind !== "causeway" && Math.hypot(g.x - q.E[0], g.y - q.E[1]) < 9)) { w = q; break; }
    }
    if (w) {
      const qp = []; for (let b = -6; b <= 6; b += 1) qp.push(w.Q(-0.4, b));
      C.patch("quay", { pts: qp, w: 0.9 });
      C.add(C.wq("river", w.Q(-1, -3), 1.0), "boat", { wet: "water", foot: 0.5, dir: w.p, shadow: 0.4 });
      C.add(C.wq("river", w.Q(-1, 3.5), 1.0), "punt", { wet: "water", foot: 0.5, dir: w.p, shadow: 0.4 });
      C.add(w.Q(-2.6, -2), "ware", { foot: 1.5 });
      C.add(w.Q(-2.4, 4), "ware", { foot: 1.5, alt: 1 });
      C.add(w.Q(-1.2, 0.8), "crane", { foot: 0.4 });
      C.claim({ x: w.Q(-2, 0)[0], y: w.Q(-2, 0)[1], r: 7, noTrees: true, own: "quay" });
    }
  },
  // ---- stillmere: a fishers' stilt hamlet on the shore, punts, net racks, eel traps ----
  stillmere(C, W) {
    const w = seek(W, C.x, C.y, "lake", 30); if (!w) return;
    [[-1.6, -13, 0], [-2.0, -8.5, 1], [-1.4, 7.5, 2], [-2.2, 12, 3], [-5.8, -11, 4]].forEach(([a, b, i]) =>
      C.add(w.Q(a, b), "house", { look: { w: 7 + (i % 2), d: 5, wh: 3, stilts: 3, roof: i === 3 ? "slate" : "reed", chim: i !== 1 }, foot: 1.1 }));
    C.add(w.Q(-3.8, 4), "rack", { foot: 1.0 });
    C.add(w.Q(-4.2, -4.5), "rack", { foot: 1.0, alt: 1 });
    for (const b of [-10.5, -6, 9.5, 14]) C.add(C.wq("lake", w.Q(-1, b), 1.4 + h2(b, 1, 3)), "punt", { wet: "water", foot: 0.5, dir: w.p, shadow: 0.4 });
    for (const b of [-15, 4.5, 16]) C.add(C.wq("lake", w.Q(-1, b), 3.2), "trap", { wet: "water", foot: 0.3, shadow: 0.5 });
    C.patch("trod", { cx: w.Q(-2.5, 0)[0], cy: w.Q(-2.5, 0)[1], ra: 15, rb: 2.4, ang: Math.atan2(w.p[1], w.p[0]) });
    C.claim({ x: w.Q(-3, -1)[0], y: w.Q(-3, -1)[1], r: 16, noTrees: true });
  },
  // ---- lanternfen: a boardwalk across the carr with lanterns on poles, the lantern-keeper's hut ----
  lanternfen(C, W) {
    // the walk leaves the march east of the ford and runs north into the carr, bending; the hut at its end
    const pts = [];
    for (let s = 0; s <= 20; s += 1) { const b = 3 + s, a = 4 + Math.sin(s * 0.28) * 2.6 + s * 0.15; pts.push(C.P(a, b)); }
    C.patch("walk", { pts, w: 0.55 });
    for (let s = 2; s <= 18; s += 4) {
      const i = s, p = pts[i], q = pts[i + 1], d = unit(q[0] - p[0], q[1] - p[1]), side = (s / 4) & 1 ? 1 : -1;
      C.add([p[0] - d[1] * side * 1.25, p[1] + d[0] * side * 1.25], "lamp", { foot: 0.25, tall: 1 });
    }
    const e = pts[pts.length - 1];
    C.add([e[0] + C.u[0] * 2.4 + C.n[0] * 0.6, e[1] + C.u[1] * 2.4 + C.n[1] * 0.6], "house", { look: { w: 7, d: 5, wh: 3, stilts: 3, roof: "reed", chim: true }, foot: 1.0 });
    C.add([e[0] - C.u[0] * 2.2, e[1] - C.u[1] * 2.2], "lamp", { foot: 0.25, tall: 1 });
    for (const p of pts) C.claim({ x: p[0], y: p[1], r: 1.6, noTrees: true });
    C.claim({ x: e[0] + C.u[0] * 2, y: e[1] + C.u[1] * 2, r: 4, noTrees: true });
  },
  // ---- abbeymere: an abbey's ruined arcade standing in the mere's edge, a few graves ----
  abbeymere(C, W) {
    const w = seek(W, C.x, C.y, "lake", 30); if (!w) return;
    // the arcade runs along the shore, its foot just in the water, beside the jetty
    C.add(C.wq("lake", w.Q(-1, -9), 1.4), "arcade", { wet: "water", foot: 1.0, n: 5 });
    const gy = w.Q(-4.5, -9);
    for (let g = 0; g < 7; g++) C.add(w.Q(-3 - (g % 3) * 1.4, -12.5 + (g >> 1) * 2.1 + (g & 1) * 0.7), "grave", { foot: 0.25, shadow: 0.6 });
    C.add(w.Q(-7.2, -6.8), "crossS", { foot: 0.35, lean: 0.8 });
    C.patch("yard", { pts: [w.Q(-1.5, -14), w.Q(-1.5, -5), w.Q(-6, -4.5), w.Q(-8.5, -8), w.Q(-8, -14)], cx: gy[0], cy: gy[1], soft: true });
    C.claim({ x: gy[0], y: gy[1], r: 8, noTrees: true });
  },
  // ---- drownholm: a drowned village, roofs and a church tower out of a flooded patch by the river ----
  drownholm(C, W) {
    // the flood: on the land beside a channel, 9-16 units off the stop, north first, clear of the march
    let best = null;
    for (let a = 0; a < 24; a++) for (const d of [10, 13, 16]) {
      const ang = (a / 24) * Math.PI * 2, x = C.x + Math.cos(ang) * d, y = C.y + Math.sin(ang) * d;
      if (!W.landAt(x, y) || W.waterAt(x, y)) continue;
      const q = W.roadIx.near(x, y, 12); if (q && q.d < 8) continue;
      const w = seek(W, x, y, "river", 6, 16); if (!w) continue;
      let wet = 0; for (let k = 0; k < 12; k++) { const b2 = (k / 12) * Math.PI * 2, qx = x - w.u[0] * 4 + Math.cos(b2) * 6, qy = y - w.u[1] * 4 + Math.sin(b2) * 4; if (W.waterAt(qx, qy) || !W.landAt(qx, qy)) wet++; }
      if (wet > 2) continue;
      const sc = w.d + (y > C.y ? 4 : 0) + d * 0.1;
      if (!best || sc < best.sc) best = { sc, x, y, w };
    }
    if (!best) return;
    const w = best.w, c = w.Q(-4.2, 0), ang = Math.atan2(w.p[1], w.p[0]);
    C.patch("flood", { cx: c[0] + w.u[0] * 0.8, cy: c[1] + w.u[1] * 0.8, ra: 7.5, rb: 4.6, ang });
    C.add(w.Q(-4.0, -3.4), "droof", { foot: 0.6, k: 0, flood: true, shadow: 0.3 });
    C.add(w.Q(-5.8, 2.6), "droof", { foot: 0.6, k: 1, flood: true, shadow: 0.3 });
    C.add(w.Q(-2.6, 4.8), "droof", { foot: 0.6, k: 2, flood: true, shadow: 0.3 });
    C.add(w.Q(-3.2, 0.4), "dtower", { foot: 0.6, flood: true, shadow: 0.5 });
    C.add(w.Q(-9.6, -1.5), "house", { look: { w: 7, d: 5, wh: 3, stilts: 3, roof: "reed", chim: true }, foot: 1.0 });
    C.add(w.Q(-9.0, 4.6), "punt", { foot: 0.5, dir: w.p, shadow: 0.4, beached: 1 });
    C.claim({ x: c[0], y: c[1], r: 10, noTrees: true });
  },
  // ---- barrowdowns: a low heath rise, a broken watchtower, a shepherd's fold with its sheep (no mounds, no stones) ----
  barrowdowns(C) {
    const c = C.P(-3, 10);
    C.patch("heath", { cx: c[0], cy: c[1], ra: 12, rb: 6.5, ang: Math.atan2(C.u[1], C.u[0]) + 0.2 });
    C.add(C.P(-5, 11.5), "btower", { foot: 1.2, r: 3, h: 19 });
    C.add(C.P(-6.6, 13.5), "rubble", { foot: 0.6, shadow: 0.5 });
    const f = C.P(4.5, 9.5);
    C.add(f, "fold", { foot: 1.6 });
    for (let s = 0; s < 6; s++) C.add(C.P(1 + s * 1.6 + h2(s, 1, 9) * 1.5, 12 + h2(s, 2, 9) * 3.5 - (s & 1) * 2.5), "sheep", { foot: 0.2, shadow: 0.4, k: s });
    C.claim({ x: c[0], y: c[1], r: 13, noTrees: true });
  },
  // ---- hl4 the Cairnfields: a ruined farmstead, tumbled field walls on stony ground, a footbridge ----
  hl4(C, W) {
    // the farm on the side away from the Cairn Water
    const sgn = -1, f = C.P(-2, 9 * sgn), ang = Math.atan2(C.u[1], C.u[0]);
    C.patch("stony", { cx: f[0], cy: f[1], ra: 13, rb: 9, ang });
    C.add(f, "shell", { foot: 1.3, w: 10, wh: 4, k: 0 });
    C.add(C.P(3.5, 7.2 * sgn), "shell", { foot: 1.0, w: 7, wh: 3, k: 1 });
    C.add(C.P(-6.5, 6.5 * sgn), "rubble", { foot: 0.6, shadow: 0.5 });
    C.add(C.P(-1, 5.5 * sgn), "deadtree", { foot: 0.3, k: 1 });
    // the old field walls: broken lines meeting at right angles round the farm
    const L = (a0, b0, a1, b1) => [C.P(a0, b0 * sgn), C.P(a1, b1 * sgn)];
    C.patch("walls", { lines: [L(-14, 4.5, -4, 4.5), L(1, 4.5, 12, 4.5), L(-14, 4.5, -14, 17), L(12, 4.5, 12, 16), L(-8, 14, 6, 14.5), L(-1, 14.4, -1, 20), L(12, 16, 17, 16)],
      cx: f[0], cy: f[1], ra: 14, w: 0.4 });
    C.claim({ x: f[0], y: f[1], r: 14, noTrees: true });
    // the footbridge over the Cairn Water upstream of the march's bridge
    for (const a of [-14, 14, -18, 18]) {
      const p = C.P(a, -2 * sgn), w = seek(W, p[0], p[1], "river", 12);
      if (!w || w.d < 0.5) continue;
      const fl = flowAt(W, w.X[0], w.X[1]); if (!fl) continue;
      // across the flow: walk from E across to the far bank
      const ax = -fl.f[1], ay = fl.f[0], s = ax * w.u[0] + ay * w.u[1] < 0 ? -1 : 1, dx = ax * s, dy = ay * s;
      let far = null; for (let t = 0.5; t < 12; t += 0.25) { const x = w.E[0] + dx * t, y = w.E[1] + dy * t; if (!W.waterAt(x, y) && W.landAt(x, y)) { far = t; break; } }
      if (!far || far > 9) continue;
      const m = [w.E[0] + dx * far / 2, w.E[1] + dy * far / 2];
      C.add(m, "fbridge", { wet: "any", foot: 0.3, span: far + 1.6, dir: [dx, dy], shadow: 0.6 });
      C.claim({ x: m[0], y: m[1], r: far / 2 + 2, noTrees: true });
      break;
    }
  },
  // ---- reedmaze: reed-cutters' huts, stacked reed, a maze of cut channels in the reeds running into the mere ----
  reedmaze(C, W) {
    const w = seek(W, C.x, C.y, "lake", 30); if (!w) return;
    // the reed bed on the shore beside the jetty, its channels opening into the mere
    const c = w.Q(-3.5, 10), lines = [];
    lines.push([w.Q(2.2, 7), w.Q(-1, 7.5), w.Q(-3, 9.5), w.Q(-5.5, 9.2), w.Q(-7, 11)]);
    lines.push([w.Q(2.2, 13), w.Q(-0.5, 12.2), w.Q(-3, 9.5)]);
    lines.push([w.Q(-1, 7.5), w.Q(-2.5, 5.5), w.Q(-4.8, 5.2)]);
    lines.push([w.Q(-5.5, 9.2), w.Q(-6.2, 14), w.Q(-4.2, 15.5)]);
    C.patch("reeds", { lines, cx: c[0], cy: c[1], ra: 8.5, rb: 5.2, ang: Math.atan2(w.p[1], w.p[0]) });
    C.add(w.Q(-10, 7), "hut", { foot: 0.9 });
    C.add(w.Q(-10.5, 13), "hut", { foot: 0.9, alt: 1 });
    for (const [a, b] of [[-8.5, 10], [-11.5, 10.2], [-12.4, 15.5], [-8.2, 4.5], [-9.3, 16.5]]) C.add(w.Q(a, b), "stack", { foot: 0.5, shadow: 0.7 });
    C.add(C.wq("lake", w.Q(-1, 4.2), 1.0), "punt", { wet: "water", foot: 0.5, dir: w.p, shadow: 0.4, reed: 1 });
    C.claim({ x: c[0] - w.u[0] * 3, y: c[1] - w.u[1] * 3, r: 12, noTrees: true });
  },
  // ---- lichgate: a roofless chapel, its lych-gate, a walled graveyard ----
  lichgate(C) {
    const A = [C.P(3, 4.4), C.P(17, 4.2), C.P(18, 10), C.P(17, 15.6), C.P(9, 16.4), C.P(3.4, 15.2)];
    C.patch("yard", { pts: A, cx: C.P(10, 10)[0], cy: C.P(10, 10)[1] });
    C.add(C.P(11, 11.8), "chapel", { foot: 2.2 });
    C.add(C.P(6.8, 4.0), "lych", { foot: 0.7 });
    for (let g = 0; g < 11; g++) {
      const a = 4.4 + (g % 4) * 1.5 + h2(g, 1, 5) * 0.6, b = 6 + (g >> 2) * 2.6 + h2(g, 2, 5) * 0.6;
      if (a > 5.4 && a < 8.2 && b < 7.5) continue;
      C.add(C.P(a, b), "grave", { foot: 0.25, shadow: 0.6 });
    }
    C.add(C.P(16, 6.2), "deadtree", { foot: 0.3, k: 0 });
        C.items.push({ x: C.P(2, 10)[0], y: C.P(2, 10)[1], place: "lichgate", mk: "yardwall", native: true, pts: [C.P(8.4, 4.3), C.P(17, 4.2), C.P(18, 10), C.P(17, 15.6), C.P(9, 16.4), C.P(3.4, 15.2), C.P(3, 4.4), C.P(5.2, 4.35)] });
    C.claim({ pts: [C.P(2, 3.4), C.P(18.5, 3.4), C.P(19.4, 10), C.P(18.2, 17), C.P(2, 17)], noTrees: true });
  },
  // ---- deadweir: the weir across the Sallow by the Weir Pool, a sluice, a mill ruin with its broken wheel ----
  deadweir(C, W) {
    // the river point nearest the Weir Pool, off the march's bridge
    let best = null;
    for (let a = 0; a < 40; a++) for (let d = 4; d <= 20; d += 1) {
      const ang = (a / 40) * Math.PI * 2, x = C.x + Math.cos(ang) * d, y = C.y + Math.sin(ang) * d;
      if (W.waterAt(x, y) !== "river") continue;
      if ((W.bridges || []).some((b) => Math.hypot(b.x - x, b.y - y) < 7 && b.kind !== "causeway") || W.roadIx.near(x, y, 6)?.d < 4) continue;
      const fl = flowAt(W, x, y); if (!fl) continue;
      const dl = Math.hypot(x - 935, y - 1202), sc = dl;
      if (!best || sc < best.sc) best = { sc, x, y, fl };
    }
    if (!best) return;
    const f = best.fl.f, ax = -f[1], ay = f[0];
    // the sill across the river: from bank to bank
    const bank = (s) => { for (let t = 0; t < 10; t += 0.25) { const x = best.x + ax * s * t, y = best.y + ay * s * t; if (W.waterAt(x, y) !== "river") return [x + ax * s * 0.6, y + ay * s * 0.6]; } return [best.x + ax * s * 4, best.y + ay * s * 4]; };
    const A = bank(1), B = bank(-1);
    C.patch("weir", { late: true, ax: A[0], ay: A[1], bx: B[0], by: B[1], fx: f[0], fy: f[1], cx: best.x, cy: best.y, ra: 6 });
    // the mill on the bank at the sill's north end, the sluice gate by it, the wheel fallen in the race
    const N = A[1] < B[1] ? A : B, s = N === A ? 1 : -1, out = [ax * s, ay * s];
    const mill = [N[0] + out[0] * 3 - f[0] * 1.5, N[1] + out[1] * 3 - f[1] * 1.5];
    C.add(mill, "shell", { foot: 1.3, w: 11, wh: 5, k: 2 });
    C.add([N[0] - out[0] * 1.0 + f[0] * 3.2, N[1] - out[1] * 1.0 + f[1] * 3.2], "wheel", { wet: "any", foot: 0.5 });
    C.add([N[0] + out[0] * 0.6 - f[0] * 0.3, N[1] + out[1] * 0.6 - f[1] * 0.3], "sluice", { wet: "any", foot: 0.4 });
    C.add([mill[0] + out[0] * 2.5 + f[0] * 3, mill[1] + out[1] * 2.5 + f[1] * 3], "deadtree", { foot: 0.3, k: 2 });
    C.claim({ x: best.x, y: best.y, r: 8, noTrees: true });
    C.claim({ x: mill[0], y: mill[1], r: 4.5, noTrees: true });
  },
  // ---- Saltmouth: the fen's harbour town on the coast ----
  saltmouth(C, W, M) {
    const S = W.kit.settle, w = seek(W, C.x, C.y, "sea", 40);
    if (!w) return;
    // the street runs inland from the harbour, square to the shore
    const s0 = w.Q(-4, 0), ang = Math.atan2(-w.u[1], -w.u[0]);
    C.claim({ x: w.Q(-16, 0)[0], y: w.Q(-16, 0)[1], r: 24 });
    C.calls.push(() => S.town(W, M, { x: s0[0], y: s0[1], ang, len: 34, style: "hollow", n: 26, owner: OWN + ":saltmouth", church: true, green: false, seed: 151 }));
    // the quays along the shore either side of the street's end, warehouses behind them, boats at them
    const qp = []; for (let b = -11; b <= 11; b += 1) { const p = w.Q(0, b), e = seek(W, p[0] - w.u[0] * 4, p[1] - w.u[1] * 4, "sea", 9, 16); qp.push(e ? [e.E[0] + e.u[0] * 0.3, e.E[1] + e.u[1] * 0.3] : p); }
    C.patch("quay", { pts: qp, w: 1.2 });
    for (const [b, alt] of [[-8, 0], [-4.5, 1], [5, 0], [8.5, 1]]) C.add(w.Q(-3.0, b), "ware", { foot: 1.5, alt });
    for (const b of [-9.5, -3, 2.5, 9]) C.add(C.wq("sea", w.Q(-1, b), 2.2), "boat", { wet: "water", foot: 0.5, dir: w.p, shadow: 0.4 });
    C.add(C.wq("sea", w.Q(-1, -6), 6), "ship", { wet: "water", foot: 0.8, shadow: 0.4 });
    C.add(w.Q(-1.4, 1.6), "crane", { foot: 0.4 });
    C.add(w.Q(-1.4, -11.5), "crane", { foot: 0.4 });
    // the harbour light on the nearest point that stands out into the sea
    let hp = null, hs = -1;
    for (let a = 0; a < 32; a++) for (const d of [10, 14, 18, 22]) {
      const ang2 = (a / 32) * Math.PI * 2, x = C.x + Math.cos(ang2) * d, y = C.y + Math.sin(ang2) * d;
      if (!W.landAt(x, y) || W.waterAt(x, y)) continue;
      let sea = 0; for (let k = 0; k < 12; k++) { const b2 = (k / 12) * Math.PI * 2; if (!W.landAt(x + Math.cos(b2) * 4, y + Math.sin(b2) * 4)) sea++; }
      if (sea > hs) { hs = sea; hp = [x, y]; }
    }
    if (hp) { C.add(hp, "light", { foot: 0.9 }); C.claim({ x: hp[0], y: hp[1], r: 3, noTrees: true, own: "light" }); }
    C.claim({ x: w.Q(-1.5, 0)[0], y: w.Q(-1.5, 0)[1], r: 12, noTrees: true, own: "quay" });
  },
  // ---- Mourn Abbey: a great ruined abbey on its ness ----
  mourn(C, W) {
    // the abbey's long axis east-west; built from several sprites (each well under 140 px)
    let c = [C.x, C.y];
    if (!W.landAt(c[0], c[1]) || W.waterAt(c[0], c[1])) { const w = seek(W, C.x, C.y, "any", 10); if (w) c = w.Q(-6, 0); }
    const P = (a, b) => [c[0] + a, c[1] + b];
    C.patch("yard", { pts: [P(-16, -6), P(-4, -8), P(14, -7), P(16, 3), P(13, 9), P(-6, 10), P(-15, 8)], cx: c[0], cy: c[1], soft: true });
    C.add(P(-11, -1.5), "btower", { foot: 1.6, r: 4, h: 22 });            // the west tower, broken
    C.add(P(-2, -3.4), "nave", { foot: 1.4, k: 0 });                     // the nave's north wall (behind)
    C.add(P(-1, 2.2), "arcade", { foot: 1.4, n: 5 });                    // the south arcade (in front)
    C.add(P(8, -1.2), "btower", { foot: 1.4, r: 3, h: 15, k: 1 });       // the crossing, a stump
    C.add(P(11.5, 1.8), "shell", { foot: 1.3, w: 9, wh: 6, k: 3 });      // the chapter house
    C.add(P(-13, 4.5), "rubble", { foot: 0.6, shadow: 0.5 });
    for (let g = 0; g < 9; g++) C.add(P(-8 + g * 2.1 + h2(g, 1, 8), 6 + (g & 1) * 1.4), g % 4 === 1 ? "crossS" : "grave", { foot: 0.25, shadow: 0.6, lean: (h2(g, 2, 8) - 0.5) * 2 });
    C.claim({ pts: [P(-17, -8), P(16, -8), P(17, 10), P(-17, 10.5)], noTrees: true });
  },
};

// ============================================================ outposts in the empty fen (the kit's, dirtied)
const OUTPOST_AT = [[1412, 1318, "watch"], [1300, 1170, "fort"], [1095, 1245, "watch"], [872, 1242, "fort"], [1190, 1250, "watch"], [705, 1300, "watch"], [1430, 1180, "fort"], [962, 1232, "watch"]];
function outposts(W, M, H) {
  let n = 0;
  for (const [x, y, kind] of OUTPOST_AT) {
    if (n >= 3) break;
    if (W.regionAt(x, y) !== 2 || !W.landAt(x, y) || W.waterAt(x, y)) continue;
    if (W.stops.some((s) => Math.hypot(s.x - x, s.y - y) < (s.seat ? 45 : 24))) continue;
    if (W.roadIx.near(x, y, 10)?.d < 7) continue;
    if (M.claimedBy(W, x, y)) continue;
    let wet = false; for (let a = 0; a < 8 && !wet; a++) { const b = (a / 8) * Math.PI * 2; if (W.waterAt(x + Math.cos(b) * 7, y + Math.sin(b) * 7) || !W.landAt(x + Math.cos(b) * 7, y + Math.sin(b) * 7)) wet = true; }
    if (wet) continue;
    M.claim(W, { x, y, r: 9, noTrees: true }, OWN + ":outpost" + n);
    const id = `${OWN}:outpost:${x},${y}`;
    H.items.push({ x, y, place: "outpost", mk: "outpost", native: true, kind, id, ang: (h2(x, y, 3) - 0.5) * 0.6, seed: n + 3 });
    H.patches.push({ k: "trod", cx: x, cy: y + 1, ra: kind === "fort" ? 8 : 4, rb: kind === "fort" ? 5.5 : 3, ang: 0.1, box: [x - 10, y - 9, x + 10, y + 10] });
    n++;
  }
}

// ============================================================ settling the items (once, when the ways are final)
const TINY = new Set(["grave", "sheep", "trap", "cross", "crossS", "lamp", "rick", "smoke", "rubble", "stack"]);
const NUDGE = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4], [-1.4, -1.4], [2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2], [3, 1], [-3, 1], [3, -1], [-3, -1]];
const WETNUDGE = [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8], [1.6, 0], [-1.6, 0]];
function settleItems(W, H) {
  if (H.out && H.at === W.ways.length) return H.out;
  const WM = W.kit.sites, M = H.M, onWay = (x, y, p) => (M ? M.onWay(W, x, y, p) : false);
  const out = [], placed = []; H.dropped = [];
  for (const it0 of H.items) {
    if (it0.native) {
      const it = { ...it0 };
      it.make = (Q) => {
        const key = `${Q.px}:${sunLeft(Q.sun) ? 1 : 0}`; it._mk ||= {};
        if (!it._mk[key]) {
          let items = [];
          if (it.mk === "outpost") items = WM.outpost("hollow", { W, px: Q.px, sun: Q.sun, x: it.x, y: it.y, kind: it.kind, ang: it.ang, seed: it.seed, id: it.id });
          else if (it.mk === "yardwall") items = WM.wallRun(it.pts, "hollow", { W, px: Q.px, sun: Q.sun, h: 3, thick: 0.5, towers: false, gates: false, breaches: [[6, 8.5]], seed: 7, id: `${OWN}:lichgate:wall`, key: `${OWN}:yardwall` });
          const kk = (p) => (p.native ? 4 / Q.px : 1);
          it._mk[key] = items.filter((p) => p.s && !onWay(p.x, p.y, (p.foot || 0.8)) && !WM.hidesStop(W, p.x, p.y, p.s.h * kk(p), p.s.w * kk(p)));
        }
        return it._mk[key];
      };
      out.push(it); continue;
    }
    const s0 = make(it0, true, null); if (!s0) continue;
    const hp = s0.h, wp = s0.w, list = it0.wet ? WETNUDGE : NUDGE;
    let at = null;
    for (const [dx, dy] of list) {
      const x = it0.x + dx, y = it0.y + dy;
      if (it0.wet === "water") { if (!W.waterAt(x, y) && W.landAt(x, y)) continue; }
      else if (it0.wet !== "any") { if (!W.landAt(x, y) || W.waterAt(x, y)) continue; }
      if (onWay(x, y, (it0.foot || 0.8) + 0.25)) continue;
      if (WM.hidesStop(W, x, y, hp, wp)) continue;
      const hw = Math.max(0.5, wp / 8), dp = Math.max(0.6, Math.min(2.2, it0.foot));
      // apart on the ground, and never standing behind a taller thing that would hide it (or hiding one itself)
      if (!it0.wet && placed.some((p) => Math.abs(p[0] - x) < (p[2] + hw) * 0.85 && (Math.abs(p[1] - y) < p[3] + dp || (y < p[1] && p[1] - y < p[4] / 4 * 0.7) || (y > p[1] && y - p[1] < hp / 4 * 0.7)))) continue;
      at = [x, y]; break;
    }
    if (!at) { (H.dropped ||= []).push(it0.place + ":" + it0.mk + "@" + it0.x.toFixed(1) + "," + it0.y.toFixed(1)); continue; }
    if (!it0.wet) placed.push([at[0], at[1], Math.max(0.5, wp / 8), Math.max(0.6, Math.min(2.2, it0.foot)), hp]);
    out.push({ ...it0, x: at[0], y: at[1] });
  }
  H.out = out; H.at = W.ways.length;
  return out;
}

// ============================================================ the ground layer (inside the claims only)
function groundLayer(S, W, late = false) {
  const H = W.hse; if (!H) return;
  const { px, gw, gh, x0, y0, north } = S, L2 = S.sun.L[2];
  const xL = S.xs(0), xR = S.xs(gw - 1), yT = S.ys(0), yB = S.ys(gh - 1);
  for (const p of H.patches) {
    const b = p.box; if (b[2] < xL || b[0] > xR || b[3] < yT || b[1] > yB) continue;
    const i0 = Math.max(0, Math.floor((b[0] - x0) * px) - 1), i1 = Math.min(gw - 1, Math.ceil((b[2] - x0) * px) + 2);
    const j0 = Math.max(0, Math.floor((b[1] - y0) * px + north) - 1), j1 = Math.min(gh - 1, Math.ceil((b[3] - y0) * px + north) + 3);
    if (!!p.late !== late) continue;
    const P = PAINT[p.k]; if (!P) continue;
    for (let j = j0; j <= j1; j++) {
      const y = S.ys(j), ay = S.AY + j - 1;
      for (let i = i0; i <= i1; i++) {
        const x = S.xs(i); if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
        const k = j * gw + i, ax = S.AX + i - 1;
        const lt = S.light[k] - L2, li = S.shade[k] || lt < -0.08 ? -1 : lt > 0.06 ? 1 : 0;
        const c = P(p, S, k, x, y, ax, ay, li, W);
        if (c) { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; S.noTree[k] = 1; }
      }
    }
  }
}
const cur = (S, k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
const nearWay = (S, k, pad) => S.road[k] < 1.6 + pad || S.way[k] < 0.9 + pad;
// an ellipse metric with a ragged noisy edge: < 1 inside
const ell = (p, x, y, s = 0) => {
  const c = Math.cos(p.ang || 0), sn = Math.sin(p.ang || 0), dx = x - p.cx, dy = y - p.cy, u = dx * c + dy * sn, v = -dx * sn + dy * c;
  return Math.hypot(u / p.ra, v / p.rb) + (vn(x * 0.6, y * 0.6, 601 + s) - 0.5) * 0.32 + (vn(x * 1.7, y * 1.7, 607 + s) - 0.5) * 0.12;
};
const edgeDither = (F, ax, ay, f0 = 0.82) => F < f0 || (F < 1 && bay(ax, ay) > (F - f0) / (1 - f0));
const PAINT = {
  trod(p, S, k, x, y, ax, ay, li) {
    if (S.kind[k] !== 0 || nearWay(S, k, 0)) return null;
    const F = ell(p, x, y); if (!edgeDither(F, ax, ay, 0.7)) return null;
    return F < 0.55 && vn(x * 0.9, y * 0.9, 611) > 0.62 ? MUD[1 + li] : mix(cur(S, k), MUD[2 + li], F < 0.7 ? 0.85 : 0.55);
  },
  heath(p, S, k, x, y, ax, ay, li) {
    if (S.kind[k] !== 0 || nearWay(S, k, 0)) return null;
    const F = ell(p, x, y, 3); if (!edgeDither(F, ax, ay, 0.6)) return null;
    const v2 = vn(x * 1.3, y * 1.3, 623), crest = 1 - F;                       // the rise: lighter toward its crest
    if (h2(ax >> 1, ay >> 1, 625) > 0.93 - crest * 0.04) return HEATH[2 + (li > 0 ? 1 : 0)];
    const base = mix(cur(S, k), rp(OCHRE, 0.45 + crest * 0.3 + li * 0.15 + (v2 - 0.5) * 0.15), F < 0.75 ? 0.55 : 0.3);
    return base;
  },
  stony(p, S, k, x, y, ax, ay, li) {
    if (S.kind[k] !== 0 || nearWay(S, k, 0)) return null;
    const F = ell(p, x, y, 5); if (F > 1) return null;
    const h = h2(ax >> 1, ay >> 1, 631);
    if (h > 0.9 - (1 - F) * 0.06) return ((ax & 1) === 0 && (ay & 1) === 0) ? ST[5 + (li > 0 ? 1 : 0)] : ST[2 + li];
    if (!edgeDither(F, ax, ay, 0.5)) return null;
    return mix(cur(S, k), MUD[3 + li], 0.28 * (1 - F));
  },
  walls(p, S, k, x, y, ax, ay, li) {
    if (S.kind[k] !== 0 || nearWay(S, k, 0.2)) return null;
    let d = 9; for (const l of p.lines) d = Math.min(d, lineD(l, x, y));
    if (d > p.w + 0.3) return null;
    if (vn(x * 0.45, y * 0.45, 641) < 0.3) return null;                      // tumbled: gaps along it
    if (d > p.w) return mix(cur(S, k), MUD[1], 0.45);                         // its shadowed foot
    const s = h2(ax, ay, 643);
    return s > 0.55 ? ST[4 + (li > 0 ? 1 : 0)] : s > 0.2 ? ST[3] : MOSS[2];
  },
  pans(p, S, k, x, y, ax, ay, li) {
    if (S.kind[k] !== 0 || nearWay(S, k, 0.3)) return null;
    const dx = x - p.cx, dy = y - p.cy, u = dx * p.ux + dy * p.uy, v = -dx * p.uy + dy * p.ux;
    const U = p.nu * p.cw / 2, V = p.nv * p.ch / 2; if (Math.abs(u) > U + 0.5 || Math.abs(v) > V + 0.5) return null;
    if (Math.abs(u) > U || Math.abs(v) > V) return MUD[1 + li];                // the outer bund's foot
    const cu = Math.floor((u + U) / p.cw), cv = Math.floor((v + V) / p.ch), fu = (u + U) - cu * p.cw, fv = (v + V) - cv * p.ch;
    const bund = fu < 0.35 || fv < 0.35 || fu > p.cw - 0.35 || fv > p.ch - 0.35;
    if (bund) return fv < 0.35 && fu >= 0.35 ? MUD[3 + (li > 0 ? 1 : 0)] : MUD[2 + li];
    const stage = h2(cu, cv, 651 + p.cx);                                     // each pan at its own stage: brine .. crust
    const g = vn(x * 2.4, y * 2.4, 653);
    if (stage < 0.62) return BRINE[1 + (fv < 0.6 ? 1 : 0) + (li > 0 && g > 0.6 ? 1 : 0)];
    return stage < 0.88 ? (g > 0.55 ? SALT[1 + (li > 0 ? 1 : 0)] : BRINE[2]) : SALT[2 + (g > 0.6 && li >= 0 ? 1 : 0) - (li < 0 ? 1 : 0)];
  },
  yard(p, S, k, x, y, ax, ay, li) {
    if (S.kind[k] !== 0 || nearWay(S, k, 0)) return null;
    if (!inPoly(p.pts, x, y)) return null;
    let e = 9; for (let q = 0; q < p.pts.length; q++) { const A = p.pts[q], B = p.pts[(q + 1) % p.pts.length]; e = Math.min(e, segD(x, y, A[0], A[1], B[0], B[1])); }
    if (p.soft && bay(ax, ay) > e / 1.6) return null;
    const v = vn(x * 1.1, y * 1.1, 661);
    return v > 0.7 ? SEDGE[1 + li] : mix(cur(S, k), SEDGE[2 + li], p.soft ? 0.4 : 0.6);
  },
  piers(p, S, k, x, y, ax, ay, li) {
    if (S.kind[k] === 0) {                                                    // the old embankment on the banks, tumbled
      if (nearWay(S, k, 0.3)) return null;
      const d = lineD(p.pts, x, y); if (d > 1.0 || vn(x * 0.5, y * 0.5, 667) < 0.3) return null;
      if (d > 0.7) return mix(cur(S, k), MUD[1], 0.5);
      return h2(ax, ay, 669) > 0.75 ? MOSS[2] : ST[(d < 0.3 ? 4 : 3) + (li > 0 ? 1 : 0)];
    }
    for (const q of p.piers) if (Math.abs(x - q[0]) < 1.0 && Math.abs(y - q[1]) < 0.7) return y < q[1] - 0.3 ? ST[4 + (li > 0 ? 1 : 0)] : ST[2];
    const d = lineD(p.pts, x, y); if (d > 0.75) return null;
    // the sunken deck: a paler stone shadow under the water, broken
    if (vn(x * 0.8, y * 0.8, 671) < 0.35) return null;
    return mix(cur(S, k), ST[3], d < 0.45 ? 0.38 : 0.2);
  },
  quay(p, S, k, x, y, ax, ay, li) {
    if (nearWay(S, k, -0.4)) return null;
    const d = lineD(p.pts, x, y); if (d > p.w) return null;
    const edge = d > p.w - 0.3;
    if (S.kind[k] !== 0) return edge ? TB[1] : ((ax + (ay >> 1)) & 3) === 0 ? TB[1] : TB[3 + (li > 0 ? 1 : 0)];
    return edge ? TB[2] : ((ay & 1) ? TB[3] : TB[4]);
  },
  walk(p, S, k, x, y, ax, ay, li) {
    if (nearWay(S, k, -0.6)) return null;
    const d = lineD(p.pts, x, y); if (d > p.w + 0.35) return null;
    if (d > p.w) return S.kind[k] !== 0 ? FENW[1] : mix(cur(S, k), MUD[0], 0.5);   // the dark edge of the walk
    const t = Math.floor((x + y) * 1.6);
    return (t & 3) === 0 ? TB[2] : (t & 1) ? BONE[1 + (li > 0 ? 1 : 0)] : TB[5];
  },
  flood(p, S, k, x, y, ax, ay, li) {
    if (S.kind[k] !== 0 || nearWay(S, k, 0.4)) return null;
    const F = ell(p, x, y, 7); if (F > 1.08) return null;
    if (F > 0.9) return F < 0.97 ? PALE : MUD[1 + li];                        // the pale edge line, the wet mud round it
    const tuft = h2(ax >> 1, ay, 681) > 0.93 && F > 0.6;
    if (tuft) return REEDR[3 + (li > 0 ? 1 : 0)];
    const rip = (Math.floor(y * 3 + vn(x * 0.5, y * 0.5, 683) * 3) & 3) === 0 && bay(ax, ay) > 0.6;
    return rip ? FENW[4] : FENW[F < 0.5 ? 1 : 2];
  },
  weir(p, S, k, x, y, ax, ay, li) {
    if (S.kind[k] === 0) {
      if (nearWay(S, k, 0)) return null;
      const d = segD(x, y, p.ax, p.ay, p.bx, p.by); return d < 0.55 ? ST[3 + li] : null;   // its abutments on the banks
    }
    const d = segD(x, y, p.ax, p.ay, p.bx, p.by), side = (x - (p.ax + p.bx) / 2) * p.fx + (y - (p.ay + p.by) / 2) * p.fy;
    if (d < 0.75) return (side < -0.2) ? ST[4 + (li > 0 ? 1 : 0)] : side < 0.25 ? ST[3] : ST[1];
    if (side > 0 && d < 3) { const f = vn(x * 2.6, y * 2.6, 691); if (f > 0.3 + d * 0.18) return f > 0.68 ? [190, 198, 186] : PALE; }
    if (side < 0 && d < 3) return mix(cur(S, k), FENW[0], 0.4);           // the still, dark head above the sill
    return null;
  },
  reeds(p, S, k, x, y, ax, ay, li) {
    let d = 9; for (const l of p.lines) d = Math.min(d, lineD(l, x, y));
    if (d < 0.36) return S.kind[k] !== 0 ? null : (d < 0.26 ? FENW[2] : FENW[4]);   // the cut channels run into the mere
    if (S.kind[k] !== 0 || nearWay(S, k, 0)) return null;
    const F = ell(p, x, y, 9); if (!edgeDither(F, ax, ay, 0.7)) return null;
    if (d < 0.55) return REEDR[0];                                            // the channel's cut bank
    const stalk = ((ax + (h2(ax, 0, 697) * 3 | 0)) % 3 === 0);
    const t = 0.45 + (vn(x * 0.9, y * 0.9, 699) - 0.5) * 0.5 + li * 0.15 + (stalk ? 0.2 : -0.05);
    return rp(h2(ax >> 2, ay >> 2, 701) > 0.75 ? FEN : REEDR, t);
  },
};

// ============================================================ the sprites (art px at 4 px a unit)
const SCK = new WeakMap();
function scaledS(s, k) {
  if (Math.abs(k - 1) < 1e-6) return s;
  let m = SCK.get(s); if (!m) SCK.set(s, (m = new Map()));
  let o = m.get(k); if (o) return o;
  const w = Math.max(1, Math.round(s.w * k)), h = Math.max(1, Math.round(s.h * k));
  o = sprite(w, h, Math.min(w - 1, Math.round(s.ox * k)), Math.min(h - 1, Math.round(s.oy * k)));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const si = Math.min(s.w - 1, Math.floor((i + 0.5) / k)), sj = Math.min(s.h - 1, Math.floor((j + 0.5) / k));
    o.c[j * w + i] = s.c[sj * s.w + si]; o.lk[j * w + i] = s.lk[sj * s.w + si];
  }
  for (const key of ["noInk", "raw", "ink"]) if (s[key] !== undefined) o[key] = s[key];
  m.set(k, o); return o;
}
// the kit's hollow stone reads too pale: rot and darken a kit sprite
const DIRTY = new WeakMap();
function dirty(s, seed = 1) {
  let o = DIRTY.get(s); if (o) return o;
  o = sprite(s.w, s.h, s.ox, s.oy);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.c[j * s.w + i]; if (!c) continue;
    let d = mix(c, [34, 30, 26], 0.45);
    if (h2(i, j, seed) > 0.84 && j > s.h * 0.45) d = mix(d, MOSS[2], 0.55);
    o.c[j * s.w + i] = d; o.lk[j * s.w + i] = s.lk[j * s.w + i];
  }
  for (const key of ["noInk", "raw", "ink"]) if (s[key] !== undefined) o[key] = s[key];
  DIRTY.set(s, o); return o;
}
function make(it, lw, sun) {
  const f = MK[it.mk]; if (!f) return null;
  return f(it, lw, sun || DIMS);
}
const L4 = (lw) => (lw ? 1 : 0);
const DIMS = { L: [-0.55, -0.65, 0.6], id: "hse-dims" };
const MK = {
  house(it, lw, sun) {
    const S = globalThis.__hseSettle, lk = it.look, roof = lk.roof === "slate" ? SLATE : THATCH;
    return cached(`hse:h:${lk.w}:${lk.d}:${lk.wh}:${lk.stilts}:${lk.roof}:${lk.chim ? 1 : 0}:${sun.id}:${L4(lw)}`, () =>
      S ? S.houseSprite({ w: lk.w, d: lk.d, wh: lk.wh, roof, wall: TB, stilts: lk.stilts, chim: lk.chim, gable: !!lk.gable }, sun) : sprite(1, 1, 0, 0));
  },
  ware(it, lw, sun) {
    const S = globalThis.__hseSettle, a = it.alt ? 1 : 0;
    return cached(`hse:ware:${a}:${sun.id}`, () => S.houseSprite({ w: a ? 11 : 13, d: 6, wh: 5, roof: a ? SLATE : THATCH, wall: TB, gable: !!a, big: true, chim: false }, sun));
  },
  boil(it, lw, sun) {
    const S = globalThis.__hseSettle;
    return cached(`hse:boil:${sun.id}`, () => {
      const s = S.houseSprite({ w: 10, d: 5, wh: 4, roof: SLATE, wall: TB, big: true, chim: false }, sun);
      // a squat brick-and-stone chimney stack at its sunward end
      const cx = lw ? 3 : s.w - 4; for (let j = 0; j < 6; j++) for (const dx of [0, 1]) sset(s, cx + dx, j, rp(ST, dx === (lw ? 0 : 1) ? 0.7 : 0.3), 0.5);
      return s;
    });
  },
  smoke(it) {
    return cached("hse:smoke", () => {
      const s = sprite(9, 12, 2, 11);
      for (let j = 0; j < 11; j++) { const r = 0.8 + j * 0.13, cx = 2 + j * 0.42 + Math.sin(j * 0.9) * 0.7; for (let i = 0; i < 9; i++) if (Math.abs(i - cx) < r && h2(i, j, 5) > 0.15 + j * 0.03) sset(s, i, 10 - j, rp(SMOKE, 0.3 + j * 0.06), 0.6); }
      s.noInk = true; return s;
    });
  },
  rick(it, lw) {
    return cached(`hse:rick:${L4(lw)}`, () => { const s = sprite(5, 4, 2, 3); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) if (Math.abs(i - 2) <= j * 0.8 + 0.6) put(s, i, j + 1, SALT, (lw ? i < 2 : i > 2) ? 0.85 : 0.35); return s; });
  },
  cross(it, lw) {
    const ln = Math.round(clamp(it.lean || 0, -1.4, 1.4));
    return cached(`hse:cross:${ln}:${L4(lw)}`, () => {
      const s = sprite(7, 9, 3, 8);
      for (let j = 0; j < 8; j++) { const x = 3 + Math.round(ln * (1 - j / 8) * -0.6 + ln * 0.6 * (j < 4 ? 1 : 0.5)); put(s, x, 8 - j, TB, j === 7 ? 0.8 : 0.45); if (j === 5) { put(s, x - 1, 3, TB, 0.6); put(s, x + 1, 3, TB, 0.3); } }
      return s;
    });
  },
  crossS(it, lw) {
    const ln = (it.lean || 0) > 0.4 ? 1 : (it.lean || 0) < -0.4 ? -1 : 0;
    return cached(`hse:crossS:${ln}:${L4(lw)}`, () => {
      const s = sprite(7, 9, 3, 8);
      for (let j = 0; j < 7; j++) { const x = 3 + (j > 3 ? ln : 0); put(s, x, 8 - j, ST, j === 6 ? 0.9 : 0.55); }
      put(s, 2 + ln, 3, ST, lw ? 0.85 : 0.35); put(s, 4 + ln, 3, ST, lw ? 0.35 : 0.85);
      put(s, 2, 8, MOSS, 0.5); put(s, 4, 8, ST, 0.2);
      return s;
    });
  },
  grave(it, lw) {
    const v = (it.seed || 0) % 3;
    return cached(`hse:grave:${v}:${L4(lw)}`, () => {
      const s = sprite(3, 4, 1, 3);
      if (v === 0) { put(s, 1, 0, ST, 0.8); put(s, 0, 1, ST, 0.7); put(s, 1, 1, ST, 0.6); put(s, 2, 1, ST, 0.4); put(s, 1, 2, ST, 0.55); put(s, 1, 3, ST, 0.4); }
      else for (let y = (v === 1 ? 1 : 2); y < 4; y++) { put(s, lw ? 0 : 1, y, ST, 0.75); put(s, lw ? 1 : 0, y, ST, 0.4); }
      return s;
    });
  },
  rack(it, lw) {
    return cached(`hse:rack:${it.alt ? 1 : 0}`, () => {
      const w = it.alt ? 11 : 14, s = sprite(w + 1, 7, w >> 1, 6);
      for (let x = 0; x < w; x++) { const post = x % 5 === 0; for (let y = post ? 0 : 1; y < (post ? 7 : 4); y++) sset(s, x, y, post ? rp(TB, 0.3) : ((x + y) & 1 ? hx("#4a4236") : hx("#62584a")), 0.5); }
      return s;
    });
  },
  punt(it, lw) {
    const d = it.dir || [1, 0], across = Math.abs(d[0]) > Math.abs(d[1]);
    return cached(`hse:punt:${across ? 1 : 0}:${it.beached ? 1 : 0}`, () => {
      if (across) {
        const s = sprite(13, 4, 6, 2);
        for (let x = 1; x < 12; x++) { put(s, x, 1, TB, 0.75); put(s, x, 2, TB, 0.25); }
        put(s, 0, 1, TB, 0.5); put(s, 12, 1, TB, 0.5);
        for (let j = 0; j < 4; j++) put(s, 9 - j, j - 1 < 0 ? 0 : j - 1, TB, 0.6);           // the pole laid along it
        if (!it.beached) for (let x = 2; x < 11; x += 3) sset(s, x, 3, mix(FENW[2], PALE, 0.5), 0.4);
        return s;
      }
      const s = sprite(4, 9, 2, 7);
      for (let y = 1; y < 8; y++) { put(s, 1, y, TB, 0.75); put(s, 2, y, TB, 0.3); }
      put(s, 1, 0, TB, 0.5); if (!it.beached) sset(s, 3, 7, mix(FENW[2], PALE, 0.5), 0.4);
      return s;
    });
  },
  boat(it, lw) {
    const d = it.dir || [1, 0], across = Math.abs(d[0]) > Math.abs(d[1]);
    return cached(`hse:boat:${across ? 1 : 0}`, () => {
      if (!across) { const s = sprite(5, 10, 2, 8); for (let y = 1; y < 9; y++) for (let x = 1; x < 4; x++) if (!(y === 1 && x !== 2) && !(y === 8 && x !== 2)) put(s, x, y, TB, x === 1 ? 0.8 : x === 3 ? 0.2 : 0.5); sset(s, 2, 4, HOLE, 0.1); return s; }
      const s = sprite(13, 6, 6, 4);
      for (let x = 1; x < 12; x++) { put(s, x, 2, TB, 0.85); put(s, x, 3, TB, 0.4); }
      for (let x = 2; x < 11; x++) put(s, x, 4, TB, 0.12);
      put(s, 0, 1, TB, 0.7); put(s, 12, 1, TB, 0.6); sset(s, 6, 2, HOLE, 0.1);
      for (let x = 2; x < 11; x += 3) sset(s, x, 5, mix(FENW[2], PALE, 0.5), 0.4);
      return s;
    });
  },
  ship(it, lw) {
    // a fen trading cog at anchor: a dark hull, one mast, a furled sail
    return cached(`hse:ship:${L4(lw)}`, () => {
      const s = sprite(19, 18, 9, 15);
      for (let x = 1; x < 18; x++) { const t = Math.abs(x - 9) > 6 ? 1 : 0; put(s, x, 12 - t, TB, 0.85); put(s, x, 13, TB, 0.5); if (Math.abs(x - 9) < 7) put(s, x, 14, TB, 0.2); }
      for (let j = 1; j < 12; j++) put(s, 9, j, TB, 0.5);
      for (let i = 5; i < 14; i++) put(s, i, 3, THATCH, i < 9 === lw ? 0.8 : 0.4);
      for (let i = 6; i < 13; i++) put(s, i, 4, THATCH, 0.3);
      for (let x = 3; x < 16; x += 3) sset(s, x, 15, mix(FENW[2], PALE, 0.55), 0.4);
      return s;
    });
  },
  crane(it, lw) {
    return cached(`hse:crane:${L4(lw)}`, () => {
      const s = sprite(9, 14, 4, 13);
      for (let j = 2; j < 14; j++) put(s, 4, j, TB, lw ? 0.6 : 0.3);
      for (let i = 0; i < 9; i++) put(s, i, 2 - (i > 5 ? 0 : 0), TB, 0.7);
      for (let j = 3; j < 7; j++) sset(s, 8, j, rp(BONE, 0.4), 0.4);
      put(s, 3, 13, TB, 0.2); put(s, 5, 13, TB, 0.2);
      return s;
    });
  },
  lamp(it, lw) {
    const tall = it.tall ? 1 : 0;
    return cached(`hse:lamp:${tall}:${L4(lw)}`, () => {
      const h = tall ? 13 : 10, s = sprite(5, h, 1, h - 1);
      for (let j = 1; j < h; j++) put(s, 1, j, TB, lw ? 0.55 : 0.3);
      put(s, 2, 1, TB, 0.6); put(s, 3, 1, TB, 0.5);                           // the arm
      sset(s, 3, 2, rp(TB, 0.2), 0.2); sset(s, 3, 3, LAMP, 1); sset(s, 3, 4, LAMP, 1); sset(s, 4, 3, hx("#b07a2c"), 1); sset(s, 3, 5, rp(TB, 0.2), 0.2);
      return s;
    });
  },
  trap(it) {
    return cached("hse:trap", () => {
      const s = sprite(6, 6, 3, 5);
      for (const x of [1, 4]) for (let j = 0; j < 5; j++) put(s, x, j + 1, TB, 0.35);
      for (let i = 1; i < 5; i++) { sset(s, i, 3, hx(i & 1 ? "#6a5a3a" : "#7e6c44"), 0.6); if (i > 1 && i < 4) sset(s, i, 2, hx("#5a4c32"), 0.5); }
      sset(s, 0, 5, mix(FENW[2], PALE, 0.5), 0.4); sset(s, 5, 5, mix(FENW[2], PALE, 0.5), 0.4);
      return s;
    });
  },
  bar(it, lw) {
    const fx = it.flipX ? 1 : 0;
    return cached(`hse:bar:${fx}:${L4(lw)}`, () => {
      const s = sprite(10, 9, 1, 8);
      for (let j = 2; j < 9; j++) put(s, 1, j, TB, 0.5);
      for (let i = 0; i < 8; i++) { const y = 3 - Math.round(i * 0.35); sset(s, 2 + i, y, i % 3 === 1 ? hx("#7a2a20") : rp(BONE, 0.7), 0.7); }
      sset(s, 9, 7, rp(TB, 0.4)); sset(s, 9, 8, rp(TB, 0.3));                // the rest post
      return fx ? flip(s) : s;
    });
  },
  stub(it, lw) {
    const v = (it.k || 0) & 1;
    return cached(`hse:stub:${v}:${L4(lw)}`, () => {
      // a broken arch of the old causeway: two piers, part of the arch ring, the deck's edge snapped off
      const w = 14, h = v ? 13 : 11, s = sprite(w, h, 7, h - 1);
      for (const px0 of [1, 10]) for (let y = 2; y < h; y++) for (let x = px0; x < px0 + 3; x++) {
        if (px0 === 10 && y < 4 + v * 2) continue;
        put(s, x, y, ST, x === px0 ? (lw ? 0.85 : 0.35) : x === px0 + 2 ? (lw ? 0.3 : 0.8) : 0.55);
      }
      for (let x = 4; x < 10; x++) { const yy = 3 + Math.round(Math.abs(x - 6.5) * 0.55); if (x > 7 + v) continue; put(s, x, yy, ST, 0.75); put(s, x, yy - 1, ST, 0.55); }
      for (let x = 0; x < 9 + v; x++) { put(s, x, 1, ST, 0.95); put(s, x, 2, ST, 0.5); }
      for (let x = 0; x < w; x++) for (let y = h - 2; y < h; y++) { const i = y * w + x; if (s.c[i]) s.c[i] = mix(s.c[i], FENW[3], 0.45); }
      sset(s, 3, 1, MOSS[3], 0.6); sset(s, 5, 2, MOSS[2], 0.5);
      return s;
    });
  },
  church(it, lw) {
    return cached(`hse:church:${L4(lw)}`, () => {
      // Bellmarsh's church: a nave under a steep slate roof, a tall bell tower at the west end, lancets lit
      const w = 30, h = 34, s = sprite(w, h, 15, h - 1), N0 = 8, N1 = 29, top = 16, ridge = 20;
      for (let y = top; y < h; y++) for (let x = N0; x < N1; x++) {
        let c, t;
        if (y < ridge) { t = y === top ? 0.9 : 0.55; c = rp(SLATE, t); }
        else if (y === ridge) { t = 0.85; c = rp(ST, 0.8); }
        else if (y < 26) { t = 0.3; c = rp(SLATE, x > N1 - 3 ? 0.05 : 0.25); }
        else if (y === 26) { t = 0.1; c = SLATE[0]; }
        else { t = x > N1 - 3 ? 0.3 : 0.55; c = rp(ST, x > N1 - 3 ? 0.35 : 0.6); }
        sset(s, x, y, c, t);
      }
      for (const lx of [13, 18, 23]) for (let y = 28; y < 31; y++) sset(s, lx, y, WIN, 1);
      // the tower: 8 wide, rising 14 over the ridge, a belfry, a pyramid cap
      for (let y = 6; y < h; y++) for (let x = 0; x < 8; x++) put(s, x, y, ST, x === 0 ? (lw ? 0.95 : 0.4) : x > 5 ? (lw ? 0.3 : 0.85) : 0.6 + ((y % 6 === 0) ? -0.12 : 0));
      for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) if (Math.abs(x - 3.5) <= y * 0.62 + 0.4) put(s, x, y, SLATE, x < 4 === lw ? 0.8 : 0.2);
      for (const [x, y] of [[3, 9], [4, 9], [3, 10], [4, 10]]) sset(s, x, y, HOLE, 0.1);
      sset(s, 3, 18, WIN, 1); sset(s, 3, 19, WIN, 1);
      for (let y = h - 3; y < h; y++) { sset(s, 3, y, TB[0], 0.2); sset(s, 4, y, TB[1], 0.2); }
      for (const [x, y] of [[14, 17], [15, 17], [21, 18], [2, 30], [1, 31]]) sset(s, x, y, MOSS[3], 0.6);
      return lw ? s : flip(s);
    });
  },
  chapel(it, lw) {
    return cached(`hse:chapel:${L4(lw)}`, () => {
      // the Lichgate's chapel, roofless: the nave's walls and gables standing, the inside open, the tower gutted
      const w = 31, h = 24, s = sprite(w, h, 15, h - 1), N0 = 8, N1 = 30;
      for (let y = 11; y < h; y++) for (let x = N0; x < N1; x++) {
        const back = y < 15, side = y >= 15;
        if (back && (x === N0 || x === N1 - 1)) { put(s, x, y, ST, 0.5); continue; }
        if (back) { if (y === 11) { if (h2(x, 1, 7) > 0.25) put(s, x, y, ST, 0.85); } else sset(s, x, y, x < N0 + 3 || h2(x, y, 9) > 0.8 ? MOSS[1] : HOLE, 0.1); continue; }
        if (y === 15 && h2(x, 2, 7) < 0.3) continue;                            // the south wall's broken top
        put(s, x, y, ST, y === 15 || (y === 16 && h2(x, 2, 7) < 0.45) ? 0.85 : x > N1 - 3 ? 0.3 : 0.58);
      }
      for (let y = 6; y < 11; y++) for (let x = N1 - 4; x < N1; x++) if (x - (N1 - 4) >= (10 - y) * 0.7 - 0.3) put(s, x, y, ST, 0.4);   // the east gable
      for (const lx of [14, 19, 24]) for (let y = 18; y < 21; y++) sset(s, lx, y, HOLE, 0.1);
      for (let y = 3; y < h; y++) for (let x = 0; x < 8; x++) {
        const tp = 3 + (x > 4 ? 2 + (x - 5) : 0); if (y < tp) continue;
        put(s, x, y, ST, x === 0 ? 0.9 : x > 5 ? 0.3 : y === tp ? 0.8 : 0.58);
      }
      for (const [x, y] of [[3, 7], [4, 7], [3, 8], [4, 8]]) sset(s, x, y, HOLE, 0.1);
      for (let y = h - 3; y < h; y++) { sset(s, 3, y, HOLE, 0.1); sset(s, 4, y, HOLE, 0.1); }
      for (const [x, y] of [[9, 16], [10, 15], [17, 16], [26, 16], [1, 6], [2, 5], [6, 10]]) sset(s, x, y, MOSS[3], 0.6);
      return lw ? s : flip(s);
    });
  },
  lych(it, lw) {
    return cached(`hse:lych:${L4(lw)}`, () => {
      const s = sprite(9, 8, 4, 7);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) if (Math.abs(x - 4) <= y + 1) put(s, x, y, THATCH, y === 0 ? 0.85 : (x < 4) === lw ? 0.6 : 0.25);
      for (let y = 4; y < 8; y++) { put(s, 1, y, TB, 0.6); put(s, 7, y, TB, 0.3); }
      return s;
    });
  },
  arcade(it, lw) {
    const n = it.n || 4;
    return cached(`hse:arcade:${n}:${L4(lw)}`, () => {
      // the abbey's arcade: piers and pointed arches, the openings empty, broken tops, a wet foot when it stands in water
      const w = n * 8 + 6, h = 26, s = sprite(w, h, w >> 1, h - 1), tops = [0, 4, 2, 7, 10, 5, 9];
      for (let k = 0; k <= n; k++) {
        const x0 = 1 + k * 8, top = 5 + tops[k % tops.length];
        for (let y = top; y < h; y++) for (let x = x0; x < x0 + 3; x++) put(s, x, y, ST, x === x0 ? (lw ? 0.8 : 0.3) : x === x0 + 2 ? (lw ? 0.2 : 0.7) : 0.45);
        if (k < n) {
          const ax = x0 + 5.5, ay = 12 + tops[k % tops.length] * 0.25;
          for (let x = x0 + 3; x < x0 + 8; x++) {
            if (tops[(k + 1) % tops.length] > 8 && x > ax) continue;
            const yy = Math.round(ay - 3 + Math.abs(x + 0.5 - ax) * 0.9);
            for (let y = yy - 2; y <= yy; y++) put(s, x, y, ST, y === yy - 2 ? 1 : y === yy ? 0.15 : 0.55);
          }
        }
      }
      for (let x = 2; x < w - 2; x += 2) if (h2(x, 3, 11) > 0.5) { const k = Math.min(n, Math.floor((x - 1) / 8)); sset(s, x, 5 + tops[k % tops.length], MOSS[3], 0.6); sset(s, x, 6 + tops[k % tops.length], MOSS[2], 0.5); }
      if (it.wet) for (let x = 0; x < w; x++) for (let y = h - 3; y < h; y++) { const i = y * w + x; if (s.c[i]) s.c[i] = mix(s.c[i], FENW[3], 0.5); }
      return s;
    });
  },
  nave(it, lw) {
    return cached(`hse:nave:${L4(lw)}`, () => {
      // the nave's north wall seen from the south: a long wall of tall lancets, its top broken down in steps
      const w = 40, h = 22, s = sprite(w, h, 20, h - 1);
      for (let x = 0; x < w; x++) {
        const tp = 3 + Math.round(Math.max(0, Math.abs(x - 12) - 6) * 0.35) + (h2(x, 1, 13) > 0.7 ? 1 : 0);
        for (let y = tp; y < h; y++) put(s, x, y, ST, y === tp ? 0.85 : 0.5 + ((x % 9 === 0) ? -0.15 : 0));
      }
      for (let k = 0; k < 5; k++) { const lx = 3 + k * 8; for (let y = 8; y < 15; y++) { sset(s, lx, y, HOLE, 0.1); sset(s, lx + 1, y, HOLE, 0.1); } sset(s, lx, 7, HOLE, 0.1); }
      for (let x = 0; x < w; x += 3) if (h2(x, 2, 15) > 0.55) sset(s, x, 4 + (x % 4), MOSS[3], 0.6);
      return s;
    });
  },
  btower(it, lw) {
    const r = it.r || 3, hh = it.h || 14, v = it.k || 0;
    return cached(`hse:bt:${r}:${hh}:${v}:${L4(lw)}`, () => {
      // a broken drum tower: its top gutted and stepped down away from the sun, slits, moss, rubble at the foot
      const ry = Math.max(1, Math.round(r * 0.45)), w = 2 * r + 5, H = hh + 2 * ry + 4, s = sprite(w, H, r + 2, H - 1);
      const cx = r + 2;
      for (let dx = -r; dx <= r; dx++) {
        const yb = H - 1 - ry + Math.round(ry * Math.sqrt(Math.max(0, 1 - (dx / (r + 0.5)) ** 2)));
        const away = lw ? dx > 0 : dx < 0, step = away ? Math.round((Math.abs(dx) / r) * (hh * 0.45)) : 0;
        const ht = hh - step - (h2(dx + 9, v, 17) > 0.6 ? 1 : 0), yt = yb - ht;
        const t = clamp(0.62 + (lw ? -dx : dx) / r * 0.3);
        for (let y = yt; y <= yb; y++) put(s, cx + dx, y, ST, y === yt ? Math.min(1, t + 0.25) : t + ((y - yt) % 5 === 0 ? -0.1 : 0));
        if (Math.abs(dx) < r - 0.5) sset(s, cx + dx, yt + 1, HOLE, 0.1);       // the gutted inside behind the rim
      }
      for (const yy of [Math.round(H * 0.45), Math.round(H * 0.68)]) sset(s, cx + (lw ? -1 : 1), yy, HOLE, 0.1);
      for (let n = 0; n < r + 3; n++) { const x = cx + Math.round((h2(n, 3, 19) - 0.5) * 2 * r), y = H - 1 - ry - Math.round(h2(n, 4, 19) * hh * 0.6); if (s.c[y * s.w + x]) sset(s, x, y, MOSS[2 + (n & 1)], 0.5); }
      return s;
    });
  },
  rubble(it, lw) {
    return cached(`hse:rubble:${L4(lw)}`, () => {
      const s = sprite(12, 5, 6, 3), r2 = rng(71);
      for (let k = 0; k < 7; k++) { const x = (r2() * 10) | 0, y = 1 + ((r2() * 3) | 0), w = 2 + ((r2() * 2) | 0); for (let i = 0; i < w; i++) { put(s, x + i, y, ST, 0.8); put(s, x + i, y + 1, ST, (lw ? i === w - 1 : i === 0) ? 0.15 : 0.4); } }
      return s;
    });
  },
  shell(it, lw) {
    const w = it.w || 9, wh = it.wh || 4, v = it.k || 0;
    return cached(`hse:shell:${w}:${wh}:${v}:${L4(lw)}`, () => {
      // a roofless house or mill: the gable walls standing, the side wall broken, the inside dark and green
      const d = 3, H = wh + d + 5, s = sprite(w + 2, H, (w >> 1) + 1, H - 1), mid = (w - 1) / 2;
      const gx = lw ? 0 : w - 1;
      for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
        const fy = H - 1 - y;                                                 // height above the foot
        if (fy < wh) {                                                        // the front (south) wall, broken top
          const tp = wh - 1 - ((h2(x, v, 23) > 0.6 && x > 1 && x < w - 2) ? 1 + (h2(x, v, 29) > 0.6 ? 1 : 0) : 0);
          if (fy > tp) continue;
          put(s, x + 1, y, ST, fy === tp ? 0.85 : (x === 0 || x === w - 1) ? 0.35 : 0.55);
          continue;
        }
        if (fy < wh + d) {                                                    // the inside (open) and the side walls
          if (x === 0 || x === w - 1) put(s, x + 1, y, ST, (x === 0) === lw ? 0.8 : 0.3);
          else sset(s, x + 1, y, h2(x, y, 31 + v) > 0.45 ? MOSS[1 + (h2(x, y, 33) > 0.6 ? 1 : 0)] : HOLE, 0.15);
          if (fy === wh + d - 1 && x > 0 && x < w - 1) put(s, x + 1, y, ST, 0.7);      // the back wall's top
          continue;
        }
        // the standing gable at one end
        const g = fy - (wh + d); if (Math.abs(x - gx) <= 2 - g && x >= 0) put(s, x + 1, y, ST, 0.6);
      }
      if (wh >= 4) { sset(s, (w >> 1) + 1, H - 2, HOLE, 0.1); sset(s, (w >> 1) + 1, H - 3, HOLE, 0.1); }
      return s;
    });
  },
  wheel(it, lw) {
    return cached(`hse:wheel:${L4(lw)}`, () => {
      // the mill's wheel fallen askew in the race: a broken rim and spokes
      const s = sprite(11, 9, 5, 8), cx = 5, cy = 4.5;
      for (let a = 0; a < 24; a++) { if (a > 15 && a < 20) continue; const t = (a / 24) * Math.PI * 2, x = Math.round(cx + Math.cos(t) * 4.2), y = Math.round(cy + Math.sin(t) * 3.4); put(s, x, y, TB, Math.sin(t) < 0 ? 0.7 : 0.35); }
      for (let a = 0; a < 4; a++) { const t = a * Math.PI / 4 + 0.3; for (let r = 0; r < 4; r++) put(s, Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r * 0.8), TB, 0.5); }
      for (let x = 1; x < 10; x++) { const i = 8 * 11 + x; if (s.c[i]) s.c[i] = mix(s.c[i], FENW[3], 0.5); }
      return s;
    });
  },
  sluice(it, lw) {
    return cached(`hse:sluice:${L4(lw)}`, () => {
      const s = sprite(9, 9, 4, 8);
      for (const x of [1, 7]) for (let y = 1; y < 9; y++) put(s, x, y, TB, x === 1 ? 0.6 : 0.3);
      for (let x = 0; x < 9; x++) put(s, x, 1, TB, 0.75);
      for (let y = 3; y < 7; y++) for (let x = 2; x < 7; x++) put(s, x, y, TB, (x & 1) ? 0.45 : 0.3);
      for (let x = 2; x < 7; x++) sset(s, x, 7, PALE, 0.6);
      return s;
    });
  },
  deadtree(it, lw) {
    const v = it.k || 0;
    return cached(`hse:dt:${v}:${L4(lw)}`, () => {
      const R0 = rng(v * 13 + 3), h = 12 + (v % 3) * 2, s = sprite(11, h, 5, h - 1), lean = (R0() - 0.5) * 3;
      const limb = (x0, y0, x1, y1, thick) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let k = 0; k <= n; k++) { const t = k / n, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t); put(s, x, y, BONE, thick && t < 0.6 ? 0.7 : 0.45); if (thick && t < 0.7) put(s, x + (lw ? 1 : -1), y, BONE, 0.2); } };
      limb(5, h - 1, 5 + lean, 3, true); limb(5 + lean * 0.6, h * 0.55, 1 + R0() * 2, h * 0.25, false); limb(5 + lean * 0.7, h * 0.42, 9 - R0() * 2, 2 + R0() * 3, false);
      return s;
    });
  },
  droof(it, lw) {
    const v = it.k || 0;
    return cached(`hse:droof:${v}:${L4(lw)}`, () => {
      // a house's roof standing out of the flood: the ridge and both slopes, sagging, a hole, the water line at its foot
      const w = 9 + (v % 2) * 2, h = 6, s = sprite(w, h + 1, w >> 1, h), mid = (w - 1) / 2;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (Math.abs(x - mid) > y + 1.2) continue;
        if (y === 0 && h2(x, v, 37) > 0.7) continue;
        put(s, x, y, v === 2 ? SLATE : THATCH, (x < mid) === lw ? 0.6 - y * 0.04 : 0.22);
      }
      sset(s, Math.round(mid) + 1, 3, HOLE, 0.1); sset(s, Math.round(mid) + 2, 4, HOLE, 0.1);
      for (let x = 0; x < w; x++) if (s.c[(h - 1) * w + x]) sset(s, x, h, mix(FENW[2], PALE, 0.55), 0.5);
      return s;
    });
  },
  dtower(it, lw) {
    return cached(`hse:dtower:${L4(lw)}`, () => {
      // the drowned church's tower: its upper half out of the water, a belfry, a slate cap gone at one corner
      const w = 7, h = 17, s = sprite(w + 2, h + 1, 4, h);
      for (let y = 5; y < h; y++) for (let x = 1; x < w + 1; x++) put(s, x, y, ST, x === 1 ? (lw ? 0.9 : 0.35) : x >= w ? (lw ? 0.3 : 0.85) : 0.58 + ((y % 5 === 0) ? -0.1 : 0));
      for (let y = 0; y < 6; y++) for (let x = 0; x < w + 2; x++) if (Math.abs(x - 4) <= y * 0.7 + 0.3 && !(y < 3 && x > 4)) put(s, x, y, SLATE, (x < 4) === lw ? 0.75 : 0.2);
      for (const [x, y] of [[3, 8], [4, 8], [3, 9], [4, 9]]) sset(s, x, y, HOLE, 0.1);
      for (let x = 0; x < w + 2; x++) sset(s, x, h, mix(FENW[2], PALE, 0.6), 0.5);
      sset(s, 2, 12, MOSS[3], 0.6); sset(s, 6, 14, MOSS[2], 0.5);
      return s;
    });
  },
  fold(it, lw) {
    return cached(`hse:fold:${L4(lw)}`, () => {
      // a shepherd's fold of drystone: a squarish pen seen from the south, a gap for the gate, a lean-to in a corner
      const w = 17, h = 9, s = sprite(w, h, 8, h - 1);
      const wall = (x, y, t) => put(s, x, y, ST, t + (h2(x, y, 41) - 0.5) * 0.2);
      for (let x = 1; x < w - 1; x++) { wall(x, 1, 0.75); if (x < 4 || x > 6) { wall(x, h - 2, 0.85); wall(x, h - 1, 0.4); } }
      for (let y = 1; y < h - 1; y++) { wall(1, y, lw ? 0.8 : 0.4); wall(w - 2, y, lw ? 0.4 : 0.8); }
      for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) sset(s, x, y, null);
      for (let x = w - 6; x < w - 2; x++) { put(s, x, 1, THATCH, 0.7); put(s, x, 2, THATCH, 0.4); put(s, x, 3, TB, 0.2); }
      return s;
    });
  },
  sheep(it) {
    const v = (it.k || 0) & 1;
    return cached(`hse:sheep:${v}`, () => { const s = sprite(3, 2, 1, 1); sset(s, 0, 0, SHEEP[2], 0.8); sset(s, 1, 0, SHEEP[1], 0.6); if (v) sset(s, 2, 0, hx("#2a2420"), 0.3); sset(s, 1, 1, SHEEP[0], 0.3); return s; });
  },
  hut(it, lw, sun) {
    const S = globalThis.__hseSettle, a = it.alt ? 1 : 0;
    return cached(`hse:hut:${a}:${sun.id}`, () => S.houseSprite({ w: a ? 6 : 7, d: 4, wh: 2, roof: THATCH, wall: TB, chim: !a, rise: 2 }, sun));
  },
  stack(it, lw) {
    const v = (it.seed || 0) % 3;
    return cached(`hse:stack:${v}:${L4(lw)}`, () => {
      // stacked reed bundles: upright sheaves leaning on each other, tied at the waist
      const n = 3 + v, s = sprite(n * 2 + 2, 7, n + 1, 6);
      for (let k = 0; k < n; k++) for (let y = 0; y < 6; y++) { const x = 1 + k * 2 + (y < 2 ? (k < n / 2 ? 1 : 0) : 0); put(s, x, 6 - y, REEDR, y === 5 ? 0.95 : y === 2 ? 0.25 : (k & 1) ? 0.55 : 0.75); put(s, x + 1, 6 - y, REEDR, y === 2 ? 0.2 : 0.4); }
      return s;
    });
  },
  fbridge(it, lw) {
    const across = Math.abs(it.dir[0]) > Math.abs(it.dir[1]), L = Math.max(6, Math.round(it.span * 4));
    return cached(`hse:fb:${across ? 1 : 0}:${L}:${L4(lw)}`, () => {
      if (across) {
        const s = sprite(L, 5, L >> 1, 2);
        for (let x = 0; x < L; x++) { put(s, x, 1, TB, (x & 1) ? 0.75 : 0.6); put(s, x, 2, TB, 0.25); if (x % 4 === 0) { put(s, x, 0, TB, 0.6); put(s, x, 3, TB, 0.2); } }
        return s;
      }
      const H = Math.max(4, Math.round(L * 0.5)), s = sprite(4, H + 2, 1, H);
      for (let y = 0; y < H; y++) { put(s, 1, y + 1, TB, (y & 1) ? 0.7 : 0.55); put(s, 2, y + 1, TB, 0.3); }
      put(s, 1, H + 1, TB, 0.15);
      return s;
    });
  },
  light(it, lw) {
    return cached(`hse:light:${L4(lw)}`, () => {
      // the harbour light: a tall dark stone tower, a lantern room lit, a slate cap
      const w = 9, h = 28, s = sprite(w, h, 4, h - 1);
      for (let y = 7; y < h; y++) for (let x = 1; x < w - 1; x++) { const wid = y > h - 6 ? 0 : 0; if (x < 1 + wid || x > w - 2 - wid) continue; put(s, x, y, ST, x === 1 ? (lw ? 0.9 : 0.35) : x === w - 2 ? (lw ? 0.3 : 0.85) : 0.6 + (y % 6 === 0 ? -0.12 : 0)); }
      for (let x = 0; x < w; x++) put(s, x, 7, ST, 0.85);
      for (let y = 3; y < 7; y++) for (let x = 2; x < w - 2; x++) sset(s, x, y, x === 2 || x === w - 3 ? rp(TB, 0.3) : LAMP, x === 2 || x === w - 3 ? 0.3 : 1);
      for (let y = 0; y < 3; y++) for (let x = 0; x < w; x++) if (Math.abs(x - 4) <= y + 0.8) put(s, x, y, SLATE, (x < 4) === lw ? 0.75 : 0.2);
      sset(s, 4, 15, WIN, 1); sset(s, 4, 21, HOLE, 0.1);
      return s;
    });
  },
};
