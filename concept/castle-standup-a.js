// Option A, square towers stood up (castle concept round, 2026-11-30; brief art/briefs/castle-standup.md).
// Same layout as today's castle, drawn the way the halls are: a point z high is drawn z UP the board,
// no sideways lean. Each square tower is a tall upright block (south face lit stone, a shallow
// battlemented top), the curtain wall is low and shows only its top strip, the gatehouse is a
// raised block between two taller gate towers. Everything is in board units, art pixels = 0.5.
export const note = "Square towers stood up: tall south faces, low walls that show only their tops, a keep in the yard.";

const S = ["#cfc7b2", "#bdb5a0", "#aca494", "#9a9282", "#867e70", "#6f6757"];   // stone ramp, lit .. deep
const T = ["#d6cdb6", "#c6bea8", "#b4ac97"];                                       // flat tops
const L = "#4b4137", J = "#8a8272";                                                // tinted line, mortar
const RF = ["#c76c76", "#a8505c", "#85404c"], RL = "#4a2a32";                      // roof, lit .. shade
const DARK = "#1d1722";
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const snap = (v) => Math.round(v * 2) / 2;
const px = (c, x, y, w, h, col) => { if (w <= 0 || h <= 0) return; const X = snap(x), Y = snap(y); c.fillStyle = col; c.fillRect(X, Y, Math.max(0.5, snap(x + w) - X), Math.max(0.5, snap(y + h) - Y)); };

// coursed stone on a south face
const stoneFace = (c, x, y, w, h, seed) => {
  px(c, x, y, w, h, J);
  const R = 2.5;
  for (let ry = y, ci = 0; ry < y + h; ry += R, ci++) {
    const rh = Math.min(R, y + h - ry);
    let bx = x - (ci % 2) * 3 - hash(ci, seed) * 3;
    while (bx < x + w) {
      const bw = 4 + Math.floor(hash(bx, ci + seed) * 3);
      const x0 = Math.max(bx, x), x1 = Math.min(bx + bw, x + w);
      if (x1 - x0 > 0.4) {
        const t = ((bx + bw / 2) - x) / w;
        let k = t < 0.2 ? 1 : t > 0.8 ? 3 : 2;
        const hj = hash(bx * 3.1, ry * 1.7 + seed);
        if (hj < 0.22) k -= 1; else if (hj > 0.82) k += 1;
        if (ry + R > y + h - 5) k += 1;
        k = Math.max(0, Math.min(5, k));
        px(c, x0, ry, x1 - x0 - 0.5, rh - 0.5, S[k]);
        if (hj > 0.45) px(c, x0, ry, x1 - x0 - 0.5, 0.5, S[Math.max(0, k - 1)]);
      }
      bx += bw;
    }
  }
  px(c, x, y, 1, h, "rgba(255,240,200,0.16)");
  px(c, x + w - 2.5, y, 2.5, h, "rgba(45,35,70,0.26)");
};

// ---- a tall upright square tower -------------------------------------------------
const tower = (c, cx, se, H, o = {}) => {
  const W = o.W || 30, d = o.d || 14, x0 = cx - W / 2, fy = se - H, ty = fy - d, seed = o.seed || 1;
  px(c, x0 - 0.5, ty - 0.5, W + 1, H + d + 1, L);
  // the top: floor, back parapet (its south face), side parapets, front merlons
  px(c, x0, ty, W, d, T[1]);
  for (let fx = x0 + 2.5; fx < x0 + W - 2; fx += 4) px(c, fx, ty + 6, 0.5, d - 6, T[2]);   // flag joints
  px(c, x0, ty + 5, W, 0.5, T[2]);
  px(c, x0 + 2, ty + 5.5, W - 4, d - 9.5, "rgba(255,246,214,0.08)");
  for (let mx = x0 + 1; mx < x0 + W - 1; mx += 8) { px(c, mx, ty, 5, 1.5, T[0]); px(c, mx + 5, ty, 3, 1.5, S[4]); }
  px(c, x0, ty + 1.5, W, 3.5, S[2]); px(c, x0, ty + 1.5, W, 0.5, S[4]);
  for (let mx = x0 + 1; mx < x0 + W - 1; mx += 8) px(c, mx + 5, ty + 1.5, 3, 2, S[3]);
  px(c, x0, ty, 2, d, T[0]); px(c, x0 + 1.5, ty + 1, 0.5, d - 1, S[3]);
  px(c, x0 + W - 2, ty, 2, d, T[2]); px(c, x0 + W - 2.5, ty + 1, 0.5, d - 1, S[4]);
  for (let mx = x0 + 2; mx < x0 + W - 5; mx += 8) {
    const mw = Math.min(5, x0 + W - 2 - mx);
    px(c, mx, fy - 4, mw, 1.5, T[0]);
    px(c, mx, fy - 2.5, mw, 2.5, S[2]); px(c, mx + mw - 1, fy - 2.5, 1, 2.5, S[3]); px(c, mx, fy - 2.5, 0.5, 2.5, S[1]);
  }
  // the south face
  stoneFace(c, x0, fy, W, H, seed);
  px(c, x0, fy, W, 0.5, S[0]);
  px(c, x0, fy + 0.5, W, 2.5, S[4]);                                            // the overhang's shadow
  for (let mx = x0 + 1.5; mx < x0 + W - 1; mx += 3) px(c, mx, fy + 0.5, 1.5, 1.5, S[2]);   // corbels
  px(c, x0, fy + 3, W, 0.5, S[5]);
  for (const f of o.courses || [0.5]) {                                          // string courses
    const zy = se - H * f;
    px(c, x0, zy, W, 0.5, S[0]); px(c, x0, zy + 0.5, W, 1.5, S[3]); px(c, x0, zy + 2, W, 0.5, S[5]);
  }
  // windows
  const slit = (sx, zy, tall) => {
    px(c, sx - 1.5, zy - 0.5, 3, tall + 1.5, S[0]); px(c, sx - 1, zy, 2, tall, DARK); px(c, sx - 0.5, zy + tall - 1.5, 1, 1.5, "#6a4a38");
    px(c, sx + 1, zy, 0.5, tall + 0.5, S[4]);
  };
  const arched = (ax, zy, lit) => {
    px(c, ax - 3, zy - 1.5, 6, 11, S[0]); px(c, ax - 2.5, zy, 5, 9, DARK); px(c, ax - 1.5, zy - 1, 3, 1.5, DARK);
    if (lit) { px(c, ax - 2, zy + 4, 4, 4.5, "#d89a48"); px(c, ax - 1.5, zy + 5, 3, 2.5, "#f2cf7a"); px(c, ax - 0.5, zy + 4, 1, 4.5, "#8a5a38"); }
    px(c, ax - 3, zy + 9, 6, 1, S[1]); px(c, ax + 2, zy - 0.5, 0.5, 9, S[4]);
  };
  const lit = !!o.lit;
  slit(cx - 8, se - H * 0.78, 6); slit(cx + 8, se - H * 0.78, 6);
  arched(cx, se - H * 0.72, lit);
  slit(cx - 7, se - H * 0.36, 6); slit(cx + 7, se - H * 0.36, 6);
  if (o.door) {
    px(c, cx - 4.5, se - 12.5, 9, 12.5, S[0]); px(c, cx - 3.5, se - 11, 7, 11, DARK); px(c, cx - 2.5, se - 12, 5, 2, DARK);
    px(c, cx - 3, se - 9.5, 6, 9.5, "#5a4030"); px(c, cx, se - 9.5, 0.5, 9.5, "#3a281e"); px(c, cx - 3, se - 5, 6, 0.5, "#8a8a92");
  }
  // the plinth, a little wider than the shaft
  px(c, x0 - 1, se - 5, W + 2, 5, S[3]); px(c, x0 - 1, se - 5, W + 2, 0.5, S[1]); px(c, x0 - 1, se - 4.5, 1, 4.5, S[1]);
  px(c, x0 + W, se - 4.5, 1, 4.5, S[4]);
  for (let bx = x0 - 1 + hash(seed, 9) * 3; bx < x0 + W + 1; bx += 5) px(c, bx, se - 4.5, 0.5, 4.5, S[5]);
  px(c, x0 - 1.5, se - 5.5, W + 3, 0.5, L); px(c, x0 - 1.5, se, W + 3, 0.5, L);
  // moss and ivy at the foot
  for (let i = 0; i < 22; i++) {
    const side = hash(i, seed * 5) < 0.5 ? 0 : 1, ix = side ? x0 + W - 1 - hash(i, 3) * 5 : x0 + hash(i, 4) * 5, iy = se - 1 - hash(i, 7) * (o.ivy || 12);
    if (hash(i, 11) < 0.7) px(c, ix, iy, 1, 1, hash(i, 13) < 0.5 ? "#5c7a3c" : "#6f8f4a");
  }
  if (o.flag) pennant(c, cx, ty + 2, o.time || 0, o.flag);
};

const pennant = (c, x, y, time, col) => {
  px(c, x - 0.5, y - 17, 1.5, 17, L); px(c, x, y - 16.5, 0.5, 16.5, "#8a6a44");
  for (let i = 0; i < 10; i++) {
    const w = Math.round(Math.sin(time * 5 - i * 0.7) * (0.5 + i * 0.12) * 2) / 2, h = Math.max(1.5, 5 - i * 0.35);
    px(c, x + 0.5 + i, y - 16.5 + w - 0.5, 1, h + 1, L);
    px(c, x + 0.5 + i, y - 16 + w, 1, h, i < 2 ? RF[0] : RF[1]);
  }
};

// ---- the low curtain wall: only its top shows (a chunk per 11 board units) --------
const wallChunk = (c, a, hgt, kind) => {
  const y = a - hgt, G = kind === "gate", xE = G ? 760 : 756;
  px(c, 738, y, xE - 738, 11, L);
  // battered foot, lit on its west edge
  px(c, 738.5, y, 3, 11, S[2]); px(c, 738.5, y, 1, 11, S[0]); px(c, 740.5, y, 1, 11, S[4]);
  for (let k = 0; k < 11; k += 2.5) px(c, 738.5, y + k, 3, 0.5, S[4]);
  // west merlons: top, then their south face, a gap showing the walk
  px(c, 741.5, y, 5, 11, T[2]);
  px(c, 741.5, y, 5, 4.5, T[0]); px(c, 741.5, y + 4.5, 5, 2.5, S[2]); px(c, 741.5, y + 4.5, 1, 2.5, S[1]); px(c, 745, y + 4.5, 1.5, 2.5, S[3]);
  px(c, 741.5, y + 7, 5, 4, T[2]); px(c, 741.5, y + 7, 5, 1, S[4]);
  // the walk
  px(c, 746.5, y, xE - 3 - 746.5, 11, T[1]);
  px(c, 746.5, y + 5.5, xE - 3 - 746.5, 0.5, T[2]);
  px(c, 746.5, y, 0.5, 11, T[2]);
  for (let fx = 752; fx < xE - 3; fx += 5.5) px(c, fx + (a % 2 ? 2 : 0), y, 0.5, 5.5, T[2]);
  // inner parapet, a low continuous wall
  px(c, xE - 3, y, 3, 11, T[0]); px(c, xE - 1.5, y, 1.5, 11, T[2]);
  px(c, xE - 0.5, y, 0.5, 11, L);
  if (G) for (let k = 0; k < 11; k += 5.5) px(c, 752, y + k + 2, 3, 1, DARK);          // murder holes
};

// ---- the gate's west face, turned toward the road ---------------------------------
const gateFace = (c, gy, time) => {
  const x0 = 729.5, w = 12.5, yt = gy - 36, yb = gy + 7;
  px(c, x0 - 0.5, yt - 0.5, w + 1, yb - yt + 1, L);
  stoneFace(c, x0, yt, w, yb - yt, 5);
  px(c, x0, yt, w, 0.5, S[0]);
  // the arch: round-headed, voussoirs, a half-raised portcullis
  const ax = 736, top = gy - 24, floorY = gy + 5, r = 5;
  const inArch = (X, Y) => Y >= top && Y <= floorY && X >= ax - r && X <= ax + r || (Y < top && Y > top - r && ((X - ax) ** 2 + (Y - top) ** 2) <= r * r);
  for (let Y = top - r - 2.5; Y <= floorY + 0.5; Y += 0.5) for (let X = ax - r - 2; X <= ax + r + 2; X += 0.5) {
    const ring = ((X - ax) ** 2 + (Y - top) ** 2) <= (r + 2) ** 2 || (Y >= top && Math.abs(X - ax) <= r + 2);
    if (!ring || inArch(X + 0.25, Y + 0.25)) continue;
    if (Y > floorY) continue;
    const ang = Math.atan2(Y - top, X - ax), vi = Math.floor((ang + 3.2) * 2.2);
    px(c, X, Y, 0.5, 0.5, Y < top ? (vi % 2 ? S[0] : S[2]) : (X < ax ? S[1] : S[3]));
  }
  for (let Y = top - r; Y <= floorY; Y += 0.5) for (let X = ax - r; X <= ax + r; X += 0.5) if (inArch(X + 0.25, Y + 0.25)) px(c, X, Y, 0.5, 0.5, Y > gy - 4 ? "#2c2228" : DARK);
  px(c, ax - r, floorY - 1, 2 * r, 1, "#3a2e30");
  for (let X = ax - r + 1; X < ax + r; X += 1.5) px(c, X, top - r + 1.5, 0.5, gy - 11 - (top - r + 1.5), "#6a5444");    // portcullis bars
  px(c, ax - r, gy - 16, 2 * r, 0.5, "#6a5444"); px(c, ax - r, gy - 11.5, 2 * r, 1, "#7a6652");
  px(c, ax - r + 0.5, top - 2, 2 * r - 1, 0.5, "#6a5444");
  px(c, ax - 0.5, top - r - 2.5, 1.5, 1.5, S[0]);                                                       // keystone
  // torches on the face either side
  for (const tx of [731.5, 741]) {
    const fl = Math.sin(time * 9 + tx) * 0.5;
    px(c, tx - 0.5, gy - 9, 1, 3.5, "#5a4030"); px(c, tx - 1, gy - 10, 2, 1, "#2a2230");
    px(c, tx - 1, gy - 12.5 - fl, 2, 2.5, "#f08a28"); px(c, tx - 0.5, gy - 13.5 - fl, 1, 2, "#ffd060");
    c.fillStyle = "rgba(255,170,70,0.18)"; c.fillRect(tx - 4, gy - 16, 8, 10);
  }
  px(c, x0, yb - 1, w, 1, S[3]);
  px(c, x0 - 0.5, yb, w + 1, 0.5, L);
};

const flagstones = (c, x0, y0, x1, y1, seed) => {
  for (let y = y0, ci = 0; y < y1; y += 4, ci++) {
    let x = x0 - (ci % 2) * 4 - hash(ci, seed) * 4;
    while (x < x1) {
      const w = 7 + Math.floor(hash(x, ci) * 3), a = Math.max(x, x0), b = Math.min(x + w, x1);
      if (b > a) { const k = hash(x, y + seed); px(c, a, y, b - a - 0.5, 3.5, k < 0.3 ? "#77715f" : k > 0.75 ? "#868070" : "#7f7969"); px(c, a, y, b - a - 0.5, 0.5, "#8d8676"); }
      x += w;
    }
  }
};

const keep = (c, gy, time) => {
  const x0 = 789, W = 40, d = 22, H = 80, se = gy + 22, fy = se - H, e = fy;
  px(c, x0 - 0.5, fy - 0.5, W + 1, H + 1, L);
  stoneFace(c, x0, fy, W, H, 8);
  px(c, x0, se - 6, W, 6, S[3]); px(c, x0, se - 6, W, 0.5, S[1]);
  for (const f of [0.34, 0.62]) { const zy = se - H * f; px(c, x0, zy, W, 0.5, S[0]); px(c, x0, zy + 0.5, W, 1.5, S[3]); px(c, x0, zy + 2, W, 0.5, S[5]); }
  // buttress strips at the corners
  px(c, x0, fy, 3.5, H, S[1]); px(c, x0 + 2.5, fy, 0.5, H, S[4]); px(c, x0 + W - 3.5, fy, 3.5, H, S[3]); px(c, x0 + W - 3.5, fy, 0.5, H, S[5]);
  // windows: three lit arched ones, a great door
  const win = (ax, zy, lit) => {
    px(c, ax - 3.5, zy - 1.5, 7, 12, S[0]); px(c, ax - 3, zy, 6, 10, DARK); px(c, ax - 2, zy - 1, 4, 1.5, DARK);
    if (lit) { px(c, ax - 2.5, zy + 3, 5, 6, "#d89a48"); px(c, ax - 1.5, zy + 4, 3, 4, "#f2cf7a"); px(c, ax - 0.5, zy + 3, 1, 6, "#8a5a38"); px(c, ax - 2.5, zy + 6, 5, 0.5, "#8a5a38"); }
    px(c, ax - 3.5, zy + 10, 7, 1, S[1]); px(c, ax + 3, zy - 0.5, 0.5, 10, S[4]);
  };
  win(x0 + 11, se - H * 0.82, true); win(x0 + W - 11, se - H * 0.82, false);
  win(x0 + W / 2, se - H * 0.5, true);
  px(c, x0 + W / 2 - 5, se - 17, 10, 17, S[0]); px(c, x0 + W / 2 - 4, se - 15.5, 8, 15.5, DARK); px(c, x0 + W / 2 - 3, se - 16.5, 6, 2, DARK);
  px(c, x0 + W / 2 - 3.5, se - 13.5, 7, 13.5, "#5a4030"); px(c, x0 + W / 2, se - 13.5, 0.5, 13.5, "#3a281e");
  for (const bx of [-2, 2]) px(c, x0 + W / 2 + bx, se - 8, 1, 1, "#8a8a92");
  px(c, x0 + 6, se - 5, 4, 1, "#e6d7a0");
  // hipped tile roof
  const ridgeY = e - d / 2 - 14, rx0 = x0 + 10, rx1 = x0 + W - 10;
  const lerp = (a, b, t) => a + (b - a) * t;
  px(c, x0 - 3.5, e - d - 0.5, W + 7, 0.5, RL);
  for (let y = ridgeY; y < e + 2; y += 2) {
    const t = (y - ridgeY) / (e + 2 - ridgeY), xl = lerp(rx0, x0 - 3, t), xr = lerp(rx1, x0 + W + 3, t);
    px(c, xl - 0.5, y, xr - xl + 1, 2.5, RL);
    px(c, xl, y, xr - xl, 2, RF[1]);
    const ci = Math.round((y - ridgeY) / 2);
    for (let tx = xl + ((ci % 2) * 2.5); tx < xr; tx += 5) px(c, tx, y + 1.5, 2.5, 0.5, RF[2]);
    px(c, xl, y, Math.min(3, xr - xl), 2, RF[0]); px(c, xr - 3, y, 3, 2, RF[2]);
  }
  px(c, rx0, ridgeY - 1, rx1 - rx0, 1, RF[0]); px(c, rx0, ridgeY - 1.5, rx1 - rx0, 0.5, RL);
  px(c, x0 - 3.5, e + 2, W + 7, 0.5, RL); px(c, x0 - 3, e + 2.5, W + 6, 1, S[4]);                   // eaves shadow
  pennant(c, (rx0 + rx1) / 2, ridgeY - 1, time, "r");
};

export const paint = (c, info) => {
  const { W, H, gy, time } = info, drums = info.drums || [];
  c.imageSmoothingEnabled = false;
  // 1. cover today's castle: smear the clear ground just west of the band over the strip the wall's foot stood on
  const src = c.getImageData(0, 0, 1, 1);   // (touch the context early so a tainted canvas fails loudly)
  void src;
  const k = c.getTransform().a, strip = c.getImageData(Math.round(716 * k), 0, Math.round(11 * k), Math.round(H * k));
  for (let X = 728; X < 746; X += 1) {
    const sx = Math.round(((X - 728) % 22 < 11 ? (X - 728) % 11 : 10 - ((X - 728) % 11)) * k);
    const col = c.createImageData(Math.round(k), Math.round(H * k));
    for (let yy = 0; yy < col.height; yy++) for (let xx = 0; xx < col.width; xx++) for (let ch = 0; ch < 4; ch++) col.data[(yy * col.width + xx) * 4 + ch] = strip.data[(yy * strip.width + Math.min(strip.width - 1, sx + xx)) * 4 + ch];
    c.putImageData(col, Math.round(X * k), 0);
  }
  // the courtyard, behind the wall
  px(c, 746, 0, W - 746, H, "#7d7767");
  flagstones(c, 756, -2, W, H, 3);
  px(c, 756, 0, 2.5, H, "rgba(40,34,50,0.22)");
  // dirt apron and flagged threshold at the gate, so the road runs up to the face
  px(c, 724, gy - 14, 6, 21, "#7a7466"); flagstones(c, 724, gy - 14, 730, gy + 7, 9);
  // 2. cast shadows (light from the upper left: they fall right and down)
  const towers = [];
  const gn = gy + info.GATE_TOWER_N, gs = gy + info.GATE_TOWER_S;
  towers.push({ cx: 757, se: gy - 40, H: 84, seed: 21, gate: true, flag: "r", lit: true, courses: [0.55], ivy: 6 });
  towers.push({ cx: 757, se: gy + 54, H: 84, seed: 22, gate: true, flag: "r", door: false, lit: true, courses: [0.55], ivy: 6 });
  void gn; void gs;
  drums.forEach((f, i) => towers.push({ cx: 757, se: f + 17.5, H: 76, seed: 30 + i, lit: i % 2 === 0, courses: [0.5], door: false }));
  const WALL_H = 18;
  c.fillStyle = "rgba(34,28,50,0.22)";
  c.beginPath(); c.moveTo(756, 0); c.lineTo(756 + 7, 3); c.lineTo(756 + 7, H + 3); c.lineTo(756, H); c.closePath(); c.fill();
  for (const t of towers) {
    const x1 = 757 + 15, y0 = t.se - 14;
    c.beginPath(); c.moveTo(x1 - 2, y0); c.lineTo(x1 + t.H * 0.4, y0 + t.H * 0.2); c.lineTo(x1 + t.H * 0.4, t.se + t.H * 0.2); c.lineTo(x1 - 2, t.se); c.closePath(); c.fill();
  }
  // 3. keep first (it stands east of everything else), then wall chunks and towers in depth order
  keep(c, gy, time);
  const items = [];
  const chunk = (a, hgt, kind) => items.push({ key: a + 11, fn: () => wallChunk(c, a, hgt, kind) });
  for (let a = gy - 40 - 11; a > -WALL_H - 22; a -= 11) chunk(a, WALL_H, "wall");
  for (let a = gy + 40; a < H + WALL_H + 11; a += 11) chunk(a, WALL_H, "wall");
  for (let a = gy - 40; a < gy + 40; a += 11) {
    const lastA = Math.min(a, gy + 40 - 11);
    chunk(Math.max(lastA, gy - 40), 28, "gate");
  }
  items.push({ key: gy + 41, fn: () => gateFace(c, gy, time) });
  for (const t of towers) items.push({ key: t.se, fn: () => tower(c, t.cx, t.se, t.H, { ...t, time }) });
  items.sort((p, q) => p.key - q.key);
  for (const it of items) it.fn();
};
