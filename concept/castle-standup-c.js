// Castle "stand it up", option C: TWO-STAGE TOWERS (owner round, 2026-11-30; brief art/briefs/castle-standup.md).
// Every tower is a broad square BASE (as high as its stretch of wall: 18) and a slimmer square TURRET
// rising out of it (24-28 more), crowned by a red hip roof or an open crenellated fighting top.
// The camera is the halls' camera: we look north and down, a point z high is drawn z UP the board,
// no sideways lean; tops are squashed, we see south faces only. Walls are low (11): a north-south
// wall shows its top, the little merlons' south faces, and where a tower stands over it, the tower.
// The gate: a gate block as high as the tower bases (18) with the keep standing on its deck (stage two),
// and a low gate porch stepping out toward the road whose mouth is drawn as a narrow turned face
// (a slight yaw cheat, about 8 units, for the gate ONLY; nothing else shows a west face).
import { drawCastleGround } from "/src/render/castle.js";

const INK = "#3a3040", JOINT = "#857d6e";
const STONE = "#aca494", TOP = "#cbc3ae", TOPL = "#ddd5be", SHADE = "#8e8676", DEEP = "#6c6456";
const ROOF = "#a8505c", ROOFL = "#c8707a", ROOFD = "#7c3a4c", ROOFK = "#5e2c3c";
const WOOD = "#7a5334", WOODL = "#9a6c44", SLIT = "#2a2230", GLOW = "#f0c860", FLAME = "#ffb040", FLAMEH = "#fff0a0";
const WALL_H = 11, BASE_H = 18, GATE_H = 18;

const snap = (v) => Math.round(v * 2) / 2;
const hash = (a, b = 0, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };

let cx;
const R = (x, y, w, h, c) => {
  const x0 = snap(x), y0 = snap(y), x1 = snap(x + w), y1 = snap(y + h);
  if (x1 <= x0 || y1 <= y0) return;
  cx.fillStyle = c; cx.fillRect(x0, y0, x1 - x0, y1 - y0);
};
const line = (x0, y0, x1, y1, c) => { // one-pixel (0.5 unit) stepped line
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 || 1;
  for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 0.5, 0.5, c);
};

// coursed stone: rows of COURSE high from the bottom up, blocks 4..7 wide offset per row, lit left, shaded right
const stone = (x, y, w, h, seed, o = {}) => {
  const base = o.base || STONE, dark = o.dark || SHADE, light = o.light || TOPL, course = o.course || 3;
  R(x, y, w, h, mix(base, JOINT, 0.55));
  const rows = Math.ceil(h / course);
  for (let r = 0; r < rows; r++) {
    const yb = y + h - r * course, yt = Math.max(y, yb - course);
    let bx = x - (hash(seed, r) * 6 | 0);
    let k = 0;
    while (bx < x + w) {
      const bw = 4 + (hash(seed, r, k + 9) * 3.5 | 0);
      const x0 = Math.max(x, bx), x1 = Math.min(x + w, bx + bw);
      if (x1 > x0) {
        const t = ((x0 + x1) / 2 - x) / w, v = hash(seed, r, k) - 0.5;
        let c = mix(base, light, Math.max(0, 0.22 - t * 0.5));           // lit left
        c = mix(c, dark, Math.max(0, (t - 0.45) * (o.shade ?? 0.9)));    // shaded right
        c = mix(c, v > 0 ? light : dark, Math.abs(v) * 0.32);
        if (o.fade) c = mix(c, dark, o.fade * (1 - (yt - y) / h) * 0);
        R(x0, yt, x1 - x0 - 0.5, yb - yt - 0.5, c);
      }
      bx += bw; k++;
    }
  }
};
const flags = (x, y, w, h, seed) => stone(x, y, w, h, seed, { base: TOP, dark: STONE, light: TOPL, shade: 0.5 });
const frame = (x, y, w, h, c = INK) => { R(x, y, w, 0.5, c); R(x, y + h - 0.5, w, 0.5, c); R(x, y, 0.5, h, c); R(x + w - 0.5, y, 0.5, h, c); };
const slit = (x, y, w = 1.5, h = 5, lit = false) => {
  R(x - 0.5, y - 0.5, w + 1, h + 1, mix(STONE, TOPL, 0.5));
  R(x, y, w, h, lit ? GLOW : SLIT);
  if (lit) R(x, y + h - 1, w, 1, "#c89040");
};
const moss = (x, y, w, seed) => { for (let i = 0; i < w * 2; i++) if (hash(seed, i) > 0.45) R(x + i * 0.5, y - (hash(seed, i, 3) * 2 | 0) * 0.5, 0.5, 0.5 + (hash(seed, i, 4) > 0.6 ? 0.5 : 0), hash(seed, i, 5) > 0.5 ? "#6e8a44" : "#56723c"); };

// a merlon: lit cap, south face
const merlon = (x, y, c = STONE) => { R(x - 0.5, y - 1.5, 4, 4, INK); R(x, y - 1, 3, 1, TOPL); R(x, y, 3, 2.5, mix(c, SHADE, 0.15)); R(x + 2, y, 1, 2.5, mix(c, SHADE, 0.5)); };
const merlonRow = (x0, x1, y, seed) => { for (let x = x0 + 1; x + 3 <= x1 - 0.5; x += 6) merlon(x, y); };
const merlonCol = (x, y0, y1) => { for (let y = y0 + 1; y + 3 <= y1; y += 6) merlon(x, y); };

// a hip roof seen from the south: rows narrowing to the ridge, lit west slope, dark east slope
const roof = (x0, x1, yEave, hgt, seed) => {
  const w = x1 - x0, mid = (x0 + x1) / 2;
  const rows = Math.round(hgt * 2);
  for (let r = 0; r < rows; r++) {
    const f = r / rows, hw = (w / 2 + 1.5) * (1 - f * 0.88) + 0.5;
    const y = yEave - r * 0.5 - 0.5;
    const L = mid - hw, Rr = mid + hw, band = ((r / 4) | 0) % 2;
    // ink edge
    R(L - 0.5, y, 0.5, 0.5, INK); R(Rr, y, 0.5, 0.5, INK);
    for (let x = L; x < Rr; x += 0.5) {
      const t = (x - L) / (Rr - L);
      let c = t < 0.3 ? ROOFL : t > 0.62 ? ROOFD : ROOF;
      if (band && t > 0.05 && t < 0.95) c = mix(c, ROOFK, 0.25);
      if (r % 4 === 0) c = mix(c, ROOFK, 0.4);
      if (((Math.floor((x - L) / 3) + (r >> 2)) % 2) === 0 && r % 4 === 1) c = mix(c, TOPL, 0.1);
      R(x, y, 0.5, 0.5, c);
    }
  }
  R(mid - 1.5, yEave - rows * 0.5 - 0.5, 3, 0.5, INK);
  R(mid - 0.5, yEave - rows * 0.5 - 3, 1, 3, INK);        // finial
  R(mid, yEave - rows * 0.5 - 3, 0.5, 2.5, "#d8b34a");
  R(x0 - 1.5, yEave - 0.5, w + 3, 0.5, INK);               // eave line
  R(x0 - 1, yEave, w + 2, 1.5, ROOFD);                     // eave shadow on the turret face
};
const pennant = (x, y, time, k, col = "#3a5474") => {
  R(x, y - 12, 0.5, 12, INK); R(x - 0.5, y - 12, 1.5, 0.5, "#d8b34a");
  for (let i = 0; i < 7; i++) {
    const w = snap(Math.sin(time * 6 - i * 0.8 + k) * (0.4 + i * 0.12));
    R(x + 0.5 + i, y - 11.5 + w, 1, Math.max(1, 3.5 - i * 0.4), i === 0 ? INK : col);
  }
};
const flame = (x, y, time, k) => {
  const f = (Math.sin(time * 14 + k) > 0 ? 1 : 0);
  R(x - 0.5, y, 1.5, 1.5, "#5a3a28");
  R(x - 0.5, y - 2 - f * 0.5, 1.5, 2, FLAME); R(x, y - 3 - f * 0.5, 0.5, 1.5, FLAMEH);
};

// ---- a two-stage tower ------------------------------------------------------------------------
// S: ground y of the base's south edge. open: crenellated top (crew); else a roof.
const tower = (S, o) => {
  const { seed, open, time } = o;
  const bx0 = 738, bx1 = 778, tx0 = 747, tx1 = 770;
  const Hb = BASE_H, Ht = o.Ht ?? 26, off = 7, tdep = 10;
  const baseTop = S - Hb, tFoot = baseTop - off, tTop = tFoot - Ht;       // turret's foot / top (south edges)
  // the base's top plane (deck)
  flags(bx0, baseTop - 15, bx1 - bx0, 15, seed + 1);
  R(bx0, baseTop - 15, bx1 - bx0, 0.5, INK);
  R(bx0 - 0.5, baseTop - 15, 0.5, 15, INK); R(bx1, baseTop - 15, 0.5, 15, INK);
  // base south face (mostly hidden by the wall in front; the proud west part shows whole)
  stone(bx0, baseTop, bx1 - bx0, Hb, seed + 2, { shade: 1.1 });
  R(bx0, baseTop, bx1 - bx0, 1, TOPL);                                     // string course under the parapet
  R(bx0, baseTop + 1, bx1 - bx0, 0.5, SHADE);
  R(bx0, S - 2, bx1 - bx0, 2, SHADE);                                       // plinth
  R(bx0, S - 2, bx1 - bx0, 0.5, mix(STONE, TOPL, 0.4));
  R(bx0 - 0.5, baseTop - 0.5, 0.5, Hb + 0.5, INK); R(bx1, baseTop - 0.5, 0.5, Hb + 0.5, INK); R(bx0 - 0.5, S, bx1 - bx0 + 1, 0.5, INK);
  // a door in the base's proud west end and a slit
  R(bx0 + 2, S - 8, 5, 8, INK); R(bx0 + 2.5, S - 7.5, 4, 7.5, WOOD); R(bx0 + 3, S - 7, 1, 7, WOODL);
  R(bx0 + 2.5, S - 7.5, 4, 0.5, "#6a4428");
  slit(bx0 + 10, baseTop + 4, 1.5, 5);
  moss(bx0 + 1, S - 2, 14, seed);
  // front parapet of the base deck, side columns
  merlonRow(bx0, bx1, baseTop - 3.5, seed);
  merlonCol(bx0 + 0.5, baseTop - 15, baseTop - 4); merlonCol(bx1 - 3.5, baseTop - 15, baseTop - 4);
  // turret's shadow falls down and to the right over the deck
  cx.fillStyle = "rgba(40,28,52,0.26)";
  cx.beginPath(); cx.moveTo(snap(tx1), snap(tTop)); cx.lineTo(snap(tx1 + 8), snap(tTop + 6)); cx.lineTo(snap(tx1 + 8), snap(tFoot + 3)); cx.lineTo(snap(tx1), snap(tFoot)); cx.fill();
  // turret
  stone(tx0, tTop, tx1 - tx0, Ht, seed + 3, { base: STONE, shade: 1.25 });
  R(tx0, tFoot - 2, tx1 - tx0, 2, SHADE); R(tx0, tFoot - 2, tx1 - tx0, 0.5, TOPL);   // footing
  R(tx0 - 0.5, tTop, 0.5, Ht + 0.5, INK); R(tx1, tTop, 0.5, Ht + 0.5, INK); R(tx0 - 0.5, tFoot, tx1 - tx0 + 1, 0.5, INK);
  R(tx0 + 0.5, tTop + 1, 0.5, Ht - 3, mix(STONE, TOPL, 0.5));               // lit corner
  const wy = tTop + (open ? 8 : 6);
  slit((tx0 + tx1) / 2 - 1, wy + 7 + (hash(seed, 1) > 0.5 ? 3 : 0), 1.5, 5, true);
  slit(tx0 + 4, wy, 1.5, 5); slit(tx1 - 5.5, wy, 1.5, 5);
  R(tx0, tTop + Ht * 0.55, tx1 - tx0, 1, TOPL); R(tx0, tTop + Ht * 0.55 + 1, tx1 - tx0, 0.5, SHADE);
  if (open) {
    // the fighting top: floor strip behind, back merlons, front merlons with crenels, corbel course
    R(tx0 - 1.5, tTop - 1, tx1 - tx0 + 3, 1.5, TOPL); R(tx0 - 1.5, tTop + 0.5, tx1 - tx0 + 3, 1, SHADE);
    R(tx0 - 2, tTop - 1.5, tx1 - tx0 + 4, 0.5, INK);
    const fl = tTop - 1.5 - tdep;
    R(tx0 - 1.5, fl, tx1 - tx0 + 3, tdep, TOP); R(tx0 - 1.5, fl + 0.5, tx1 - tx0 + 3, 0.5, TOPL);
    for (let y = fl + 3; y < tTop - 2; y += 3) R(tx0 - 1.5, y, tx1 - tx0 + 3, 0.5, mix(TOP, JOINT, 0.35));
    R(tx0 - 2, fl - 0.5, 0.5, tdep + 0.5, INK); R(tx1 + 1.5, fl - 0.5, 0.5, tdep + 0.5, INK);
    merlonRow(tx0 - 1.5, tx1 + 1.5, fl - 2, seed + 7);                       // back row
    merlonRow(tx0 - 1.5, tx1 + 1.5, tTop - 4.5, seed + 8);                   // front row
    R(tx1 - 5, fl + 1.5, 5, 4, "#d8c9a0"); R(tx1 - 5, fl + 1.5, 5, 0.5, INK); R(tx1 - 4, fl + 2.5, 3, 2.5, WOOD); // trapdoor
    if (o.pennant) pennant(tx0 + 4, fl + 1, time, o.k);
  } else {
    roof(tx0 - 0.5, tx1 + 0.5, tTop - 0.5, 19, seed);
    if (o.pennant) pennant((tx0 + tx1) / 2 + 0.5, tTop - 19 - 3, time, o.k, "#a8505c");
  }
  return { deck: [Math.round((tx0 + tx1) / 2), tTop - 4.5], tTop };
};

// ---- the curtain ----------------------------------------------------------------------------------
const wall = (ya, yb, seed, xmin = 0) => {
  const t0 = ya - WALL_H, t1 = yb - WALL_H;
  if (t1 <= t0) return;
  ctx_clip(xmin);
  flags(744, t0, 96, t1 - t0, seed);
  R(743.5, t0, 0.5, t1 - t0, INK);
  R(750, t0, 0.5, t1 - t0, mix(TOP, JOINT, 0.5));                           // the parapet's inner edge
  R(826, t0, 0.5, t1 - t0, mix(TOP, JOINT, 0.5));
  R(744, t0, 0.5, t1 - t0, TOPL);
  merlonCol(745, t0, t1); merlonCol(830, t0, t1);
  // a thin shaded lip at the foot of the wall on the grass side
  R(742, t0, 1.5, t1 - t0, "rgba(40,50,30,0.35)");
  R(744, t1, 96, 0.5, INK);
  cx.restore();
  for (let y = t0 + 6; y < t1 - 3; y += 11 + (hash(seed, y) * 6 | 0)) { R(762 + hash(seed, y, 2) * 50, y, 1, 0.5, "#6e8a44"); }
};

const ctx_clip = (xmin) => { cx.save(); cx.beginPath(); cx.rect(xmin, -50, 900, 700); cx.clip(); };
// the wall's south face where a tower's base needs it: a stretch's south end against the next tower is covered by it
export const paint = (ctx, info) => {
  cx = ctx;
  const { gy, drums, time } = info;
  // ground: repaint what the baked castle sits on, then grass over the leaning old faces
  drawCastleGround(ctx, time, 100);
  // grass over the old leaning faces: each row takes the colour of the grass at x 722, with the game's own speckle
  const sc = ctx.getTransform().a, img = ctx.getImageData(Math.round(722 * sc), 0, 1, Math.round(info.H * sc)).data;
  let gr = [0, 0, 0], gn = 0;
  for (let i = 0; i < img.length; i += 4) if (img[i + 1] > img[i] + 25 && img[i + 1] > img[i + 2] + 40 && img[i + 1] > 140) { gr[0] += img[i]; gr[1] += img[i + 1]; gr[2] += img[i + 2]; gn++; }
  const gc = hex(gr.map((v) => v / Math.max(1, gn)));
  R(724, 0, 22, info.H, gc);
  for (let k = 0; k < 900; k++) R(724 + hash(k, 1) * 22, hash(k, 2) * info.H, 0.5, 0.5, hash(k, 3) > 0.5 ? mix(gc, "#ffffff", 0.09) : mix(gc, "#000000", 0.1));

  const GT_N = gy + info.GATE_TOWER_N + 26.5, GT_S = gy + info.GATE_TOWER_S + 26.5;   // gate towers' south ground edges
  const towers = [];
  for (const f of drums) towers.push({ S: f + 26.5, kind: "drum", f });
  towers.push({ S: GT_N, kind: "gate", f: gy + info.GATE_TOWER_N, n: true }, { S: GT_S, kind: "gate", f: gy + info.GATE_TOWER_S });
  towers.sort((a, b) => a.S - b.S);
  const deckSpots = {};
  const ndrum = [...drums].sort((a, b) => Math.abs(a - gy) - Math.abs(b - gy));
  wall(-40, towers[0].S - 18, 99);
  towers.forEach((t, i) => {
    if (!(t.kind === "gate" && !t.n)) wall(t.S - 18, t.S, i * 5 + 1, 778);
    if (t.kind === "gate" && !t.n) gateBlock(gy, time);
    const open = t.kind === "gate" || ndrum.indexOf(t.f) % 2 === 0;
    const res = tower(t.S, { seed: i * 31 + 7, open, time, k: i, pennant: t.kind === "gate" ? true : hash(i, 5) > 0.4, Ht: t.kind === "gate" ? 34 : 30 });
    deckSpots[t.f] = res.deck;
    const next = towers[i + 1];
    if (t.n) return;                                          // the gate block follows
    wall(t.S, next ? next.S - 18 : info.H + 14, i * 13 + 3);
  });
  paint.spots = deckSpots;
};

// ---- the gate block, its keep and the porch --------------------------------------------------------------
const gateBlock = (gy, time) => {
  const Y0 = gy - 40, Y1 = gy + 56, H = GATE_H;
  const t0 = Y0 - H, t1 = Y1 - H;
  // deck
  flags(738, t0, 102, t1 - t0, 211);
  R(737.5, t0, 0.5, t1 - t0, INK);
  merlonCol(834, t0, t1 - 1);
  R(738, t0, 0.5, t1 - t0, TOPL);
  merlonCol(739.5, t0, t1 - 1); merlonCol(822, t0, t1 - 1);
  // murder holes and a windlass on the deck, west of the keep
  for (let k = 0; k < 3; k++) R(752, gy - 28 - H + k * 9, 5, 3, SLIT);
  R(762, gy - 10 - H, 12, 3, WOOD); R(762, gy - 10 - H, 12, 0.5, WOODL); R(759, gy - 12 - H, 3, 7, INK); R(759.5, gy - 11.5 - H, 2, 6, WOOD);
  // the porch: a low stone hood stepping out toward the road, its mouth drawn on a narrow turned face
  const px0 = 727, px1 = 738, PH = 12;
  const py0 = gy - 27, py1 = gy + 27;
  // porch roof (flags) and its far edges
  flags(px0 + 6, py0 - PH, px1 - px0 - 6, py1 - py0, 215);
  R(px0 + 5.5, py0 - PH, 0.5, py1 - py0, INK); R(px0 + 6, py0 - PH - 0.5, px1 - px0 - 6, 0.5, INK);
  // turned west face (the mouth), x px0..px0+6.5, from the lintel line to the foot
  stone(px0 - 0.5, py0 - PH + 3, 7, py1 - py0 - 3 + PH - PH, 217, { base: mix(STONE, TOPL, 0.35), light: TOPL, dark: STONE, shade: 0.4 });
  // opening
  const oy0 = gy - 19, oy1 = gy + 19;
  R(px0 + 0.5, oy0 - 1, 6, oy1 - oy0 + 2, INK);
  R(px0 + 1.5, oy0, 4.5, oy1 - oy0, "#161018");
  R(px0 + 1.5, oy0, 0.5, oy1 - oy0, "#2a2030");
  // the passage floor, torchlit north wall, dirt of the road
  R(px0 + 2, gy - 2, 4, 4, "#2a2028");
  // portcullis: lattice, raised a third, teeth at the foot
  for (let y = oy0 + 1; y < oy1; y += 3) R(px0 + 1.5, y, 4.5, 0.5, "#5a5058");
  for (let x = px0 + 2; x < px0 + 6; x += 1.5) R(x, oy0, 0.5, oy1 - oy0, "#6a6068");
  // portcullis slot lintel above the opening (the stone of the hood's lip)
  R(px0 - 0.5, oy0 - 3, 7, 2, TOPL); R(px0 - 0.5, oy0 - 1, 7, 0.5, SHADE);
  R(px0 - 0.5, oy1 + 1, 7, 1.5, TOPL);
  // torches on the jambs, north and south of the mouth
  for (const ty of [oy0 - 6, oy1 + 7]) {
    R(px0 + 1, ty, 0.5, 4, WOOD); flame(px0 + 1.5, ty - 0.5, time, ty);
    cx.fillStyle = "rgba(255,170,60,0.16)"; cx.beginPath(); cx.ellipse(px0 + 1.5, ty - 2, 8, 6, 0, 0, 7); cx.fill();
  }
  R(px0 - 1, py0 - PH + 3, 0.5, 0.5, INK);
  // porch outline
  R(px0 - 1, oy0 - 3.5, 0.5, oy1 - oy0 + 6, INK);
  // the gate block's south end is covered by the south gate tower painted after it.
  // ---- the keep: stage two of the gatehouse, standing on the deck east of the gate towers' turrets
  const kx0 = 784, kx1 = 818, kS = gy + 10 - H, kH = 60, kTop = kS - kH;
  cx.fillStyle = "rgba(40,28,52,0.24)"; cx.beginPath(); cx.moveTo(kx1, kTop + 4); cx.lineTo(kx1 + 8, kTop + 10); cx.lineTo(kx1 + 8, kS + 4); cx.lineTo(kx1, kS); cx.fill();
  R(kx0 - 1.5, kS - 1, kx1 - kx0 + 3, 2.5, SHADE);
  stone(kx0, kTop, kx1 - kx0, kH, 223, { shade: 1.25 });
  R(kx0 - 0.5, kTop, 0.5, kH + 0.5, INK); R(kx1, kTop, 0.5, kH + 0.5, INK); R(kx0 - 0.5, kS, kx1 - kx0 + 1, 0.5, INK);
  R(kx0 + 0.5, kTop + 1, 0.5, kH - 2, mix(STONE, TOPL, 0.5));
  R(kx0, kS - 3, kx1 - kx0, 3, SHADE); R(kx0, kS - 3, kx1 - kx0, 0.5, TOPL);
  for (const yy of [kTop + 17, kTop + 34]) { R(kx0, yy, kx1 - kx0, 1, TOPL); R(kx0, yy + 1, kx1 - kx0, 0.5, SHADE); }
  // crown banners hanging down the face, lit slits
  for (const bx of [kx0 + 6, kx1 - 12]) { R(bx - 0.5, kTop + 20, 7, 15, INK); R(bx, kTop + 20.5, 6, 13, "#3a5474"); R(bx, kTop + 20.5, 1, 13, "#4a6a90"); R(bx + 2, kTop + 24, 2, 2, "#d8b34a"); R(bx + 1, kTop + 26, 4, 0.5, "#d8b34a"); R(bx, kTop + 33.5, 2, 1, INK); R(bx + 4, kTop + 33.5, 2, 1, INK); }
  slit((kx0 + kx1) / 2 - 1, kTop + 6, 2, 7, true);
  slit((kx0 + kx1) / 2 - 1, kTop + 38, 2, 7, true);
  R((kx0 + kx1) / 2 - 3, kS - 9, 6, 8, INK); R((kx0 + kx1) / 2 - 2.5, kS - 8.5, 5, 7.5, WOOD);
  // keep top: floor, back merlons, front merlons, chimney with smoke, standard
  R(kx0 - 1.5, kTop - 1, kx1 - kx0 + 3, 1.5, TOPL); R(kx0 - 1.5, kTop + 0.5, kx1 - kx0 + 3, 1, SHADE);
  const kf = kTop - 1.5 - 12;
  R(kx0 - 1.5, kf, kx1 - kx0 + 3, 12, TOP); R(kx0 - 2, kf - 0.5, 0.5, 12.5, INK); R(kx1 + 1.5, kf - 0.5, 0.5, 12.5, INK);
  for (let y = kf + 3; y < kTop - 2; y += 3) R(kx0 - 1.5, y, kx1 - kx0 + 3, 0.5, mix(TOP, JOINT, 0.35));
  merlonRow(kx0 - 1.5, kx1 + 1.5, kf - 2, 224); merlonRow(kx0 - 1.5, kx1 + 1.5, kTop - 4.5, 225);
  R(kx1 - 10, kf - 5, 6, 8, INK); R(kx1 - 9.5, kf - 4.5, 5, 7, DEEP); R(kx1 - 9, kf + 2.5, 4, 0.5, TOPL);
  for (let i = 0; i < 4; i++) R(kx1 - 8 + Math.sin(time * 1.3 + i * 1.7) * 1.5 + i * 0.8, kf - 8 - i * 3.5, 2.5 + i * 0.7, 2 + i * 0.4, `rgba(190,185,180,${0.5 - i * 0.1})`);
  R((kx0 + kx1) / 2, kf - 18, 0.5, 18, INK); R((kx0 + kx1) / 2 - 0.5, kf - 18, 1.5, 0.5, "#d8b34a");
  for (let i = 0; i < 9; i++) { const w = snap(Math.sin(time * 5 - i * 0.7) * (0.4 + i * 0.1)); R((kx0 + kx1) / 2 + 1 + i, kf - 17.5 + w, 1, Math.max(1, 5 - i * 0.45), i === 0 ? INK : "#b03040"); }
};
