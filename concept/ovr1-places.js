// ============ RIMEWATER OVERHAUL, CONCEPT ROUND 1, PANEL 4: PLACES (2026-11-29) ============
// Not in the game. Lab: ovr1-places.html. Notes: concept/ovr1-places.md. Brief: art/briefs/overhaul-rime-round1.md.
// What lives beside the road. The story: each level saves a fishing town or harbour fort; the Jarl's war host gathers at
// the end. Three treatments of the SET, each with a hamlet, a harbour piece, a beacon / lookout and one more:
//   A  the crown's fishing town: coursed stone cottages gable-on, slate under snow, a harbour fort with the beacon on its
//      deck and the crown's banner, a stone quay with bollards and a lamp, boats moored, herring racks and a smokehouse
//   B  the coast's old clan steadings: long low turf-roofed longhouses with crossed dragon gables, a timber jetty on
//      posts, a cairn beacon, the whaling strand (rib arch, try-pot fire, flensing frame) and stockfish racks
//   C  the Jarl's war host: hide tents, a longship drawn up on rollers, carved dragon standards, a great bonfire, a
//      lookout platform with a fire, shields stacked
// Drawn at ONE art px = one canvas px of the 2x board (the halls' scale), lit from the level's sun, the tinted one-pixel
// line. Snow shadows are BLUE-VIOLET at every hour (never brown). Every lived-in place has a light (lit windows, lamps,
// fires: in the game each through nightlight.js noteLamp; here the Scene paints the same pools and blooms).
import { mat, flat } from "../src/render/pix/pix.js";
import { DAY } from "../src/data/sun.js";
import { nearestOnPath } from "../src/engine/path.js";
import { torchSprite } from "../src/render/torchflame.js";
import { sprite, spriteL, bottoms, silhouette, rng, hash, lerp, worn, SUNM } from "../src/render/overhaul/decor-kit.js";
const { smokeSpr } = await import("/concept/ovi5-places.js");

SUNM.twin = false;   // the concept is never mirrored: sculpt under the TRUE sun
const memo = new Map();
const mm = (key, fn) => { const k = key + "|" + DAY.id; let v = memo.get(k); if (!v) { v = fn(); memo.set(k, v); } return v; };
const FRONT = [0, 0.18, 0.98], TOP = [-0.1, -0.7, 0.7], WUP = [-0.62, -0.42, 0.66], EUP = [0.62, -0.42, 0.66], UP = [0, -0.55, 0.83];

// ---- the Rime's materials --------------------------------------------------------------------------------------
const R = {
  snow: mat("#eef2fa", { contrast: 0.5 }), snowD: mat("#c6cee4", { contrast: 0.55 }), ice: flat("#bfe0f0"), iceD: flat("#8ab8d4"),
  stone: mat("#958f86", { contrast: 0.95 }), stoneD: mat("#76726c", { contrast: 0.95 }), stoneL: mat("#b2aca0", { contrast: 0.85 }), lime: mat("#ddd6c6", { contrast: 0.7 }),
  slate: mat("#4e5464", { contrast: 0.95 }), tar: mat("#3c302c", { contrast: 1.0 }), tarL: mat("#56463c", { contrast: 1.0 }),
  timber: mat("#5e4430", { contrast: 1.0 }), timberL: mat("#7c5c3e", { contrast: 1.0 }), timberD: mat("#3e2c20", { contrast: 1.0 }), plank: mat("#8a7458", { contrast: 0.9 }),
  turf: mat("#6e6838", { contrast: 0.9 }), turfD: mat("#4e4a2c", { contrast: 0.9 }),
  hide: mat("#a8845c", { contrast: 0.9 }), hideD: mat("#80603e", { contrast: 0.9 }), hideL: mat("#c6a67c", { contrast: 0.85 }), fur: mat("#d6cebe", { contrast: 0.7 }), furD: mat("#7a6a58"),
  bone: mat("#e2d8c0", { contrast: 0.7 }), boneD: mat("#b8ab8c", { contrast: 0.7 }),
  iron: mat("#4a4e5a", { contrast: 0.8 }), ironK: mat("#2c2c34", { contrast: 0.7 }), rope: mat("#a08a62", { contrast: 0.8 }),
  navy: mat("#2e4a8c", { contrast: 1.05 }), gold: mat("#d4a840", { contrast: 0.9 }), red: mat("#a23028", { contrast: 1.05 }), redD: mat("#6e1e22"),
  green: mat("#3e6a4a"), ochre: mat("#c49038"), sail: mat("#d6c8a0", { contrast: 0.8 }),
  glass: flat("#2e3442"), lamp: flat("#ffd27a", { emis: true }), lampD: flat("#e8a048", { emis: true }), hole: flat("#241c22"),
  fish: mat("#aeb6be", { contrast: 0.8 }), fishB: mat("#9a8662", { contrast: 0.8 }), water: flat("#2c4458"),
};
const SHIELDS = [R.red, R.gold, R.navy, R.lime, R.green];

// ---- sculpt helpers ----------------------------------------------------------------------------------------------
// coursed stone over a rect of a FRONT face: beds every 4, staggered joints, a stone or two a tone off
const courses = (px, x0, y0, w, h, seed, ch = 4) => {
  for (let y = y0 + ch; y < y0 + h; y += ch) px.toneLine(x0, y, x0 + w - 1, y, -1);
  for (let r = 0, y = y0; y < y0 + h; y += ch, r++) for (let x = x0 + ((r * 3 + seed) % 6); x < x0 + w; x += 5 + ((r + x) % 3)) {
    px.toneLine(x, y + 1, x, Math.min(y0 + h - 1, y + ch - 1), -1);
    if (hash(x, r + seed) > 0.82) px.toneLine(x + 1, y + 1, x + 3, y + 1, 1);
  }
};
// snow lying along a sloped or flat top: a run of rounded lumps between two points, its lower lip in shade
const snowRun = (px, ax, ay, bx, by, th, z, seed = 1) => {
  const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 3));
  for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(ax, bx, t), y = lerp(ay, by, t), r = th * (0.8 + hash(i, seed) * 0.5); px.part().ellipse(x, y - r * 0.4, r * 1.3, r, R.snow, z, { n: UP, round: 0.8, wrap: true }); }
};
// a drift banked against a wall's foot
const drift = (px, x0, x1, z, seed = 3, hgt = 3) => {   // a low wedge of snow, its south lip in shade
  const n = Math.max(1, Math.round((x1 - x0) / 7));
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + 0.5) / n) + (hash(i, seed) - 0.5) * 2, h = hgt * (0.45 + hash(i + 3, seed) * 0.35), w = (x1 - x0) / n * 0.75 + 1.5; px.part().ellipse(x, -h * 0.35, w, h, R.snow, z, { n: UP, round: 0.6 }); px.toneLine(x - w * 0.6, Math.round(-h * 0.35 + h * 0.7), x + w * 0.6, Math.round(-h * 0.35 + h * 0.7), -1); }
};
const sunW = () => !DAY.on || DAY.L[0] <= 0;   // the sun stands in the west (or it is noon): west slopes lit
const icicles = (px, x0, x1, y, z, seed = 5) => { for (let x = x0; x <= x1; x += 2) if (hash(x, seed) > 0.45) { const l = 1 + Math.floor(hash(x + 7, seed) * 3); px.part().line(x, y, x, y + l, R.ice, z, { noLine: true }); } };
const win = (px, Lt, x, y, w, h, z, lit = true) => {
  px.part().rect(x - 1, y - 1, w + 2, h + 2, R.timberD, z, { n: FRONT });
  px.part().rect(x, y, w, h, lit ? R.lampD : R.glass, z + 0.01, { n: FRONT, noLine: true });
  if (lit) { px.part().rect(x, y + 1, w, h - 1, R.lamp, z + 0.02, { noLine: true }); Lt.win(x, y, w, h); }
  px.toneLine(x + Math.floor(w / 2), y, x + Math.floor(w / 2), y + h - 1, -2);
  px.part().rect(x - 1, y + h + 1, w + 2, 1, R.snow, z + 0.03, { n: UP });   // snow on the sill
};
const door = (px, x, w, h, z, m = R.timberD) => { px.part().rect(x, -h, w, h, m, z, { n: FRONT }); for (let k = 2; k < w; k += 2) px.toneLine(x + k, -h + 1, x + k, -1, -1); px.dot(x + w - 2, -h * 0.5, R.iron, z + 0.01); };
const lantern = (px, Lt, x, y, z) => { px.part().line(x, y - 3, x, y, R.iron, z); px.part().rect(x - 1.5, y, 3, 4, R.lamp, z + 0.01, { n: FRONT }); px.part().rect(x - 2, y - 1, 4, 1, R.ironK, z + 0.02); Lt.lamp(x, y + 2, 18, "#ffb24a"); };


// ---- THE SCALE: pieces are laid out in design units and sculpted at k art px a unit (the Iron camp's method), so a
// cottage stands as wide as a hall; 1-px lines stay 1 px. ex.fire / ex.smoke note where the scene lights a flame or a
// column of smoke (canvas px from the anchor), so the live bits always sit on the piece.
class SP {
  constructor(p, k) { this.p = p; this.k = k; }
  part() { this.p.part(); return this; }
  poly(pts, m, z, o) { this.p.poly(pts.map(([x, y]) => [x * this.k, y * this.k]), m, z, o); return this; }
  rect(x, y, w, h, m, z, o) { const k = this.k, X = Math.round(x * k), Y = Math.round(y * k), Wd = w <= 1 ? w : Math.round((x + w) * k) - X, Hd = h <= 1 ? h : Math.round((y + h) * k) - Y; this.p.rect(X, Y, Wd, Hd, m, z, o); return this; }
  line(ax, ay, bx, by, m, z, o) { const k = this.k; this.p.line(ax * k, ay * k, bx * k, by * k, m, z, o); return this; }
  capsule(ax, ay, ra, bx, by, rb, m, z, o) { const k = this.k; this.p.capsule(ax * k, ay * k, ra * k, bx * k, by * k, rb * k, m, z, o); return this; }
  ellipse(cx, cy, rx, ry, m, z, o) { const k = this.k; this.p.ellipse(cx * k, cy * k, rx * k, ry * k, m, z, o); return this; }
  dot(x, y, m, z, o) { this.p.dot(Math.round(x * this.k), Math.round(y * this.k), m, z, o); return this; }
  tone(x, y, d) { this.p.tone(Math.round(x * this.k), Math.round(y * this.k), d); return this; }
  toneLine(ax, ay, bx, by, d) { const k = this.k; this.p.toneLine(Math.round(ax * k), Math.round(ay * k), Math.round(bx * k), Math.round(by * k), d); return this; }
}
const SL = (k, w, h, build, oy = 4) => {
  const fires = [], smokes = [];
  const ex = { fire: (x, y, size, ph = 0) => fires.push([x * k, y * k, size, ph]), smoke: (x, y, hh, o = {}) => smokes.push([x * k, y * k, hh, o]) };
  const spr = spriteL(w * k, h * k, (px, Lt) => build(new SP(px, k), { win: (x, y, ww, hh) => Lt.win(Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(ww * k)), Math.max(1, Math.round(hh * k))), lamp: (x, y, r, c) => Lt.lamp(x * k, y * k, (r ?? 22) * k * 0.7, c) }, ex), oy * k);
  spr.fires = fires; spr.smokes = smokes; return spr;
};

// ==== A: the crown's fishing town ================================================================================
// a cottage, gable to the south: coursed stone (or limewash), slate under a deep snow load, a stack on the ridge
export const cottage = (o = {}) => mm(`cot|${JSON.stringify(o)}`, () => SL(2.2, o.hw * 2 + 40, o.wall + o.apex + o.D + 40, (px, Lt, ex) => {
  const { hw, wall, apex, D } = o, sd = o.seed ?? 3, eave = -wall, top = eave - apex, wallM = o.lime ? R.lime : R.stone;
  // the two roof slopes receding back from the front rake (snow over slate); the slate shows at the eaves and verge
  const lit = sunW();
  px.part().poly([[-hw - 2, eave + 2], [0, top - 1], [0, top - 1 - D], [-hw - 2, eave + 2 - D]], lit ? R.snow : R.snowD, 1.2, { n: WUP });
  px.part().poly([[0, top - 1], [hw + 2, eave + 2], [hw + 2, eave + 2 - D], [0, top - 1 - D]], lit ? R.snowD : R.snow, 1.2, { n: EUP });
  // the slate shows through in courses along the eaves, where the snow has slid
  // the slate shows through in courses along the eaves (they run up the screen, parallel to the side eaves), in broken runs
  const rake = (x) => x < 0 ? lerp(eave + 2, top - 1, (x + hw + 2) / (hw + 2)) : lerp(top - 1, eave + 2, x / (hw + 2));
  for (let x = -hw - 1; x <= hw + 1; x += 1.5) {
    if (Math.abs(x) < hw * 0.5) continue;
    const y0 = rake(x), outer = (Math.abs(x) - hw * 0.5) / (hw * 0.6);
    for (let d = 1; d < D - 1; d += 2) if (hash(Math.round(x * 2), d + sd) < outer * 0.55) px.part().line(x, y0 - d, x, y0 - d - 1.4, R.slate, 1.21, { noLine: true });
  }
  px.part().line(-hw - 2, eave + 2, -hw - 2, eave + 2 - D, R.slate, 1.25); px.part().line(hw + 2, eave + 2, hw + 2, eave + 2 - D, R.slate, 1.25);
  px.part().line(0, top - 1, 0, top - 1 - D, R.slate, 1.3);   // the ridge
  // the gable wall
  px.part().poly([[-hw, 0], [-hw, eave], [0, top], [hw, eave], [hw, 0]], wallM, 1.5, { n: FRONT });
  if (!o.lime) courses(px, -hw, Math.round(top), hw * 2, Math.round(-top), sd);
  else { for (let x = -hw; x < hw; x++) if (hash(x, sd) < 0.6) px.dot(x, -1 - Math.floor(hash(x, 9) * 3), R.stone, 1.51, { noLine: true }); }
  px.part().rect(-hw, -4, hw * 2, 4, R.stoneD, 1.52, { n: FRONT }); courses(px, -hw, -4, hw * 2, 4, sd + 5, 4);
  for (let xx = Math.floor(hw * 0.55); xx < hw; xx++) px.toneLine(xx, -5, xx, eave + 1 + Math.floor((xx / hw) * 2), -1);   // the east half under the lip
  // the verge: slate edge under a snow lip, icicles at the corners
  px.part().line(-hw - 2, eave + 2, 0, top - 1, R.slate, 1.6); px.part().line(0, top - 1, hw + 2, eave + 2, R.slate, 1.6);
  snowRun(px, -hw - 2, eave + 1, 0, top - 2, 1.6, 1.65, sd); snowRun(px, 0, top - 2, hw + 2, eave + 1, 1.6, 1.65, sd + 1);
  icicles(px, -hw - 2, -hw + 3, eave + 3, 1.66, sd); icicles(px, hw - 3, hw + 2, eave + 3, 1.66, sd + 2);
  // the stack partway up the ridge
  if (o.chim !== false) { const cx = o.chimX ?? -2, cy = top - 2 - Math.round(D * 0.45); px.part().rect(cx - 3, cy - 12, 7, 14, R.stoneL, 1.35, { n: FRONT }); courses(px, cx - 3, cy - 12, 7, 14, 2, 3); px.part().rect(cx - 4, cy - 14, 9, 2, R.stoneD, 1.36, { n: TOP }); px.part().ellipse(cx, cy - 14, 3, 1, R.snow, 1.37, { n: UP }); ex.smoke(cx, cy - 15, o.smokeH ?? 56, { ph: (sd * 0.17) % 1, wind: 0.9 }); }
  // door, windows, the gable's loft window
  door(px, o.door ?? 2, 7, 11, 1.7, o.doorM ?? R.navy); px.part().rect((o.door ?? 2) - 1, -12, 9, 1, R.stoneL, 1.71, { n: TOP });
  for (const [x, y] of o.win ?? [[-hw + 4, -12]]) win(px, Lt, x, y, 5, 5, 1.72, true);
  win(px, Lt, -2, Math.round(eave - apex * 0.55), 4, 4, 1.72, o.loftLit ?? false);
  if (o.lamp) lantern(px, Lt, (o.door ?? 2) + 9, -14, 1.8);
  drift(px, -hw - 4, -hw + hw * 0.6, 1.9, sd, 3); drift(px, hw - 6, hw + 4, 1.9, sd + 3, 4);
  if (o.pots) for (let k = 0; k < o.pots; k++) { const x = hw + 6 + k * 6; px.part().ellipse(x, -3, 2.8, 3.2, R.timber, 1.8, { round: 0.9 }); px.toneLine(x - 2, -4, x + 2, -4, -1); px.part().ellipse(x, -6, 2.6, 1, R.snow, 1.81, { n: UP }); }
}, 6));
// the harbour fort: a squat coursed tower, a crenellated deck under snow, the beacon's brazier on it, the crown's banner
export const fort = (o = {}) => mm(`fort|${JSON.stringify(o)}`, () => SL(2.1, 86, 126, (px, Lt, ex) => {
  const hw = 20, h = 52, D = 14, sd = 7;
  px.part().poly([[-hw - 3, 0], [-hw, -10], [hw, -10], [hw + 3, 0]], R.stoneD, 1.4, { n: FRONT });   // the battered foot
  courses(px, -hw - 2, -10, hw * 2 + 4, 10, 9, 5);
  px.part().rect(-hw, -h, hw * 2, h - 10, R.stone, 1.5, { n: FRONT }); courses(px, -hw, -h, hw * 2, h - 10, sd);
  px.toneLine(-hw, -h, -hw, -11, 1);
  for (let y = -h + 2; y < -12; y++) px.tone(hw - 1, y, -1);
  px.part().rect(-hw, -h - D, hw * 2, D, R.stoneD, 1.2, { n: TOP });   // the deck behind the parapet
  px.part().rect(-hw + 3, -h - D + 3, hw * 2 - 6, D - 3, R.snow, 1.25, { n: UP, round: 0.3 });
  for (let x = -hw; x < hw; x += 7) { px.part().rect(x, -h - 6, 4, 6, R.stone, 1.6, { n: FRONT }); px.part().rect(x, -h - 7, 4, 1.6, R.snow, 1.62, { n: UP }); px.part().rect(x, -h - D - 5, 4, 5, R.stone, 1.15, { n: FRONT }); }
  px.part().rect(-hw, -h - 1, hw * 2, 1, R.stoneL, 1.61, { n: TOP });
  // a door with a lintel, slits, one lit
  px.part().poly([[-5, 0], [5, 0], [5, -13], [0, -16], [-5, -13]], R.hole, 1.7); px.part().rect(-6, -17, 12, 2, R.stoneL, 1.71, { n: TOP });
  door(px, -4, 8, 12, 1.72, R.timberD);
  for (const [x, y, lit] of [[-12, -34, true], [11, -40, false]]) { px.part().rect(x - 1, y, 2, 6, R.hole, 1.7); if (lit) { px.part().rect(x - 1, y + 1, 2, 4, R.lamp, 1.71, { noLine: true }); Lt.win(x - 1, y + 1, 2, 4); } }
  // the brazier on its post on the deck (the scene sets its flame at FORT_FIRE)
  px.part().line(4, -h - 8, 4, -h - 20, R.ironK, 1.3); px.part().poly([[-1, -h - 20], [9, -h - 20], [7, -h - 25], [1, -h - 25]], R.iron, 1.31, { n: FRONT });
  for (let x = 1; x < 8; x += 2) px.toneLine(x, -h - 24, x, -h - 21, -2);
  Lt.lamp(4, -h - 25, 34, "#ff9a3a"); ex.fire(4, -h - 22, 15, 1); ex.smoke(4, -h - 34, 64, { ph: 0.15, wind: 1.1 });
  // the crown's banner on a pole at the west corner
  px.part().line(-hw + 3, -h - 4, -hw + 3, -h - 36, R.timberD, 1.32);
  const t = o.t ?? 0, top = [], bot = [];
  for (let i = 0; i <= 6; i++) { const u = i / 6, w = Math.sin(t - u * 3.2) * 1.8 * u; top.push([-hw + 4 + u * 16, -h - 35 + w]); bot.push([-hw + 4 + u * 16, -h - 27 + w * 1.1 - u * 0.5]); }
  px.part().poly([...top, ...bot.reverse()], R.navy, 1.33, { n: FRONT });
  px.part().rect(-hw + 8, -h - 33, 4, 2, R.gold, 1.34, { n: FRONT, noLine: true }); px.dot(-hw + 8, -h - 34, R.gold, 1.34); px.dot(-hw + 11, -h - 34, R.gold, 1.34); px.dot(-hw + 9.5, -h - 35, R.gold, 1.34);
  drift(px, -hw - 6, hw + 4, 1.9, 11, 3);
}, 6));
// the stone quay: running south into the sea, kerbed both sides, its flags under trodden snow, bollards, a lamp at its
// end. Anchor = its end's foot.
export const quay = (L = 56) => mm(`quay2|${L}`, () => SL(1.7, 46, L + 50, (px, Lt) => {
  const hw = 13, fh = 6, y0 = -fh - L;
  px.part().rect(-hw, y0, hw * 2, L, R.stoneL, 1, { n: TOP });
  for (let r = 0, y = y0; y < -fh; y += 4, r++) { px.toneLine(-hw + 3, y, hw - 4, y, -1); for (let x = -hw + 3 + (r % 2) * 3; x < hw - 3; x += 6) px.toneLine(x, y + 1, x, y + 3, -1); }
  for (let k = 0; k < L * 0.9; k++) { const x = -hw + 4 + Math.floor(hash(k, 3) * (hw * 2 - 8)), y = y0 + 1 + Math.floor(hash(k, 4) * (L - 2)); for (let i = -1; i <= 1 + Math.floor(hash(k, 5) * 2); i++) px.dot(x + i, y, R.snow, 1.01, { noLine: true }); }
  for (const sx of [-1, 1]) {   // the kerbs, a drift banked along each
    px.part().rect(sx < 0 ? -hw : hw - 3, y0, 3, L, R.stoneD, 1.02, { n: TOP }); for (let y = y0 + 3; y < -fh; y += 5) px.toneLine(sx < 0 ? -hw : hw - 3, y, sx < 0 ? -hw + 2 : hw - 1, y, -1);
    for (let y = y0 + 2; y < -fh - 2; y += 6) if (hash(y, sx + 5) > 0.35) px.part().ellipse(sx < 0 ? -hw + 1.5 : hw - 1.5, y + 2, 1.6, 2.6, R.snow, 1.03, { n: UP });
  }
  px.part().rect(-hw, -fh, hw * 2, fh, R.stone, 1.5, { n: FRONT }); courses(px, -hw, -fh, hw * 2, fh, 3, 3);
  for (let x = -hw; x < hw; x++) { px.dot(x, -1, R.slate, 1.51, { noLine: true }); if (hash(x, 4) > 0.5) px.dot(x, -2, R.green, 1.51, { noLine: true }); }   // the wet, weedy foot
  for (const [x, y] of [[-hw + 1.5, y0 + L * 0.3], [hw - 1.5, y0 + L * 0.5], [-hw + 1.5, y0 + L * 0.78], [hw - 1.5, y0 + L * 0.9]]) { px.part().rect(x - 1.5, y - 3, 3, 4, R.ironK, 1.6, { round: 0.7 }); px.part().rect(x - 1.5, y - 4, 3, 1, R.snow, 1.61, { n: UP }); }
  px.part().line(hw - 5, -fh - 2, hw - 5, -fh - 24, R.ironK, 1.7); px.part().line(hw - 5, -fh - 24, hw - 1, -fh - 24, R.iron, 1.7); lantern(px, Lt, hw - 1, -fh - 23, 1.75);
}, 3));
// a fishing boat moored bow to the north: a pointed clinker hull, its transom stern to the south, thwarts under snow
export const boat = (o = {}) => mm(`boat2|${JSON.stringify(o)}`, () => SL(1.6, 26, 50, (px) => {
  const L = o.L ?? 30, w = o.w ?? 7, hull = o.m ?? R.tar;
  const side = [], inner = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12, y = -2 - u * L, ww = w * Math.pow(Math.sin(Math.PI * (0.22 + u * 0.78)), 0.75); side.push([ww, y]); inner.push([Math.max(0, ww - 1.4), y]); }
  px.part().poly([...side, ...side.slice().reverse().map(([x, y]) => [-x, y])], hull, 1, { n: TOP });
  px.part().poly([...inner.slice(0, -2), ...inner.slice(0, -2).reverse().map(([x, y]) => [-x, y])], R.plank, 1.1, { n: TOP });
  for (let k = 1; k <= 2; k++) px.toneLine(-w + k * 0.6 + 0.4, -3 - L * 0.2, -w + k * 0.9 + 0.8, -2 - L * 0.75, -1);
  for (const u of [0.28, 0.52, 0.74]) { const y = -2 - u * L, ww = w * Math.pow(Math.sin(Math.PI * (0.22 + u * 0.78)), 0.75) - 1.4; px.part().rect(-ww, y, ww * 2, 1.6, R.timberL, 1.2, { n: TOP }); px.part().rect(-ww + 1, y - 1, ww * 2 - 2, 1, R.snow, 1.21, { n: UP }); }
  px.part().rect(-w * 0.82, -3, w * 1.64, 1.6, R.timberD, 1.25, { n: FRONT });   // the transom
  if (o.oars) px.part().line(-w - 4, -2 - L * 0.6, w + 2, -2 - L * 0.44, R.timberL, 1.3);
  if (o.nets) px.part().ellipse(0, -2 - L * 0.14, w * 0.55, 2, R.rope, 1.25, { round: 0.9 });
}, 6));
// a herring rack: a long A-frame trestle, two poles, rows of split fish hanging, snow along the top pole
export const fishRack = (w = 40, o = {}) => mm(`rack|${w}|${JSON.stringify(o)}`, () => SL(1.9, w + 20, 44, (px, Lt, ex) => {
  const hh = 22, fishM = o.stock ? R.fishB : R.fish;
  for (const x of [-w / 2, w / 2]) { px.part().line(x - 4, 0, x, -hh, R.timberD, 1); px.part().line(x + 4, 0, x, -hh, R.timberD, 1.05); }
  px.part().line(-w / 2 - 2, -hh, w / 2 + 2, -hh, R.timber, 1.2); px.part().line(-w / 2 - 1, -hh + 9, w / 2 + 1, -hh + 9, R.timber, 1.1);
  for (const yy of [-hh, -hh + 9]) for (let x = -w / 2 + 2; x < w / 2 - 1; x += 3) { const l = 5 + Math.floor(hash(x, yy) * 3); px.part().line(x, yy + 1, x, yy + l, fishM, 1.15 + (yy === -hh ? 0.01 : 0)); px.dot(x, yy + l + 1, R.timberD, 1.16, { noLine: true }); }
  snowRun(px, -w / 2 - 2, -hh - 1, w / 2 + 2, -hh - 1, 1.1, 1.3, 4);
  drift(px, -w / 2 - 6, -w / 2 + 2, 1.4, 2, 2.5); drift(px, w / 2 - 2, w / 2 + 6, 1.4, 5, 2.5);
}, 4));
// the smokehouse: a low stone hut, its louvred ridge leaking smoke, a woodpile at its side
export const smokehouse = () => mm("smk", () => SL(2.0, 70, 70, (px, Lt, ex) => {
  const hw = 13, wall = 9, apex = 9, D = 16, eave = -wall, top = eave - apex;
  px.part().poly([[-hw - 2, eave + 2], [0, top - 1], [0, top - 1 - D], [-hw - 2, eave + 2 - D]], R.snow, 1.2, { n: WUP });
  px.part().poly([[0, top - 1], [hw + 2, eave + 2], [hw + 2, eave + 2 - D], [0, top - 1 - D]], R.slate, 1.2, { n: EUP });   // the warm side has shed its snow
  for (let d = 3; d < D; d += 3) px.toneLine(2, top + d * 0 - d + 1, hw, eave + 1 - d, -1);
  px.part().rect(-3, top - 4 - D * 0.5, 6, 4, R.timberD, 1.3, { n: FRONT }); for (let x = -2; x < 3; x += 2) px.toneLine(x, top - 3 - D * 0.5, x, top - 1 - D * 0.5, -2);
  px.part().poly([[-hw, 0], [-hw, eave], [0, top], [hw, eave], [hw, 0]], R.stone, 1.5, { n: FRONT }); courses(px, -hw, top, hw * 2, -top, 4);
  px.part().line(-hw - 2, eave + 2, 0, top - 1, R.slate, 1.6); px.part().line(0, top - 1, hw + 2, eave + 2, R.slate, 1.6); snowRun(px, -hw - 2, eave + 1, -1, top - 2, 1.4, 1.65, 9);
  door(px, -3, 6, 9, 1.7, R.timberD); for (let y = -8; y < -1; y += 2) { px.dot(-2, y, R.lampD, 1.71, { noLine: true }); } Lt.lamp(0, -5, 16, "#ff8a30"); ex.smoke(0, top - 5 - D * 0.5, 42, { ph: 0.5, wind: 1, k: 0.85, dark: 0.4 });
  for (let k = 0; k < 4; k++) for (let j = 0; j < 3 - (k % 2); j++) { px.part().ellipse(hw + 5 + j * 3.2 + (k % 2) * 1.6, -1.6 - k * 2.6, 1.8, 1.4, R.timberL, 1.8 + k * 0.01, { round: 0.9 }); }
  px.part().ellipse(hw + 8, -12, 5, 1.4, R.snow, 1.9, { n: UP });
  drift(px, -hw - 4, -hw + 4, 1.95, 4, 3);
}, 6));

// ==== B: the clan steadings =======================================================================================
// a longhouse, EAVES to the south (the clan's own silhouette): a low wall of tarred staves, a great turf roof under snow
// whose ridge rises at both ends like a hull, crossed barge-boards at each gable ending in carved dragon heads, a smoke
// hole, a carved portal with a lit door, shields hung along the wall
export const longhouse = (o = {}) => mm(`lh2|${JSON.stringify(o)}`, () => SL(2.2, o.hl * 2 + 30, o.wall + o.rise + 34, (px, Lt, ex) => {
  const { hl, wall, rise } = o, sd = o.seed ?? 5, lit = sunW();
  const ridge = (x) => -wall - rise - 5 * Math.pow(x / hl, 2), eaveY = (x) => -wall + 1 - 1.8 * Math.pow(x / hl, 2);
  const top = [], bot = [];
  const rh = hl - 7;   // the ridge is shorter than the eaves: the roof's ends slope in (the gables' rakes, seen end-on)
  for (let i = 0; i <= 16; i++) { const u = -1 + i / 8; top.push([u * rh, ridge(u * hl)]); bot.push([u * (hl + 1), eaveY(u * hl)]); }
  // the far slope's sliver above the ridge, then the near slope: snow over turf, turf showing in a band along the eave
  px.part().poly([...top.map(([x, y]) => [x, y - 2.6]), ...top.slice().reverse()], R.snowD, 1.1, { n: [0, -0.9, 0.4] });
  px.part().poly([...top, ...bot.slice().reverse()], lit ? R.snow : R.snowD, 1.2, { n: [0, -0.6, 0.8] });
  px.part().poly([...bot.map(([x, y]) => [x, y - 2.2]), ...bot.slice().reverse().map(([x, y]) => [x, y + 0.6])], R.turf, 1.25, { n: FRONT });
  // the roof bows away near its ridge: its upper third in the snow's shade
  px.part().poly([...top, ...top.slice().reverse().map(([x, y]) => [x * 1.06, y + rise * 0.3])], R.snowD, 1.21, { n: [0, -0.85, 0.5], noLine: true });
  for (let x = -hl; x < hl; x += 1.5) if (hash(Math.round(x * 3), sd) < 0.5) px.part().line(x, eaveY(x) - 2.2, x + 0.5, eaveY(x) - 3.2 - hash(x, 2) * 2, hash(x, 9) > 0.5 ? R.turfD : R.turf, 1.26, { noLine: true });
  for (let k = 0; k < hl * 0.3; k++) { const x = (hash(k, sd) - 0.5) * rh * 1.6, y = Math.round(lerp(eaveY(x) - 4, ridge(x) + 2, hash(k, sd + 1))); px.toneLine(x - 2 - hash(k, 7) * 3, y, x + 2 + hash(k, 8) * 3, y, -1); }   // wind lines in the snow
  { const hx0 = o.hole ?? -hl * 0.2; for (let k = 0; k < 14; k++) { const x = hx0 + (hash(k, 31) - 0.5) * 9, y = ridge(hx0) + 3 + hash(k, 32) * 5; px.dot(x, y, k % 3 ? R.turf : R.turfD, 1.22, { noLine: true }); } }   // the turf the smoke hole's heat has bared
  for (let x = -hl; x < hl; x += 1) px.dot(x, ridge(x), R.snowD, 1.23, { noLine: true });
  // the smoke hole partway along the ridge
  const hx = o.hole ?? -hl * 0.2; px.part().rect(hx - 2.5, ridge(hx) + 0.5, 5, 3, R.timberD, 1.3, { n: FRONT }); px.part().rect(hx - 3, ridge(hx) - 0.5, 6, 1, R.snow, 1.31, { n: UP });
  ex.smoke(hx, ridge(hx) - 1, o.smokeH ?? 58, { ph: (sd * 0.23) % 1, wind: 0.9 });
  // the barge-boards along each sloping end, running on past the ridge and crossing, each ending in a carved head
  for (const s2 of [-1, 1]) {
    const ex0 = s2 * (hl + 1), ey0 = eaveY(hl) - 1, rx = s2 * rh, ry = ridge(hl), dx = rx - ex0, dy = ry - ey0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const t1 = [rx + ux * 4, ry + uy * 4]; px.part().line(ex0, ey0, t1[0], t1[1], R.timberD, 1.4); px.part().line(ex0 - s2 * 0.6, ey0, t1[0] - s2 * 0.6, t1[1], R.timberL, 1.401);
    const b0 = [rx - s2 * 4, ry + 3], t2 = [rx + s2 * 2.5, ry - 4]; px.part().line(b0[0], b0[1], t2[0], t2[1], R.timberD, 1.41);
    for (const [tx, ty, d] of [[t1[0], t1[1], -s2], [t2[0], t2[1], s2]]) { px.part().line(tx, ty, tx + d * 1.6, ty - 1.6, R.timberL, 1.42); px.part().line(tx + d * 1.6, ty - 1.6, tx + d * 2.6, ty - 0.6, R.timberL, 1.42); px.dot(tx + d * 1.2, ty - 1.4, R.red, 1.43); }   // a dragon's neck hooking over
  }
  // the wall of staves, a stone sill, icicles off the turf
  px.part().rect(-hl, -wall, hl * 2, wall, R.tar, 1.5, { n: FRONT });
  for (let x = -hl + 2; x < hl; x += 2) px.toneLine(x, -wall + 1, x, -2, hash(x, sd) > 0.75 ? 1 : -1);
  px.part().rect(-hl - 1, -2, hl * 2 + 2, 2, R.stoneD, 1.52, { n: FRONT });
  icicles(px, -hl + 1, hl - 1, -wall + 1, 1.55, sd);
  // the portal, the lit door, a shuttered window each side lit, shields on the wall
  const dx = o.door ?? 0; px.part().rect(dx - 5, -wall - 2, 2, wall + 2, R.timberL, 1.6, { n: FRONT }); px.part().rect(dx + 3, -wall - 2, 2, wall + 2, R.timberL, 1.6, { n: FRONT });
  px.part().rect(dx - 6, -wall - 3.5, 12, 2, R.timberL, 1.61, { n: TOP }); for (let x = dx - 5; x < dx + 6; x += 2) px.dot(x, -wall - 2.6, R.timberD, 1.62, { noLine: true });
  px.part().rect(dx - 3, -wall, 6, wall, R.hole, 1.62);
  if (o.lit !== false) { px.part().rect(dx - 2, -wall + 1.5, 4, wall - 1.5, R.lampD, 1.63, { noLine: true }); px.part().rect(dx - 1.5, -wall + 2.5, 3, wall - 2.5, R.lamp, 1.64, { noLine: true }); Lt.win(dx - 2, -wall + 1.5, 4, wall - 1.5); }
  for (const wx of o.wins ?? [-hl * 0.55, hl * 0.55]) { px.part().rect(wx - 2, -wall + 1.5, 4, 3, R.timberD, 1.6, { n: FRONT }); px.part().rect(wx - 1.5, -wall + 2, 3, 2, R.lamp, 1.61, { noLine: true }); Lt.win(wx - 1.5, -wall + 2, 3, 2); }
  for (let k = 0; k < (o.shields ?? 0); k++) { const x = -hl + 5 + k * ((hl * 2 - 10) / Math.max(1, o.shields - 1)); if (Math.abs(x - dx) < 8 || (o.wins ?? [-hl * 0.55, hl * 0.55]).some((w) => Math.abs(x - w) < 4)) continue; px.part().ellipse(x, -wall * 0.55, 2.6, 2.6, SHIELDS[(k + sd) % 5], 1.65, { n: FRONT }); px.dot(x, -wall * 0.55, R.iron, 1.66); }
  drift(px, -hl - 4, -hl * 0.3, 1.9, sd, 3); drift(px, hl * 0.35, hl + 4, 1.9, sd + 1, 3);
}, 5));
// a timber jetty on posts running south into the water, planks dusted with snow. Anchor = its end.
export const jetty = (L = 64) => mm(`jt|${L}`, () => SL(1.7, 34, L + 34, (px, Lt, ex) => {
  const hw = 6, fh = 4;
  for (const y of [-fh - L * 0.25, -fh - L * 0.6, -fh]) for (const x of [-hw, hw - 1]) px.part().rect(x - 0.5, y - 1, 2, 8, R.timberD, 0.9, { n: FRONT });
  px.part().rect(-hw, -fh - L, hw * 2, L, R.plank, 1, { n: TOP });
  for (let y = -fh - L + 2; y < -fh; y += 2) px.toneLine(-hw, y, hw - 1, y, hash(y, 2) > 0.8 ? -2 : -1);
  for (let k = 0; k < L * 0.8; k++) px.dot(-hw + Math.floor(hash(k, 7) * hw * 2), -fh - L + Math.floor(hash(k, 8) * L), R.snow, 1.01, { noLine: true });
  px.part().rect(-hw, -fh, hw * 2, 2, R.timberD, 1.2, { n: FRONT });
  for (const y of [-fh - L * 0.25, -fh - L * 0.6, -fh - 1]) for (const x of [-hw - 1, hw]) { px.part().rect(x, y - 5, 2, 6, R.timber, 1.3, { n: FRONT }); px.part().rect(x, y - 6, 2, 1, R.snow, 1.31, { n: UP }); }
}, 4));
// a cairn beacon: piled stones under snow, an iron fire basket on a pole (flame at CAIRN_FIRE)
export const cairn = () => mm("cairn", () => SL(2.0, 60, 80, (px, Lt, ex) => {
  const st = [[-12, -3, 7, 4], [-2, -2, 8, 4.5], [10, -3, 6, 4], [-7, -9, 7, 4], [5, -9, 7, 4], [-1, -15, 7, 4], [3, -20, 5, 3.2]];
  st.forEach(([x, y, rx, ry], i) => { px.part().ellipse(x, y, rx, ry, i % 2 ? R.stone : R.stoneD, 1 + i * 0.01, { n: FRONT, round: 0.7 }); px.part().ellipse(x - 1, y - ry * 0.7, rx * 0.8, ry * 0.45, R.snow, 1.005 + i * 0.01, { n: UP, wrap: true }); });
  px.part().line(1, -18, 1, -40, R.timberD, 1.2); px.part().poly([[-4, -40], [6, -40], [4, -46], [-2, -46]], R.iron, 1.25, { n: FRONT }); for (let x = -2; x < 5; x += 2) px.toneLine(x, -45, x, -41, -2);
  Lt.lamp(1, -46, 34, "#ff9a3a"); ex.fire(1, -43, 13, 2); ex.smoke(1, -56, 60, { ph: 0.2, wind: 1.1 });
  drift(px, -18, 16, 1.3, 7, 3);
}, 5));
// whale ribs set as an arch over the flensing ground, a jaw bone leaning beside
export const ribArch = () => mm("ribs", () => SL(1.9, 80, 76, (px, Lt, ex) => {
  for (const [x0, s] of [[-18, 1], [18, -1], [-12, 1], [12, -1]]) {
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([x0 + s * Math.sin(u * 1.4) * 15, -u * 50 + Math.pow(u, 3) * 4]); }
    for (let i = 0; i < pts.length - 1; i++) px.part().capsule(pts[i][0], pts[i][1], 2.2 - i * 0.08, pts[i + 1][0], pts[i + 1][1], 2.1 - i * 0.08, x0 * s < -14 ? R.bone : R.boneD, Math.abs(x0) > 14 ? 1.2 : 1, { n: FRONT });
    px.part().ellipse(pts[6][0], pts[6][1] - 1.5, 2, 1, R.snow, 1.3, { n: UP });
  }
  px.part().capsule(24, 0, 2.5, 34, -26, 1.6, R.bone, 1.4, { n: FRONT }); px.part().ellipse(33, -26, 2, 1, R.snow, 1.41, { n: UP });
  drift(px, -24, 22, 1.5, 3, 2.5);
}, 4));
// the try-pot: a big iron pot on a stone hearth (flame and smoke from the scene)
export const tryPot = () => mm("pot", () => SL(1.8, 44, 40, (px, Lt, ex) => {
  for (const [x, y] of [[-10, -2], [9, -2], [-6, 0], [5, 0]]) px.part().ellipse(x, y, 4, 2.6, R.stoneD, 1, { n: FRONT, round: 0.7 });
  px.part().ellipse(0, -9, 9, 7, R.ironK, 1.2, { n: FRONT, round: 0.9 }); px.part().ellipse(0, -14, 8, 2.4, R.iron, 1.3, { n: TOP }); px.part().ellipse(0, -14, 6, 1.5, R.fishB, 1.31, { n: TOP });
  px.toneLine(-7, -9, 7, -9, 1);
  Lt.lamp(0, -2, 26, "#ff8a30"); ex.fire(0, 0, 8, 3); ex.smoke(0, -16, 60, { ph: 0.55, wind: 1.1, dark: 0.6 });
}, 4));

// ==== C: the Jarl's war host =====================================================================================
// a conical hide tent: hide panels with seams, poles crossing at the top, a dark door flap, pelts, snow on its shoulders
export const coneTent = (o = {}) => mm(`cone|${JSON.stringify(o)}`, () => SL(2.0, 70, 90, (px, Lt, ex) => {
  const w = o.w ?? 22, h = o.h ?? 40, m = o.m ?? R.hide, sd = o.seed ?? 2;
  px.part().poly([[-w, 0], [-w * 0.2, -h], [w * 0.2, -h], [w, 0]], m, 1, { n: FRONT, round: 0.4 });
  for (let k = -3; k <= 3; k++) px.toneLine(k * w * 0.27, -1, k * 0.06 * w, -h + 2, -1);
  for (let x = Math.floor(w * 0.35); x < w; x++) px.toneLine(x, -1, x * 0.2, -h + 1 + (w - x) * 0, -1);
  for (const s of [-1, 0.4, 1]) px.part().line(s * 2, -h + 2, s * 8, -h - 10, R.timberD, 1.3);
  px.part().poly([[-6, 0], [0, -h * 0.55], [6, 0]], R.hole, 1.2);
  if (o.lit !== false) { px.part().poly([[-4, 0], [0, -h * 0.4], [4, 0]], R.lampD, 1.21, { noLine: true }); Lt.lamp(0, -3, 22, "#ffb24a"); }
  px.part().poly([[6, 0], [11, 0], [2, -h * 0.5]], o.flap ?? R.hideL, 1.25, { n: [0.5, 0, 0.86] });
  if (o.band) { px.part().poly([[-w * 0.62, -h * 0.38], [w * 0.62, -h * 0.38], [w * 0.52, -h * 0.48], [-w * 0.52, -h * 0.48]], o.band, 1.15, { n: FRONT }); for (let x = -w * 0.5; x < w * 0.5; x += 4) px.dot(x, -h * 0.43, R.bone, 1.16, { noLine: true }); }
  px.part().poly([[-w * 0.55, -h * 0.45], [-w * 0.1, -h * 0.92], [w * 0.1, -h * 0.92], [w * 0.5, -h * 0.5], [w * 0.2, -h * 0.6], [-w * 0.2, -h * 0.62]], R.snow, 1.3, { n: UP, round: 0.6 });
  if (o.pelt) { px.part().ellipse(-w * 0.6, -6, 5, 3.4, R.fur, 1.4, { n: FRONT, round: 0.9 }); px.part().ellipse(-w * 0.6, -6, 3, 2, R.furD, 1.41, { noLine: true }); }
  drift(px, -w - 4, -w * 0.3, 1.5, sd, 3); drift(px, w * 0.4, w + 4, 1.5, sd + 2, 3);
}, 6));
// a carved standard: a tall pole, a dragon head on top, a long streamer in the wind
export const standard = (t = 0, o = {}) => mm(`std|${Math.round(t * 8)}|${JSON.stringify(o)}`, () => SL(1.6, 70, 90, (px, Lt, ex) => {
  const h = o.h ?? 60, col = o.col ?? R.red;
  px.part().line(0, 0, 0, -h, R.timberD, 1); px.part().poly([[-1, -h], [3, -h - 5], [8, -h - 4], [5, -h - 1], [1, -h + 2]], R.timberL, 1.1, { n: FRONT }); px.dot(5, -h - 4, R.gold, 1.12);
  px.part().line(-1, -h + 6, 3, -h + 6, R.timberD, 1.05);
  const top = [], bot = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8, w = Math.sin(t - u * 3.6) * 2.4 * u; top.push([2 + u * 26, -h + 6 + w]); bot.push([2 + u * 26, -h + 18 - u * 8 + w * 1.15]); }
  px.part().poly([...top, ...bot.reverse()], col, 1.2, { n: FRONT });
  px.part().line(top[0][0], top[0][1] + 4, top[4][0], top[4][1] + 4, R.gold, 1.21, { noLine: true });
  px.part().ellipse(0, -1, 4, 1.6, R.snow, 1.3, { n: UP });
}, 4));
// a longship drawn up broadside on rollers: a deep clinker hull rising to a dragon prow (west) and a curled stern, two
// colours of shields along the gunwale, the mast lowered with its striped sail furled along it
const SHIP_PAIRS = [[R.red, R.gold], [R.navy, R.lime], [R.green, R.gold], [R.red, R.lime]];
export const longship = (o = {}) => mm(`ls2|${JSON.stringify(o)}`, () => SL(1.4, 210, 84, (px) => {
  const L = 74, dep = 15, sd = o.seed ?? 3, pair = SHIP_PAIRS[sd % 4];
  const sheer = (u) => -dep - 3 - Math.pow(Math.abs(u), 2.6) * 13, keel = (u) => -Math.max(0, 1 - u * u) * 3 - 1 - Math.pow(Math.abs(u), 3) * 6;
  const top = [], bot = [];
  for (let i = 0; i <= 24; i++) { const u = -1 + i / 12, x = u * L; top.push([x, sheer(u)]); bot.push([x * 0.98, keel(u)]); }
  px.part().poly([[-L * 0.92, sheer(-0.92) - 1], [L * 0.92, sheer(0.92) - 1], [L * 0.62, sheer(0.62) - 6], [-L * 0.62, sheer(-0.62) - 6]], R.plank, 0.9, { n: TOP });   // the deck over the far gunwale
  for (let x = -L * 0.55; x < L * 0.55; x += 7) px.toneLine(x, sheer(x / L) - 5, x + 3, sheer(x / L) - 1, -1);
  px.part().line(-L * 0.62, sheer(-0.6) - 9, L * 0.55, sheer(0.55) - 9, R.timberL, 0.95);   // the lowered mast and furled sail
  for (let x = -L * 0.5; x < L * 0.45; x += 5) px.part().rect(x, sheer(x / L) - 12, 5, 4, (Math.floor((x + L) / 5) & 1) ? R.red : R.sail, 0.96, { n: TOP, round: 0.4 });
  px.part().poly([...top, ...bot.slice().reverse()], R.tar, 1, { n: FRONT });
  for (let k = 1; k < 5; k++) { const pts = []; for (let i = 0; i <= 24; i++) { const u = -1 + i / 12; pts.push([u * L * (1 - k * 0.012), lerp(sheer(u), keel(u), k / 5)]); } for (let i = 0; i < pts.length - 1; i++) px.toneLine(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], k === 1 ? 1 : -1); }
  // the prow: a neck sweeping up and forward into a dragon's head; the stern a tall curl
  const px0 = -L, py0 = sheer(-1);
  px.part().capsule(px0, py0, 2.4, px0 - 5, py0 - 10, 2.2, R.tarL, 1.1); px.part().capsule(px0 - 5, py0 - 10, 2.2, px0 - 3, py0 - 19, 2, R.tarL, 1.11);
  px.part().poly([[px0 - 2, py0 - 21], [px0 - 11, py0 - 22], [px0 - 13, py0 - 19], [px0 - 8, py0 - 17], [px0 - 3, py0 - 16]], R.tarL, 1.12, { n: FRONT });
  px.dot(px0 - 6, py0 - 20, R.red, 1.13); px.part().line(px0 - 3, py0 - 22, px0 + 1, py0 - 26, R.tarL, 1.12);
  px.part().capsule(L, sheer(1), 2.4, L + 5, sheer(1) - 12, 2, R.tarL, 1.1); px.part().capsule(L + 5, sheer(1) - 12, 2, L + 1, sheer(1) - 19, 1.8, R.tarL, 1.11); px.part().ellipse(L - 0.5, sheer(1) - 17, 1.8, 1.8, R.tarL, 1.12, { round: 0.9 });
  // shields overlapping along the gunwale
  for (let x = -L * 0.76, k = 0; x <= L * 0.78; x += 6.2, k++) { const y = sheer(x / L) + 2.4; px.part().ellipse(x, y, 3.4, 3.4, pair[k % 2], 1.2 + k * 0.001, { n: FRONT }); px.dot(x, y, R.iron, 1.25); px.toneLine(x - 3, y, x + 3, y, 0); }
  snowRun(px, -L * 0.8, sheer(-0.8) - 0.5, L * 0.8, sheer(0.8) - 0.5, 0.8, 1.26, 4);
  for (const x of [-L * 0.55, 0, L * 0.5]) { px.part().rect(x - 9, -2.5, 18, 3, R.timberL, 1.3, { n: FRONT, round: 0.8 }); px.toneLine(x - 8, -1.5, x + 8, -1.5, -1); }
  for (const x of [-L * 0.3, L * 0.3]) px.part().line(x, 0, x + 3, keel(x / L) - 6, R.timberD, 0.85);   // props on the far side
  drift(px, -L * 0.9, L * 0.9, 1.4, 9, 2);
}, 6));
// a lookout platform: four poles, a plank deck with a fire basket and shields hung on its rail (flame at LOOKOUT_FIRE)
export const lookout = () => mm("lkt", () => SL(1.9, 70, 110, (px, Lt, ex) => {
  const H = 48;
  for (const [x, z] of [[-13, 0.9], [13, 0.9], [-10, 1.3], [10, 1.3]]) px.part().line(x * 1.3, 0, x * 0.8, -H, R.timberD, z);
  px.part().line(-14, -H * 0.45, 14, -H * 0.35, R.timber, 1.31); px.part().line(-14, -H * 0.35, 14, -H * 0.45, R.timber, 1.31);
  px.part().rect(-14, -H - 4, 28, 4, R.plank, 1.4, { n: FRONT }); px.part().rect(-14, -H - 10, 28, 6, R.plank, 1.35, { n: TOP });
  px.part().rect(-12, -H - 9, 24, 3, R.snow, 1.36, { n: UP });
  for (let k = 0; k < 4; k++) { const x = -10 + k * 7; px.part().ellipse(x, -H - 2, 3, 3, SHIELDS[k % 5], 1.45, { n: FRONT }); px.dot(x, -H - 2, R.iron, 1.46); }
  px.part().poly([[2, -H - 10], [12, -H - 10], [10, -H - 16], [4, -H - 16]], R.iron, 1.38, { n: FRONT }); for (let x = 4; x < 11; x += 2) px.toneLine(x, -H - 15, x, -H - 11, -2);
  px.part().capsule(-8, -H - 10, 1.2, -4, -H - 22, 1, R.bone, 1.37); px.part().ellipse(-4, -H - 22, 2, 1.5, R.boneD, 1.38);   // the war horn on its stand
  Lt.lamp(7, -H - 16, 34, "#ff9a3a"); ex.fire(7, -H - 13, 13, 1); ex.smoke(7, -H - 24, 58, { ph: 0.3, wind: 1.1 });
  drift(px, -22, 20, 1.5, 4, 3);
}, 5));
// the bonfire's log pile and ring of stones (the flame and smoke come from the scene)
export const bonfire = (big = 1) => mm(`bon|${big}`, () => SL(1.6, 60 * big, 40 * big, (px, Lt, ex) => {
  const k = big;
  for (let a = 0; a < 10; a++) { const t = a / 10 * Math.PI * 2; px.part().ellipse(Math.cos(t) * 13 * k, Math.sin(t) * 5 * k - 2, 3, 2.2, R.stoneD, 1 + (Math.sin(t) > 0 ? 0.5 : 0), { n: FRONT, round: 0.7 }); }
  px.part().ellipse(0, -3, 10 * k, 4 * k, R.ironK, 1.1);
  for (let a = 0; a < 5; a++) { const t = a / 5 * Math.PI; px.part().capsule(Math.cos(t) * 9 * k, -2, 1.6, -Math.cos(t) * 2, -8 * k, 1.3, R.timberD, 1.2 + a * 0.01); }
  px.part().ellipse(0, -4, 6 * k, 2.4 * k, R.lampD, 1.3, { noLine: true });
  Lt.lamp(0, -6, 40 * k, "#ff9a3a"); ex.fire(0, -3, 16 * k, 2); ex.fire(-5 * k, -2, 10 * k, 5); ex.fire(5 * k, -2, 9 * k, 7); ex.smoke(0, -20 * k, 70 * k, { ph: 0.1, wind: 1.1, k: 1.1 + 0.2 * k });
}, 6));
// a stack of shields and spears leant together
export const shieldStack = (seed = 1) => mm(`ss|${seed}`, () => SL(1.6, 40, 40, (px, Lt, ex) => {
  for (let k = 0; k < 3; k++) px.part().line(-6 + k * 5, 0, -1 + k * 2, -26, R.timberD, 1); px.dot(0, -28, R.iron, 1.01);
  for (let k = 0; k < 4; k++) { const x = -9 + k * 6; px.part().ellipse(x, -5, 4, 4, SHIELDS[(k + seed) % 5], 1.2 + k * 0.01, { n: FRONT }); px.dot(x, -5, R.iron, 1.25); px.part().ellipse(x - 1, -8.5, 2.4, 0.8, R.snow, 1.26, { n: UP }); }
}, 4));

// ---- the scene (the Iron concept's Scene, with blue-violet snow shadows at every hour) --------------------------
const DUMMY = { cv: document.createElement("canvas"), ox: 0, oy: 0, flame: true };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let MODE = "noon";
const RGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const pool = (ctx, x, y, r, col, a) => {
  const [cr, cg, cb] = RGB(col);
  for (let j = -r; j <= r; j++) for (let i = -r * 1.7; i <= r * 1.7; i++) {
    const d = Math.hypot(i / 1.7, j * 1.05) / r; if (d > 1) continue;
    const s = d < 0.38 ? 3 : d < 0.68 ? 2 : 1; if (s === 1 && ((Math.round(i) + Math.round(j)) & 1)) continue; if (s === 2 && BAY[((Math.round(x + i) & 3) + ((Math.round(y + j) & 3) << 2))] > 11) continue;
    ctx.fillStyle = `rgba(${cr},${cg},${cb},${a * s / 3 * 0.55})`; ctx.fillRect(Math.round(x + i), Math.round(y + j), 1, 1);
  }
};
const bloom = (ctx, x, y, r, col, a) => {
  const [cr, cg, cb] = RGB(col);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) / r; if (d > 1) continue; const s = d < 0.35 ? 3 : d < 0.7 ? 2 : 1; if (s < 3 && BAY[((Math.round(x + i) & 3) + ((Math.round(y + j) & 3) << 2))] / 16 > s * 0.3) continue; ctx.fillStyle = `rgba(${cr},${cg},${cb},${a * s / 3})`; ctx.fillRect(Math.round(x + i), Math.round(y + j), 1, 1); }
};
const SNOWSHADE = [62, 66, 132];   // blue-violet, every hour
class Scene {
  constructor(ctx, crop) { this.ctx = ctx; this.crop = crop; this.items = []; this.ground = []; this.glows = []; this.cw = ctx.canvas.width; this.ch = ctx.canvas.height; }
  P(lx, ly) { return [Math.round((this.crop[0] + lx) * 2), Math.round((this.crop[1] + ly) * 2)]; }
  add(spr, lx, ly, o = {}) {
    const [x, y] = this.P(lx, ly);
    const near = nearestOnPath(this.crop[0] + lx, this.crop[1] + ly);
    if (near.d < 30 && !o.road) console.error("on the road:", lx, ly, near.d.toFixed(1));
    this.items.push({ spr, x, y, shade: o.shade ?? 1, sort: y + (o.dy || 0), alpha: o.alpha ?? 1, ground: o.ground ?? true, water: !!o.water });
    for (const [ax, ay, r, col] of spr.lamps ?? []) this.glows.push([x + ax, y + ay, r, col, o.glow ?? 1, !!o.water]);
    for (const [fx, fy, size, ph] of spr.fires ?? []) flameAt(this, lx + fx / 2, ly + fy / 2, this.f, size, ph + (lx % 5));
    for (const [fx, fy, hh, so] of spr.smokes ?? []) smokeAt(this, lx + fx / 2, ly + fy / 2, this.f, hh, { ...so, ph: ((so.ph ?? 0) + lx * 0.013) % 1 });
    return this;
  }
  glow(lx, ly, r, col = "#ff9a3a", k = 1) { const [x, y] = this.P(lx, ly); this.glows.push([x, y, r, col, k]); }
  onGround(fn) { this.ground.push(fn); }
  render() {
    const { ctx } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    for (const fn of this.ground) fn(ctx, this);
    const low = MODE === "golden" || MODE === "sunrise" || MODE === "late";
    for (const [x, y, r, col, k, w] of this.glows) pool(ctx, x, y + 2, r * 0.9, col, (low ? 0.75 : 0.45) * k * (w ? 0.6 : 1));
    const sh = document.createElement("canvas"); sh.width = this.cw; sh.height = this.ch;
    const s = sh.getContext("2d"); s.imageSmoothingEnabled = false;
    const day = DAY.on && DAY.len > 0, fx = day ? DAY.fall[0] : 0.93, fy = day ? DAY.fall[1] : 0.37, len = day ? Math.min(DAY.len, 2.2) : 0.6;
    for (const it of this.items) {
      if (!it.shade || it.spr.flame) continue;
      const sil = silhouette(it.spr.cv, `rgb(${SNOWSHADE.join(",")})`), { ox, oy } = it.spr, L = len * it.shade;
      s.setTransform(1, 0, -fx * L, -fy * L, it.x - ox + fx * L * oy, it.y + fy * L * oy); s.drawImage(sil, 0, 0);
    }
    s.setTransform(1, 0, 0, 1, 0, 0);
    for (const it of this.items) {   // a soft blue contact shadow under every piece standing on the ground
      if (!it.ground || it.spr.flame || it.alpha < 1) continue;
      const bot = bottoms(it.spr), { ox, oy } = it.spr; let u0 = 1e9, u1 = -1; for (let u = 0; u < bot.length; u++) if (bot[u] >= oy - 3 && bot[u] <= oy + 3) { if (u < u0) u0 = u; if (u > u1) u1 = u; }
      if (u1 < u0) continue; const cx = it.x - ox + (u0 + u1) / 2, rx = (u1 - u0) / 2 + 2;
      for (let dy = -1; dy <= 3; dy++) { const w = rx * Math.sqrt(Math.max(0, 1 - (dy - 1) * (dy - 1) / 5)); ctx.fillStyle = `rgba(52,54,110,${dy === 1 ? 0.34 : 0.2})`; ctx.fillRect(Math.round(cx - w), it.y + dy, Math.round(w * 2), 1); }
    }
    ctx.globalAlpha = low ? 0.5 : 0.42; ctx.drawImage(sh, 0, 0); ctx.globalAlpha = 1;
    this.items.sort((p, q) => p.sort - q.sort);
    for (const it of this.items) { ctx.globalAlpha = it.alpha; if (it.draw) it.draw(ctx, it.x, it.y); else ctx.drawImage(it.spr.cv, it.x - it.spr.ox, it.y - it.spr.oy); }
    ctx.globalAlpha = 1;
    const wk = low ? 0.95 : 0.6;
    for (const it of this.items) for (const [wx, wy, ww, wh] of it.spr.lights ?? []) {
      for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) { ctx.fillStyle = j === 0 ? `rgba(240,160,70,${wk})` : `rgba(255,214,130,${wk})`; ctx.fillRect(it.x + wx + i, it.y + wy + j, 1, 1); }
    }
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const bk = low ? 0.3 : 0.16;
    for (const [x, y, r, col, k] of this.glows) bloom(ctx, x, y, r * 0.55, col, bk * k);
    ctx.restore();
  }
}

// ---- ground work on snow: trodden snow, paths, a fire's melt ring, wet sand by the water ------------------------------
const TROD = ["#d2d9e9", "#c4ccdf", "#b8c0d6", "#bdc4d8"], MELT = ["#9aa2b8", "#6e6a6c", "#5a5050", "#4a4246"], STRAND = ["#a8a8a8", "#948e86", "#b8b2a6", "#7e786e"];
const trod = (S, lx, ly, rx, ry, seed = 1, cols = TROD, k = 1) => S.onGround((c) => { const [x, y] = S.P(lx, ly); worn(c, x, y, rx, ry, cols, seed, k); });
const path = (S, pts, w = 5, seed = 2) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 3); for (let k = 0; k <= n; k++) trod(S, lerp(ax, bx, k / n), lerp(ay, by, k / n), w, Math.max(3, w * 0.6), seed + i * 13 + k, TROD, 0.7); } };
const melt = (S, lx, ly, r, seed = 4) => { trod(S, lx, ly, r * 2, r, seed, TROD, 0.9); trod(S, lx, ly, r * 1.3, r * 0.65, seed + 1, MELT, 0.8); };
// prints: little paired dents walking a line (in the snow beside the paths)
const prints = (S, pts, seed = 3) => S.onGround((c) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = S.P(...pts[i]), [bx, by] = S.P(...pts[i + 1]), n = Math.floor(Math.hypot(bx - ax, by - ay) / 7); for (let k = 0; k < n; k++) { const x = Math.round(lerp(ax, bx, k / n)), y = Math.round(lerp(ay, by, k / n)) + (k & 1 ? 2 : -2); c.fillStyle = "#a8b2cc"; c.fillRect(x, y, 2, 1); c.fillStyle = "#d6dcec"; c.fillRect(x, y + 1, 2, 1); } } });

// live bits: the game's own torch flame, the one smoke painter (Iron's), water rings round a post or hull
const FL = 24;
const flameAt = (S, lx, ly, f, size, ph = 0) => {
  const step = Math.floor(((f + ph * 3) % FL) / 2), h = Math.max(6, Math.round(size * 1.7)), w = Math.max(4, Math.round(size * 0.85));
  const t = torchSprite(w, h, step, Math.round(ph + size));
  S.add({ cv: t.cv, ox: t.ox, oy: t.oy, flame: true }, lx, ly, { shade: 0, ground: false, dy: 900, road: true });
};
const smokeAt = (S, lx, ly, f, h, o = {}) => { const spr = smokeSpr(((f / FL) + (o.ph ?? 0)) % 1, h, o.wind ?? 1, o); S.add(spr, lx, ly, { shade: 0, ground: false, dy: 901, road: true }); };
const ripple = (S, lx, ly, f, w, ph = 0) => S.onGround((c) => {   // two pale arcs that breathe out and back round whatever stands in the water
  const [x, y] = S.P(lx, ly), q = (f / FL + ph) % 1, rr = w + Math.round(Math.sin(q * Math.PI * 2) * 1.5);
  for (const [r, col] of [[rr, "rgba(210,232,244,0.75)"], [rr + 3, "rgba(160,196,220,0.45)"]]) for (let i = -r; i <= r; i++) { if (Math.abs(i) < r * 0.35 && ((i + Math.round(q * 8)) & 3) === 0) continue; const yy = Math.round(Math.sqrt(Math.max(0, r * r - i * i)) * 0.32); c.fillStyle = col; c.fillRect(x + i, y + yy, 1, 1); }
});
// a mooring line: a sagging rope from a post to a hull (canvas px)
const rope = (S, a, b, f, sag = 4) => S.items.push({ spr: DUMMY, x: 0, y: 0, sort: S.P(...b)[1] - 1, alpha: 1, ground: false, shade: 0, draw: (c) => {
  const [ax, ay] = S.P(...a), [bx, by] = S.P(...b), n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay)));
  c.fillStyle = "#6a5a44"; for (let k = 0; k <= n; k++) { const t = k / n; c.fillRect(Math.round(lerp(ax, bx, t)), Math.round(lerp(ay, by, t) + Math.sin(t * Math.PI) * (sag + Math.sin(f / FL * Math.PI * 2))), 1, 1); }
} });

// ---- the scenes ---------------------------------------------------------------------------------------------------
// bay: Whalebone Bay's east half (crop [320, 250], local x 0-420, y 0-280): the pocket under the road's inverted U
//   (x 60-160), the east landing beach under the road's last bottom run (x 185-285, kept CLEAR), the east headland by
//   the castle (x 320-415) and the sea below y ~175.  hold: Skaldhold's west lowland (crop [20, 250]) with its strand.
export const SCENES = {
  bay: { realm: "whalebone", faction: "rime", crop: [320, 250], halls: [["archer", 470, 300, 2], ["wizard", 580, 160, 1]], wave: 5, at: 3 },
  hold: { realm: "skaldhold", faction: "rime", crop: [20, 250], halls: [["knight", 420, 300, 1]], wave: 5, at: 3 },
};
for (const [k, v] of Object.entries(SCENES)) v.id = k;
export const KEEP = /spruce|forest/;
const TT = (f) => (f / FL) * Math.PI * 2;
const bob = (f, ph = 0, a = 1) => Math.round(Math.sin(TT(f) + ph) * a);

export const OPTIONS = {
  bay: {
    A(S, f) {   // the crown's fishing town: three cottages on the headland, the harbour fort on the point, its quay, boats, herring racks
      const T = TT(f);
      for (const [x, y] of [[348, 64], [394, 100], [338, 148], [394, 200]]) trod(S, x, y, 18, 6, x); path(S, [[340, 150], [344, 178], [345, 186]], 5, 4); path(S, [[360, 70], [330, 100], [300, 128]], 4, 6); path(S, [[360, 150], [380, 168]], 4, 8);
      prints(S, [[300, 140], [262, 156], [226, 160]], 5);
      S.add(cottage({ hw: 17, wall: 15, apex: 13, D: 22, seed: 3, win: [[-13, -12], [8, -12]], door: -3, lamp: true, pots: 2 }), 348, 58);
      S.add(cottage({ hw: 14, wall: 13, apex: 12, D: 18, seed: 5, lime: true, win: [[-10, -11]], door: 2, doorM: R.red, chimX: 3, loftLit: true }), 394, 94);
      S.add(cottage({ hw: 15, wall: 14, apex: 12, D: 20, seed: 8, win: [[5, -11]], door: -9, doorM: R.green, chimX: -4 }), 338, 142);
      S.add(fort({ t: T }), 394, 196);
      S.add(quay(58), 346, 250, { water: true }); ripple(S, 346, 257, f, 10);
      for (const [x, y, ph, o] of [[324, 246, 0, { oars: true }], [369, 250, 2, { nets: true, m: R.timberD }]]) { S.add(boat(o), x, y + bob(f, ph) / 2, { water: true, shade: 0.3 }); ripple(S, x, y + 1, f, 7, ph / 6); }
      rope(S, [338, 222], [326, 226], f); rope(S, [354, 232], [366, 234], f);
      trod(S, 110, 140, 58, 14, 7, STRAND, 0.9);
      S.add(smokehouse(), 80, 116); S.add(fishRack(36), 116, 146); S.add(fishRack(30), 152, 140);
    },
    B(S, f) {   // the clan steadings: two longhouses on the headland, the cairn beacon on the point, a timber jetty, the whaling strand
      for (const [x, y] of [[364, 76], [382, 154], [392, 210]]) trod(S, x, y, 22, 6, x); path(S, [[352, 100], [346, 150], [346, 182]], 4, 5); prints(S, [[318, 140], [270, 156], [212, 160]], 7);
      S.add(longhouse({ hl: 30, wall: 7, rise: 15, seed: 5, shields: 6, door: 2, hole: -8 }), 364, 70);
      S.add(longhouse({ hl: 20, wall: 6, rise: 11, seed: 9, door: -4, wins: [8], smokeH: 46, hole: 6 }), 382, 148);
      S.add(cairn(), 392, 206);
      S.add(jetty(76), 346, 252, { water: true }); for (const y of [230, 212, 250]) ripple(S, 340, y, f, 3, y / 50);
      for (const [x, y, ph] of [[364, 246, 1], [327, 240, 3.5]]) { S.add(boat({ L: 26, w: 7, nets: ph > 2 }), x, y + bob(f, ph) / 2, { water: true, shade: 0.3 }); ripple(S, x, y + 1, f, 7, ph / 6); }
      rope(S, [352, 224], [362, 228], f); rope(S, [340, 218], [330, 222], f);
      trod(S, 108, 146, 60, 16, 6, STRAND, 0.9); melt(S, 150, 150, 8, 3);
      S.add(ribArch(), 98, 152); S.add(tryPot(), 150, 152); S.add(fishRack(30, { stock: true }), 150, 120);
    },
    C(S, f) {   // the Jarl's landing camp on the bay: hide tents round a fire on the headland, standards, a longship drawn up, the lookout
      const T = TT(f);
      trod(S, 364, 110, 52, 76, 4, TROD, 1.1); melt(S, 364, 118, 11, 5);
      for (const [x, y, o] of [[350, 58, { seed: 2, w: 15, h: 28, band: R.red, pelt: true }], [400, 74, { seed: 4, w: 14, h: 27, m: R.hideD, flap: R.hide }], [400, 160, { seed: 6, w: 13, h: 24, band: R.navy, lit: false }], [336, 160, { seed: 8, w: 14, h: 26, pelt: true }]]) S.add(coneTent(o), x, y);
      S.add(bonfire(1.2), 364, 118);
      S.add(standard(T, { h: 58 }), 338, 116); S.add(standard(T + 1.4, { h: 50, col: R.ochre }), 408, 112);
      S.add(lookout(), 86, 128);
      trod(S, 108, 168, 62, 12, 9, STRAND, 0.9);
      S.add(longship({ seed: 2 }), 110, 182); S.add(shieldStack(2), 150, 140); S.add(shieldStack(4), 382, 200);
    },
  },
  hold: {
    C(S, f) {   // Skaldhold: the Jarl's war host gathers, tents round the great fire, two ships drawn up, standards, the lookout
      const T = TT(f);
      trod(S, 190, 92, 112, 70, 4, TROD, 1.1); melt(S, 188, 104, 16, 6);
      path(S, [[190, 120], [214, 160], [236, 196]], 5, 7); path(S, [[130, 70], [100, 40]], 4, 9);
      const tents = [[122, 50, { seed: 2, w: 15, h: 28, band: R.red, pelt: true }], [180, 36, { seed: 4, m: R.hideD, flap: R.hide, w: 17, h: 32 }], [240, 56, { seed: 6, w: 15, h: 28, band: R.navy }], [256, 104, { seed: 8, w: 13, h: 24, lit: false }], [116, 124, { seed: 10, w: 14, h: 26, pelt: true, m: R.hideL }], [152, 156, { seed: 12, w: 13, h: 24, band: R.ochre, lit: false }], [244, 156, { seed: 14, w: 14, h: 27 }]];
      for (const [x, y, o] of tents) S.add(coneTent(o), x, y);
      S.add(bonfire(1.6), 190, 104);
      for (const [x, y, ph, col, h] of [[150, 86, 0, R.red, 60], [232, 88, 1.3, R.ochre, 54], [200, 56, 2.4, R.red, 66], [96, 96, 3.1, R.navy, 50]]) S.add(standard(T + ph, { h, col }), x, y);
      S.add(lookout(), 292, 150);
      S.add(shieldStack(1), 216, 128); S.add(shieldStack(3), 142, 110);
      trod(S, 240, 214, 80, 12, 9, STRAND, 0.9);
      S.add(longship({ seed: 1 }), 160, 224); S.add(longship({ seed: 3 }), 314, 234, { water: true });
    },
  },
};

export const coolSnow = (ctx, crop) => {
  if (!DAY.on || DAY.elev > 0.5) return;
  const x0 = crop[0] * 2, y0 = crop[1] * 2, w = Math.min(840, 738 * 2 - x0), h = 560, id = ctx.getImageData(x0, y0, w, h), d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), L = (r * 0.3 + g * 0.55 + b * 0.15);
    if (r <= b + 4 || mx - mn > 70 || L > 196 || L < 70) continue;
    const t = Math.min(1, (r - b) / 40) * 0.85;   // how brown it went
    d[i] = Math.round(lerp(r, L * 0.86, t)); d[i + 1] = Math.round(lerp(g, L * 0.9, t)); d[i + 2] = Math.round(lerp(b, Math.min(255, L * 1.2), t));
  }
  ctx.putImageData(id, x0, y0);
};
export const paintPlaces = (ctx, sc, opt, o = {}) => {
  MODE = o.mode ?? "noon";
  if (OPTIONS[sc.id]?.[opt] && o.cool !== false) coolSnow(ctx, sc.crop);
  const fn = OPTIONS[sc.id]?.[opt];
  if (!fn) return;
  const S = new Scene(ctx, sc.crop); S.f = o.frame ?? 0;
  fn(S, o.frame ?? 0);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 738 * 2, ctx.canvas.height); ctx.clip();
  S.render();
  ctx.restore();
};
