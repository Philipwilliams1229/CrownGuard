// ============ HERO-HD KIT: the heroes sculpted at 3x (home screen, story panels) ============
// The rules are art/briefs/hero-portraits-kit.md. A hero-hd figure is a NEW sculpt in the pix sculptor
// (../pix.js) at about 170 art px tall, drawn straight in art pixels from the feet (0, 0), y down; no rig,
// one standing stance. This file is what the five heroes share: the box, the fixed sun, and the small
// helpers that spend the extra pixels the same way on every hero (plate seams, rivets, mail, features).
import { Pix, flat, toCanvas } from "../pix.js";

// One sun, upper left, whatever the level's time of day (a portrait is not on a board).
export const SUN = [-0.6, -0.62, 0.5];
// Every hero-hd figure is baked in this box: feet at (ox, oy).
export const BOX = { w: 176, h: 204, ox: 92, oy: 192 };
export const newPix = (box = BOX) => new Pix(box.w, box.h, box.ox, box.oy);
export const finish = (px) => px.resolve({ sun: SUN, line: "tint" });
export const canvasOf = (img) => toCanvas(img);

// eyes: the same four flats on every hero (iris colour is the hero's own)
export const EYE_WHITE = flat("#efe4d6"), EYE_GLINT = flat("#ffffff");

// ---- hand-pixelled features ---------------------------------------------------------------------
// segs: [[col, row, "letters"], ...] laid from (x, y); every letter must be in the legend (it throws).
// legend entry { t: n }  pushes the tone of what is there by n steps (planes, lids, lips)
//              { m, fix } a pixel of material m at a fixed tone (brows, lashes, iris, the lip line)
export const feat = (px, x, y, segs, legend, z) => {
  for (const [c0, r, str] of segs) [...str].forEach((ch, i) => {
    if (ch === ".") return;
    const e = legend[ch];
    if (!e) throw new Error(`hero-hd feat: letter "${ch}" is not in the legend`);
    const X = Math.round(x) + c0 + i, Y = Math.round(y) + r;
    if (e.t !== undefined) px.tone(X + 0.5, Y + 0.5, e.t);
    else px.dot(X + 0.5, Y + 0.5, e.m, z, { fix: e.fix ?? 2, cast: 0 });
  });
};

// ---- plate -------------------------------------------------------------------------------------
// a plate's edge: a dark line with the next plate's lit lip beside it (off = which way the lip lies)
export const seam = (px, ax, ay, bx, by, pid = 0, off = [0, 1]) => {
  px.toneLine(ax, ay, bx, by, -1, pid);
  px.toneLine(ax + off[0], ay + off[1], bx + off[0], by + off[1], 1, pid);
};
// the same along an ellipse's arc (a0..a1 in radians, 0 = +x, y down); k scales the radii
export const arcSeam = (px, cx, cy, rx, ry, a0, a1, pid = 0, off = [0, 1], lip = true) => {
  const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
  let p = null;
  for (let s = 0; s <= n; s++) {
    const a = a0 + ((a1 - a0) * s) / n, q = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    if (p) { px.toneLine(p[0], p[1], q[0], q[1], -1, pid); }
    p = q;
  }
  if (!lip) return;
  p = null;
  for (let s = 0; s <= n; s++) {
    const a = a0 + ((a1 - a0) * s) / n, q = [cx + Math.cos(a) * rx + off[0], cy + Math.sin(a) * ry + off[1]];
    if (p) px.toneLine(p[0], p[1], q[0], q[1], 1, pid);
    p = q;
  }
};
// a rivet: one lit pixel, its shadow down-right
export const rivet = (px, x, y, pid = 0) => { px.tone(x + 0.5, y + 0.5, 1, pid); px.tone(x + 1.5, y + 1.5, -1, pid); };

// every pixel of a region that passes test(k, px): push its tone by d (deep shade under a hem, a worn patch)
export const shade = (px, x0, y0, x1, y1, d, test) => {
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
    const i = x + px.ox, j = y + px.oy;
    if (i < 0 || j < 0 || i >= px.w || j >= px.h) continue;
    const k = j * px.w + i;
    if (px.m[k] >= 0 && (!test || test(k, x, y))) px.bias[k] += d;
  }
};
// mail: rows of two-pixel links, every other row, staggered (on pixels of material M inside the rect)
export const mailTex = (px, x0, y0, x1, y1, M) => shade(px, x0, y0, x1, y1, -1, (k, x, y) => {
  if (px.m[k] !== M) return false;
  const r = ((y % 4) + 4) % 4;
  if (r === 1 || r === 3) return false;
  return ((((x + (r === 0 ? 0 : 2)) % 4) + 4) % 4) < 2;
});
