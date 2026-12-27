// ============ TAKE 5: THE BLACK KEEP (concept, 2026-12-27; built on castle-3d-kit.js, 0 generations) ============
// Blue-black stone, needle spires with gold ribs, flying buttresses, traceried windows burning gold to violet, blue fire in iron baskets, great royal blue banners, ravens. Ours, and proud of it.
// Laid out from the road's end (756, gy), back to front: north crag and beacon towers (chunks) | the Raven Spire and the north bastion | the bailey (sentry, masons) | the gate | the KEEP, south-east of the gate so that it
// stands whole on every board | the king's hall | the south bastion | crag, pines and beacon towers again.   Crews that would leave the board move (gy < 180: the second ballista stands on the south bastion).
import { makeCastle3, PAL, MATS, rnd, lump, mod } from "/concept/castle-3d-kit.js";
import { DAY } from "/src/data/sun.js";
import { inSea, inRiver } from "/src/data/terrain.js";
const hx = (l) => l.split(" ").map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)));
PAL.t5stone = hx("0a0a18 191b33 272b4c 383f69 4d5786 6b78a8 95a4cb cbd8ee");    // the walls
PAL.t5deep = hx("080816 141530 202344 2f345c 424a76 5b6694 8492bc b6c4e0");      // the bigger, older stones low down
PAL.t5trim = hx("10101f 2a2b4a 444870 646b98 8790ba aeb9da d3dcf0 f3f7ff");      // dressed stone: bands, frames, battlements
PAL.t5roof = hx("070a2a 0f1a5c 18298a 2240b4 2f5cd8 4a80f0 80acfa c4dcff");      // royal blue slate
PAL.t5royal = hx("0a0f44 14207e 1c34b0 2650dc 3a70f4 6498ff a4c4ff e0ecff");     // the banners' cloth
PAL.t5sett = hx("15161f 2f313e 474a58 5f6370 787c88 9396a0 b1b3ba d2d3d6");  // the bailey's paving
PAL.t5hole = hx("0b0710 150d18 1f141f 291a24 332129 3d2930 473038 513840");      // inside a broken roof
PAL.t5vio = hx("120a2c 2a1858 422a86 5f3fb2 7f5ad4 a27ff0 c8aefc eee0ff");
PAL.t5rock = hx("0b0b16 1c1d30 2e3049 444764 5f6482 8389a2 aab0c2 d6dae4");
// light: one flat colour each, whatever the sun
const FL = { w: "fffbe0", y: "ffe27a", g: "ffbf3c", o: "f88a3c", r: "e85a8c", m: "c04ee0", v: "8f3ee4", d: "5a28b4", i: "2c1660", c: "9fe8ff", b: "4aa8ff" };
for (const k in FL) PAL["t5L" + k] = Array(8).fill(hx(FL[k])[0]);
const bay = (W) => [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(mod(W[1], 4) << 2) | mod(W[0], 4)] / 16;
const RAMP = { dusk: ["w", "y", "g", "o", "r", "m", "v", "v", "d"], gold: ["w", "y", "y", "g", "g", "g", "o"], out: ["d", "i", "i", "i"], violet: ["w", "m", "m", "v", "v", "v", "d"] };
const arch = (x, v, w, h, g) => { const W = w / 2 - g, sp = h - (w / 2) * 1.35; x = Math.abs(x); if (x > W || v < g) return false; if (v <= sp) return true; const R = (w / 2) * 1.45; return Math.hypot(x + R - w / 2, v - sp) <= R - g; };
// a lit window laid on the wall: stone frame, a dark reveal on the light's side, lead tracery, glass from candle gold up to violet
MATS.t5win = (c) => {
  const w = c.len, h = c.high, x = c.u, v = c.v, big = w > 7.5, fr = big ? 1.1 : 0.6; if (!arch(x, v, w, h, 0)) return null;
  if (!arch(x, v, w, h, fr)) return ["t5trim", v < fr ? 1.4 : x < 0 ? 1 : 0.2];
  if (!arch(x - 0.5, v, w, h, fr) && x < 0) return ["t5Li", 0]; if (!arch(x, v + 0.5, w, h, fr)) return ["t5Li", 0];
  const W = w / 2 - fr, n = w > 10 ? 3 : w > 4.6 ? 2 : 1, sp = h - (w / 2) * 1.35, lw = (2 * W) / n, fx = mod(x + W, lw) - lw / 2, top = sp - (n > 1 ? lw * 0.35 : 0), lead = c.pu * 0.95;
  if (n > 1 && v < sp && Math.abs(Math.abs(fx) - lw / 2) < lead * 0.55 + (big ? 0.12 : 0)) return big ? ["t5trim", -0.4] : ["t5Li", 0];
  if (n > 1 && v >= top - lw * 0.2 && v < sp + 0.1 && !arch(fx, v, lw, sp + 0.4, 0.3) ) return big ? ["t5trim", -0.6] : ["t5Li", 0];
  if (big) { const r = Math.hypot(x, v - sp - w * 0.2), q = w * 0.17; if (Math.abs(r - q) < 0.4) return ["t5trim", 0.2]; if (r < q) { const a = Math.atan2(v - sp - w * 0.2, x); return [r < q * 0.36 ? "t5Lw" : Math.abs(Math.sin(a * 3)) < 0.22 ? "t5Ld" : "t5Ly", 0]; } }
  const pane = big ? 4 : 3.2, r = rnd(Math.floor((x + 40) / 1.5), Math.floor(v / 2), c.seed); if (h > 9 && mod(v, pane) < 0.45) return [v < h * 0.45 ? "t5Lo" : "t5Ld", 0];
  const R = RAMP[c.o.light || "gold"], t = Math.max(0, Math.min(R.length - 1, Math.floor((v / h) * R.length * 0.95 + (r - 0.5) * 1.1 + (bay(c.W) - 0.5) * 0.7))); return ["t5L" + R[t], 0];
};
// a royal banner: gold hem, folds, the crown
MATS.t5ban = (c) => {
  const L = c.len, H = c.high, x = c.u, v = c.v, a = Math.abs(x), tail = c.o.tail ?? L * 0.45, lo = tail * (1 - a / (L / 2)); if (v < lo) return null; const e = L / 2 - a, hem = L > 6.5 ? 0.95 : 0.55;
  if (v < lo + 0.8) return ["gold", 0.6]; if (e < hem || v > H - 1) return ["gold", v > H - 1 ? 1 : x < 0 ? 0.4 : -0.6];
  const cx = Math.floor(x / 0.62 + 4.5), cy = Math.floor((H * 0.74 - v) / 0.66 + 4), q = L > 6 && CROWN9[cy]?.[cx] === "#"; if (q) return ["gold", cy < 2 ? 1 : 0.2];
  if (c.o.big && L > 8 && e < hem + 1.3 && e > hem + 0.7) return ["gold", -1.2];
  const f = Math.sin(x * 1.35 + 0.6 + v * 0.03); return ["t5royal", -1.1 + (f > 0.45 ? 1 : f < -0.55 ? -1.2 : 0) + (v < lo + 3 ? -0.5 : 0)];
};
const CROWN9 = ["#...#...#", "#..###..#", "##.###.##", "#########", "#########", ".#######.", ".........", ".#######."];
MATS.t5crown = (c) => { const k = c.len / 9, i = Math.floor((c.u + c.len / 2) / k), j = Math.floor((c.high - c.v) / (c.high / 8)); return CROWN9[j]?.[i] === "#" ? ["gold", j < 2 ? 1 : j > 5 ? -0.8 : 0] : null; };
MATS.t5gab = (c) => { const [, t] = MATS.stone({ ...c, o: ST }); return ["t5stone", t - 0.35]; }; MATS.t5gabT = (c) => ["t5trim", c.v < 0.8 ? 0.8 : -0.3];
const ST = { mat: "stone", pal: "t5stone", pal2: "t5deep", sw: 6, sh: 3.4, quiet: 0.5, top: "flags", tone: -0.35 }, TR = { mat: "ashlar", pal: "t5trim", top: "cap", sw: 7, sh: 4 }, SM = { mat: "plain", pal: "t5trim", top: "cap" }, GO = { mat: "gold", top: "gold", pal: "gold" }, RF = { mat: "t5slate", pal: "t5roof", th: 2.6, tw: 2.8 }, IR = { mat: "iron", top: "iron" };
// the crag: black-blue ledges, moss on the tops
MATS.t5rock = (c) => { const up = c.n[2] > 0.62, a = lump(c.W[0] * 0.9 + c.z * 2, c.W[1] * 1.1, 7, 71), b = lump(c.W[0], c.W[1], 3, 72), t = a * 0.6 + b * 0.4; const m = lump(c.W[0], c.W[1], 12, 75); if (up && m > 0.4) return ["grass", (m < 0.46 ? -1 : 0) - 0.9 + (b > 0.75 ? 0.6 : 0)]; return ["t5rock", (up ? -0.4 : -0.2) + (Math.abs(a - 0.5) < 0.03 ? -1.6 : t > 0.64 ? 0.8 : t < 0.32 ? -0.8 : 0)]; };
// a broken roof: brown rafters and laths over a dark hole, the slates torn along its rim
const HOLES = [];
MATS.t5slate = (c) => { for (const b of HOLES) { const q = Math.hypot(c.x - b[0], c.y - b[1], c.z - b[2]), k = b[3] * (0.82 + 0.3 * lump(c.x + c.z, c.y * 1.3 + c.z * 0.7, 2.5, 91)); if (q < k + 1.5) { const r = rnd(Math.floor(c.u / 1.3), Math.floor(c.v / 1.6), 77); return q < k + 0.6 || r < 0.35 ? ["wood", r < 0.5 ? -1 : 0.6] : ["t5roof", r > 0.75 ? 2 : -1.4]; } } return MATS.slate(c); };
MATS.t5none = () => null;
MATS.t5raft = (c) => { const v = c.v, o = c.o; if (o.cone) { const hw = (c.len / 2) * Math.max(0, 1 - v / o.cone), e = hw - Math.abs(c.u); const f = Math.floor(Math.atan2(c.n[0], c.n[1]) * 4), k = e < 0.75 ? (c.u < 0 ? 0 : 1) : 2, up = v - o.bare; if ((k < 2 || Math.abs(c.u) < 0.45) && up < 4 + rnd(f, k, 78) * 13) return ["wood", c.u < 0 ? 1 : 0]; if (up < 2 && mod(v, 4.2) < 0.7 && rnd(f, Math.floor(v / 4.2), 79) < 0.8) return ["wood", -0.6]; return up > 1.6 + rnd(f, 5, 80) * 2.5 ? null : ["t5hole", 0]; }
  const f = mod(c.u, 3.6); if (f < 1.1) return ["wood", f < 0.55 ? 1.2 : 0]; if (mod(v, 4.4) < 0.65) return ["wood", -0.8]; return ["t5hole", mod(v, 4.4) > 3.6 ? -2 : 0]; };
// ---- the wood ---- the approved pictures, turned to the level's sun as concept/castle-td-3.js does
const T7 = "/art/maps/greenwood/round1/tone7/tries/", NM = "/art/maps/greenwood/round1/normals/", IMG = {};
const load = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
await Promise.all([["pine", [0, 1, 2, 3]], ["oakA", [0, 1, 2]], ["small", [0, 1, 2, 3]]].flatMap(([k, l]) => l.map(async (i) => { (IMG[k] = IMG[k] || [])[i] = await Promise.all([load(`${T7}${k}/${i}.png`), load(`${NM}${k}/${i}.png`)]); })));
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((n) => n / l); }, PAINTED = unit([-0.6, 0.62, 0.5]);
const cut = ([im, nm]) => {
  const flip = DAY.on && DAY.side > 0, a = document.createElement("canvas"); a.width = im.width; a.height = im.height; const x = a.getContext("2d", { willReadFrequently: true }); if (flip) { x.translate(a.width, 0); x.scale(-1, 1); } x.drawImage(im, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); const I = x.getImageData(0, 0, a.width, a.height), d = I.data;
  if (DAY.on && nm) { const b = document.createElement("canvas"); b.width = a.width; b.height = a.height; const y = b.getContext("2d", { willReadFrequently: true }); if (flip) { y.translate(b.width, 0); y.scale(-1, 1); } y.drawImage(nm, 0, 0); const n = y.getImageData(0, 0, b.width, b.height).data, L = unit([DAY.L[0] * (flip ? -1 : 1), -DAY.L[1], DAY.L[2]]);
    for (let k = 0; k < d.length; k += 4) if (d[k + 3] && n[k + 3]) { const v = unit([n[k] / 127.5 - 1, n[k + 1] / 127.5 - 1, n[k + 2] / 127.5 - 1]), dot = (q) => v[0] * q[0] + v[1] * q[1] + v[2] * q[2], f = Math.round(Math.max(0.45, Math.min(1.4, 1 + 1.1 * (dot(L) - dot(PAINTED)))) * 10) / 10; for (let c = 0; c < 3; c++) d[k + c] = Math.min(255, d[k + c] * f * (1 + (c === 0 ? 0.12 : c === 2 ? -0.12 : 0) * DAY.warm)); } }
  x.putImageData(I, 0, 0); let l = -1; for (let k = d.length - 1; k > 0 && l < 0; k -= 4) if (d[k] > 100) l = Math.floor(k / 4 / a.width);
  const o = document.createElement("canvas"); o.width = a.width; o.height = l + 1; o.getContext("2d").drawImage(a, 0, 0); return o;
};
let SPR = null; const sprites = () => { if (SPR?.id !== DAY.id) { SPR = { id: DAY.id }; for (const k in IMG) SPR[k] = IMG[k].map((e) => (e && e[0] ? cut(e) : null)); } return SPR; };
// ---- blue fire ---- six frames in hard steps, and a faint light round it
let FIRE = null; const fireFrames = () => FIRE || (FIRE = [...Array(6)].map((_, f) => { const cv = document.createElement("canvas"); cv.width = 14; cv.height = 22; const c = cv.getContext("2d"), H = [15, 18, 16, 19, 14, 17][f]; for (let r = 0; r < H; r++) { const u = r / H, w = 9 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.32 + u * 0.68)), 0.9) * (1 - u * 0.35), sx = 7 + Math.sin(f * 1.05 + r * 0.55) * u * 2.6; for (const [k, col] of [[1, "#2438c8"], [0.74, "#3f86ff"], [0.46, "#86dcff"], [0.24, "#f0ffff"]]) { const ww = Math.round(w * k - (k < 1 ? u * 4 : 0)); if (ww > 0) { c.fillStyle = col; c.fillRect(Math.round(sx - ww / 2), 21 - r, ww, 1); } } } c.fillStyle = "#3f86ff"; c.fillRect(5 + (f * 3) % 5, 1 + (f * 2) % 4, 1, 1); return cv; }));
// ---- ravens ---- two wing beats, and one at rest
const RAVEN = [["..k......k.", "...kk..kk..", "....kbbk...", ".....kkkg..", "....kk....."], ["...........", "....kkkg...", "..kkbbkk...", ".kk.kk..kk.", "k.........k"], [".kkg", "kbk.", "kbk.", "kk..", "k..."]];
const raven = (c, x, y, f, flip) => RAVEN[f].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") { c.fillStyle = { k: "#12122a", b: "#3b4478", g: "#e3ae34" }[row[i]]; c.fillRect(Math.round((x + (flip ? row.length - 1 - i : i) * 0.5) * 2) / 2, Math.round((y + j * 0.5) * 2) / 2, 0.5, 0.5); } });

const plan = (S, { gy, tier, ya, yb }) => {
  // under a low sun its shadow thins out over the field in dithered steps instead of being cut at the painting's edge
  const draw0 = S.render; S.render = () => { const R = draw0(), c = R.shade.getContext("2d"), w = R.shade.width, im = c.getImageData(0, 0, w, R.shade.height), d = im.data; for (let k = 3, i = 0; k < d.length; k += 4, i++) if (d[k]) { const x = i % w, f = (R.x0 + x / 2 - 652) / 74; if (f < 1) d[k] = Math.max(0, Math.round((Math.floor(Math.max(0, f) * 5 + bay([x, Math.floor(i / w)])) / 5) * d[k])); } c.putImageData(im, 0, 0); return R; };
  const LIGHTS = [], fires = [], flags = [], perch = [];
  let wk = 0; const win = (g, x, y, z, w, h, light = "gold") => { if (tier && rnd(++wk, 7, 88) < [0, 0.12, 0.35, 0.6][tier]) light = "out"; g.box(x, y + 0.2, z, w, 0.4, h, { mat: "t5win", light, noshadow: 1, notuft: 1 }); if (light !== "out") LIGHTS.push([...g.p(x, y + 0.5, z + h * 0.5), Math.max(w, h * 0.45), light]); };
  const hood = (g, x, y, z, w, h) => { g.at(x, y, z + h - 1, 90).gable(0.6, 0, 0, 1.2, w + 2.4, 3.4, { ...SM, gmat: "cap" }); };
  const ban = (g, x, y, z, w, h, o = {}) => { g.box(x, y + 0.9, z, w, 0.4, h, { mat: "t5ban", big: w > 9, notuft: 1, ...o }); g.box(x, y + 1, z + h - 0.3, w + 2.4, 1, 1, GO); for (const k of [-1, 1]) g.ball(x + k * (w / 2 + 1.4), y + 1, z + h + 0.2, 0.9, 0.9, 0.9, GO); };
  const finial = (g, x, y, z, s = 1) => { g.cyl(x, y, z - 1.5, 0.75 * s, 2.5, GO); g.ball(x, y, z + 1.6 * s, 1.35 * s, 1.35 * s, 1.35 * s, GO); g.cyl(x, y, z + 2.4 * s, 0.55 * s, 6 * s, { ...GO, r2: 0.12 }); };
  // a needle spire on n sides, gold at the eave and up the ribs
  const spire = (g, x, y, z, r, h, o = {}) => { const n = o.n ?? 8, turn = o.turn ?? 22.5, q = { ...RF, ...(o.pal ? { pal: o.pal } : {}) }; g.ngon(x, y, z, r * 1.16, 1.1, n, { ...GO, turn }); g.ngon(x, y, z + 1.1, r * 1.14, h * 0.1, n, { ...q, r2: r * 0.86, turn }); const cut = o.cut ?? 1; g.ngon(x, y, z + 1.1 + h * 0.1, r * 0.86, h * 0.9 * cut, n, { ...q, r2: r * 0.86 * (1 - cut) + 0.25, turn, top: "wood" }); if (cut < 1) { const H = h * 0.9, bk = Math.min(0.94, cut + 0.24), ir = r * 0.86 - 0.9; g.ngon(x, y, z + 1.1 + h * 0.1, ir, H * bk, n, { mat: "t5raft", top: "t5none", r2: ir * (1 - bk), turn, whole: 1, pal: "wood", cone: Math.hypot(H, ir), bare: H * cut - 1, noshadow: 1 }); const R = r * 0.86 * (1 - cut), zt = z + 1.1 + h * 0.1 + h * 0.9 * cut; bt(g, x - R * 0.7, y + R * 0.7, zt + 1, R * 1.2 + 1.5); bt(g, x + R * 0.9, y, zt + 1.5, R + 1); }
    if (o.crock) for (let i = 0; i < n; i++) { const a = ((turn + 360 / n / 2 + (i * 360) / n) * Math.PI) / 180, k = Math.floor((h * 0.9) / 6.5); for (let j = 1; j < k; j++) { const t = j / k; if (t > cut - 0.12) break; const R = r * 0.86 * (1 - t) + 0.35; g.ball(x - Math.sin(a) * R, y + Math.cos(a) * R, z + 1.1 + h * 0.1 + h * 0.9 * t, 0.75, 0.75, 0.75, GO); } }
    if (cut === 1) finial(g, x, y, z + 1.1 + h, o.f ?? 0.8); };
  const luc = (g, x, y, z, r, rot, w = 3.6, h = 6, light = "gold") => { const f = g.at(x, y, 0, rot); f.box(0, r - 1.5, z, w, 4, h, { ...ST, top: "cap" }); f.at(0, r - 1.5, z + h, 90).gable(0, 0, 0, 5, w + 1.4, w * 1.3, { ...RF, gmat: "t5gabT", pal: "t5roof" }); win(f, 0, r + 0.5, z + 0.8, w - 1, h - 0.2, light); };
  const pin = (g, x, y, z, w, h, rise) => { g.box(x, y, z, w, w, h, TR); g.box(x, y, z + h, w + 1, w + 1, 0.9, SM); g.ngon(x, y, z + h + 0.9, w * 0.66, rise, 4, { ...SM, pal: "t5trim", r2: 0.15, turn: 0 }); g.ball(x, y, z + h + rise + 1.2, 0.85, 0.85, 0.85, GO); };
  // one flying arch: from the wall at y0 out (and down) to a pier at y1
  const flyer = (g, x, y0, y1, z0, z1, t = 2.4) => { const L = y1 - y0, n = Math.ceil(L), dz = z0 - z1; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n, top = z0 - dz * a, un = top - 2.6 - Math.max(0, (Math.sqrt(Math.max(0, 1 - (1 - a) ** 2)) - 1) * -1) * 0 - (1 - Math.sqrt(Math.max(0, 1 - Math.pow(a * 1.0, 2)))) * 13; g.box(x, y0 + (i + 0.5) * (L / n), un, t, L / n + 0.05, top - un, { ...SM, pal: "t5trim", tone: -0.5, noline: 0 }); } };
  const pier = (g, x, y, h, o = {}) => { g.box(x, y, 0, 6.4, 8, h * 0.42, { ...ST, tone: 0 }); g.box(x, y - 0.4, h * 0.42, 5, 6.4, h * 0.58, { ...ST, tone: 0 }); g.box(x, y, h * 0.42 - 0.6, 6.8, 8.4, 1.2, SM); pin(g, x, y - 0.4, h, 4, 5, o.rise ?? 13); };
  // blue fire in an iron basket (the flame is live)
  const basket = (g, x, y, z = 0, h = 7) => { g.cyl(x, y, z, 1.5, 0.8, IR); g.cyl(x, y, z, 0.6, h, IR); g.cyl(x, y, z + h, 1.2, 2.6, { ...IR, r2: 2.3 }); fires.push(g.p(x, y, z + h + 2.4)); };
  // an eight-sided tower: battered foot, a set-back with a band, corbels and either a battlement or a spire
  const tower = (g, x, y, o) => {
    const { r, h, n = 8, turn = 22.5 } = o, q = { ...ST, turn, ...(o.st || {}) }, set = o.set ?? 0.55;
    g.ngon(x, y, 0, r + 2.2, 5, n, { ...q, r2: r + 0.6, pal: "t5deep" }); g.ngon(x, y, 5, r + 0.6, h * set - 5, n, { ...q, r2: r + 0.2 }); g.ngon(x, y, h * set, r + 1.2, 1.5, n, { ...SM, turn }); g.ngon(x, y, h * set + 1.5, r, h * (1 - set) - 1.5, n, q);
    for (const z of o.bands || []) g.ngon(x, y, z, r + 0.9, 1.1, n, { ...SM, turn });
    const f = (i) => g.at(x, y, 0, turn + (i * 360) / n), ap = Math.cos(Math.PI / n);
    for (const [i, z, w, k, l] of o.win || []) win(f(i), 0, (z > h * set ? r : r + 0.35) * ap + 0.05, z, w, k, l);
    if (o.top === "flat") { for (let i = 0; i < n; i++) for (const u of [-0.5, 0, 0.5]) f(i).box(u * r * 0.7, r * ap + 0.9, h - 3, 1.4, 2, 3, SM); g.ngon(x, y, h, r + 2.4, 3, n, { ...TR, turn, top: "flags" }); for (let i = 0; i < n; i++) { const R = (r + 2.4) * ap, L = 2 * (r + 2.4) * Math.sin(Math.PI / n); f(i).box(0, R - 0.9, h + 3, L, 1.8, 1.3, SM); for (const k of o.mer || [-0.28, 0.28]) f(i).box(k * L, R - 0.9, h + 4.3, L * 0.3, 1.8, 2.7, SM); } }
    else { g.ngon(x, y, h, r + 1.1, 1.4, n, { ...SM, turn }); spire(g, x, y, h + 1.4, r + 0.3, o.rise, { n, turn, crock: o.crock, f: o.f, pal: o.rpal, cut: o.cut }); }
    return g.at(x, y);
  };
  HOLES.length = 0; const bt = (g, x, y, z, r) => { const c = Math.cos(g.r), q = Math.sin(g.r); g.bite(x, y, z, r); HOLES.push([g.ox + x * c - y * q, g.oy + x * q + y * c, g.z + z, r]); };
  const spots = { bow: [], ballista: [], wizard: [], mason: [], sentry: null };

  // ---- the gate ----
  const G = S.at(756, gy, 40);
  G.box(0, -9, 0, 25, 18, 45, { ...ST, feat: [{ on: "s", u: 0, v: 0, w: 20, h: 33, kind: "gate", arch: "point", deep: 7, frame: 2, fpal: "t5trim" }] }); G.box(0, -9, 40, 26.5, 19.5, 1.4, SM); G.corbels(0, -9, 43, [25, 18], SM); G.box(0, -9, 45, 28, 21, 2.4, { ...TR, top: "flags" }); G.merlons(0, -9, 47.4, 28, 21, { ...SM, sides: "sne", mh: 4.4 });
  G.box(0, 0.8, 36, 10.5, 0.4, 7, { mat: "t5crown", noshadow: 1 });
  tower(G, -19, -7, { r: 8.2, h: 74, turn: 5, rise: 46, cut: tier > 1 ? 0.4 : 1, crock: 1, f: 1, bands: [56], win: [[0, 14, 1.8, 7], [7, 28, 1.8, 7], [0, 58, 4, 11], [7, 58, 4, 11], [1, 58, 4, 11]] });
  tower(G, 20, -7, { r: 11, h: 52, turn: 5, top: "flat", set: 0.5, win: [[0, 7, 2, 8], [7, 32, 3.4, 10, "violet"], [1, 32, 3.4, 10, "violet"]] });
  ban(G.at(20, -7, 0, 5), 0, 11 * 0.924, 18, 6.8, 29);
  spots.ballista.push(S.stand(G, 20, -7, 55)); spots.bow.push(S.stand(G, -8, -8, 47.4), S.stand(G, 5, -8, 47.4));
  basket(G, -12, 9, 0, 9); basket(G, 13, 9, 0, 9);

  // ---- the bailey behind it: sentry, masons, the old hall ----
  const B = S.at(796, gy - 64), BD = S.depth(92), dp = S.depth, ms = gy < 150 ? 12 : 0, low = gy >= 200, far = gy > 345;
  const FOOT = [[-37, -42, 14.2], [-4, -36, 10], [27, -28, 13.2], [23, 25, 3], [37, 35, 5.4], [-33, -20, 4]];   // what stands on it (bailey x, drawn y, radius): its dark foot
  MATS.t5yard = (c) => {
    const x = c.x - 796, y = (c.y * S.sn - (gy - 64)), px = c.W[0], py = c.W[1], wob = (lump(px, py, 9, 21) - 0.5) * 5 + (lump(px, py, 3, 22) - 0.5) * 3;
    let sh = Math.min(x + 44.5, y + 40.5); for (const [a, b, r] of FOOT) sh = Math.min(sh, Math.hypot(x - a, (y - b) / S.sn) - r); { const a = x - 26, b = (y - 2) / S.sn, q = 0.866 * a - 0.5 * b, w = 0.5 * a + 0.866 * b; sh = Math.min(sh, Math.max(Math.abs(q) - 20, Math.abs(w) - 11)); }
    const dark = sh < 1.6 ? -1.9 : sh < 4 + bay(c.W) * 2 ? -1 : 0;
    const d = Math.min(x + 45 - 14, Math.abs(y - 9 - Math.sin(x * 0.12) * 3) - 5.5, Math.abs(x + 1 - y * 0.12) - 4.5, y + 33) + wob * 0.5;   // how far off the paving
    if (d < 0) { const h = 2.4, row = Math.floor(y / h), w = 4.6, off = rnd(row, 3, 23) * w, n = Math.floor((x + off) / w), jx = (rnd(n, row, 24) - 0.5) * 1.3, fx = mod(x + off, w), fy = y - row * h, r = rnd(n, row, 25), gap = fx < 0.5 + Math.abs(jx) * 0.3 || fy < 0.5; if (d > -1.8 && r < 0.4) return ["grass", 0.4 + dark]; if (gap) return d > -3.4 && r < 0.7 ? ["grass", -0.8 + dark] : ["t5sett", -1.4 + dark]; return ["t5sett", (r < 0.25 ? -0.8 : r > 0.8 ? 0.9 : r > 0.55 ? 0.4 : 0) + (fy < 1 && r > 0.4 ? 0.6 : 0) + dark]; }
    if (d < 1 + bay(c.W) * 1.2) return ["grass", -0.8 + dark];
    const cx = Math.floor(px / 13), cy = Math.floor(py / 9), t = rnd(cx, cy, 26), tx = mod(px, 13) - 3 - Math.floor(t * 97) % 6, ty = mod(py, 9) - 2; if (!dark && t < 0.3 && ty >= 0 && ty < 4 && ((tx === 0 && ty < 4) || (tx === 2 && ty > 0) || (tx === -2 && ty > 1))) return ["grass", ty < 2 ? 1.6 : -0.7];
    if (!dark && t > 0.86 && tx >= 0 && tx < 2 && ty === 1) return [t > 0.93 ? "gold" : "snow", 1.5];
    return ["grass", 0.55 + (lump(px, py, 40, 27) > 0.62 ? 0.5 : 0) * (bay(c.W) > 0.5 ? 1 : 0) + dark]; };
  B.box(0, 0, 0, 92, BD, 30, { ...ST, top: "t5yard" }); B.box(-45, 0, 30, 2, BD, 1.4, SM); { const k = Math.round(BD / 7); for (let i = 0; i < k; i++) B.box(-45, -BD / 2 + 3 + i * 7, 31.4, 2, 4, 2.8, SM); }
  // its back wall, from tower to tower
  B.box(0, dp(-43.5), 30, 92, 6, 17, ST); B.box(0, dp(-43.5), 45, 93, 7.4, 1.4, SM); B.corbels(0, dp(-43.5), 47, [92, 6], SM); B.box(0, dp(-43.5), 49, 94, 9, 2, TR); B.merlons(0, dp(-43.5), 51, 94, 9, { ...SM, sides: "s", mh: 4.4 }); for (const x of [-20, 11, 43]) win(B, x, dp(-43.5) + 3, 33.5, 3, 9);
  if (gy >= 150) spots.sentry = [758, gy - 113, gy - 70]; spots.mason.push([...S.stand(B, -24, dp(6 + ms), 30), 1], [...S.stand(B, -11, dp(-22 + ms), 30), 1]);
  // a well, a young tree, and the masons' timber and dressed blocks
  { const w = B.at(37, dp(35), 30); w.ngon(0, 0, 0, 5, 4.6, 8, { ...TR, turn: 22.5, sw: 3, sh: 2.3, top: "t5hole5" }); for (const k of [-4, 4]) w.box(k, 0, 4, 1.1, 1.1, 9, { mat: "wood", top: "wood" }); w.box(0, 0, 11, 8, 0.9, 0.9, { mat: "wood", top: "wood", tone: -0.6 }); w.gable(0, 0, 13, 12, 8, 5, { ...RF, gmat: "wood" }); w.box(0.5, 0, 6.4, 1.8, 1.8, 2.2, { mat: "wood", top: "wood" }); w.box(0.5, 0, 8.6, 0.5, 0.5, 2.6, { mat: "plain", pal: "plaster" }); }
  MATS.t5hole5 = (c) => Math.hypot(c.u, c.v) < 3.6 ? ["t5hole", c.v < -1.5 ? 0 : -2] : ["t5trim", 0.4];
  { const t = B.at(23, dp(25), 30); t.cyl(0, 0, 0, 1.1, 8, { mat: "wood", r2: 0.8 }); for (const [x, y, z, r] of [[0, 0, 12, 5], [-3.4, 1, 10.5, 3.6], [3.4, 0.6, 11, 3.6], [0.4, 0.6, 16, 3.6]]) t.ball(x, y, z, r, r, r * 0.9, { noline: 1 }); }
  { const q = B.at(-33, dp(-20), 30, 12); q.box(0, 0, 0, 7, 6, 4.6, { mat: "planks", top: "planks", pw: 1.5 }); q.at(-0.6, -0.4, 4.6, 16).box(0, 0, 0, 5, 4.6, 3.8, { mat: "planks", top: "planks", pw: 1.3 }); q.box(6.8, 2, 0, 4.4, 4.4, 2.8, { mat: "plain", pal: "t5sett", top: "plain", tone: 0.6 }); q.box(7, 1, 2.8, 3.6, 3.6, 2.4, { mat: "plain", pal: "t5sett", top: "plain", tone: 1 }); }
  { const h = B.at(26, dp(2), 30, -30); h.box(0, 0, 0, 40, 22, 15, { ...ST }); h.box(0, 0, 14, 41.5, 23.5, 1.4, SM); h.gable(2.1, 0, 15.4, 44, 26, 20, { ...RF, gmat: "t5gab" }); const w = h.at(0, 0, 0, 90); win(w, 0, 20, 3, 5, 15); win(w, -6.5, 20, 2, 3, 9); win(w, 6.5, 20, 2, 3, 9); }
  const N = tower(S.at(759, gy - 106), 0, 0, { r: 12.5, h: 64, top: "flat", bands: [48], win: [[7, 37, 3, 9], [1, 37, 3, 9], [7, 14, 1.8, 8]] }); ban(N.at(0, 0, 0, 22.5), 0, 12.7 * 0.924, 14, 8.4, 31); if (low) spots.ballista.push(S.stand(N, 0, 0, 67));
  // the Raven Spire, the tallest of the old north range, and the wizards' turret
  const V = S.at(823, gy - 92); for (let i = 0; i < 8; i++) { const f = V.at(0, 0, 0, 22.5 + i * 45); for (const u of [-3, 3]) f.box(u, 11.4, 67, 1.5, 3, 3.4, SM); f.box(0, 13.6, 73, 11.6, 1.6, 1.4, SM); for (const u of [-3, 3]) f.box(u, 13.6, 74.4, 3, 1.6, 2.2, SM); } V.ngon(0, 0, 70.4, 15.6, 2.6, 8, { ...TR, turn: 22.5, top: "flags" }); if (far) spots.bow.push(S.stand(V, -1, 12.2, 73));
  tower(V, 0, 0, { r: 11, h: 98, rise: 50, cut: tier > 0 ? 0.62 - tier * 0.12 : 1, crock: 1, f: 1, bands: [76], win: [[0, 78, 4.6, 14, "violet"], [7, 78, 4.6, 14, "violet"], [1, 78, 4.6, 14, "violet"], [0, 54, 2.4, 9]] });
  const C = tower(S.at(792, gy - 100), 0, 0, { r: 8.4, h: 92, top: "flat", mer: [0], bands: [70], win: [[0, 73, 3, 11], [7, 73, 3, 11], [1, 73, 3, 11]] }); if (low) spots.wizard.push(S.stand(C, 0, 0, 95));


  // ---- THE KEEP ----
  const ky = gy + 98, up = Math.max(-12, Math.min(32, (gy + 69) / 0.9 - 236)), K = S.at(808, ky, 33), a = 20.5, q8 = [0, 1, 7];
  K.box(0, 0, 0, 2 * a + 6, 2 * a + 6, 9, { ...ST, pal: "t5deep" }); K.box(0, 0, 9, 2 * a, 2 * a, 91, { ...ST, sw: 7, sh: 4 });
  for (const z of [30, 86]) K.box(0, 0, z, 2 * a + 2, 2 * a + 2, 1.6, SM); K.corbels(0, 0, 97, [2 * a, 2 * a], SM); K.box(0, 0, 100, 2 * a + 4, 2 * a + 4, 2.8, { ...TR, top: "flags" }); K.box(0, 0, 102.8, 2 * a, 2 * a, 0.2, { mat: "flags", pal: "t5sett", top: "flags", tone: -0.7, noline: 1 }); K.merlons(0, 0, 103, 2 * a + 4, 2 * a + 4, { ...SM, sides: "sen", mh: 3.8 });
  win(K, -0.8, a, 35, 11.8, 48, "dusk"); for (const k of [-1, 1]) { ban(K, k * 10.3 - 0.8, a, 33.5, 7.6, 50); win(K, k * 9, a, 13, 3, 12); }
  // the door and its steps
  K.box(0, a + 1, 9, 11, 3, 17, { ...SM, feat: [{ on: "s", u: 0, v: 0, w: 7, h: 13, kind: "door", arch: "point", deep: 1.6, frame: 1 }] }); K.at(0, a + 1, 26, 90).gable(0, 0, 0, 4, 13, 8, { ...RF, gmat: "t5gabT", pal: "t5roof" }); for (let i = 0; i < 6; i++) K.box(0, a + 4 + i * 2, 0, 12 + i * 0.8, 2.1, 9 - i * 1.5, { ...SM, tone: -0.3 });
  const E = K.at(0, 0, 0, -90); win(E, -7.5, a, 35, 6, 38, "dusk"); win(E, 7.5, a, 35, 6, 38, "dusk"); win(E, -7.5, a, 13, 3, 12); win(E, 7.5, a, 13, 3, 12);
  for (const [x, y, h, r] of [[-a, a, 116, 36], [a, -a, 114, 34], [-a, -a, 106, 24]]) tower(K, x, y, { r: 5.2, h, rise: r, cut: tier > 1 && x < 0 && y > 0 ? 0.5 : tier > 2 ? 0.7 : 1, turn: 5, set: 0.6, bands: [30, 86, h - 16], win: [...q8.map((i) => [i, h - 13, 2.4, 9]), [0, 44, 1.4, 6], [0, 64, 1.4, 6]] });
  { const t = tower(K, a, a, { r: 6.4, h: 104, turn: 5, top: "flat", mer: [0], bands: [30, 82], win: [...q8.map((i) => [i, 86, 2.8, 10, "violet"]), [0, 44, 1.6, 7], [0, 62, 1.6, 7]] }); spots.wizard.push(S.stand(t, 0, 0, 107)); }
  // the upper storey stands back from the front, so there is a paved terrace behind the battlements
  const U = K.at(0, -7.5), UE = U.at(0, 0, 0, -90);
  U.box(0, 0, 103, 26, 26, 42, ST); U.box(0, 0, 143, 28, 28, 1.8, SM);
  for (const f of [U, UE]) { win(f, 0, 13, 109, 9, 28, "violet"); f.at(0, 12, 144.8, 90).gable(0, 0, 0, 3, 18, 17, { ...SM, pal: "t5stone", gmat: "cap" }); win(f, 0, 13.6, 145.4, 4, 9); finial(f, 0, 12, 161.5, 0.6); }
  for (const [x, y] of [[-13, 13], [13, 13], [13, -13], [-13, -13]]) pin(U, x, y, 103, 5, 43, 17);
  U.ngon(0, 0, 144.8, 10.6, 24, 8, { ...ST, turn: 5 }); for (const i of [0, 1, 7, 6]) win(U.at(0, 0, 0, 5 + i * 45), 0, 9.8, 151, 4.4, 15); U.ngon(0, 0, 168, 11.8, 1.6, 8, { ...SM, turn: 5 });
  spire(U, 0, 0, 169.6, 11, 60 + up, { turn: 5, cut: tier > 2 ? 0.42 : 1, crock: 1, f: 1.2 }); for (const i of [0, 7]) luc(U, 0, 0, 176, 8.6, 5 + i * 45); if (tier < 3 && gy >= 150) flags.push([...U.p(0, 0, 236 + up), "standard"]);
  spots.bow.push(S.stand(K, -9.5, a - 4, 103));
  // flying buttresses off its west side
  for (const [dy, h] of [[-4, 50], [-19, 54]]) { const F = S.at(780, ky + dy, 90); if (tier < 2 || dy < -9) flyer(F, 0, 0, 27, 82, 60); flyer(F, 0, 2, 27, 57, 38); pier(F, 0, 30, h); }

  // ---- the king's hall, south of it ----
  const H = S.at(806, gy + 192, -32), hl = 62, hd = 32;
  H.box(12, 0, 0, hl + 4, hd + 4, 6, { ...ST, pal: "t5deep" }); H.box(12, 0, 6, hl, hd, 36, ST); H.box(12, 0, 41, hl + 2, hd + 2, 1.6, SM); H.gable(13.6, 0, 42.6, hl + 3, hd + 5, 36, { ...RF, gmat: "t5gab" });
  { const w = H.at(12 - hl / 2, 0, 0, 90); win(w, 0, 0.1, 27, 13, 34, "dusk"); for (const k of [-1, 1]) { win(w, k * 11, 0.1, 12, 3.4, 16); pin(w, k * 17, 1, 0, 6, 50, 16); } w.box(0, 1.5, 0, 15, 5, 21, { ...SM, feat: [{ on: "s", u: 0, v: 2, w: 9, h: 15, kind: "door", arch: "point", deep: 2.4, frame: 1.4 }] }); w.at(0, 1.5, 21, 90).gable(0, 0, 0, 6, 17, 9, { ...RF, gmat: "t5gabT" }); for (let i = 0; i < 3; i++) w.box(0, 5 + i * 2.2, 0, 13 + i * 2, 2.4, 2.6 - i * 0.8, SM); finial(w, 0, -1, 80, 0.9); if (tier < 3 && gy < 150) flags.push([...w.p(0, -1, 86), "standard"]); basket(w, -13, 9, 0, 9); basket(w, 13, 9, 0, 9); }
  for (let i = 0; i < 4; i++) { const x = -7 + i * 14; win(H, x + 1, hd / 2, 11, 6, 26); pin(H, x - 6, hd / 2 + 1.6, 0, 4.4, 44, 11); const d = H.at(x + 1, hd / 2 - 7, 50); d.box(0, 0, 0, 6, 8, 9, ST); d.at(0, 0, 9, 90).gable(0, 0, 0, 10, 8, 7, { ...RF, gmat: "t5gabT" }); win(d, 0, 4, 1.4, 3.4, 9, "violet"); }

  // the south bastion and its turret, with a battery wall between
  const Q = S.at(752, gy + 260), T2 = S.at(790, gy + 272); const W2 = S.at(772, gy + 264, 14); W2.box(0, 0, 0, 34, 10, 32, ST); W2.corbels(0, 0, 30, [28, 10], SM); W2.box(0, 0, 32, 34, 12, 2, TR); W2.merlons(0, 0, 34, 34, 12, { ...SM, sides: "s" }); win(W2, 0, 5, 12, 2, 9);
  tower(Q, 0, 0, { r: 12, h: 44, top: "flat", win: [[1, 28, 2.6, 9], [7, 28, 2.6, 9]] }); ban(Q.at(0, 0, 0, 22.5), 0, 12.2 * 0.924, 12, 8, 27); tower(T2, 0, 0, { r: 7.6, h: 54, top: "flat", mer: [0], bands: [36], win: [[0, 38, 2.8, 10, "violet"], [7, 38, 2.8, 10, "violet"], [1, 38, 2.8, 10, "violet"], [0, 20, 1.8, 8]] });
  if (!low) { spots.ballista.push(S.stand(Q, 0, 0, 47)); spots.wizard.push(S.stand(T2, 0, 0, 57)); spots.bow.push(S.stand(W2, 0, -0.5, 34)); } else if (!far) spots.bow.push(S.stand(Q, 0, 0, 47));

  // ---- the crag, the wood and the beacon towers ----
  const sea = (y) => inSea(735, y, 4), mounds = [], G7 = sprites(), beacon = (y, k) => { mounds.push([806, y, 46, 26, 15, k]); const fl = k % 3 === 1, hh = (fl ? 50 : 58) + rnd(k, 5) * 26, T = tower(S.at(806 + (k & 1) * 8, y), 0, 0, { r: 9 + (k & 1) * 1.5, h: hh, top: fl ? "flat" : "", mer: [0], rise: 34 + rnd(k, 6) * 12, bands: [44], win: [[0, 46, 3.2, 9], [7, 46, 3.2, 9], [1, 46, 3.2, 9], [0, 24, 1.8, 8]] }); if (fl) basket(T, 0, 0, hh + 3, 6); return T; };
  for (let k = 0, y = gy - 222; y > ya - 60; y -= 132, k++) beacon(y, k); for (let k = 0, y = gy + 392; y < yb + 120; y += 132, k++) beacon(y, k + 7);
  mounds.push([814, ky - 6, 42, 30, 9, 40], [800, gy - 118, 50, 14, 10, 41]);
  // stepping stones from the keep's steps to the hall's door
  { const P = [[790, ky + 24], [776, ky + 36], [768, gy + 158], [764, gy + 186], [774, gy + 206]]; let k = 0; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = Math.round(Math.hypot(c - a, (d - b) * 1.6) / 5.4); for (let q = 0; q < n; q++) for (const e of [-1, 1]) { k++; if (rnd(k, 3, 61) < 0.16) continue; const t = q / n, L = Math.hypot(c - a, d - b), x = a + (c - a) * t - ((d - b) / L) * e * 3.2 + (rnd(k, 1, 61) - 0.5) * 1.6, y = b + (d - b) * t + ((c - a) / L) * e * 1.6 + (rnd(k, 2, 61) - 0.5) * 1.2; if (inRiver(x, y, 5)) continue; S.at(x, y, (rnd(k, 5, 61) - 0.5) * 24).box(0, 0, 0, 4 + rnd(k, 6, 61) * 1.8, 5.5 + rnd(k, 7, 61) * 2, 0.35, { ...SM, pal: "t5rock", tone: rnd(k, 8, 61) < 0.3 ? -0.9 : 0, notuft: 1, noshadow: 1, noline: 1 }); } } }
  // on a coast the wood stands on a black headland, so the sea breaks on rock
  { let s0 = null, s1 = null; for (let y = ya - 20; y <= yb + 20; y += 2) if (sea(Math.min(y, 555))) { s0 = s0 ?? y; s1 = y; } if (s0 !== null) S.field(733, s0 - 12, 850, s1 + 10, (x, y) => { if (!sea(Math.min(y, 555)) && y < s0 - 6 + (x - 736) * 0.1) return null; const e = 736 + lump(y * 1.6, 5, 11, 36) * 9, d = x - e; if (d < 0) return null; return Math.min(7, 1.6 + Math.floor(d / 3 + lump(x * 3, y * 4, 5, 37) * 1.4) * 2.2) + lump(x * 2, y * 4, 7, 34); }, { mat: "t5rock", max: 9, notuft: 1 }); }
  // pines and a few oaks close round it, never west of the edge
  const inB = (x, y) => (y > gy - 128 && y < gy + 48) || (y > gy + 20 && y < ky + 26 && x > 742) || (y > gy + 40 && y < gy + 334 && !(y > gy + 268 && x > 803 + rnd(Math.floor(y / 9), 3, 9) * 10));
  for (let j = Math.floor((ya - 60) / 13); j <= Math.ceil((yb + 90) / 13); j++) for (let i = 0; i < 6; i++) { const h = (n) => rnd(i, j, n + 500), x = 752 + i * 18 + (j & 1) * 9 + (h(1) - 0.5) * 8, y = j * 13 + (h(2) - 0.5) * 8 + mod(gy, 13), dg = y - gy; if (inB(x, y) || h(5) < 0.2) continue; const near = mounds.some((m) => m[4] > 12 && Math.abs(y - m[1]) < 40 && y > m[1] - 14 && Math.abs(x - m[0]) < 26); if (near && x < 830) continue; if (dg > -150 && dg < -128) continue; const im = x > 790 && h(3) < 0.3 ? G7.oakA[Math.floor(h(4) * 3)] : G7.pine[Math.floor(h(4) * 4)]; if (!im || x - im.width / 4 < (sea(y) ? 742 : 737) || inRiver(x, y, 6)) continue; S.sprite(im, x, y); }
  for (const [i, x, y] of [[2, 744, gy + 280], [3, 768, ky + 50], [2, 832, gy + 246]]) if (G7.small[i] && y > gy && !inRiver(x, y, 9) && !sea(y)) S.sprite(G7.small[i], x, y);
  for (const [cx, cy, rx, ry, h, k] of mounds) S.field(cx - rx * 1.3, cy - ry * 1.3, Math.min(850, cx + rx * 1.3), cy + ry * 1.3, (x, y) => { if (x < 739) return null; const d = Math.hypot((x - cx) / rx, (y - cy) / ry) + (lump(x * 2 + k * 90, y * 3, 14, 33) - 0.5) * 0.4, v = (1 - d) * h * 1.5; if (v < 0.6) return null; const st = 4.6, f = v / st, n = Math.floor(f), r = f - n; return Math.min(h, (n + Math.min(1, r * 3.2)) * st) + lump(x * 2, y * 4, 7, 34) * 1.2; }, { mat: "t5rock", max: h + 3, pal: "t5rock" });

  // ---- the siege's marks ----
  const burn = [];
  if (tier) H.gable(13.6, 0, 42.6, hl + 1.4, hd + 2.6, 34.4, { mat: "t5raft", gmat: "t5raft", pal: "wood", whole: 1, noshadow: 1 });
  if (tier) { bt(G, 27, 2, 57, 6); bt(G, 12.5, 2, 52, 4); bt(K, a + 2, -8, 106, 6); bt(H, 20, 12, 62, 7); bt(Q, -9, 9, 49, 6); bt(N, -11, 8, 70, 6); bt(B, -45, dp(20), 34, 5); }
  if (tier > 1) { bt(H, 2, 13, 60, 9); bt(H, 12, 6, 74, 6); bt(H, 38, 16, 40, 8); bt(K, a, -a + 12, 60, 8); bt(K, -a + 7, a + 2, 103, 6); bt(G, -27, 2, 60, 6); bt(G, 26, 6, 30, 6); bt(C, -7, 8, 78, 6); bt(T2, 6, 7, 53, 5); burn.push(H.p(4, 10, 58), B.p(28, dp(6), 52)); }
  if (tier > 2) { bt(U, 14, 13, 143, 9); bt(U, -13, 13, 150, 8); bt(K, 16, a, 40, 8); bt(K, a, 10, 86, 9); bt(H, 26, 8, 70, 9); bt(H, -17, 0, 72, 8); bt(G, 4, 1, 50, 6); bt(G, 24, 4, 46, 7); bt(N, 9, 10, 50, 8); bt(Q, 9, 9, 30, 7); burn.push(U.p(4, 14, 140)); }

  // ---- light on the stone ----
  const stamps = (c) => {
    const cv = c.canvas, x0 = 640, k = cv.getContext("2d"), im = k.getImageData(0, 0, cv.width, cv.height), d = im.data, src = new Uint8ClampedArray(d), COL = { gold: [255, 176, 70], violet: [150, 70, 255], dusk: [214, 90, 220], blue: [70, 150, 255] };
    for (const [bx, by, s, l] of [...LIGHTS, ...fires.map((f) => [f[0], f[1], 9, "blue"])]) { const R = (s * 0.9 + 4) * 2, px = Math.round((bx - x0) * 2), py = Math.round((by - ya) * 2), q = COL[l]; for (let j = Math.max(0, py - R | 0); j <= Math.min(cv.height - 1, py + R); j++) for (let i = Math.max(0, px - R | 0); i <= Math.min(cv.width - 1, px + R); i++) { const m = (j * cv.width + i) * 4; if (!d[m + 3]) continue; const r = 1 - Math.hypot(i - px, (j - py) * 0.8) / R; if (r <= 0) continue; const lv = Math.floor(r * 4 + bay([i, j]) * 0.45) / 4 * 0.3; if (lv <= 0) continue; if (src[m] + src[m + 1] + src[m + 2] < 90) continue; for (let n = 0; n < 3; n++) d[m + n] = Math.min(255, d[m + n] + q[n] * lv * 0.5); } }
    for (const [bx, by] of burn) { const R = 26, px = Math.round((bx - x0) * 2), py = Math.round((by - ya) * 2) - 8; for (let j = Math.max(0, py - R); j < Math.min(cv.height, py + R); j++) for (let i = Math.max(0, px - R); i < Math.min(cv.width, px + R); i++) { const m = (j * cv.width + i) * 4, r = 1 - Math.hypot(i - px, (j - py) * 0.8) / R + (lump(i, j, 7, 12) - 0.5) * 0.5; if (!d[m + 3] || r <= 0) continue; const f = r > 0.45 ? 0.5 : r > 0.2 ? 0.7 : 0.86; for (let n = 0; n < 3; n++) d[m + n] *= f; } }
    for (let j = 0; j < cv.height; j++) { const y = ya + j / 2; if (y > 40 && inSea(735, Math.min(y, 555), 6)) { let i = 180; while (i < 240 && !src[(j * cv.width + i) * 4 + 3]) i++; if (i >= 240) continue; const n = 2 + Math.floor(lump(j, 3, 5, 38) * 5); for (let q = 1; q <= n; q++) { if (q > 2 && rnd(j >> 1, q, 39) < 0.35) continue; const m = (j * cv.width + i - q) * 4, f = q < 3 ? [240, 252, 250] : [140, 218, 212]; d[m] = f[0]; d[m + 1] = f[1]; d[m + 2] = f[2]; d[m + 3] = 255; } } }
    k.putImageData(im, 0, 0);
    if (tier < 2) for (const [x, y, f] of perch) raven(c, x - 1, y - 2.5, 2, f);
  };
  { const g = U; perch.push([...g.p(-13, 13, 164.5), 1], [...G.p(9, 0.5, 51.6), 0], [...H.p(16, 0, 78.6), 1], [...H.p(20, 0, 78.6), 0], [...N.p(-13, 4, 71), 0]); }
  const over = (ctx, time) => { if (tier < 2) for (let i = 0; i < 3; i++) { const t = time * (0.42 + i * 0.05) + i * 2.4, p = U.p(0, 0, 196 + i * 9), x = p[0] - 4 + Math.cos(t) * (26 + i * 7), y = p[1] + Math.sin(t) * 9; if (Math.sin(t) < -0.2 && Math.abs(x - p[0]) < 9) continue; raven(ctx, x - 2.7, y, Math.floor(time * 6 + i * 1.7) % 4 < 2 ? 0 : 1, Math.sin(t) > 0); }
    const F = fireFrames(); fires.forEach(([x, y], i) => ctx.drawImage(F[Math.floor(time * 10 + i * 2.3) % 6], Math.round((x - 3.5) * 2) / 2, Math.round((y - 9.5) * 2) / 2, 7, 11)); };
  return { flags, torches: [], windows: [], burn, perches: [], stamps, over, spots };
};
export const { drawCastleGround, drawCastle, drawCastleWorks, bakeCastleRun, resetWorksBakes, resetCastleBakes, piece, blockEdges, finishStone, bakeMs } = makeCastle3({ pitch: 26, plan });
