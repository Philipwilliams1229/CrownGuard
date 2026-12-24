// ============ THE WORLD MAP: the Greenwood's thirteen ordinary level seats (the paint run, 2026-12-13) ============
// One place file (brief: scratchpad greenwood-artist-brief.md; look: concept/worldmap/style-greenwood-r2.js / -fix.js and
// style-delta-border.js, their recipes, never their positions). sites.js already gives every stop a trampled clearing, a
// track to its water and a few props; this file makes each of the Greenwood's ordinary seats (not gw4 the Barrowfields,
// not gw5 the Warrens) a small, readable place that shows its board's water kind, no two alike:
//   gw1 The Vale Road        a coaching inn at the crossroads, its stable and yard, a milestone
//   gw2 Thornbrook Ford      stepping stones across the Gullwater below the bridge, the ford-keeper's cottage
//   gullwick Gullwick Sands  Gullhaven: fishers' cottages along the lane to the slip, crofts behind, a stone harbour arm
//   millrace Millrace        a stone watermill on the Thornbrook: its wheel, a weir above it, the miller's house
//   foxmere Foxmere          a fisher's reed-thatched cottage on Fox Pond, eel traps in the water, a drying rack
//   gw3 Oakmere Hollow       old oaks round the hollow of Oak Pond, the woodcutter's hut, log stacks
//   bramblewick Bramblewick  a steading by the tarn inside bramble hedges, a barn, a rick, bee skeps
//   wolfrun Wolfrun Ford     the wolf-watch: a timber watch platform by the ford, the warden's lodge, a pelt rack
//   thistlecrag Thistlecrag  a stacked-loaf crag with a broken watchtower on it, scree and thistles round its foot
//   kingstones The Kingstones a ruined royal hunting lodge (a roofless hall, a fallen wall), the king's spring, deer
//   ravenscar Ravenscar      a beacon on the headland over the sea, the watchman's hut, crows wheeling
//   blackbriar Blackbriar    a burnt-out farmstead in a thorn thicket, a goblin totem and stakes by the road
//   cinderholt Cinderholt    a burnt hamlet along its lane: charred roof frames, ash ground, a gutted chapel, smoke
//
// HOW: build(W, M) lays every seat's things at NOMINAL world points (offsets from the stop, the water found from the
// world's rivers, lakes and coast) and claims the ground under them (small circles, noTrees). The things are SETTLED once,
// lazily, after every build has run (the ways are final then): each is nudged off every way, off the water, out of the
// marker's keep-out (hidesStop) and off its neighbours, or left out. The layer "ground" paints the seats' ground (yards,
// crofts, ash, thorns, thistles, scree, stepping stones, a weir, a harbour arm, the spring) only inside those shapes; the
// sprite pass stands the things up. Everything is world-keyed: the same items for the same world rect in every window.
import { R, hx, mix, clamp, h2, vn, rng, pick, dSeg, bay } from "../kit/core.js";
import { sprite, sset, cached, flip as flipS } from "../kit/stamp.js";
import { emit, prop, ruin, hidesStop } from "../kit/sites.js";
import { houseSprite } from "../kit/settle.js";

const ID = "greenwood-seats", OWN = "place:" + ID;
let MM = null;   // world.js, kept from build (onWay, WK)

// ======================================================================= colour (the approved Greenwood patch)
const TILE = R("#57241e", "#763125", "#95422f", "#b3583a", "#cb7656", "#de9878");
const THATCH = R("#5a4425", "#74572d", "#8f6e37", "#a88645", "#c09f5b", "#d4b876");
const REEDT = R("#5a4a34", "#74603e", "#8e784c", "#a8915e", "#bba46e");
const SLATE = R("#33344a", "#45485f", "#595e76", "#71788e", "#8c94a6");
const WALL = R("#968669", "#b3a17e", "#cdbd98", "#e2d4af", "#efe5c8");
const STONE = R("#5e5758", "#776e6c", "#908680", "#a99e94", "#c1b7a8", "#d6ccbc");
const TIMBER = R("#3a291b", "#523b27", "#6c5134", "#866942", "#a08458");
const BARK = R("#2e2117", "#45321f", "#5e462c");
const OAK = R("#1f3c1e", "#2b5225", "#3a692d", "#4d8236", "#669c41", "#85b552", "#a6ca68");
const ROCK = R("#342f30", "#4b4543", "#635b56", "#7d746b", "#988e82", "#b3a998", "#cdc4b0");
const WHEAT = R("#8a6e2e", "#a38538", "#bb9c44", "#cfb257", "#dfc66f", "#ebd78d");
const FALLOW = R("#5a4630", "#6e5738", "#836843", "#977a50", "#a98c60");
const LUSH = R("#2d5027", "#38662c", "#467a31", "#558d38", "#68a043");
const BARLEY = R("#68772f", "#7f8e38", "#96a444", "#acb654", "#c1c76a");
const TRAMP = R("#5e5034", "#74643f", "#8a784c", "#9e8c5c", "#b0a06e");
const HEDGE = R("#1b351c", "#24441f", "#2f5525", "#3c682c", "#4e7d35");
const THORN = R("#141e16", "#1b2a1c", "#243522", "#2e4228", "#3a5130");
const CHAR = R("#17130f", "#241e19", "#332a23", "#43382f", "#54483d");
const ASH = R("#3e3a37", "#514c47", "#666059", "#7c756c", "#938b80");
const THISTLE = R("#4e2a56", "#6a3a74", "#8a5296", "#a874b4");
const SMOKE = R("#5c5862", "#78747e", "#96929a", "#b4b0b6");
const WATER = R("#80c0b4", "#5aa2a6", "#418699", "#326d88");
const FOAM = R("#cfe9e2", "#e6f5ef");
const BERRY = hx("#3a1630"), EMBER = hx("#c8501c"), WIN = hx("#2c2838"), DOOR = hx("#3a2418"), HOLE = hx("#161214");
const BONE = R("#8e8876", "#bab4a0", "#ddd8c4"), RAG = R("#5a1e18", "#7a2e22", "#9a4030");
const PELT = R("#3e3a36", "#5a544c", "#7a7266", "#9a9284");
const DEER = R("#4a2e1a", "#6a4226", "#8a5a34", "#a8764a");

const rp = (ramp, t) => ramp[clamp(Math.round(t * (ramp.length - 1)), 0, ramp.length - 1)];
const put = (s, i, j, ramp, t) => sset(s, i, j, rp(ramp, t), clamp(t, 0, 1));
const LW = (sun) => sun.L[0] <= 0;
const sk = (sun) => sun.id || (LW(sun) ? "w" : "e");

// ======================================================================= the seats (nominal layout)
// Each seat: things { k (sprite kind), x, y, foot (units), h / w (art px, for the marker check), wet (stands on water),
// dz, opts } and ground shapes { t, ... } in WORLD units, made from the stop (st) and the water found at build time.
const SEAT_IDS = ["gw1", "gw2", "gullwick", "millrace", "foxmere", "gw3", "bramblewick", "wolfrun", "thistlecrag",
  "kingstones", "ravenscar", "blackbriar", "cinderholt"];

// the nearest point of a river (centre line) to (x, y): { cx, cy, fx, fy, hw }
function riverNear(W, x, y, far = 40) {
  let best = null;
  for (const s of W.rivIx.segs) {
    if (s.name && /braid/.test(s.name)) continue;
    const dx = s.bx - s.ax, dy = s.by - s.ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((x - s.ax) * dx + (y - s.ay) * dy) / l2), cx = s.ax + t * dx, cy = s.ay + t * dy, d = Math.hypot(cx - x, cy - y);
    if (d < far && (!best || d < best.d)) best = { d, cx, cy, fx: s.fx, fy: s.fy, hw: s.hw };
  }
  return best;
}
// walk the river's centre line from (x, y) by `dist` units along its flow (negative: upstream)
function alongRiver(W, x, y, dist) {
  let r = riverNear(W, x, y); if (!r) return null;
  const n = Math.max(1, Math.round(Math.abs(dist) / 1.5)), st = dist / n;
  let px = r.cx, py = r.cy;
  for (let k = 0; k < n; k++) { const q = riverNear(W, px + r.fx * st, py + r.fy * st, 8); if (!q) break; r = q; px = q.cx; py = q.cy; }
  return r;
}
function coastNear(W, x, y) {
  let best = null;
  for (const s of W.coastIx.segs) {
    const dx = s.bx - s.ax, dy = s.by - s.ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((x - s.ax) * dx + (y - s.ay) * dy) / l2), cx = s.ax + t * dx, cy = s.ay + t * dy, d = Math.hypot(cx - x, cy - y);
    if (!best || d < best.d) best = { d, cx, cy, sx: dx / Math.sqrt(l2), sy: dy / Math.sqrt(l2) };
  }
  return best;
}
const lakeOf = (W, name) => W.lakes.find((m) => m.name === name);

function layout(W, id, st) {
  const X = st.x, Y = st.y, T = [], G = [];
  const at = (dx, dy) => [X + dx, Y + dy];
  const th = (k, dx, dy, o = {}) => T.push({ k, x: X + dx, y: Y + dy, foot: 1, h: 12, w: 10, ...o });
  const thW = (k, x, y, o = {}) => T.push({ k, x, y, foot: 1, h: 12, w: 10, ...o });
  switch (id) {
    case "gw1": {   // the Vale Road: a coaching inn west of the road, north of the crossroads
      th("inn", -9.5, -4.2, { foot: 2, h: 18, w: 18 });
      th("stable", -14.5, -8.6, { foot: 1.6, h: 13, w: 13 });
      th("rick", -17.6, -6.2, { foot: 0.7, h: 4, w: 5 });
      th("trough", -6.2, -7.4, { foot: 0.5, h: 3, w: 5 });
      th("innsign", -5.6, -3.6, { foot: 0.4, h: 10, w: 5 });
      th("milestone", 2.6, -6.5, { foot: 0.4, h: 4, w: 3 });
      th("garden", -13.6, -1.6, { foot: 1.2, h: 2, w: 10, flat: true });
      G.push({ t: "yard", x: X - 11, y: Y - 6.4, ra: 6.2, rb: 3.6, ang: -0.35, seed: 11 });
      break;
    }
    case "gw2": {   // Thornbrook Ford: stepping stones below the bridge, the ford-keeper's cottage on the north-east bank
      const r = alongRiver(W, X, Y, 13); if (!r) break;
      let px = -r.fy, py = r.fx; if (px < 0) { px = -px; py = -py; }      // across the flow, toward the east bank
      const L = r.hw + 1.0;
      G.push({ t: "stones", ax: r.cx - px * L, ay: r.cy - py * L, bx: r.cx + px * L, by: r.cy + py * L, fx: r.fx, fy: r.fy, seed: 21 });
      const cx = r.cx + px * (r.hw + 5.2) - r.fx * 1.5, cy = r.cy + py * (r.hw + 5.2) - r.fy * 1.5;
      thW("cottage", cx, cy, { foot: 1.4, h: 13, w: 11, look: { w: 9, d: 5, wh: 4, roof: THATCH, wall: WALL, chim: true, frame: true } });
      thW("garden", cx + px * 2.2 + r.fx * 2.4, cy + py * 2.2 + r.fy * 2.4, { foot: 1.2, h: 2, w: 10, flat: true });
      thW("stakes", r.cx - px * (L + 1.4) + r.fx * 1.8, r.cy - py * (L + 1.4) + r.fy * 1.8, { foot: 0.5, h: 5, w: 8 });
      G.push({ t: "path", pts: [[cx - px * 1.4, cy - py * 1.4], [r.cx + px * (L + 0.2), r.cy + py * (L + 0.2)]], w: 0.45, seed: 22 });
      G.push({ t: "path", pts: [[r.cx - px * (L + 0.2), r.cy - py * (L + 0.2)], [r.cx - px * (L + 4.5) - r.fx * 1.5, r.cy - py * (L + 4.5) - r.fy * 1.5]], w: 0.4, seed: 23, fade: true });
      G.push({ t: "yard", x: cx - px * 0.6, y: cy - py * 0.6 + 1.2, ra: 2.8, rb: 1.8, ang: Math.atan2(py, px), seed: 24 });
      break;
    }
    case "gullwick": {   // Gullhaven: cottages along the lane from the stop down to the slip, crofts behind, a harbour arm
      const c = coastNear(W, X, Y); if (!c) break;
      const d = Math.hypot(c.cx - X, c.cy - Y) || 1, ux = (c.cx - X) / d, uy = (c.cy - Y) / d;   // toward the sea
      const nx = -uy, ny = ux;     // across the lane
      const looks = [{ roof: THATCH, wall: WALL }, { roof: TILE, wall: WALL }, { roof: THATCH, wall: STONE }, { roof: REEDT, wall: WALL }];
      const spots = [[0.34, 1], [0.47, -1], [0.6, 1], [0.72, -1]];
      spots.forEach(([t, sd], n) => {
        const lx = X + ux * d * t + nx * sd * 2.9, ly = Y + uy * d * t + ny * sd * 2.9;
        thW("cottage", lx, ly, { foot: 1.3, h: 12, w: 10, look: { w: 8 + (n & 1), d: 5, wh: 4, chim: n !== 2, frame: n === 0, ...looks[n] } });
        const bx = lx + nx * sd * 3.5, by = ly + ny * sd * 3.5;   // the croft runs back from the house, away from the lane
        G.push({ t: "croft", x: bx, y: by, hu: 2.3, hv: 1.25, ang: Math.atan2(ny, nx), seed: 31 + n });
      });
      // the harbour arm: from the shore south of the slip, curving out round a little anchorage
      const sx = c.cx - nx * 3.2, sy = c.cy - ny * 3.2;
      const arm = [[sx - ux * 0.5, sy - uy * 0.5], [sx + ux * 3, sy + uy * 3], [sx + ux * 5.6 + nx * 1.6, sy + uy * 5.6 + ny * 1.6], [sx + ux * 6.6 + nx * 4.2, sy + uy * 6.6 + ny * 4.2]];
      G.push({ t: "mole", pts: arm, w: 0.75, seed: 33 });
      thW("boat", sx + ux * 3.6 + nx * 3.0, sy + uy * 3.6 + ny * 3.0, { foot: 0.6, h: 5, w: 12, wet: true, dir: [nx, ny] });
      thW("pots", X + ux * d * 0.86 - nx * 2.4, Y + uy * d * 0.86 - ny * 2.4, { foot: 0.5, h: 4, w: 6 });
      thW("netrack", X + ux * d * 0.84 + nx * 3.4, Y + uy * d * 0.84 + ny * 3.4, { foot: 0.9, h: 7, w: 16 });
      break;
    }
    case "millrace": {   // a stone watermill on the Thornbrook above the bridge, its wheel in the race, a weir above
      const r = alongRiver(W, X, Y, -10); if (!r) break;
      let px = -r.fy, py = r.fx; if (px < 0) { px = -px; py = -py; }    // the east bank
      const mx = r.cx + px * (r.hw + 3.1), my = r.cy + py * (r.hw + 3.1);
      thW("mill", mx, my, { foot: 1.8, h: 20, w: 14 });
      thW("wheel", r.cx + px * (r.hw - 0.2) + r.fx * 0.4, r.cy + py * (r.hw - 0.2) + r.fy * 0.4 + 0.15, { foot: 0.5, h: 10, w: 10, wet: true, any: true });
      thW("cottage", mx + px * 4.6 - r.fx * 2.2, my + py * 4.6 - r.fy * 2.2, { foot: 1.3, h: 12, w: 10, look: { w: 8, d: 5, wh: 4, roof: THATCH, wall: WALL, chim: true, frame: true } });
      thW("sacks", mx + px * 0.5 + r.fx * 2.4, my + py * 0.5 + r.fy * 2.4, { foot: 0.4, h: 3, w: 5 });
      thW("cart", mx + px * 3.4 + r.fx * 2.6, my + py * 3.4 + r.fy * 2.6, { foot: 0.6, h: 5, w: 7 });
      const wx = r.cx - r.fx * 3.6, wy = r.cy - r.fy * 3.6, L = r.hw + 0.5;
      G.push({ t: "weir", ax: wx - px * L, ay: wy - py * L, bx: wx + px * L, by: wy + py * L, fx: r.fx, fy: r.fy, seed: 41 });
      G.push({ t: "yard", x: mx + px * 1.6 + r.fx * 2.0, y: my + py * 1.6 + r.fy * 2.0, ra: 3.6, rb: 2.4, ang: Math.atan2(r.fy, r.fx), seed: 42 });
      break;
    }
    case "foxmere": {   // the fisher's cottage on Fox Pond's east shore, eel traps out in the water
      const m = lakeOf(W, "Fox Pond"); if (!m) break;
      const cx = m.x + m.rx + 3.4, cy = m.y + 1.2;
      thW("cottage", cx, cy, { foot: 1.3, h: 12, w: 10, look: { w: 8, d: 5, wh: 3, roof: REEDT, wall: TIMBER, chim: true } });
      thW("netrack", cx - 0.4, cy - 3.6, { foot: 0.9, h: 7, w: 16 });
      thW("boat", m.x + m.rx - 1.4, m.y - 1.6, { foot: 0.6, h: 5, w: 12, wet: true, dir: [0.2, 1] });
      for (let n = 0; n < 3; n++) thW("eeltrap", m.x + m.rx * (0.15 + n * 0.22), m.y - m.ry * (0.5 - n * 0.16), { foot: 0.4, h: 4, w: 7, wet: true, seed: n });
      G.push({ t: "yard", x: cx - 1.6, y: cy + 0.6, ra: 3.4, rb: 2.2, ang: 0.3, seed: 51 });
      G.push({ t: "croft", x: cx + 3.6, y: cy - 0.2, hu: 1.6, hv: 1.3, ang: 0.1, seed: 52 });
      break;
    }
    case "gw3": {   // Oakmere Hollow: old oaks round the north of Oak Pond, the woodcutter's hut to the west
      const m = lakeOf(W, "Oak Pond"); if (!m) break;
      const ring = [[-1.45, 0.25], [-1.1, -0.55], [-0.35, -1.05], [0.5, -0.95], [1.25, -0.45], [1.5, 0.35]];
      ring.forEach(([a, b], n) => thW("oak", m.x + a * (m.rx + 3.2), m.y + b * (m.ry + 4.2), { foot: 1.6, h: 22, w: 22, seed: 61 + n, r: n === 2 || n === 4 ? 9 : 8 }));
      const hx0 = m.x - m.rx - 8.5, hy0 = m.y + 6.2;
      thW("hut", hx0, hy0, { foot: 1.3, h: 11, w: 9, look: { w: 7, d: 4, wh: 3, roof: THATCH, wall: TIMBER, chim: true } });
      thW("woodpile", hx0 + 3.6, hy0 - 0.4, { foot: 0.6, h: 5, w: 8 });
      thW("logs", hx0 - 1.2, hy0 - 3.4, { foot: 0.9, h: 4, w: 12 });
      thW("block", hx0 + 2.6, hy0 + 1.6, { foot: 0.3, h: 3, w: 3 });
      G.push({ t: "yard", x: hx0 + 1.2, y: hy0 - 0.6, ra: 4.4, rb: 2.8, ang: 0.2, seed: 62, chips: true });
      break;
    }
    case "bramblewick": {   // a steading by Bramble Tarn, inside bramble hedges, west of the track
      const m = lakeOf(W, "Bramble Tarn"); if (!m) break;
      const fx = X - 8.5, fy = Y - 9.5;
      thW("farmhouse", fx, fy, { foot: 1.6, h: 14, w: 13 });
      thW("barn", fx - 6.2, fy - 3.4, { foot: 1.6, h: 13, w: 13 });
      thW("rick", fx - 7.8, fy + 1.4, { foot: 0.7, h: 4, w: 5 });
      thW("skeps", fx + 3.6, fy + 1.4, { foot: 0.4, h: 4, w: 7 });
      thW("well", fx + 2.4, fy - 3.6, { foot: 0.6, h: 11, w: 7 });
      G.push({ t: "yard", x: fx - 2.6, y: fy - 1.6, ra: 5.2, rb: 3.0, ang: -0.2, seed: 71 });
      G.push({ t: "bramble", pts: [[fx + 5.4, fy + 3.4], [fx - 2, fy + 4.4], [fx - 10.8, fy + 3.6], [fx - 12.4, fy - 1.8], [fx - 11, fy - 7.4], [fx - 4.6, fy - 8.6], [fx + 1.6, fy - 7.8]], w: 0.55, seed: 72 });
      G.push({ t: "bramble", pts: [[fx - 12.4, fy - 1.8], [fx - 18, fy - 2.6], [fx - 19.4, fy - 9.6], [fx - 11, fy - 7.4]], w: 0.5, seed: 73 });
      break;
    }
    case "wolfrun": {   // the wolf-watch at the ford: a timber watch platform, the warden's lodge, wolf pelts on a rack
      const r = riverNear(W, X, Y); if (!r) break;
      thW("watch", r.cx + 3.8, r.cy - 9.2, { foot: 1, h: 20, w: 11 });
      thW("lodge", X - 3.6, Y - 9.8, { foot: 1.4, h: 12, w: 12 });
      thW("pelts", X - 0.4, Y - 6.4, { foot: 0.6, h: 7, w: 9 });
      thW("fire", X - 6.4, Y - 6.2, { foot: 0.4, h: 3, w: 6 });
      G.push({ t: "yard", x: X - 3.6, y: Y - 7.4, ra: 4.6, rb: 2.6, ang: -0.6, seed: 81 });
      G.push({ t: "path", pts: [[X - 5.2, Y - 8.2], [r.cx + 3.8, r.cy - 8.4]], w: 0.4, seed: 82 });
      break;
    }
    case "thistlecrag": {   // a crag of stacked loaves west of the road, a broken watchtower on it, thistles round it
      th("crag", -11, -7, { foot: 3.2, h: 40, w: 34 });
      th("rocks", -15.2, -3.6, { foot: 1.2, h: 9, w: 12, seed: 3, sc: 0.55 });
      th("rocks", -6.0, -11.6, { foot: 1, h: 8, w: 10, seed: 7, sc: 0.5 });
      G.push({ t: "scree", x: X - 10.5, y: Y - 5.4, ra: 6.4, rb: 3.6, ang: 0.15, seed: 91 });
      G.push({ t: "thistle", x: X - 9.5, y: Y - 2.5, ra: 10, rb: 6.5, ang: 0.3, seed: 92 });
      G.push({ t: "thistle", x: X + 7.5, y: Y - 9, ra: 6, rb: 4, ang: -0.4, seed: 93 });
      break;
    }
    case "kingstones": {   // the old king's hunting lodge on the rise west of the road, its spring, deer
      th("hall", -11, -10.5, { foot: 2.2, h: 14, w: 17, seed: 4 });
      th("wall", -17.4, -6.4, { foot: 2, h: 10, w: 22, seed: 5 });
      th("ruintower", -5.4, -15.4, { foot: 1.4, h: 22, w: 12, seed: 6 });
      th("spring", -7.4, -4.2, { foot: 1.2, h: 3, w: 10, flat: true });
      th("deer", 8.5, -10.5, { foot: 0.4, h: 4, w: 5, seed: 1 });
      th("deer", 10.4, -9.2, { foot: 0.4, h: 4, w: 5, seed: 2 });
      th("yew", -16.5, -12.5, { foot: 1.1, h: 16, w: 12, seed: 7 });
      G.push({ t: "court", x: X - 11.4, y: Y - 8.6, hu: 5.6, hv: 3.2, ang: -0.08, seed: 101 });
      G.push({ t: "pool", x: X - 7.4, y: Y - 4.4, ra: 1.25, rb: 0.8 });
      G.push({ t: "path", pts: [[X - 1.4, Y - 2.2], [X - 5.6, Y - 4.0], [X - 9.0, Y - 7.0]], w: 0.4, seed: 102, fade: true });
      break;
    }
    case "ravenscar": {   // the beacon on the headland above the sea, the watchman's hut, crows wheeling over it
      const c = coastNear(W, X, Y); if (!c) break;
      const d = Math.hypot(c.cx - X, c.cy - Y) || 1, ux = (c.cx - X) / d, uy = (c.cy - Y) / d;
      // the highest ground between the road and the sea, north-west of the slip's track
      let best = null;
      for (let t = 0.3; t <= 0.8; t += 0.05) for (const o of [-6, -4, -2, 0, 2]) {
        const x = X + ux * d * t - uy * o, y = Y + uy * d * t + ux * o, h = W.heightAt(x, y);
        if (W.landAt(x, y) && !W.waterAt(x, y) && (!best || h > best.h)) best = { x, y, h };
      }
      if (!best) break;
      thW("beacontower", best.x, best.y, { foot: 1.1, h: 22, w: 11 });
      thW("hut", best.x + 3.4, best.y - 2.6, { foot: 1.2, h: 11, w: 9, look: { w: 7, d: 4, wh: 3, roof: SLATE, wall: STONE, chim: true } });
      thW("woodpile", best.x - 2.6, best.y - 1.2, { foot: 0.5, h: 5, w: 8 });
      for (let n = 0; n < 4; n++) thW("crow", best.x + [-3, 1.5, 4, -1][n], best.y + [-1, -3.5, 0.5, 1.6][n], { foot: 0, h: 2, w: 3, dz: [9, 12, 7, 14][n], seed: n, air: true });
      G.push({ t: "path", pts: [[X - 1.5, Y - 0.6], [best.x + 1.6, best.y - 0.6]], w: 0.4, seed: 111 });
      G.push({ t: "yard", x: best.x + 0.8, y: best.y - 0.8, ra: 3.6, rb: 2.4, ang: 0.4, seed: 112, heath: true });
      break;
    }
    case "blackbriar": {   // a burnt-out farmstead in a thorn thicket north-west of the road; goblin sign by the road
      const fx = X - 7, fy = Y - 9;
      thW("burnt", fx, fy, { foot: 1.8, h: 14, w: 14, seed: 1, bw: 12 });
      thW("burntbarn", fx - 6.4, fy + 2.4, { foot: 1.5, h: 11, w: 12, seed: 2 });
      thW("chimney", fx + 3.6, fy - 2.4, { foot: 0.4, h: 9, w: 3 });
      thW("totem", X - 3.2, Y - 3.4, { foot: 0.4, h: 13, w: 5 });
      thW("stakes", X + 4.6, Y - 3.6, { foot: 0.6, h: 6, w: 9 });
      thW("smoke", fx + 1.2, fy - 0.8, { foot: 0, h: 2, w: 4, dz: 4, air: true, seed: 1 });
      G.push({ t: "ash", x: fx - 2.6, y: fy + 0.8, ra: 5.6, rb: 3.0, ang: 0.25, seed: 121, light: true });
      G.push({ t: "thicket", x: fx - 3, y: fy - 6, ra: 9.5, rb: 3.4, ang: 0.2, seed: 122 });
      G.push({ t: "thicket", x: fx - 11, y: fy + 3.4, ra: 3.6, rb: 5.6, ang: 0.3, seed: 123 });
      G.push({ t: "thicket", x: X + 7, y: Y - 7.5, ra: 4.6, rb: 2.4, ang: -0.6, seed: 124 });
      break;
    }
    case "cinderholt": {   // a burnt hamlet up its north lane: charred houses, a gutted chapel, ash, smoke
      const spots = [[-3.3, -6.8, 0], [3.4, -9.6, 1], [-3.4, -13.6, 2], [3.6, -16.8, 3]];
      for (const [dx, dy, n] of spots) th(n === 3 ? "burntchapel" : "burnt", dx, dy, { foot: 1.4, h: n === 3 ? 22 : 12, w: 12, seed: 10 + n, bw: 8 + (n & 1) });
      th("chimney", -6.6, -9.8, { foot: 0.4, h: 9, w: 3 });
      th("smoke", -2.6, -7.8, { foot: 0, h: 2, w: 4, dz: 3.5, air: true, seed: 2 });
      th("smoke", 4.6, -17.4, { foot: 0, h: 2, w: 4, dz: 6, air: true, seed: 3 });
      th("cart", 6.8, -6.4, { foot: 0.6, h: 5, w: 7, burnt: true });
      for (const [dx, dy, n] of spots) G.push({ t: "ash", x: X + dx + (n & 1 ? 0.6 : -0.6), y: Y + dy - 0.4, ra: 3.4, rb: 2.4, ang: 0.3 * (n - 1.5), seed: 131 + n, light: n !== 1 });
      G.push({ t: "scorch", x: X, y: Y - 11.5, ra: 7.2, rb: 9.2, ang: 0.05, seed: 136 });
      break;
    }
  }
  return { id, st, things: T, ground: G };
}

// ======================================================================= build: lay and claim
export function build(W, M) {
  MM = M;
  const seats = [];
  for (const id of SEAT_IDS) {
    const st = W.stops.find((s) => s.id === id); if (!st) continue;
    const S = layout(W, id, st);
    for (const g of S.ground) g.box = shapeBox(g);
    for (const g of S.ground) {
      if (g.t === "thicket") {
        const b = g.box, C = 1.45;
        for (let cy = Math.floor(b[1] / C); cy <= Math.floor(b[3] / C); cy++) for (let cx = Math.floor(b[0] / C); cx <= Math.floor(b[2] / C); cx++) {
          const x = (cx + 0.2 + h2(cx, cy, 401) * 0.6) * C, y = (cy + 0.2 + h2(cx, cy, 402) * 0.6) * C;
          if (inShape(g, x, y) + (vn(x * 0.7, y * 0.7, g.seed) - 0.5) * 0.42 > 0.8) continue;
          S.things.push({ k: "thorn", x, y, foot: 0.45, h: 7, w: 7, seed: (h2(cx, cy, 403) * 8) | 0, nc: true, bush: true });
        }
      } else if (g.t === "bramble") {
        let tot = 0;
        for (let n = 1; n < g.pts.length; n++) {
          const a = g.pts[n - 1], b = g.pts[n], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          for (let d = 0; d < l; d += 1.05) {
            const t = d / l, q = Math.round((tot + d) * 10);
            S.things.push({ k: "bramble", x: a[0] + (b[0] - a[0]) * t + (h2(q, 1, g.seed) - 0.5) * 0.3, y: a[1] + (b[1] - a[1]) * t + (h2(q, 2, g.seed) - 0.5) * 0.3,
              foot: 0.42, h: 5, w: 6, seed: 8 + ((h2(q, 3, g.seed) * 8) | 0), nc: true, bush: true });
          }
          tot += l;
        }
      }
    }
    seats.push(S);
    // claims: under each thing (land things only), and under each land ground shape (the woods and settle keep off)
    for (const t of S.things) if (!t.wet && !t.air && !t.nc) M.claim(W, { x: t.x, y: t.y, r: t.foot + 1.6, noTrees: t.k !== "oak" }, OWN);
    for (const g of S.ground) if (!/stones|weir|mole/.test(g.t)) {
      const b = g.box, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, r = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2;
      M.claim(W, { x: cx, y: cy, r, noTrees: true }, OWN);
    }
  }
  W.gwSeats = seats;
}
function shapeBox(g) {
  if (g.pts) { const xs = g.pts.map((p) => p[0]), ys = g.pts.map((p) => p[1]), w = (g.w || 0.5) + 1; return [Math.min(...xs) - w, Math.min(...ys) - w, Math.max(...xs) + w, Math.max(...ys) + w]; }
  if (g.ax !== undefined) return [Math.min(g.ax, g.bx) - 1.5, Math.min(g.ay, g.by) - 1.5, Math.max(g.ax, g.bx) + 1.5, Math.max(g.ay, g.by) + 1.5];
  const r = Math.max(g.ra || g.hu * 1.5, g.rb || g.hv * 1.5) + 1;
  return [g.x - r, g.y - r, g.x + r, g.y + r];
}

// ======================================================================= settle: the things' final spots (once)
const NUDGE = [[0, 0], [0, -0.8], [0.8, 0], [-0.8, 0], [0, 0.8], [0.8, -0.8], [-0.8, -0.8], [0, -1.6], [1.6, 0], [-1.6, 0], [1.2, -1.4], [-1.2, -1.4], [0.8, 0.8], [-0.8, 0.8], [0, 1.6], [2.2, -0.6], [-2.2, -0.6]];
function settled(W) {
  const seats = W.gwSeats; if (!seats) return null;
  if (seats._ways === W.ways.length) return seats;
  seats._ways = W.ways.length;
  for (const S of seats) {
    const placed = [];
    for (const t of S.things) {
      t.at = null;
      for (const [a, b] of t.bush ? NUDGE.slice(0, 1) : NUDGE) {
        const x = t.x + a, y = t.y + b;
        if (!t.air) {
          if (t.wet ? (W.waterAt(x, y) == null && !t.any) : (!W.landAt(x, y) || W.waterAt(x, y))) continue;
          if (!t.wet && MM.onWay(W, x, y, t.foot + 0.25)) continue;
          if (t.wet && MM.onWay(W, x, y, 0.6)) continue;
          if (hidesStop(W, x, y, t.h, t.w)) continue;
          if (placed.some((p) => !p.air && !(p.bush && t.bush) && Math.hypot(p.at[0] - x, p.at[1] - y) < p.foot + t.foot + 0.2)) continue;
        } else if (hidesStop(W, x, y + 3, t.h + t.dz * 2, t.w)) continue;
        t.at = [x, y]; break;
      }
      if (t.at) placed.push(t);
    }
  }
  return seats;
}

// ======================================================================= the layer: the seats' ground
function inShape(g, x, y) {
  // returns F (< 1 inside) for the area shapes
  const dx = x - g.x, dy = y - g.y, c = Math.cos(g.ang || 0), s = Math.sin(g.ang || 0);
  const u = dx * c + dy * s, v = -dx * s + dy * c;
  if (g.hu) return Math.max(Math.abs(u) / g.hu, Math.abs(v) / g.hv);
  return Math.hypot(u / g.ra, v / g.rb);
}
function polyDist(pts, x, y) {
  let d = 1e9, at = 0, tot = 0, best = 0;
  for (let n = 1; n < pts.length; n++) {
    const a = pts[n - 1], b = pts[n], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const v = dSeg(x, y, a[0], a[1], b[0], b[1]);
    if (v < d) { d = v; const t = clamp(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l || 1)); best = (tot + t * l); }
    tot += l;
  }
  at = best / (tot || 1);
  return [d, at];
}
const setc = (S, k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
const getc = (S, k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];

function ground(S, W) {
  const seats = W.gwSeats; if (!seats || S.px < 1.5) return;
  const WK = MM.WK, lean = S.px < 3;
  const { gw, gh, x0, y0, px, north } = S, L2 = S.sun.L[2];
  const xL = S.xs(0), xR = S.xs(gw - 1), yT = S.ys(0), yB = S.ys(gh - 1);
  for (const Se of seats) for (const g of Se.ground) {
    const b = g.box; if (b[2] < xL || b[0] > xR || b[3] < yT || b[1] > yB) continue;
    const i0 = Math.max(0, Math.floor((b[0] - x0) * px)), i1 = Math.min(gw - 1, Math.ceil((b[2] - x0) * px) + 2);
    const j0 = Math.max(0, Math.floor((b[1] - y0) * px + north)), j1 = Math.min(gh - 1, Math.ceil((b[3] - y0) * px + north) + 2);
    for (let j = j0; j <= j1; j++) {
      const y = S.ys(j), ay = S.AY + j - 1;
      for (let i = i0; i <= i1; i++) {
        const k = j * gw + i, x = S.xs(i), ax = S.AX + i - 1;
        if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
        const lt = S.light[k] - L2, li = S.shade[k] || lt < -0.08 ? -1 : lt > 0.06 ? 1 : 0;
        const kind = S.kind[k];
        switch (g.t) {
          case "stones": {    // stepping stones across the stream: a lit top, a dark foot, a curl of foam below each
            if (kind !== WK.RIVER && kind !== WK.LAKE) break;
            const dx = g.bx - g.ax, dy = g.by - g.ay, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
            const u = (x - g.ax) * ux + (y - g.ay) * uy, v = -(x - g.ax) * uy + (y - g.ay) * ux;
            if (u < 0 || u > l) break;
            const n = Math.round(u / 1.05), cu = n * 1.05, jit = (h2(n, 3, g.seed) - 0.5) * 0.3;
            const du = u - cu, dv = v - jit, r = 0.44 + h2(n, 5, g.seed) * 0.1, dd = Math.hypot(du, dv * 1.2);
            const scx = g.ax + ux * cu - uy * jit, scy = g.ay + uy * cu + ux * jit, down = (x - scx) * g.fx + (y - scy) * g.fy;
            if (dd < r) setc(S, k, dd > r - 0.22 ? (dv > 0 ? STONE[0] : STONE[2]) : dv < 0.08 ? STONE[5] : STONE[3]);
            else if (dd < r + 0.45 && down > 0.1) setc(S, k, FOAM[(ax + ay) & 1]);
            break;
          }
          case "weir": {      // a timber-and-stone weir across the race: a sill, the white spill below it
            if (kind !== WK.RIVER) break;
            const dx = g.bx - g.ax, dy = g.by - g.ay, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
            const u = (x - g.ax) * ux + (y - g.ay) * uy, v = (x - g.ax) * g.fx + (y - g.ay) * g.fy;   // v: downstream
            if (u < -0.3 || u > l + 0.3) break;
            if (v > -0.22 && v < 0.22) setc(S, k, v < 0 ? TIMBER[3] : TIMBER[1]);
            else if (v >= 0.22 && v < 1.2 + vn(u * 2, 1, g.seed) * 0.6) setc(S, k, bay(ax, ay) < 0.62 - (v - 0.22) * 0.45 ? FOAM[1] : FOAM[0]);
            else if (v > -0.9 && v <= -0.22 && bay(ax, ay) < 0.25) setc(S, k, mix(getc(S, k), [40, 70, 90], 0.25));
            break;
          }
          case "mole": {      // a stone harbour arm out over the sea: a lit walk, the dark face on its sea side, foam
            const [d, at] = polyDist(g.pts, x, y);
            if (d > g.w + 0.6) break;
            if (d <= g.w) {
              const edge = d > g.w - 0.3, c = pick(STONE, edge ? 0.35 : 0.72 + (h2(ax >> 1, ay >> 1, g.seed) - 0.5) * 0.25, ax, ay);
              setc(S, k, c); S.noTree[k] = 1;
            } else if (kind && kind !== WK.LAND) setc(S, k, FOAM[(ax + ay) & 1 ? 1 : 0]);
            break;
          }
          case "pool": {      // the king's spring: a little pool in a stone kerb
            const F = inShape(g, x, y);
            if (F > 1.45) break;
            if (F < 1) setc(S, k, F < 0.55 ? WATER[2] : F < 0.82 ? WATER[1] : WATER[0]);
            else setc(S, k, pick(STONE, F < 1.2 ? 0.8 : 0.4, ax, ay));
            S.noTree[k] = 1;
            break;
          }
          default: {
            if (kind !== WK.LAND && kind !== 0) break;
            if (g.pts) {   // a path or a bramble hedge along a line
              const [d, at] = polyDist(g.pts, x, y);
              const wid = g.w * (g.fade ? 1 - at * 0.6 : 1) + (vn(x * 1.3, y * 1.3, g.seed) - 0.5) * 0.3;
              if (d > wid) break;
              if (g.t === "path") { setc(S, k, mix(getc(S, k), TRAMP[2 + li], d < wid * 0.55 ? 0.75 : 0.45)); S.noTree[k] = 1; break; }
              // bramble: a dark thorny hedge, lit on its sunward top, black-red berries
              setc(S, k, mix(getc(S, k), HEDGE[1], 0.75)); S.noTree[k] = 1;
              break;
            }
            let F = inShape(g, x, y);
            if (F > 1.35) break;
            if (g.t !== "court") F += (vn(x * 0.7, y * 0.7, g.seed) - 0.5) * 0.42 + (vn(x * 2, y * 2, g.seed + 3) - 0.5) * 0.14;
            if (F >= (g.t === "court" ? 1.08 : 1)) break;
            const cur = getc(S, k);
            let c = null;
            if (g.t === "yard") {
              const worn = mix(cur, TRAMP[2 + li], 0.6);
              c = F < 0.6 ? (vn(x * 0.9, y * 0.9, g.seed) > 0.62 ? TRAMP[1 + li] : TRAMP[2 + li]) : F < 0.8 ? (bay(ax, ay) > (F - 0.6) / 0.2 ? TRAMP[2 + li] : worn) : bay(ax, ay) > (F - 0.8) / 0.2 ? worn : null;
              if (g.heath && c && F < 0.6 && vn(x * 1.4, y * 1.4, g.seed + 2) > 0.6) c = mix(cur, HEDGE[3], 0.5);
              if (g.chips && c && F < 0.7 && h2(ax, ay, g.seed) > 0.9) c = WHEAT[4];
            } else if (g.t === "croft") {   // a kitchen croft: rows of greens on dark soil, a hedge round it
              const edge = F > 0.82;
              if (edge) c = HEDGE[2 + (li > 0 ? 1 : 0)];
              else {
                const dx = x - g.x, dy = y - g.y, cc = Math.cos(g.ang), ss = Math.sin(g.ang), v = -dx * ss + dy * cc;
                const row = Math.floor((v + 4) * 2.2) & 1;
                c = row ? pick(FALLOW, 0.3 + li * 0.1, ax, ay) : pick(h2(g.seed, 1, 7) > 0.5 ? LUSH : BARLEY, 0.6 + li * 0.12, ax, ay);
              }
            } else if (g.t === "scorch") {  // grass scorched brown and grey round a burnt place, in broken patches
              const v = vn(x * 0.8, y * 0.8, g.seed + 5);
              if (v > 0.42 + F * 0.25) c = mix(cur, v > 0.62 ? ASH[2] : hx("#6a6040"), 0.5);
            } else if (g.t === "ash") {     // burnt ground: ash and char, a few embers still red
              const v = vn(x * 1.1, y * 1.1, g.seed + 5);
              c = F > 0.8 ? (bay(ax, ay) > (F - 0.8) / 0.2 ? mix(cur, ASH[1], 0.55) : null)
                : g.light ? pick(ASH, 0.45 + v * 0.4 + li * 0.1, ax, ay) : v > 0.6 ? pick(CHAR, 0.4 + li * 0.15, ax, ay) : pick(ASH, 0.25 + v * 0.4 + li * 0.1, ax, ay);
              if (c && F < 0.6 && !lean && h2(ax, ay, g.seed) > 0.985) c = EMBER;
            } else if (g.t === "thicket") { // a thorn thicket: black-green tangle, thorny edge, berries
              const v = vn(x * 1.8, y * 1.8, g.seed + 7);
              if (F > 0.75 && bay(ax, ay) < (F - 0.75) / 0.25) break;
              c = mix(cur, v > 0.5 ? HEDGE[1] : THORN[3], 0.7);
            } else if (g.t === "thistle") { // thistle clumps on coarse grass: grey-green leaves, purple heads
              const cl = vn(x * 0.9, y * 0.9, g.seed + 11) - F * 0.25;
              if (cl < 0.5) break;
              const v = h2(ax, ay, g.seed);
              if (cl > 0.58 && v > 0.8 && ((ax + ay) & 1)) c = THISTLE[v > 0.95 ? 3 : 2];
              else if (v < 0.45) c = mix(cur, hx("#5e7a52"), 0.55);
              else if (v < 0.55 && !lean) c = mix(cur, HEDGE[2], 0.5);
            } else if (g.t === "scree") {   // broken stone at the crag's foot
              const v = h2(ax >> 1, ay >> 1, g.seed);
              if (v > 0.55 + F * 0.3) c = (h2(ax, ay, g.seed + 1) > 0.5 || li > 0) ? ROCK[4] : ROCK[2];
              else if (F < 0.5) c = mix(cur, ROCK[3], 0.25);
            } else if (g.t === "court") {   // the lodge's court: the footings of its walls in a rectangle, grassed-over flags
              const F0 = inShape(g, x, y), brk = vn(x * 0.9, y * 0.9, g.seed + 4) < 0.3;
              const dx = x - g.x, dy = y - g.y, cc = Math.cos(g.ang), ss = Math.sin(g.ang), v = -dx * ss + dy * cc;
              if (F0 > 0.86 && F0 <= 1) c = brk ? mix(cur, STONE[3], 0.3) : (v > g.hv * 0.86 ? STONE[1] : rp(STONE, 0.78 + li * 0.1));
              else if (F0 > 1 && F0 < 1.08 && v > g.hv && !brk) c = STONE[0];
              else if (F0 <= 0.86) {
                const grassy = vn(x * 0.8, y * 0.8, g.seed) > 0.5;
                const joint = ((ax + ((ay >> 2) & 1) * 3) % 6 === 0) || (ay % 4 === 0);
                c = grassy ? mix(cur, STONE[3], 0.15) : joint ? mix(cur, STONE[1], 0.5) : mix(cur, rp(STONE, 0.6 + li * 0.12), 0.7);
              }
            }
            if (c) { setc(S, k, c); S.noTree[k] = 1; }
          }
        }
      }
    }
  }
}

// ======================================================================= sprite makers (art px at 4 px a unit)
function bigOak(r, seed, sun) {
  return cached(`gws:oak:${r}:${seed}:${sk(sun)}`, () => {
    const L = sun.L, Rr = Math.ceil(r * 1.25) + 2, s = sprite(Rr * 2 + 1, Rr * 2 + 3, Rr, Math.round(Rr + r * 0.75) + 3);
    const rr = rng(seed), n = r > 6 ? 6 : 5, a0 = rr() * 6.283, lobes = [[0, 0.1 * r, r * 0.74]];
    for (let k = 0; k < n; k++) { const a = a0 + (k * 6.283) / n; lobes.push([Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.3 - r * 0.05, r * (0.48 + rr() * 0.14)]); }
    // trunk first (the crown covers its top): two px of bark, a root flare
    const tx = Rr + (rr() < 0.5 ? 0 : -1);
    for (let j = Rr + Math.round(r * 0.4); j <= s.oy; j++) for (let dx = 0; dx < 2; dx++) sset(s, tx + dx, j, j === s.oy ? BARK[0] : (dx === 0) === LW(sun) ? BARK[2] : BARK[1], 0.5);
    sset(s, tx - 1, s.oy, BARK[1], 0.4); sset(s, tx + 2, s.oy, BARK[0], 0.3);
    for (let j = 0; j < s.oy - 2; j++) for (let i = 0; i < s.w; i++) {
      const px = i - Rr + 0.5, py = j - Rr + 0.5;
      let best = 9, bl = null;
      for (const l of lobes) { const d = Math.hypot(px - l[0], (py - l[1]) * 1.18) / l[2]; if (d < best) { best = d; bl = l; } }
      if (best >= 1) continue;
      const nx = (px - bl[0]) / bl[2], ny = (py - bl[1]) / bl[2], nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const gx = px / (r * 1.3), gy = py / r, lx = nx * 0.55 + gx * 0.45, ly = ny * 0.55 + gy * 0.45, lz = Math.sqrt(Math.max(0.05, 1 - lx * lx - ly * ly)) * 0.7 + nz * 0.3;
      const l = lx * L[0] + ly * L[1] + lz * L[2];
      const v = 0.14 + 0.74 * l + (vn(i / 1.7, j / 1.7, seed) - 0.5) * 0.36 - (gy > 0.45 ? 0.12 : 0);
      sset(s, i, j, pick(OAK, v, i, j), clamp(l * 1.2));
    }
    return s;
  });
}
function yew(seed, sun) {   // a dark old yew: a broad low cone
  return cached(`gws:yew:${seed}:${sk(sun)}`, () => {
    const s = sprite(13, 16, 6, 15), lw = LW(sun), Y = R("#16261a", "#1f3322", "#2a422a", "#355234");
    for (let j = 0; j < 13; j++) { const hw = 1 + j * 0.45; for (let i = 0; i < 13; i++) { const dx = i - 6; if (Math.abs(dx) > hw) continue; const lt = (lw ? dx < 0 : dx > 0) ? 0.8 : 0.3; sset(s, i, j, pick(Y, lt - (j % 4 === 3 ? 0.25 : 0) + (h2(i, j, seed) - 0.5) * 0.3, i, j), lt); } }
    for (let j = 13; j < 16; j++) sset(s, 6, j, BARK[1], 0.4);
    return s;
  });
}
function loaf(sc, seed, sun) {   // 2-3 stacked loaves: lit top + rim, mid south face, dark east shoulder (the patch's rock rule)
  return cached(`gws:loaf:${sc}:${seed}:${sk(sun)}`, () => loafRaw(sc, seed, sun));
}
function loafRaw(sc, seed, sun) {
  const rr = rng(seed), SW = Math.ceil(22 * sc) + 6, SHh = Math.ceil(24 * sc) + 6, s = sprite(SW, SHh, SW >> 1, SHh - 4);
  const ax = LW(sun) ? 1 : -1;
  const f0 = clamp(Math.round(3.4 * sc), 3, 6), r0 = 4.2 * sc;
  const lv = [[0, -f0 - r0, 9.5 * sc, r0, f0]];
  const f1 = clamp(Math.round(2.6 * sc), 2, 5), r1 = 3 * sc; lv.push([(-3 + rr() * 2) * sc, lv[0][1] + r0 * 0.3 - f1 - r1, 5.5 * sc, r1, f1]);
  if (sc > 0.95) { const f2 = 3, r2 = 2.4 * sc; lv.push([(4 + rr()) * sc, lv[0][1] + r0 * 0.5 - f2 - r2, 4 * sc, r2, f2]); }
  const crack = [Math.floor(rr() * 6) - 3, Math.floor(rr() * 6) + 1], mossOn = sc > 0.95 ? 1 : 0;
  const rag = (px, py) => (vn(px / 2.5, py / 2.5, seed) - 0.5) * 0.35;
  const inTop = (l, px, py) => Math.hypot((px - l[0]) / l[2], (py - l[1]) / l[3]) + rag(px, py) < 1;
  for (let li = 0; li < lv.length; li++) {
    const l = lv[li];
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const px = i - s.ox + 0.5, py = j - s.oy + 0.5, nx = (px - l[0]) / l[2];
      if (Math.abs(nx) >= 1) continue;
      const step = (Math.floor((i + li) / 3) % 2) ? 1 : 0, fh = l[4] + step;
      const top = inTop(l, px, py), face = !top && py >= l[1] && py < l[1] + fh + l[3] * Math.sqrt(1 - nx * nx);
      if (!top && !face) continue;
      let c;
      if (top) {
        const rim = !inTop(l, px - 1, py) || !inTop(l, px, py - 1);
        c = nx * ax > 0.6 ? ROCK[4] : rim && nx * ax < 0.2 ? ROCK[6] : ROCK[5];
        if (li === mossOn && !inTop(l, px, py + 2) && nx * ax < 0.3) c = OAK[3];
      } else {
        c = nx * ax > 0.45 ? ROCK[1] : ROCK[3];
        if (li === 0 && (i === s.ox + crack[0] || i === s.ox + crack[0] + crack[1] * 2) && py > l[1] + 1 && nx * ax <= 0.45) c = ROCK[1];
      }
      sset(s, i, j, c, top ? 0.9 : 0.3);
    }
  }
  for (let k = 0; k < 4; k++) { const i = s.ox + Math.round((rr() - 0.5) * 16 * sc), j = s.oy + 1 + (k & 1); if (j < s.h && !s.c[j * s.w + i]) sset(s, i, j, ROCK[k & 1 ? 4 : 2], 0.5); }
  return s;
}
// the crag with its broken watchtower standing on the top loaf: one sprite, so the tower stands ON the rock
function crag(sun) {
  return cached(`gws:crag:${sk(sun)}`, () => {
    const rock = loafRaw(1.9, 17, sun), tw = ruin("greenwood", { kind: "tower", seed: 3, sun });
    const lift = 21, s = sprite(Math.max(rock.w, tw.w) + 4, rock.h + lift + 4, 0, 0);
    const rx = (s.w - rock.w) >> 1, ry = s.h - rock.h;
    s.ox = rx + rock.ox; s.oy = ry + rock.oy;
    for (let j = 0; j < rock.h; j++) for (let i = 0; i < rock.w; i++) { const c = rock.c[j * rock.w + i]; if (c) sset(s, rx + i, ry + j, c, rock.lk[j * rock.w + i]); }
    const tx = s.ox - 2 - tw.ox, ty = s.oy - lift - tw.oy;
    for (let j = 0; j < tw.h; j++) for (let i = 0; i < tw.w; i++) { const c = tw.c[j * tw.w + i]; if (c) sset(s, tx + i, ty + j, c, tw.lk[j * tw.w + i]); }
    return s;
  });
}
// a house through the kit's recipe; `upper` adds a second row of windows (an inn, a mill)
function house(o, sun, extra = {}) {
  const key = `gws:h:${o.w}:${o.d}:${o.wh}:${TILE === o.roof ? "T" : THATCH === o.roof ? "H" : REEDT === o.roof ? "R" : "S"}:${WALL === o.wall ? "W" : STONE === o.wall ? "S" : "T"}:${o.chim ? 1 : 0}:${o.frame ? 1 : 0}:${extra.upper ? 1 : 0}:${extra.loft ? 1 : 0}:${o.big ? 1 : 0}:${o.win === false ? 0 : 1}:${sk(sun)}`;
  return cached(key, () => {
    const s = houseSprite({ ...o }, sun), wy0 = s.h - o.wh;
    if (extra.upper) for (let x = 2; x + 1 < o.w - 1; x += 4) for (const dx of [0, 1]) sset(s, x + 1 + dx, wy0 + 1, WIN, 0.25);
    if (extra.loft) { const lx = (o.w >> 1); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) sset(s, lx + dx, wy0 + 1 + dy, DOOR, 0.2); }
    return s;
  });
}
function wheel(sun) {   // the mill's undershot wheel: a timber rim, spokes, paddles, white water at its foot
  return cached(`gws:wheel:${sk(sun)}`, () => {
    const s = sprite(11, 11, 5, 10), lw = LW(sun);
    for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) {
      const dx = i - 5, dy = j - 5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (d > 5.4) continue;
      if (d > 4.3) sset(s, i, j, TIMBER[(lw ? dx < 0 : dx > 0) ? 3 : 1], 0.6);
      else if (d < 1.2) sset(s, i, j, TIMBER[0], 0.3);
      else if (Math.abs(((a / (Math.PI / 4)) % 1 + 1) % 1 - 0.5) > 0.38) sset(s, i, j, TIMBER[2], 0.5);
    }
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; sset(s, 5 + Math.round(Math.cos(a) * 5.4), 5 + Math.round(Math.sin(a) * 5.4), TIMBER[0], 0.3); }
    for (let i = 1; i < 10; i++) { sset(s, i, 10, FOAM[1], 0.9); if (i % 2) sset(s, i, 9, FOAM[0], 0.9); }
    return s;
  });
}
function burnt(w, seed, sun, chapel) {   // a burnt house: blackened walls broken along their tops, the roof's charred rafters
  return cached(`gws:burnt:${w}:${seed}:${chapel ? 1 : 0}:${sk(sun)}`, () => {
    const lw = LW(sun), wh = 4, d = 5, rise = 2, roofH = d + rise, tw = chapel ? 4 : 0, th = chapel ? 15 : 0;
    const H = roofH + wh + 3 + th, s = sprite(w + 2, H, 1 + (w >> 1), H - 1), wy0 = H - wh, rr = rng(seed * 7 + 1);
    const wallR = chapel ? STONE : WALL;
    // the far (north) wall's charred inside, seen through the roof's frame
    for (let y = wy0 - roofH + 2; y < wy0; y++) for (let x = 1; x < w - 1; x++) if (h2(x, y, seed) > 0.25) sset(s, x + 1, y, CHAR[(x + y) % 3 === 0 ? 2 : 1], 0.2);
    // rafters: pairs leaning to a broken ridge, some fallen
    const ridge = wy0 - roofH + 1;
    for (let x = 1; x < w - 1; x += 3) {
      if (rr() < 0.3) continue;
      for (let y = ridge; y < wy0; y++) sset(s, x + 1 + ((y - ridge) % 2 === 0 ? 0 : 0), y, CHAR[3], 0.35);
    }
    for (let x = 0; x < w; x++) if (rr() < 0.7) sset(s, x + 1, ridge, CHAR[4], 0.5);
    // the front wall: a ragged top, scorched over its openings
    for (let x = 0; x < w; x++) {
      const brk = (x > w * 0.55 && x < w * 0.85) ? 1 + Math.floor(rr() * 2) : rr() < 0.2 ? 1 : 0;
      for (let y = wy0 + brk; y < H; y++) {
        let t = 0.5 - (y === wy0 + brk ? -0.15 : 0) - ((lw ? x === w - 1 : x === 0) ? 0.25 : 0);
        let c = rp(wallR, t);
        if (h2(x >> 1, y, seed + 9) > 0.62 || y < wy0 + 1) c = mix(c, CHAR[1], 0.45 + h2(x, y, seed) * 0.3);
        sset(s, x + 1, y, c, t);
      }
    }
    for (let x = 2; x + 1 < w - 1; x += 4) for (const [dx, dy] of [[0, 1], [1, 1], [0, 2], [1, 2]]) sset(s, x + 1 + dx, wy0 + dy, HOLE, 0.1);
    { const dx = (w >> 1) + 1; for (let y = H - 2; y < H; y++) sset(s, dx, y, HOLE, 0.1); }
    if (chapel) {   // the gutted west tower still standing, its top broken, a black lancet
      const tx0 = lw ? 0 : w - tw, top = wy0 - th;
      for (let y = top; y < H; y++) for (let x = 0; x < tw; x++) {
        if (y < top + 2 && (x + (y - top)) % 2 === 1 && x !== (lw ? 0 : tw - 1)) continue;
        const away = lw ? x === tw - 1 : x === 0, t = away ? 0.28 : 0.62 + (y === top ? 0.2 : 0);
        let c = rp(STONE, t); if (y > top + 3 && h2(x, y, seed) > 0.7) c = mix(c, CHAR[1], 0.5);
        sset(s, tx0 + x + 1, y, c, t);
      }
      for (let y = top + 4; y < top + 7; y++) sset(s, tx0 + (tw >> 1) + 1, y, HOLE, 0.1);
    }
    return s;
  });
}
// a thorn bush (blackthorn in a thicket, bramble along a hedge): a dark, ragged crown lit on its sunward top, thorny
// spurs at its edge, sloes or blackberries in it
function bush(kind, seed, sun) {
  return cached(`gws:bush:${kind}:${seed}:${sk(sun)}`, () => {
    const br = kind === "bramble", r = br ? 2.2 + (seed & 1) * 0.5 : 2.6 + (seed % 3) * 0.5, lw = LW(sun);
    const W0 = Math.ceil(r * 2) + 4, s = sprite(W0, Math.ceil(r * 1.7) + 4, W0 >> 1, Math.ceil(r * 1.7) + 2);
    const P = br ? R("#1d3420", "#284626", "#35582c", "#467034") : R("#17281a", "#203421", "#2c4429", "#3a5632");
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const px = i - s.ox + 0.5, py = (j - (s.oy - r * 0.8)) / 0.82;
      const e = (vn(i * 0.9, j * 0.9, seed * 13 + 5) - 0.5) * 0.9, d = Math.hypot(px, py) / r + e * 0.35;
      if (d > 1) {
        if (d < 1.28 && h2(i, j, seed + 30) > 0.8 && py < r * 0.3) sset(s, i, j, P[0], 0.3);   // a thorny spur
        continue;
      }
      const lt = (lw ? -px : px) * 0.45 - py * 0.55 + (h2(i, j, seed) - 0.5) * 0.6;
      let c = P[clamp(Math.round(1.4 + lt), 0, 3)];
      if (h2(i, j, seed + 7) > (br ? 0.9 : 0.93) && d < 0.85) c = br ? BERRY : hx("#2a2a48");
      sset(s, i, j, c, clamp(0.5 + lt * 0.4));
    }
    return s;
  });
}
// the beacon on the headland: a squat stone drum with a crenellated top and the fire-basket burning on it
function beaconTower(sun) {
  return cached(`gws:beacon:${sk(sun)}`, () => {
    const lw = LW(sun), r = 3, wh = 12, s = sprite(2 * r + 5, wh + 10, r + 2, wh + 8);
    for (let i = -r; i <= r; i++) {
      const dx = i / (r + 0.5), foot = s.oy + Math.round(1.2 * Math.sqrt(Math.max(0, 1 - dx * dx)));
      const t = (lw ? dx < -0.4 : dx > 0.4) ? 0.85 : (lw ? dx > 0.45 : dx < -0.45) ? 0.25 : 0.55;
      for (let y = s.oy - wh; y <= foot; y++) { let tt = t + ((y + (i & 1) * 2) % 4 === 0 ? -0.1 : 0); put(s, r + 2 + i, y, STONE, tt); }
      if ((i + r) % 2 === 0) put(s, r + 2 + i, s.oy - wh - 1, STONE, 0.9);
    }
    for (let i = -r + 1; i < r; i++) sset(s, r + 2 + i, s.oy - wh, rp(STONE, 0.95), 0.95);
    sset(s, r + 2, s.oy - 5, HOLE, 0.1); sset(s, r + 2, s.oy - 4, HOLE, 0.1);
    const fy = s.oy - wh - 2, F = [hx("#a03a18"), hx("#e86a20"), hx("#ffb040"), hx("#ffe08a")];
    for (const [i, j, c] of [[-1, 0, 1], [0, 0, 2], [1, 0, 1], [0, -1, 3], [-1, -1, 2], [1, -1, 1], [0, -2, 2], [-1, -3, 1], [0, -4, 0]]) sset(s, r + 2 + i, fy + j, F[c], 1);
    for (const i of [-2, 2]) sset(s, r + 2 + i, fy, TIMBER[0], 0.3);
    return s;
  });
}
function chimney(sun) { return cached(`gws:chim:${sk(sun)}`, () => { const s = sprite(3, 10, 1, 9), lw = LW(sun); for (let j = 0; j < 10; j++) for (let i = 0; i < 3; i++) { const t = (lw ? i === 0 : i === 2) ? 0.75 : i === 1 ? 0.5 : 0.25; sset(s, i, j, j < 3 ? mix(rp(STONE, t), CHAR[0], 0.6) : rp(STONE, t), t); } return s; }); }
function smoke(seed) {
  return cached(`gws:smoke:${seed}`, () => {
    const s = sprite(6, 14, 2, 13);
    for (let j = 0; j < 14; j++) { const cx = 2 + Math.round(Math.sin(j * 0.55 + seed) * 1.2 + j * 0.12), w = j < 4 ? 1 : 2; for (let i = 0; i < w; i++) if (h2(i, j, seed) > j / 22) sset(s, cx + i, 13 - j, SMOKE[j < 5 ? 1 : j < 9 ? 2 : 3], 0.6); }
    s.noInk = true; return s;
  });
}
function crow(seed) { return cached(`gws:crow:${seed & 1}`, () => { const s = sprite(5, 3, 2, 2); const up = seed & 1; sset(s, 2, 1, hx("#16121a")); sset(s, 1, up ? 0 : 1, hx("#16121a")); sset(s, 3, up ? 0 : 1, hx("#16121a")); sset(s, 0, up ? 0 : 2, hx("#262030")); sset(s, 4, up ? 0 : 2, hx("#262030")); s.noInk = true; s.raw = true; return s; }); }
function totem(sun) {   // goblin sign: a crooked pole, a skull, rags, a crossbar of bones
  return cached(`gws:totem:${sk(sun)}`, () => {
    const s = sprite(7, 15, 3, 14), lw = LW(sun);
    for (let j = 3; j < 15; j++) sset(s, 3 + (j < 7 ? 1 : 0), j, TIMBER[(lw ? 1 : 2)], 0.4);
    for (const [i, j, c] of [[2, 3, 2], [3, 3, 2], [4, 3, 1], [2, 4, 1], [4, 4, 1], [3, 4, 0], [3, 5, 1], [2, 2, 2], [3, 2, 2], [4, 2, 1]]) sset(s, i, j, BONE[c], 0.8);
    sset(s, 2, 4, HOLE, 0.1); sset(s, 4, 4, HOLE, 0.1);
    for (let i = 0; i < 7; i++) sset(s, i, 7, BONE[i & 1 ? 1 : 0], 0.6);
    for (const [i, j] of [[1, 8], [1, 9], [1, 10], [5, 8], [5, 9], [6, 9], [5, 10], [5, 11]]) sset(s, i, j, RAG[(i + j) % 3], 0.5);
    return s;
  });
}
function smallThing(kind, sun, seed = 0) {
  const lw = LW(sun);
  return cached(`gws:t:${kind}:${seed}:${sk(sun)}`, () => {
    let s;
    if (kind === "milestone") { s = sprite(3, 5, 1, 4); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) { if (j === 0 && i !== 1) continue; const t = (lw ? i === 0 : i === 2) ? 0.85 : i === 1 ? 0.6 : 0.3; sset(s, i, j, rp(STONE, j === 0 ? 0.95 : t), t); } sset(s, 1, 2, STONE[1], 0.3); }
    else if (kind === "trough") { s = sprite(6, 3, 3, 2); for (let i = 0; i < 6; i++) { sset(s, i, 0, STONE[4], 0.9); sset(s, i, 1, i === 0 || i === 5 ? STONE[4] : WATER[1], 0.6); sset(s, i, 2, STONE[1], 0.3); } }
    else if (kind === "innsign") { s = sprite(6, 11, 1, 10); for (let j = 1; j < 11; j++) sset(s, 1, j, TIMBER[1], 0.4); for (let i = 1; i < 5; i++) sset(s, i, 1, TIMBER[2], 0.7); for (let j = 2; j < 5; j++) for (let i = 2; i < 5; i++) sset(s, i, j, j === 3 && i === 3 ? hx("#c8a040") : hx("#7a2e22"), 0.7); }
    else if (kind === "rick") { s = sprite(5, 4, 2, 3); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) if (Math.abs(i - 2) <= j * 0.8 + 0.6) sset(s, i, j + 1, rp(WHEAT, (lw ? i < 2 : i > 2) ? 0.9 : 0.45), 0.8); }
    else if (kind === "garden") { s = sprite(10, 7, 5, 6); for (let j = 0; j < 7; j++) for (let i = 0; i < 10; i++) { const fence = j === 0 || j === 6 || i === 0 || i === 9; if (fence) { if ((i + j) % 2 === 0 || j === 6) sset(s, i, j, j === 6 ? TIMBER[1] : TIMBER[2], 0.5); continue; } sset(s, i, j, j % 2 ? rp(FALLOW, 0.3) : rp(h2(seed, i >> 2, 7) > 0.5 ? LUSH : BARLEY, 0.75), 0.6); } }
    else if (kind === "sacks") { s = sprite(6, 3, 3, 2); for (const [i, j] of [[0, 1], [1, 1], [1, 0], [3, 1], [4, 1], [4, 0], [2, 2], [3, 2], [0, 2], [1, 2], [4, 2]]) sset(s, i, j, hx(j === 0 ? "#e2d4af" : "#cdbd98"), j === 0 ? 0.9 : 0.5); }
    else if (kind === "cart") { s = sprite(8, 5, 4, 4); for (let i = 0; i < 6; i++) { sset(s, i, 1, seed ? CHAR[3] : TIMBER[3], 0.8); sset(s, i, 2, seed ? CHAR[1] : TIMBER[1], 0.4); } sset(s, 6, 2, seed ? CHAR[2] : TIMBER[2]); sset(s, 7, 2, seed ? CHAR[2] : TIMBER[2]); for (const [i, j] of [[1, 3], [2, 3], [1, 4], [2, 4]]) sset(s, i + (seed ? 1 : 0), j, seed ? CHAR[0] : TIMBER[0], 0.3); if (!seed) for (let i = 0; i < 5; i++) sset(s, i, 0, hx("#cdbd98"), 0.9); }
    else if (kind === "woodpile") { s = sprite(8, 4, 4, 3); for (let j = 0; j < 4; j++) for (let i = j === 0 ? 1 : 0; i < (j === 0 ? 7 : 8); i++) sset(s, i, j, (i + j) % 2 ? hx("#c09868") : TIMBER[1 + (j > 1 ? 0 : 1)], (i + j) % 2 ? 0.8 : 0.4); }
    else if (kind === "logs") { s = sprite(13, 4, 6, 3); for (let r = 0; r < 3; r++) { const j = 3 - r - (r === 2 ? 0 : 0), i0 = r === 2 ? 3 : r, i1 = r === 2 ? 10 : 12 - r; for (let i = i0; i < i1; i++) sset(s, i, j, i === i1 - 1 ? hx("#c09868") : BARK[r === 2 ? 2 : 1], i === i1 - 1 ? 0.8 : 0.5); } }
    else if (kind === "block") { s = sprite(3, 3, 1, 2); sset(s, 0, 1, BARK[1]); sset(s, 1, 1, BARK[2]); sset(s, 2, 1, BARK[1]); sset(s, 0, 2, BARK[0]); sset(s, 1, 2, BARK[1]); sset(s, 2, 2, BARK[0]); sset(s, 1, 0, hx("#8a8a90"), 0.9); }
    else if (kind === "pots") { s = sprite(7, 4, 3, 3); for (const [i, j] of [[0, 2], [1, 1], [2, 2], [1, 3], [0, 3], [2, 3], [3, 2], [4, 1], [5, 2], [4, 3], [3, 3], [5, 3], [2, 0], [3, 0]]) sset(s, i, j, (i + j) % 2 ? hx("#4a3424") : hx("#7a5a3a"), 0.5); }
    else if (kind === "eeltrap") { s = sprite(7, 5, 3, 4); for (let k = 0; k < 4; k++) { const i = k * 2, hg = 2 + ((h2(seed, k, 3) * 2) | 0); for (let j = 0; j < hg; j++) sset(s, i, 4 - j, TIMBER[j === hg - 1 ? 3 : 1], 0.5); } for (let i = 0; i < 7; i++) if (i & 1) sset(s, i, 3, hx("#6a5a44"), 0.5); }
    else if (kind === "skeps") { s = sprite(8, 4, 4, 3); for (let i = 0; i < 8; i++) sset(s, i, 3, TIMBER[1], 0.4); for (const cx of [1, 4]) for (const [dx, dy] of [[0, 1], [1, 1], [2, 1], [1, 0], [0, 2], [1, 2], [2, 2]]) sset(s, cx + dx, dy, rp(THATCH, (lw ? dx < 1 : dx > 1) ? 0.9 : dy === 0 ? 1 : 0.55), 0.7); }
    else if (kind === "pelts") { s = sprite(10, 8, 5, 7); for (const i of [0, 9]) for (let j = 0; j < 8; j++) sset(s, i, j, TIMBER[1], 0.4); for (let i = 0; i < 10; i++) sset(s, i, 0, TIMBER[2], 0.7); for (const [x0, w] of [[1, 3], [5, 3]]) for (let j = 1; j < 6; j++) for (let i = 0; i < w; i++) { if (j === 5 && i !== 1) continue; sset(s, x0 + i, j, rp(PELT, (lw ? i === 0 : i === w - 1) ? 0.85 : j > 3 ? 0.3 : 0.55), 0.5); } }
    else if (kind === "deer") { s = sprite(6, 5, 3, 4); for (let i = 1; i < 5; i++) { sset(s, i, 2, rp(DEER, 0.75), 0.8); sset(s, i, 3, rp(DEER, 0.4), 0.4); } const hd = seed & 1 ? 5 : 0; sset(s, hd, 1, rp(DEER, 0.6)); sset(s, hd, 2, rp(DEER, 0.5)); if (seed & 1) sset(s, hd, 0, DEER[0]); for (const i of [1, 4]) sset(s, i, 4, DEER[0], 0.3); sset(s, seed & 1 ? 1 : 4, 2, hx("#e8dcc0"), 0.9); }
    else s = sprite(1, 1, 0, 0);
    return s;
  });
}

// ======================================================================= the sprite pass
const HOUSES = {
  inn: { o: { w: 14, d: 6, wh: 7, roof: TILE, wall: WALL, chim: true, big: true }, x: { upper: true } },
  stable: { o: { w: 10, d: 5, wh: 5, roof: THATCH, wall: TIMBER, chim: false, win: false, big: true }, x: { loft: true } },
  mill: { o: { w: 10, d: 5, wh: 8, roof: TILE, wall: STONE, chim: false }, x: { upper: true, loft: true } },
  farmhouse: { o: { w: 10, d: 5, wh: 5, roof: THATCH, wall: WALL, chim: true, frame: true }, x: {} },
  barn: { o: { w: 11, d: 6, wh: 5, roof: THATCH, wall: TIMBER, chim: false, win: false, big: true }, x: {} },
  lodge: { o: { w: 10, d: 5, wh: 4, roof: REEDT, wall: TIMBER, chim: true }, x: {} },
};
function spriteOf(t, sun) {
  const k = t.k;
  if (HOUSES[k]) return house(HOUSES[k].o, sun, HOUSES[k].x);
  if (k === "cottage" || k === "hut") return house(t.look, sun);
  if (k === "oak") return bigOak(t.r || 6, t.seed, sun);
  if (k === "yew") return yew(t.seed, sun);
  if (k === "rocks") return loaf(t.sc || 0.6, t.seed, sun);
  if (k === "crag") return crag(sun);
  if (k === "wheel") return wheel(sun);
  if (k === "burnt") return burnt(t.bw || 9, t.seed, sun, false);
  if (k === "burntchapel") return burnt(10, t.seed, sun, true);
  if (k === "burntbarn") return burnt(11, t.seed + 40, sun, false);
  if (k === "chimney") return chimney(sun);
  if (k === "beacontower") return beaconTower(sun);
  if (k === "thorn" || k === "bramble") return bush(k, t.seed, sun);
  if (k === "smoke") return smoke(t.seed || 0);
  if (k === "crow") return crow(t.seed || 0);
  if (k === "totem") return totem(sun);
  if (k === "hall") return ruin("greenwood", { kind: "hall", seed: t.seed, sun });
  if (k === "wall") return ruin("greenwood", { kind: "wall", seed: t.seed, sun });
  if (k === "ruintower") return ruin("greenwood", { kind: "tower", seed: t.seed, sun });
  if (k === "spring") return null;   // painted (the pool) in the layer
  if (k === "boat") return prop("boat", "greenwood", { dir: t.dir, seed: 3, sun });
  if (k === "netrack" || k === "stakes" || k === "well" || k === "beacon" || k === "watch" || k === "fire") return prop(k, "greenwood", { seed: 2, sun });
  if (k === "cart") return smallThing("cart", sun, t.burnt ? 1 : 0);
  return smallThing(k, sun, t.seed || 0);
}
function sprites(Q, W) {
  if (Q.px < 1) return;   // drawn at every scale the map bakes (scaled by emit); 1 px a unit is what the road check reads
  const seats = settled(W); if (!seats) return;
  const items = [];
  for (const S of seats) {
    if (S.st.x < Q.x0 - 30 || S.st.x > Q.x1 + 30 || S.st.y < Q.y0 - 30 || S.st.y > Q.y1 + 30) continue;
    for (const t of S.things) {
      if (!t.at) continue;
      const s = spriteOf(t, Q.sun); if (!s) continue;
      items.push({ x: t.at[0], y: t.at[1], s, foot: t.air ? 0 : t.wet ? 0 : t.foot, dz: t.dz || 0,
        shadow: t.air || t.flat ? 0 : t.wet ? 0.35 : t.bush ? 0.5 : t.k === "oak" ? 0.9 : 1, id: `${OWN}:${S.id}:${t.k}` });
    }
  }
  emit(Q, items);
}

export default { id: ID, region: "greenwood", build, layers: [{ name: "ground", before: "woods", fn: ground }], sprites };
