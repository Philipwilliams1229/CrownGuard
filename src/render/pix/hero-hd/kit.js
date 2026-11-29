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
// lights (optional): [{ x, y, r, col: "#hex", k }] in art px from the feet, for a glowing thing the figure holds
// (Ysolde's crystal). Without them the result is exactly what it always was.
export const finish = (px, lights) => px.resolve(lights && lights.length ? { sun: SUN, line: "tint", lights } : { sun: SUN, line: "tint" });
export const canvasOf = (img) => toCanvas(img);

// eyes: the same four flats on every hero (iris colour is the hero's own)
export const EYE_WHITE = flat("#efe4d6"), EYE_GLINT = flat("#ffffff");
// a hole or deep gap (a wide sleeve's mouth, a sight, the inside of a horn): near-black, give it { unlit: true }
export const HOLE = flat("#17111c");
// the old king's blue (Aldric's sash): a story item may carry a little of it. mat("#3a5474", { contrast: 1.1 })
export const KING_HEX = "#3a5474";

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

// ---- the faced heroes (Wren, Osric, Hale, Ysolde): shared by all four ---------------------------------
// THE FACE IS A FLAT-PLANED MASK (kit rules, round 2; factored from aldric.js drawHead, whose output is unchanged).
// pts: ONE polygon with corners (temple, cheekbone, jaw corner, chin) in art px. Every skin pixel of it at or below
// flatY (the cheekbone line, about 8 px under the eye line) gets ONE normal facing the viewer, so the lower face is a
// single flat mid tone edge to edge: nothing low on the face can light up as a raised muzzle. Lay the side plane, the
// features and the mouth over it with feat(). Returns the face's part id (for tone() / toneLine()).
// o.n: the flat's normal (default [0.15, 0, 0.99], the mid tone under the kit's sun; keep it for either facing and
// LOOK: if the lower face comes out lit, raise n[0] toward 0.3; it must never be lighter than the cheekbone).
export const faceMask = (px, pts, SKIN, z, flatY, o = {}) => {
  px.part(); const fid = px._pid, n = o.n || [0.15, 0, 0.99];
  px.poly(pts, SKIN, z, { round: o.round ?? 0.5, ny: -0.08 });
  let x0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  for (let y = Math.round(flatY); y <= y1 + 2; y++) for (let x = Math.floor(x0) - 2; x <= x1 + 2; x++) {
    const i = x + px.ox, j = y + px.oy;
    if (i < 0 || j < 0 || i >= px.w || j >= px.h) continue;
    const k = j * px.w + i;
    if (px.pid[k] === fid && px.m[k] === SKIN) { px.nx[k] = n[0]; px.ny[k] = n[1]; px.nz[k] = n[2]; }
  }
  return fid;
};
// feature runs mirrored about a grid `w` columns wide (for a hero who faces our LEFT). Mirror eyes, brows and the
// mouth only; write the nose and every shade letter by hand for that facing: the sun does NOT mirror (the nose's
// shadow column and the eye's glint stay where the upper-left sun puts them).
export const mirrorSegs = (segs, w) => segs.map(([c, r, str]) => [w - c - str.length, r, [...str].reverse().join("")]);
// a closed hand on a haft, bare or gloved: one ellipse (long axis along rot, radians) and three knuckle lines across
// it. Draw it AFTER the thing it holds, at a z above both the weapon and the arm. Returns its part id.
export const fist = (px, x, y, rx, ry, rot, M, z, o = {}) => {
  px.part(); const id = px._pid, d = [Math.cos(rot), Math.sin(rot)], n = [-d[1], d[0]];
  px.ellipse(x, y, rx, ry, M, z, { rot, cast: o.cast ?? 2, bias: o.bias || 0 });
  for (const t of [-0.45, 0, 0.45]) px.toneLine(x + d[0] * t * rx - n[0] * ry * 0.2, y + d[1] * t * rx - n[1] * ry * 0.2, x + d[0] * t * rx + n[0] * ry * 0.85, y + d[1] * t * rx + n[1] * ry * 0.85, -1, id);
  return id;
};
// what a finished sculpt measures, in art px from the feet (y up is negative): { x0, x1, top, bottom }
export const bounds = (img) => {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.data[(y * img.w + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0: x0 - img.ox, x1: x1 - img.ox, top: y0 - img.oy, bottom: y1 - img.oy };
};
