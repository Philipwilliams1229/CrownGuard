// ============ THE WORLD MAP: the level seats and the built things of a seat (kit C; the paint run, 2026-12-13) ============
// Brief: art/briefs/worldmap-kit-artists.md, section C. Look: the r4 patches (style-greenwood-warrens, style-rime-jarlshall,
// style-hollow-throne, style-crown-kestrel; style-greenwood-barrow and style-hollow-wightwood for the seats): their
// recipes, never their positions.
//
// WHAT IT DOES
//   build(W, M)   once, after roads (so the march is the routed one): plans every stop's SITE (W.sites, one a stop, in
//                 W.stops' order): the board's water kind (concept/worldmap/levels.json), the real water nearest of that
//                 kind (a river's bank, a lake's shore, the sea's beach), a short track to it (M.addWay, kind "track",
//                 owner "site:<id>"), a crossing track at a dry stop, and the props; claims the ground round every stop
//                 (M.claim { x, y, r, noTrees }, owner "site:<id>") so settle and the woods keep the marker spot clear.
//                 The chapter's two SEATS ("mid", "last") get a bigger claim and a bigger cleared ground, nothing else:
//                 the areas build them with the makers below.
//   layer "sites" (before "woods"): the stop's ground as a trampled, readable clearing, shaped by the road, the track to
//                 the water and one lobe off the road (never a disc or a ring); on it the water kind: a landing stage or
//                 a ford at a river stop, a jetty and a reed bank at a lake, a stone slip at the coast.
//   sprites "sites": the props (a moored boat, boats drawn up on a beach, a net rack, a well, a signpost / cross /
//                 lantern / pole), never in the marker's keep-out (hidesStop).
//
// THE MAKERS (for the areas; every style is "greenwood" | "crown" | "rime" | "hollow"; "ash" reads as crown):
//   sprite makers (art px at 4 px a unit, lit by opts.sun (default noon), cached):
//     tower(style, { r, h, top: "cone"|"flat", broken, banner, sun })     a drum tower
//     keep(style, { w, d, h, broken, sun })                                 a square keep with corner turrets
//     gate(style, { w, h, timber, broken, sun })                            a gatehouse: two towers, a dark arch
//     ruin(style, { kind: "tower"|"hall"|"wall", seed, sun })               a broken tower, a roofless hall, a fallen wall
//     prop(kind, style, { seed, sun, dir })                                 small things: boat, well, signpost, cross,
//                                                                           lantern, pole, netrack, tent, fire, stakes,
//                                                                           watch, beacon, rubble
//   item makers (return [{ x, y, s, foot, id, ... }] with world feet; emit them with emit(Q, items)):
//     wallRun(pts, style, { W, px, sun, kind: "stone"|"palisade", h, thick, closed, towers, towerR, towerEvery,
//                            gates, gateAt, breaches, seed, key, id })      a curtain wall or palisade along a polyline
//     outpost(style, { W, px, sun, x, y, kind: "watch"|"fort"|"beacon", ang, seed, lit, id })
//     camp(style, { W, px, sun, x, y, r, n, seed, palisade, gateDir, id })
//     emit(Q, items)      emits items whose foot is in Q, each sprite scaled to Q.px (sprites are drawn at 4 px a unit)
//   lookups:
//     stopKind(id)        "river" | "pond" | "coast" | "dry" (the board's water kind, levels.json)
//     seatClear(W, id)    the marker's spot: { x, y, r, keep: [x0, y0, x1, y1], sx, sy, hidden }
//     hidesStop(W, x, y, hPx, wPx, px)   the id of a stop whose marker a sprite there would cover, or null
//     siteOf(W, id)       the planned site (kind, water, track, props)
//     styleOf(chOrRegion) the style name for a chapter id, a region name or a region index
//
// SEAM SAFETY: the layer reads only its own samples' world fields and the build's site records; props and wall pieces
// are placed in world units and emitted whole for every window that can see their foot. No randomness but h2 / rng(seed).
import * as WM from "../world.js";
import { LIFT, R, hx, mix, tint, clamp, h2, vn, rng, bay, dSeg, sunOf, INK } from "./core.js";
import { sprite, sset, cached, sunLeft, flip as flipS } from "./stamp.js";
import LEVELS from "../../concept/worldmap/levels.json";

// ============================================================ palettes
const RNAME = ["crown", "rime", "hollow", "greenwood", "ash"];
const CH_STYLE = { greenwood: "greenwood", rime: "rime", hollow: "hollow", iron: "crown", crown: "crown", link: "crown" };
// the trampled ground by region (worn earth; packed snow in the Rimewater and on any snow)
const TRAMP = {
  greenwood: R("#5e5034", "#74643f", "#8a784c", "#9e8c5c", "#b0a06e"),
  crown: R("#4a4230", "#5e553c", "#746a4a", "#8a7f58", "#9e9264"),
  rime: R("#6c7099", "#7f88a8", "#979fbb", "#a6b1d6", "#bcc6e2"),
  hollow: R("#2a2420", "#3a3228", "#4a4032", "#5a503e", "#6c624c"),
  ash: R("#2e2826", "#423a34", "#58504a", "#6e665c", "#847a6c"),
};
const DEF_REED = R("#435a2f", "#566f36", "#6c8340", "#86954c", "#a3a65c");
// the styles of the built things (from the patches: kestrel's WALL_LIME / ROOF_SLATE / KEEP_ROOF, the warrens' STONE /
// TIMBER / THATCH / TILE / HIDE, jarlshall's rock and timber with turf and snow, wightwood's black stone and rot)
const STY = {
  greenwood: {
    stone: R("#5e5758", "#776e6c", "#908680", "#a99e94", "#c1b7a8", "#d6ccbc"), timber: R("#3a291b", "#523b27", "#6c5134", "#866942", "#a08458"),
    roof: R("#5a4425", "#74572d", "#8f6e37", "#a88645", "#c09f5b"), cone: R("#57241e", "#763125", "#95422f", "#b3583a", "#cb7656"),
    hide: R("#3e2c20", "#5a402c", "#79583a", "#987650", "#b39467", "#c9ae82"), green: R("#2a3420", "#3e4a26", "#56602e", "#6e7a38"),
    banner: hx("#2f6a2a"), ink: INK, top: "cone", palisade: true,
  },
  crown: {
    stone: R("#5a524a", "#80766a", "#a29682", "#c0b4a0", "#d8ceb8", "#e8dfcc"), timber: R("#3a2a20", "#5a4232", "#7a5e48", "#a08468", "#c0a888"),
    roof: R("#22242e", "#33374a", "#474e64", "#5f687e", "#7a8498"), cone: R("#28324a", "#384868", "#4e6690", "#6a84ac", "#8aa2c4"),
    hide: R("#6a6458", "#8e8676", "#b0a894", "#cec6b0", "#e4dcc8", "#f0eadc"), green: R("#2a3420", "#3e4a26", "#56602e", "#6e7a38"),
    banner: hx("#2c4a9a"), ink: INK, top: "cone", palisade: false,
  },
  rime: {
    stone: R("#2b2735", "#423b4a", "#5b5260", "#776c74", "#978a8e", "#b0a4a6"), timber: R("#3a2619", "#553823", "#74503a", "#94704e", "#b08c66"),
    roof: R("#2e3424", "#3e4630", "#525a3a", "#687046", "#7e8452"), cone: R("#2e3424", "#3e4630", "#525a3a", "#687046", "#7e8452"),
    hide: R("#3e2c20", "#5a402c", "#79583a", "#987650", "#b39467", "#c9ae82"), green: R("#2e3424", "#3e4630", "#525a3a", "#687046"),
    snow: R("#8d97c0", "#b3c0dc", "#dde5f3", "#f3f7fc"), banner: hx("#8a2222"), ink: hx("#1a1626"), top: "flat", palisade: true,
  },
  hollow: {
    stone: R("#262422", "#3a3836", "#52504a", "#6a675e", "#827e72", "#9a9586"), timber: R("#1e1a16", "#2e2820", "#3e362a", "#504634", "#62583e"),
    roof: R("#2a2c30", "#383a40", "#46484e", "#56585c", "#66686a"), cone: R("#2a2c30", "#383a40", "#46484e", "#56585c", "#66686a"),
    hide: R("#1e1a1c", "#2c2628", "#3a3234", "#4a4042", "#5a5052", "#6a6062"), green: R("#26301e", "#323e24", "#3e4a2a", "#4c5830"),
    banner: hx("#1e1a22"), ink: INK, top: "flat", palisade: false, rot: true,
  },
};
STY.ash = STY.crown;
const DARK = hx("#1c1618"), HOLE = hx("#141014"), WATERD = hx("#1a2030");
const FIRE = [hx("#a03a18"), hx("#e86a20"), hx("#ffb040"), hx("#ffe08a")];
const LAMP = hx("#ffcc66");
export function styleOf(v) {
  if (typeof v === "number") return RNAME[v] === "ash" ? "crown" : RNAME[v] || "crown";
  if (STY[v]) return v === "ash" ? "crown" : v;
  return CH_STYLE[v] || "crown";
}
const sty = (style) => STY[style] || STY.crown;
const rp = (ramp, t) => ramp[clamp(Math.round(t * (ramp.length - 1)), 0, ramp.length - 1)];
const put = (s, i, j, ramp, t) => sset(s, i, j, rp(ramp, t), clamp(t, 0, 1));
const clr = (s, i, j) => { if (i >= 0 && j >= 0 && i < s.w && j < s.h) s.c[j * s.w + i] = null; };
const LWof = (sun) => (sun ? sunLeft(sun) : true);

// ============================================================ the stops' water kinds
const KIND = Object.fromEntries(LEVELS.map((l) => [l.id, l.river ? "river" : l.pond ? "pond" : l.coast ? "coast" : "dry"]));
export const stopKind = (id) => KIND[id] || "dry";

// ============================================================ build: plan every site
const NEAR = 42;                 // how far (units) a stop looks for its water
const CLAIM = { stop: 9, seat: 18 };
export function build(W, M) {
  const sites = (W.sites = []);
  W.siteHidden = [];
  for (const st of W.stops) {
    const site = planSite(W, M, st);
    sites.push(site);
    M.claim(W, { x: st.x, y: st.y, r: st.seat ? CLAIM.seat : CLAIM.stop, noTrees: true }, "site:" + st.id);
    if (site.hidden) W.siteHidden.push(st.id);
  }
  W.siteById = Object.fromEntries(sites.map((s) => [s.id, s]));
}
export const siteOf = (W, id) => (W.siteById ? W.siteById[id] : null);

function roadDirAt(W, x, y) {
  const q = W.roadIx && W.roadIx.near(x, y, 14);
  if (!q) return [1, 0];
  const s = q.s, l = Math.hypot(s.bx - s.ax, s.by - s.ay) || 1;
  let dx = (s.bx - s.ax) / l, dy = (s.by - s.ay) / l; if (dx < 0) { dx = -dx; dy = -dy; }
  return [dx, dy];
}
// walk from (x, y) toward (tx, ty) until `isW` says water: returns the last dry point and the first wet one
function shoreToward(W, x, y, tx, ty, isW, far = NEAR + 20) {
  const d = Math.hypot(tx - x, ty - y) || 1, ux = (tx - x) / d, uy = (ty - y) / d;
  let px = x, py = y;
  for (let a = 0.25; a < Math.min(far, d + 30); a += 0.25) {
    const qx = x + ux * a, qy = y + uy * a;
    if (isW(qx, qy)) return { E: [px, py], X: [qx, qy], d: a, u: [ux, uy] };
    px = qx; py = qy;
  }
  return null;
}
function findWater(W, st, kind) {
  const { x, y } = st;
  if (kind === "river") {
    let best = null;
    for (const s of W.rivIx.segs) {
      if (s.name && /braid/.test(s.name)) continue;
      const d = dSeg(x, y, s.ax, s.ay, s.bx, s.by) - s.hw;
      if (d < NEAR && (!best || d < best.d)) best = { d, s };
    }
    if (!best) return null;
    const s = best.s, dx = s.bx - s.ax, dy = s.by - s.ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((x - s.ax) * dx + (y - s.ay) * dy) / l2);
    const r = shoreToward(W, x, y, s.ax + t * dx, s.ay + t * dy, (a, b) => W.waterAt(a, b) === "river");
    return r && { ...r, hw: s.hw, flow: [s.fx, s.fy], name: s.name };
  }
  if (kind === "pond") {
    let best = null;
    for (const m of W.lakes) {
      if (Math.hypot(m.x - x, m.y - y) - Math.max(m.rx, m.ry) > NEAR) continue;
      const r = shoreToward(W, x, y, m.x, m.y, (a, b) => W.waterAt(a, b) === "lake");
      if (r && r.d < NEAR && (!best || r.d < best.d)) best = { ...r, lake: m };
    }
    return best;
  }
  if (kind === "coast") {
    let best = null;
    for (const s of W.coastIx.segs) {
      const d = dSeg(x, y, s.ax, s.ay, s.bx, s.by);
      if (d < NEAR && (!best || d < best.d)) best = { d, s };
    }
    if (!best) return null;
    const s = best.s, dx = s.bx - s.ax, dy = s.by - s.ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((x - s.ax) * dx + (y - s.ay) * dy) / l2), cx = s.ax + t * dx, cy = s.ay + t * dy;
    const d = Math.hypot(cx - x, cy - y) || 1;
    // aim a little past the shore line so the walk reaches the sea
    return shoreToward(W, x, y, cx + (cx - x) / d * 3, cy + (cy - y) / d * 3, (a, b) => !W.landAt(a, b));
  }
  return null;
}
const nearBridge = (W, x, y, r) => (W.bridges || []).some((b) => Math.hypot(b.x - x, b.y - y) < r + (b.span || 0) / 2);
// a line of points from a to b, bent a little (a world hash), never a ruled wire
function bent(a, b, seed, amp = 0.12) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const n = Math.max(2, Math.ceil(l / 3)), pts = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, o = Math.sin(Math.PI * t) * (h2(seed, 1, 91) - 0.5) * 2 * amp * l + (k && k < n ? (h2(seed, k, 92) - 0.5) * 0.6 : 0);
    pts.push([a[0] + dx * t + nx * o, a[1] + dy * t + ny * o]);
  }
  return pts;
}
const dryLine = (W, pts) => pts.every(([x, y], k) => {
  if (k === 0) return true;
  const [px, py] = pts[k - 1];
  for (let t = 0.25; t <= 1; t += 0.25) { const qx = px + (x - px) * t, qy = py + (y - py) * t; if (!W.landAt(qx, qy) || W.waterAt(qx, qy)) return false; }
  return true;
});

function planSite(W, M, st) {
  const kind = stopKind(st.id), style = styleOf(st.ch), rd = roadDirAt(W, st.x, st.y);
  // the north side of the road (the marker's south stays clear): the normal with ny < 0
  let nn = [-rd[1], rd[0]]; if (nn[1] > 0) nn = [-nn[0], -nn[1]];
  const seed = 7 + W.stops.indexOf(st) * 13;
  const site = { id: st.id, ch: st.ch, n: st.n, x: st.x, y: st.y, seat: st.seat, kind, wk: "dry", style, rd, nn, seed,
    path: null, jetty: null, ford: null, slip: null, reeds: null, props: [], lobe: null, cross: null };
  const reg = W.regionAt(st.x, st.y); site.reg = reg >= 0 ? RNAME[reg] : style;
  // the marker: hidden behind higher ground to the south?
  {
    const h0 = W.heightAt(st.x, st.y), sy0 = st.y - h0 * LIFT;
    for (let dy = 0.5; dy < 40 && !site.hidden; dy += 0.5) for (const dx of [-2, 0, 2]) {
      const x = st.x + dx, y = st.y + dy;
      if (y - W.heightAt(x, y) * LIFT < sy0 - 0.5) { site.hidden = true; break; }
    }
  }
  const big = !!st.seat;
  if (!big && kind !== "dry") {
    const w = findWater(W, st, kind);
    if (w && w.d < NEAR) water: {
      let E = w.E, u = w.u;
      if (kind === "river") {
        // the river's own across: the stage stands square to the flow, on the stop's bank
        const f = w.flow; let a = [-f[1], f[0]]; if (a[0] * u[0] + a[1] * u[1] < 0) a = [-a[0], -a[1]]; u = a;
        // a stop standing at the river (the march crosses or runs along it): the stage stands a little way along the
        // bank, off the marker's keep-out and clear of any bridge, the stop's side (north first)
        if (w.d < 4.5) {
          const c0 = [w.X[0], w.X[1]];
          let pick = null;
          for (const sh of [6, -6, 8, -8, 10.5, -10.5]) for (const sd of [1, -1]) {
            const cx = c0[0] + f[0] * sh, cy = c0[1] + f[1] * sh, ux = a[0] * sd, uy = a[1] * sd;
            if (W.waterAt(cx, cy) !== "river") continue;
            const r = shoreToward(W, cx - ux * (w.hw + 7), cy - uy * (w.hw + 7), cx, cy, (p, q) => W.waterAt(p, q) === "river", w.hw + 9);
            if (!r || r.d < 0.5) continue;
            const e = r.E, dS = Math.hypot(e[0] - st.x, e[1] - st.y);
            if (dS < 4.5 || nearBridge(W, e[0], e[1], 5) || WM.onWay(W, e[0], e[1], 1) || hidesStop(W, e[0], e[1], 6, 8)) continue;
            const score = dS + (e[1] > st.y + 1 ? 6 : 0);
            if (!pick || score < pick.score) pick = { score, E: e, u: [ux, uy] };
          }
          if (pick) { E = pick.E; u = pick.u; w.d = Math.hypot(E[0] - st.x, E[1] - st.y); } else w.d = NEAR + 1;
        }
        // keep clear of a bridge on the march: slide along the bank, away from it
        else if (nearBridge(W, E[0], E[1], 5)) {
          for (const sh of [5, -5, 8, -8, 11, -11]) {
            const cx = w.X[0] + f[0] * sh, cy = w.X[1] + f[1] * sh;
            const r = shoreToward(W, cx - u[0] * 8, cy - u[1] * 8, cx + u[0] * 4, cy + u[1] * 4, (p, q) => W.waterAt(p, q) === "river", 14);
            if (r && !nearBridge(W, r.E[0], r.E[1], 5)) { E = r.E; break; }
          }
        }
      }
      if (w.d >= NEAR) break water;
      site.wk = kind; site.E = E; site.u = u; site.wd = w.d;
      const perp = [-u[1], u[0]];
      if (w.d > 2.5) {
        const pts = bent([st.x, st.y], [E[0] - u[0] * 0.4, E[1] - u[1] * 0.4], seed);
        if (dryLine(W, pts)) { site.path = pts; M.addWay(W, { pts, kind: "track", hw: 0.42, owner: "site:" + st.id }); }
      }
      if (kind === "river") {
        if (w.hw * 2 < 2.3) {   // a narrow river: a ford of stepping stones across
          const L = w.hw * 2 + 0.6, far = [E[0] + u[0] * L, E[1] + u[1] * L];
          if (W.landAt(...far) && !W.waterAt(...far)) site.ford = { ax: E[0] - u[0] * 0.2, ay: E[1] - u[1] * 0.2, u, L: L + 0.2, flow: w.flow };
          else site.jetty = { ax: E[0] - u[0] * 0.6, ay: E[1] - u[1] * 0.6, u, L: 0.6 + Math.min(1.4, w.hw * 0.6), hw: 0.42, kind: "stage" };
        } else {
          const L = 0.6 + Math.min(2.4, w.hw * 0.55);
          site.jetty = { ax: E[0] - u[0] * 0.6, ay: E[1] - u[1] * 0.6, u, L, hw: 0.45, kind: "stage" };
          const bx = E[0] + u[0] * (L - 0.6) * 0.75 + perp[0] * 1.05, by = E[1] + u[1] * (L - 0.6) * 0.75 + perp[1] * 1.05;
          if (W.waterAt(bx, by) === "river") site.props.push({ kind: "boat", x: bx, y: by, dir: w.flow, foot: 0.6, shadow: 0.35 });
        }
      } else if (kind === "pond") {
        let L = 3.4;
        while (L > 1.4 && W.waterAt(E[0] + u[0] * L, E[1] + u[1] * L) !== "lake") L -= 0.4;
        site.jetty = { ax: E[0] - u[0] * 0.7, ay: E[1] - u[1] * 0.7, u, L: L + 0.7, hw: 0.45, kind: "jetty" };
        const bx = E[0] + u[0] * L * 0.75 + perp[0] * 1.05, by = E[1] + u[1] * L * 0.75 + perp[1] * 1.05;
        if (W.waterAt(bx, by) === "lake") site.props.push({ kind: "boat", x: bx, y: by, dir: u, foot: 0.6, shadow: 0.35 });
        site.reeds = { x: E[0], y: E[1], r: 5.5, skip: site.jetty };
      } else if (kind === "coast") {
        site.slip = { ax: E[0] - u[0] * 2.2, ay: E[1] - u[1] * 2.2, u, L: 4, hw: 0.8 };
        for (const sd of [1, -1]) {
          const bx = E[0] - u[0] * 0.8 + perp[0] * 1.7 * sd, by = E[1] - u[1] * 0.8 + perp[1] * 1.7 * sd;
          if (W.landAt(bx, by) && !W.waterAt(bx, by)) site.props.push({ kind: "boat", x: bx, y: by, dir: u, beached: true, foot: 0.6, shadow: 0.5 });
        }
        const rx = E[0] - u[0] * 3 + perp[0] * 3.2, ry = E[1] - u[1] * 3 + perp[1] * 3.2;
        site.props.push({ kind: "netrack", x: rx, y: ry, foot: 0.9 });
      }
      // the clearing's lobe: between the road and the water when the water is near, else north of the road
      if (w.d < 12) site.lobe = { x: st.x + (E[0] - st.x) * 0.5, y: st.y + (E[1] - st.y) * 0.5, ax: u[0], ay: u[1], ra: Math.max(2.6, w.d * 0.45), rb: 3.2 };
    }
  }
  if (site.wk === "dry" && !big) {
    // a crossroads green: a track across the road, wandering off both ways; a well and a way-mark on the green
    const arms = [];
    for (const sd of [1, -1]) {
      const a = [st.x + nn[0] * 1.6 * sd, st.y + nn[1] * 1.6 * sd];
      const len = 8 + h2(seed, sd + 3, 93) * 5, ang = Math.atan2(nn[1] * sd, nn[0] * sd) + (h2(seed, sd + 5, 94) - 0.5) * 0.7;
      const b = [a[0] + Math.cos(ang) * len, a[1] + Math.sin(ang) * len];
      const pts = bent(a, b, seed + sd * 5, 0.1);
      let cut = pts.length; for (let k = 1; k < pts.length; k++) if (!dryLine(W, pts.slice(k - 1, k + 1)) || W.heightAt(...pts[k]) - W.heightAt(...pts[0]) > 5) { cut = k; break; }
      if (cut >= 3) { const p = pts.slice(0, cut); arms.push(p); M.addWay(W, { pts: [[st.x, st.y], ...p], kind: "track", hw: 0.4, owner: "site:" + st.id }); }
    }
    site.cross = arms;
  }
  if (site.wk === "dry" && !big) {
    // the green's things stand north of the road (the marker's south stays clear), off every way
    const arms = site.cross || [];
    const cand = [[2.8, 2.6, "well"], [-2.2, 2.0, { greenwood: "signpost", crown: "cross", rime: "pole", hollow: "lantern" }[style]],
      [3.2, -2.8, "well"], [-3.0, 2.8, "signpost"]];
    let placed = 0;
    for (const [al, off, kd] of cand) {
      const x = st.x + site.rd[0] * al + nn[0] * off, y = st.y + site.rd[1] * al + nn[1] * off;
      if (!W.landAt(x, y) || W.waterAt(x, y) || WM.onWay(W, x, y, 0.8) || hidesStop(W, x, y, 11, 8) || arms.some((l) => segsDist([[st.x, st.y], ...l], x, y) < 1.3)) continue;
      if (site.props.some((p) => p.kind === kd)) continue;
      site.props.push({ kind: kd, x, y, foot: 0.8 }); if (++placed >= 2) break;
    }
    site.lobe = { x: st.x + nn[0] * 2.8, y: st.y + nn[1] * 2.8, ax: rd[0], ay: rd[1], ra: 5.6, rb: 3 };
  }
  if (big) site.lobe = { x: st.x + nn[0] * 3, y: st.y + nn[1] * 3, ax: rd[0], ay: rd[1], ra: 8, rb: 5 };
  // drop any prop that would stand on a way or hide a marker
  const own = [site.path, ...(site.cross || [])].filter(Boolean);
  site.props = site.props.filter((p) => p.kind === "boat" || (!WM.onWay(W, p.x, p.y, 0.5) && !hidesStop(W, p.x, p.y, 10, 10) && own.every((l) => segsDist(l, p.x, p.y) > 1.1)));
  // the box the layer looks in
  const xs = [st.x], ys = [st.y];
  const addP = (x, y) => { xs.push(x); ys.push(y); };
  for (const p of site.path || []) addP(...p);
  for (const a of site.cross || []) for (const p of a) addP(...p);
  for (const j of [site.jetty, site.slip, site.ford]) if (j) { addP(j.ax, j.ay); addP(j.ax + j.u[0] * j.L, j.ay + j.u[1] * j.L); }
  if (site.reeds) { addP(site.reeds.x - 6, site.reeds.y - 6); addP(site.reeds.x + 6, site.reeds.y + 6); }
  if (site.lobe) { const r = site.lobe.ra + 1; addP(site.lobe.x - r, site.lobe.y - r); addP(site.lobe.x + r, site.lobe.y + r); }
  const rr = big ? 14 : 9;
  site.box = [Math.min(...xs) - 3, Math.min(...ys) - 3, Math.max(...xs) + 3, Math.max(...ys) + 3];
  site.box = [Math.min(site.box[0], st.x - rr), Math.min(site.box[1], st.y - rr), Math.max(site.box[2], st.x + rr), Math.max(site.box[3], st.y + rr)];
  return site;
}

// ============================================================ the marker
// The finished map draws a marker (~15 px, a flag or a shield) standing ON the stop's projected point. Nothing taller
// than a few px may stand in the 4 units south of it or on it.
export function seatClear(W, id) {
  const st = W.stops.find((s) => s.id === id); if (!st) return null;
  const h = W.heightAt(st.x, st.y), site = siteOf(W, id);
  return { x: st.x, y: st.y, r: st.seat ? CLAIM.seat : CLAIM.stop, keep: [st.x - 2.5, st.y - 1.5, st.x + 2.5, st.y + 4],
    sx: Math.floor(st.x * 4), sy: Math.floor((st.y - h * LIFT) * 4), hidden: !!(site && site.hidden) };
}
// would a sprite (hPx tall, wPx wide at 4 px a unit) with its foot at (x, y) cover a stop's marker? -> the stop's id
export function hidesStop(W, x, y, hPx = 8, wPx = 8, px = 4) {
  for (const st of W.stops) {
    const dx = x - st.x, dy = y - st.y;
    if (Math.abs(dx) > 12 || dy < -6 || dy > 30) continue;
    // the keep-out: anything taller than 3 px within 2.5 across and 1.5 north .. 4 south of the stop
    if (hPx > 3 && Math.abs(dx) < 2.5 + wPx / 8 && dy > -1.5 && dy < 4) return st.id;
    // a sprite south of the stop standing up over the marker's box (16 x 16 px over the projected point)
    if (dy > 0 && hPx > 3) {
      const k = px / 4, sx = st.x * px, sy = (st.y - W.heightAt(st.x, st.y) * LIFT) * px;
      const fx = x * px, fy = (y - W.heightAt(x, y) * LIFT) * px;
      if (Math.abs(fx - sx) < (8 + wPx / 2) * k && fy - hPx * k < sy && fy > sy - 16 * k) return st.id;
    }
  }
  return null;
}

// ============================================================ the layer: the stop's ground
function sitesLayer(S, W) {
  const sites = W.sites; if (!sites || S.px < 1.5) return;
  const { px, gw, gh, x0, y0, north } = S, lean = px < 3;
  const yTop = S.ys(0), yBot = S.ys(gh - 1), xL = S.xs(0), xR = S.xs(gw - 1), L2 = S.sun.L[2];
  for (const st of sites) {
    const b = st.box;
    if (b[2] < xL || b[0] > xR || b[3] < yTop || b[1] > yBot) continue;
    const i0 = Math.max(0, Math.floor((b[0] - x0) * px)), i1 = Math.min(gw - 1, Math.ceil((b[2] - x0) * px) + 2);
    const j0 = Math.max(0, Math.floor((b[1] - y0) * px + north)), j1 = Math.min(gh - 1, Math.ceil((b[3] - y0) * px + north) + 2);
    const Lr = st.seat ? 16 : 11, wid = st.seat ? 4.6 : 3.4;
    const lob = st.lobe, path = st.path, arms = st.cross;
    for (let j = j0; j <= j1; j++) {
      const y = S.ys(j), ay = S.AY + j - 1;
      for (let i = i0; i <= i1; i++) {
        const k = j * gw + i, x = S.xs(i), ax = S.AX + i - 1;
        // ---- the water kind's own pieces (they may stand on water) ----
        if (st.jetty && deck(S, k, x, y, ax, ay, st.jetty, st, W)) continue;
        if (st.slip && slip(S, k, x, y, ax, ay, st.slip, st)) continue;
        if (st.ford && S.kind[k] === WM.WK.RIVER && ford(S, k, x, y, ax, ay, st.ford, st)) continue;
        if (st.reeds && !lean && reeds(S, k, x, y, ax, ay, st, W)) continue;
        if (S.kind[k] !== 0) continue;
        // ---- the trampled clearing ----
        const dS = Math.hypot(x - st.x, y - st.y);
        let F = 9;
        const tap = 1 - dS / Lr;
        if (tap > 0 && S.road[k] < 8) F = S.road[k] / (1.1 + wid * tap);
        if (path) { const dE = Math.hypot(x - st.E[0], y - st.E[1]); F = Math.min(F, segsDist(path, x, y) / (0.75 + 1.7 * Math.max(0, 1 - dE / 4.5) + 0.6 * Math.max(0, 1 - dS / 4))); }
        if (arms) for (const a of arms) F = Math.min(F, segsDist(a, x, y) / (0.65 + 1.4 * Math.max(0, 1 - dS / 7)));
        if (lob) {
          const dx = x - lob.x, dy = y - lob.y, u = dx * lob.ax + dy * lob.ay, v = -dx * lob.ay + dy * lob.ax;
          F = Math.min(F, Math.hypot(u / lob.ra, v / lob.rb));
        }
        if (F > 1.3) continue;
        F += (vn(x * 0.55, y * 0.55, 501) - 0.5) * 0.5 + (vn(x * 1.6, y * 1.6, 503) - 0.5) * 0.16;
        if (F >= 1) continue;
        const reg = S.snow[k] ? "rime" : RNAME[S.region[k]] || st.style, T = TRAMP[reg] || TRAMP.crown;
        const lt = S.light[k] - L2, li = S.shade[k] || lt < -0.08 ? -1 : lt > 0.06 ? 1 : 0;
        const cur = [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
        const worn = mix(cur, T[2 + li], 0.6);
        let c;
        if (lean) c = F < 0.85 || (F < 1 && bay(ax, ay) > (F - 0.85) / 0.15) ? worn : null;
        else if (F < 0.6) c = vn(x * 0.9, y * 0.9, 511) > 0.64 ? T[1 + li] : T[2 + li];
        else if (F < 0.72) c = bay(ax, ay) > (F - 0.6) / 0.12 ? T[2 + li] : worn;
        else if (F < 0.88) c = worn;
        else c = bay(ax, ay) > (F - 0.88) / 0.12 ? worn : null;
        if (c) { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; S.noTree[k] = 1; }
      }
    }
  }
}
function segsDist(pts, x, y) {
  let d = 1e9;
  for (let n = 1; n < pts.length; n++) { const v = dSeg(x, y, pts[n - 1][0], pts[n - 1][1], pts[n][0], pts[n][1]); if (v < d) d = v; }
  return d;
}
const setc = (S, k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
const getc = (S, k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
// a timber deck lying flat on the water (a landing stage or a jetty): planks across, a lit rail on the sunward side,
// a dark rail away from it, its shadow on the water, posts at the water end
function deck(S, k, x, y, ax, ay, J, st, W) {
  const dx = x - J.ax, dy = y - J.ay, u = dx * J.u[0] + dy * J.u[1], v = -dx * J.u[1] + dy * J.u[0];
  if (u < -0.1 || u > J.L + 0.45) return false;
  const TB = sty(st.style).timber, lw = LWof(S.sun);
  // which side of the deck is the sun's: v > 0 points along (-u.y, u.x)
  const litSide = (-J.u[1] < 0) === lw ? 1 : -1;
  const av = Math.abs(v), hw = J.hw;
  if (av <= hw && u <= J.L) {
    const edge = av > hw - 1 / S.px;
    let c;
    if (edge) c = Math.sign(v) === litSide ? TB[4] : TB[0];
    else c = ((Math.floor(u * S.px)) & 1) ? TB[3] : TB[4];
    if (st.style === "rime" && !edge && ((ax + ay) % 3 === 0)) c = sty("rime").snow[3];
    setc(S, k, c); S.noTree[k] = 1; return true;
  }
  if (S.kind[k] !== 0 && u <= J.L + 0.45) {
    // the posts standing past the end, and the deck's shadow on the water away from the sun
    if (u > J.L && av < hw + 0.2 && av > hw - 0.5) { setc(S, k, TB[0]); return true; }
    if (Math.sign(v) === -litSide && av <= hw + 0.55 && u <= J.L) { setc(S, k, mix(getc(S, k), INK, 0.4)); return true; }
  }
  return false;
}
// a stone slip down the beach into the sea
function slip(S, k, x, y, ax, ay, J, st) {
  const dx = x - J.ax, dy = y - J.ay, u = dx * J.u[0] + dy * J.u[1], v = -dx * J.u[1] + dy * J.u[0];
  if (u < 0 || u > J.L || Math.abs(v) > J.hw) return false;
  const ST = sty(st.style).stone, lw = LWof(S.sun), litSide = (-J.u[1] < 0) === lw ? 1 : -1;
  const edge = Math.abs(v) > J.hw - 1 / S.px, wet = S.kind[k] !== 0;
  let c = edge ? (Math.sign(v) === litSide ? ST[4] : ST[1]) : ((Math.floor(u * S.px * 0.5)) & 1) ? ST[2] : ST[3];
  if (wet) c = mix(c, getc(S, k), 0.45);
  setc(S, k, c); S.noTree[k] = 1; return true;
}
// stepping stones across a narrow river, a pale ripple on each one's downstream side
function ford(S, k, x, y, ax, ay, F, st) {
  const dx = x - F.ax, dy = y - F.ay, u = dx * F.u[0] + dy * F.u[1], v = -dx * F.u[1] + dy * F.u[0];
  if (u < 0 || u > F.L || Math.abs(v) > 0.9) return false;
  const n = Math.round(u / 0.75), cu = n * 0.75, du = u - cu, ST = sty(st.style).stone;
  const fd = dx * F.flow[0] + dy * F.flow[1] - (cu * (F.u[0] * F.flow[0] + F.u[1] * F.flow[1]));
  const r = Math.hypot(du, v);
  if (r < 0.32) { setc(S, k, du < 0 || v < 0 ? ST[4] : ST[2]); return true; }
  if (fd > 0.32 && fd < 0.62 && Math.abs(du) < 0.28) { setc(S, k, mix(getc(S, k), [236, 244, 240], 0.55)); return true; }
  return false;
}
// a reed bank along a lake's edge on both sides of the jetty: upright strokes, lit and shaded, in the shallows and
// on the wet shore
function reeds(S, k, x, y, ax, ay, st, W) {
  const R0 = st.reeds, d = Math.hypot(x - R0.x, y - R0.y);
  if (d > R0.r) return false;
  const J = R0.skip;
  if (J) { const dx = x - J.ax, dy = y - J.ay, u = dx * J.u[0] + dy * J.u[1], v = -dx * J.u[1] + dy * J.u[0]; if (u > -1.4 && u < J.L + 0.8 && Math.abs(v) < 1.7) return false; }
  const inLake = S.kind[k] === WM.WK.LAKE, onShore = S.kind[k] === 0 && (S.lshore[k] || S.wet[k] > 0.75);
  if (!(inLake && S.depth[k] < 0.9) && !onShore) return false;
  if (d > R0.r - 1.6 + vn(x, y, 507) * 1.6) return false;
  const col = h2(ax, 17, 509), run = (ay + Math.floor(col * 5)) % 4;
  if (col < 0.45 || run === 3) return false;
  const RG = WM.REGIONS[S.region[k]], RD = (RG && RG.ground && RG.ground.reed) || DEF_REED;
  const lw = LWof(S.sun), lit = ((ax & 1) === 0) === lw;
  setc(S, k, RD[run === 0 ? (lit ? 4 : 3) : lit ? 2 : 1]);
  return true;
}

// ============================================================ the sprite pass: the stops' props
function sitesSprites(Q, W) {
  const sites = W.sites; if (!sites || Q.px < 2) return;
  const items = [];
  for (const st of sites) {
    if (st.x < Q.x0 - 12 || st.x > Q.x1 + 12 || st.y < Q.y0 - 12 || st.y > Q.y1 + 12) continue;
    for (const p of st.props) {
      const at = propSpot(W, st, p); if (!at) continue;
      items.push({ x: at[0], y: at[1], s: prop(p.kind, st.style, { dir: p.dir, beached: p.beached, seed: st.seed, sun: Q.sun }),
      foot: p.foot, shadow: p.shadow, id: "site:" + st.id + ":" + p.kind });
    }
  }
  emit(Q, items);
}

// a prop's spot, settled once the ways are final (settle and finishWays run after build): nudged off any way, never into
// a marker's keep-out or the water (a boat afloat stays where it was planned); null = no room, the prop is left out
function propSpot(W, st, p) {
  if (p._at !== undefined && p._ways === W.ways.length) return p._at;
  p._ways = W.ways.length;
  const afloat = p.kind === "boat" && !p.beached, ok = (x, y) => afloat ||
    (W.landAt(x, y) && !W.waterAt(x, y) && !WM.onWay(W, x, y, (p.foot || 0.8) + 0.2) && !hidesStop(W, x, y, 10, 10));
  p._at = null;
  for (const [a, b] of [[0, 0], [0, 1.4], [0, -1.4], [1.6, 0], [-1.6, 0], [1.4, 1.4], [-1.4, 1.4], [0, 2.8], [2.8, 0], [-2.8, 0]]) {
    const x = p.x + st.rd[0] * a + st.nn[0] * b, y = p.y + st.rd[1] * a + st.nn[1] * b;
    if (ok(x, y)) { p._at = [x, y]; break; }
  }
  return p._at;
}

// ============================================================ emit: scaled to the bake's px
const SCALED = new WeakMap();
export function scaled(s, k) {
  if (Math.abs(k - 1) < 1e-6) return s;
  let m = SCALED.get(s); if (!m) SCALED.set(s, (m = new Map()));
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
export function emit(Q, items) {
  const k = Q.px / 4;
  for (const it of items) {
    if (!it || !it.s || it.x < Q.x0 || it.x > Q.x1 || it.y < Q.y0 || it.y > Q.y1) continue;
    Q.emit(it.native ? it : { ...it, s: scaled(it.s, k) });
  }
}

// ============================================================ sprite makers
// A drum tower: radius r (art px), wall height h; top "cone" (a roof), "flat" (a crenellated walk) or broken (gutted,
// its top stepped down away from the sun). The foot curve follows the drum's near half.
export function tower(style, o = {}) {
  const st = sty(style), r = o.r ?? 3, wh = o.h ?? 10, top = o.broken ? "broken" : o.top ?? st.top, lw = LWof(o.sun);
  return cached(`sit:tw:${style}:${r}:${wh}:${top}:${o.banner ? 1 : 0}:${lw ? 1 : 0}`, () => drum(st, style, r, wh, top, !!o.banner, lw));
}
function drum(st, style, r, wh, top, banner, lw, s0 = null, cx0 = 0, foot0 = 0) {
  const coneH = top === "cone" ? Math.round(r * 1.8) + 1 : 0, ry = Math.max(1, Math.round(r * 0.45));
  const w = 2 * r + 3, h = wh + coneH + ry * 2 + 6 + (banner ? 6 : 0) + (st.snow ? 1 : 0);
  const s = s0 || sprite(w, h, r + 1, h - 1), cx = s0 ? cx0 : r + 1, foot = s0 ? foot0 : h - 1;
  const S = st.stone, cy = foot - ry - wh;                     // the top ellipse's middle
  const fr = (x) => Math.sqrt(Math.max(0, 1 - (x / (r + 0.5)) ** 2));
  const brk = (x) => (top === "broken" ? Math.round(Math.max(0, (lw ? x : -x) + 1) * 1.2) + ((lw ? x : -x) > r / 3 ? 2 : 0) + (h2(x, 7, 811) < 0.35 ? 1 : 0) : 0);
  for (let x = -r; x <= r; x++) {
    const nx = x / (r + 0.5), side = lw ? -nx : nx, f = fr(x);
    const t0 = 0.48 + 0.4 * side - 0.08 * (1 - f);
    const yb = Math.round(cy + ry * f) + wh, yt = Math.round(cy + ry * f) + brk(x);
    for (let y = yb; y > yt; y--) {
      const course = (y - foot) % 4 === 0 && (x + y) % 3 !== 0 ? -0.1 : 0;
      put(s, cx + x, y, S, t0 + course + (y === yb ? -0.08 : 0));
      if (st.rot && (y >= yb - 1 || (h2(x + cx, 5, 79) < 0.2 && y > yt + 1))) put(s, cx + x, y, st.green, y >= yb - 1 ? 0.3 : 0.12);
    }
    if (top === "broken") {
      put(s, cx + x, yt, S, 0.8);
      if (st.green && h2(x, 3, 813) > 0.45) put(s, cx + x, yt, st.green, 0.6);
    }
  }
  if (top === "flat" || top === "broken") {
    for (let x = -r; x <= r; x++) {
      const f = fr(x), yb = Math.round(cy + ry * f) + brk(x), ya = Math.round(cy - ry * f) + (top === "broken" ? brk(x) + 1 : 0);
      for (let y = ya; y < yb; y++) {
        if (top === "broken") sset(s, cx + x, y, y === ya ? rp(S, 0.7) : HOLE, y === ya ? 0.7 : 0.1);
        else put(s, cx + x, y, S, y === ya ? 0.86 : 0.66);
      }
      if (top === "flat" && ((x + r) & 1) === 0) { put(s, cx + x, ya - 1, S, 0.9); if (Math.abs(x) > r - 2) put(s, cx + x, Math.round(cy + ry * f) - 1, S, 0.8); }
      if (top === "flat" && st.snow && ((x + r) & 1) === 1) sset(s, cx + x, ya, st.snow[3], 0.9);
    }
  } else if (top === "cone") {
    const R0 = st.cone, apex = cy - coneH;
    for (let y = apex; y <= cy + ry; y++) {
      const hw = ((y - apex) / (cy + ry - apex)) * (r + 0.7);
      for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
        if (Math.abs(x) > hw + 0.25) continue;
        const nx = x / (hw + 0.6), side = lw ? -nx : nx, eave = y >= cy + ry - 1;
        let t = 0.45 + 0.42 * side + (eave ? -0.2 : 0);
        put(s, cx + x, y, R0, t);
        if (st.snow && !eave && side > -0.2 && (y - apex) < coneH * 0.7) sset(s, cx + x, y, st.snow[side > 0.3 ? 3 : 2], 0.85);
      }
    }
  }
  if (wh >= 8 && top !== "broken") for (const yy of [Math.round(wh * 0.55), Math.round(wh * 0.22)]) { sset(s, cx + (lw ? 0 : 0), foot - yy, DARK, 0.1); sset(s, cx, foot - yy - 1, DARK, 0.1); }
  if (banner) {
    const ty = top === "cone" ? cy - coneH : cy - ry - 1;
    for (let y = ty - 6; y < ty; y++) sset(s, cx, y, st.timber[1], 0.4);
    for (let y = ty - 6; y < ty - 3; y++) for (let x = 1; x < 4 - (y === ty - 4 ? 1 : 0); x++) sset(s, cx + x, y, y === ty - 6 ? mix(st.banner, [255, 255, 255], 0.2) : st.banner, 0.7);
  }
  s.ink = st.ink; return s;
}
// A square keep (kestrel's): a hipped roof inside a parapet walk, a lit west face column and a shaded east one, slit
// windows in rows, four corner turrets rising over the parapet. broken: roofless, the far parapet stepped down.
export function keep(style, o = {}) {
  const st = sty(style), w = o.w ?? 20, d = o.d ?? 9, wh = o.h ?? 16, broken = o.broken ?? false, lw = LWof(o.sun);
  return cached(`sit:kp:${style}:${w}:${d}:${wh}:${broken ? 1 : 0}:${lw ? 1 : 0}`, () => {
    const tur = 3, top = tur + 2, s = sprite(w + 2, d + wh + top + 2, (w >> 1) + 1, d + wh + top), S = st.stone, X = 1;
    const litX = (x) => (lw ? x < 3 : x >= w - 3), darkX = (x) => (lw ? x >= w - 3 : x < 3);
    for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) {
      const rim = y < 2 || x < 2 || x >= w - 2 || y >= d - 1;
      if (rim) { put(s, X + x, top + y, S, (y < 2 && !broken) || litX(x) ? 0.9 : 0.66); continue; }
      if (broken) { sset(s, X + x, top + y, h2(x, y, 821) > 0.8 && st.green ? rp(st.green, 0.5) : HOLE, 0.1); continue; }
      const hxp = (x - w / 2) / (w / 2 - 2), hyp = (y - d / 2) / (d / 2 - 1), ew = Math.abs(hxp) > Math.abs(hyp) * 1.6;
      const side = ew ? (lw ? -Math.sign(hxp) : Math.sign(hxp)) : hyp < 0 ? 0.25 : -0.15;
      let t = 0.48 + 0.36 * side;
      if (st.snow && t > 0.45) { sset(s, X + x, top + y, st.snow[t > 0.7 ? 3 : 2], 0.85); continue; }
      put(s, X + x, top + y, st.cone, t);
    }
    for (let x = 0; x < w; x += 2) put(s, X + x, top - 1, S, 0.92);
    if (broken) for (let x = 0; x < w; x++) { const dn = lw ? Math.max(0, x - (w >> 1)) >> 1 : Math.max(0, (w >> 1) - x) >> 1; for (let y = top - 1; y < top + Math.min(d - 1, dn); y++) clr(s, X + x, y); }
    for (let y = 0; y < wh; y++) for (let x = 0; x < w; x++) {
      let t = litX(x) ? 0.82 : darkX(x) ? 0.24 : 0.56;
      if (y % 4 === 3 && (x + (y >> 2)) % 5 === 0) t -= 0.12;
      if (y === wh - 1) t -= 0.1;
      put(s, X + x, top + d + y, S, t);
      if (st.rot && (y >= wh - 2 || (h2(x, 6, 83) < 0.16 && y > 1))) put(s, X + x, top + d + y, st.green, y >= wh - 2 ? 0.3 : 0.12);
    }
    for (let x = 4; x < w - 3; x += 5) for (const yy of [Math.round(wh * 0.35), Math.round(wh * 0.7)]) if (yy + 1 < wh - 1) { sset(s, X + x, top + d + yy, DARK, 0.1); sset(s, X + x, top + d + yy + 1, DARK, 0.1); }
    // the door
    for (let y = wh - 4; y < wh; y++) for (let x = (w >> 1) - 1; x <= (w >> 1); x++) sset(s, X + x, top + d + y, HOLE, 0.1);
    // corner turrets: 3 wide, rising tur px over the parapet
    for (const tx of [0, w - 3]) for (const ty of [0, d - 3]) {
      if (broken && ty === 0 && (lw ? tx > 0 : tx === 0)) continue;
      for (let y = top + ty - tur; y < top + ty + 3; y++) for (let x = tx; x < tx + 3; x++) put(s, X + x, y, S, y === top + ty - tur ? 0.92 : litX(x) || x === tx ? 0.78 : 0.4);
      if (st.snow) for (let x = tx; x < tx + 3; x++) sset(s, X + x, top + ty - tur, st.snow[3], 0.9);
    }
    s.ink = st.ink; return s;
  });
}
// A gatehouse: a block with a dark round-headed arch between two drum towers (stone), or two timber posts with a walk
// over an open gateway (timber: palisades). broken: the shade-side tower broken down.
export function gate(style, o = {}) {
  const st = sty(style), w = o.w ?? 15, wh = o.h ?? 10, timber = o.timber ?? false, broken = !!o.broken, lw = LWof(o.sun);
  return cached(`sit:gt:${style}:${w}:${wh}:${timber ? 1 : 0}:${broken ? 1 : 0}:${lw ? 1 : 0}`, () => {
    const h = wh + 12, s = sprite(w + 4, h, (w >> 1) + 2, h - 2), foot = h - 2, cx = (w >> 1) + 2;
    if (timber) {
      const TB = st.timber;
      for (const px0 of [cx - (w >> 1), cx + (w >> 1) - 1]) for (let y = foot - wh - 2; y <= foot; y++) { put(s, px0, y, TB, 0.75); put(s, px0 + 1, y, TB, 0.3); if (y === foot - wh - 2) { put(s, px0, y - 1, TB, 0.9); } }
      for (let x = cx - (w >> 1); x < cx + (w >> 1) + 1; x++) { put(s, x, foot - wh + 1, TB, 0.85); put(s, x, foot - wh + 2, TB, 0.35); if ((x & 1) === 0) put(s, x, foot - wh, TB, 0.6); }
      for (let x = cx - (w >> 1) + 2; x < cx + (w >> 1) - 1; x++) for (let y = foot - wh + 3; y <= foot; y++) if (x === cx - (w >> 1) + 2 || x === cx + (w >> 1) - 2) put(s, x, y, TB, 0.5);
      if (st.snow) for (let x = cx - (w >> 1); x < cx + (w >> 1) + 1; x++) sset(s, x, foot - wh, st.snow[3], 0.9);
      s.ink = st.ink; return s;
    }
    const S = st.stone, bw = w - 6;
    for (let y = foot - wh + 2; y <= foot; y++) for (let x = cx - (bw >> 1); x <= cx + (bw >> 1); x++) put(s, x, y, S, y === foot - wh + 2 ? 0.88 : y === foot ? 0.42 : 0.56);
    for (let x = cx - (bw >> 1); x <= cx + (bw >> 1); x += 2) put(s, x, foot - wh + 1, S, 0.9);
    for (let y = foot - 5; y <= foot; y++) for (let x = cx - 2; x <= cx + 2; x++) if (!(y === foot - 5 && Math.abs(x - cx) === 2)) sset(s, x, y, HOLE, 0.05);
    const rr = 3;
    drum(st, style, rr, wh, broken && !lw ? "broken" : st.top === "cone" ? "flat" : "flat", false, lw, s, cx - (bw >> 1) - 1, foot);
    drum(st, style, rr, wh, broken && lw ? "broken" : "flat", false, lw, s, cx + (bw >> 1) + 1, foot);
    s.ink = st.ink; return s;
  });
}
// A ruin: "tower" a gutted drum, its top broken, fallen blocks at its foot; "hall" a roofless house shell, the wall
// tops round a dark rubbly inside; "wall" a short stretch of curtain broken in steps, its stones fallen out
export function ruin(style, o = {}) {
  const st = sty(style), kind = o.kind || "tower", seed = o.seed ?? 1, lw = LWof(o.sun), S = st.stone;
  return cached(`sit:ru:${style}:${kind}:${seed}:${lw ? 1 : 0}`, () => {
    const rr = rng(seed * 31 + 7);
    if (kind === "tower") {
      const r = 3 + (seed % 2), wh = 9 + (seed % 4), s = sprite(2 * r + 9, wh + 10, r + 2, wh + 8);
      drum(st, style, r, wh, "broken", false, lw, s, r + 2, wh + 8);
      for (let n = 0; n < 4; n++) { const x = r + 2 + (lw ? 1 : -1) * (r + 1 + Math.floor(rr() * 4)), y = wh + 8 - Math.floor(rr() * 2); put(s, x, y, S, 0.8); put(s, x + 1, y, S, 0.35); }
      s.ink = st.ink; return s;
    }
    if (kind === "hall") {
      const w = 11 + Math.floor(rr() * 4), h = 12, s = sprite(w + 2, h + 1, (w >> 1) + 1, h), tp = 5, X = 1;
      for (let y = 1; y <= tp; y++) for (let x = 0; x < w; x++) {
        const edge = x === 0 || x === w - 1 || y === 1;
        if (edge) put(s, X + x, y, S, (lw ? x === w - 1 : x === 0) ? 0.3 : 0.8);
        else sset(s, X + x, y, st.green && h2(x, y, seed) > 0.72 ? rp(st.green, 0.4) : HOLE, 0.1);
      }
      for (let y = tp + 1; y < h; y++) for (let x = 0; x < w; x++) put(s, X + x, y, S, (lw ? x === 0 : x >= w - 2) ? 0.78 : (lw ? x >= w - 2 : x === 0) ? 0.25 : y === tp + 1 ? 0.75 : 0.52);
      const bx = 3 + Math.floor(rr() * (w - 6));
      for (let x = bx; x < bx + 3; x++) { clr(s, X + x, tp + 1); if (x > bx) clr(s, X + x, tp + 2); }
      for (const x of [2, w - 4]) { sset(s, X + x, tp + 4, HOLE, 0.1); sset(s, X + x, tp + 5, HOLE, 0.1); }
      for (let y = h - 3; y < h; y++) sset(s, X + (w >> 1), y, HOLE, 0.1);
      s.ink = st.ink; return s;
    }
    // a fallen wall: 18 px of curtain, broken down in steps toward one end, stones lying before it
    const L = 18, wh = 6, s = sprite(L + 4, wh + 5, 2, wh + 3), foot = wh + 3;
    for (let x = 0; x < L; x++) {
      const b = x < 6 ? wh : x < 9 ? wh - 2 : x < 12 ? wh - 4 : x < 15 ? 1 : 0;
      for (let y = 0; y < b; y++) put(s, x + 2, foot - y, S, 0.56 + ((y % 3 === 1 && (x + y) % 4 === 0) ? -0.12 : 0) + (y === 0 ? -0.1 : 0));
      if (b) { put(s, x + 2, foot - b, S, 0.86); if (x < 6 && (x & 1) === 0) put(s, x + 2, foot - b - 1, S, 0.9); }
      if (b && st.green && h2(x, 1, seed) > 0.6) put(s, x + 2, foot - b, st.green, 0.6);
    }
    for (let n = 0; n < 6; n++) { const x = 10 + Math.floor(rr() * 10), y = foot + (n & 1); put(s, x, y, S, 0.82); put(s, x + 1, y, S, 0.35); }
    s.ink = st.ink; return s;
  });
}
// Small things. dir: the long axis of a boat (world units); beached: drawn up on a strand (no water line)
export function prop(kind, style, o = {}) {
  const st = sty(style), lw = LWof(o.sun), seed = o.seed ?? 1;
  if (kind === "boat") {
    const fl = (seed + Math.round((o.dir ? o.dir[0] : 1) * 3)) & 1;
    return cached(`sit:boat:${style}:${fl}:${o.beached ? 1 : 0}:${lw ? 1 : 0}`, () => {
      const TB = st.timber, s = sprite(12, 5, 6, 3);
      for (let x = 1; x < 11; x++) { put(s, x, 1, TB, 0.85); put(s, x, 2, TB, 0.45); }
      for (let x = 2; x < 10; x++) put(s, x, 3, TB, 0.15);
      put(s, 0, 0, TB, 0.7); put(s, 11, 0, TB, 0.6); put(s, fl ? 4 : 7, 1, TB, 0.2);   // stem and stern posts, a thwart
      if (st.snow && o.beached) for (let x = 3; x < 9; x++) sset(s, x, 1, st.snow[3], 0.9);
      if (!o.beached) for (let x = 2; x < 10; x += 3) sset(s, x, 4, mix(WATERD, [200, 220, 230], 0.35), 0.4);
      s.ink = st.ink; return fl ? flipS(s) : s;
    });
  }
  return cached(`sit:p:${kind}:${style}:${seed % 4}:${lw ? 1 : 0}`, () => {
    const S = st.stone, TB = st.timber, lit = (a, b) => (lw ? a : b);
    let s;
    if (kind === "well") {
      s = sprite(7, 11, 3, 8);
      for (let i = 0; i < 7; i++) { put(s, i, 6, S, 0.86); put(s, i, 7, S, lit(i < 3, i > 3) ? 0.6 : 0.4); put(s, i, 8, S, 0.28); }
      put(s, 0, 5, S, 0.9); put(s, 6, 5, S, 0.6); for (let i = 1; i < 6; i++) sset(s, i, 5, i === 1 || i === 5 ? rp(S, 0.8) : WATERD, 0.3);
      for (const i of [0, 6]) for (let j = 1; j < 5; j++) put(s, i, j, TB, 0.4);
      const RF = style === "crown" ? st.cone : st.roof;
      for (let i = 0; i < 7; i++) put(s, i, 0, RF, (lw === (i < 3)) ? 0.85 : 0.4);
      if (st.snow) for (let i = 0; i < 7; i++) sset(s, i, 0, st.snow[i < 3 === lw ? 3 : 2], 0.9);
    } else if (kind === "signpost") {
      s = sprite(7, 10, 3, 9);
      for (let j = 1; j < 10; j++) put(s, 3, j, TB, j < 2 ? 0.8 : 0.45);
      for (let i = 0; i < 3; i++) put(s, i, 2, TB, 0.85); for (let i = 4; i < 7; i++) put(s, i, 4, TB, 0.7);
    } else if (kind === "cross") {
      s = sprite(7, 11, 3, 10);
      for (let x = 1; x < 6; x++) for (let y = 8; y < 10; y++) put(s, x, y, S, y === 8 ? 0.9 : 0.4);
      for (let y = 1; y < 8; y++) put(s, 3, y, S, 0.72); for (let x = 2; x < 5; x++) put(s, x, 3, S, 0.72);
    } else if (kind === "lantern") {
      s = sprite(3, 9, 1, 8);
      for (let j = 2; j < 9; j++) put(s, 1, j, TB, 0.4); sset(s, 1, 0, rp(TB, 0.2), 0.2);
      sset(s, 1, 1, LAMP, 1); sset(s, 0, 1, rp(TB, 0.4), 0.4); sset(s, 2, 1, rp(TB, 0.4), 0.4);
    } else if (kind === "pole") {
      s = sprite(5, 11, 2, 10);
      for (let j = 3; j < 11; j++) put(s, 2, j, TB, 0.45);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) if (Math.hypot(i - 2, j - 1.5) < 2.3) sset(s, i, j, i === 2 && j === 1 ? rp(S, 0.9) : st.banner, (lw ? i < 2 : i > 2) ? 0.8 : 0.4);
      if (st.snow) sset(s, 2, 0, st.snow[3], 0.9);
    } else if (kind === "netrack") {
      s = sprite(16, 8, 8, 7);
      for (let x = 0; x < 15; x++) { const post = x % 5 === 0; for (let y = post ? 1 : 2; y < (post ? 7 : 5); y++) sset(s, x + 1, y, post ? rp(TB, 0.3) : hx((x + y) & 1 ? "#6a5a44" : "#8a7656"), 0.5); }
    } else if (kind === "fire") {
      s = sprite(6, 4, 3, 2);
      for (const [i, j] of [[0, 2], [5, 2], [1, 3], [4, 3], [1, 1], [4, 1]]) put(s, i, j, S, 0.3);
      for (const [i, j, c] of [[2, 2, 2], [3, 2, 1], [2, 1, 3], [3, 3, 0], [2, 3, 1]]) sset(s, i, j, FIRE[c], 1);
      s.raw = true; s.noInk = true;
    } else if (kind === "tent") {
      const w = 9 + (seed % 3), h = 6, mid = (w - 1) / 2, HD = st.hide;
      s = sprite(w + 2, h + 3, (w >> 1) + 1, h + 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const half = ((j + 1) / h) * (w / 2 + 0.4); if (Math.abs(i - mid) > half) continue;
        const litS = lw ? i < mid : i > mid, ridge = Math.abs(i - mid) < 0.6;
        let t = ridge ? 0.95 : litS ? 0.75 : 0.35; if (j === h - 1) t -= 0.15;
        if (st.snow && j < 2 && litS) { sset(s, i + 1, s.oy - h + j + 1, st.snow[3], 0.9); continue; }
        put(s, i + 1, s.oy - h + j + 1, HD, t);
      }
      const dx = Math.round(mid) + 1; for (let j = 0; j < 3; j++) sset(s, dx, s.oy - j, DARK, 0.1);
      sset(s, dx, s.oy - h, rp(TB, 0.1), 0.3);
    } else if (kind === "stakes") {
      s = sprite(9, 7, 4, 5);
      for (let k = 0; k < 4; k++) { const i = 1 + k * 2, hg = 3 + ((h2(seed, k, 3) * 2) | 0); for (let j = 0; j < hg; j++) put(s, i, 5 - j, TB, j === hg - 1 ? 0.85 : 0.35); }
    } else if (kind === "watch") {
      // a timber watch platform: four poles, a plank floor up high, an awning (hide, or snow-laden turf)
      s = sprite(11, 20, 5, 18);
      for (const i of [1, 9]) for (let j = 0; j < 13; j++) put(s, i, 18 - j, TB, lit(i === 1, i === 9) ? 0.6 : 0.2);
      for (const i of [3, 7]) for (let j = 0; j < 11; j++) put(s, i, 17 - j, TB, 0.35);
      for (let i = 0; i < 11; i++) { put(s, i, 6, TB, 0.85); put(s, i, 7, TB, 0.3); if (i % 3 === 0) put(s, i, 5, TB, 0.6); }
      for (let j = 0; j < 4; j++) for (let i = 1 + (j >> 1); i < 10 - (j >> 1); i++) {
        if (st.snow) sset(s, i, 4 - j, st.snow[(lw ? i < 5 : i > 5) ? 3 : 1], 0.8);
        else put(s, i, 4 - j, st.hide, (lw ? i < 5 : i > 5) ? 0.75 : 0.35);
      }
      for (let j = 0; j < 3; j++) for (let i = 2; i < 9; i += 2) put(s, i, 8 + j * 3, TB, 0.15);
    } else if (kind === "beacon") {
      // a beacon: a stone drum (crown, hollow) or a timber A-frame stack (greenwood, rime), a fire basket on top
      const stoneB = style === "crown" || style === "hollow";
      s = sprite(11, 16, 5, 15);
      if (stoneB) drum(st, style, 3, 6, "flat", false, lw, s, 5, 15);
      else for (let j = 0; j < 8; j++) { const hw = 4 - (j >> 1); for (let i = -hw; i <= hw; i++) if (Math.abs(i) === hw || j % 3 === 0) put(s, 5 + i, 15 - j, TB, (lw ? i < 0 : i > 0) ? 0.7 : 0.3); }
      const ty = stoneB ? 6 : 7;
      for (let i = 3; i < 8; i++) put(s, i, ty, TB, 0.2);
      for (const [i, j, c] of [[4, -1, 1], [5, -1, 2], [6, -1, 1], [5, -2, 3], [4, -2, 2], [5, -3, 2], [6, -2, 1]]) sset(s, i, ty + j, FIRE[c], 1);
    } else if (kind === "rubble") {
      s = sprite(16, 8, 8, 4);
      const r2 = rng(seed + 7);
      for (let k = 0; k < 9; k++) { const x = (r2() * 13) | 0, y = 1 + ((r2() * 5) | 0), w = 2 + ((r2() * 2) | 0); for (let i = 0; i < w; i++) { put(s, x + i, y, S, 0.9); put(s, x + i, y + 1, S, (lw ? i === w - 1 : i === 0) ? 0.2 : 0.45); } }
    } else {
      s = sprite(1, 1, 0, 0);
    }
    s.ink = st.ink; return s;
  });
}

// ============================================================ wallRun: a curtain wall or palisade along a polyline
// Rasterised ONCE in absolute art px (so its walk, face, merlons and outline are one piece whatever window bakes it),
// then cut into pieces of ~3 units along its length, each a sprite (its own ink, no stage outline) with its foot on the
// wall's centre line, so the pieces sort among houses and trees. Towers at corners (> 35 degrees), at the ends of an
// open run and every towerEvery units; gates where a way or the march crosses it (or at gateAt: distances along);
// breaches (distances [[a0, a1], ...] or a count) broken down in steps with rubble.
const RUNS = new Map();
export function wallRun(pts, style, o = {}) {
  const W = o.W, px = o.px ?? 4, lw = LWof(o.sun), st = sty(style);
  const pal = o.kind === "palisade";
  const key = o.key ? `${o.key}:${px}:${lw ? 1 : 0}` : JSON.stringify([pts, style, px, lw, o.kind, o.h, o.thick, o.closed, o.towers, o.towerR, o.towerEvery, o.gates, o.gateAt, o.breaches, o.seed]);
  let got = RUNS.get(key); if (got) return got;
  const k4 = px / 4, hp = Math.max(1, Math.round((o.h ?? (pal ? 6 : 9)) * k4)), T = o.thick ?? (pal ? 0.4 : 1.0);
  const sun = o.sun || sunOf("noon"), H = (x, y) => (W ? W.heightAt(x, y) : 0);
  const P = o.closed ? [...pts, pts[0]] : pts.slice();
  const cum = [0]; for (let n = 1; n < P.length; n++) cum.push(cum[n - 1] + Math.hypot(P[n][0] - P[n - 1][0], P[n][1] - P[n - 1][1]));
  const tot = cum[cum.length - 1];
  const at = (a) => { let n = 1; while (n < P.length - 1 && cum[n] < a) n++; const t = clamp((a - cum[n - 1]) / (cum[n] - cum[n - 1] || 1)); return [P[n - 1][0] + (P[n][0] - P[n - 1][0]) * t, P[n - 1][1] + (P[n][1] - P[n - 1][1]) * t, n - 1]; };
  // gates
  const gaps = [], gatesAt = [];
  if (W && o.gates !== false) {
    let run0 = -1;
    for (let a = 0; a <= tot + 0.01; a += 0.25) {
      const [x, y] = at(a), on = WM.onWay(W, x, y, 0.15);
      if (on && run0 < 0) run0 = a;
      if ((!on || a + 0.25 > tot) && run0 >= 0) { const m = (run0 + a) / 2; gatesAt.push(m); run0 = -1; }
    }
  }
  for (const g of o.gateAt || []) gatesAt.push(g);
  const gw = pal ? 1.4 : 1.9;
  for (const g of gatesAt) gaps.push([g - gw, g + gw]);
  // breaches
  let br = [];
  if (Array.isArray(o.breaches)) br = o.breaches.slice();
  else if (o.breaches > 0) { const r2 = rng((o.seed ?? 1) * 17 + 3); for (let n = 0; n < o.breaches; n++) { const c = tot * (0.15 + 0.7 * r2()), l = 1.2 + r2() * 1.8; br.push([c - l, c + l]); } }
  // towers
  const towers = [];
  if (o.towers !== false) {
    const nV = P.length;
    for (let n = 0; n < nV; n++) {
      const isEnd = !o.closed && (n === 0 || n === nV - 1);
      if (o.closed && n === nV - 1) continue;
      let turn = 0;
      const a = o.closed ? P[(n - 1 + nV - 1) % (nV - 1)] : P[n - 1], b = P[n], c = o.closed ? P[(n + 1) % (nV - 1)] : P[n + 1];
      if (a && c) { const a1 = Math.atan2(b[1] - a[1], b[0] - a[0]), a2 = Math.atan2(c[1] - b[1], c[0] - b[0]); turn = Math.abs(((a2 - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); }
      if (isEnd || turn > 0.6) towers.push(cum[n]);
    }
    if (o.towerEvery > 0) for (let a = o.towerEvery; a < tot - o.towerEvery * 0.5; a += o.towerEvery) if (!towers.some((t) => Math.abs(t - a) < o.towerEvery * 0.5)) towers.push(a);
  }
  const tr = o.towerR ?? (pal ? 2 : 4), trU = (tr + 0.5) / 4;
  const inGap = (a) => gaps.some(([g0, g1]) => a > g0 && a < g1);
  const nearT = (a) => towers.some((t) => Math.abs(t - a) < trU * 0.8);
  const hAt = (a) => {
    for (const [b0, b1] of br) if (a > b0 && a < b1) { const m = Math.min(a - b0, b1 - a); return m > 0.9 ? 0 : Math.max(0, Math.round(hp * (1 - Math.ceil(m / 0.3) * 0.3))); }
    return hp;
  };
  // the raster: absolute art px -> [colour, lk, piece]
  const MAPX = new Map(), ds = 0.4 / px, PIECE = 3;
  const S = st.stone, TB = st.timber, Rm = pal ? TB : S;
  for (let n = 1; n < P.length; n++) {
    let A = P[n - 1], B = P[n], a0 = cum[n - 1], a1 = cum[n], rev = false;
    if (B[1] < A[1]) { [A, B] = [B, A]; rev = true; }            // north to south, so the near face wins
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / len, uy = (B[1] - A[1]) / len;
    let nx = -uy, ny = ux; if (ny < 0 || (Math.abs(ny) < 1e-6 && nx < 0)) { nx = -nx; ny = -ny; }
    const lit = clamp(0.35 + 0.65 * (nx * sun.L[0] + ny * sun.L[1] + 0.15 * sun.L[2]));
    const NE = Math.max(2, Math.ceil(T * px / 0.8) + 1);         // the thickness, filled: walk rows, then the near face
    for (let ei = 0; ei < NE; ei++) {
      const e = -T / 2 + (T * ei) / (NE - 1), south = ei === NE - 1;
      for (let s = 0; s <= len + 1e-6; s += ds) {
        const a = rev ? a1 - s : a0 + s;
        if (inGap(a) || nearT(a)) continue;
        const hg = hAt(a), x = A[0] + ux * s + nx * e, y = A[1] + uy * s + ny * e;
        const X = Math.floor(x * px), Y = Math.floor((y - H(x, y) * LIFT) * px), piece = Math.floor(a / PIECE);
        const set = (yy, c, lk) => MAPX.set(yy * 1e6 + X, [c, lk, piece]);
        if (hg === 0) { if (h2(X, Y, 71) < 0.5) set(Y, rp(Rm, 0.75), 0.7); continue; }
        if (!south) { for (let z = 0; z <= hg; z++) set(Y - z, rp(Rm, pal ? 0.62 : 0.72), 0.7); continue; }
        for (let z = 0; z < hg; z++) {
          let t = 0.3 + 0.5 * lit;
          if (st.rot && !pal && (z < 1 || (h2(X, 3, 77) < 0.18 && z < hg - 1))) { set(Y - z, rp(st.green, z < 1 ? 0.3 : 0.15), 0.2); continue; }
          if (!pal && (Y - z) % 3 === 1 && (X + ((Y - z) >> 1)) % 4 === 0) t -= 0.12;
          if (pal && (X & 1)) t -= 0.1;
          if (z === 0) t -= 0.1;
          set(Y - z, rp(Rm, t), t);
        }
        set(Y - hg, rp(Rm, 0.88), 0.85);
        if (st.snow) set(Y - hg, st.snow[3], 0.9);
        if (hg === hp && (X & 1) === 0) set(Y - hg - 1, st.snow ? st.snow[3] : rp(Rm, 0.92), 0.9);
      }
    }
  }
  // the ink (the stage's own rule, applied across the whole run so the pieces meet with no line)
  const side = (sun.L[0] <= 0 ? 1 : -1), ink = st.ink || INK;
  const pieces = new Map();
  for (const [key2, [c, lk, piece]] of MAPX) {
    const Y = Math.floor(key2 / 1e6), X = key2 - Y * 1e6;
    const e = (dx, dy) => !MAPX.has((Y + dy) * 1e6 + X + dx);
    let cc = c;
    if (e(0, 1) || e(side, 0)) cc = tint(c, 0.62, ink); else if (e(0, -1) || e(-side, 0)) cc = tint(c, 0.28, ink);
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
    items.push({ x: fx, y: fy, s, foot: T, native: true, id: (o.id || "wall") + ":" + piece });
  }
  // towers and gates (drawn at 4 px; emit scales them)
  for (const t of towers) {
    const [x, y] = at(t);
    items.push({ x, y: y + 0.05, s: pal ? towerTimber(style, lw) : tower(style, { r: tr, h: Math.round((o.h ?? 9) * 1.4) + 2, top: o.towerTop ?? (style === "crown" ? "cone" : "flat"), sun }), foot: trU, id: (o.id || "wall") + ":tower" });
  }
  for (const g of gatesAt) {
    const [x, y] = at(g);
    items.push({ x, y: y + 0.1, s: gate(style, { timber: pal, w: pal ? 13 : 15, h: Math.round((o.h ?? (pal ? 6 : 9)) * 1.3) + 1, sun }), foot: 1, onRoad: true, id: (o.id || "wall") + ":gate" });
  }
  for (const b of br) { const m = (b[0] + b[1]) / 2; if (m > 0 && m < tot) { const [x, y] = at(m); items.push({ x, y: y + 0.4, s: prop("rubble", style, { seed: Math.round(m * 7), sun }), foot: 1, shadow: 0.3, id: (o.id || "wall") + ":rubble" }); } }
  // the native pieces were built at px; scale the rest in emit
  RUNS.set(key, items);
  if (RUNS.size > 400) RUNS.delete(RUNS.keys().next().value);
  return items;
}
// a palisade's corner: a timber tower (a stake-walled stand)
function towerTimber(style, lw) {
  const st = sty(style);
  return cached(`sit:tt:${style}:${lw ? 1 : 0}`, () => {
    const s = sprite(9, 16, 4, 15), TB = st.timber;
    for (let x = 0; x < 9; x++) for (let y = 4; y < 16; y++) {
      if ((x === 0 || x === 8) && y < 6) continue;
      put(s, x, y, TB, (lw ? x < 3 : x > 5) ? 0.7 : x === 4 ? 0.55 : 0.32 - (y === 15 ? 0.1 : 0));
    }
    for (let x = 0; x < 9; x += 2) put(s, x, 3, TB, 0.85);
    for (let x = 1; x < 8; x++) for (let y = 0; y < 3; y++) if (Math.abs(x - 4) <= 3 - y) {
      if (st.snow) sset(s, x, y, st.snow[(lw ? x < 4 : x > 4) ? 3 : 1], 0.85); else put(s, x, y, st.hide, (lw ? x < 4 : x > 4) ? 0.75 : 0.35);
    }
    sset(s, 4, 9, DARK, 0.1); sset(s, 4, 10, DARK, 0.1);
    s.ink = st.ink; return s;
  });
}

// ============================================================ outposts and camps
// outpost(style, { W, px, sun, x, y, kind, ang, seed, id }): a watch (a timber platform, or a stone tower in the
// Crownlands and the fen), a beacon, or a small fort: a walled quad with one corner cut (never an oval), towers at its
// corners, a tower inside, a gate where a way crosses it or else on its side nearest the camera.
export function outpost(style, o = {}) {
  const { x, y } = o, kind = o.kind || "watch", sun = o.sun, id = o.id || `outpost:${Math.round(x)},${Math.round(y)}`;
  if (kind === "watch") {
    const stone = style === "crown" || style === "hollow";
    return [{ x, y, s: stone ? tower(style, { r: 2, h: 14, top: style === "hollow" ? "broken" : "cone", sun }) : prop("watch", style, { sun }), foot: 0.8, id }];
  }
  if (kind === "beacon") return [{ x, y, s: prop("beacon", style, { sun }), foot: 0.9, id }];
  const ang = o.ang ?? 0, c = Math.cos(ang), s = Math.sin(ang), seed = o.seed ?? 1;
  const hwx = 4.5 + h2(seed, 1, 31) * 1.5, hwy = 3 + h2(seed, 2, 31);
  const cut = 1.6 + h2(seed, 3, 31) * 1.2;
  const loc = [[-hwx, -hwy], [hwx - cut, -hwy], [hwx, -hwy + cut], [hwx, hwy], [-hwx, hwy]];
  const pts = loc.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]);
  // the gate: on the side whose outward normal faces most south, unless a way crosses
  let gateAt;
  {
    const cum = [0]; for (let n = 1; n <= pts.length; n++) cum.push(cum[n - 1] + Math.hypot(pts[n % pts.length][0] - pts[n - 1][0], pts[n % pts.length][1] - pts[n - 1][1]));
    let best = -2, bm = 0;
    for (let n = 0; n < pts.length; n++) {
      const A = pts[n], B = pts[(n + 1) % pts.length], mx = (A[0] + B[0]) / 2 - x, my = (A[1] + B[1]) / 2 - y, l = Math.hypot(mx, my) || 1;
      if (my / l > best) { best = my / l; bm = (cum[n] + cum[n + 1]) / 2; }
    }
    gateAt = [bm];
  }
  const items = wallRun(pts, style, { W: o.W, px: o.px, sun, closed: true, h: 5, towerR: 2, gateAt, id, key: `op:${id}:${style}` });
  items.push({ x: x - 1.2 * s, y: y - 1.2 * c - 0.3, s: style === "rime" || style === "greenwood" ? prop("watch", style, { sun }) : tower(style, { r: 3, h: 12, top: style === "hollow" ? "broken" : undefined, banner: style !== "hollow", sun }), foot: 0.9, id: id + ":tower" });
  return items;
}
// camp(style, { W, px, sun, x, y, r, n, seed, palisade, gateDir, id }): tents in a loose cluster round a fire (never a
// ring), stakes, and an optional palisade on an uneven polygon, open toward gateDir (radians; default south).
export function camp(style, o = {}) {
  const { x, y } = o, r = o.r ?? 6, n = o.n ?? Math.round(r * 1.1), seed = o.seed ?? 1, sun = o.sun, id = o.id || `camp:${Math.round(x)},${Math.round(y)}`;
  const items = [], rr = rng(seed * 97 + 11), spots = [];
  items.push({ x, y, s: prop("fire", style, { sun }), foot: 0.5, shadow: 0, id: id + ":fire" });
  for (let t = 0; t < n * 6 && spots.length < n; t++) {
    const a = rr() * Math.PI * 2, d = r * (0.3 + 0.62 * Math.sqrt(rr())), px_ = x + Math.cos(a) * d * 1.25, py_ = y + Math.sin(a) * d * 0.8;
    if (spots.some(([qx, qy]) => Math.hypot(qx - px_, qy - py_) < 2.6)) continue;
    if (o.W && (!o.W.landAt(px_, py_) || o.W.waterAt(px_, py_) || WM.onWay(o.W, px_, py_, 0.8))) continue;
    spots.push([px_, py_]);
    items.push({ x: px_, y: py_, s: prop("tent", style, { seed: Math.floor(rr() * 4), sun }), foot: 1.1, id: id + ":tent" });
  }
  for (let t = 0; t < 3; t++) { const a = rr() * Math.PI * 2; items.push({ x: x + Math.cos(a) * r * 0.9, y: y + Math.sin(a) * r * 0.6, s: prop("stakes", style, { seed: t, sun }), foot: 0.7, id: id + ":stakes" }); }
  if (o.palisade) {
    const g = o.gateDir ?? Math.PI / 2, N = 7, pts = [];
    for (let k = 0; k <= N; k++) {
      const a = g + 0.45 + (k / N) * (Math.PI * 2 - 0.9), rad = r * (1.35 + (rr() - 0.5) * 0.35);
      pts.push([x + Math.cos(a) * rad * 1.2, y + Math.sin(a) * rad * 0.85]);
    }
    items.push(...wallRun(pts, style, { W: o.W, px: o.px, sun, kind: "palisade", towers: false, gates: false, id: id + ":palisade", key: `cp:${id}:${style}` }));
  }
  return items;
}

// ============================================================ install
export function install(M) {
  M.register("sites", sitesLayer, "woods");
  M.registerSprites("sites", sitesSprites);
}
export { sitesLayer, sitesSprites };
