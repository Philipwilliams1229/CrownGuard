// ============ THE WORLD MAP: the Rimewater's steads (the paint run, 2026-12-14; one artist's file) ============
// The Rimewater's thirteen smaller level seats (not Glacier Foot, not the Jarl's Fjord: other files build those; we keep
// 30 units off both), each a readable spot that shows its board's water kind, built AROUND the stop (never on its clearing,
// never over its marker); one harbour town in the Hrafnhaven style on the plateau between the river inlet and the skerry
// fjord; three steads along the march; three broken things (a ruined tower on a headland, a broken fort over the Kraken
// Firth, a dilapidated outpost on the rise west of the Ice-Fjord).
// Look: concept/worldmap/style-rime-hrafnhaven.js (longhouse, hut, boatshed, rack, ribs, watchtower, longship, cairn: the
// recipes, never the positions). Turf roofs under snow, timber walls, smoke, boats.
//
// HOW IT WORKS
//   build(W, M)  plans every piece at a WORLD point (a few resolved against the shore: walk to the water), claims its ground
//                (noTrees) and adds the ways (the town's street, lane and quay, the harbour quay, tracks to the steads).
//   finalize(W)  (first use in a bake, when every kit's ways are final; cached on the ways' count) settles each piece:
//                the nearest spot within a few units that is dry land (or the right water), off every way, off every stop's
//                clearing and marker, clear of the other pieces, not too steep; a piece with no room is left out.
//   layer        the yards (trodden snow), the salt pans, the ice shelf with its fishing holes, the skerries, the weir.
//   sprites      every piece, lit by the hour (west-lit recipes, mirrored under an eastern sun).
// SEAMS: everything is decided from world data once; the sprite pass emits every piece whose foot is in Q.
import * as WM from "../world.js";
import { R, hx, mix, clamp, h2, vn, bay, dSeg } from "../kit/core.js";
import { sprite, sset, cached, sunLeft, flip } from "../kit/stamp.js";
import { prop, ruin, wallRun, emit, hidesStop } from "../kit/sites.js";

const OWN = "rime-steads";
const SEATS = [[1176, 371], [1312, 770]];          // Glacier Foot, the Jarl's Fjord: other artists' ground
const SEAT_KEEP = 30;

// ============================================================ colours (from the Hrafnhaven patch)
const SN = hx("#f3f7fc"), SNS = hx("#b3c0dc"), WHT = hx("#ffffff"), RL = hx("#c9d3ea"), RD = hx("#8d97c0"), RDD = hx("#6c7099");
const TB = R("#3a2619", "#553823", "#74503a", "#94704e", "#b08c66");
const TURF = R("#33381f", "#465029", "#5a6634", "#6e7a40");
const STN = R("#3a3644", "#5a5464", "#7c7686", "#a29cac", "#c4c0cc");
const WARM = hx("#ffc864"), WARM2 = hx("#ff9a3c"), DOOR = hx("#2a1a14"), MOUTH = hx("#1c1420");
const SAILR = hx("#b8402e"), SAILW = hx("#ece2cc"), GOLD = hx("#d8b060");
const BONE = hx("#e8e2d0"), BONES = hx("#a8a090"), BONED = hx("#7a7466");
const IRON = hx("#22202a"), IRON2 = hx("#3c3a46");
const SMK = [hx("#9ea4b8"), hx("#bcc2d2"), hx("#d8dce6")];
const INKR = hx("#2a2440");
// ground
const TRAMP = R("#6c7099", "#7f88a8", "#979fbb", "#a6b1d6", "#bcc6e2");
const ICEC = R("#7ea2c4", "#a6c4dc", "#c8dcec", "#e2eef7", "#f4f9fc");
const BRINE = R("#4a6a84", "#6a8aa2", "#8eaabe"), SALT = R("#d6dae2", "#eceff4", "#ffffff");
const SKR = R("#2b2735", "#423b4a", "#5b5260", "#776c74", "#978a8e");

// ============================================================ sprites (west-lit, 4 px a unit; lk = how lit)
const P = (s, i, j, c, lk = 0.6) => sset(s, i, j, c, lk);
const rect = (s, i0, j0, w, h, c, lk = 0.6) => { for (let j = j0; j < j0 + h; j++) for (let i = i0; i < i0 + w; i++) P(s, i, j, c, lk); };
const fin = (s, ink = INKR) => { s.ink = ink; return s; };
// a longhouse: a bowed ridge, snow on the west slope, the east hip dark with the turf showing at the eave, timber wall,
// a lit doorway and windows (lit) or dark ones; the smoke hole at 64% (hole: its column)
function longhouse(W0, H0, lit, o = {}) {
  const s = sprite(W0, H0, W0 >> 1, H0 - 1), k = H0 / 16, eave = Math.round(H0 * 0.56), base = H0 - 1;
  for (let x = 0; x < W0; x++) {
    const u = (x - (W0 - 1) / 2) / ((W0 - 1) / 2), ridge = Math.round(1 + 2.2 * k * u * u);
    for (let y = ridge; y <= eave; y++) {
      if ((x === 0 || x === W0 - 1) && y < ridge + 2) continue;
      const west = x < W0 * 0.5, top = y < (ridge + eave) / 2;
      let c = west ? (top ? SN : RL) : (top ? RL : RD), lk = west ? 0.9 : 0.45;
      if (x > W0 - 5) { c = RD; lk = 0.35; } if (x > W0 - 3) c = RDD;
      if (!west && y > ridge + 1 && h2(x, y, W0 * 7 + H0) < 0.16) { c = TURF[2]; lk = 0.4; }     // turf where the snow slid
      if (y === ridge) { c = x < W0 - 5 ? WHT : RL; lk = 1; }
      if (y === eave) { c = x % 3 === 1 ? TURF[1] : TURF[0]; lk = 0.3; }                        // the turf eave under the snow
      P(s, x, y, c, lk);
    }
  }
  for (let y = eave + 1; y < base; y++) for (let x = 1; x < W0 - 1; x++) {
    const east = x > W0 - 7;
    P(s, x, y, east ? TB[1] : x % 4 === 0 ? TB[1] : TB[2], east ? 0.3 : 0.7);
  }
  const dx = Math.round(W0 / 2) - 1, dh = base - eave - 1;
  rect(s, dx, eave + 2, 2, Math.max(1, dh - 1), lit ? WARM : DOOR, lit ? 1 : 0.2); if (lit) P(s, dx, eave + 2, WARM2, 1);
  for (const wx of [Math.round(W0 * 0.2), Math.round(W0 * 0.74)]) if (base - eave > 3) { P(s, wx, eave + 2, lit ? WARM : TB[0], lit ? 1 : 0.2); P(s, wx + 1, eave + 2, lit ? WARM2 : TB[0], lit ? 1 : 0.2); }
  for (let x = 1; x < W0 - 1; x++) P(s, x, base, TB[0], 0.2);
  const rE = Math.round(1 + 2.2 * k);                                                // the ridge's height at the gables
  P(s, 1, rE - 1, TB[3], 0.8); P(s, 0, rE - 2, TB[3], 0.8); P(s, W0 - 2, rE - 1, TB[2], 0.5); P(s, W0 - 1, rE - 2, TB[2], 0.5);   // crossed gable boards
  if (o.dragons) { P(s, 0, rE - 3, GOLD, 1); P(s, W0 - 1, rE - 3, GOLD, 0.8); P(s, 0, rE - 2, SAILR, 0.7); P(s, W0 - 1, rE - 2, SAILR, 0.5); }
  s.hole = Math.round(W0 * 0.64); s.holeY = Math.round(1 + 2.2 * k * Math.pow((s.hole - (W0 - 1) / 2) / ((W0 - 1) / 2), 2));
  P(s, s.hole, s.holeY + 1, hx("#3a3044"), 0.3);
  return fin(s);
}
// an outbuilding: two-plane roof, ridge north-south, a small window
function hut(w, lit, hh = 9) {
  const s = sprite(w, hh, w >> 1, hh - 1), rh = Math.round(hh * 0.58), mid = Math.floor(w / 2);
  for (let y = 0; y < rh; y++) for (let x = 0; x < w; x++) {
    if (y === 0 && (x === 0 || x === w - 1)) continue;
    P(s, x, y, x === mid ? WHT : x < mid ? SN : hx("#9aa4cc"), x <= mid ? 0.9 : 0.4);
  }
  for (let x = 0; x < w; x++) P(s, x, rh - 1, x < mid ? TURF[2] : TURF[0], 0.3);
  for (let y = rh; y < hh; y++) for (let x = 0; x < w; x++) P(s, x, y, x >= mid + 2 ? TB[1] : x % 3 ? TB[2] : TB[1], x >= mid + 2 ? 0.3 : 0.7);
  if (hh - rh > 2) { P(s, 1, rh + 1, lit ? WARM : TB[0], lit ? 1 : 0.2); P(s, 2, rh + 1, lit ? WARM2 : TB[0], lit ? 1 : 0.2); }
  rect(s, w - 3, rh + 1, 1, hh - rh - 1, DOOR, 0.2);
  s.hole = mid; s.holeY = 0;
  return fin(s);
}
// a boatshed: a long low roof to the ground, the open end west with a prow in the dark
function boatshed(w) {
  const s = sprite(w, 8, w >> 1, 7);
  for (let x = 3; x < w; x++) for (let y = 0; y < 6; y++) {
    const east = x > w - 4;
    P(s, x, y, y === 0 ? (east ? RL : WHT) : y < 3 ? (east ? RD : SN) : y < 5 ? (east ? RDD : RL) : RD, east ? 0.35 : y < 3 ? 0.9 : 0.5);
  }
  for (let x = 3; x < w; x++) { P(s, x, 5, x % 3 ? TURF[1] : TURF[0], 0.3); P(s, x, 6, x > w - 4 ? TB[0] : TB[1], 0.3); P(s, x, 7, TB[0], 0.2); }
  for (let y = 1; y < 8; y++) for (let x = 0; x < 3; x++) {            // the open gable, west: a timber frame round the dark mouth
    if (y < 3 - x) continue;
    P(s, x, y, x === 0 || y === 8 - 1 || y === 3 - x ? TB[3] : MOUTH, x === 0 ? 0.8 : 0.2);
  }
  P(s, 1, 6, TB[2], 0.5); P(s, 2, 6, TB[3], 0.6); P(s, 2, 5, TB[2], 0.5);   // the prow in the dark
  return fin(s);
}
const rackS = () => { const s = sprite(9, 6, 4, 5);
  for (let y = 0; y < 6; y++) { P(s, 0, y, TB[1], 0.5); P(s, 8, y, TB[1], 0.4); }
  for (let x = 0; x < 9; x++) P(s, x, 0, TB[2], 0.7);
  for (let x = 1; x < 8; x += 2) { P(s, x, 1, hx("#b8ae96"), 0.8); P(s, x, 2, hx("#8a806c"), 0.5); }
  return fin(s); };
// a whale's rib set up as an arch over the shingle
const ribArch = () => { const s = sprite(11, 12, 5, 11);
  for (let j = 0; j <= 11; j++) for (let i = 0; i < 11; i++) {
    const u = (i - 5) / 4.4, v = (11.5 - j) / 11, r = Math.hypot(u, v);
    if (r > 0.8 && r < 1.06) P(s, i, j, i <= 5 ? BONE : BONES, i <= 5 ? 0.95 : 0.45);
  }
  P(s, 5, 0, BONE, 1); P(s, 4, 0, BONE, 1); P(s, 1, 11, BONED, 0.3); P(s, 9, 11, BONED, 0.3);
  return fin(s, hx("#2e2838")); };
// a whale's skeleton lying on the strand: the jaw, the spine, rib stubs
const carcass = () => { const s = sprite(22, 6, 11, 5);
  for (let x = 2; x < 20; x++) { P(s, x, 3, x % 2 ? BONES : BONE, 0.7); if (x % 2 === 0 && x > 4 && x < 17) { P(s, x, 2, BONE, 0.9); P(s, x, 1, x < 11 ? BONE : BONES, 0.6); } }
  for (let x = 0; x < 6; x++) { P(s, x, 4 - (x > 3 ? 1 : 0), BONE, 0.9); P(s, x, 5, BONED, 0.3); }
  for (let x = 17; x < 22; x++) P(s, x, 4 + (x === 21 ? -1 : 0), BONES, 0.5);
  return fin(s, hx("#3a3442")); };
// a try-pot: a stone hearth, an iron pot, the fire under it
const trypot = () => { const s = sprite(7, 6, 3, 5);
  for (let x = 0; x < 7; x++) { P(s, x, 4, x < 3 ? STN[3] : STN[2], 0.7); P(s, x, 5, STN[1], 0.3); }
  for (let x = 1; x < 6; x++) { P(s, x, 2, x < 3 ? IRON2 : IRON, 0.5); P(s, x, 3, IRON, 0.3); }
  P(s, 1, 1, IRON2, 0.6); P(s, 5, 1, IRON, 0.4); for (let x = 2; x < 5; x++) P(s, x, 1, hx("#6a4a2a"), 0.6);
  P(s, 2, 4, WARM2, 1); P(s, 3, 4, WARM, 1); P(s, 4, 4, WARM2, 1);
  s.hole = 3; s.holeY = 1; return fin(s); };
// a small timber hut on the ice (the fishers' shelter)
const icehut = () => { const s = sprite(6, 6, 3, 5);
  for (let x = 0; x < 6; x++) { P(s, x, 0, x < 3 ? SN : RL, 0.9); P(s, x, 1, x < 3 ? RL : RD, 0.6); }
  for (let y = 2; y < 6; y++) for (let x = 0; x < 6; x++) P(s, x, y, x < 3 ? TB[2] : TB[1], x < 3 ? 0.7 : 0.3);
  P(s, 2, 4, DOOR, 0.1); P(s, 2, 5, DOOR, 0.1);
  return fin(s); };
// a watermill's wheel, seen edge-on to the stream
const wheel = () => { const s = sprite(7, 8, 3, 7);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 7; i++) { const r = Math.hypot(i - 3, (j - 3.5) * 0.95); if (r < 3.6) P(s, i, j, r > 2.6 ? TB[i < 3 ? 3 : 1] : (i + j) % 2 ? TB[2] : TB[0], i < 3 ? 0.7 : 0.35); }
  P(s, 3, 3, STN[3], 0.8); P(s, 3, 4, STN[1], 0.4);
  return fin(s); };
// a timber watchtower: four legs, a roofed platform, a banner (a lookout)
const watch = (broken) => { const s = sprite(11, 25, 5, 24);
  for (let y = 9; y < 25; y++) { P(s, 2, y, TB[2], 0.7); P(s, 8, y, TB[1], 0.3); if (y % 5 === 0) for (let x = 3; x < 8; x++) P(s, x, y + ((x + y) % 2), TB[0], 0.3); }
  for (let y = 6; y < 9; y++) for (let x = 1; x < 10; x++) P(s, x, y, y === 6 ? TB[3] : x < 5 ? TB[2] : TB[1], x < 5 ? 0.7 : 0.35);
  if (broken) {   // the roof gone but two rafters, the platform holed, one leg snapped short, a plank hanging
    for (const [x, y] of [[2, 5], [3, 4], [4, 3], [8, 5], [7, 4]]) P(s, x, y, TB[2], 0.5);
    for (let x = 4; x < 7; x++) { s.c[7 * 11 + x] = null; s.c[8 * 11 + x] = null; }
    for (let y = 9; y < 15; y++) s.c[y * 11 + 8] = null;
    for (let y = 9; y < 13; y++) P(s, 8 + (y > 10 ? 1 : 0), y, TB[1], 0.3);
    for (let x = 3; x < 7; x++) P(s, x, 6, SN, 0.9);
    return fin(s);
  }
  for (let y = 3; y < 6; y++) for (let x = 0; x < 11; x++) { if (y === 3 && (x < 2 || x > 8)) continue; P(s, x, y, y < 5 ? SN : x < 5 ? RL : RD, x < 5 ? 0.9 : 0.5); }
  for (let y = 0; y < 3; y++) P(s, 5, y, TB[1], 0.4); P(s, 6, 0, SAILR, 0.7); P(s, 7, 0, SAILR, 0.6); P(s, 6, 1, SAILR, 0.5);
  P(s, 4, 7, WARM, 1);
  return fin(s); };
// a carved gate post: a dragon's curl on top, gold and red (Runestead's gate; never a rune stone)
const gpost = (k) => { const s = sprite(4, 11, 1, 10);
  for (let y = 3; y < 11; y++) { P(s, 1, y, TB[3], 0.8); P(s, 2, y, TB[1], 0.35); }
  P(s, 1, 2, TB[3], 0.8); P(s, 2, 2, TB[2], 0.5); P(s, k ? 0 : 3, 1, GOLD, 1); P(s, 1, 1, GOLD, 0.9); P(s, 2, 1, TB[2], 0.5);
  P(s, k ? 0 : 3, 2, SAILR, 0.8); P(s, 1, 0, SN, 1); P(s, 2, 0, SNS, 0.6);
  for (const y of [5, 8]) P(s, 1, y, SAILR, 0.6);
  return fin(s); };
// a longship drawn up or moored: the hull, the shield row, the sail furled on its yard
function longship(L) {
  const s = sprite(L, 7, L >> 1, 6), b = 0;
  for (let x = 3; x < L - 3; x++) { P(s, x, b + 3, TB[2], 0.6); P(s, x, b + 4, TB[1], 0.4); P(s, x, b + 5, TB[0], 0.2); }
  for (let x = 4; x < L - 4; x++) P(s, x, b + 2, TB[3], 0.8);
  for (let x = 5; x < L - 5; x += 2) P(s, x, b + 3, [SAILR, GOLD, SAILW][((x - 5) / 2) % 3], 0.8);
  P(s, 2, b + 2, TB[2], 0.6); P(s, 1, b + 1, TB[2], 0.6); P(s, 1, b, TB[2], 0.6); P(s, 0, b, GOLD, 1);
  P(s, L - 3, b + 2, TB[2], 0.5); P(s, L - 2, b + 1, TB[2], 0.5); P(s, L - 2, b, TB[3], 0.5);
  for (let x = 7; x < L - 7; x++) P(s, x, b + 1, (x >> 1) % 2 ? SAILR : SAILW, 0.8);
  for (let x = 6; x < 10; x++) P(s, x, b, SN, 0.9);
  P(s, 3, b + 6, TB[0], 0.2); P(s, L - 4, b + 6, TB[0], 0.2);
  return fin(s, hx("#20283e"));
}
const woodpile = () => { const s = sprite(5, 3, 2, 2); rect(s, 0, 1, 5, 2, TB[2], 0.6); P(s, 1, 1, TB[3], 0.8); P(s, 3, 2, TB[0], 0.3); rect(s, 0, 0, 5, 1, SN, 0.9); return fin(s); };
const peat = () => { const s = sprite(5, 3, 2, 2); rect(s, 0, 1, 5, 2, hx("#4a3a2e"), 0.5); P(s, 1, 1, hx("#6a5440"), 0.8); rect(s, 1, 0, 3, 1, SN, 0.9); return fin(s); };
const cairn = () => { const s = sprite(7, 7, 3, 6), rows = [[3, 3], [2, 4], [2, 4], [1, 5], [1, 5], [0, 6], [0, 6]];
  rows.forEach(([a, b], y) => { for (let x = a; x <= b; x++) P(s, x, y, y === 0 || (y === 1 && x < 4) ? SN : (y === 2 || y === 4) && (x + y) % 3 === 0 ? STN[0] : x < 3 ? STN[3] : x < 5 ? STN[2] : STN[1], x < 3 ? 0.8 : 0.4); });
  return fin(s, hx("#262234")); };
// smoke: a pale wisp rising from a roof's hole, drawn as its own item at the house's foot (no outline)
function smokeOf(hs, seed) {
  const H = 9, s = sprite(hs.w + 4, hs.h + H, hs.ox + 2, hs.oy + H);
  let x = hs.hole + 2;
  for (let j = 0; j < H; j++) {
    const y = H + hs.holeY - 1 - j; if (j > 0 && h2(seed, j, 77) < 0.35) x += h2(seed, j, 78) < 0.7 ? 1 : -1;
    const t = j / H;
    P(s, x, y, SMK[t < 0.3 ? 0 : t < 0.7 ? 1 : 2], 0.7);
    if (j > 2 && j < H - 1 && (j & 1)) P(s, x + 1, y, SMK[t < 0.6 ? 1 : 2], 0.7);
  }
  s.noInk = true; return s;
}

// the piece kinds: the maker (at noon / west light), its footprint radius (units) and screen size
const MAKE = {
  long: (o) => longhouse(o.w ?? 16, o.h ?? 11, o.lit ?? 1),
  hall: (o) => longhouse(o.w ?? 24, o.h ?? 15, 1, { dragons: true }),
  hut: (o) => hut(o.w ?? 9, o.lit ?? 0, o.h ?? 9),
  shed: (o) => boatshed(o.w ?? 14),
  rack: () => rackS(), ribs: () => ribArch(), carcass: () => carcass(), trypot: () => trypot(), icehut: () => icehut(),
  wheel: () => wheel(), watch: (o) => watch(!!o.broken), gpost: (o) => gpost(o.side ?? 0), ship: (o) => longship(o.w ?? 28),
  wood: () => woodpile(), peat: () => peat(), cairn: () => cairn(),
};
const KIT = new Set(["boat", "beacon", "pole", "well", "rubble", "stakes"]);     // the kit's props (sites.js prop)
const RUINS = new Set(["rtower", "rhall", "rwall"]);
const BUILDING = new Set(["long", "hall", "hut", "shed", "wheel"]);
const WATERY = new Set(["ship", "icehut"]);
function spriteOf(pc, sun) {
  const lw = sun ? sunLeft(sun) : true;
  if (KIT.has(pc.k)) return prop(pc.k, "rime", { seed: pc.seed ?? 1, sun, dir: pc.dir, beached: pc.beached });
  if (RUINS.has(pc.k)) return ruin("rime", { kind: pc.k.slice(1), seed: pc.seed ?? 1, sun });
  const key = `st:${pc.k}:${pc.o ? JSON.stringify(pc.o) : ""}`;
  const base = cached(key, () => MAKE[pc.k](pc.o || {}));
  if (lw || pc.k === "gpost") return base;
  return cached(key + ":e", () => flip(base));
}
function smokeSprite(pc, sun) {
  const lw = sun ? sunLeft(sun) : true, base = spriteOf(pc, null);
  const key = `st:smk:${pc.k}:${pc.o ? JSON.stringify(pc.o) : ""}:${pc.seed ?? 1}`;
  const s = cached(key, () => smokeOf(base, pc.seed ?? 1));
  return lw ? s : cached(key + ":e", () => flip(s));
}

// ============================================================ the plan
// every piece: { k, x, y (the wanted foot), o (maker options), smoke, r (spacing radius), place, minStop, slope, water }
// a piece may instead give shore: [fx, fy, tx, ty, back] (walk from f toward t; the last dry point, back units inland)
// or onWater: [fx, fy, tx, ty, out, kind] (the first water of that kind, out units further)
const N = (k, x, y, o = {}) => ({ k, x, y, ...o });
function plan() {
  const L = [];
  const add = (place, list) => { for (const p of list) L.push({ place, ...p }); };
  // ---- Frostwake (838, 175), coast: a beach hamlet, boats drawn up, fish racks
  add("frostwake", [
    N("long", 853, 161, { o: { w: 16, h: 11 }, smoke: 1 }), N("long", 860, 154, { o: { w: 14, h: 10, lit: 0 } }), N("hut", 862, 166, { o: { w: 9 } }),
    N("shed", 0, 0, { shore: [848, 166, 846, 148, 1.6], o: { w: 14 } }),
    N("boat", 0, 0, { shore: [842, 166, 842, 148, 0.5], beached: true, dir: [0.2, -1] }), N("boat", 0, 0, { shore: [826, 168, 822, 150, 0.5], beached: true, dir: [0.2, -1], seed: 2 }),
    N("boat", 0, 0, { shore: [852, 166, 852, 148, 0.4], beached: true, dir: [0, -1], seed: 3 }),
    N("rack", 846, 164), N("rack", 828, 164), N("rack", 857, 168), N("wood", 849, 160),
  ]);
  // ---- Ice-Fjord (940, 141), river: a steading at the crossing, on the flat west of the gorge
  add("icefjord", [
    N("long", 923, 154, { o: { w: 18, h: 12 }, smoke: 1 }), N("hut", 915, 157, { o: { w: 10 } }), N("hut", 929, 160, { o: { w: 8 } }),
    N("wood", 919, 152), N("rack", 932, 152), N("hut", 954, 135, { o: { w: 9 } }),
  ]);
  // ---- Skerryway (1022, 151), coast: the skerry pilot's stead on the fjord's west shore, a beacon on the point
  add("skerryway", [
    N("long", 1029, 140, { o: { w: 15, h: 10 }, smoke: 1 }), N("hut", 1022, 137, { o: { w: 8 } }),
    N("shed", 0, 0, { shore: [1030, 134, 1044, 128, 1.4], o: { w: 13 } }),
    N("boat", 0, 0, { shore: [1033, 145, 1046, 136, 0.5], beached: true, dir: [1, -0.6], seed: 2 }),
    N("beacon", 1030, 125), N("rack", 1015, 141),
  ]);
  // ---- Whalebone Bay (1099, 153), coast: a whaling station: rib arches over the shingle, try-pots, a skeleton
  add("whalebone", [
    N("long", 1101, 135, { o: { w: 17, h: 11 }, smoke: 1 }), N("hut", 1108, 141, { o: { w: 9 } }),
    N("ribs", 0, 0, { shore: [1092, 136, 1078, 136, 1.2] }), N("ribs", 0, 0, { shore: [1093, 141, 1078, 143, 1.2] }), N("ribs", 0, 0, { shore: [1092, 131, 1078, 128, 1.4] }),
    N("carcass", 0, 0, { shore: [1092, 146, 1076, 148, 0.6], slope: 1.4 }),
    N("trypot", 1093, 138, { smoke: 1, seed: 3 }), N("trypot", 1094, 145, { smoke: 1, seed: 5 }),
    N("shed", 0, 0, { shore: [1094, 128, 1080, 122, 1.6], o: { w: 14 } }), N("rack", 1105, 146), N("rack", 1096, 129),
  ]);
  // ---- Wolfsound (1185, 168), coast: a fortified fishing hamlet on the shelf over the sound, a palisade landward
  add("wolfsound", [
    N("long", 1199, 178, { o: { w: 15, h: 10 }, smoke: 1 }), N("long", 1205, 183, { o: { w: 13, h: 9, lit: 0 } }), N("hut", 1195, 184, { o: { w: 8 } }),
    N("watch", 1211, 176), N("rack", 1206, 175), N("boat", 0, 0, { shore: [1200, 172, 1210, 164, 0.5], beached: true, dir: [1, -0.6], seed: 4 }),
  ]);
  // ---- the Seal Rocks (1215, 247), coast: a lookout over the skerries
  add("sealrocks", [
    N("watch", 1224, 240, { slope: 1.2 }), N("hut", 1217, 236, { o: { w: 9 }, smoke: 1, slope: 1.2 }), N("cairn", 1231, 247, { slope: 1.4 }),
  ]);
  // ---- Saltreach (1197, 305), coast: salt pans on the shore (the layer) and the boil-house, peat stacks
  add("saltreach", [
    N("hut", 1185, 297, { o: { w: 11, h: 9 }, smoke: 1 }), N("hut", 1183, 313, { o: { w: 9 } }), N("long", 1176, 304, { o: { w: 14, h: 10 }, smoke: 1 }),
    N("peat", 1188, 292), N("peat", 1190, 316), N("wood", 1180, 309),
  ]);
  // ---- Runestead (1090, 443), dry: a hall-farm west of the road, carved gate posts on its track (no stones)
  add("runestead", [
    N("hall", 1068, 432, { o: { w: 24, h: 14 }, smoke: 1 }), N("long", 1060, 441, { o: { w: 14, h: 10, lit: 0 } }), N("hut", 1075, 424, { o: { w: 9 } }),
    N("hut", 1062, 425, { o: { w: 8 } }), N("wood", 1072, 440), N("well", 1077, 434),
    N("gpost", 0, 0, { arm: "runestead", side: -1, o: { side: 0 } }), N("gpost", 0, 0, { arm: "runestead", side: 1, o: { side: 1 } }),
  ]);
  // ---- Drakesfell (1044, 531), river: the mill stead on the Drake's west bank, its wheel in the stream, a weir
  add("drakesfell", [
    N("hut", 0, 0, { shore: [1033, 513, 1052, 513, 1.6], o: { w: 12, h: 10 }, mill: 1, smoke: 1 }),
    N("long", 1031, 522, { o: { w: 16, h: 11 }, smoke: 1 }), N("hut", 1028, 513, { o: { w: 8 } }), N("wood", 1036, 526),
  ]);
  // ---- Frostmere (1113, 582), pond: the lake stead on Frostpool's west shore, ice huts on the frozen edge
  add("frostmere", [
    N("long", 1096, 573, { o: { w: 16, h: 11 }, smoke: 1 }), N("hut", 1090, 566, { o: { w: 9 } }), N("rack", 1101, 579), N("wood", 1092, 578),
    N("icehut", 0, 0, { onWater: [1100, 566, 1112, 566, 2.2, "lake"] }), N("icehut", 0, 0, { onWater: [1104, 561, 1112, 563, 2.0, "lake"] }),
  ]);
  // ---- Bergwater (1182, 584), pond: the lake stead on Bergwater's west shore, ice huts, the jetty (the site's)
  add("bergwater", [
    N("long", 1203, 590, { o: { w: 16, h: 11 }, smoke: 1 }), N("hut", 1210, 594, { o: { w: 9 } }), N("rack", 1197, 594), N("wood", 1206, 597),
    N("icehut", 0, 0, { onWater: [1200, 574, 1220, 574, 2.4, "lake"] }), N("icehut", 0, 0, { onWater: [1204, 584, 1222, 583, 2.6, "lake"] }),
  ]);
  // ---- the Kraken Firth (1220, 744), coast: a harbour on the funnel bay: boatsheds, a quay (a way), a longship
  add("krakenfirth", [
    N("long", 1224, 727, { o: { w: 17, h: 11 }, smoke: 1 }), N("long", 1230, 721, { o: { w: 13, h: 9, lit: 0 } }),
    N("shed", 0, 0, { shore: [1228, 733, 1246, 725, 1.6], o: { w: 15 } }), N("shed", 0, 0, { shore: [1229, 740, 1248, 734, 1.6], o: { w: 13 } }),
    N("ship", 0, 0, { onWater: [1232, 726, 1252, 718, 3.5, "sea"], o: { w: 28 } }), N("rack", 1222, 735),
  ]);
  // ---- Skaldhold (1265, 770), coast: the skald's hall on the rise west of the stop, a banner, huts, boats on the strand
  add("skaldhold", [
    N("hall", 1249, 777, { o: { w: 22, h: 14 }, smoke: 1 }), N("hut", 1240, 771, { o: { w: 9 } }), N("hut", 1257, 784, { o: { w: 8 } }),
    N("pole", 1258, 775), N("shed", 0, 0, { shore: [1262, 764, 1265, 748, 1.6], o: { w: 13 } }),
    N("boat", 0, 0, { shore: [1258, 764, 1258, 746, 0.5], beached: true, dir: [0, -1], seed: 5 }),
  ]);
  // ---- Hrafnhaven-style harbour town on the plateau between the river inlet and the skerry fjord (its street below)
  for (const t of TOWN.houses) L.push({ place: "town", ...t });
  add("town", [
    N("hall", 991, 97, { o: { w: 26, h: 15 }, smoke: 1 }), N("watch", 1020, 100, { slope: 1.2 }), N("beacon", 991, 86, { slope: 1.2 }),
    N("shed", 0, 0, { shore: [1016, 104, 1034, 104, 1.6], o: { w: 16 } }), N("shed", 0, 0, { shore: [1015, 114, 1034, 114, 1.6], o: { w: 14 } }),
    N("rack", 1011, 118), N("rack", 1012, 100), N("well", 994, 105),
    N("ship", 0, 0, { onWater: [1022, 104, 1040, 101, 4.5, "sea"], o: { w: 30 } }), N("ship", 0, 0, { onWater: [1022, 116, 1040, 118, 4.0, "sea"], o: { w: 26 } }),
  ]);
  // ---- three steads along the march
  add("stead-a", [N("long", 1131, 167, { o: { w: 15, h: 10 }, smoke: 1 }), N("hut", 1138, 172, { o: { w: 8 } }), N("wood", 1126, 170)]);
  add("stead-b", [N("long", 1124, 399, { o: { w: 16, h: 11 }, smoke: 1 }), N("hut", 1117, 404, { o: { w: 9 } }), N("hut", 1131, 405, { o: { w: 8 } }), N("rack", 1127, 394)]);
  add("stead-c", [N("long", 1089, 544, { o: { w: 15, h: 10 }, smoke: 1 }), N("hut", 1096, 549, { o: { w: 9 } }), N("wood", 1084, 547)]);
  // ---- the broken things
  add("ruin-head", [N("rtower", 1099, 103, { seed: 3, slope: 2 }), N("rwall", 1104, 108, { seed: 2, slope: 2 }), N("rubble", 1094, 108, { seed: 4, slope: 2 })]);
  add("ruin-west", [N("rtower", 887, 147, { seed: 9, slope: 1.4 }), N("rubble", 892, 150, { seed: 1, slope: 1.4 }), N("rhall", 881, 151, { seed: 5, slope: 1.4 })]);
  add("ruin-fort", [N("rtower", 1226, 696, { seed: 6, slope: 2 }), N("rubble", 1221, 701, { seed: 7, slope: 2 })]);
  for (const p of L) { p.minStop ??= BUILDING.has(p.k) || p.k === "watch" || p.k === "ship" ? 9.6 : 6; p.r ??= rOf(p); }
  return L;
}
// the spacing radius (units) of a piece: half its width at 4 px, a little more for buildings
function rOf(p) {
  const s = spriteOf(p, null);
  return Math.max(0.6, s.w / 8 * (BUILDING.has(p.k) || p.k === "hall" ? 1.05 : 0.8));
}
// the town: a street north from the march to the hall, houses fronting it on both sides
const TOWN = { street: [[989, 149], [989.5, 138], [990.5, 126], [991, 114], [991, 103]], houses: [] };
{
  const st = TOWN.street, acc = [0]; for (let i = 1; i < st.length; i++) acc.push(acc[i - 1] + Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]));
  const at = (s) => { let i = 1; while (i < st.length - 1 && acc[i] < s) i++; const t = (s - acc[i - 1]) / (acc[i] - acc[i - 1]); return [st[i - 1][0] + (st[i][0] - st[i - 1][0]) * t, st[i - 1][1] + (st[i][1] - st[i - 1][1]) * t]; };
  let n = 0;
  for (let s = 14; s < acc[acc.length - 1] - 4; s += 6.4) for (const sd of [-1, 1]) {
    if (sd === 1 && s > 38) continue;
    const [x, y] = at(s + (sd > 0 ? 2.2 : 0)), w = [16, 14, 17, 15, 13, 16, 18][(n * 3 + (sd > 0 ? 2 : 0)) % 7];
    TOWN.houses.push(N("long", x + sd * (w / 8 + 1.5), y, { o: { w, h: w > 15 ? 11 : 10, lit: (n + (sd > 0 ? 1 : 0)) % 3 ? 1 : 0 }, smoke: n % 2, seed: n + 11, street: 1 }));
    n++;
  }
  for (const [x, y, k] of [[983, 112, "rack"], [997.5, 120, "wood"], [982, 130, "hut"], [998, 133, "rack"]]) TOWN.houses.push(N(k, x, y, k === "hut" ? { o: { w: 8 } } : {}));
}

// ============================================================ build: plan, resolve against the shore, claim, ways
const gkOf = (W, x, y) => { const g = W.grid; return clamp(Math.floor(y - g.y0), 0, g.h - 1) * g.w + clamp(Math.floor(x - g.x0), 0, g.w - 1); };
const slopeAt = (W, x, y) => { const k = gkOf(W, x, y); return Math.hypot(W.NX[k], W.NY[k]); };
// walk from f toward t: the last dry point (back units inland) and the first wet one
function walk(W, fx, fy, tx, ty, want) {
  const d = Math.hypot(tx - fx, ty - fy) || 1, ux = (tx - fx) / d, uy = (ty - fy) / d;
  let last = null;
  for (let a = 0; a < d + 30; a += 0.25) {
    const x = fx + ux * a, y = fy + uy * a, w = W.waterAt(x, y);
    if (w && (!want || w === want)) return last ? { land: last, wet: [x, y], u: [ux, uy] } : null;
    if (!w) last = [x, y];
  }
  return null;
}
export function build(W, M) {
  const L = plan(), st = Object.fromEntries(W.stops.map((s) => [s.id, s]));
  for (const p of L) {
    if (p.shore) {
      const [fx, fy, tx, ty, back] = p.shore, r = walk(W, fx, fy, tx, ty);
      if (!r) { p.dead = "no shore"; continue; }
      p.x = r.land[0] - r.u[0] * (back ?? 0.8); p.y = r.land[1] - r.u[1] * (back ?? 0.8); p.u = r.u;
      if (p.mill) p.wheelAt = [r.land[0] + r.u[0] * 0.5, r.land[1] + r.u[1] * 0.5];
    } else if (p.onWater) {
      const [fx, fy, tx, ty, out, kind] = p.onWater, r = walk(W, fx, fy, tx, ty, kind);
      if (!r) { p.dead = "no water"; continue; }
      p.x = r.wet[0] + r.u[0] * out; p.y = r.wet[1] + r.u[1] * out; p.water = kind;
    }
  }
  W.rimeSteads = { L, n: -1, keep: [] };
  // the ways: the town's street, its lane down to the fjord and the quay; the harbour quay at the Kraken Firth;
  // tracks from the steads' main houses to the march
  const q0 = W.roadIx.near(TOWN.street[0][0], TOWN.street[0][1], 12);
  const street = TOWN.street.slice(); if (q0) street[0] = [q0.s.ax + (q0.s.bx - q0.s.ax) * q0.t, q0.s.ay + (q0.s.by - q0.s.ay) * q0.t];
  M.addWay(W, { pts: street, kind: "street", hw: 0.8, owner: OWN });
  const qt = walk(W, 1000, 109, 1034, 108, "sea");
  if (qt) {
    const land = [qt.land[0] - qt.u[0] * 0.3, qt.land[1] - qt.u[1] * 0.3];
    M.addWay(W, { pts: [[991, 110], [1000, 109.5], [1008, 108.8], land], kind: "lane", hw: 0.6, owner: OWN });
    M.addWay(W, { pts: [land, [land[0] + qt.u[0] * 6.5, land[1] + qt.u[1] * 6.5]], kind: "quay", hw: 0.7, owner: OWN });
  }
  const kq = walk(W, 1226, 731, 1250, 722, "sea");
  if (kq) {
    const land = [kq.land[0] - kq.u[0] * 0.3, kq.land[1] - kq.u[1] * 0.3];
    M.addWay(W, { pts: [[1224, 730.5], land], kind: "track", hw: 0.4, owner: OWN });
    M.addWay(W, { pts: [land, [land[0] + kq.u[0] * 5.5, land[1] + kq.u[1] * 5.5]], kind: "quay", hw: 0.7, owner: OWN });
  }
  for (const id of ["stead-a", "stead-b", "stead-c", "icefjord", "frostwake", "saltreach", "skaldhold", "frostmere", "bergwater"]) {
    const h = L.find((p) => p.place === id && (p.k === "long" || p.k === "hall") && !p.dead); if (!h) continue;
    const fx = h.x, fy = h.y + 1.6, q = W.roadIx.near(fx, fy, 30); if (!q) continue;
    const ex = q.s.ax + (q.s.bx - q.s.ax) * q.t, ey = q.s.ay + (q.s.by - q.s.ay) * q.t, d = Math.hypot(ex - fx, ey - fy);
    if (d < 3 || d > 26) continue;
    const ux = (ex - fx) / d, uy = (ey - fy) / d, bend = (h2(Math.round(fx), Math.round(fy), 91) - 0.5) * 2.2;
    const pts = [[fx, fy], [fx + ux * d * 0.5 - uy * bend, fy + uy * d * 0.5 + ux * bend], [ex - ux * 0.6, ey - uy * 0.6]];
    if (pts.every(([x, y]) => W.landAt(x, y) && !W.waterAt(x, y))) M.addWay(W, { pts, kind: "track", hw: 0.35, owner: OWN });
  }
  M.addWay(W, { pts: [[1181.1, 293.0], [1182.3, 294.3], [1183.0, 295.7]], kind: "track", hw: 0.35, owner: OWN });   // pans to the boil-house
  // the ground: each piece's yard, the town's blocks, the salt pans, the ice, the skerries (noTrees: the woods keep off)
  for (const p of L) if (!p.dead && !p.water) M.claim(W, { x: p.x, y: p.y, r: p.r + 2.2, noTrees: true }, OWN + ":" + p.place);
  M.claim(W, { rect: [975, 84, 1022, 146], noTrees: true }, OWN + ":town");
  for (const f of FEATURES) M.claim(W, { rect: f.box, noTrees: true }, OWN + ":" + f.place);
}

// ============================================================ finalize: settle every piece once the ways are final
function finalize(W) {
  const SD = W.rimeSteads; if (!SD) return null;
  if (SD.n === W.ways.length) return SD;
  SD.n = W.ways.length; SD.keep = []; SD.dropped = [];
  const kept = [];
  const others = [];
  for (const st of W.sites || []) for (const p of st.props || []) others.push({ x: p.x, y: p.y, r: 0.9 });
  for (const p of SD.L) {
    if (p.dead) { SD.dropped.push(p.place + ":" + p.k + " " + p.dead); continue; }
    let at = null;
    if (p.arm) at = armSpot(W, p);
    else {
      const s = spriteOf(p, null), foot = p.r * 0.9;
      const smax = p.slope ?? (BUILDING.has(p.k) || p.k === "hall" ? 0.75 : 1.0);
      const ok = (x, y, sl) => fits(W, p, s, x, y, foot, sl, kept, others);
      outer: for (const sl of [smax, smax + 0.4]) for (let ri = 0; ri < 9; ri++) {
        const r = ri * 0.7, n = ri === 0 ? 1 : 12, a0 = h2(Math.round(p.x), Math.round(p.y), 61) * 6.283;
        for (let a = 0; a < n; a++) { const x = p.x + Math.cos(a0 + a / n * 6.283) * r, y = p.y + Math.sin(a0 + a / n * 6.283) * r * 0.8; if (ok(x, y, sl)) { at = [x, y]; break outer; } }
      }
    }
    if (!at) { SD.dropped.push(p.place + ":" + p.k + " no room"); continue; }
    const q = { ...p, x: at[0], y: at[1] };
    kept.push(q); SD.keep.push(q);
  }
  // the mill's wheel stands in the stream beside its house
  for (const q of SD.keep) if (q.mill && q.wheelAt) SD.keep.push({ place: q.place, k: "wheel", x: q.wheelAt[0], y: q.wheelAt[1], r: 0.8, wheel: 1 });
  return SD;
}
function fits(W, p, s, x, y, foot, sl, kept, others) {
  if (p.water) { if (W.waterAt(x, y) !== p.water) return false; if (WM.onWay(W, x, y, 0.6)) return false; }
  else {
    if (!W.landAt(x, y) || W.waterAt(x, y)) return false;
    if (BUILDING.has(p.k) || p.k === "hall") for (const [dx, dy] of [[-foot, 0], [foot, 0], [0, -0.8], [0, 0.6]]) if (W.waterAt(x + dx, y + dy)) return false;
    if (WM.onWay(W, x, y, foot + 0.25)) return false;
    if (slopeAt(W, x, y) > sl) return false;
    if (x > PANRECT[0] - p.r * 0.8 && x < PANRECT[2] + p.r * 0.8 && y > PANRECT[1] - 0.6 && y < PANRECT[3] + 1.2) return false;
    const c = WM.claimedBy(W, x, y); if (c && !c.startsWith(OWN) && !c.startsWith("site:")) return false;
  }
  for (const st of W.stops) if (Math.abs(st.x - x) < 12 && Math.abs(st.y - y) < 12 && Math.hypot(st.x - x, st.y - y) < p.minStop) return false;
  for (const [sx, sy] of SEATS) if (Math.hypot(sx - x, sy - y) < SEAT_KEEP) return false;
  if (hidesStop(W, x, y, s.h, s.w)) return false;
  for (const q of kept) { const d = Math.hypot(q.x - x, (q.y - y) * 1.5); if (d < (q.r + p.r) * 0.9) return false; }
  for (const o of others) if (Math.hypot(o.x - x, o.y - y) < o.r + p.r * 0.7) return false;
  return true;
}
// Runestead's carved gate posts: either side of the site's track that runs toward the hall, near its far end
function armSpot(W, p) {
  const site = W.siteById && W.siteById[p.arm]; if (!site || !site.cross || !site.cross.length) return null;
  const hall = W.rimeSteads.L.find((q) => q.place === p.arm && q.k === "hall");
  let arm = site.cross[0], bd = 1e9;
  for (const a of site.cross) { const e = a[a.length - 1], d = hall ? Math.hypot(e[0] - hall.x, e[1] - hall.y) : 0; if (d < bd) { bd = d; arm = a; } }
  const n = arm.length, A = arm[Math.max(0, n - 3)], B = arm[n - 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
  const ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l;
  for (const off of [1.15, 1.35, 1.6]) {
    const x = A[0] - uy * off * p.side, y = A[1] + ux * off * p.side;
    if (W.landAt(x, y) && !W.waterAt(x, y) && !WM.onWay(W, x, y, 0.2) && !hidesStop(W, x, y, 11, 4)) return [x, y];
  }
  return null;
}

// ============================================================ the ground: yards, salt pans, ice, skerries, the weir
// features drawn by the layer (world rects to look in)
const FEATURES = [
  { place: "saltreach", kind: "pans", box: [1169, 287, 1181, 296.5] },
  { place: "frostmere", kind: "ice", lake: "lake", cx: 1106, cy: 566, r: 13, box: [1092, 552, 1120, 580] },
  { place: "bergwater", kind: "ice", lake: "lake", cx: 1213, cy: 579, r: 13, box: [1199, 565, 1227, 593] },
  { place: "sealrocks", kind: "skerries", box: [1232, 228, 1266, 276],
    isles: [[1243, 246, 2.2, 1], [1249, 258, 1.6, 2], [1240, 266, 1.3, 3], [1255, 238, 1.8, 4], [1258, 251, 1.0, 5], [1236, 255, 0.9, 6]] },
  { place: "drakesfell", kind: "weir", box: [1040, 504, 1054, 512] },
];
const setc = (S, k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
const getc = (S, k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
let EW = null;                                         // the world being painted (for the lift of high ground)
function eachIn(S, box, fn) {
  const { px, gw, gh, x0, y0, north } = S;
  let hm = 0; if (EW) for (const [x, y] of [[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]], [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]]) hm = Math.max(hm, EW.heightAt(x, y));
  const lift = Math.ceil((hm * 0.45 + 3) * px);
  const i0 = Math.max(0, Math.floor((box[0] - x0) * px)), i1 = Math.min(gw - 1, Math.ceil((box[2] - x0) * px) + 2);
  const j0 = Math.max(0, Math.floor((box[1] - y0) * px + north) - lift), j1 = Math.min(gh - 1, Math.ceil((box[3] - y0) * px + north) + 2);
  for (let j = j0; j <= j1; j++) { const y = S.ys(j), ay = S.AY + j - 1; for (let i = i0; i <= i1; i++) fn(j * gw + i, S.xs(i), y, S.AX + i - 1, ay); }
}
function groundLayer(S, W) {
  const SD = finalize(W); if (!SD || S.px < 1.5) return;
  EW = W;
  const xL = S.xs(0) - 4, xR = S.xs(S.gw - 1) + 4, yT = S.ys(0) - 4, yB = S.ys(S.gh - 1) + 48;
  const lit = (k) => { const lt = S.light[k] - S.sun.L[2]; return S.shade[k] || lt < -0.08 ? -1 : lt > 0.06 ? 1 : 0; };
  // ---- yards: trodden snow round every building, ragged at the edge
  for (const q of SD.keep) {
    if (!(BUILDING.has(q.k) || q.k === "hall" || q.k === "trypot" || q.k === "watch") || q.wheel) continue;
    const rx = q.r + 1.1, ry = 1.5 + q.r * 0.35;
    if (q.x + rx < xL || q.x - rx > xR || q.y + ry < yT || q.y - ry - 1 > yB) continue;
    eachIn(S, [q.x - rx, q.y - ry - 1, q.x + rx, q.y + ry], (k, x, y, ax, ay) => {
      if (S.kind[k] !== 0) return;
      let F = Math.hypot((x - q.x) / rx, (y - q.y + 0.5) / ry);
      F += (vn(x * 0.8, y * 0.8, 731) - 0.5) * 0.45;
      if (F >= 1) return;
      const T = TRAMP, li = lit(k);
      const c = F < 0.55 ? (vn(x * 1.1, y * 1.1, 733) > 0.62 ? T[1 + li] : T[2 + li]) : F < 0.8 ? mix(getc(S, k), T[2 + li], 0.6) : bay(ax, ay) > (F - 0.8) / 0.2 ? mix(getc(S, k), T[2 + li], 0.45) : null;
      if (c) { setc(S, k, c); S.noTree[k] = 1; }
    });
  }
  for (const f of FEATURES) {
    const b = f.box; if (b[2] < xL || b[0] > xR || b[3] < yT || b[1] > yB) continue;
    if (f.kind === "pans") pans(S, W, f);
    else if (f.kind === "ice") ice(S, W, f, SD);
    else if (f.kind === "skerries") skerries(S, W, f);
    else if (f.kind === "weir") weir(S, W, f);
  }
}
// salt pans: a block of shallow rectangular pans on the flat ground west of the road beside the boil-house (the road runs
// between them and the sea; the lead's call, 2026-12-14), stone rims, brine and white crust, a few pans dry or broken
const PANRECT = [1169.5, 287.5, 1169.5 + 6 * 1.85, 287.5 + 6 * 1.4];
function pans(S, W, f) {
  const [X0, Y0, X1, Y1] = PANRECT, CW = 1.85, CH = 1.4;
  eachIn(S, f.box, (k, x, y, ax, ay) => {
    if (x < X0 || x > X1 || y < Y0 || y > Y1 || S.kind[k] !== 0) return;
    const cu = Math.floor((x - X0) / CW), cv = Math.floor((y - Y0) / CH);
    const fu = (x - X0) - cu * CW, fv = (y - Y0) - cv * CH;
    const edge = (cu === 0 || cv === 0 || (cu + 1) * CW > X1 - X0 - 0.4 || (cv + 1) * CH > Y1 - Y0 - 0.3) && h2(cu, cv, 745) < 0.35;
    if (edge) return;                                                                   // a broken corner: no hard block
    const rim = fu < 0.32 || fv < 0.3;
    let c;
    if (rim) c = (ax + ay) & 1 ? STN[3] : STN[2];
    else if (h2(cu * 7 + cv, 1, 747) < 0.16) c = (ax ^ ay) & 2 ? TRAMP[2] : TRAMP[1];   // a dry pan
    else { const crust = h2(cu * 7 + cv, 1, 741) < 0.4, ev = vn(x * 2.2, y * 2.2, 743); c = crust ? (ev > 0.55 ? SALT[1] : SALT[0]) : ev > 0.6 ? BRINE[1] : BRINE[0]; }
    setc(S, k, c); S.noTree[k] = 1;
  });
}
// the frozen edge of a lake near its stead: an ice shelf a few units wide, cracks, the fishers' holes by their huts
function ice(S, W, f, SD) {
  const huts = SD.keep.filter((q) => q.k === "icehut" && q.place === f.place);
  eachIn(S, f.box, (k, x, y, ax, ay) => {
    if (S.kind[k] !== WM.WK.LAKE) return;
    const d = Math.hypot(x - f.cx, (y - f.cy) * 1.2); if (d > f.r) return;
    const reach = 3.2 * (1 - d / f.r) + 0.8 + (vn(x * 0.7, y * 0.7, 751) - 0.5) * 1.6;
    let w = S.depth[k];
    for (const h of huts) { const e = Math.hypot(x - h.x, y - h.y); if (e < 3.2) w = Math.min(w, 0.2); }
    if (w > reach) return;
    let c = w > reach - 0.5 ? ICEC[1] : vn(x * 1.4, y * 1.4, 753) > 0.6 ? ICEC[4] : ICEC[3];
    if (Math.abs(vn(x * 0.9, y * 2.3, 755) - 0.5) < 0.035) c = ICEC[1];                       // a crack
    for (const h of huts) for (const [hx_, hy] of [[h.x + 1.6, h.y + 0.7], [h.x - 1.2, h.y + 1.2]]) if (Math.hypot(x - hx_, (y - hy) * 1.4) < 0.42) c = hx("#1b3a58");
    setc(S, k, c);
  });
}
// skerries: low rock islets off the lookout, lit tops, a white surf ring
function skerries(S, W, f) {
  eachIn(S, f.box, (k, x, y, ax, ay) => {
    if (S.kind[k] !== WM.WK.SEA) return;
    for (const [cx, cy, r, sd] of f.isles) {
      const dx = x - cx, dy = (y - cy) * 1.35, n = (vn(x * 1.3, y * 1.3, 760 + sd) - 0.5) * 0.7, d = Math.hypot(dx, dy) - r - n;
      if (d > 0.7) continue;
      let c;
      if (d > 0.25) c = bay(ax, ay) > 0.45 ? hx("#eef5fb") : mix(getc(S, k), [238, 245, 251], 0.5);
      else if (d > 0) c = SKR[1];
      else { const lt = -dx * 0.7 - dy * 0.4; c = d > -0.35 ? SKR[lt > 0 ? 3 : 1] : lt > 0.2 ? (h2(ax >> 1, ay >> 1, sd) > 0.6 ? SN : SKR[4]) : SKR[2]; }
      setc(S, k, c); return;
    }
  });
}
// the mill's weir across the Drake: a line of stones with white water spilling below it
function weir(S, W, f) {
  const A = [1041, 509.5], B = [1053, 507.5];
  eachIn(S, f.box, (k, x, y, ax, ay) => {
    if (S.kind[k] !== WM.WK.RIVER) return;
    const d = dSeg(x, y, A[0], A[1], B[0], B[1]), below = (y - (A[1] + (B[1] - A[1]) * (x - A[0]) / (B[0] - A[0])));
    if (d < 0.32) setc(S, k, (ax + ay) & 1 ? STN[3] : STN[2]);
    else if (below > 0 && d < 1.1) setc(S, k, bay(ax, ay) < 1.1 - d ? [236, 244, 240] : mix(getc(S, k), [236, 244, 240], 0.4));
  });
}

// ============================================================ sprites
const PAL = new Map();
function palisadeItems(W, Q) {
  const key = Q.px + ":" + (sunLeft(Q.sun) ? 1 : 0);
  let it = PAL.get(key); if (it) return it;
  it = [];
  // Wolfsound's palisade: an open arc round the hamlet's landward side (never a ring)
  it.push(...wallRun([[1191, 177], [1190.5, 182.5], [1195, 187.5], [1202.5, 189], [1210, 186.5], [1214.5, 181]], "rime",
    { W, px: Q.px, sun: Q.sun, kind: "palisade", towers: true, towerEvery: 0, id: OWN + ":wolfsound:palisade", key: OWN + ":wolfsound:pal" }));
  // the broken fort over the Kraken Firth: a walled quad with a cut corner, breached, its tower fallen
  it.push(...wallRun([[1219, 691], [1229, 689.5], [1233, 694], [1232, 703], [1218, 704]], "rime",
    { W, px: Q.px, sun: Q.sun, kind: "stone", closed: true, h: 5, towers: false, breaches: [[2, 7.5], [15, 22], [29, 34], [41, 46]], gates: false, id: OWN + ":fort", key: OWN + ":fort" }));
  PAL.set(key, it); if (PAL.size > 12) PAL.delete(PAL.keys().next().value);
  return it;
}
function stSprites(Q, W) {
  const SD = finalize(W); if (!SD || Q.px < 2) return;
  const items = [];
  for (const q of SD.keep) {
    if (q.x < Q.x0 - 2 || q.x > Q.x1 + 2 || q.y < Q.y0 - 2 || q.y > Q.y1 + 2) continue;
    const s = spriteOf(q, Q.sun), id = `${OWN}:${q.place}:${q.k}`;
    const foot = q.wheel ? 0.4 : WATERY.has(q.k) || q.k === "boat" ? 0.5 : Math.max(0.5, q.r * 0.9);
    items.push({ x: q.x, y: q.y, s, foot, shadow: q.k === "icehut" || q.k === "ship" ? 0.5 : q.k === "carcass" ? 0.3 : 1, id });
    if (q.smoke) items.push({ x: q.x, y: q.y + 0.002, s: smokeSprite(q, Q.sun), foot, shadow: 0, id: id + ":smoke" });
  }
  emit(Q, items);
  emit(Q, palisadeItems(W, Q));
}

export default {
  id: OWN, region: "rime", build,
  layers: [{ name: "ground", before: "roads", fn: groundLayer }],
  sprites: stSprites,
};
export { finalize };
